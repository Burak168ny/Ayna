import type { Content, Durum, Gorev, Metin, Soz, Sunnet, Yuk } from '../types'
import { addDays, dayKey, diffDays, hash, pick, pickN } from '../engine/util'

export const yukSoru = (y: Yuk, ev: boolean) => (ev && y.evrensel) || y.soru
export const sunSoru = (s: Sunnet, ev: boolean) => (ev && s.evrensel && s.evrensel !== '-' && s.evrensel) || s.soru

export function aktifGorev(d: Durum, c: Content): { g: Gorev; gun: number; bitti: boolean } | undefined {
  const a = [...d.gorevler].reverse().find((x) => !x.bitti)
  const g = a && c.gorevler.find((x) => x.id === a.id)
  if (!a || !g) return undefined
  const gun = diffDays(a.baslangic, dayKey()) + 1
  return { g, gun, bitti: gun > g.sure }
}

export const metin = (c: Content, kosul: string, seed: string, ev: boolean): Metin | undefined =>
  pick(c.metinler.filter((m) => m.kosul === kosul && (!ev || m.evrensel)), seed + kosul)
export const metinler = (c: Content, kosul: string, n: number, seed: string, ev: boolean): Metin[] =>
  pickN(c.metinler.filter((m) => m.kosul === kosul && (!ev || m.evrensel)), n, seed + kosul)

export function gununSozu(c: Content, k: string, ev: boolean, etiket?: string[]): Soz | undefined {
  const tum = c.sozler.filter((s) => !ev || s.evrensel)
  const uygun = etiket?.length ? tum.filter((s) => s.etiket.some((e) => etiket.includes(e))) : []
  return pick(uygun.length >= 5 && hash(k) % 2 ? uygun : tum, 'soz' + k)
}

export const selam = (h = new Date().getHours()) => (h < 5 ? 'gece' : h < 11 ? 'sabah' : h < 17 ? 'gun' : h < 22 ? 'aksam' : 'gece')
export const dun = () => addDays(dayKey(), -1)

export const UZUVLAR = ['goz', 'dil', 'kulak', 'el', 'ayak', 'mide', 'iffet', 'kalp', 'kulhakki', 'ibadet', 'aliskanlik'] as const

export function indir(ad: string, text: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  a.download = ad
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
