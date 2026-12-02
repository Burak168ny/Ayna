// Kalıcı saklama: IndexedDB (yoksa localStorage, o da yoksa bellek). Veri telefondan dışarı çıkmaz.
// PIN varsa tüm durum PBKDF2(PIN) ile türetilen anahtarla AES-GCM şifrelenir.
const DB = 'ayna', STORE = 'kv', KEY = 'durum'
const mem: Record<string, string> = {}

function idb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1)
    r.onupgradeneeded = () => r.result.createObjectStore(STORE)
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })
}
async function rawGet(k: string): Promise<string | undefined> {
  try {
    const db = await idb()
    return await new Promise((res, rej) => { const q = db.transaction(STORE).objectStore(STORE).get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error) })
  } catch {
    try { return localStorage.getItem('ayna:' + k) ?? undefined } catch { return mem[k] }
  }
}
async function rawSet(k: string, v: string | undefined) {
  try {
    const db = await idb()
    await new Promise<void>((res, rej) => { const s = db.transaction(STORE, 'readwrite').objectStore(STORE); const q = v == null ? s.delete(k) : s.put(v, k); q.onsuccess = () => res(); q.onerror = () => rej(q.error) })
  } catch {
    try { v == null ? localStorage.removeItem('ayna:' + k) : localStorage.setItem('ayna:' + k, v) } catch { if (v == null) delete mem[k]; else mem[k] = v }
  }
}

const enc = new TextEncoder(), dec = new TextDecoder()
const b64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b instanceof Uint8Array ? b : new Uint8Array(b))))
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))
const b64big = (b: ArrayBuffer) => { const u = new Uint8Array(b); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s) }

export async function deriveKey(pin: string, salt: Uint8Array) {
  const base = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt as BufferSource, iterations: 210000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
}
export async function encrypt(obj: unknown, key: CryptoKey, salt: Uint8Array) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(obj)))
  return JSON.stringify({ v: 1, salt: b64(salt), iv: b64(iv), ct: b64big(ct) })
}
export async function decrypt<T>(raw: string, key: CryptoKey): Promise<T> {
  const o = JSON.parse(raw)
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(o.iv) as BufferSource }, key, unb64(o.ct) as BufferSource)
  return JSON.parse(dec.decode(pt))
}
export const saltOf = (raw: string) => unb64(JSON.parse(raw).salt)
export const isEncrypted = (raw?: string) => !!raw && raw.startsWith('{"v":1,"salt"')
export const newSalt = () => crypto.getRandomValues(new Uint8Array(16))

export const storage = {
  load: () => rawGet(KEY),
  save: (s: string) => rawSet(KEY, s),
  clear: () => rawSet(KEY, undefined),
}
