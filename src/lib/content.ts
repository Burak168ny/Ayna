import type { Content } from '../types'
import tr from '../../content/build/tr.json'

const enMods = import.meta.glob('../../content/build/en.json', { eager: true, import: 'default' })
const en = Object.values(enMods)[0] as Partial<Content> | undefined

const dolu = (o: object) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== ''))

/** İngilizce içerik eksikse Türkçe kaydı kullanma; sadece çevrilmiş kayıtları göster (uydurma çeviri yok). */
function merge(base: Content, over?: Partial<Content>): Content {
  if (!over) return base
  const out = {} as Content
  for (const key of Object.keys(base) as (keyof Content)[]) {
    const tm = new Map(((over[key] ?? []) as { id: string }[]).map((x) => [x.id, x]))
    // Hasletler, yükler, sünnetler motor için şart: çevirisi yoksa Türkçesi kalır
    const zorunlu = key === 'hasletler' || key === 'yukler' || key === 'sunnetler' || key === 'gorevler'
    // Çevrilmeyen zorunlu kayıt geçmiş için kalır ama listelerde gizlenir (eksik: true)
    ;(out as any)[key] = (base[key] as { id: string }[])
      .map((x) => { const o = tm.get(x.id); return o ? { ...x, ...(zorunlu && 'evrensel' in x && typeof x.evrensel === 'string' && x.evrensel !== '-' ? { evrensel: undefined } : {}), ...dolu(o) } : zorunlu ? { ...x, eksik: true } : x })
      .filter((x) => zorunlu || tm.has(x.id))
  }
  return out
}

const cache: Record<string, Content> = {}
export function getContent(lang: 'tr' | 'en' = 'tr'): Content {
  return (cache[lang] ??= lang === 'en' ? merge(tr as unknown as Content, en) : (tr as unknown as Content))
}
