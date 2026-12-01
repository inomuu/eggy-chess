"use client"
import { useState } from "react"
import GamePiece from "../game-piece"
import EggBoard, { PLAYER_KEY, SIZE_KEY } from "./egg-board"
import ResultOverlay from "./result-overlay"
import { Chick } from "./pixel-art"
import { useEggGame, type Over } from "@/lib/use-egg-game"
import { updateSaved, useSaved, type Mode } from "@/lib/eggy-store"
import { other, type Difficulty } from "@/lib/eggy-ai"
import type { Side } from "@/lib/eggy-solver"
import { sfx } from "@/lib/sfx"

const INK = "#2D3436"
export const DIFFICULTY: Record<Difficulty, { label: string; desc: string; color: string }> = {
  easy: { label: "EASY", desc: "Plays random legal moves. Good for learning.", color: "#00B894" },
  normal: { label: "NORMAL", desc: "Takes wins, blocks your rows and saves its big eggs.", color: "#FDCB6E" },
  hard: { label: "HARD", desc: "Searches every future move. Plays perfectly.", color: "#E17055" },
}

export default function PlayScreen({ onGoTrain }: { onGoTrain: () => void }) {
  const saved = useSaved()
  const [view, setView] = useState<"match" | "menu">("match")
  const [round, setRound] = useState(0)
  const cfg = `${saved.mode}-${saved.difficulty}-${saved.humanSide}-${round}`
  return (
    <div className="w-full flex justify-center">
      {view === "menu"
        ? <ModeMenu onStart={() => { setRound(r => r + 1); setView("match") }} onBack={() => setView("match")} onGoTrain={onGoTrain} />
        : <Match key={cfg} onMenu={() => setView("menu")} />}
    </div>
  )
}

// ───────────────────────────── Match ─────────────────────────────

function Match({ onMenu }: { onMenu: () => void }) {
  const saved = useSaved()
  const { mode, difficulty, humanSide } = saved
  const cpuSide: Side | null = mode === "cpu" ? other(humanSide) : null
  const [result, setResult] = useState<Over | null>(null)

  const onEnd = (over: Over) => {
    updateSaved(s => {
      const sc: [number, number] = [...s.scores[s.mode]]
      if (over.result) sc[over.result - 1]++
      return {
        ...s,
        scores: { ...s.scores, [s.mode]: sc },
        stats: {
          played: s.stats.played + 1,
          p1: s.stats.p1 + (over.result === 1 ? 1 : 0),
          p2: s.stats.p2 + (over.result === 2 ? 1 : 0),
          draws: s.stats.draws + (over.result === 0 ? 1 : 0),
        },
      }
    })
    setTimeout(() => setResult(over), over.line ? 1100 : 700)
  }

  const { g, legal, humanTurn, thinking, pickSize, clickCell, reset } = useEggGame({ cpuSide, difficulty, onEnd })
  const score = saved.scores[mode]
  const mine = g.pieces.slice((g.side - 1) * 3, g.side * 3)
  const opp = other(g.side)
  const theirs = g.pieces.slice((opp - 1) * 3, opp * 3)
  const tag = (s: Side) => (cpuSide === null ? "" : s === cpuSide ? " · CPU" : " · YOU")

  const again = () => { sfx.click(); setResult(null); reset() }

  const footer = g.over ? { text: "★ GAME OVER", color: "#FFEAA7" }
    : g.notice ? { text: `⚠ ${g.notice.text}`, color: g.notice.tone === "warn" ? "#FFB49A" : "#9EE6CF" }
    : thinking ? { text: "● CPU IS THINKING…", color: "#C9C3FF" }
    : g.selected ? { text: "▶ TAP A GREEN CELL", color: "#FFEAA7" }
    : { text: "▶ SELECT AN EGG", color: "#FFEAA7" }

  return (
    <div className="font-pixel border-[4px] rounded-2xl overflow-hidden w-full sm:w-auto max-w-[640px] bg-white"
      style={{ borderColor: INK, boxShadow: `8px 8px 0 ${INK}` }}>

      {/* Score row */}
      <div className="flex items-stretch border-b-[3px]" style={{ borderColor: INK }}>
        <ScoreSide side={1} label={`PLAYER 1${tag(1)}`} score={score[0]} active={!g.over && g.side === 1} />
        <div className="flex flex-col items-center justify-center px-3 sm:px-5 gap-1" style={{ background: "#6C5CE7" }}>
          <span className="text-[9px] sm:text-[11px] text-white" style={{ textShadow: "1px 1px 0 #3D2A8A" }}>VS</span>
          <span className="text-[13px]">⭐</span>
        </div>
        <ScoreSide side={2} label={`PLAYER 2${tag(2)}`} score={score[1]} active={!g.over && g.side === 2} />
      </div>

      {/* Board + eggs */}
      <div className="flex flex-col sm:flex-row items-stretch">
        <div className="p-3 sm:p-4 flex items-center justify-center border-b-[3px] sm:border-b-0 sm:border-r-[3px]" style={{ background: "#A8DCCB", borderColor: INK }}>
          <EggBoard board={g.board} legal={legal} picking={!!g.selected} winLine={g.over?.line} last={g.last} shake={g.shake} onCell={clickCell} />
        </div>

        <div className="flex flex-col w-full sm:w-[200px]" style={{ background: "#FFF8E7" }}>
          <div className="flex items-center justify-center gap-1.5 py-2.5 px-2 text-[8px] border-b-[3px] text-white overflow-hidden transition-colors duration-300"
            style={{ background: g.side === 1 ? "#6C5CE7" : "#E2557A", borderColor: INK, textShadow: "1px 1px 0 rgba(0,0,0,.35)" }}>
            <span key={`${g.side}-${!!g.over}-${thinking}`} className="turn-in flex items-center gap-1.5">
              <span className="sky-twinkle" style={{ color: "#FFE08A" }}>◆</span>
              {g.over ? "GAME OVER" : thinking ? <>CPU — THINKING<ThinkDots /></> : `P${g.side} — PICK EGG`}
              <span className="sky-twinkle" style={{ color: "#FFE08A", animationDelay: "1.6s" }}>◆</span>
            </span>
          </div>

          <div className="flex-1 flex flex-row sm:flex-col justify-around items-end sm:items-stretch px-2 py-3 sm:py-2 gap-1">
            {([1, 2, 3] as const).map(s => {
              const count = mine[s - 1], empty = count <= 0
              return (
                <div key={s} className="flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-3">
                  <button type="button" onClick={() => pickSize(s)} disabled={empty || !humanTurn}
                    aria-label={`${SIZE_KEY[s]} egg, ${count} left`}
                    className={`cartoon-piece-btn ${g.selected === s ? "selected" : ""}`}
                    style={{ width: s === 3 ? 80 : s === 2 ? 70 : 60, height: s === 3 ? 88 : s === 2 ? 74 : 60 }}>
                    <span key={`${g.side}-${g.n}`} className={`inline-block ${g.selected === s ? "egg-hop" : "egg-in"}`} style={{ animationDelay: g.selected === s ? "0s" : `${s * 0.06}s` }}>
                      <GamePiece player={PLAYER_KEY(g.side)} size={SIZE_KEY[s]} />
                    </span>
                  </button>
                  <div className="text-center sm:text-left leading-[1.9] sm:w-[62px]">
                    <div className="text-[7px]" style={{ color: empty ? "#B2BEC3" : INK }}>{SIZE_KEY[s].toUpperCase()}</div>
                    <div className="text-[9px]" style={{ color: empty ? "#B2BEC3" : "#6C5CE7" }}>×{count}</div>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="border-t-[3px] px-3 py-2" style={{ borderColor: INK, background: "#F3F1FA" }}>
            <div className="text-[6px] mb-1.5" style={{ color: "#8A8FA3" }}>P{opp} EGGS LEFT</div>
            <div className="flex items-end gap-3">
              {([1, 2, 3] as const).map(s => (
                <span key={s} className="flex items-end gap-1 text-[7px]" style={{ color: theirs[s - 1] ? "#636E72" : "#C4C8D2" }}>
                  <GamePiece player={PLAYER_KEY(opp)} size={SIZE_KEY[s]} scale={0.32} />×{theirs[s - 1]}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between gap-2 px-3 py-2.5 border-t-[3px]" style={{ background: INK, borderColor: INK }}>
        <div className="min-w-0">
          <div key={footer.text} className="text-[7px] leading-[1.7] turn-in" style={{ color: footer.color }}>{footer.text}</div>
          <div className="text-[6px] mt-0.5" style={{ color: "#8A93A6" }}>
            {mode === "local" ? "LOCAL 2 PLAYER" : `VS CPU · ${DIFFICULTY[difficulty].label}`}
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          <button type="button" onClick={() => { sfx.click(); onMenu() }} className="cartoon-btn" style={{ background: "#E8E4FF" }}>☰ MENU</button>
          <button type="button" onClick={again} className="cartoon-btn">↺ RESET</button>
        </div>
      </div>

      {result && (
        <ResultOverlay over={result} cpuSide={cpuSide} score={score}
          onAgain={again} onMenu={() => { sfx.click(); setResult(null); onMenu() }} />
      )}
    </div>
  )
}

const ThinkDots = () => (
  <span className="inline-flex gap-[3px] ml-1" aria-hidden>
    {[0, 1, 2].map(i => <span key={i} className="think-dot w-[4px] h-[4px] bg-white" style={{ animationDelay: `${i * 0.15}s` }} />)}
  </span>
)

function ScoreSide({ side, label, score, active }: { side: Side; label: string; score: number; active: boolean }) {
  const p1 = side === 1
  const color = p1 ? "#3F8BFF" : "#FF5C82"
  return (
    <div className="flex-1 text-center py-2 sm:py-2.5 px-2 transition-colors"
      style={{ background: active ? (p1 ? "#E3F0FF" : "#FFE6EE") : "#FBF8F0" }}>
      <div className="text-[6px] sm:text-[7px] mb-1 whitespace-nowrap" style={{ color: active ? color : "#AAB2BD" }}>
        {active && p1 ? <span className="inline-block arrow-nudge-l">◀ </span> : ""}{label}{active && !p1 ? <span className="inline-block arrow-nudge-r"> ▶</span> : ""}
      </div>
      <div className={`text-[28px] sm:text-[36px] leading-none transition-transform duration-300 ${active ? "scale-110" : "scale-95"}`}
        style={{ color: active ? color : "#C3C6CC", textShadow: `3px 3px 0 ${active ? (p1 ? "#A9CBFF" : "#FFB7C8") : "#E4E4E4"}` }}>
        <span key={score} className="score-pop">{String(score).padStart(2, "0")}</span>
      </div>
    </div>
  )
}

// ───────────────────────────── Mode menu ─────────────────────────────

function ModeMenu({ onStart, onBack, onGoTrain }: { onStart: () => void; onBack: () => void; onGoTrain: () => void }) {
  const saved = useSaved()
  const [mode, setMode] = useState<Mode>(saved.mode)
  const [difficulty, setDifficulty] = useState<Difficulty>(saved.difficulty)
  const [humanSide, setHumanSide] = useState<Side>(saved.humanSide)
  const st = saved.stats

  const start = () => {
    sfx.select()
    updateSaved(s => ({ ...s, mode, difficulty, humanSide }))
    onStart()
  }

  const card = (active: boolean) => ({
    borderColor: INK, background: active ? "#E8E4FF" : "#FFFDF6",
    boxShadow: active ? `2px 2px 0 ${INK}` : `4px 4px 0 ${INK}`, transform: active ? "translate(2px,2px)" : undefined,
  })

  return (
    <div className="font-pixel border-[4px] rounded-2xl overflow-hidden w-full max-w-[560px] bg-white panel-in"
      style={{ borderColor: INK, boxShadow: `8px 8px 0 ${INK}` }}>
      <div className="flex items-center justify-center gap-3 py-3 border-b-[3px] text-white text-[10px]"
        style={{ background: "#6C5CE7", borderColor: INK, textShadow: "2px 2px 0 #3D2A8A" }}>
        <Chick px={2} /> MAIN MENU <Chick px={2} delay={1.4} />
      </div>

      <div className="p-4 flex flex-col gap-4" style={{ background: "#FFF8E7" }}>
        <div className="text-[7px]" style={{ color: "#6C5CE7" }}>★ CHOOSE A MODE</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button type="button" onClick={() => { sfx.click(); setMode("local") }} className="pop-in border-[3px] rounded-xl p-3 text-left transition-transform" style={{ ...card(mode === "local"), animationDelay: "0.06s" }}>
            <div className="flex gap-1 mb-2"><GamePiece player="player1" size="small" /><GamePiece player="player2" size="small" /></div>
            <div className="text-[8px] mb-1.5">LOCAL 2P</div>
            <div className="font-ui text-[12px] leading-snug text-[#636E72]">Two players share this device.</div>
          </button>
          <button type="button" onClick={() => { sfx.click(); setMode("cpu") }} className="pop-in border-[3px] rounded-xl p-3 text-left transition-transform" style={{ ...card(mode === "cpu"), animationDelay: "0.12s" }}>
            <div className="flex gap-1 mb-2 text-[22px] leading-[35px]">🤖</div>
            <div className="text-[8px] mb-1.5">VS CPU</div>
            <div className="font-ui text-[12px] leading-snug text-[#636E72]">Play against the computer.</div>
          </button>
          <button type="button" onClick={() => { sfx.click(); onGoTrain() }} className="pop-in border-[3px] rounded-xl p-3 text-left transition-transform" style={{ ...card(false), animationDelay: "0.18s" }}>
            <div className="flex gap-1 mb-2 text-[22px] leading-[35px]">🐣</div>
            <div className="text-[8px] mb-1.5">TRAINING</div>
            <div className="font-ui text-[12px] leading-snug text-[#636E72]">Hints show the best move for each turn.</div>
          </button>
        </div>

        {mode === "cpu" && (
          <div className="flex flex-col gap-3 panel-in">
            <div className="text-[7px]" style={{ color: "#6C5CE7" }}>★ DIFFICULTY</div>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(DIFFICULTY) as Difficulty[]).map(d => (
                <button key={d} type="button" onClick={() => { sfx.click(); setDifficulty(d) }}
                  className="border-[3px] rounded-xl min-h-[46px] py-2 text-[10px]"
                  style={{ ...card(difficulty === d), background: difficulty === d ? DIFFICULTY[d].color : "#FFFDF6" }}>
                  {DIFFICULTY[d].label}
                </button>
              ))}
            </div>
            <div className="font-ui text-[13px] text-[#636E72] -mt-1">{DIFFICULTY[difficulty].desc}</div>

            <div className="text-[7px]" style={{ color: "#6C5CE7" }}>★ YOU PLAY AS</div>
            <div className="grid grid-cols-2 gap-2">
              {([1, 2] as const).map(s => (
                <button key={s} type="button" onClick={() => { sfx.click(); setHumanSide(s) }}
                  className="border-[3px] rounded-xl min-h-[52px] py-2 px-2 flex items-center justify-center gap-2 text-[8px] leading-[1.6]" style={card(humanSide === s)}>
                  <GamePiece player={PLAYER_KEY(s)} size="small" scale={0.7} />
                  {s === 1 ? "P1 · BLUE · FIRST" : "P2 · PINK · SECOND"}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2 justify-between items-center pt-1">
          <button type="button" onClick={() => { sfx.click(); onBack() }} className="cartoon-btn" style={{ background: "#E8E4FF" }}>◀ BACK</button>
          <button type="button" onClick={start} className="cartoon-btn px-6">▶ START MATCH</button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-t-[3px] text-[6px] leading-[1.8]"
        style={{ background: INK, borderColor: INK, color: "#C9CED8" }}>
        <span>GAMES {st.played} · P1 WINS {st.p1} · P2 WINS {st.p2} · DRAWS {st.draws}</span>
        <button type="button" className="underline py-2 px-1 text-[8px]" style={{ color: "#FFB49A" }}
          onClick={() => { sfx.click(); updateSaved(s => ({ ...s, scores: { local: [0, 0], cpu: [0, 0] }, stats: { played: 0, p1: 0, p2: 0, draws: 0 } })) }}>
          RESET SCORES
        </button>
      </div>
    </div>
  )
}
