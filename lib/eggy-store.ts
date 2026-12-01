// Settings, scores and stats, saved in localStorage.
import { useSyncExternalStore } from "react"
import type { Difficulty } from "./eggy-ai"
import type { Side } from "./eggy-solver"
import { setMuted } from "./sfx"

export type Mode = "local" | "cpu"
export type Saved = {
  muted: boolean
  mode: Mode
  difficulty: Difficulty
  humanSide: Side
  /** Running score for each mode: [Player 1, Player 2]. */
  scores: Record<Mode, [number, number]>
  stats: { played: number; p1: number; p2: number; draws: number }
}

const KEY = "eggy-chess:v1"
const DEFAULT: Saved = {
  muted: false, mode: "local", difficulty: "normal", humanSide: 1,
  scores: { local: [0, 0], cpu: [0, 0] },
  stats: { played: 0, p1: 0, p2: 0, draws: 0 },
}

let state = DEFAULT
let hydrated = false
const subs = new Set<() => void>()

function hydrate() {
  if (hydrated || typeof window === "undefined") return
  hydrated = true
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw) as Partial<Saved>
      state = { ...DEFAULT, ...s, scores: { ...DEFAULT.scores, ...s.scores }, stats: { ...DEFAULT.stats, ...s.stats } }
    }
  } catch { /* ignore broken storage */ }
  setMuted(state.muted)
}

const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }
const snapshot = () => { hydrate(); return state }

export function useSaved(): Saved {
  return useSyncExternalStore(subscribe, snapshot, () => DEFAULT)
}

export function updateSaved(fn: (s: Saved) => Saved) {
  hydrate()
  state = fn(state)
  setMuted(state.muted)
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* storage full or blocked */ }
  subs.forEach(f => f())
}
