// İçerik kaynaklarını (content/<dil>/*.txt|md, insan tarafından düzenlenebilir) JSON'a çevirir.
// Biçim: her satır bir kayıt, alanlar " | " ile ayrılır. "# anahtar: değer" satırı sonraki kayıtlara bağlam verir.
// "//" ile başlayan satırlar yorumdur. Ayrıntı: docs/icerik-bicimi.md
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const contentDir = path.join(root, 'content')
const outDir = path.join(contentDir, 'build')
fs.mkdirSync(outDir, { recursive: true })

const parseEtki = (s = '') =>
  Object.fromEntries(
    s.split(',').map((x) => x.trim()).filter(Boolean).map((x) => {
      const [k, v] = x.split(':')
      return [k.trim(), Number(v ?? 1)]
    }),
  )
const list = (s = '') => s.split(',').map((x) => x.trim()).filter(Boolean)
const opt = (s) => (s && s.trim() ? s.trim() : undefined)

function lines(file, cb) {
  if (!fs.existsSync(file)) return []
  const ctx = {}
  const out = []
  fs.readFileSync(file, 'utf8').split('\n').forEach((raw, i) => {
    const line = raw.trim()
    if (!line || line.startsWith('//')) return
    const h = line.match(/^#\s*([\wçğıöşü]+)\s*:\s*(.+)$/i)
    if (h) { ctx[h[1]] = h[2].trim(); return }
    const f = line.split('|').map((x) => x.trim())
    try { out.push(cb(f, { ...ctx })) } catch (e) { throw new Error(`${file}:${i + 1} ${e.message}`) }
  })
  return out
}

const AGIRLIK = { B: 'buyuk', I: 'israr', K: 'kucuk' }
const GIRIS = { oran: 'oran10', evet: 'evet', kup: 'kup5' }
const TUR = { A: 'ayet', H: 'hadis', S: 'soz' }

function build(lang) {
  const dir = path.join(contentDir, lang)
  if (!fs.existsSync(dir)) return
  const p = (n) => path.join(dir, n)
  const data = {}
  const asil = lang === 'tr' // çeviri dillerinde aşağıdaki dört tür ayrı biçimde okunur

  if (asil) data.hasletler = lines(p('hasletler.txt'), (f) => ({
    id: f[0], ad: f[1], evrenselAd: f[2], grup: f[3], renk: f[4], tanim: f[5], karsi: f[6],
    evrenselTanim: opt(f[7]), gizli: f[0] === 'ihlas' || undefined,
  }))

  if (asil) data.yukler = lines(p('yukler.txt'), (f, c) => {
    if (!AGIRLIK[f[1]]) throw new Error('ağırlık B/I/K olmalı: ' + f[1])
    return {
      id: f[0], uzuv: c.uzuv, agirlik: AGIRLIK[f[1]], etiket: f[2], soru: f[3], etki: parseEtki(f[4]),
      neden: f[5], kaynak: opt(f[6]), evrensel: opt(f[7]), bayrak: list(f[8]), onay: 'taslak',
    }
  })

  if (asil) data.sunnetler = lines(p('sunnetler.txt'), (f, c) => {
    if (!GIRIS[f[1]]) throw new Error('giriş oran/evet/kup olmalı: ' + f[1])
    return {
      id: f[0], kategori: c.kategori, giris: GIRIS[f[1]], etiket: f[2], soru: f[3], etki: parseEtki(f[4]),
      kaynak: opt(f[5]), evrensel: opt(f[6]), onay: 'taslak',
    }
  })

  if (asil) data.gorevler = lines(p('gorevler.txt'), (f, c) => ({
    id: f[0], basamak: Number(c.basamak), sure: Number(f[1]), baslik: f[2], aciklama: f[3], etki: parseEtki(f[4]),
    hitap: list(f[5]), evrensel: f[6] === 'E' ? true : f[6] === 'H' ? false : true, onay: 'taslak',
  }))

  // Çeviri dillerinde motorun kayıtları (haslet, yük, sünnet, görev) sadece metin alanlarıyla yazılır;
  // sayısal alanlar ve etkiler Türkçe asıldan gelir. Ayrıntı: docs/icerik-bicimi.md
  if (lang !== 'tr') {
    data.hasletler = lines(p('hasletler.txt'), (f) => ({ id: f[0], ad: f[1], evrenselAd: f[2], tanim: f[3], karsi: f[4], evrenselTanim: opt(f[5]) }))
    data.yukler = lines(p('yukler.txt'), (f) => ({ id: f[0], etiket: f[1], soru: f[2], evrensel: opt(f[3]) }))
    data.sunnetler = lines(p('sunnetler.txt'), (f) => ({ id: f[0], etiket: f[1], soru: f[2], evrensel: opt(f[3]) }))
    data.gorevler = lines(p('gorevler.txt'), (f) => ({ id: f[0], baslik: f[1], aciklama: f[2] }))
  }

  data.sozler = lines(p('sozler.txt'), (f) => {
    if (!TUR[f[1]]) throw new Error('tür A/H/S olmalı: ' + f[1])
    return { id: f[0], tur: TUR[f[1]], metin: f[2], kaynak: opt(f[3]), etiket: list(f[4]), evrensel: f[5] === 'E', onay: 'taslak' }
  })

  data.cocuk = lines(p('cocuk.txt'), (f) => ({ id: f[0], haslet: f[1], metin: f[2], evrensel: f[3] !== 'H', onay: 'taslak' }))

  data.tefekkur = lines(p('tefekkur.txt'), (f) => ({ id: f[0], soru: f[1], etiket: list(f[2]), evrensel: f[3] !== 'H', onay: 'taslak' }))

  data.metinler = lines(p('metinler.txt'), (f, c) => ({ id: f[0], kosul: c.kosul, metin: f[1], kaynak: opt(f[2]), evrensel: f[3] === 'E', onay: 'taslak' }))

  // hikayeler.md: "## id | Başlık | Kaynak | etiketler" + paragraflar + "> ders"
  const hk = p('hikayeler.md')
  data.hikayeler = []
  if (fs.existsSync(hk)) {
    const blocks = fs.readFileSync(hk, 'utf8').split(/^## /m).slice(1)
    for (const b of blocks) {
      const [head, ...rest] = b.split('\n')
      const f = head.split('|').map((x) => x.trim())
      const body = rest.join('\n').trim()
      const dersLine = body.split('\n').filter((l) => l.startsWith('>')).map((l) => l.replace(/^>\s?/, '')).join(' ')
      const metin = body.split('\n').filter((l) => !l.startsWith('>')).join('\n').trim().replace(/\n{3,}/g, '\n\n')
      data.hikayeler.push({ id: f[0], baslik: f[1], kaynak: opt(f[2]), etiket: list(f[3]), evrensel: f[4] === 'E', metin, ders: dersLine, onay: 'taslak' })
    }
  }

  fs.writeFileSync(path.join(outDir, `${lang}.json`), JSON.stringify(data))
  const counts = Object.entries(data).map(([k, v]) => `${k}:${v.length}`).join(' ')
  console.log(`[içerik ${lang}] ${counts}`)
}

for (const lang of fs.readdirSync(contentDir)) if (lang !== 'build') build(lang)
