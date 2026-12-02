import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { sfx } from '../lib/audio'

/* ---------- İkonlar (inline SVG) ---------- */
const P: Record<string, ReactNode> = {
  ayna: <><ellipse cx="12" cy="10" rx="6" ry="7.5" /><path d="M12 17.5V21M9 21h6" /></>,
  nefis: <><path d="M4 18h3M4 12h9M4 6h6" /><path d="M10 18h10M16 12h4M13 6h7" opacity=".45" /></>,
  yol: <><path d="M5 20c2-6 5-4 7-9s4-6 7-7" /><circle cx="5" cy="20" r="1.4" /><circle cx="19" cy="4" r="1.4" /></>,
  defter: <><path d="M6 3h10a2 2 0 0 1 2 2v16l-3-2-3 2-3-2-3 2V5a2 2 0 0 1 2-2z" /><path d="M9 8h6M9 12h4" /></>,
  ayar: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></>,
  geri: <path d="M15 18l-6-6 6-6" />,
  kapat: <path d="M6 6l12 12M18 6L6 18" />,
  ileri: <path d="M9 18l6-6-6-6" />,
  gunes: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  ay: <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />,
  donus: <><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></>,
  kilit: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
  kitap: <><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M4 19V5" /></>,
  kalp: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21.2l8.8-8.8a5.5 5.5 0 0 0 0-7.8z" />,
  yaprak: <><path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15" /><path d="M5 19l7-7" /></>,
  grafik: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
  arti: <path d="M12 5v14M5 12h14" />,
  tik: <path d="M5 12l5 5L20 7" />,
  ara: <><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></>,
  cikis: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5M21 12H9" /></>,
}
export function Icon({ n, s = 22, w = 1.7 }: { n: keyof typeof P | string; s?: number; w?: number }) {
  return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden>{P[n]}</svg>
}

/* ---------- Küp şeridi: parmakla sürükleyerek doldurma ---------- */
export function CubeStrip({ count, value, onChange, kind = 'iyi', color, labels, showValue }: {
  count: number; value: number; onChange: (v: number) => void; kind?: 'iyi' | 'yuk' | 'notr'; color?: string
  labels?: [string, string]; showValue?: (v: number) => ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const last = useRef(value)
  const dragging = useRef(false)
  const [pop, setPop] = useState(-1)
  const fill = color ?? (kind === 'yuk' ? 'var(--bad)' : 'var(--gold)')
  const at = (x: number) => {
    const r = ref.current!.getBoundingClientRect()
    const rel = (x - r.left) / r.width
    if (rel < 0.04) return 0
    return Math.max(0, Math.min(count, Math.ceil(rel * count)))
  }
  const set = (v: number) => {
    if (v === last.current) return
    if (v > last.current) for (let i = last.current; i < v; i++) sfx.blop(i, kind)
    else sfx.tap()
    if (v === count && kind !== 'yuk') setTimeout(() => sfx.full(), 120)
    last.current = v; setPop(v - 1); onChange(v)
  }
  useEffect(() => { last.current = value }, [value])
  return (
    <div style={{ width: '100%' }}>
      <div
        ref={ref} className="cubes" role="slider" aria-valuemin={0} aria-valuemax={count} aria-valuenow={value} tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') set(Math.min(count, value + 1)); if (e.key === 'ArrowLeft') set(Math.max(0, value - 1)) }}
        onPointerDown={(e) => { dragging.current = true; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); const v = at(e.clientX); set(v === value && v === 1 ? 0 : v) }}
        onPointerMove={(e) => { if (dragging.current) set(at(e.clientX)) }}
        onPointerUp={() => { dragging.current = false }}
        onPointerCancel={() => { dragging.current = false }}
      >
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className={`cube${i < value ? ' on' : ''}${i === pop ? ' pop' : ''}`}
            style={i < value ? { background: fill, boxShadow: `inset 0 -3px 0 rgba(0,0,0,.18)` } : undefined} />
        ))}
      </div>
      {labels && <div className="cube-labels"><span>{labels[0]}</span><span>{labels[1]}</span></div>}
      {showValue && <div className="cube-val">{showValue(value)}</div>}
    </div>
  )
}

/* ---------- Haslet çubuğu ---------- */
export function StatBar({ name, value, color, delta, hidden, onClick, unknownLabel, from }: {
  name: string; value: number; color: string; delta?: number; hidden?: boolean; onClick?: () => void; unknownLabel?: string; from?: number
}) {
  const [w, setW] = useState(from ?? 0)
  useEffect(() => { const t = setTimeout(() => setW(value), from != null ? 500 : 30); return () => clearTimeout(t) }, [value, from])
  return (
    <button className="stat" onClick={onClick}>
      <span className="stat-name">{name}</span>
      {hidden
        ? <span className="bar unknown"><span className="tiny faint" style={{ lineHeight: '12px' }}>{unknownLabel ?? '?'}</span></span>
        : <span className="bar"><i style={{ width: `${w}%`, background: `linear-gradient(90deg, ${color}cc, ${color})` }} />
          {delta != null && Math.abs(delta) >= 0.3 && (
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ duration: 2.4, delay: .6 }}
              style={{ position: 'absolute', right: 6, top: -1, fontSize: 10, fontWeight: 800, color: delta > 0 ? 'var(--good)' : 'var(--bad)' }}>
              {delta > 0 ? '▲' : '▼'}
            </motion.span>)}
        </span>}
    </button>
  )
}

/* ---------- Ayna (buğu ile) ---------- */
export function Mirror({ fog = 0, glow = 0.5, size = 190, children }: { fog?: number; glow?: number; size?: number; children?: ReactNode }) {
  const h = size * 1.22
  return (
    <div className="mirror-wrap">
      <div className="mirror-glow" style={{ opacity: 0.4 + glow * 0.6 }} />
      <svg width={size} height={h + 30} viewBox="0 0 200 274" style={{ position: 'relative' }}>
        <defs>
          <radialGradient id="mg" cx="40%" cy="30%" r="80%">
            <stop offset="0" stopColor="var(--surface2)" />
            <stop offset="1" stopColor="var(--bg2)" />
          </radialGradient>
          <linearGradient id="fr" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="var(--gold2)" /><stop offset=".5" stopColor="var(--gold)" /><stop offset="1" stopColor="var(--gold2)" />
          </linearGradient>
          <filter id="fogf"><feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="3" seed="4" /><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0" /><feGaussianBlur stdDeviation="3" /></filter>
          <clipPath id="mc"><ellipse cx="100" cy="118" rx="78" ry="102" /></clipPath>
        </defs>
        <ellipse cx="100" cy="118" rx="88" ry="112" fill="none" stroke="url(#fr)" strokeWidth="5" />
        <ellipse cx="100" cy="118" rx="82" ry="106" fill="none" stroke="var(--gold)" strokeOpacity=".35" strokeWidth="1" />
        <ellipse cx="100" cy="118" rx="78" ry="102" fill="url(#mg)" />
        <g clipPath="url(#mc)">
          <motion.path d="M40 70 C 70 40, 110 34, 140 50" stroke="#fff" strokeOpacity=".22" strokeWidth="10" strokeLinecap="round" fill="none"
            animate={{ x: [-6, 10, -6], opacity: [0.6, 1, 0.6] }} transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }} />
          <path d="M52 96 C 66 80, 80 74, 96 72" stroke="#fff" strokeOpacity=".14" strokeWidth="5" strokeLinecap="round" fill="none" />
          <rect x="0" y="0" width="200" height="240" filter="url(#fogf)" style={{ opacity: fog, transition: 'opacity 1.4s' }} />
          {fog > 0 && <rect x="0" y="0" width="200" height="240" fill="var(--surface2)" opacity={fog * 0.55} />}
        </g>
        <path d="M100 222 v26 M78 252 h44" stroke="url(#fr)" strokeWidth="5" strokeLinecap="round" />
        <circle cx="100" cy="8" r="4" fill="var(--gold)" />
      </svg>
      {children && <div style={{ position: 'absolute', top: '42%', left: 0, right: 0, transform: 'translateY(-50%)', textAlign: 'center' }}>{children}</div>}
    </div>
  )
}

/* ---------- Mühür ---------- */
export function Seal({ text, sub }: { text: string; sub?: string }) {
  useEffect(() => { const t = setTimeout(() => sfx.seal(), 280); return () => clearTimeout(t) }, [])
  return (
    <motion.div className="seal" initial={{ scale: 2.2, opacity: 0, rotate: -18 }} animate={{ scale: 1, opacity: 1, rotate: -6 }}
      transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.15 }}>
      <svg viewBox="0 0 150 150" width="150" height="150">
        <defs><path id="sc" d="M75 75 m-52 0 a52 52 0 1 1 104 0 a52 52 0 1 1 -104 0" /></defs>
        <circle cx="75" cy="75" r="70" fill="var(--gold-soft)" stroke="var(--gold)" strokeWidth="3" />
        <circle cx="75" cy="75" r="62" fill="none" stroke="var(--gold)" strokeWidth="1" strokeDasharray="2 4" />
        <text fontSize="10.5" fontWeight="700" letterSpacing="3" fill="var(--gold)"><textPath href="#sc">{(sub ?? 'AYNA · AYNA · AYNA ·').toUpperCase()}</textPath></text>
        <text x="75" y="83" textAnchor="middle" fontFamily="var(--serif)" fontSize="26" fontWeight="600" fill="var(--gold)">{text}</text>
      </svg>
    </motion.div>
  )
}

/* ---------- Alt sayfa ---------- */
export function Sheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  return (
    <AnimatePresence>
      {open && <>
        <motion.div className="sheet-back" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
        <motion.div className="sheet" initial={{ y: '100%', x: '-50%' }} animate={{ y: 0, x: '-50%' }} exit={{ y: '100%', x: '-50%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 320 }} drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }}
          onDragEnd={(_, i) => { if (i.offset.y > 120 || i.velocity.y > 600) onClose() }}>
          <div className="sheet-handle" />
          {children}
        </motion.div>
      </>}
    </AnimatePresence>
  )
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button className="list-item" onClick={() => { onChange(!on); sfx.tap() }} role="switch" aria-checked={on}>
      <span className="grow">{label}</span><span className="toggle" aria-checked={on} />
    </button>
  )
}

export function Seg<T extends string | number>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return <div className="seg">{options.map(([v, l]) => <button key={String(v)} aria-pressed={v === value} onClick={() => { onChange(v); sfx.tap() }}>{l}</button>)}</div>
}

/** Ekrandan basit bir bildirim */
let toastSet: ((s: string | null) => void) | null = null
export const toast = (s: string) => toastSet?.(s)
export function ToastHost() {
  const [m, setM] = useState<string | null>(null)
  useEffect(() => { toastSet = setM; return () => { toastSet = null } }, [])
  useEffect(() => { if (m) { const t = setTimeout(() => setM(null), 2600); return () => clearTimeout(t) } }, [m])
  return <AnimatePresence>{m && <motion.div className="toast" initial={{ opacity: 0, y: 20, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 10, x: '-50%' }}>{m}</motion.div>}</AnimatePresence>
}

export function Kaynak({ k }: { k?: string }) { return k ? <div className="quote-src">— {k}</div> : null }
