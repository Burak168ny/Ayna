import { useEffect, useMemo, useRef, useState } from 'react'
import { Flow, type Step } from '../components/Flow'
import { CubeStrip, Seal, StatBar } from '../components/ui'
import { useC, useEvrensel, useSonuc, useStore } from '../lib/store'
import { useNav } from '../App'
import { t } from '../lib/i18n'
import { aktifGorev, metin, metinler, sunSoru, yukSoru } from '../lib/helpers'
import { puansizGun } from '../engine/stats'
import { dayKey, diffDays, pick, pickN } from '../engine/util'
import { sfx } from '../lib/audio'
import type { GorevSonuc } from '../types'

const YUK_ETIKET = ['hic', 'biran', 'az', 'birkac', 'sik', 'cok']

export function AksamFlow({ gun, onClose }: { gun?: string; onClose: () => void }) {
  const { d, up } = useStore()
  const c = useC(), ev = useEvrensel(), s = useSonuc(), nav = useNav()
  const k = gun ?? dayKey()
  const p = d.profil!
  const once = useRef(s.goster)
  const [i, setI] = useState(0)
  const [yuk, setYuk] = useState<Record<string, number>>({})
  const [sun, setSun] = useState<Record<string, number>>({})
  const [al, setAl] = useState<number | undefined>(undefined)
  const [gorev, setGorev] = useState<GorevSonuc | undefined>()
  const [zorluk, setZorluk] = useState(3)
  const [sukur, setSukur] = useState<string | undefined>()
  const [tef, setTef] = useState('')
  const [kaydedildi, setKaydedildi] = useState(false)

  const yukler = useMemo(() => pickN(p.yukler, 3, 'y' + k).map((id) => c.yukler.find((y) => y.id === id)!).filter(Boolean), [p.yukler, k, c])
  const sunnetler = useMemo(() => pickN(p.sunnetler, 2, 's' + k).map((id) => c.sunnetler.find((x) => x.id === id)!).filter(Boolean), [p.sunnetler, k, c])
  const ag = aktifGorev(d, c)
  const gorevId = d.gunler[k]?.sabah?.gorev ?? ag?.g.id
  const gv = gorevId ? c.gorevler.find((x) => x.id === gorevId) : undefined
  const sukurler = useMemo(() => metinler(c, 'sukur', 6, k, ev), [c, k, ev])
  const tefSoru = useMemo(() => pick(c.tefekkur.filter((x) => !ev || x.evrensel), 'tef' + k), [c, k, ev])
  const ilkler = Object.values(d.gunler).filter((x) => x.aksam).length < 3
  const gi = diffDays(p.olusturma, k)
  const puansiz = puansizGun(k, gi)
  const kapanis = useMemo(() => metin(c, puansiz ? 'puansiz' : 'kapanis', k, ev), [c, k, ev, puansiz])
  const ileri = (n: number) => setTimeout(() => setI(n), 280)

  const kaydet = () => {
    if (kaydedildi) return
    setKaydedildi(true)
    up((x) => {
      const g = (x.gunler[k] ??= {})
      g.aksam = {
        yuk: Object.fromEntries(yukler.map((y) => [y.id, yuk[y.id] ?? 0])),
        sunnet: Object.fromEntries(sunnetler.map((s2) => [s2.id, sun[s2.id] ?? 0])),
        aliskanlik: p.aliskanlik ? al ?? p.aliskanlik.baslangic : undefined,
        gorevId: gv?.id, gorev, zorluk, sukur,
        tefekkur: tef.trim() && tefSoru ? { id: tefSoru.id, cevap: tef.trim() } : undefined,
        ts: gun ? new Date(k + 'T21:00').getTime() : Date.now(),
      }
    })
  }

  const steps: Step[] = []
  if (ilkler) steps.push({
    key: 'insaf',
    body: <div className="col" style={{ gap: 16 }}>
      <span className="kicker">{t('aksam.k')}</span>
      <h2 className="q">{t('aksam.insafH')}</h2>
      <p className="muted">{t('aksam.insafD')}</p>
      <p className="quote" style={{ fontSize: 20 }}>{t('aksam.omer')}</p>
    </div>,
  })
  yukler.forEach((y, n) => steps.push({
    key: 'y' + y.id,
    body: <div className="col" style={{ gap: 18 }}>
      <span className="kicker">{gun ? t('aksam.dun') : t('aksam.k')} · {n + 1}/{yukler.length}</span>
      <h2 className="q">{yukSoru(y, ev)}</h2>
      <CubeStrip count={5} value={yuk[y.id] ?? 0} kind="yuk" onChange={(v) => setYuk({ ...yuk, [y.id]: v })}
        labels={[t('kup.hic'), t('kup.cok')]} showValue={(v) => <span className={v ? 'muted' : 'gold'}>{t('kup.' + YUK_ETIKET[v])}</span>} />
      <p className="tiny faint center">{t('aksam.yaklasik')}</p>
    </div>,
  }))
  sunnetler.forEach((sn) => {
    const max = sn.giris === 'oran10' ? 10 : sn.giris === 'kup5' ? 5 : 1
    steps.push(sn.giris === 'evet' ? {
      key: 's' + sn.id, auto: true,
      body: <div className="col" style={{ gap: 18 }}>
        <span className="kicker">{t('aksam.sunnetK')}</span>
        <h2 className="q">{sunSoru(sn, ev)}</h2>
        <div className="row" style={{ gap: 10 }}>
          <button className="btn gold" onClick={() => { setSun({ ...sun, [sn.id]: 1 }); sfx.full(); ileri(i + 1) }}>{t('evet')}</button>
          <button className="btn soft" onClick={() => { setSun({ ...sun, [sn.id]: 0 }); sfx.tap(); ileri(i + 1) }}>{t('henuz')}</button>
        </div>
      </div>,
    } : {
      key: 's' + sn.id,
      body: <div className="col" style={{ gap: 18 }}>
        <span className="kicker">{t('aksam.sunnetK')}</span>
        <h2 className="q">{sunSoru(sn, ev)}</h2>
        <CubeStrip count={max} value={sun[sn.id] ?? 0} onChange={(v) => setSun({ ...sun, [sn.id]: v })}
          labels={max === 10 ? [t('kup.hicbiri'), t('kup.hepsi')] : [t('kup.hic'), t('kup.cok')]}
          showValue={(v) => max === 10 ? (v === 10 ? <span className="gold">{t('aksam.hepsi')}</span> : t('aksam.onda', { n: v })) : t('kup.' + YUK_ETIKET[v])} />
        {max === 10 && (sun[sn.id] ?? 0) === 10 && <p className="center small gold">{ev ? t('aksam.tamEv') : t('aksam.tam')}</p>}
      </div>,
    })
  })
  if (p.aliskanlik) {
    const b = p.aliskanlik.baslangic, unit = Math.max(1, Math.round(b / 8))
    const val = al ?? b
    steps.push({
      key: 'al',
      body: <div className="col" style={{ gap: 18 }}>
        <span className="kicker">{t('al.' + p.aliskanlik.ad)}</span>
        <h2 className="q">{t('aksam.alH', { b: t('birim.' + p.aliskanlik.birim) })}</h2>
        <CubeStrip count={10} value={Math.min(10, Math.round(val / unit))} kind={val > b ? 'yuk' : 'iyi'} color={val <= b ? 'var(--good)' : undefined}
          onChange={(v) => setAl(v * unit)} labels={['0', `~${10 * unit}`]}
          showValue={() => <span>~{val} <span className="small muted">{t('birim.' + p.aliskanlik!.birim)}</span></span>} />
        <p className="tiny faint center">{t('aksam.alNot', { n: b })}</p>
      </div>,
    })
  }
  if (gv) steps.push({
    key: 'gorev', auto: true,
    body: <div className="col" style={{ gap: 16 }}>
      <span className="kicker">{t('aksam.gorevK')}</span>
      <h2 className="q">{gv.baslik}</h2>
      {(['tam', 'kismen', 'yok'] as GorevSonuc[]).map((r) => (
        <button key={r} className={`btn ${r === 'tam' ? 'gold' : 'soft'}`} onClick={() => { setGorev(r); r === 'tam' ? sfx.full() : r === 'kismen' ? sfx.blop(2) : sfx.soft(); ileri(i + 1) }} style={{ opacity: gorev && gorev !== r ? .6 : 1 }}>
          {t('gorev.' + r)}
        </button>
      ))}
    </div>,
  })
  steps.push({
    key: 'zor',
    body: <div className="col" style={{ gap: 18 }}>
      <span className="kicker">{t('aksam.zorK')}</span>
      <h2 className="q">{t('aksam.zorH')}</h2>
      <CubeStrip count={5} value={zorluk} kind="notr" color="var(--muted)" onChange={(v) => setZorluk(Math.max(1, v))} labels={[t('aksam.hafif'), t('aksam.agir')]} />
      <p className="tiny faint center">{t('aksam.zorNot')}</p>
    </div>,
  })
  steps.push({
    key: 'sukur', auto: true, skip: t('atla'),
    body: <div className="col" style={{ gap: 16 }}>
      <span className="kicker">{t('aksam.sukurK')}</span>
      <h2 className="q">{t('aksam.sukurH')}</h2>
      <div className="row wrap" style={{ gap: 8 }}>
        {sukurler.map((m) => <button key={m.id} className="chip" aria-pressed={sukur === m.id} onClick={() => { setSukur(m.id); sfx.blop(4); ileri(i + 1) }}>{m.metin}</button>)}
      </div>
    </div>,
  })
  if (tefSoru && !gun) steps.push({
    key: 'tef', skip: tef ? undefined : t('atla'), next: tef ? t('kaydet') : undefined, canNext: !!tef,
    body: <div className="col" style={{ gap: 16 }}>
      <span className="kicker">{t('aksam.tefK')}</span>
      <h2 className="q" style={{ fontSize: 25 }}>{tefSoru.soru}</h2>
      <textarea className="input" placeholder={t('aksam.tefPh')} value={tef} onChange={(e) => setTef(e.target.value)} maxLength={400} />
      <p className="tiny faint">{t('aksam.gizli')}</p>
    </div>,
  })
  const sonIndex = steps.length
  steps.push({ key: 'son', next: t('aksam.kapat'), body: <Sonuc once={once.current} puansiz={puansiz} kapanis={kapanis?.metin} yukVar={Object.values(yuk).some((v) => v > 0)} onDonus={() => { onClose(); setTimeout(() => nav.akis({ tur: 'donus' }), 50) }} /> })

  useEffect(() => { if (i === sonIndex) kaydet() }, [i, sonIndex]) // eslint-disable-line
  return <Flow steps={steps} i={i} setI={setI} onClose={onClose} onDone={onClose} />
}

function Sonuc({ once, puansiz, kapanis, yukVar, onDonus }: { once: Record<string, number>; puansiz: boolean; kapanis?: string; yukVar: boolean; onDonus: () => void }) {
  const s = useSonuc(), c = useC(), ev = useEvrensel()
  const degisen = c.hasletler.filter((h) => !h.gizli).map((h) => ({ h, f: s.goster[h.id] - (once[h.id] ?? 0) }))
    .filter((x) => Math.abs(x.f) >= 0.15).sort((a, b) => Math.abs(b.f) - Math.abs(a.f)).slice(0, 4)
  return (
    <div className="col" style={{ gap: 18 }}>
      <Seal text={t('aksam.muhur')} sub={t('aksam.muhurAlt')} />
      {puansiz
        ? <p className="serif center" style={{ fontSize: 20 }}>{kapanis}</p>
        : <>
          {degisen.length > 0 && <div className="card col" style={{ gap: 2, padding: '12px 16px' }}>
            {degisen.map(({ h, f }) => <StatBar key={h.id} name={ev ? h.evrenselAd : h.ad} value={s.goster[h.id]} from={once[h.id]} color={h.renk} delta={f} />)}
          </div>}
          <p className="serif center" style={{ fontSize: 20 }}>{kapanis}</p>
        </>}
      {yukVar && <button className="btn soft" onClick={onDonus}>{t('aksam.donusKapisi')}</button>}
    </div>
  )
}
