// Nefis motoru: tüm geçmişi baştan oynatarak haslet değerlerini hesaplar (saf ve deterministik).
// Formüller: docs/motor.md
import type { Content, Durum, Etki, Gun } from '../types'
import { addDays, clamp, dayKey, dayRange, diffDays, hash, mean } from './util'

export const K = 40 // gösterim eğrisi: çubuk asla dolmaz
export const V0 = 8 // herkesin içinde bir hayır vardır: başlangıç
export const G = 1 // kazanç katsayısı
export const L = 1.2 // kayıp katsayısı
export const SEV = { buyuk: 2.2, israr: 1.5, kucuk: 1 } as const
export const DONUS_SAAT = 72
export const IHLAS_OLGUNLUK = 21 // gün
export const IHLAS_ORAN = 12 // % — olgunluktan sonra bu oranda iyilik çubuğu oynatmaz

export const display = (v: number) => 100 * (1 - Math.exp(-Math.max(0, v) / K))

export interface Sonuc {
  v: Record<string, number>
  goster: Record<string, number> // 0..100
  seri: Record<string, number[]> // gün gün gösterim (son 60 gün)
  gunler: string[] // seri ile hizalı günler
  gizliIyilik: number // ihlas imtihanında karşılıksız kalan iyilik sayısı
  sonGizli?: string // son karşılıksız iyiliğin günü
  donusSayisi: number
  donusum: string[] // dönüşüme uğramış yük id'leri (Furkân 70 metaforu)
  bugunFark: Record<string, number> // bugünkü değişim (gösterim puanı)
}

interface Kayip { ts: number; etki: Record<string, number>; iade: boolean }

export const puansizGun = (k: string, gunIndex: number) => gunIndex >= 14 && hash('puansiz' + k) % 9 === 0
export const ihlasImtihani = (k: string, anahtar: string, gunIndex: number) => gunIndex >= IHLAS_OLGUNLUK && hash(k + anahtar) % 100 < IHLAS_ORAN

export function hesapla(d: Durum, c: Content, bugun = dayKey()): Sonuc {
  const ids = c.hasletler.map((h) => h.id)
  const v: Record<string, number> = Object.fromEntries(ids.map((i) => [i, V0]))
  const yukMap = new Map(c.yukler.map((y) => [y.id, y]))
  const sunMap = new Map(c.sunnetler.map((s) => [s.id, s]))
  const gorMap = new Map(c.gorevler.map((g) => [g.id, g]))
  const seri: Record<string, number[]> = Object.fromEntries(ids.map((i) => [i, []]))
  const gunler: string[] = []
  const kayiplar: Kayip[] = []
  let gizliIyilik = 0, sonGizli: string | undefined, donusSayisi = 0
  let dunGoster: Record<string, number> = {}

  const kazan = (etki: Etki, oran: number, k: string, anahtar: string, gi: number, imtihan = true) => {
    if (oran <= 0) return
    if (imtihan && ihlasImtihani(k, anahtar, gi)) { gizliIyilik++; sonGizli = k; v.ihlas = (v.ihlas ?? V0) + 0.6; return }
    for (const [h, w] of Object.entries(etki)) if (h in v && w > 0) v[h] += (w * oran * G) / (1 + v[h] / K)
  }
  const kaybet = (etki: Etki, oran: number, ts: number) => {
    const kayip: Record<string, number> = {}
    for (const [h, w] of Object.entries(etki)) {
      if (!(h in v)) continue
      const x = Math.min(v[h], Math.abs(w) * oran * L)
      v[h] -= x
      kayip[h] = x
    }
    kayiplar.push({ ts, etki: kayip, iade: false })
  }

  const ilk = d.profil?.olusturma ?? bugun
  let gi = 0
  for (const k of dayRange(ilk, bugun)) {
    const g: Gun | undefined = d.gunler[k]
    if (g) {
      if (g.sabah) kazan({ zikir: 0.6, ihlas: 0.3 }, 1, k, 'niyet', gi, false)
      const a = g.aksam
      if (a) {
        const ts = a.ts
        kazan({ edep: 0.3, zikir: 0.3 }, 1, k, 'muhasebe', gi, false)
        for (const [id, val] of Object.entries(a.yuk)) {
          const y = yukMap.get(id); if (!y) continue
          if (val > 0) kaybet(y.etki, (val / 5) * SEV[y.agirlik], ts)
          else kazan(y.etki, 0.35, k, 'y' + id, gi)
        }
        for (const [id, val] of Object.entries(a.sunnet)) {
          const s = sunMap.get(id); if (!s) continue
          const max = s.giris === 'oran10' ? 10 : s.giris === 'kup5' ? 5 : 1
          kazan(s.etki, val / max, k, 's' + id, gi)
        }
        const al = d.profil?.aliskanlik
        if (al && a.aliskanlik != null && al.baslangic > 0) {
          const r = a.aliskanlik / al.baslangic
          if (r <= 1) kazan({ hakimiyet: 1.6, sabir: 0.4 }, clamp(1 - r), k, 'aliskanlik', gi)
          else kaybet({ hakimiyet: 1 }, clamp(r - 1, 0, 1), ts)
        }
        const gv = a.gorevId ? gorMap.get(a.gorevId) : undefined
        if (gv && a.gorev) kazan(gv.etki, a.gorev === 'tam' ? 1.5 : a.gorev === 'kismen' ? 0.7 : 0, k, 'g' + gv.id, gi)
        if (a.sukur) kazan({ sukur: 0.8 }, 1, k, 'sukur', gi, false)
        if (a.tefekkur?.cevap) kazan({ zikir: 0.4, ihlas: 0.3 }, 1, k, 'tefekkur', gi, false)
      }
      for (const iy of g.iyilik ?? []) { const gv = gorMap.get(iy); if (gv) kazan(gv.etki, 1, k, 'i' + iy, gi) }
      ;(g.donusler ?? []).forEach((dn, i) => {
        donusSayisi++
        v.tevbe += (2.2 * G) / (1 + i) / (1 + v.tevbe / K)
        // Rahmet: son 72 saatteki kayıpların yarısı geri gelir
        for (const kp of kayiplar) {
          if (kp.iade || dn.ts - kp.ts > DONUS_SAAT * 3600e3 || kp.ts > dn.ts) continue
          for (const [h, x] of Object.entries(kp.etki)) v[h] += x * 0.5
          kp.iade = true
        }
      })
      if (g.istigfar) v.tevbe += (Math.min(g.istigfar, 100) / 100) * 1.2 / (1 + v.tevbe / K)
      if (g.zikir) v.zikir += (Math.min(g.zikir, 100) / 100) * 1.5 / (1 + v.zikir / K)
    }
    if (diffDays(k, bugun) < 60) {
      gunler.push(k)
      for (const id of ids) seri[id].push(display(v[id]))
    }
    if (k === addDays(bugun, -1)) dunGoster = Object.fromEntries(ids.map((i) => [i, display(v[i])]))
    gi++
  }

  const goster = Object.fromEntries(ids.map((i) => [i, display(v[i])]))
  const bugunFark = Object.fromEntries(ids.map((i) => [i, goster[i] - (dunGoster[i] ?? display(V0))]))
  return { v, goster, seri, gunler, gizliIyilik, sonGizli, donusSayisi, donusum: donusumler(d, bugun), bugunFark }
}

/** Furkân 70 metaforu: son 30 günde belirgin azalan yükler. */
export function donusumler(d: Durum, bugun = dayKey()): string[] {
  const out: string[] = []
  for (const id of d.profil?.yukler ?? []) {
    const son: number[] = [], once: number[] = []
    for (let i = 0; i < 60; i++) {
      const val = d.gunler[addDays(bugun, -i)]?.aksam?.yuk[id]
      if (val == null) continue
      ;(i < 30 ? son : once).push(val)
    }
    if (son.length >= 8 && once.length >= 8 && mean(once) >= 0.8 && mean(son) <= mean(once) * 0.5) out.push(id)
  }
  return out
}

/** Ayna buğusu: son kayıttan bu yana geçen güne göre 0..0.8. Değer düşmez, sadece görünüm buğulanır. */
export function bugu(d: Durum, bugun = dayKey()): number {
  const keys = Object.keys(d.gunler).filter((k) => { const g = d.gunler[k]; return g.sabah || g.aksam || g.donusler?.length })
  if (!keys.length) return 0
  const son = keys.sort().at(-1)!
  const n = diffDays(son, bugun)
  return n <= 1 ? 0 : n <= 3 ? 0.25 : n <= 7 ? 0.5 : 0.8
}

/** Kibir sigortası: son 7 günde görünür çubuklar toplamda hızla yükseldiyse. */
export function kibirUyarisi(s: Sonuc): boolean {
  const n = s.gunler.length
  if (n < 8) return false
  let toplam = 0
  for (const [id, a] of Object.entries(s.seri)) if (id !== 'ihlas') toplam += a[n - 1] - a[n - 8]
  return toplam > 22
}
