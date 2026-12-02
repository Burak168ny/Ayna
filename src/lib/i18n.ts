import tr from '../locales/tr'
import en from '../locales/en'

export type Key = keyof typeof tr
const dicts: Record<string, Partial<Record<Key, string>>> = { tr, en }
let lang: 'tr' | 'en' = 'tr'
let evrensel = false
export const setLang = (l: 'tr' | 'en') => { lang = l; document.documentElement.lang = l }
export const setEvrensel = (e: boolean) => { evrensel = e }
export const getLang = () => lang

/** t('anahtar', {ad: 'x'}). Evrensel modda "anahtar~e" varsa o kullanılır. */
export function t(key: Key | string, vars?: Record<string, string | number>): string {
  const d = dicts[lang] as Record<string, string>, base = tr as Record<string, string>
  let s = (evrensel && (d[key + '~e'] ?? base[key + '~e'])) || d[key] || base[key] || key
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v))
  return s
}
/** Tarih biçimi için yerel ayar. */
export const loc = () => (lang === 'en' ? 'en-GB' : 'tr-TR')
export const getEvrensel = () => evrensel
