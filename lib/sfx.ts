// Tiny chiptune sound effects made with the Web Audio API (no audio files).
let ctx: AudioContext | null = null
let muted = false

export const setMuted = (m: boolean) => { muted = m }

function tone(freq: number, dur: number, type: OscillatorType = "square", when = 0, vol = 0.05, slideTo?: number) {
  if (muted || typeof window === "undefined") return
  try {
    ctx ??= new AudioContext()
    if (ctx.state === "suspended") void ctx.resume()
    const t = ctx.currentTime + when
    const osc = ctx.createOscillator(), gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, t)
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur)
    gain.gain.setValueAtTime(vol, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    osc.connect(gain).connect(ctx.destination)
    osc.start(t)
    osc.stop(t + dur + 0.02)
  } catch { /* audio not available */ }
}

export const sfx = {
  click: () => tone(880, 0.04, "triangle", 0, 0.05),
  select: () => { tone(620, 0.05); tone(930, 0.05, "square", 0.05) },
  place: () => { tone(300, 0.07, "square", 0, 0.06, 520); tone(780, 0.05, "triangle", 0.07) },
  cover: () => { tone(520, 0.08, "square", 0, 0.06, 160); tone(240, 0.1, "square", 0.08, 0.05); tone(900, 0.05, "triangle", 0.16) },
  invalid: () => { tone(180, 0.1, "sawtooth", 0, 0.04); tone(130, 0.14, "sawtooth", 0.1, 0.04) },
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.13, "square", i * 0.1, 0.05)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.18, "triangle", i * 0.15, 0.06)),
  draw: () => [440, 392, 440, 523].forEach((f, i) => tone(f, 0.12, "triangle", i * 0.12, 0.06)),
  skip: () => { tone(400, 0.08, "triangle"); tone(300, 0.1, "triangle", 0.09) },
}
