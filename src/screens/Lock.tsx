import { useState } from 'react'
import { useStore } from '../lib/store'
import { t } from '../lib/i18n'
import { Icon, Mirror } from '../components/ui'
import { sfx } from '../lib/audio'

function PinPad({ title, sub, onComplete, error, extra }: { title: string; sub?: string; onComplete: (p: string) => void; error?: boolean; extra?: React.ReactNode }) {
  const [p, setP] = useState('')
  const press = (k: string) => {
    if (k === '⌫') { setP(p.slice(0, -1)); sfx.tap(); return }
    const n = (p + k).slice(0, 4); setP(n); sfx.blop(n.length)
    if (n.length === 4) setTimeout(() => { onComplete(n); setP('') }, 160)
  }
  return (
    <div className="col center" style={{ gap: 22 }}>
      <h2>{title}</h2>
      {sub && <p className="muted small" style={{ marginTop: -10 }}>{sub}</p>}
      <div className={`pindots${error ? ' shake' : ''}`}>{[0, 1, 2, 3].map((i) => <i key={i} className={i < p.length ? 'on' : ''} />)}</div>
      <div className="pinpad">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((k, i) => k
          ? <button key={i} className="pinkey" onClick={() => press(k)}>{k}</button>
          : <span key={i} />)}
      </div>
      {extra}
    </div>
  )
}

export default function Lock() {
  const unlock = useStore((s) => s.unlock)
  const sifirla = useStore((s) => s.sifirla)
  const [err, setErr] = useState(0)
  const [unuttum, setUnuttum] = useState(false)
  return (
    <div className="page" style={{ minHeight: '100dvh', justifyContent: 'center', paddingBottom: 30 }}>
      <Mirror size={90} fog={0.6} />
      <PinPad title={t('kilit.baslik')} error={err > 0} key={err}
        onComplete={async (p) => { if (!(await unlock(p))) { setErr((e) => e + 1); sfx.soft() } }}
        extra={<button className="link" onClick={() => setUnuttum(true)}>{t('kilit.unuttum')}</button>} />
      {unuttum && (
        <div className="card col" style={{ gap: 12 }}>
          <p className="small">{t('kilit.unuttumD')}</p>
          <button className="btn soft" onClick={() => { if (confirm(t('kilit.sifirlaOnay'))) sifirla() }}>{t('kilit.sifirla')}</button>
        </div>
      )}
    </div>
  )
}

export function PinSetup({ onDone, onSkip }: { onDone: (pin: string) => void; onSkip?: () => void }) {
  const [ilk, setIlk] = useState<string | null>(null)
  const [err, setErr] = useState(0)
  return (
    <div className="col" style={{ gap: 18 }}>
      <div className="center col" style={{ gap: 8 }}>
        <span className="gold"><Icon n="kilit" s={30} /></span>
      </div>
      <PinPad key={String(ilk) + err} title={ilk ? t('pin.tekrar') : t('pin.baslik')} sub={ilk ? undefined : t('pin.aciklama')} error={err > 0}
        onComplete={(p) => {
          if (!ilk) setIlk(p)
          else if (p === ilk) onDone(p)
          else { setIlk(null); setErr((e) => e + 1); sfx.soft() }
        }}
        extra={<>
          {err > 0 && <p className="small" style={{ color: 'var(--bad)' }}>{t('pin.uyusmadi')}</p>}
          <p className="tiny faint" style={{ maxWidth: 300 }}>{t('pin.uyari')}</p>
          {onSkip && <button className="link" onClick={onSkip}>{t('pin.atla')}</button>}
        </>} />
    </div>
  )
}
