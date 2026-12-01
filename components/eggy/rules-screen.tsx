"use client"
import { useState, type ReactNode } from "react"
import GamePiece from "../game-piece"
import { Egg, SIZE_KEY } from "./egg-board"
import { sfx } from "@/lib/sfx"

const INK = "#2D3436"

/** A small board cell for illustrations. */
function Cell({ c = 0, tone, children, size = 58 }: { c?: number; tone?: "ok" | "bad" | "win" | "pick"; children?: ReactNode; size?: number }) {
  const bg = tone === "ok" ? "#6FDC8E" : tone === "bad" ? "#FFB3B3" : tone === "win" ? "#FFEAA7" : tone === "pick" ? "#E8E4FF" : "#FFF9E0"
  const bd = tone === "ok" ? "#00B894" : tone === "bad" ? "#E17055" : tone === "win" ? "#E17055" : tone === "pick" ? "#6C5CE7" : INK
  return (
    <div className="relative flex items-center justify-center rounded-[10px] border-[3px] shrink-0"
      style={{ width: size, height: size, background: bg, borderColor: bd, boxShadow: `3px 3px 0 ${INK}` }}>
      {c > 0 && <Egg cell={c} scale={size / 92} />}
      {children}
    </div>
  )
}

const Op = ({ children }: { children: ReactNode }) => <span className="font-pixel text-[14px] text-[#6C5CE7] px-1">{children}</span>

function MiniBoard({ cells, line }: { cells: number[]; line: number[] }) {
  return (
    <div className="grid grid-cols-3 gap-1 p-1.5 rounded-xl border-[3px]" style={{ background: "#A8DCCB", borderColor: INK }}>
      {cells.map((c, i) => <Cell key={i} c={c} size={30} tone={line.includes(i) ? "win" : undefined} />)}
    </div>
  )
}

type Page = { title: string; art: ReactNode; text: ReactNode }

const PAGES: Page[] = [
  {
    title: "YOUR EGGS",
    art: (
      <div className="flex flex-col gap-3">
        {(["player1", "player2"] as const).map(p => (
          <div key={p} className="flex items-end justify-center gap-4">
            {([1, 2, 3] as const).map(s => (
              <div key={s} className="flex flex-col items-center gap-1">
                <GamePiece player={p} size={SIZE_KEY[s]} scale={0.85} />
                <span className="font-pixel text-[7px] text-[#636E72]">{SIZE_KEY[s].toUpperCase()} ×{s === 3 ? 2 : 3}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    ),
    text: <>Each player gets <b>8 eggs</b>: 3 small, 3 medium and 2 large. Blue is Player 1 and goes first. Eggs never come back once used.</>,
  },
  {
    title: "PICK, THEN PLACE",
    art: (
      <div className="flex items-center justify-center gap-2">
        <Cell tone="pick"><GamePiece player="player1" size="medium" scale={0.75} /></Cell>
        <Op>→</Op>
        <Cell tone="ok"><span className="w-3 h-3 rounded-full bg-[#00B894] opacity-60" /></Cell>
        <Op>=</Op>
        <Cell c={2} />
      </div>
    ),
    text: <>Tap an egg size first, then tap a cell. <b>Green cells</b> show where that egg can go.</>,
  },
  {
    title: "BIG COVERS SMALL",
    art: (
      <div className="flex flex-col gap-3 items-center">
        <div className="flex items-center gap-2"><Cell c={4} /><Op>+</Op><Cell c={2} tone="pick" /><Op>=</Op><Cell c={2} tone="ok" /></div>
        <div className="flex items-center gap-2"><Cell c={5} /><Op>+</Op><Cell c={3} tone="pick" /><Op>=</Op><Cell c={3} tone="ok" /></div>
      </div>
    ),
    text: <>A <b>bigger</b> egg can cover a <b>smaller enemy</b> egg. The covered egg is hidden and the cell becomes yours.</>,
  },
  {
    title: "CAN'T COVER THESE",
    art: (
      <div className="flex flex-col gap-2.5 items-center">
        {[[5, 2, "SAME SIZE"], [6, 2, "BIGGER"], [1, 2, "YOUR OWN"]].map(([under, top, why]) => (
          <div key={why as string} className="flex items-center gap-2">
            <Cell c={under as number} size={48} /><Op>+</Op><Cell c={top as number} size={48} tone="pick" />
            <Op>✗</Op><span className="font-pixel text-[7px] w-[74px] text-[#E17055]">{why}</span>
          </div>
        ))}
      </div>
    ),
    text: <>You can&apos;t cover an egg that is the <b>same size or bigger</b>, and you can&apos;t cover <b>your own</b> eggs.</>,
  },
  {
    title: "THREE IN A ROW",
    art: (
      <div className="flex flex-wrap items-center justify-center gap-3">
        <MiniBoard cells={[1, 3, 2, 0, 4, 0, 5, 0, 0]} line={[0, 1, 2]} />
        <MiniBoard cells={[0, 6, 0, 4, 5, 0, 0, 4, 1]} line={[1, 4, 7]} />
        <MiniBoard cells={[3, 0, 4, 0, 2, 0, 5, 0, 1]} line={[0, 4, 8]} />
      </div>
    ),
    text: <>Own three <b>visible</b> eggs in a line — across, down or diagonal — to win. Only the top egg in a cell counts.</>,
  },
  {
    title: "SPECIAL CASES",
    art: (
      <div className="flex items-center justify-center gap-4">
        <MiniBoard cells={[1, 3, 5, 4, 6, 2, 2, 1, 5]} line={[]} />
        <div className="font-pixel text-[8px] leading-[2.2]">
          <div style={{ color: "#4D96FF" }}>P1 · 5 CELLS</div>
          <div style={{ color: "#FF6584" }}>P2 · 4 CELLS</div>
          <div className="text-[#00B894]">→ P1 WINS</div>
        </div>
      </div>
    ),
    text: <>No legal move? Your turn is <b>skipped</b>. When all eggs are used (or nobody can move), whoever owns <b>more cells</b> wins. Equal cells is a draw.</>,
  },
]

export default function RulesScreen({ onBack }: { onBack: () => void }) {
  const [i, setI] = useState(0)
  const [dir, setDir] = useState<1 | -1>(1)
  const page = PAGES[i]
  const go = (n: number) => { sfx.click(); setDir(n < i ? -1 : 1); setI(Math.max(0, Math.min(PAGES.length - 1, n))) }

  return (
    <div className="w-full flex justify-center">
      <div className="font-pixel border-[4px] rounded-2xl overflow-hidden w-full max-w-[520px] bg-white" style={{ borderColor: INK, boxShadow: `8px 8px 0 ${INK}` }}>
        <div className="flex items-center justify-between px-4 py-3 border-b-[3px] text-white" style={{ background: "#6C5CE7", borderColor: INK }}>
          <span className="text-[7px] opacity-80">RULE {i + 1}/{PAGES.length}</span>
          <span className="text-[10px]" style={{ textShadow: "2px 2px 0 #3D2A8A" }}>{page.title}</span>
          <span className="text-[7px] opacity-0">0/0</span>
        </div>

        <div key={i} className={`${dir > 0 ? "slide-from-right" : "slide-from-left"} px-4 py-5 flex flex-col items-center gap-5`} style={{ background: "#FFF8E7" }}>
          <div className="min-h-[210px] flex items-center justify-center">{page.art}</div>
          <p className="font-ui text-[15px] leading-relaxed text-center text-[#2D3436] max-w-[400px] min-h-[78px]">{page.text}</p>
        </div>

        <div className="flex items-center justify-between gap-2 px-3 py-3 border-t-[3px]" style={{ background: INK, borderColor: INK }}>
          <button type="button" onClick={() => go(i - 1)} disabled={i === 0} className="cartoon-btn">◀<span className="max-[359px]:hidden">&nbsp;PREV</span></button>
          <div className="flex" role="tablist" aria-label="Rule pages">
            {PAGES.map((_, n) => (
              <button key={n} type="button" onClick={() => go(n)} aria-label={`Rule ${n + 1}`} aria-selected={n === i} role="tab"
                className="w-5 h-10 flex items-center justify-center"><span className="block w-3 h-3 rounded-sm border-2" style={{ borderColor: "#FFEAA7", background: n === i ? "#FFEAA7" : "transparent" }} /></button>
            ))}
          </div>
          {i < PAGES.length - 1
            ? <button type="button" onClick={() => go(i + 1)} className="cartoon-btn"><span className="max-[359px]:hidden">NEXT&nbsp;</span>▶</button>
            : <button type="button" onClick={onBack} className="cartoon-btn" style={{ background: "#6FDC8E" }}>▶ PLAY</button>}
        </div>
        <button type="button" onClick={onBack} className="w-full min-h-[46px] text-[9px] text-[#6C5CE7] bg-[#F3F1FA] hover:bg-[#E8E4FF]">◀ BACK TO GAME</button>
      </div>
    </div>
  )
}
