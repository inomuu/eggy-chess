"use client"
import { useState } from "react"
import Sky from "./eggy/sky"
import PlayScreen from "./eggy/play-screen"
import RulesScreen from "./eggy/rules-screen"
import TrainScreen from "./eggy/train-screen"
import { Chick, CrackedEgg, Sparkle } from "./eggy/pixel-art"
import { updateSaved, useSaved } from "@/lib/eggy-store"
import { sfx } from "@/lib/sfx"

type Tab = "play" | "rules" | "train"
const TABS: { id: Tab; label: string }[] = [
  { id: "play", label: "▶ PLAY" },
  { id: "rules", label: "? RULES" },
  { id: "train", label: "★ TRAIN" },
]
const TITLE_SHADOW = "-3px -3px 0 white, 3px -3px 0 white, -3px 3px 0 white, 3px 3px 0 white, 0 3px 0 white, 3px 0 0 white, 6px 6px 0 #2D3436"

export default function EggyApp() {
  const [tab, setTab] = useState<Tab>("play")
  const saved = useSaved()
  const go = (t: Tab) => { if (t !== tab) sfx.click(); setTab(t) }

  return (
    <>
      <Sky />
      <main className="relative z-10 h-[100dvh] flex flex-col px-2 pt-2 md:px-3">
        <div className="max-w-5xl mx-auto w-full flex flex-col h-full min-h-0">
          {/* Header */}
          <header className="relative shrink-0 flex items-end justify-center gap-3 sm:gap-5 pt-1 pb-2">
            <Chick px={4} className="hidden sm:block mb-1 title-float" delay={2} />
            <div className="text-center">
              <div className="relative inline-block">
                <Sparkle className="absolute -left-6 sm:-left-9 -top-1 sky-twinkle" color="#FFD36B" px={3} />
                <Sparkle className="absolute -right-6 sm:-right-9 top-2 sky-twinkle" color="#FF9FB3" px={3} style={{ animationDelay: "1.4s" }} />
                <h1 className="font-pixel text-[22px] sm:text-[30px] md:text-[36px] leading-none tracking-wide">
                  <span style={{ color: "#4D96FF", textShadow: TITLE_SHADOW }}>EGGY </span>
                  <span style={{ color: "#FF6584", textShadow: TITLE_SHADOW }}>CHESS</span>
                </h1>
              </div>
              <div className="font-pixel text-[8px] sm:text-[10px] mt-2.5" style={{ color: "#6C5CE7", textShadow: "1px 1px 0 white" }}>
                TIC · TAC · TOE
              </div>
            </div>
            <CrackedEgg px={3} className="hidden sm:block mb-1 sky-wobble" />

            <button type="button" onClick={() => updateSaved(s => ({ ...s, muted: !s.muted }))}
              aria-label={saved.muted ? "Turn sound on" : "Mute sound"} title={saved.muted ? "Sound off" : "Sound on"}
              className="absolute right-0 top-1 font-pixel w-9 h-9 sm:w-10 sm:h-10 rounded-xl border-[3px] bg-white flex items-center justify-center text-[15px]"
              style={{ borderColor: "#2D3436", boxShadow: "3px 3px 0 #2D3436" }}>
              {saved.muted ? "🔇" : "🔊"}
            </button>
          </header>

          {/* Tabs */}
          <nav className="grid grid-cols-3 gap-1 p-1.5 mb-3 shrink-0 rounded-2xl border-[3px] bg-[#FFFBF0]"
            style={{ borderColor: "#2D3436", boxShadow: "4px 4px 0 #2D3436" }}>
            {TABS.map(t => (
              <button key={t.id} type="button" onClick={() => go(t.id)} aria-pressed={tab === t.id}
                className={`font-pixel text-[8px] md:text-[11px] rounded-xl py-2.5 transition-colors ${tab === t.id ? "text-white" : "text-[#636E72] hover:bg-[#F0ECFF]"}`}
                style={tab === t.id ? { background: "#6C5CE7", boxShadow: "inset 0 -3px 0 #4B3BC4" } : undefined}>
                {t.label}
              </button>
            ))}
          </nav>

          {/* Screens stay mounted so a match survives a trip to the rules. */}
          <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden pb-16 sm:pb-20 px-1">
            <section hidden={tab !== "play"} className="panel-in pt-1 pb-3"><PlayScreen onGoTrain={() => go("train")} /></section>
            <section hidden={tab !== "rules"} className="panel-in pt-1 pb-3"><RulesScreen onBack={() => go("play")} /></section>
            <section hidden={tab !== "train"} className="panel-in pt-1 pb-3"><TrainScreen /></section>
          </div>
        </div>
      </main>
    </>
  )
}
