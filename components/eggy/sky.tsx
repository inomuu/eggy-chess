// Full-screen animated pixel sky that sits behind the game.
import { Chick, Cloud, CrackedEgg, FloatEgg, Sparkle } from "./pixel-art"

const CLOUDS: { top: string; variant: 0 | 1 | 2; px: number; dur: number; delay: number; op: number }[] = [
  { top: "6%", variant: 2, px: 5, dur: 95, delay: -10, op: 0.95 },
  { top: "18%", variant: 1, px: 4, dur: 70, delay: -45, op: 0.85 },
  { top: "34%", variant: 0, px: 5, dur: 110, delay: -70, op: 0.9 },
  { top: "52%", variant: 1, px: 5, dur: 85, delay: -20, op: 0.8 },
  { top: "66%", variant: 2, px: 4, dur: 120, delay: -95, op: 0.85 },
  { top: "12%", variant: 0, px: 3, dur: 60, delay: -30, op: 0.7 },
]

const STARS: { left: string; top: string; small?: boolean; delay: number }[] = [
  { left: "8%", top: "24%", delay: 0 }, { left: "20%", top: "58%", small: true, delay: 1.2 },
  { left: "88%", top: "20%", delay: 0.6 }, { left: "78%", top: "44%", small: true, delay: 2.1 },
  { left: "93%", top: "62%", delay: 1.7 }, { left: "4%", top: "70%", small: true, delay: 0.3 },
  { left: "47%", top: "8%", small: true, delay: 2.6 }, { left: "62%", top: "78%", small: true, delay: 1 },
]

const EGGS: { left: string; top: string; px: number; delay: number }[] = [
  { left: "15%", top: "38%", px: 4, delay: 0 },
  { left: "83%", top: "60%", px: 4, delay: 1.3 },
  { left: "70%", top: "14%", px: 2, delay: 0.7 },
  { left: "28%", top: "80%", px: 2, delay: 2 },
]

const DOTS = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 37 + 11) % 100}%`, delay: (i * 1.7) % 12, dur: 10 + (i % 5) * 2.5, size: 3 + (i % 3) * 2,
}))

export default function Sky() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden
      style={{ background: "linear-gradient(180deg, #8EC5FF 0%, #A9D6FF 45%, #CDE8FF 80%, #E3F2FF 100%)" }}>
      {CLOUDS.map((c, i) => (
        <div key={i} className="sky-cloud absolute left-0" style={{ top: c.top, opacity: c.op, animationDuration: `${c.dur}s`, animationDelay: `${c.delay}s` }}>
          <Cloud variant={c.variant} px={c.px} />
        </div>
      ))}
      {STARS.map((s, i) => (
        <div key={i} className="sky-twinkle absolute" style={{ left: s.left, top: s.top, animationDelay: `${s.delay}s` }}>
          <Sparkle small={s.small} px={s.small ? 4 : 3} color="#F4FAFF" />
        </div>
      ))}
      {EGGS.map((e, i) => (
        <div key={i} className="sky-bob absolute hidden sm:block" style={{ left: e.left, top: e.top, animationDelay: `${e.delay}s` }}>
          <FloatEgg px={e.px} />
        </div>
      ))}
      {DOTS.map((d, i) => (
        <span key={i} className="sky-dot absolute rounded-[1px]"
          style={{ left: d.left, width: d.size, height: d.size, animationDelay: `${d.delay}s`, animationDuration: `${d.dur}s` }} />
      ))}

      {/* Checkerboard floor */}
      <div className="absolute inset-x-0 bottom-0 h-10 sm:h-14 border-t-[3px]"
        style={{ borderColor: "#9CC3F5", background: "repeating-conic-gradient(#C9DEFF 0 25%, #EEF5FF 0 50%) 0 0 / 28px 28px" }} />

      {/* Corner mascots */}
      <div className="absolute left-[2%] bottom-6 sm:bottom-9 sky-hop">
        <Chick px={7} className="hidden md:block" delay={0.5} />
        <Chick px={4} className="md:hidden opacity-80" delay={0.5} />
      </div>
      <div className="absolute right-[3%] bottom-7 sm:bottom-10 sky-wobble">
        <CrackedEgg px={8} className="hidden md:block" />
        <CrackedEgg px={4} className="md:hidden opacity-80" />
      </div>
    </div>
  )
}
