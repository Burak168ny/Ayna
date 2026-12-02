import { useState, type ReactNode } from 'react'
import { Icon } from './ui'
import { sfx } from '../lib/audio'
import { t } from '../lib/i18n'

export interface Step {
  key: string
  body: ReactNode
  next?: string // düğme metni
  canNext?: boolean
  auto?: boolean // seçim yapılınca kendiliğinden ilerle (düğme gizli)
  skip?: string // "atla" metni
  hideFoot?: boolean
}

/** Tek ekranda tek kart; ilerleme noktaları; kaydırmalı geçiş. */
export function Flow({ steps, i, setI, onClose, onDone }: { steps: Step[]; i: number; setI: (n: number) => void; onClose: () => void; onDone: () => void }) {
  const [dir, setDir] = useState(1)
  const s = steps[Math.min(i, steps.length - 1)]
  const go = (n: number) => {
    setDir(n > i ? 1 : -1)
    if (n >= steps.length) { onDone(); return }
    if (n < 0) return
    sfx.tap(); setI(n)
  }
  return (
    <div className="flow" role="dialog" aria-modal>
      <div className="flow-top">
        <button className="iconbtn" aria-label={t('geri')} onClick={() => (i > 0 ? go(i - 1) : onClose())}><Icon n={i > 0 ? 'geri' : 'kapat'} /></button>
        <div className="dots">{steps.map((x, j) => <i key={x.key} className={j <= i ? 'on' : ''} />)}</div>
        <div style={{ width: 42 }} />
      </div>
      <div className="flow-body">
        {/* Çıkış animasyonu yok: geçiş hiçbir koşulda takılmasın. */}
        <div key={s.key} className={'flow-card ' + (dir > 0 ? 'in-r' : 'in-l')}>{s.body}</div>
      </div>
      {!s.hideFoot && (
        <div className="flow-foot">
          {!s.auto && <button className="btn gold" disabled={s.canNext === false} onClick={() => go(i + 1)}>{s.next ?? t('devam')}</button>}
          {s.skip && <button className="btn ghost" style={{ minHeight: 44, border: 0 }} onClick={() => go(i + 1)}><span className="muted">{s.skip}</span></button>}
        </div>
      )}
    </div>
  )
}
