import { describe, expect, it } from 'vitest'
import tr from '../content/build/tr.json'
import type { Content, Durum } from '../src/types'
import { bugu, display, hesapla, ihlasImtihani, kibirUyarisi } from '../src/engine/stats'
import { acikBasamak, gorevOner, rapor } from '../src/engine/report'
import { sahteGecmis } from '../src/engine/sim'
import { addDays, dayKey } from '../src/engine/util'

const c = tr as unknown as Content
const bugun = dayKey()
const yeni = (): Durum => ({
  surum: 1, gunler: {}, gorevler: [], munacat: [], gorulen: {},
  ayarlar: { ses: true, titresim: true, hareket: true, tema: 'oto', cumaGunu: 5 },
  profil: { ad: 'T', mod: 'inanc', yukler: c.yukler.slice(0, 4).map((y) => y.id), sunnetler: c.sunnetler.slice(0, 3).map((s) => s.id), olusturma: bugun, dil: 'tr', aliskanlik: { ad: 'sigara', baslangic: 15, birim: 'adet' } },
})
const ts = (k: string, h = 21) => new Date(`${k}T${String(h).padStart(2, '0')}:00`).getTime()

describe('motor', () => {
  it('gösterim asla 100 olmaz', () => {
    expect(display(1e6)).toBeLessThan(100.0001)
    expect(display(400)).toBeLessThan(100)
    expect(display(0)).toBe(0)
  })

  it('deterministik', () => {
    const d = yeni(); sahteGecmis(d, 60, 'x')
    expect(hesapla(d, c, bugun).goster).toEqual(hesapla(structuredClone(d), c, bugun).goster)
  })

  it('60 gün iyileşen kişi: değerler 0..100 içinde ve hakimiyet artar', () => {
    const d = yeni(); sahteGecmis(d, 60, 'y')
    const s = hesapla(d, c, bugun)
    for (const x of Object.values(s.goster)) { expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThan(100) }
    const h = s.seri.hakimiyet
    expect(h.at(-1)!).toBeGreaterThan(h[0])
  })

  it('azalan getiri: aynı iyilik yüksek seviyede daha az artırır', () => {
    const d = yeni()
    const s0 = hesapla(d, c, bugun).v.sabir
    const g1 = (d: Durum, k: string) => { d.gunler[k] = { aksam: { yuk: {}, sunnet: {}, aliskanlik: 0, ts: ts(k) } } as any }
    const d1 = structuredClone(d); g1(d1, bugun)
    const art1 = hesapla(d1, c, bugun).v.hakimiyet - hesapla(d, c, bugun).v.hakimiyet
    const d2 = structuredClone(d); d2.profil!.olusturma = addDays(bugun, -40)
    for (let i = 40; i >= 1; i--) g1(d2, addDays(bugun, -i))
    const once = hesapla(d2, c, bugun).v.hakimiyet
    g1(d2, bugun)
    const art2 = hesapla(d2, c, bugun).v.hakimiyet - once
    expect(art2).toBeLessThan(art1)
    expect(s0).toBeGreaterThan(0)
  })

  it('dönüş 72 saat içindeki kaybın yarısını iade eder ve tövbeyi artırır', () => {
    const y = c.yukler.find((x) => x.agirlik === 'buyuk')!
    const d = yeni(); d.profil!.yukler = [y.id]; d.profil!.aliskanlik = undefined
    d.gunler[bugun] = { aksam: { yuk: { [y.id]: 5 }, sunnet: {}, ts: ts(bugun, 20) } } as any
    const dus = hesapla(d, c, bugun)
    const d2 = structuredClone(d); d2.gunler[bugun].donusler = [{ ts: ts(bugun, 22) }]
    const don = hesapla(d2, c, bugun)
    const h = Object.keys(y.etki)[0]
    expect(don.v[h]).toBeGreaterThan(dus.v[h])
    expect(don.v.tevbe).toBeGreaterThan(dus.v.tevbe)
    expect(don.donusSayisi).toBe(1)
  })

  it('ağırlık: büyük yük küçükten fazla düşürür', () => {
    const b = c.yukler.find((x) => x.agirlik === 'buyuk')!
    const k = c.yukler.find((x) => x.agirlik === 'kucuk' && Object.keys(x.etki).some((h) => h in b.etki))!
    const h = Object.keys(b.etki).find((h) => h in k.etki)!
    const kayip = (id: string) => { const d = yeni(); d.gunler[bugun] = { aksam: { yuk: { [id]: 5 }, sunnet: {}, ts: ts(bugun) } } as any; return 8 - hesapla(d, c, bugun).v[h] }
    expect(kayip(b.id) / Math.abs(b.etki[h])).toBeGreaterThan(kayip(k.id) / Math.abs(k.etki[h]))
  })

  it('ihlas imtihanı yalnız olgunluktan sonra ve ~%12 oranında', () => {
    expect(ihlasImtihani('2026-01-01', 'a', 5)).toBe(false)
    let n = 0
    for (let i = 0; i < 2000; i++) if (ihlasImtihani('k' + i, 's', 30)) n++
    expect(n / 2000).toBeGreaterThan(0.07); expect(n / 2000).toBeLessThan(0.17)
    const d = yeni(); sahteGecmis(d, 90, 'z')
    expect(hesapla(d, c, bugun).gizliIyilik).toBeGreaterThan(0)
  })

  it('buğu: değer düşmez, sadece ayna buğulanır', () => {
    const d = yeni(); d.profil!.olusturma = addDays(bugun, -10)
    d.gunler[addDays(bugun, -10)] = { aksam: { yuk: {}, sunnet: {}, ts: ts(addDays(bugun, -10)) } } as any
    expect(bugu(d, bugun)).toBeGreaterThan(0.4)
    const a = hesapla(d, c, addDays(bugun, -9)).goster, b = hesapla(d, c, bugun).goster
    for (const k of Object.keys(a)) expect(b[k]).toBeCloseTo(a[k], 6)
  })

  it('kibir uyarısı boş geçmişte yok', () => {
    expect(kibirUyarisi(hesapla(yeni(), c, bugun))).toBe(false)
  })

  it('rapor türleri', () => {
    expect(rapor(yeni(), c, 7).tur).toBe('az_veri')
    const d = yeni(); sahteGecmis(d, 60, 'r')
    const r = rapor(d, c, 30)
    expect(['zor', 'iyi', 'denge', 'dusus']).toContain(r.tur)
    expect(r.agirlikli).toBeGreaterThanOrEqual(0); expect(r.agirlikli).toBeLessThanOrEqual(1)
  })

  it('görev önerisi açık basamaklardan ve benzersiz', () => {
    const d = yeni()
    const o = gorevOner(d, c, hesapla(d, c, bugun), 3)
    expect(o.length).toBe(3)
    expect(new Set(o.map((g) => g.id)).size).toBe(3)
    for (const g of o) expect(g.basamak).toBeLessThanOrEqual(acikBasamak(d))
    d.profil!.mod = 'evrensel'
    for (const g of gorevOner(d, c, hesapla(d, c, bugun), 5)) expect(g.evrensel).toBe(true)
  })
})
