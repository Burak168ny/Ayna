import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useC, useEvrensel, useSonuc, useStore } from '../lib/store'
import { t } from '../lib/i18n'
import { Icon, Sheet, toast } from '../components/ui'
import { aktifGorev } from '../lib/helpers'
import { acikBasamak, gorevOner } from '../engine/report'
import { dayKey } from '../engine/util'
import { sfx } from '../lib/audio'
import Recete from './Recete'
import Hikayeler from './Hikayeler'
import type { Gorev } from '../types'

export default function Yol() {
  const [alt, setAlt] = useState<'recete' | 'hikaye' | null>(null)
  if (alt === 'recete') return <Recete onBack={() => setAlt(null)} />
  if (alt === 'hikaye') return <Hikayeler onBack={() => setAlt(null)} />
  return <YolAna setAlt={setAlt} />
}

function YolAna({ setAlt }: { setAlt: (a: 'recete' | 'hikaye') => void }) {
  const { d, up, gun } = useStore()
  const c = useC(), ev = useEvrensel(), s = useSonuc()
  const ag = aktifGorev(d, c)
  const maxB = acikBasamak(d)
  const [basamak, setBasamak] = useState<number | null>(null)
  const [iyilik, setIyilik] = useState(false)
  const [tesbih, setTesbih] = useState<'istigfar' | 'zikir' | null>(null)
  const oneriler = useMemo(() => gorevOner(d, c, s, 3, dayKey() + 'yol'), [d, c, s])
  const k = dayKey()
  const bugunIyilik = d.gunler[k]?.iyilik ?? []
  const hizmetler = useMemo(() => c.gorevler.filter((g) => !g.eksik && g.sure === 1 && (g.etki.hizmet || g.etki.comertlik || g.etki.merhamet) && (!ev || g.evrensel)), [c, ev])

  const sec = (g: Gorev) => {
    up((x) => { x.gorevler.forEach((y) => { y.bitti = true }); x.gorevler.push({ id: g.id, baslangic: k }) })
    sfx.full(); toast(t('yol.secildi')); setBasamak(null)
  }

  return (
    <div className="page">
      <div className="topbar"><h1>{t('yol.baslik')}</h1></div>

      {ag ? <div className="card col" style={{ gap: 8, borderColor: 'var(--gold-soft)' }}>
        <div className="row between"><span className="caps">{t('home.gorev')}</span><span className="badge">{t('home.gun', { n: Math.min(ag.gun, ag.g.sure), m: ag.g.sure })}</span></div>
        <b style={{ fontSize: 18 }}>{ag.g.baslik}</b>
        <p className="small muted">{ag.g.aciklama}</p>
        <div className="bar" style={{ height: 6, marginTop: 4 }}><i style={{ width: `${Math.min(100, (ag.gun / ag.g.sure) * 100)}%`, background: 'var(--gold)' }} /></div>
      </div> : <div className="card"><p className="muted">{t('yol.gorevYok')}</p></div>}

      <div className="row" style={{ gap: 10 }}>
        <motion.button whileTap={{ scale: .96 }} className="card tap col" style={{ flex: 1, gap: 6, padding: 16 }} onClick={() => setIyilik(true)}>
          <span className="gold"><Icon n="kalp" /></span><b>{t('yol.iyilik')}</b><span className="tiny muted">{bugunIyilik.length ? t('yol.iyilikBugun', { n: bugunIyilik.length }) : t('yol.iyilikD')}</span>
        </motion.button>
        <motion.button whileTap={{ scale: .96 }} className="card tap col" style={{ flex: 1, gap: 6, padding: 16 }} onClick={() => setTesbih('istigfar')}>
          <span className="gold"><Icon n="yaprak" /></span><b>{t('yol.istigfar')}</b><span className="tiny muted">{t('yol.bugunN', { n: d.gunler[k]?.istigfar ?? 0 })}</span>
        </motion.button>
        <motion.button whileTap={{ scale: .96 }} className="card tap col" style={{ flex: 1, gap: 6, padding: 16 }} onClick={() => setTesbih('zikir')}>
          <span className="gold"><Icon n="ayna" /></span><b>{t('yol.zikir')}</b><span className="tiny muted">{t('yol.bugunN', { n: d.gunler[k]?.zikir ?? 0 })}</span>
        </motion.button>
      </div>

      <button className="card tap row" style={{ gap: 14, background: 'linear-gradient(135deg, var(--surface), var(--gold-soft))' }} onClick={() => setAlt('recete')}>
        <span style={{ fontSize: 30 }} className="serif gold">℞</span>
        <span className="grow"><b>{t('yol.recete')}</b><p className="small muted">{t('yol.receteD')}</p></span><Icon n="ileri" />
      </button>
      <button className="card tap row" style={{ gap: 14 }} onClick={() => setAlt('hikaye')}>
        <span className="gold"><Icon n="kitap" s={26} /></span>
        <span className="grow"><b>{t('yol.hikayeler')}</b><p className="small muted">{t('yol.hikayelerD', { n: c.hikayeler.length })}</p></span><Icon n="ileri" />
      </button>

      <div className="sec-title"><h3>{t('yol.oneriler')}</h3></div>
      {oneriler.map((g) => (
        <button key={g.id} className="card tap col" style={{ gap: 4 }} onClick={() => sec(g)}>
          <div className="row between"><b>{g.baslik}</b><span className="badge">{t('sabah.sure', { n: g.sure })}</span></div>
          <p className="small muted">{g.aciklama}</p>
        </button>
      ))}

      <div className="sec-title"><h3>{t('yol.basamaklar')}</h3></div>
      <p className="small muted" style={{ marginTop: -10 }}>{t('yol.basamakD')}</p>
      <div className="col" style={{ gap: 8 }}>
        {[1, 2, 3, 4, 5, 6, 7].map((b) => {
          const acik = b <= maxB
          return (
            <button key={b} className="card tap row" style={{ padding: '14px 16px', opacity: acik ? 1 : .5 }} onClick={() => acik ? setBasamak(b) : toast(t('yol.kilitli'))}>
              <span className="serif gold" style={{ fontSize: 24, width: 26 }}>{b}</span>
              <span className="grow"><b>{t('basamak.' + b)}</b><p className="tiny muted">{t('basamak.' + b + 'd')}</p></span>
              {acik ? <Icon n="ileri" /> : <Icon n="kilit" s={18} />}
            </button>
          )
        })}
      </div>

      <Sheet open={basamak != null} onClose={() => setBasamak(null)}>
        {basamak != null && <div className="col" style={{ gap: 10 }}>
          <h2>{t('basamak.' + basamak)}</h2>
          {c.gorevler.filter((g) => !g.eksik && g.basamak === basamak && (!ev || g.evrensel)).map((g) => (
            <button key={g.id} className="list-item col" style={{ alignItems: 'flex-start', gap: 2 }} onClick={() => sec(g)}>
              <div className="row between" style={{ width: '100%' }}><b>{g.baslik}</b><span className="badge">{t('sabah.sure', { n: g.sure })}</span></div>
              <span className="small muted">{g.aciklama}</span>
            </button>
          ))}
        </div>}
      </Sheet>

      <Sheet open={iyilik} onClose={() => setIyilik(false)}>
        <div className="col" style={{ gap: 10 }}>
          <h2>{t('yol.iyilikH')}</h2>
          <p className="small muted">{t('yol.iyilikNot')}</p>
          {hizmetler.map((g) => {
            const var_ = bugunIyilik.includes(g.id)
            return (
              <button key={g.id} className="list-item" onClick={() => { if (var_) return; gun((x) => { (x.iyilik ??= []).push(g.id) }); sfx.full(); toast(t('yol.iyilikTamam')) }}>
                <span className="grow"><b style={{ fontSize: 15 }}>{g.baslik}</b></span>
                <span className={var_ ? 'gold' : 'faint'}><Icon n={var_ ? 'tik' : 'arti'} /></span>
              </button>
            )
          })}
        </div>
      </Sheet>

      <Sheet open={!!tesbih} onClose={() => setTesbih(null)}>{tesbih && <Tesbih tur={tesbih} />}</Sheet>
    </div>
  )
}

export function Tesbih({ tur }: { tur: 'istigfar' | 'zikir' }) {
  const { d, gun } = useStore()
  const k = dayKey()
  const n = d.gunler[k]?.[tur] ?? 0
  const [pulse, setPulse] = useState(0)
  return (
    <div className="col center" style={{ gap: 18, paddingBottom: 10 }}>
      <span className="kicker">{t('tesbih.' + tur + 'K')}</span>
      <p className="quote" style={{ fontSize: 24 }}>{t('tesbih.' + tur)}</p>
      <p className="tiny muted" style={{ marginTop: -10 }}>{t('tesbih.' + tur + 'Anlam')}</p>
      <motion.button key={pulse} className="tesbih" initial={{ scale: .96 }} animate={{ scale: 1 }}
        onClick={() => { gun((g) => { g[tur] = (g[tur] ?? 0) + 1 }); setPulse(pulse + 1); (n + 1) % 33 === 0 ? sfx.full() : sfx.bead(n) }}>
        <div className="col center"><span className="serif gold" style={{ fontSize: 52 }}>{n}</span><span className="tiny muted">{t('tesbih.dokun')}</span></div>
      </motion.button>
      <div className="row" style={{ gap: 4 }}>{Array.from({ length: 33 }, (_, i) => <i key={i} style={{ width: 5, height: 5, borderRadius: 5, background: i < n % 33 || (n > 0 && n % 33 === 0) ? 'var(--gold)' : 'var(--line)' }} />)}</div>
    </div>
  )
}
