export const pad = (n: number) => String(n).padStart(2, '0')
export const dayKey = (d: Date = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const parseDay = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d) }
export const addDays = (k: string, n: number) => { const d = parseDay(k); d.setDate(d.getDate() + n); return dayKey(d) }
export const diffDays = (a: string, b: string) => Math.round((parseDay(b).getTime() - parseDay(a).getTime()) / 864e5)
export function* dayRange(from: string, to: string) { for (let k = from; k <= to; k = addDays(k, 1)) yield k }

/** FNV-1a: deterministik "rastgelelik" (aynı gün aynı sonuç). */
export function hash(s: string) {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) }
  return h >>> 0
}
export const pick = <T,>(arr: T[], seed: string): T | undefined => (arr.length ? arr[hash(seed) % arr.length] : undefined)
export function pickN<T>(arr: T[], n: number, seed: string): T[] {
  const a = arr.map((x, i) => ({ x, k: hash(seed + ':' + i) })).sort((p, q) => p.k - q.k)
  return a.slice(0, n).map((y) => y.x)
}
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const mean = (a: number[]) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0)
