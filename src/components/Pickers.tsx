import { useMemo, useState } from 'react'
import { useC, useEvrensel } from '../lib/store'
import { getLang, t } from '../lib/i18n'
import { Icon } from './ui'
import { sfx } from '../lib/audio'
import { UZUVLAR } from '../lib/helpers'

const AG_RENK = { buyuk: '#c0616b', israr: '#d39b52', kucuk: '#8aa1b8' } as const

function useToggle(value: string[], onChange: (v: string[]) => void, max: number) {
  return (id: string) => {
    if (value.includes(id)) { onChange(value.filter((x) => x !== id)); sfx.tap() }
    else if (value.length < max) { onChange([...value, id]); sfx.blop(value.length) }
  }
}

export function YukPicker({ value, onChange, max = 5 }: { value: string[]; onChange: (v: string[]) => void; max?: number }) {
  const c = useC(), ev = useEvrensel()
  const [q, setQ] = useState('')
  const [acik, setAcik] = useState<string | null>(null)
  const toggle = useToggle(value, onChange, max)
  const gruplar = useMemo(() => {
    const s = q.trim().toLocaleLowerCase(getLang())
    return UZUVLAR.map((u) => [u, c.yukler.filter((y) => y.uzuv === u && !y.eksik && !(ev && y.bayrak.includes('inanc')) && (!s || y.etiket.toLocaleLowerCase(getLang()).includes(s)))] as const).filter(([, a]) => a.length)
  }, [c, q, ev])
  return (
    <div className="col" style={{ gap: 14 }}>
      <div className="row" style={{ position: 'relative' }}>
        <span style={{ position: 'absolute', left: 14, color: 'var(--faint)' }}><Icon n="ara" s={18} /></span>
        <input className="input" style={{ paddingLeft: 40 }} placeholder={t('ara')} value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="row small muted" style={{ gap: 14 }}>
        {(['buyuk', 'israr', 'kucuk'] as const).map((a) => <span key={a} className="row" style={{ gap: 6 }}><i style={{ width: 8, height: 8, borderRadius: 8, background: AG_RENK[a] }} />{t('agirlik.' + a)}</span>)}
      </div>
      {gruplar.map(([u, list]) => {
        const open = q || acik === u || list.some((y) => value.includes(y.id))
        return (
          <div key={u}>
            <button className="row between" style={{ width: '100%', padding: '6px 0' }} onClick={() => setAcik(acik === u ? null : u)}>
              <span className="caps">{t('uzuv.' + u)}</span>
              <span className="faint small">{list.filter((y) => value.includes(y.id)).length || ''} <Icon n={open ? 'geri' : 'ileri'} s={14} /></span>
            </button>
            {open && (
              <div className="row wrap" style={{ gap: 8, marginTop: 6 }}>
                {list.map((y) => (
                  <button key={y.id} className="chip" aria-pressed={value.includes(y.id)} onClick={() => toggle(y.id)}>
                    <i style={{ width: 7, height: 7, borderRadius: 7, background: AG_RENK[y.agirlik], flex: 'none' }} />
                    {y.etiket}
                  </button>
                ))}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

export function SunnetPicker({ value, onChange, max = 5 }: { value: string[]; onChange: (v: string[]) => void; max?: number }) {
  const c = useC(), ev = useEvrensel()
  const toggle = useToggle(value, onChange, max)
  const [acik, setAcik] = useState<string | null>(null)
  const kats = useMemo(() => [...new Set(c.sunnetler.map((s) => s.kategori))], [c])
  return (
    <div className="col" style={{ gap: 12 }}>
      {kats.map((k) => {
        const list = c.sunnetler.filter((s) => s.kategori === k && !s.eksik && !(ev && s.evrensel === '-'))
        if (!list.length) return null
        const open = acik === k || list.some((s) => value.includes(s.id)) || kats.indexOf(k) === 0
        return (
          <div key={k}>
            <button className="row between" style={{ width: '100%', padding: '6px 0' }} onClick={() => setAcik(acik === k ? null : k)}>
              <span className="caps">{t('kat.' + k)}</span><Icon n={open ? 'geri' : 'ileri'} s={14} />
            </button>
            {open && <div className="row wrap" style={{ gap: 8, marginTop: 6 }}>
              {list.map((s) => <button key={s.id} className="chip" aria-pressed={value.includes(s.id)} onClick={() => toggle(s.id)}>{s.etiket}</button>)}
            </div>}
          </div>
        )
      })}
    </div>
  )
}

export const ALISKANLIKLAR: [string, string][] = [['sigara', 'adet'], ['ekran', 'saat'], ['sosyal', 'saat'], ['oyun', 'saat'], ['seker', 'adet'], ['cay', 'bardak'], ['enerji', 'kutu'], ['gece', 'saat']]

export function Stepper({ value, onChange, min = 0, max = 99 }: { value: number; onChange: (v: number) => void; min?: number; max?: number }) {
  return (
    <div className="row" style={{ justifyContent: 'center', gap: 22 }}>
      <button className="pinkey" style={{ width: 56, height: 56, fontSize: 24 }} onClick={() => { onChange(Math.max(min, value - 1)); sfx.tap() }}>−</button>
      <span className="serif" style={{ fontSize: 44, minWidth: 70, textAlign: 'center' }}>{value}</span>
      <button className="pinkey" style={{ width: 56, height: 56, fontSize: 24 }} onClick={() => { onChange(Math.min(max, value + 1)); sfx.blop(value % 8) }}>+</button>
    </div>
  )
}
