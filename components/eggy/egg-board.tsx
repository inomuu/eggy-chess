"use client"
// The 3×3 board shared by Play and the lessons. Cells use the solver encoding (0 empty, 1-3 P1, 4-6 P2).
import type { ReactNode } from "react"
import GamePiece from "../game-piece"
import { owner, sizeOf } from "@/lib/eggy-solver"

export const SIZE_KEY = ["small", "small", "medium", "large"] as const // index 0 unused
export const PLAYER_KEY = (side: number) => (side === 1 ? "player1" : "player2") as "player1" | "player2"
export const CELL_NAME = ["top-left", "top", "top-right", "left", "center", "right", "bottom-left", "bottom", "bottom-right"]

export type LastMove = { cell: number; covered: number; n: number }

export function Egg({ cell, scale = 1, face }: { cell: number; scale?: number; face?: boolean }) {
  return <GamePiece player={PLAYER_KEY(owner(cell))} size={SIZE_KEY[sizeOf(cell)]} scale={scale} face={face} />
}

const BURST = ["#FDCB6E", "#FFFFFF", "#A29BFE", "#55EFC4", "#FF9FB3", "#74B9FF", "#FDCB6E", "#FFFFFF"]

function Burst({ seed }: { seed: number }) {
  return (
    <>
      {BURST.map((color, i) => {
        const a = (i / BURST.length) * Math.PI * 2 + seed
        return (
          <span key={i} className="burst-dot" style={{
            background: color, border: "1px solid #2D3436",
            ["--bx" as string]: `${Math.cos(a) * 40}px`, ["--by" as string]: `${Math.sin(a) * 40}px`,
          }} />
        )
      })}
    </>
  )
}

type Props = {
  board: readonly number[]
  /** Cells the selected egg may go to. */
  legal: ReadonlySet<number>
  /** True while an egg is selected (dims cells it can't go to). */
  picking: boolean
  winLine?: readonly number[] | null
  last?: LastMove | null
  shake?: { cell: number; n: number } | null
  onCell: (cell: number) => void
  /** Extra overlay per cell (hint tags, arrows). */
  marks?: Partial<Record<number, ReactNode>>
  eggScale?: number
}

export default function EggBoard({ board, legal, picking, winLine, last, shake, onCell, marks, eggScale = 1 }: Props) {
  return (
    <div className="grid grid-cols-[repeat(3,auto)] justify-center gap-[7px] sm:gap-[9px]">
      {board.map((c, i) => {
        const isLegal = picking && legal.has(i)
        const isWin = !!winLine?.includes(i)
        const dim = picking && !isLegal && !isWin
        const lm = last && last.cell === i ? last : null
        return (
          <button key={i} type="button" onClick={() => onCell(i)} aria-label={`${CELL_NAME[i]} cell`}
            className={`egg-cell flex items-center justify-center select-none transition-opacity
              ${isWin ? "cartoon-cell-win" : isLegal ? "cartoon-cell-valid" : "cartoon-cell"} ${dim ? "opacity-45" : ""}`}>
            <span key={shake?.cell === i ? `s${shake.n}` : "s"} className={`absolute inset-0 flex items-center justify-center ${shake?.cell === i ? "shake" : ""}`}>
              {lm && lm.covered > 0 && (
                <span key={`g${lm.n}`} className="egg-ghost absolute inset-0 flex items-center justify-center"><Egg cell={lm.covered} scale={eggScale} /></span>
              )}
              {c > 0 && (
                <span key={lm ? `e${lm.n}` : "e"} className={lm ? (lm.covered ? "egg-cover" : "egg-drop") : ""}>
                  <Egg cell={c} scale={eggScale} />
                </span>
              )}
              {c === 0 && isLegal && <span className="w-3 h-3 rounded-full" style={{ background: "#00B894", opacity: 0.55 }} />}
              {lm && <Burst key={`b${lm.n}`} seed={lm.n} />}
            </span>
            {marks?.[i]}
          </button>
        )
      })}
    </div>
  )
}
