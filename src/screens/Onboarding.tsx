import { useState } from 'react'
import { Flow, type Step } from '../components/Flow'
import { Mirror, Seal, Seg } from '../components/ui'
import { ALISKANLIKLAR, Stepper, SunnetPicker, YukPicker } from '../components/Pickers'
import { PinSetup } from './Lock'
import { useStore } from '../lib/store'
import { setEvrensel, setLang, t } from '../lib/i18n'
import { dayKey } from '../engine/util'
import type { Mod } from '../types'
import { sfx } from '../lib/audio'

export default function Onboarding() {
  const { up, setPin } = useStore()
  const [i, setI] = useState(0)
  const [ad, setAd] = useState('')
  const [dil, setDil] = useState<'tr' | 'en'>(() => (navigator.language?.toLowerCase().startsWith('tr') ? 'tr' : 'en'))
  const [mod, setMod] = useState<Mod>('inanc')
  const [cocuk, setCocuk] = useState(false)
  const [yukler, setYukler] = useState<string[]>([])
  const [sunnetler, setSunnetler] = useState<string[]>([])
  const [al, setAl] = useState<string | null>(null)
  const [alSayi, setAlSayi] = useState(10)
  const [pin, setPinV] = useState<string | null>(null)
  setEvrensel(mod === 'evrensel')
  setLang(dil)

  const bitir = async () => {
    if (pin) await setPin(pin)
    up((d) => {
      const alBirim = ALISKANLIKLAR.find(([a]) => a === al)?.[1]
      d.profil = {
        ad: ad.trim() || t('ob.varsayilanAd'), mod, yukler, sunnetler, olusturma: dayKey(), dil, cocuk: cocuk || undefined,
        aliskanlik: al ? { ad: al, baslangic: alSayi, birim: alBirim ?? 'adet' } : undefined,
      }
    })
  }

  const steps: Step[] = [
    {
      key: 'hos', next: t('ob.basla'),
      body: <div className="col center" style={{ gap: 20 }}>
        <Mirror size={150} glow={0.8} />
        <h1>{t('app')}</h1>
        <p className="quote" style={{ fontSize: 21 }}>{t('ob.hadis')}</p>
        <p className="quote-src" style={{ marginTop: -12 }}>{t('ob.hadisKaynak')}</p>
        <p className="muted">{t('ob.giris')}</p>
        <div style={{ width: 220 }}><Seg value={dil} onChange={(l) => { setDil(l); sfx.tap() }} options={[['tr', 'Türkçe'], ['en', 'English']]} /></div>
      </div>,
    },
    {
      key: 'kim', auto: true,
      body: <div className="col" style={{ gap: 14 }}>
        <span className="kicker">{t('ob.kimK')}</span>
        <h2>{t('ob.kimH')}</h2>
        {([false, true] as const).map((ch) => (
          <button key={String(ch)} className="card tap" style={{ borderColor: cocuk === ch ? 'var(--gold)' : undefined }}
            onClick={() => { setCocuk(ch); sfx.blop(ch ? 5 : 2); setTimeout(() => setI(i + 1), 220) }}>
            <h3>{t(ch ? 'kim.cocuk' : 'kim.ben')}</h3><p className="muted small" style={{ marginTop: 6 }}>{t(ch ? 'kim.cocukD' : 'kim.benD')}</p>
          </button>
        ))}
      </div>,
    },
    {
      key: 'ilke', next: t('ob.anladim'),
      body: <div className="col" style={{ gap: 18 }}>
        <span className="kicker">{t('ob.ilkeBaslik')}</span>
        <h2>{t('ob.ilkeH')}</h2>
        {['1', '2', '3', '4'].map((n) => (
          <div key={n} className="row" style={{ alignItems: 'flex-start', gap: 14 }}>
            <span className="serif gold" style={{ fontSize: 26, lineHeight: 1 }}>{n}</span>
            <div><b>{t('ob.ilke' + n)}</b><p className="muted small">{t('ob.ilke' + n + 'd')}</p></div>
          </div>
        ))}
      </div>,
    },
    {
      key: 'ad', canNext: true,
      body: <div className="col" style={{ gap: 16 }}>
        <span className="kicker">{t('ob.adK')}</span>
        <h2>{t(cocuk ? 'ob.cocukAdH' : 'ob.adH')}</h2>
        <p className="muted">{t('ob.adD')}</p>
        <input className="input" autoFocus maxLength={24} placeholder={t(cocuk ? 'ob.cocukAdPh' : 'ob.adPh')} value={ad} onChange={(e) => setAd(e.target.value)} />
      </div>,
    },
    {
      key: 'mod', auto: true,
      body: <div className="col" style={{ gap: 14 }}>
        <span className="kicker">{t('ob.modK')}</span>
        <h2>{t('ob.modH')}</h2>
        {(['inanc', 'evrensel'] as Mod[]).map((m) => (
          <button key={m} className="card tap" style={{ borderColor: mod === m ? 'var(--gold)' : undefined }}
            onClick={() => { setMod(m); sfx.blop(m === 'inanc' ? 2 : 4); setTimeout(() => setI(i + 1), 220) }}>
            <h3>{t('mod.' + m)}</h3><p className="muted small" style={{ marginTop: 6 }}>{t('mod.' + m + 'D')}</p>
          </button>
        ))}
      </div>,
    },
    {
      key: 'yuk', next: yukler.length ? t('ob.devamN', { n: yukler.length }) : t('devam'), skip: yukler.length ? undefined : t('ob.sonraSec'),
      canNext: yukler.length > 0,
      body: <div className="col" style={{ gap: 14, justifyContent: 'flex-start' }}>
        <span className="kicker">{t('ob.yukK')}</span>
        <h2>{t('ob.yukH')}</h2>
        <p className="muted small">{t('ob.yukD')}</p>
        <YukPicker value={yukler} onChange={setYukler} />
      </div>,
    },
    {
      key: 'sunnet', next: sunnetler.length ? t('ob.devamN', { n: sunnetler.length }) : t('devam'), skip: sunnetler.length ? undefined : t('ob.sonraSec'),
      canNext: sunnetler.length > 0,
      body: <div className="col" style={{ gap: 14 }}>
        <span className="kicker">{t('ob.sunK')}</span>
        <h2>{t('ob.sunH')}</h2>
        <p className="muted small">{t('ob.sunD')}</p>
        <SunnetPicker value={sunnetler} onChange={setSunnetler} />
      </div>,
    },
    {
      key: 'al', skip: al ? undefined : t('ob.yok'), canNext: !!al,
      body: <div className="col" style={{ gap: 16 }}>
        <span className="kicker">{t('ob.alK')}</span>
        <h2>{t('ob.alH')}</h2>
        <p className="muted small">{t('ob.alD')}</p>
        <div className="row wrap" style={{ gap: 8 }}>
          {ALISKANLIKLAR.map(([a]) => <button key={a} className="chip" aria-pressed={al === a} onClick={() => { setAl(al === a ? null : a); sfx.tap() }}>{t('al.' + a)}</button>)}
        </div>
        {al && <div className="card flat col center" style={{ gap: 6 }}>
          <span className="small muted">{t('ob.alSoru', { b: t('birim.' + (ALISKANLIKLAR.find(([a]) => a === al)?.[1] ?? 'adet')) })}</span>
          <Stepper value={alSayi} onChange={setAlSayi} min={1} />
          <span className="tiny faint">{t('ob.alNot')}</span>
        </div>}
      </div>,
    },
    {
      key: 'ebeveyn', next: t('ob.anladim'),
      body: <div className="col" style={{ gap: 16 }}>
        <span className="kicker">{t('ob.ebeveynK')}</span>
        <h2>{t('ob.ebeveynH')}</h2>
        {[1, 2, 3].map((n) => <div key={n} className="row" style={{ gap: 14, alignItems: 'flex-start' }}>
          <span className="serif gold" style={{ fontSize: 22, lineHeight: 1 }}>{n}</span>
          <div><b>{t('ob.ebeveyn' + n)}</b><p className="small muted">{t('ob.ebeveyn' + n + 'd')}</p></div>
        </div>)}
      </div>,
    },
    {
      key: 'pin', hideFoot: true,
      body: <PinSetup onDone={(p) => { setPinV(p); setI(i + 1) }} onSkip={() => setI(i + 1)} />,
    },
    {
      key: 'son', next: t('ob.bismillah'),
      body: <div className="col center" style={{ gap: 18 }}>
        <Seal text={t('ob.muhur')} />
        <h2>{t('ob.sonH', { ad: ad.trim() || t('ob.varsayilanAd') })}</h2>
        <p className="muted">{t('ob.sonD')}</p>
        <p className="quote" style={{ fontSize: 19 }}>{t('ob.sonSoz')}</p>
      </div>,
    },
  ]
  const yetiskin = ['ilke', 'yuk', 'sunnet', 'al']
  const gorunen = steps.filter((s) => (cocuk ? !yetiskin.includes(s.key) : s.key !== 'ebeveyn'))
  return <Flow steps={gorunen} i={i} setI={setI} onClose={() => setI(0)} onDone={bitir} />
}
