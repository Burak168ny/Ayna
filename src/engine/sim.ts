// Sahte geçmiş üretici: #lab ve testler için.
import { addDays, dayKey, hash } from './util'
import type { Durum } from '../types'

export function sahteGecmis(d: Durum, gunSayisi: number, seed = 'lab') {
  const bugun = dayKey()
  const r = (s: string, n: number) => hash(seed + s) % n
  d.profil ??= { ad: 'Deneme', mod: 'inanc', yukler: [], sunnetler: [], olusturma: bugun, dil: 'tr' }
  d.profil.olusturma = addDays(bugun, -gunSayisi)
  for (let i = gunSayisi; i >= 1; i--) {
    const k = addDays(bugun, -i)
    if (r(k + 'bos', 10) < 2) continue
    const ilerleme = 1 - i / gunSayisi // zamanla iyileşen bir kişi
    const g = (d.gunler[k] = {} as Durum['gunler'][string])
    g.sabah = { niyet: '', ts: Date.now() }
    g.aksam = {
      yuk: Object.fromEntries(d.profil.yukler.map((y) => [y, Math.max(0, Math.round(4 - ilerleme * 4 + (r(k + y, 3) - 1)))])),
      sunnet: Object.fromEntries(d.profil.sunnetler.map((s) => [s, Math.min(10, Math.round(3 + ilerleme * 6 + r(k + s, 3)))])),
      zorluk: 1 + r(k + 'z', 5), gorev: (['tam', 'kismen', 'yok'] as const)[r(k + 'g', 3)], ts: new Date(k + 'T21:00').getTime(),
      aliskanlik: d.profil.aliskanlik ? Math.max(0, Math.round(d.profil.aliskanlik.baslangic * (1 - ilerleme * 0.6))) : undefined,
    }
    if (r(k + 'd', 4) === 0) g.donusler = [{ ts: new Date(k + 'T22:00').getTime() }]
    g.istigfar = r(k + 'i', 40)
  }
}
