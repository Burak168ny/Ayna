import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { useC, useEvrensel, useSonuc, useStore } from '../lib/store'
import { useNav } from '../App'
import { t } from '../lib/i18n'
import { Icon, Kaynak, Mirror } from '../components/ui'
import { aktifGorev, dun, gununSozu, metin, selam } from '../lib/helpers'
import { bugu, kibirUyarisi } from '../engine/stats'
import { dayKey, diffDays, parseDay } from '../engine/util'

export default function Home() {
  const d = useStore((s) => s.d)
  const pinli = useStore((s) => s.pinli), lock = useStore((s) => s.lock)
  const c = useC(), ev = useEvrensel(), nav = useNav(), s = useSonuc()
  const k = dayKey()
  const g = d.gunler[k] ?? {}
  const p = d.profil!
  const fog = bugu(d)
  const ag = aktifGorev(d, c)
  const soz = useMemo(() => gununSozu(c, k, ev, p.yukler.flatMap((y) => Object.keys(c.yukler.find((x) => x.id === y)?.etki ?? {}))), [c, k, ev, p.yukler])
  const saat = new Date().getHours()
  const sabahVakti = saat >= 4 && saat < 15
  const dunBos = !d.gunler[dun()]?.aksam && diffDays(p.olusturma, dun()) >= 0
  const cuma = parseDay(k).getDay() === d.ayarlar.cumaGunu && diffDays(p.olusturma, k) >= 6
  const kibir = kibirUyarisi(s)
  const hosgeldin = fog >= 0.5 ? metin(c, 'hosgeldin', k, ev) : undefined
  const tarih = new Date().toLocaleDateString(p.dil === 'en' ? 'en-GB' : 'tr-TR', { weekday: 'long', day: 'numeric', month: 'long' })

  const ana = !g.sabah && sabahVakti
    ? { tur: 'sabah' as const, ic: 'gunes', baslik: t('home.sabah'), alt: t('home.sabahAlt') }
    : !g.aksam
      ? { tur: 'aksam' as const, ic: 'ay', baslik: t('home.aksam'), alt: saat < 15 ? t('home.aksamErken') : t('home.aksamAlt') }
      : null

  return (
    <div className="page">
      <div className="topbar">
        <div>
          <div className="tiny faint" style={{ textTransform: 'capitalize' }}>{tarih}</div>
          <div style={{ fontWeight: 700, fontSize: 17 }}>{t('selam.' + selam(), { ad: p.ad })}</div>
        </div>
        <div className="row" style={{ gap: 4 }}>
          {pinli && <button className="iconbtn" aria-label={t('ayar.simdiKilitle')} onClick={lock}><Icon n="kilit" /></button>}
          <button className="iconbtn" aria-label={t('ayarlar')} onClick={nav.ayar}><Icon n="ayar" /></button>
        </div>
      </div>

      <Mirror fog={fog} glow={g.aksam ? 1 : 0.5} size={170}>
        {g.aksam && g.sabah && <motion.div initial={{ opacity: 0, scale: .8 }} animate={{ opacity: 1, scale: 1 }} className="serif gold" style={{ fontSize: 20 }}>{t('home.muhurlu')}</motion.div>}
      </Mirror>

      {hosgeldin && <div className="card center"><p className="serif" style={{ fontSize: 19 }}>{hosgeldin.metin}</p></div>}

      {ana ? (
        <motion.button whileTap={{ scale: .97 }} className="card tap row" style={{ gap: 16, padding: 20, background: 'linear-gradient(135deg, var(--surface), var(--surface2))', borderColor: 'var(--gold-soft)' }}
          onClick={() => nav.akis({ tur: ana.tur })}>
          <span style={{ width: 52, height: 52, borderRadius: 16, background: 'var(--gold-soft)', color: 'var(--gold)', display: 'grid', placeItems: 'center', flex: 'none' }}><Icon n={ana.ic} s={26} /></span>
          <span className="grow"><span style={{ display: 'block', fontWeight: 750, fontSize: 17 }}>{ana.baslik}</span><span className="small muted">{ana.alt}</span></span>
          <span className="gold"><Icon n="ileri" /></span>
        </motion.button>
      ) : (
        <div className="card center col" style={{ gap: 6 }}>
          <span className="kicker">{t('home.bugunTamam')}</span>
          <p className="serif" style={{ fontSize: 20 }}>{t('home.kanaat')}</p>
        </div>
      )}

      <div className="row" style={{ gap: 10 }}>
        <button className="btn soft" style={{ flex: 1 }} onClick={() => nav.akis({ tur: 'donus' })}><Icon n="donus" s={18} /> {t('home.donus')}</button>
        {g.sabah && !g.aksam && sabahVakti && <button className="btn soft" style={{ flex: 1 }} onClick={() => nav.akis({ tur: 'aksam' })}><Icon n="ay" s={18} /> {t('home.aksamKisa')}</button>}
      </div>

      {dunBos && !g.aksam && <button className="card tap row" onClick={() => nav.akis({ tur: 'aksam', gun: dun() })}>
        <span className="grow"><b>{t('home.dun')}</b><p className="small muted">{t('home.dunD')}</p></span><Icon n="ileri" />
      </button>}

      {cuma && <button className="card tap row" onClick={() => nav.tab('defter')} style={{ borderColor: 'var(--gold)' }}>
        <span className="gold"><Icon n="grafik" /></span>
        <span className="grow"><b>{t('home.cuma')}</b><p className="small muted">{t('home.cumaD')}</p></span><Icon n="ileri" />
      </button>}

      {kibir && <div className="card col" style={{ gap: 8 }}>
        <span className="kicker">{t('home.tevazuK')}</span>
        <p className="serif" style={{ fontSize: 19 }}>{metin(c, 'tevazu', k, ev)?.metin}</p>
      </div>}

      {ag && <button className="card tap col" style={{ gap: 8 }} onClick={() => nav.tab('yol')}>
        <div className="row between"><span className="caps">{t('home.gorev')}</span><span className="badge">{t('home.gun', { n: Math.min(ag.gun, ag.g.sure), m: ag.g.sure })}</span></div>
        <b style={{ fontSize: 17 }}>{ag.g.baslik}</b>
        <p className="small muted">{ag.g.aciklama}</p>
      </button>}

      {soz && <div className="card" style={{ padding: 22 }}>
        <span className="caps">{t('soz.' + soz.tur)}</span>
        <p className="quote" style={{ marginTop: 10 }}>{soz.metin}</p>
        <Kaynak k={soz.kaynak} />
      </div>}
    </div>
  )
}
