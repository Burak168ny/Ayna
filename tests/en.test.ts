import { describe, expect, it } from 'vitest'
import tr from '../content/build/tr.json'
import en from '../content/build/en.json'
import trUI from '../src/locales/tr'
import enUI from '../src/locales/en'

const T = tr as any, E = en as any

describe('İngilizce', () => {
  it('arayüz anahtarları eksiksiz', () => {
    expect(Object.keys(trUI).filter((k) => !(k in enUI))).toEqual([])
  })
  it('çeviri id’leri Türkçe aslında var', () => {
    for (const k of Object.keys(E)) {
      const ids = new Set(T[k].map((x: any) => x.id))
      for (const x of E[k]) expect(ids.has(x.id), `${k}/${x.id}`).toBe(true)
    }
  })
  it('her metin koşulu İngilizcede iki modda da karşılanır', () => {
    const kosullar = new Set<string>(T.metinler.map((m: any) => m.kosul))
    for (const k of kosullar) {
      const l = E.metinler.filter((m: any) => m.kosul === k)
      expect(l.length, k).toBeGreaterThan(0)
      expect(l.some((m: any) => m.evrensel), k + ' (E)').toBe(true)
    }
  })
  it('motor kayıtlarında metin boş değil', () => {
    for (const y of E.yukler) { expect(y.etiket).toBeTruthy(); expect(y.soru).toBeTruthy() }
    for (const g of E.gorevler) { expect(g.baslik).toBeTruthy(); expect(g.aciklama).toBeTruthy() }
    expect(E.hasletler.length).toBe(T.hasletler.length)
  })
  it('İngilizcede ihlas hikâyesi var', () => {
    expect(E.hikayeler.some((h: any) => h.etiket.includes('ihlas'))).toBe(true)
  })
})
