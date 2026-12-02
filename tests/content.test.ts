import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import tr from '../content/build/tr.json'

const d = tr as any
const H = new Set<string>(d.hasletler.map((h: any) => h.id))
const Y = new Set<string>(d.yukler.map((y: any) => y.id))
const etki = z.record(z.string().refine((k) => H.has(k), 'geçersiz haslet'), z.number())
const taslak = { onay: z.literal('taslak') }

const sema: Record<string, z.ZodTypeAny> = {
  hasletler: z.object({ id: z.string(), ad: z.string().min(2), renk: z.string().regex(/^#/) }),
  yukler: z.object({ id: z.string(), soru: z.string().min(5), etki, ...taslak }),
  sunnetler: z.object({ id: z.string(), soru: z.string().min(5), etki, ...taslak }),
  gorevler: z.object({ id: z.string(), basamak: z.number().int().min(1).max(7), sure: z.number().positive(), baslik: z.string().min(3), etki, hitap: z.array(z.string().refine((h) => H.has(h) || Y.has(h))), ...taslak }),
  sozler: z.object({ id: z.string(), tur: z.enum(['ayet', 'hadis', 'soz']), metin: z.string().min(5), ...taslak }),
  tefekkur: z.object({ id: z.string(), soru: z.string().min(5), ...taslak }),
  metinler: z.object({ id: z.string(), kosul: z.string(), metin: z.string().min(3), ...taslak }),
  hikayeler: z.object({ id: z.string(), baslik: z.string(), metin: z.string().min(40), ders: z.string().min(5), ...taslak }),
}

describe('içerik', () => {
  for (const [k, s] of Object.entries(sema)) {
    it(`${k}: şema ve benzersiz id`, () => {
      const arr = d[k] as any[]
      expect(arr.length).toBeGreaterThan(0)
      for (const x of arr) { const r = s.safeParse(x); if (!r.success) throw new Error(`${k}/${x.id}: ${r.error.message}`) }
      expect(new Set(arr.map((x) => x.id)).size).toBe(arr.length)
    })
  }
  it('hadisler kaynaklı', () => {
    for (const s of d.sozler.filter((x: any) => x.tur !== 'soz')) expect(s.kaynak, s.id).toBeTruthy()
  })
  it('makam etiketi yok', () => {
    const yasak = /(levvâme oldun|mutmainne oldun|seviye atladın|makamına ulaştın)/i
    expect(JSON.stringify(d)).not.toMatch(yasak)
  })
  it('temel koşul metinleri var', () => {
    for (const k of ['niyet', 'sukur', 'kapanis', 'donus', 'kanaat', 'ihlas', 'tevazu']) expect(d.metinler.some((m: any) => m.kosul === k), k).toBe(true)
  })
})
