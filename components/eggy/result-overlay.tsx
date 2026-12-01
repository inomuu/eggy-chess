"use client"
import { useEffect, useRef } from "react"
import { createPortal } from "react-dom"
import GamePiece from "../game-piece"
import { Chick, Sparkle } from "./pixel-art"
import type { Over } from "@/lib/use-egg-game"
import type { Side } from "@/lib/eggy-solver"

const INK = "#2D3436"
const CONFETTI = Array.from({ length: 26 }, (_, i) => ({
  left: (i * 41 + 7) % 100,
  delay: -((i * 0.37) % 4),
  dur: 3.2 + (i % 5) * 0.6,
  spin: (i % 2 ? 1 : -1) * (180 + (i % 4) * 120),
  kind: i % 3 === 0 ? "chick" : "bit",
  color: ["#FDCB6E", "#FF8FAB", "#74B9FF", "#A29BFE", "#55EFC4"][i % 5],
}))

type Props = { over: Over; cpuSide: Side | null; score: [number, number]; onAgain: () => void; onMenu: () => void }

export default function ResultOverlay({ over, cpuSide, score, onAgain, onMenu }: Props) {
  const draw = over.result === 0
  const winner = over.result as Side
  const color = draw ? "#FDCB6E" : winner === 1 ? "#4D96FF" : "#FF6584"
  const title = draw ? "IT'S A DRAW!" : `PLAYER ${winner} WINS!`
  const who = cpuSide === null || draw ? null : winner === cpuSide ? "THE CPU GOT YOU — TRY AGAIN!" : "YOU BEAT THE CPU!"
  const reason = over.line ? "THREE IN A ROW" : draw ? "SAME NUMBER OF CELLS" : "MOST CELLS AT THE END"
  const againRef = useRef<HTMLButtonElement>(null)
  useEffect(() => { againRef.current?.focus() }, [])

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal aria-label={title}
      style={{ background: "rgba(45,52,54,.45)" }}>
      {!draw && winner !== cpuSide && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
          {CONFETTI.map((c, i) => (
            <span key={i} className="confetti" style={{ left: `${c.left}%`, animationDelay: `${c.delay}s`, animationDuration: `${c.dur}s`, ["--spin" as string]: `${c.spin}deg` }}>
              {c.kind === "chick" ? <Chick px={2} /> : <span className="block w-2.5 h-2.5 border-2" style={{ background: c.color, borderColor: INK }} />}
            </span>
          ))}
        </div>
      )}

      <div className="relative font-pixel border-[4px] rounded-2xl overflow-hidden w-full max-w-[340px] bg-white result-pop"
        style={{ borderColor: INK, boxShadow: `8px 8px 0 ${INK}` }}>
        <div className="py-3 text-center text-[11px] text-white border-b-[3px]" style={{ background: color, borderColor: INK, textShadow: "2px 2px 0 rgba(0,0,0,.35)" }}>
          <span className="inline-block title-stamp">{title}</span>
        </div>

        <div className="px-5 pt-5 pb-4 flex flex-col items-center gap-3" style={{ background: "#FFF8E7" }}>
          <div className="relative h-[104px] flex items-end justify-center gap-1">
            <Sparkle className="absolute -left-7 top-1 sky-twinkle" color="#FDCB6E" />
            <Sparkle className="absolute -right-7 top-6 sky-twinkle" color="#FF9FB3" small px={4} />
            {draw ? (
              <>
                <span className="hero-bounce"><GamePiece player="player1" size="large" face scale={1.1} /></span>
                <span className="hero-bounce" style={{ animationDelay: ".3s" }}><GamePiece player="player2" size="large" face scale={1.1} /></span>
              </>
            ) : (
              <>
                <span className="hero-bounce"><GamePiece player={winner === 1 ? "player1" : "player2"} size="large" face scale={1.4} /></span>
                <Chick px={3} className="mb-1" />
              </>
            )}
          </div>
          {who && <div className="turn-in text-[7px] text-center leading-[1.8]" style={{ color: INK }}>{who}</div>}
          <div className="text-[6px] tracking-wide" style={{ color: "#8A8FA3" }}>{reason}</div>

          <div className="flex items-center gap-3 border-[3px] rounded-xl px-4 py-2 bg-white" style={{ borderColor: INK }}>
            <span className="text-[7px]" style={{ color: "#4D96FF" }}>P1</span>
            <span className="text-[20px]" style={{ color: "#4D96FF" }}>{String(score[0]).padStart(2, "0")}</span>
            <span className="text-[10px]" style={{ color: "#B2BEC3" }}>–</span>
            <span className="text-[20px]" style={{ color: "#FF6584" }}>{String(score[1]).padStart(2, "0")}</span>
            <span className="text-[7px]" style={{ color: "#FF6584" }}>P2</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 px-4 py-3 border-t-[3px]" style={{ background: INK, borderColor: INK }}>
          <button ref={againRef} type="button" onClick={onAgain} className="cartoon-btn">▶ PLAY AGAIN</button>
          <button type="button" onClick={onMenu} className="cartoon-btn" style={{ background: "#E8E4FF" }}>☰ MAIN MENU</button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
