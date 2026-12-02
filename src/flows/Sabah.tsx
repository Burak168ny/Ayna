import { useEffect, useMemo, useState } from 'react'
import { Flow, type Step } from '../components/Flow'
import { Kaynak, Seal } from '../components/ui'
import { useC, useEvrensel, useSonuc, useStore } from '../lib/store'
import { t } from '../lib/i18n'
import { aktifGorev, gununSozu, metinler } from '../lib/helpers'
import { gorevOner } from '../engine/report'
import { dayKey } from '../engine/util'
import { sfx } from '../lib/audio'

export function SabahFlow({ onClose }: { onClose: () => void }) {
  const { d, up } = useStore()
  const c = useC(), ev = useEvrensel(), s = useSonuc()
  const k = dayKey()
  const [i, setI] = useState(0)
  const [niyet, setNiyet] = useState<string | null>(null)
  const [degis, setDegis] = useState(0)
  const ag = aktifGorev(d, c)
  const devam = ag && !ag.bitti
  const oneriler = useMemo(() => gorevOner(d, c, s, 3, k + ':' + degis), [d, c, s, k, degis])
  const [secGorev, setSecGorev] = useState<string | null>(devam ? ag!.g.id : null)
  const niyetler = useMemo(() => metinler(c, 'niyet', 3, k, ev), [c, k, ev])
  const soz = useMemo(() => gununSozu(c, k, ev), [c, k, ev])

  const [kayit, setKayit] = useState(false)
  const kaydet = () => {
    if (kayit) return
    setKayit(true)
    up((x) => {
      const g = (x.gunler[k] ??= {})
      g.sabah = { niyet: niyet ?? '', gorev: secGorev ?? undefined, soz: soz?.id, ts: Date.now() }
      if (ag?.bitti) { const a = [...x.gorevler].reverse().find((y) => !y.bitti); if (a) a.bitti = true }
      if (secGorev && (!devam || secGorev !== ag?.g.id)) {
        x.gorevler.forEach((y) => { y.bitti = true })
        x.gorevler.push({ id: secGorev, baslangic: k })
      }
    })
  }
  useEffect(() => { if (i === 3) kaydet() }, [i]) // eslint-disable-line

  const steps: Step[] = [
    {
      key: 'niyet', auto: true,
      body: <div className="col" style={{ gap: 16 }}>
        <span className="kicker">{t('sabah.k1')}</span>
        <h2 className="q">{t('sabah.niyetH')}</h2>
        {niyetler.map((n) => (
          <button key={n.id} className="card tap" style={{ borderColor: niyet === n.id ? 'var(--gold)' : undefined }}
            onClick={() => { setNiyet(n.id); sfx.blop(3); setTimeout(() => setI(1), 260) }}>
            <span className="serif" style={{ fontSize: 20 }}>{n.metin}</span>
          </button>
        ))}
      </div>,
    },
    {
      key: 'gorev', canNext: !!secGorev, skip: secGorev ? undefined : t('sabah.gorevsiz'),
      body: <div className="col" style={{ gap: 14 }}>
        <span className="kicker">{t('sabah.k2')}</span>
        {devam && secGorev === ag!.g.id ? <>
          <h2 className="q">{t('sabah.devamH')}</h2>
          <div className="card col" style={{ gap: 6, borderColor: 'var(--gold)' }}>
            <span className="badge" style={{ alignSelf: 'flex-start' }}>{t('home.gun', { n: ag!.gun, m: ag!.g.sure })}</span>
            <b style={{ fontSize: 18 }}>{ag!.g.baslik}</b><p className="muted small">{ag!.g.aciklama}</p>
          </div>
          <button className="link" onClick={() => setSecGorev(null)}>{t('sabah.degistir')}</button>
        </> : <>
          <h2 className="q">{t('sabah.gorevH')}</h2>
          {oneriler.map((g) => (
            <button key={g.id} className="card tap col" style={{ gap: 4, borderColor: secGorev === g.id ? 'var(--gold)' : undefined }}
              onClick={() => { setSecGorev(g.id); sfx.blop(2) }}>
              <div className="row between"><b>{g.baslik}</b><span className="badge">{t('sabah.sure', { n: g.sure })}</span></div>
              <p className="small muted">{g.aciklama}</p>
            </button>
          ))}
          {degis < 2 && <button className="link" onClick={() => { setDegis(degis + 1); setSecGorev(null); sfx.tap() }}>{t('sabah.baskalari')}</button>}
        </>}
      </div>,
    },
    {
      key: 'soz', next: t('sabah.bismillah'),
      body: <div className="col" style={{ gap: 14 }}>
        <span className="kicker">{t('sabah.k3')}</span>
        {soz && <><p className="quote" style={{ fontSize: 27 }}>{soz.metin}</p><Kaynak k={soz.kaynak} /></>}
      </div>,
    },
    {
      key: 'muhur', next: t('tamam'),
      body: <div className="col center" style={{ gap: 16 }}>
        <Seal text={t('sabah.muhur')} sub={t('sabah.muhurAlt')} />
        <p className="serif" style={{ fontSize: 21 }}>{t('sabah.son')}</p>
      </div>,
    },
  ]
  return <Flow steps={steps} i={i} setI={setI} onClose={onClose} onDone={onClose} />
}
