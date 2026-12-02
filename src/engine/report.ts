// Ayna raporu ve görev önerisi (saf fonksiyonlar)
import type { Content, Durum, Gorev, Metin } from '../types'
import { addDays, dayKey, dayRange, hash, mean, pick } from './util'
import { kibirUyarisi, type Sonuc } from './stats'

export type RaporTur = 'az_veri' | 'zor' | 'iyi' | 'denge' | 'dusus'

export interface Rapor {
  bas: string; son: string
  aksamSayisi: number; gunSayisi: number; donus: number; istigfar: number
  ortZorluk: number
  yukOrt: Record<string, number> // 0..5
  sunnetOrt: Record<string, number> // 0..1
  aliskanlikOrt?: number
  performans: number // 0..1 (yüklerden uzak durma + sünnet)
  agirlikli: number // yük ağırlığıyla tartılmış
  onceki?: number
  tur: RaporTur
  gorevTam: number
}

function donemOzet(d: Durum, c: Content, bas: string, son: string) {
  const sunMap = new Map(c.sunnetler.map((s) => [s.id, s]))
  let aksam = 0, gun = 0, donus = 0, istigfar = 0, gorevTam = 0
  const zor: number[] = [], al: number[] = []
  const yuk: Record<string, number[]> = {}, sun: Record<string, number[]> = {}
  for (const k of dayRange(bas, son)) {
    gun++
    const g = d.gunler[k]; if (!g) continue
    donus += g.donusler?.length ?? 0
    istigfar += g.istigfar ?? 0
    const a = g.aksam; if (!a) continue
    aksam++
    if (a.zorluk) zor.push(a.zorluk)
    if (a.aliskanlik != null) al.push(a.aliskanlik)
    if (a.gorev === 'tam') gorevTam++
    for (const [id, x] of Object.entries(a.yuk)) (yuk[id] ??= []).push(x)
    for (const [id, x] of Object.entries(a.sunnet)) {
      const s = sunMap.get(id); const max = s?.giris === 'oran10' ? 10 : s?.giris === 'kup5' ? 5 : 1
      ;(sun[id] ??= []).push(x / max)
    }
  }
  const yukOrt = Object.fromEntries(Object.entries(yuk).map(([k, a]) => [k, mean(a)]))
  const sunnetOrt = Object.fromEntries(Object.entries(sun).map(([k, a]) => [k, mean(a)]))
  const parcalar = [...Object.values(yukOrt).map((x) => 1 - x / 5), ...Object.values(sunnetOrt)]
  const performans = parcalar.length ? mean(parcalar) : 0
  const ortZorluk = zor.length ? mean(zor) : 3
  // Kanaat: ağır yük altında tutunmak daha kıymetlidir
  const agirlikli = Math.min(1, performans * (1 + (ortZorluk - 3) * 0.15))
  return { aksam, gun, donus, istigfar, gorevTam, yukOrt, sunnetOrt, aliskanlikOrt: al.length ? mean(al) : undefined, performans, ortZorluk, agirlikli }
}

export function rapor(d: Durum, c: Content, gunSayisi: number, son = dayKey()): Rapor {
  const bas = addDays(son, -(gunSayisi - 1))
  const o = donemOzet(d, c, bas, son)
  const once = donemOzet(d, c, addDays(bas, -gunSayisi), addDays(bas, -1))
  const onceki = once.aksam >= 2 ? once.agirlikli : undefined
  let tur: RaporTur
  if (o.aksam < Math.max(2, Math.round(gunSayisi / 7))) tur = 'az_veri'
  else if (onceki != null && o.agirlikli - onceki >= 0.08) tur = 'iyi'
  else if (o.ortZorluk >= 3.5) tur = 'zor'
  else if (onceki != null && onceki - o.agirlikli >= 0.08) tur = 'dusus'
  else tur = 'denge'
  return {
    bas, son, aksamSayisi: o.aksam, gunSayisi: o.gun, donus: o.donus, istigfar: o.istigfar, ortZorluk: o.ortZorluk,
    yukOrt: o.yukOrt, sunnetOrt: o.sunnetOrt, aliskanlikOrt: o.aliskanlikOrt, performans: o.performans,
    agirlikli: o.agirlikli, onceki, tur, gorevTam: o.gorevTam,
  }
}

/** Koşula göre metin seç. Rapor dili asla "günahın sevgidir" demez; zor dönemde ümit, iyi dönemde tevazu. */
export function metinSec(c: Content, kosul: string, seed: string, evrensel = false): Metin | undefined {
  const aday = c.metinler.filter((m) => m.kosul === kosul && (!evrensel || m.evrensel))
  return pick(aday, seed)
}

export function raporMetinleri(c: Content, r: Rapor, seed: string, evrensel = false): Metin[] {
  const kosullar: Record<RaporTur, string[]> = {
    az_veri: ['az_veri', 'umit'],
    zor: ['zor', 'kanaat', 'umit'],
    iyi: ['iyi', 'tevazu'],
    denge: ['denge', 'kanaat'],
    dusus: ['dusus', 'umit', 'kanaat'],
  }
  const out = kosullar[r.tur].map((k, i) => metinSec(c, k, seed + i, evrensel)).filter(Boolean) as Metin[]
  if (r.donus > 0) { const m = metinSec(c, 'donus_rapor', seed + 'd', evrensel); if (m) out.push(m) }
  return out
}

/** En fazla kaçıncı basamağa kadar görev önerilir: küçük adımlarla, tamamlanan görevle açılır. */
export function acikBasamak(d: Durum) {
  let tam = 0
  for (const g of Object.values(d.gunler)) if (g.aksam?.gorev === 'tam') tam++
  return Math.min(7, 2 + Math.floor(tam / 4))
}

export function gorevOner(d: Durum, c: Content, s: Sonuc | undefined, n = 3, seed = dayKey()): Gorev[] {
  const p = d.profil
  const evrensel = p?.mod === 'evrensel'
  const maxB = acikBasamak(d)
  const yakin = new Set(d.gorevler.slice(-12).map((g) => g.id))
  const zayif = s
    ? Object.entries(s.goster).filter(([id]) => id !== 'ihlas' && id !== 'tevbe').sort((a, b) => a[1] - b[1]).slice(0, 5).map(([id]) => id)
    : []
  const kibir = s ? kibirUyarisi(s) : false
  const secili = new Set(p?.yukler ?? [])
  const yukEtki = new Set((p?.yukler ?? []).flatMap((y) => Object.keys(c.yukler.find((x) => x.id === y)?.etki ?? {})))
  const puan = (g: Gorev) => {
    let x = 0
    for (const h of g.hitap) if (secili.has(h)) x += 4
    for (const h of Object.keys(g.etki)) { if (zayif.includes(h)) x += 2; if (yukEtki.has(h)) x += 1 }
    if (kibir && g.etki.tevazu) x += 6
    x += (hash(seed + g.id) % 100) / 40
    return x
  }
  return c.gorevler
    .filter((g) => !g.eksik && g.basamak <= maxB && !yakin.has(g.id) && (!evrensel || g.evrensel))
    .sort((a, b) => puan(b) - puan(a))
    .slice(0, n)
}
