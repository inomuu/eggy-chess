// Computer opponents. All of them choose only from `legalMoves`, so they follow the same rules as a human.
import { legalMoves, lineWin, play, type Move, type Result, type Side } from "./eggy-solver"

export type Difficulty = "easy" | "normal" | "hard"

export const other = (s: Side): Side => (s === 1 ? 2 : 1)
const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)]

/** Moves that complete a line for `p` right now. */
export function immediateWins(b: readonly number[], pc: readonly number[], p: Side): Move[] {
  return legalMoves(b, pc, p).filter(m => lineWin(play(b, pc, p, m)[0])?.winner === p)
}

/** EASY: any legal move. */
export function easyMove(b: readonly number[], pc: readonly number[], p: Side): Move {
  return pick(legalMoves(b, pc, p))
}

/** NORMAL: wins when it can, blocks the opponent's immediate wins, and weighs egg sizes. */
export function normalMove(b: readonly number[], pc: readonly number[], p: Side): Move {
  const wins = immediateWins(b, pc, p)
  if (wins.length) {
    const smallest = Math.min(...wins.map(m => m.size))
    return pick(wins.filter(m => m.size === smallest)) // win with the cheapest egg
  }
  const q = other(p)
  const threatened = immediateWins(b, pc, q).length > 0
  let best: Move[] = [], bestScore = -Infinity
  for (const m of legalMoves(b, pc, p)) {
    const [nb, np] = play(b, pc, p, m)
    const oppWins = immediateWins(nb, np, q).length
    let s = -oppWins * 100
    if (threatened && oppWins === 0) s += 50
    s += immediateWins(nb, np, p).length * 9 // threats it sets up for next turn
    if (b[m.cell] !== 0) s += 6 // taking a cell away from the opponent
    if (m.cell === 4) s += 4
    else if (m.cell % 2 === 0) s += 2 // corners
    s -= m.size * 2.5 // keep big eggs for when they matter
    s += Math.random() * 3
    if (s > bestScore) { bestScore = s; best = [m] }
    else if (s === bestScore) best.push(m)
  }
  return pick(best)
}

/** HARD: uses the perfect-play ratings from the solver worker. */
export function hardMove(
  b: readonly number[], pc: readonly number[], p: Side,
  rated: { size: 1 | 2 | 3; cell: number; result: Result; trap: number | null }[],
): Move {
  const now = immediateWins(b, pc, p)
  if (now.length) return pick(now)
  const strip = (m: { size: 1 | 2 | 3; cell: number }): Move => ({ size: m.size, cell: m.cell })
  const win = rated.filter(m => m.result === p)
  if (win.length) return strip(pick(win))
  const draw = rated.filter(m => m.result === 0)
  if (draw.length) return strip(pick(draw))
  // Lost against perfect play: pick the move the opponent is most likely to answer wrongly.
  const top = Math.max(...rated.map(m => m.trap ?? 0))
  return strip(pick(rated.filter(m => (m.trap ?? 0) >= top - 1e-9)))
}
