"use client"
// One match of Eggy Chess: rules, turn order, skipped turns, invalid-move feedback and the CPU player.
// Game rules live in eggy-solver.ts; this hook only drives them.
import { useCallback, useEffect, useRef, useState } from "react"
import { START_BOARD, START_PIECES, legalMoves, outcome, owner, play, sizeOf, type Move, type Result, type Side } from "./eggy-solver"
import { easyMove, hardMove, normalMove, other, type Difficulty } from "./eggy-ai"
import type { AnalyzeRequest, AnalyzeResponse } from "./eggy-solver.worker"
import { sfx } from "./sfx"

export type Over = { result: Result; line: number[] | null }
export type GameState = {
  board: number[]
  pieces: number[]
  side: Side
  selected: 1 | 2 | 3 | null
  over: Over | null
  notice: { text: string; tone: "warn" | "info" } | null
  last: { cell: number; covered: number; n: number } | null
  shake: { cell: number; n: number } | null
  /** Moves played so far. */
  n: number
}

export const newGame = (board: readonly number[] = START_BOARD, pieces: readonly number[] = START_PIECES, side: Side = 1): GameState => ({
  board: [...board], pieces: [...pieces], side, selected: null, over: null, notice: null, last: null, shake: null, n: 0,
})

/** Why an egg of `size` can't go to `cell` for `side`, or null if it can. */
export function illegalReason(board: readonly number[], side: Side, size: 1 | 2 | 3 | null, cell: number): string | null {
  if (!size) return "PICK AN EGG FIRST"
  const c = board[cell]
  if (c === 0) return null
  if (owner(c) === side) return "YOU CAN'T COVER YOUR OWN EGG"
  if (sizeOf(c) >= size) return sizeOf(c) === size ? "SAME SIZE — NEED A BIGGER EGG" : "THAT EGG IS BIGGER — CAN'T COVER IT"
  return null
}

const name = (s: Side) => (s === 1 ? "P1" : "P2")

type Opts = {
  /** Which side the computer plays, or null for two humans. */
  cpuSide: Side | null
  difficulty: Difficulty
  onEnd?: (over: Over) => void
  start?: () => GameState
  cpuDelay?: number
}

export function useEggGame({ cpuSide, difficulty, onEnd, start = newGame, cpuDelay = 650 }: Opts) {
  const [g, setG] = useState<GameState>(start)
  const ref = useRef(g)
  ref.current = g
  const onEndRef = useRef(onEnd)
  onEndRef.current = onEnd
  const [thinking, setThinking] = useState(false)

  // ── Perfect-play worker, only started for HARD ──
  const worker = useRef<Worker | null>(null)
  const pending = useRef(new Map<number, (r: AnalyzeResponse) => void>())
  const reqId = useRef(0)
  useEffect(() => {
    if (cpuSide === null || difficulty !== "hard") return
    const w = new Worker(new URL("./eggy-solver.worker.ts", import.meta.url))
    w.onmessage = (e: MessageEvent<AnalyzeResponse>) => {
      pending.current.get(e.data.id)?.(e.data)
      pending.current.delete(e.data.id)
    }
    worker.current = w
    return () => { w.terminate(); worker.current = null; pending.current.clear() }
  }, [cpuSide, difficulty])

  const analyze = (board: number[], pieces: number[], side: Side) => new Promise<AnalyzeResponse>((resolve, reject) => {
    if (!worker.current) return reject(new Error("no solver"))
    const id = ++reqId.current
    pending.current.set(id, resolve)
    const req: AnalyzeRequest = { id, board, pieces, side }
    worker.current.postMessage(req)
  })

  const apply = useCallback((m: Move) => {
    const s = ref.current
    const covered = s.board[m.cell]
    const [board, pieces] = play(s.board, s.pieces, s.side, m)
    const over = outcome(board, pieces)
    let side = other(s.side)
    let notice: GameState["notice"] = null
    if (!over && !legalMoves(board, pieces, side).length) {
      notice = { text: `${name(side)} HAS NO LEGAL MOVE — TURN SKIPPED`, tone: "info" }
      side = s.side
    }
    const next: GameState = { board, pieces, side, selected: null, over, notice, last: { cell: m.cell, covered, n: s.n + 1 }, shake: null, n: s.n + 1 }
    ref.current = next
    setG(next)
    if (covered) sfx.cover(); else sfx.place()
    if (over) {
      setTimeout(() => {
        if (over.result === 0) sfx.draw()
        else if (cpuSide !== null && over.result === cpuSide) sfx.lose()
        else sfx.win()
      }, 380)
      onEndRef.current?.(over)
    } else if (notice) setTimeout(sfx.skip, 300)
  }, [cpuSide])

  // ── CPU turn ──
  useEffect(() => {
    if (cpuSide === null || g.over || g.side !== cpuSide) return
    let cancelled = false
    const n = g.n
    setThinking(true)
    const t = setTimeout(async () => {
      const s = ref.current
      let move: Move
      try {
        move = difficulty === "easy" ? easyMove(s.board, s.pieces, s.side)
          : difficulty === "normal" ? normalMove(s.board, s.pieces, s.side)
          : hardMove(s.board, s.pieces, s.side, (await analyze(s.board, s.pieces, s.side)).moves)
      } catch {
        move = normalMove(s.board, s.pieces, s.side)
      }
      if (cancelled || ref.current.n !== n) return
      setThinking(false)
      apply(move)
    }, cpuDelay)
    return () => { cancelled = true; clearTimeout(t); setThinking(false) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g.n, g.side, g.over, cpuSide, difficulty])

  const humanTurn = !g.over && (cpuSide === null || g.side !== cpuSide)

  const pickSize = (size: 1 | 2 | 3) => {
    if (!humanTurn) return
    if (g.pieces[(g.side - 1) * 3 + size - 1] <= 0) return
    sfx.select()
    setG(p => ({ ...p, selected: p.selected === size ? null : size, notice: null }))
  }

  const invalid = (cell: number, text: string) => {
    sfx.invalid()
    setG(p => ({ ...p, notice: { text, tone: "warn" }, shake: { cell, n: (p.shake?.n ?? 0) + 1 } }))
  }

  const clickCell = (cell: number) => {
    if (g.over) return
    if (!humanTurn) return invalid(cell, "WAIT — CPU IS THINKING")
    const why = illegalReason(g.board, g.side, g.selected, cell)
    if (why) return invalid(cell, why)
    apply({ size: g.selected!, cell })
  }

  const reset = useCallback((s?: GameState) => {
    const fresh = s ?? start()
    ref.current = fresh
    setG(fresh)
  }, [start])

  const legal = new Set(g.selected && humanTurn
    ? legalMoves(g.board, g.pieces, g.side).filter(m => m.size === g.selected).map(m => m.cell)
    : [])

  return { g, setG, legal, humanTurn, thinking, pickSize, clickCell, reset, apply }
}
