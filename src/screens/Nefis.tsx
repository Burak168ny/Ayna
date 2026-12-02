import { useEffect, useMemo, useState } from 'react'
import { useC, useEvrensel, useSonuc, useStore } from '../lib/store'
import { t } from '../lib/i18n'
import { Sheet, StatBar } from '../components/ui'
import { Sparkline } from '../components/Charts'
import { dayKey, diffDays } from '../engine/util'
import { metin } from '../lib/helpers'
import type { Grup, Haslet } from '../types'

const GRUPLAR: Grup[] = ['beden', 'dil', 'kalp', 'kul', 'hak']

export default function Nefis() {
  const { d, gun } = useStore()
  const c = useC(), ev = useEvrensel(), s = useSonuc()
  const [sec, setSec] = useState<Haslet | null>(null)
  const k = dayKey()
  const bakis = d.gunler[k]?.bakis ?? 0
  useEffect(() => { gun((g) => { g.bakis = (g.bakis ?? 0) + 1 }) }, []) // eslint-disable-line
  // İhlas dersi: karşılıksız kalan iyilik olmuş ve bugün aynaya sık bakılıyorsa
  const ihlasDersi = s.gizliIyilik > 0 && s.sonGizli && diffDays(s.sonGizli, k) <= 7 && bakis >= 3
  const ders = useMemo(() => (ihlasDersi ? metin(c, 'ihlas', k, ev) : undefined), [ihlasDersi, c, k, ev])
  const hikaye = useMemo(() => (ihlasDersi ? c.hikayeler.find((h) => h.etiket.includes('ihlas')) : undefined), [ihlasDersi, c])
  const [hikayeAcik, setHikayeAcik] = useState(false)
  const donusum = s.donusum.map((id) => c.yukler.find((y) => y.id === id)).filter(Boolean)

  return (
    <div className="page">
      <div className="topbar"><h1>{t('nefis.baslik')}</h1></div>
      <p className="muted small" style={{ marginTop: -8 }}>{t('nefis.aciklama')}</p>

      {ders && <div className="card col" style={{ gap: 10, borderColor: 'var(--gold)' }}>
        <span className="kicker">{t('nefis.ihlasK')}</span>
        <p className="serif" style={{ fontSize: 21 }}>{ders.metin}</p>
        {hikaye && <button className="link" style={{ alignSelf: 'flex-start' }} onClick={() => setHikayeAcik(true)}>{t('nefis.hikaye')}: {hikaye.baslik}</button>}
      </div>}

      {GRUPLAR.map((gr) => (
        <section key={gr} className="card" style={{ padding: '14px 16px' }}>
          <div className="caps" style={{ marginBottom: 4 }}>{t('grup.' + gr)}</div>
          {c.hasletler.filter((h) => h.grup === gr).map((h) => (
            <StatBar key={h.id} name={ev ? h.evrenselAd : h.ad} value={s.goster[h.id]} color={h.renk} delta={s.bugunFark[h.id]}
              hidden={h.gizli} unknownLabel={t('nefis.yalnizO')} onClick={() => setSec(h)} />
          ))}
        </section>
      ))}

      {donusum.length > 0 && <div className="card col" style={{ gap: 8, background: 'linear-gradient(135deg, var(--surface), var(--gold-soft))' }}>
        <span className="kicker">{t('nefis.donusumK')}</span>
        <p className="small">{t('nefis.donusumD')}</p>
        <div className="row wrap" style={{ gap: 6 }}>{donusum.map((y) => <span key={y!.id} className="badge">{y!.etiket}</span>)}</div>
      </div>}

      <p className="tiny faint center">{t('nefis.sonMakam')}</p>

      <Sheet open={!!sec} onClose={() => setSec(null)}>
        {sec && <div className="col" style={{ gap: 14 }}>
          <div className="row between"><h2>{ev ? sec.evrenselAd : sec.ad}</h2><i style={{ width: 14, height: 14, borderRadius: 14, background: sec.renk }} /></div>
          <p>{ev ? sec.evrenselTanim ?? sec.tanim : sec.tanim}</p>
          <p className="small muted"><b>{t('nefis.karsi')}:</b> {sec.karsi}</p>
          {sec.gizli
            ? <p className="serif" style={{ fontSize: 19 }}>{t('nefis.ihlasAciklama')}</p>
            : <div className="card flat" style={{ background: 'var(--surface2)' }}>
              <div className="caps" style={{ marginBottom: 6 }}>{t('nefis.son30')}</div>
              <Sparkline data={s.seri[sec.id].slice(-30)} color={sec.renk} />
            </div>}
          <IlgiliYukler hasletId={sec.id} />
        </div>}
      </Sheet>
      <Sheet open={hikayeAcik} onClose={() => setHikayeAcik(false)}>
        {hikaye && <div className="col story" style={{ gap: 12 }}>
          <h2>{hikaye.baslik}</h2>
          {hikaye.metin.split('\n\n').map((p, i) => <p key={i}>{p}</p>)}
          <p className="serif gold" style={{ fontSize: 19 }}>{hikaye.ders}</p>
        </div>}
      </Sheet>
    </div>
  )
}

function IlgiliYukler({ hasletId }: { hasletId: string }) {
  const d = useStore((s) => s.d), c = useC()
  const list = c.yukler.filter((y) => d.profil?.yukler.includes(y.id) && y.etki[hasletId])
  const sun = c.sunnetler.filter((x) => d.profil?.sunnetler.includes(x.id) && x.etki[hasletId])
  if (!list.length && !sun.length) return null
  return (
    <div className="col" style={{ gap: 8 }}>
      <span className="caps">{t('nefis.ilgili')}</span>
      <div className="row wrap" style={{ gap: 6 }}>
        {list.map((y) => <span key={y.id} className="chip" style={{ cursor: 'default' }}>{y.etiket}</span>)}
        {sun.map((y) => <span key={y.id} className="chip" style={{ cursor: 'default', borderColor: 'var(--gold-soft)' }}>{y.etiket}</span>)}
      </div>
    </div>
  )
}
