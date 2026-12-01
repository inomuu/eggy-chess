"use client"
import { useState, type ReactNode } from "react"
import GamePiece from "../game-piece"
import TrainerBoard from "../trainer-board"
import EggBoard, { SIZE_KEY, type LastMove } from "./egg-board"
import { Chick } from "./pixel-art"
import { illegalReason, useEggGame } from "@/lib/use-egg-game"
import { immediateWins } from "@/lib/eggy-ai"
import { legalMoves, lineWin, play, type Move } from "@/lib/eggy-solver"
import { sfx } from "@/lib/sfx"

const INK = "#2D3436"

export default function TrainScreen() {
  const [view, setView] = useState<"lessons" | "trainer">("lessons")
  return (
    <div className="w-full flex flex-col items-center gap-3">
      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl border-[3px] bg-white font-pixel w-full max-w-[360px]" style={{ borderColor: INK, boxShadow: `3px 3px 0 ${INK}` }}>
        {(["lessons", "trainer"] as const).map(v => (
          <button key={v} type="button" onClick={() => { sfx.click(); setView(v) }} aria-pressed={view === v}
            className="rounded-lg min-h-[44px] py-2 text-[9px] leading-[1.5]" style={view === v ? { background: "#FDCB6E", color: INK } : { color: "#636E72" }}>
            {v === "lessons" ? "🐣 LESSONS" : "★ BEST-MOVE TRAINER"}
          </button>
        ))}
      </div>
      <div hidden={view !== "lessons"} className="w-full"><Lessons onTrainer={() => setView("trainer")} /></div>
      <div hidden={view !== "trainer"} className="w-full flex justify-center"><TrainerBoard /></div>
    </div>
  )
}

// ───────────────────────────── Lessons ─────────────────────────────

const STAGES = ["MEET THE EGGS", "PLACE YOUR EGG", "COVER AN EGG", "THREE IN A ROW", "PRACTICE MATCH"]

function Lessons({ onTrainer }: { onTrainer: () => void }) {
  const [stage, setStage] = useState(0)
  const [done, setDone] = useState<boolean[]>(() => STAGES.map(() => false))
  const [retry, setRetry] = useState(0)
  const complete = () => setDone(d => d.map((v, i) => (i === stage ? true : v)))
  const go = (n: number) => { sfx.click(); setStage(n); setRetry(0) }
  const last = stage === STAGES.length - 1

  const body: ReactNode = [
    <MeetEggs key="0" onComplete={complete} />,
    <Puzzle key="1" board={[0, 0, 0, 0, 0, 0, 0, 0, 0]} eggs={[1, 1, 1]} onComplete={complete}
      steps={["Tap any egg below to pick it up.", "Now tap a green cell to place it."]}
      check={() => ({ ok: true, msg: "Placed! The egg is yours and that egg is used up." })} />,
    <Puzzle key="2" board={[6, 0, 0, 0, 4, 0, 0, 0, 0]} eggs={[1, 1, 0]} onComplete={complete}
      steps={["Pink has a small egg in the center. Pick an egg that is bigger than it.", "Tap the center to cover the small pink egg."]}
      check={m => m.cell === 4
        ? { ok: true, msg: "Covered! The pink egg is hidden and the center is yours." }
        : { ok: false, msg: "That works in a real game, but here try covering the pink egg in the center." }} />,
    <ThreeInARow key="3" onComplete={complete} />,
    <PracticeMatch key="4" onComplete={complete} />,
  ][stage]

  return (
    <div className="w-full flex justify-center">
      <div className="font-pixel border-[4px] rounded-2xl overflow-hidden w-full max-w-[560px] bg-white" style={{ borderColor: INK, boxShadow: `8px 8px 0 ${INK}` }}>
        <div className="flex items-center gap-3 px-4 py-3 border-b-[3px] text-white" style={{ background: "#6C5CE7", borderColor: INK }}>
          <Chick px={2} />
          <div>
            <div className="text-[6px] opacity-80 mb-1">STAGE {stage + 1}/{STAGES.length}</div>
            <div className="text-[10px]" style={{ textShadow: "2px 2px 0 #3D2A8A" }}>{STAGES[stage]}</div>
          </div>
        </div>
        <div className="flex gap-1 px-3 py-2 border-b-[3px]" style={{ background: "#F3F1FA", borderColor: INK }}>
          {STAGES.map((s, i) => (
            <button key={s} type="button" onClick={() => go(i)} aria-label={`Stage ${i + 1}: ${s}`}
              className="flex-1 h-10 rounded-lg border-2 text-[10px]"
              style={{ borderColor: INK, background: i === stage ? "#FDCB6E" : done[i] ? "#6FDC8E" : "white", color: INK }}>
              {done[i] ? "✓" : i + 1}
            </button>
          ))}
        </div>

        <div key={`${stage}-${retry}`} className="panel-in p-4" style={{ background: "#FFF8E7" }}>{body}</div>

        <div className="flex items-center justify-between gap-2 px-3 py-3 border-t-[3px]" style={{ background: INK, borderColor: INK }}>
          <button type="button" onClick={() => { sfx.click(); setRetry(r => r + 1) }} className="cartoon-btn" style={{ background: "#E8E4FF" }}>↺ RETRY</button>
          <div className="flex gap-2">
            {stage > 0 && <button type="button" onClick={() => go(stage - 1)} className="cartoon-btn" style={{ background: "#E8E4FF" }}>◀</button>}
            {last
              ? <button type="button" onClick={() => { sfx.select(); onTrainer() }} disabled={!done[stage]} className="cartoon-btn">TRAINER ▶</button>
              : <button type="button" onClick={() => go(stage + 1)} disabled={!done[stage]} className="cartoon-btn">NEXT ▶</button>}
          </div>
        </div>
      </div>
    </div>
  )
}

function Tip({ tone = "info", children }: { tone?: "info" | "good" | "bad"; children: ReactNode }) {
  const c = tone === "good" ? ["#E3F9EC", "#00B894", "#007A5E"] : tone === "bad" ? ["#FFE8E8", "#E17055", "#B33939"] : ["#FFFFFF", INK, INK]
  return (
    <div className="font-ui text-[14px] leading-snug rounded-xl border-[3px] px-3 py-2 min-h-[48px] flex items-center"
      style={{ background: c[0], borderColor: c[1], color: c[2] }}>{children}</div>
  )
}

// Stage 1
const EGG_INFO: Record<1 | 2 | 3, string> = {
  1: "SMALL ×3 — cheap and plentiful, but medium and large eggs can cover it.",
  2: "MEDIUM ×3 — covers small eggs. Only a large egg can cover it.",
  3: "LARGE ×2 — covers small and medium eggs, and nothing can cover it. Use it wisely!",
}
function MeetEggs({ onComplete }: { onComplete: () => void }) {
  const [seen, setSeen] = useState<number[]>([])
  const [open, setOpen] = useState<1 | 2 | 3 | null>(null)
  const tap = (s: 1 | 2 | 3) => {
    sfx.select(); setOpen(s)
    const next = seen.includes(s) ? seen : [...seen, s]
    setSeen(next)
    if (next.length === 3) onComplete()
  }
  return (
    <div className="flex flex-col gap-4">
      <Tip>Every player has three egg sizes. Tap each egg to meet it.</Tip>
      <div className="flex items-end justify-center gap-4 sm:gap-8 py-2">
        {([1, 2, 3] as const).map(s => (
          <button key={s} type="button" onClick={() => tap(s)} className={`cartoon-piece-btn flex-col gap-2 ${open === s ? "selected" : ""}`} style={{ padding: 10 }}>
            <GamePiece player={s === 2 ? "player2" : "player1"} size={SIZE_KEY[s]} face scale={1.15} />
            <span className="text-[7px]">{seen.includes(s) ? "✓ " : ""}{SIZE_KEY[s].toUpperCase()}</span>
          </button>
        ))}
      </div>
      <Tip tone={seen.length === 3 ? "good" : "info"}>
        {open ? EGG_INFO[open] : "Small < Medium < Large."}{seen.length === 3 && open ? " ✓ You've met them all!" : ""}
      </Tip>
    </div>
  )
}

// Stages 2-4: a single move to find.
type Check = (m: Move) => { ok: boolean; msg: string }
function Puzzle({ board, eggs, steps, check, onComplete, label }: {
  board: number[]; eggs: [number, number, number] | number[]; steps: [string, string]; check: Check; onComplete: () => void; label?: string
}) {
  const [b, setB] = useState(board)
  const [left, setLeft] = useState(eggs)
  const [sel, setSel] = useState<1 | 2 | 3 | null>(null)
  const [last, setLast] = useState<LastMove | null>(null)
  const [shake, setShake] = useState<{ cell: number; n: number } | null>(null)
  const [msg, setMsg] = useState<{ tone: "info" | "good" | "bad"; text: string } | null>(null)
  const [solved, setSolved] = useState(false)
  const pieces = [...left, 0, 0, 0]
  const legal = new Set(sel && !solved ? legalMoves(b, pieces, 1).filter(m => m.size === sel).map(m => m.cell) : [])

  const bad = (cell: number, text: string) => { sfx.invalid(); setShake(s => ({ cell, n: (s?.n ?? 0) + 1 })); setMsg({ tone: "bad", text }) }
  const click = (cell: number) => {
    if (solved) return
    const why = illegalReason(b, 1, sel, cell)
    if (why) return bad(cell, why.charAt(0) + why.slice(1).toLowerCase() + ".")
    const m = { size: sel!, cell }
    const r = check(m)
    if (!r.ok) return bad(cell, r.msg)
    const covered = b[cell]
    const [nb, np] = play(b, pieces, 1, m)
    setB(nb); setLeft(np.slice(0, 3)); setSel(null); setSolved(true)
    setLast({ cell, covered, n: (last?.n ?? 0) + 1 })
    setMsg({ tone: "good", text: `✓ ${r.msg}` })
    if (covered) sfx.cover(); else sfx.place()
    setTimeout(sfx.win, 300)
    onComplete()
  }

  return (
    <div className="flex flex-col gap-3">
      {label && <div className="text-[8px] text-center text-[#6C5CE7]">{label}</div>}
      <Tip tone={msg?.tone}>{msg?.text ?? (sel ? steps[1] : steps[0])}</Tip>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <div className="p-3 rounded-xl border-[3px]" style={{ background: "#A8DCCB", borderColor: INK }}>
          <EggBoard board={b} legal={legal} picking={!!sel} last={last} shake={shake} onCell={click}
            winLine={solved ? lineWin(b)?.line : null} />
        </div>
        <div className="flex sm:flex-col gap-2">
          {([1, 2, 3] as const).map(s => left[s - 1] > 0 && (
            <button key={s} type="button" disabled={solved} onClick={() => { sfx.select(); setSel(sel === s ? null : s); setMsg(null) }}
              className={`cartoon-piece-btn flex-col ${sel === s ? "selected" : ""}`} style={{ width: 72, height: 84 }}>
              <GamePiece player="player1" size={SIZE_KEY[s]} scale={0.8} />
              <span className="text-[6px] mt-1">{SIZE_KEY[s].toUpperCase()}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// Stage 4
const LINES: { label: string; board: number[]; eggs: number[]; steps: [string, string] }[] = [
  { label: "① ACROSS", board: [1, 2, 0, 4, 5, 0, 0, 0, 0], eggs: [1, 1, 0], steps: ["Blue has two eggs in the top row. Pick an egg…", "…and finish the row!"] },
  { label: "② DOWN", board: [2, 4, 0, 1, 0, 0, 5, 0, 0], eggs: [1, 1, 1], steps: ["The left column needs one more cell — but pink is in the way.", "Pink's egg there is medium. Only a large egg can cover it!"] },
  { label: "③ DIAGONAL", board: [3, 4, 0, 0, 4, 5, 0, 0, 2], eggs: [0, 1, 1], steps: ["Corner to corner! Something small is blocking the middle.", "Cover the center to complete the diagonal."] },
]
function ThreeInARow({ onComplete }: { onComplete: () => void }) {
  const [i, setI] = useState(0)
  const [solved, setSolved] = useState(false)
  const p = LINES[i]
  const check: Check = m => lineWin(play(p.board, [...p.eggs, 0, 0, 0], 1, m)[0])?.winner === 1
    ? { ok: true, msg: "Three in a row — that's a win!" }
    : { ok: false, msg: "That doesn't make a line yet. Look for the empty or coverable third cell." }
  return (
    <div className="flex flex-col gap-3">
      <Puzzle key={i} label={p.label} board={p.board} eggs={p.eggs} steps={p.steps} check={check}
        onComplete={() => { setSolved(true); if (i === LINES.length - 1) onComplete() }} />
      {solved && i < LINES.length - 1 && (
        <button type="button" onClick={() => { sfx.click(); setSolved(false); setI(i + 1) }} className="cartoon-btn self-center">NEXT PUZZLE ▶</button>
      )}
    </div>
  )
}

// Stage 5
function PracticeMatch({ onComplete }: { onComplete: () => void }) {
  const { g, legal, thinking, pickSize, clickCell, reset } = useEggGame({
    cpuSide: 2, difficulty: "easy", cpuDelay: 800,
    onEnd: () => onComplete(),
  })
  const mine = g.pieces.slice(0, 3)
  const canWin = !g.over && g.side === 1 && immediateWins(g.board, g.pieces, 1).length > 0
  const danger = !g.over && g.side === 1 && immediateWins(g.board, g.pieces, 2).length > 0
  const tip = g.over
    ? g.over.result === 1 ? { tone: "good" as const, text: "🏆 You won your first match! You're ready for the real thing." }
      : g.over.result === 0 ? { tone: "info" as const, text: "A draw! Not bad. Press NEW to try for a win, or move on." }
      : { tone: "bad" as const, text: "The CPU won this time. Press NEW and try again — you've still passed the lesson." }
    : g.notice?.tone === "warn" ? { tone: "bad" as const, text: g.notice.text }
    : thinking ? { tone: "info" as const, text: "Pink (the CPU) is thinking…" }
    : canWin ? { tone: "good" as const, text: "You can win right now! Find the cell that completes your line." }
    : danger ? { tone: "bad" as const, text: "Watch out! Pink can make three in a row next turn. Block it — or cover one of its eggs." }
    : { tone: "info" as const, text: g.n === 0 ? "You are blue and go first. The center cell is part of four lines!" : "Grab cells and cover pink eggs where you can." }

  return (
    <div className="flex flex-col gap-3">
      <Tip tone={tip.tone}>{tip.text}</Tip>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <div className="p-3 rounded-xl border-[3px]" style={{ background: "#A8DCCB", borderColor: INK }}>
          <EggBoard board={g.board} legal={legal} picking={!!g.selected} winLine={g.over?.line} last={g.last} shake={g.shake} onCell={clickCell} />
        </div>
        <div className="flex sm:flex-col gap-2 items-center">
          {([1, 2, 3] as const).map(s => (
            <button key={s} type="button" disabled={!mine[s - 1] || g.side !== 1 || !!g.over} onClick={() => pickSize(s)}
              className={`cartoon-piece-btn flex-col ${g.selected === s ? "selected" : ""}`} style={{ width: 72, height: 84 }}>
              <GamePiece player="player1" size={SIZE_KEY[s]} scale={0.8} />
              <span className="text-[6px] mt-1">{SIZE_KEY[s].toUpperCase()} ×{mine[s - 1]}</span>
            </button>
          ))}
          <button type="button" onClick={() => { sfx.click(); reset() }} className="cartoon-btn mt-1">↺ NEW</button>
        </div>
      </div>
    </div>
  )
}
