// Çocuk modu (Faz 9): ebeveynle birlikte, günah takibi yok, sayı yok, hiçbir şey azalmaz.
import { useEffect, useMemo, useState } from 'react'
import { Flow, type Step } from '../components/Flow'
import { Icon, Seal } from '../components/ui'
import { useC, useEvrensel, useStore } from '../lib/store'
import { t } from '../lib/i18n'
import { metinler } from '../lib/helpers'
import { BAHCE, COCUK_HIKAYE, SON_EVRE, bahce } from '../engine/cocuk'
import { addDays, dayKey, hash, pick, pickN } from '../engine/util'
import { sfx } from '../lib/audio'

/** Tek bitki: evreye göre tohum → filiz → yaprak → tomurcuk → çiçek → meyve. */
export function Bitki({ evre, renk, boy = 92 }: { evre: number; renk: string; boy?: number }) {
  const h = evre === 0 ? 0 : 14 + evre * 8.5
  const tepe = 84 - h
  const yaprak = Math.min(evre, 4)
  const cicek = evre >= 5 ? 6 + (evre - 5) * 1.6 : 0
  return (
    <svg viewBox="0 0 60 96" width={boy * 0.62} height={boy} aria-hidden>
      <ellipse cx="30" cy="88" rx="22" ry="6" fill="var(--soil)" />
      {evre === 0 && <ellipse cx="30" cy="83" rx="4" ry="3" fill="var(--seed)" />}
      {evre > 0 && <g className="sway">
        <path d={`M30 86 C 29 ${86 - h / 2}, 31 ${86 - h / 2}, 30 ${tepe}`} stroke="var(--stem)" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        {Array.from({ length: yaprak }, (_, i) => {
          const y = 80 - (i + 0.6) * (h / (yaprak + 1)), sag = i % 2 === 0
          return <path key={i} d={sag ? `M30 ${y} q 9 -7 15 -2 q -7 5 -15 2` : `M30 ${y} q -9 -7 -15 -2 q 7 5 15 2`} fill="var(--leaf)" />
        })}
        {evre === 4 && <ellipse cx="30" cy={tepe - 3} rx="4" ry="5.5" fill={renk} />}
        {cicek > 0 && <g transform={`translate(30 ${tepe - 2})`}>
          {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy={-cicek * 0.75} rx={cicek * 0.55} ry={cicek * 0.8} fill={renk} transform={`rotate(${a})`} />)}
          <circle r={cicek * 0.42} fill="var(--gold)" />
        </g>}
        {evre >= SON_EVRE && <><circle cx="21" cy={tepe + 16} r="3.4" fill={renk} opacity=".85" /><circle cx="39" cy={tepe + 22} r="3.4" fill={renk} opacity=".85" /></>}
      </g>}
    </svg>
  )
}

export function Bahce({ evreler }: { evreler: Record<string, number> }) {
  const c = useC()
  const renk = (id: string) => c.hasletler.find((h) => h.id === id)?.renk ?? 'var(--gold)'
  return (
    <div className="bahce">
      {BAHCE.map((h) => (
        <div key={h} className="bahce-hucre" title={t('cocuk.evre' + evreler[h])}>
          <Bitki evre={evreler[h]} renk={renk(h)} />
          <span className="tiny">{t('bahce.' + h)}</span>
        </div>
      ))}
    </div>
  )
}

export default function Cocuk({ onAyar }: { onAyar: () => void }) {
  const d = useStore((s) => s.d), pinli = useStore((s) => s.pinli), lock = useStore((s) => s.lock)
  const c = useC(), ev = useEvrensel()
  const [akis, setAkis] = useState(false)
  const k = dayKey()
  const b = useMemo(() => bahce(d, c), [d, c])
  const bugun = d.gunler[k]?.cocuk
  const liste = c.cocuk.filter((x) => !ev || x.evrensel)
  const fikir = useMemo(() => {
    const yakin = new Set(Object.entries(d.gunler).filter(([g]) => g >= addDays(k, -7)).flatMap(([, g]) => g.cocuk?.iyilik ?? []))
    return pick(liste.filter((x) => !yakin.has(x.id)), 'fikir' + k) ?? pick(liste, 'fikir' + k)
  }, [d, k, liste])
  const tarih = new Date().toLocaleDateString(d.profil?.dil === 'en' ? 'en-GB' : 'tr-TR', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div className="page" style={{ paddingBottom: 40 }}>
      <div className="topbar">
        <div>
          <div className="tiny faint" style={{ textTransform: 'capitalize' }}>{tarih}</div>
          <div style={{ fontWeight: 700, fontSize: 17 }}>{t('selam.' + (new Date().getHours() < 12 ? 'sabah' : new Date().getHours() < 18 ? 'gun' : 'aksam'), { ad: d.profil!.ad })}</div>
        </div>
        <div className="row" style={{ gap: 4 }}>
          {pinli && <button className="iconbtn" aria-label={t('ayar.simdiKilitle')} onClick={lock}><Icon n="kilit" /></button>}
          <button className="iconbtn" aria-label={t('ayarlar')} onClick={onAyar}><Icon n="ayar" /></button>
        </div>
      </div>

      <section className="card col" style={{ gap: 6, background: 'linear-gradient(180deg, var(--sky), var(--surface))' }}>
        <span className="kicker">{t('cocuk.bahce')}</span>
        <p className="small muted">{t('cocuk.bahceD')}</p>
        <Bahce evreler={Object.fromEntries(BAHCE.map((h) => [h, b[h].evre]))} />
      </section>

      {bugun ? (
        <div className="card center col" style={{ gap: 6 }}>
          <span className="kicker">{t('cocuk.tamam')}</span>
          <p className="serif" style={{ fontSize: 20 }}>{t('cocuk.tamamD')}</p>
        </div>
      ) : (
        <button className="card tap row" style={{ gap: 16, padding: 20, borderColor: 'var(--gold-soft)' }} onClick={() => { sfx.tap(); setAkis(true) }}>
          <span style={{ width: 52, height: 52, borderRadius: 16, background: 'var(--gold-soft)', color: 'var(--gold)', display: 'grid', placeItems: 'center', flex: 'none' }}><Icon n="ay" s={26} /></span>
          <span className="grow" style={{ textAlign: 'left' }}><span style={{ display: 'block', fontWeight: 750, fontSize: 17 }}>{t('cocuk.sohbet')}</span><span className="small muted">{t('cocuk.sohbetD')}</span></span>
          <span className="gold"><Icon n="ileri" /></span>
        </button>
      )}

      {fikir && <div className="card col" style={{ gap: 6 }}>
        <span className="kicker">{t('cocuk.fikir')}</span>
        <p className="serif" style={{ fontSize: 20 }}>{fikir.metin}</p>
      </div>}

      <p className="tiny faint center" style={{ padding: '0 12px' }}>{t('cocuk.ebeveynNot')}</p>
      {akis && <CocukFlow onClose={() => setAkis(false)} />}
    </div>
  )
}

function CocukFlow({ onClose }: { onClose: () => void }) {
  const { d, up } = useStore()
  const c = useC(), ev = useEvrensel()
  const k = dayKey()
  const [i, setI] = useState(0)
  const [sec, setSec] = useState<string[]>([])
  const [sukur, setSukur] = useState<string | undefined>()
  const liste = useMemo(() => c.cocuk.filter((x) => !ev || x.evrensel), [c, ev])
  const sukurler = useMemo(() => metinler(c, 'sukur', 6, 'c' + k, ev), [c, k, ev])
  const hikaye = useMemo(() => {
    const uygun = c.hikayeler.filter((h) => COCUK_HIKAYE.includes(h.id) && (!ev || h.evrensel))
    return uygun[hash('ch' + k) % Math.max(1, uygun.length)]
  }, [c, k, ev])
  const once = useMemo(() => bahce(d, c), []) // eslint-disable-line
  const sonra = useMemo(() => {
    const x = structuredClone(d); (x.gunler[k] ??= {}).cocuk = { iyilik: sec, ts: 0 }; return bahce(x, c)
  }, [d, c, sec, k])
  const buyuyen = BAHCE.filter((h) => sonra[h].sayi > once[h].sayi)

  const [kayit, setKayit] = useState(false)
  const son = hikaye ? 3 : 2
  useEffect(() => {
    if (i !== son || kayit) return
    setKayit(true)
    up((x) => { (x.gunler[k] ??= {}).cocuk = { iyilik: sec, sukur, hikaye: hikaye?.id, ts: Date.now() } })
  }, [i]) // eslint-disable-line

  const toggle = (id: string) => setSec((s) => {
    const var_ = s.includes(id); sfx.blop(var_ ? 1 : (s.length % 8) + 2); return var_ ? s.filter((x) => x !== id) : [...s, id]
  })
  const renk = (id: string) => c.hasletler.find((h) => h.id === id)?.renk ?? 'var(--gold)'
  const gosterilen = useMemo(() => [...pickN(liste, liste.length, 'sira' + k)], [liste, k])

  const steps: Step[] = [
    {
      key: 'iyilik', next: sec.length ? t('ob.devamN', { n: sec.length }) : t('devam'),
      body: <div className="col" style={{ gap: 14 }}>
        <span className="kicker">{t('cocuk.iyilikK')}</span>
        <h2 className="q">{t('cocuk.iyilikH')}</h2>
        <p className="small muted">{t('cocuk.iyilikD')}</p>
        <div className="row wrap" style={{ gap: 8 }}>
          {gosterilen.map((x) => (
            <button key={x.id} className="chip big" aria-pressed={sec.includes(x.id)} onClick={() => toggle(x.id)}>
              <i style={{ width: 8, height: 8, borderRadius: 8, background: renk(x.haslet), flex: 'none' }} />{x.metin}
            </button>
          ))}
        </div>
      </div>,
    },
    {
      key: 'sukur', auto: true, skip: t('atla'),
      body: <div className="col" style={{ gap: 14 }}>
        <span className="kicker">{t('cocuk.sukurK')}</span>
        <h2 className="q">{t('cocuk.sukurH')}</h2>
        <div className="row wrap" style={{ gap: 8 }}>
          {sukurler.map((m) => <button key={m.id} className="chip big" aria-pressed={sukur === m.id} onClick={() => { setSukur(m.id); sfx.blop(5); setTimeout(() => setI(2), 260) }}>{m.metin}</button>)}
        </div>
      </div>,
    },
    ...(hikaye ? [{
      key: 'hikaye',
      body: <div className="col" style={{ gap: 12 }}>
        <span className="kicker">{t('cocuk.hikayeK')} · {t('cocuk.hikayeD')}</span>
        <h2>{hikaye.baslik}</h2>
        {hikaye.metin.split('\n\n').map((p, j) => <p key={j} className="serif" style={{ fontSize: 19, lineHeight: 1.45 }}>{p}</p>)}
        <div className="card flat"><span className="kicker">{t('cocuk.ders')}</span><p style={{ marginTop: 6 }}>{hikaye.ders}</p></div>
      </div>,
    } as Step] : []),
    {
      key: 'son', next: t('tamam'),
      body: <div className="col center" style={{ gap: 16 }}>
        <Seal text={t('cocuk.muhur')} sub={t('cocuk.muhurAlt')} />
        {buyuyen.length > 0 ? <>
          <span className="kicker">{t('cocuk.buyudu')}</span>
          <div className="row wrap" style={{ gap: 14, justifyContent: 'center' }}>
            {buyuyen.map((h) => <div key={h} className="col center" style={{ gap: 2 }}><Bitki evre={sonra[h].evre} renk={renk(h)} boy={76} /><span className="tiny">{t('bahce.' + h)}</span></div>)}
          </div>
        </> : null}
        <p className="serif" style={{ fontSize: 19 }}>{t('cocuk.sulandi')}</p>
      </div>,
    },
  ]
  return <Flow steps={steps} i={i} setI={setI} onClose={onClose} onDone={onClose} />
}
