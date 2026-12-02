import { useMemo, useState } from 'react'
import { useC, useEvrensel, useSonuc, useStore } from '../lib/store'
import { t } from '../lib/i18n'
import { Seg, toast } from '../components/ui'
import { Columns, Ring } from '../components/Charts'
import { rapor, raporMetinleri } from '../engine/report'
import { addDays, mean, parseDay } from '../engine/util'
import { sfx } from '../lib/audio'

type Bolum = 'rapor' | 'munacat' | 'tefekkur' | 'donus'

export default function Defter() {
  const [b, setB] = useState<Bolum>('rapor')
  return (
    <div className="page">
      <div className="topbar"><h1>{t('defter.baslik')}</h1></div>
      <Seg value={b} onChange={setB} options={[['rapor', t('defter.rapor')], ['munacat', t('defter.munacat')], ['tefekkur', t('defter.tefekkur')], ['donus', t('defter.donus')]]} />
      {b === 'rapor' && <Rapor />}
      {b === 'munacat' && <Munacat />}
      {b === 'tefekkur' && <TefekkurGecmis />}
      {b === 'donus' && <Donusler />}
    </div>
  )
}

const fmt = (k: string, o: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) => parseDay(k).toLocaleDateString('tr-TR', o)

function Rapor() {
  const d = useStore((s) => s.d)
  const c = useC(), ev = useEvrensel(), s = useSonuc()
  const [n, setN] = useState<7 | 30>(7)
  const r = useMemo(() => rapor(d, c, n), [d, c, n])
  const metinler = useMemo(() => raporMetinleri(c, r, r.son + n, ev), [c, r, n, ev])
  const gunler = useMemo(() => Array.from({ length: n }, (_, i) => addDays(r.son, i - n + 1)), [r.son, n])
  const uzaklik = gunler.map((k) => { const a = d.gunler[k]?.aksam; if (!a) return null; const v = Object.values(a.yuk); return v.length ? mean(v.map((x) => 1 - x / 5)) : 1 })
  const al = d.profil?.aliskanlik
  const alSeri = gunler.map((k) => d.gunler[k]?.aksam?.aliskanlik ?? null)
  const i0 = Math.max(0, s.gunler.length - n)
  const fark = c.hasletler.filter((h) => !h.gizli).map((h) => ({ h, f: (s.seri[h.id].at(-1) ?? 0) - (s.seri[h.id][i0 - 1] ?? s.seri[h.id][0] ?? 0) }))
  const artan = [...fark].sort((a, b) => b.f - a.f).filter((x) => x.f > 0.3).slice(0, 3)
  const azalan = [...fark].sort((a, b) => a.f - b.f).filter((x) => x.f < -0.3).slice(0, 3)
  const zorKelime = r.ortZorluk < 2 ? 'hafif' : r.ortZorluk < 3 ? 'orta' : r.ortZorluk < 4 ? 'agir' : 'cokAgir'

  return (
    <div className="col" style={{ gap: 14 }}>
      <Seg value={n} onChange={setN} options={[[7, t('rapor.hafta')], [30, t('rapor.ay')]]} />
      <div className="card col center" style={{ gap: 6, padding: 22 }}>
        <span className="kicker">{n === 7 ? t('rapor.cumaAynasi') : t('rapor.ayAynasi')}</span>
        <span className="small muted">{fmt(r.bas)} – {fmt(r.son)}</span>
        {metinler.map((m, i) => <p key={m.id} className={i === 0 ? 'serif' : 'small'} style={i === 0 ? { fontSize: 21, marginTop: 8 } : { color: 'var(--muted)', marginTop: 6 }}>{m.metin}{m.kaynak && <span className="faint"> ({m.kaynak})</span>}</p>)}
      </div>

      <div className="row" style={{ gap: 10 }}>
        <div className="card col center" style={{ flex: 1, gap: 4, padding: 14 }}>
          <Ring value={r.aksamSayisi / r.gunSayisi} label={`${r.aksamSayisi}`} size={70} />
          <span className="tiny muted">{t('rapor.muhasebe', { n: r.gunSayisi })}</span>
        </div>
        <div className="card col center" style={{ flex: 1, gap: 4, padding: 14 }}>
          <Ring value={r.ortZorluk / 5} label={r.ortZorluk.toFixed(1)} color="var(--muted)" size={70} />
          <span className="tiny muted">{t('rapor.yuk.' + zorKelime)}</span>
        </div>
        <div className="card col center" style={{ flex: 1, gap: 4, padding: 14 }}>
          <Ring value={Math.min(1, r.donus / 5)} label={`${r.donus}`} color="var(--gold2)" size={70} />
          <span className="tiny muted">{t('rapor.donus')}</span>
        </div>
      </div>

      <div className="card col" style={{ gap: 10 }}>
        <div className="row between"><span className="caps">{t('rapor.uzaklik')}</span><span className="tiny faint">{t('rapor.uzaklikD')}</span></div>
        <Columns data={uzaklik} max={1} color="var(--good)" labels={n === 7 ? gunler.map((k) => fmt(k, { weekday: 'narrow' })) : [fmt(gunler[0]), fmt(gunler[n - 1])]} />
      </div>

      {Object.keys(r.yukOrt).length > 0 && <div className="card col" style={{ gap: 4 }}>
        <span className="caps">{t('rapor.yukler')}</span>
        {Object.entries(r.yukOrt).map(([id, v]) => {
          const y = c.yukler.find((x) => x.id === id); if (!y) return null
          const altin = s.donusum.includes(id)
          return (
            <div key={id} className="stat" style={{ gridTemplateColumns: '1fr 90px' }}>
              <span className="small" style={{ fontWeight: 600 }}>{y.etiket}{altin && <span className="badge" style={{ marginLeft: 6 }}>{t('rapor.donusum')}</span>}</span>
              <span className="bar" style={{ height: 8 }}><i style={{ width: `${(1 - v / 5) * 100}%`, background: altin ? 'var(--gold)' : 'var(--good)' }} /></span>
            </div>
          )
        })}
      </div>}

      {al && alSeri.some((x) => x != null) && <div className="card col" style={{ gap: 10 }}>
        <div className="row between"><span className="caps">{t('al.' + al.ad)}</span><span className="tiny faint">{t('rapor.alOrt', { o: (r.aliskanlikOrt ?? 0).toFixed(1), b: al.baslangic })}</span></div>
        <Columns data={alSeri} max={Math.max(al.baslangic * 1.2, ...alSeri.map((x) => x ?? 0))} color="var(--muted)" />
      </div>}

      {(artan.length > 0 || azalan.length > 0) && <div className="card col" style={{ gap: 8 }}>
        <span className="caps">{t('rapor.hasletler')}</span>
        {artan.map(({ h }) => <div key={h.id} className="row small"><i style={{ width: 8, height: 8, borderRadius: 8, background: h.renk }} /><span className="grow">{ev ? h.evrenselAd : h.ad}</span><span style={{ color: 'var(--good)' }}>▲</span></div>)}
        {azalan.map(({ h }) => <div key={h.id} className="row small"><i style={{ width: 8, height: 8, borderRadius: 8, background: h.renk }} /><span className="grow">{ev ? h.evrenselAd : h.ad}</span><span style={{ color: 'var(--bad)' }}>▼</span></div>)}
        <p className="tiny faint">{t('rapor.hasletNot')}</p>
      </div>}
      <p className="tiny faint center">{t('rapor.kanaatNot')}</p>
    </div>
  )
}

function Munacat() {
  const { d, up } = useStore()
  const [m, setM] = useState('')
  return (
    <div className="col" style={{ gap: 14 }}>
      <div className="card col" style={{ gap: 10 }}>
        <p className="serif" style={{ fontSize: 19 }}>{t('munacat.giris')}</p>
        <textarea className="input" placeholder={t('munacat.ph')} value={m} onChange={(e) => setM(e.target.value)} maxLength={2000} />
        <button className="btn gold" disabled={!m.trim()} onClick={() => { up((x) => { x.munacat.unshift({ id: String(Date.now()), ts: Date.now(), metin: m.trim() }) }); setM(''); sfx.seal(); toast(t('munacat.kaydedildi')) }}>{t('munacat.kaydet')}</button>
        <p className="tiny faint">{t('aksam.gizli')}</p>
      </div>
      {d.munacat.map((x) => (
        <div key={x.id} className="card col" style={{ gap: 6 }}>
          <div className="row between"><span className="tiny faint">{new Date(x.ts).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' })}</span>
            <button className="tiny faint" onClick={() => { if (confirm(t('sil') + '?')) up((y) => { y.munacat = y.munacat.filter((z) => z.id !== x.id) }) }}>{t('sil')}</button></div>
          <p style={{ whiteSpace: 'pre-wrap' }}>{x.metin}</p>
        </div>
      ))}
    </div>
  )
}

function TefekkurGecmis() {
  const d = useStore((s) => s.d), c = useC()
  const list = Object.entries(d.gunler).filter(([, g]) => g.aksam?.tefekkur).sort((a, b) => b[0].localeCompare(a[0]))
  if (!list.length) return <div className="empty">{t('tefekkur.bos')}</div>
  return (
    <div className="col" style={{ gap: 10 }}>
      {list.map(([k, g]) => (
        <div key={k} className="card col" style={{ gap: 6 }}>
          <span className="tiny faint">{fmt(k, { day: 'numeric', month: 'long', year: 'numeric' })}</span>
          <p className="serif" style={{ fontSize: 18 }}>{c.tefekkur.find((x) => x.id === g.aksam!.tefekkur!.id)?.soru}</p>
          <p style={{ whiteSpace: 'pre-wrap' }}>{g.aksam!.tefekkur!.cevap}</p>
        </div>
      ))}
    </div>
  )
}

function Donusler() {
  const d = useStore((s) => s.d), c = useC()
  const list = Object.entries(d.gunler).flatMap(([k, g]) => (g.donusler ?? []).map((x) => ({ k, ...x }))).sort((a, b) => b.ts - a.ts)
  return (
    <div className="col" style={{ gap: 12 }}>
      <div className="card center col" style={{ gap: 6 }}>
        <span className="serif gold" style={{ fontSize: 52, lineHeight: 1 }}>{list.length}</span>
        <span className="kicker">{t('donusler.toplam')}</span>
        <p className="small muted">{t('donusler.aciklama')}</p>
      </div>
      {list.slice(0, 60).map((x) => (
        <div key={x.ts} className="row small" style={{ padding: '6px 4px', borderBottom: '1px solid var(--line)' }}>
          <span className="gold">↺</span>
          <span className="grow">{x.yuk ? c.yukler.find((y) => y.id === x.yuk)?.etiket : t('donusler.genel')}</span>
          <span className="faint tiny">{new Date(x.ts).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      ))}
    </div>
  )
}

