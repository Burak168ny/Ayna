import { describe, expect, it } from 'vitest'
import tr from '../content/build/tr.json'
import type { Content, Durum } from '../src/types'
import { BAHCE, COCUK_HIKAYE, SON_EVRE, bahce, evre } from '../src/engine/cocuk'
import { addDays, dayKey } from '../src/engine/util'

const c = tr as unknown as Content
const yeni = (): Durum => ({ surum: 1, gunler: {}, gorevler: [], munacat: [], gorulen: {}, ayarlar: { ses: true, titresim: true, hareket: true, tema: 'oto', cumaGunu: 5 } })

describe('çocuk modu', () => {
  it('iyilikler bahçedeki hasletlere bağlı', () => {
    for (const x of c.cocuk) expect(BAHCE as readonly string[], x.id).toContain(x.haslet)
    for (const h of BAHCE) expect(c.cocuk.some((x) => x.haslet === h), h).toBe(true)
  })
  it('evre monoton, sınırlı ve ilk iyilikte filizlenir', () => {
    expect(evre(0)).toBe(0); expect(evre(1)).toBe(1)
    let p = 0
    for (let n = 0; n < 200; n++) { const e = evre(n); expect(e).toBeGreaterThanOrEqual(p); expect(e).toBeLessThanOrEqual(SON_EVRE); p = e }
  })
  it('bahçe asla küçülmez (iyiliksiz günler dahil)', () => {
    const d = yeni(); const bugun = dayKey(); let once = bahce(d, c)
    for (let i = 60; i >= 0; i--) {
      const k = addDays(bugun, -i)
      if (i % 3) d.gunler[k] = { cocuk: { iyilik: c.cocuk.slice(0, i % 5).map((x) => x.id), ts: 0 } }
      const s = bahce(d, c)
      for (const h of BAHCE) expect(s[h].evre).toBeGreaterThanOrEqual(once[h].evre)
      once = s
    }
  })
  it('çocuk hikâyeleri mevcut', () => {
    const ids = new Set(c.hikayeler.map((h) => h.id))
    for (const id of COCUK_HIKAYE) expect(ids.has(id), id).toBe(true)
  })
})
