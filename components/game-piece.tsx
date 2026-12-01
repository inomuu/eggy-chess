import { useId } from "react"

type GamePieceProps = {
  player: "player1" | "player2"
  size: "small" | "medium" | "large"
  /** Multiplies the egg's natural size. */
  scale?: number
  /** Draws a little face (used for mascots, not on the board). */
  face?: boolean
}

const COLORS = {
  player1: { light: "#BFE0FF", body: "#4D96FF", dark: "#1F5FC4", outline: "#16306B", rim: "#8CC2FF" },
  player2: { light: "#FFD3DE", body: "#FF6F92", dark: "#D23463", outline: "#6A1030", rim: "#FFA8BE" },
}

const DIMS: Record<GamePieceProps["size"], [number, number]> = {
  small: [28, 35],
  medium: [42, 52],
  large: [56, 70],
}

const EGG = "M20 3 C30.5 3 37 18 37 29 C37 39.5 29.5 45.5 20 45.5 C10.5 45.5 3 39.5 3 29 C3 18 9.5 3 20 3 Z"

/** A glossy egg drawn in SVG: gradient body, rim light, highlight and a soft floor shadow. */
export default function GamePiece({ player, size, scale = 1, face = false }: GamePieceProps) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "")
  const [w, h] = DIMS[size]
  const c = COLORS[player]
  return (
    <svg width={w * scale} height={h * scale} viewBox="0 0 40 50" style={{ overflow: "visible", display: "block" }} aria-hidden>
      <defs>
        <radialGradient id={`${id}b`} cx="36%" cy="30%" r="78%">
          <stop offset="0" stopColor={c.light} />
          <stop offset="0.45" stopColor={c.body} />
          <stop offset="1" stopColor={c.dark} />
        </radialGradient>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.6" stopColor={c.rim} stopOpacity="0" />
          <stop offset="1" stopColor={c.rim} stopOpacity="0.7" />
        </linearGradient>
      </defs>
      <ellipse cx="20" cy="47.5" rx="13" ry="2.4" fill="#16306B" opacity="0.18" />
      <path d={EGG} fill={`url(#${id}b)`} stroke={c.outline} strokeWidth="2.4" />
      <path d={EGG} fill={`url(#${id}r)`} transform="translate(20 29) scale(0.86) translate(-20 -29)" />
      <ellipse cx="13.5" cy="16" rx="4.6" ry="8" fill="white" opacity="0.5" transform="rotate(20 13.5 16)" />
      <ellipse cx="12" cy="10.5" rx="2.2" ry="2.8" fill="white" opacity="0.85" />
      {face && (
        <g>
          <ellipse cx="14.5" cy="28" rx="1.9" ry="2.5" fill={c.outline} />
          <ellipse cx="25.5" cy="28" rx="1.9" ry="2.5" fill={c.outline} />
          <circle cx="15.1" cy="27.1" r="0.7" fill="white" />
          <circle cx="26.1" cy="27.1" r="0.7" fill="white" />
          <ellipse cx="10.5" cy="32.5" rx="2.6" ry="1.5" fill="#FF9DB5" opacity="0.8" />
          <ellipse cx="29.5" cy="32.5" rx="2.6" ry="1.5" fill="#FF9DB5" opacity="0.8" />
          <path d="M17.5 32 Q20 34.6 22.5 32" fill="none" stroke={c.outline} strokeWidth="1.4" strokeLinecap="round" />
        </g>
      )}
    </svg>
  )
}
