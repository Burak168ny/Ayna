// Hafif SVG grafikler (kütüphane yok)
export function Sparkline({ data, color, h = 64 }: { data: number[]; color: string; h?: number }) {
  if (data.length < 2) return <div className="tiny faint">—</div>
  const w = 300, min = Math.min(...data) - 2, max = Math.max(...data) + 2
  const x = (i: number) => (i / (data.length - 1)) * w
  const y = (v: number) => h - ((v - min) / (max - min || 1)) * (h - 8) - 4
  const path = data.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('')
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} preserveAspectRatio="none" role="img">
      <defs><linearGradient id={'sg' + color.slice(1)} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".35" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      <path d={`${path}L${w},${h}L0,${h}Z`} fill={`url(#sg${color.slice(1)})`} />
      <path d={path} fill="none" stroke={color} strokeWidth="2.2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      <circle cx={x(data.length - 1)} cy={y(data.at(-1)!)} r="3.5" fill={color} />
    </svg>
  )
}

/** Günlük sütunlar; null = kayıt yok. Altın = dönüşüme uğramış (Furkân 70 metaforu) */
export function Columns({ data, labels, color = 'var(--gold)', max, h = 110, altin }: {
  data: (number | null)[]; labels?: string[]; color?: string; max?: number; h?: number; altin?: boolean
}) {
  const m = max ?? Math.max(1, ...data.map((x) => x ?? 0))
  const n = data.length, gap = n > 14 ? 2 : 6, w = 300
  const bw = (w - gap * (n - 1)) / n
  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} preserveAspectRatio="none">
        {data.map((v, i) => {
          const bh = v == null ? 3 : Math.max(3, (v / m) * (h - 4))
          return <rect key={i} x={i * (bw + gap)} y={h - bh} width={bw} height={bh} rx={Math.min(4, bw / 2)}
            fill={v == null ? 'var(--line)' : altin ? 'var(--gold)' : color} opacity={v == null ? 1 : 0.9} />
        })}
      </svg>
      {labels && <div className="row between tiny faint" style={{ marginTop: 4 }}>{labels.map((l, i) => <span key={i}>{l}</span>)}</div>}
    </div>
  )
}

export function Ring({ value, size = 84, color = 'var(--gold)', label }: { value: number; size?: number; color?: string; label?: string }) {
  const r = 34, C = 2 * Math.PI * r
  return (
    <svg width={size} height={size} viewBox="0 0 84 84">
      <circle cx="42" cy="42" r={r} fill="none" stroke="var(--surface2)" strokeWidth="8" />
      <circle cx="42" cy="42" r={r} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${C * Math.max(0.02, value)} ${C}`} transform="rotate(-90 42 42)" style={{ transition: 'stroke-dasharray 1s' }} />
      {label && <text x="42" y="48" textAnchor="middle" fontSize="17" fontWeight="700" fill="var(--text)">{label}</text>}
    </svg>
  )
}
