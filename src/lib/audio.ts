// Sesler WebAudio ile üretilir (dosya yok). İyi ameller: parlak, yükselen; yük girdileri: kısık, koyu.
let ctx: AudioContext | null = null
let enabled = true, haptic = true
export const setSound = (on: boolean) => { enabled = on }
export const setHaptic = (on: boolean) => { haptic = on }
const ac = () => {
  if (!ctx) { try { ctx = new (window.AudioContext || (window as any).webkitAudioContext)() } catch { return null } }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  return ctx
}
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26]
const freq = (semi: number, base = 523.25) => base * Math.pow(2, semi / 12)

function tone(f: number, opts: { type?: OscillatorType; dur?: number; vol?: number; drop?: number; delay?: number; lp?: number } = {}) {
  const a = ac(); if (!a || !enabled) return
  const { type = 'sine', dur = 0.14, vol = 0.18, drop = 0.6, delay = 0, lp } = opts
  const t = a.currentTime + delay
  const o = a.createOscillator(), g = a.createGain()
  o.type = type
  o.frequency.setValueAtTime(f * 1.5, t)
  o.frequency.exponentialRampToValueAtTime(f * drop + f * (1 - drop) * 0.98, t + dur * 0.5)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  let node: AudioNode = o
  o.connect(g); node = g
  if (lp) { const f2 = a.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = lp; g.connect(f2); node = f2 }
  node.connect(a.destination)
  o.start(t); o.stop(t + dur + 0.02)
}
export const vibrate = (ms: number | number[] = 8) => { if (haptic) try { navigator.vibrate?.(ms) } catch {} }

export const sfx = {
  /** Küp doldurma "blop"u: i. küpte ton yükselir */
  blop(i: number, kind: 'iyi' | 'yuk' | 'notr' = 'iyi') {
    if (kind === 'yuk') tone(freq(-12 + (i % 6), 392), { type: 'triangle', vol: 0.09, dur: 0.12, drop: 0.85, lp: 900 })
    else if (kind === 'notr') tone(freq(PENTA[i % PENTA.length], 440), { vol: 0.12, dur: 0.12 })
    else tone(freq(PENTA[i % PENTA.length]), { vol: 0.16, dur: 0.16 })
    vibrate(kind === 'yuk' ? 4 : 8)
  },
  tap() { tone(880, { vol: 0.06, dur: 0.06, drop: 1 }); vibrate(5) },
  full() { [0, 4, 7, 12].forEach((s, i) => tone(freq(s, 659.25), { vol: 0.12, dur: 0.35, delay: i * 0.07 })); vibrate([10, 30, 10]) },
  seal() { tone(196, { type: 'sine', vol: 0.25, dur: 0.5, drop: 0.7 }); [12, 16, 19].forEach((s, i) => tone(freq(s, 261.6), { vol: 0.07, dur: 0.9, delay: 0.15 + i * 0.08 })); vibrate([18, 40, 12]) },
  soft() { tone(330, { type: 'triangle', vol: 0.07, dur: 0.3, drop: 0.9, lp: 1200 }) },
  donus() { [7, 4, 0, 12].forEach((s, i) => tone(freq(s, 392), { vol: 0.1, dur: 0.5, delay: i * 0.12 })); vibrate([8, 60, 8]) },
  bead(i: number) { tone(freq(PENTA[i % 5], 587), { vol: 0.08, dur: 0.1 }); vibrate(6) },
}
