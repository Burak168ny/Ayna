import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Flow, type Step } from '../components/Flow'
import { Kaynak, Seal, StatBar } from '../components/ui'
import { useC, useEvrensel, useSonuc, useStore } from '../lib/store'
import { t } from '../lib/i18n'
import { metin, metinler } from '../lib/helpers'
import { dayKey } from '../engine/util'
import { sfx } from '../lib/audio'

/** Tövbe = dönüş. 20 saniyelik akış: pişmanlık → istiğfar → azim. Düşüş değil dönüş sayılır. */
export function DonusFlow({ onClose }: { onClose: () => void }) {
  const { d, up } = useStore()
  const c = useC(), ev = useEvrensel(), s = useSonuc()
  const k = dayKey()
  const seed = k + (d.gunler[k]?.donusler?.length ?? 0)
  const [i, setI] = useState(0)
  const [yuk, setYuk] = useState<string | undefined>()
  const [sayac, setSayac] = useState(0)
  const [azim, setAzim] = useState<string | null>(null)
  const [once] = useState(s.goster.tevbe)
  const [kayit, setKayit] = useState(false)
  const acilis = useMemo(() => metin(c, 'donus', seed, ev), [c, seed, ev])
  const azimler = useMemo(() => metinler(c, 'azim', 3, seed, ev), [c, seed, ev])
  const yukler = d.profil!.yukler.map((id) => c.yukler.find((y) => y.id === id)).filter(Boolean)
  const kaydet = () => {
    if (kayit) return
    setKayit(true)
    up((x) => {
      const g = (x.gunler[k] ??= {})
      ;(g.donusler ??= []).push({ ts: Date.now(), yuk })
      g.istigfar = (g.istigfar ?? 0) + sayac
    })
  }
  const steps: Step[] = [
    {
      key: 'ac',
      body: <div className="col" style={{ gap: 18 }}>
        <span className="kicker">{t('donus.k')}</span>
        <h2 className="q">{t('donus.h')}</h2>
        {acilis && <><p className="quote" style={{ fontSize: 21 }}>{acilis.metin}</p><Kaynak k={acilis.kaynak} /></>}
        {yukler.length > 0 && <>
          <p className="small muted">{t('donus.hangi')}</p>
          <div className="row wrap" style={{ gap: 8 }}>
            {yukler.map((y) => <button key={y!.id} className="chip" aria-pressed={yuk === y!.id} onClick={() => { setYuk(yuk === y!.id ? undefined : y!.id); sfx.tap() }}>{y!.etiket}</button>)}
          </div>
        </>}
      </div>,
    },
    {
      key: 'istigfar', canNext: sayac >= 3, next: sayac >= 3 ? t('devam') : t('donus.kalan', { n: 3 - sayac }),
      body: <div className="col center" style={{ gap: 20 }}>
        <span className="kicker">{t('donus.k2')}</span>
        <h2 className="q">{t('donus.istigfarH')}</h2>
        <motion.button className="tesbih" whileTap={{ scale: .94 }} onClick={() => { setSayac(sayac + 1); sayac + 1 === 3 ? sfx.full() : sfx.bead(sayac) }}>
          <div className="col center" style={{ gap: 4 }}>
            <span className="serif" style={{ fontSize: 24 }}>{t('donus.istigfar')}</span>
            <span className="serif gold" style={{ fontSize: 40 }}>{sayac}</span>
          </div>
        </motion.button>
        <p className="tiny faint">{t('donus.dokun')}</p>
      </div>,
    },
    {
      key: 'azim', auto: true,
      body: <div className="col" style={{ gap: 14 }}>
        <span className="kicker">{t('donus.k3')}</span>
        <h2 className="q">{t('donus.azimH')}</h2>
        {azimler.map((m) => (
          <button key={m.id} className="card tap" style={{ borderColor: azim === m.id ? 'var(--gold)' : undefined }}
            onClick={() => { setAzim(m.id); sfx.blop(4); setTimeout(() => setI(3), 260) }}>
            <span className="serif" style={{ fontSize: 19 }}>{m.metin}</span>
          </button>
        ))}
      </div>,
    },
    { key: 'son', next: t('tamam'), body: <Son once={once} /> },
  ]
  useEffect(() => { if (i === 3) { kaydet(); setTimeout(() => sfx.donus(), 500) } }, [i]) // eslint-disable-line
  return <Flow steps={steps} i={i} setI={setI} onClose={onClose} onDone={onClose} />
}

function Son({ once }: { once: number }) {
  const s = useSonuc(), c = useC(), ev = useEvrensel()
  const h = c.hasletler.find((x) => x.id === 'tevbe')!
  return (
    <div className="col" style={{ gap: 18 }}>
      <Seal text={t('donus.muhur')} sub={t('donus.muhurAlt')} />
      <div className="card" style={{ padding: '10px 16px' }}><StatBar name={ev ? h.evrenselAd : h.ad} value={s.goster.tevbe} from={once} color={h.renk} delta={s.goster.tevbe - once} /></div>
      <p className="serif center" style={{ fontSize: 20 }}>{t('donus.son')}</p>
      <p className="tiny faint center">{t('donus.sayi', { n: s.donusSayisi })}</p>
    </div>
  )
}
