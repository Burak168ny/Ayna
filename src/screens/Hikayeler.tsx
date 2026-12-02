import { useMemo, useState } from 'react'
import { useC, useEvrensel, useStore } from '../lib/store'
import { getLang, t } from '../lib/i18n'
import { Icon } from '../components/ui'
import type { Hikaye } from '../types'

export default function Hikayeler({ onBack }: { onBack: () => void }) {
  const c = useC(), ev = useEvrensel()
  const { d, up } = useStore()
  const [q, setQ] = useState('')
  const [etiket, setEtiket] = useState<string | null>(null)
  const [acik, setAcik] = useState<Hikaye | null>(null)
  const liste = useMemo(() => c.hikayeler.filter((h) => (!ev || h.evrensel) && (!etiket || h.etiket.includes(etiket)) &&
    (!q || (h.baslik + h.metin).toLocaleLowerCase(getLang()).includes(q.toLocaleLowerCase(getLang())))), [c, ev, q, etiket])
  const etiketler = useMemo(() => {
    const say: Record<string, number> = {}
    c.hikayeler.forEach((h) => h.etiket.forEach((e) => { say[e] = (say[e] ?? 0) + 1 }))
    return Object.entries(say).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([e]) => e)
  }, [c])
  const hasletAd = (id: string) => c.hasletler.find((h) => h.id === id)?.[ev ? 'evrenselAd' : 'ad'] ?? id

  if (acik) return (
    <div className="page">
      <div className="topbar"><button className="iconbtn" onClick={() => setAcik(null)}><Icon n="geri" /></button><span className="caps">{t('yol.hikayeler')}</span><span style={{ width: 42 }} /></div>
      <article className="col story fade-in" style={{ gap: 14 }}>
        <h1>{acik.baslik}</h1>
        {acik.kaynak && <span className="small muted">{acik.kaynak}</span>}
        <div className="story">{acik.metin.split('\n\n').map((p, i) => <p key={i}>{p}</p>)}</div>
        <div className="card" style={{ background: 'var(--gold-soft)', borderColor: 'transparent' }}>
          <span className="caps">{t('hikaye.ders')}</span>
          <p className="serif" style={{ fontSize: 21, marginTop: 6 }}>{acik.ders}</p>
        </div>
        <div className="row wrap" style={{ gap: 6 }}>{acik.etiket.map((e) => <span key={e} className="badge">{hasletAd(e)}</span>)}</div>
      </article>
    </div>
  )

  return (
    <div className="page">
      <div className="topbar"><button className="iconbtn" onClick={onBack}><Icon n="geri" /></button><span className="caps">{t('yol.hikayeler')}</span><span style={{ width: 42 }} /></div>
      <h1>{t('hikaye.baslik')}</h1>
      <p className="muted small" style={{ marginTop: -8 }}>{t('hikaye.aciklama')}</p>
      <input className="input" placeholder={t('ara')} value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="row" style={{ gap: 6, overflowX: 'auto', paddingBottom: 4, margin: '0 -16px', padding: '0 16px' }}>
        <button className="chip" aria-pressed={!etiket} onClick={() => setEtiket(null)} style={{ flex: 'none' }}>{t('hepsi')}</button>
        {etiketler.map((e) => <button key={e} className="chip" style={{ flex: 'none' }} aria-pressed={etiket === e} onClick={() => setEtiket(etiket === e ? null : e)}>{hasletAd(e)}</button>)}
      </div>
      <div className="col" style={{ gap: 10 }}>
        {liste.map((h) => {
          const okundu = !!d.gorulen['h:' + h.id]
          return (
            <button key={h.id} className="card tap col" style={{ gap: 4 }} onClick={() => { setAcik(h); scrollTo(0, 0); if (!okundu) up((x) => { x.gorulen['h:' + h.id] = Date.now() }) }}>
              <div className="row between"><b className="serif" style={{ fontSize: 20 }}>{h.baslik}</b>{okundu && <span className="faint"><Icon n="tik" s={16} /></span>}</div>
              <p className="small muted" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{h.metin}</p>
            </button>
          )
        })}
        {!liste.length && <div className="empty">{t('bos')}</div>}
      </div>
    </div>
  )
}
