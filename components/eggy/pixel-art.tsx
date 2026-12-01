// Pixel-art sprites drawn as SVG rects. Rows are strings; each character maps to a palette colour
// ("." is transparent). Runs of the same colour are merged into one rect.
import type { CSSProperties, ReactNode } from "react"

type Palette = Record<string, string>

function pad(rows: string[]): string[] {
  const w = Math.max(...rows.map(r => r.length))
  const blank = ".".repeat(w + 2)
  return [blank, ...rows.map(r => "." + r.padEnd(w, ".") + "."), blank]
}

/** Adds a one-pixel outline (char "#") around every filled pixel. */
function outlined(rows: string[]): string[] {
  const g = pad(rows).map(r => r.split(""))
  const out = g.map(r => [...r])
  for (let y = 0; y < g.length; y++) for (let x = 0; x < g[y].length; x++) {
    if (g[y][x] !== ".") continue
    const n = [g[y - 1]?.[x], g[y + 1]?.[x], g[y][x - 1], g[y][x + 1]]
    if (n.some(c => c && c !== ".")) out[y][x] = "#"
  }
  return out.map(r => r.join(""))
}

function rects(rows: string[], palette: Palette, dx = 0, dy = 0): ReactNode[] {
  const out: ReactNode[] = []
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const ch = row[x]
      let end = x + 1
      while (end < row.length && row[end] === ch) end++
      if (ch !== "." && palette[ch]) out.push(<rect key={`${y}-${x}`} x={x + dx} y={y + dy} width={end - x} height={1} fill={palette[ch]} />)
      x = end
    }
  })
  return out
}

type SpriteProps = { rows: string[]; palette: Palette; outline?: string; px?: number; className?: string; style?: CSSProperties; children?: ReactNode }

export function Sprite({ rows, palette, outline, px = 4, className, style, children }: SpriteProps) {
  const grid = outline ? outlined(rows) : rows
  const w = Math.max(...grid.map(r => r.length)), h = grid.length
  return (
    <svg width={w * px} height={h * px} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" className={className} style={style} aria-hidden>
      {rects(grid, outline ? { ...palette, "#": outline } : palette)}
      {children}
    </svg>
  )
}

// ── Procedural shapes ──

function eggRows(w: number, h: number, fill = "W", shade = "S", light = "L"): string[] {
  const cy = h * 0.58, a = w / 2
  const rows: string[] = []
  for (let y = 0; y < h; y++) {
    const dy = y + 0.5 - cy, b = dy < 0 ? cy : h - cy
    const hw = a * Math.sqrt(Math.max(0, 1 - (dy / b) ** 2))
    let row = ""
    for (let x = 0; x < w; x++) {
      const dx = x + 0.5 - a
      if (Math.abs(dx) > hw) { row += "."; continue }
      const nx = dx / a, ny = dy / (h / 2)
      if (nx > 0.35 && nx + ny * 0.3 > 0.45) row += shade
      else if (nx < -0.2 && ny < -0.15 && nx > -0.75 && ny > -0.75) row += light
      else row += fill
    }
    rows.push(row)
  }
  return rows
}

function cloudRows(w: number, h: number, blobs: [number, number, number][]): string[] {
  const rows: string[] = []
  for (let y = 0; y < h; y++) {
    let row = ""
    for (let x = 0; x < w; x++) {
      const inside = blobs.some(([cx, cy, r]) => (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r)
      row += !inside ? "." : y > h * 0.68 ? "S" : "W"
    }
    rows.push(row)
  }
  return rows
}

// ── Sprites ──

const CHICK = [
  "......#..#......",
  ".......##.......",
  "....YYYYYYYY....",
  "...YLLYYYYYYY...",
  "..YLLYYYYYYYYY..",
  "..YLYYYYYYYYYY..",
  ".YYYYYYYYYYYYYY.",
  ".YYPPYYOOYYPPYY.",
  ".YYYYYOOOOYYYYY.",
  "YYYYYYYOOYYYYYYY",
  "YYYYYYYYYYYYYYYY",
  "YYYYYYYYYYYYYYYY",
  ".YYYYYYYYYYYYYY.",
  "..YYYYYYYYYYYY..",
  "....YYYYYYYY....",
]
const CHICK_PAL = { Y: "#FFE68F", L: "#FFF7D1", O: "#FFA94D", P: "#FFB0C0", "#": "#5B4A7A" }

/** A round pixel chick that blinks every few seconds. */
export function Chick({ px = 4, className, style, delay = 0 }: { px?: number; className?: string; style?: CSSProperties; delay?: number }) {
  return (
    <Sprite rows={CHICK} palette={CHICK_PAL} outline="#5B4A7A" px={px} className={className} style={style}>
      <g className="pixel-blink-eyes" style={{ animationDelay: `${delay}s`, transformOrigin: "50% 37%" }}>
        <rect x={5} y={6} width={1} height={2} fill="#2D2445" />
        <rect x={12} y={6} width={1} height={2} fill="#2D2445" />
      </g>
    </Sprite>
  )
}

const EGG_SHELL = (() => {
  const rows = eggRows(14, 18)
  // Zig-zag crack across the middle.
  const zig = [9, 8, 9, 10, 9, 8, 9, 10, 9, 8, 9, 10, 9, 8]
  return rows.map((r, y) => r.split("").map((c, x) => (c !== "." && (y === zig[x] || y === zig[x] + 1 && x % 4 === 3) ? "C" : c)).join(""))
})()

/** A white egg with a lavender zig-zag crack. */
export function CrackedEgg({ px = 4, className, style }: { px?: number; className?: string; style?: CSSProperties }) {
  return <Sprite rows={EGG_SHELL} palette={{ W: "#FFFDF7", S: "#E4E0F7", L: "#FFFFFF", C: "#B9A8F0" }} outline="#6A5ACD" px={px} className={className} style={style} />
}

const SKY_EGG = eggRows(10, 13)
/** Small pale-blue floating egg. */
export function FloatEgg({ px = 3, className, style }: { px?: number; className?: string; style?: CSSProperties }) {
  return <Sprite rows={SKY_EGG} palette={{ W: "#DDEEFF", S: "#B5D3F7", L: "#FFFFFF" }} outline="#7FA8E8" px={px} className={className} style={style} />
}

const CLOUDS = [
  cloudRows(34, 14, [[8, 9, 5], [15, 6, 6], [23, 7, 6], [28, 10, 4.5], [17, 10, 5]]),
  cloudRows(24, 11, [[6, 7, 4.5], [12, 5, 5], [18, 7, 4.5]]),
  cloudRows(44, 16, [[8, 11, 5], [16, 7, 7], [26, 6, 7], [35, 10, 5.5], [22, 11, 6]]),
]
export function Cloud({ variant = 0, px = 5, className, style }: { variant?: 0 | 1 | 2; px?: number; className?: string; style?: CSSProperties }) {
  return <Sprite rows={CLOUDS[variant]} palette={{ W: "#FFFFFF", S: "#E3F0FD" }} px={px} className={className} style={style} />
}

const SPARK = ["...W...", "...W...", "..WWW..", "WWWWWWW", "..WWW..", "...W...", "...W..."]
const PLUS = [".W.", "WWW", ".W."]
export function Sparkle({ color = "#FFFFFF", px = 3, small = false, className, style }: { color?: string; px?: number; small?: boolean; className?: string; style?: CSSProperties }) {
  return <Sprite rows={small ? PLUS : SPARK} palette={{ W: color }} px={px} className={className} style={style} />
}
