import { create } from 'zustand'
import { useMemo } from 'react'
import type { Durum, Gun } from '../types'
import { decrypt, deriveKey, encrypt, isEncrypted, newSalt, saltOf, storage } from './db'
import { getEvrensel, getLang } from './i18n'
import { getContent } from './content'
import { hesapla } from '../engine/stats'
import { dayKey } from '../engine/util'
import { setHaptic, setSound } from './audio'

export const bosDurum = (): Durum => ({
  surum: 1, gunler: {}, gorevler: [], munacat: [], gorulen: {},
  ayarlar: { ses: true, titresim: true, hareket: true, tema: 'oto', cumaGunu: 5 },
})

interface Store {
  d: Durum
  hazir: boolean
  kilitli: boolean
  pinli: boolean
  key?: CryptoKey
  salt?: Uint8Array
  init(): Promise<void>
  unlock(pin: string): Promise<boolean>
  lock(): void
  setPin(pin: string | null): Promise<void>
  up(fn: (d: Durum) => void): void
  gun(fn: (g: Gun) => void, k?: string): void
  sifirla(): Promise<void>
  yedekAl(): Promise<string>
  yedekYukle(text: string, pin?: string): Promise<boolean>
}

let timer: ReturnType<typeof setTimeout> | undefined
async function persist() {
  const { d, key, salt, kilitli, hazir } = useStore.getState()
  if (kilitli || !hazir) return
  const raw = key && salt ? await encrypt(d, key, salt) : JSON.stringify(d)
  await storage.save(raw)
}
const schedule = () => { clearTimeout(timer); timer = setTimeout(persist, 250) }
const applySettings = (d: Durum) => {
  setSound(d.ayarlar.ses); setHaptic(d.ayarlar.titresim)
  const t = d.ayarlar.tema
  if (t === 'oto') document.documentElement.removeAttribute('data-theme')
  else document.documentElement.setAttribute('data-theme', t === 'acik' ? 'light' : 'dark')
  document.documentElement.toggleAttribute('data-reduce-motion', !d.ayarlar.hareket)
}
const normalize = (x: Partial<Durum>): Durum => { const b = bosDurum(); return { ...b, ...x, ayarlar: { ...b.ayarlar, ...(x.ayarlar ?? {}) } } as Durum }

export const useStore = create<Store>((set, get) => ({
  d: bosDurum(),
  hazir: false,
  kilitli: false,
  pinli: false,
  async init() {
    const raw = await storage.load()
    if (raw && isEncrypted(raw)) { set({ hazir: true, kilitli: true, pinli: true }); return }
    let d = bosDurum()
    if (raw) try { d = normalize(JSON.parse(raw)) } catch {}
    applySettings(d)
    set({ d, hazir: true })
  },
  async unlock(pin) {
    const raw = await storage.load(); if (!raw) return false
    try {
      const salt = saltOf(raw); const key = await deriveKey(pin, salt)
      const d = normalize(await decrypt<Durum>(raw, key))
      applySettings(d)
      set({ d, key, salt, kilitli: false, pinli: true })
      return true
    } catch { return false }
  },
  lock() { if (get().pinli) { persist(); set({ kilitli: true, d: bosDurum(), key: undefined }) } },
  async setPin(pin) {
    if (pin) { const salt = newSalt(); set({ key: await deriveKey(pin, salt), salt, pinli: true }) }
    else set({ key: undefined, salt: undefined, pinli: false })
    await persist()
  },
  up(fn) {
    const d = structuredClone(get().d); fn(d); applySettings(d); set({ d }); schedule()
  },
  gun(fn, k = dayKey()) { get().up((d) => { fn((d.gunler[k] ??= {})) }) },
  async sifirla() { await storage.clear(); const d = bosDurum(); applySettings(d); set({ d, key: undefined, salt: undefined, pinli: false, kilitli: false }) },
  async yedekAl() {
    const { d, key, salt } = get()
    return key && salt ? await encrypt(d, key, salt) : JSON.stringify(d)
  },
  async yedekYukle(text, pin) {
    try {
      let d: Durum
      if (isEncrypted(text)) { if (!pin) return false; d = await decrypt<Durum>(text, await deriveKey(pin, saltOf(text))) }
      else d = JSON.parse(text)
      if (!d || typeof d !== 'object' || !d.gunler) return false
      get().up((x) => Object.assign(x, normalize(d)))
      return true
    } catch { return false }
  },
}))

export const useC = () => getContent(useStore((s) => s.d.profil?.dil) ?? getLang())
// Profil yokken (ilk giriş) seçilen üslup i18n'de tutulur
export const useEvrensel = () => useStore((s) => (s.d.profil ? s.d.profil.mod === 'evrensel' : null)) ?? getEvrensel()
export function useSonuc() {
  const d = useStore((s) => s.d)
  const c = useC()
  const bugun = dayKey()
  return useMemo(() => hesapla(d, c, bugun), [d, c, bugun])
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') persist() })
}
