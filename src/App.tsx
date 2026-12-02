import { useEffect, useState } from 'react'
import { useStore } from './lib/store'
import { setEvrensel, setLang, t } from './lib/i18n'
import { Icon, ToastHost } from './components/ui'
import Onboarding from './screens/Onboarding'
import Cocuk from './screens/Cocuk'
import Home from './screens/Home'
import Nefis from './screens/Nefis'
import Yol from './screens/Yol'
import Defter from './screens/Defter'
import Settings from './screens/Settings'
import Lock from './screens/Lock'
import Lab from './screens/Lab'
import { SabahFlow } from './flows/Sabah'
import { AksamFlow } from './flows/Aksam'
import { DonusFlow } from './flows/Donus'

export type Tab = 'ayna' | 'nefis' | 'yol' | 'defter'
export type Akis = { tur: 'sabah' } | { tur: 'aksam'; gun?: string } | { tur: 'donus' } | null

let nav: { tab: (t: Tab) => void; akis: (a: Akis) => void; ayar: () => void } = { tab: () => {}, akis: () => {}, ayar: () => {} }
export const useNav = () => nav

export default function App() {
  const { hazir, kilitli, d, init, lock, pinli } = useStore()
  const [tab, setTab] = useState<Tab>('ayna')
  const [akis, setAkis] = useState<Akis>(null)
  const [ayar, setAyar] = useState(false)
  const [lab, setLab] = useState(location.hash === '#lab')
  nav = { tab: (x) => { setTab(x); scrollTo(0, 0) }, akis: setAkis, ayar: () => setAyar(true) }

  useEffect(() => { init() }, [init])
  useEffect(() => { const f = () => setLab(location.hash === '#lab'); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  // Otomatik kilit: arka planda 60 sn'den uzun kalınca
  useEffect(() => {
    let gizlendi = 0
    const f = () => {
      if (document.visibilityState === 'hidden') gizlendi = Date.now()
      else if (pinli && gizlendi && Date.now() - gizlendi > 60_000) lock()
    }
    document.addEventListener('visibilitychange', f)
    return () => document.removeEventListener('visibilitychange', f)
  }, [pinli, lock])

  setLang(d.profil?.dil ?? 'tr')
  setEvrensel(d.profil?.mod === 'evrensel')

  if (!hazir) return <div className="app" />
  if (kilitli) return <div className="app"><Lock /></div>
  if (lab) return <div className="app"><Lab /></div>
  if (!d.profil) return <div className="app"><Onboarding /><ToastHost /></div>
  if (d.profil.cocuk) return (
    <div className="app">
      <main className="fade-in"><Cocuk onAyar={() => setAyar(true)} /></main>
      {ayar && <Settings onClose={() => setAyar(false)} />}
      <ToastHost />
    </div>
  )

  const tabs: [Tab, string, string][] = [['ayna', 'ayna', t('tab.ayna')], ['nefis', 'nefis', t('tab.nefis')], ['yol', 'yol', t('tab.yol')], ['defter', 'defter', t('tab.defter')]]
  return (
    <div className="app">
      <main key={tab} className="fade-in">
        {tab === 'ayna' && <Home />}
        {tab === 'nefis' && <Nefis />}
        {tab === 'yol' && <Yol />}
        {tab === 'defter' && <Defter />}
      </main>
      <nav className="tabs">
        {tabs.map(([id, ic, label]) => (
          <button key={id} className="tab" aria-current={tab === id ? 'page' : undefined} onClick={() => nav.tab(id)}>
            <Icon n={ic} /> {label}
          </button>
        ))}
      </nav>
      {akis?.tur === 'sabah' && <SabahFlow onClose={() => setAkis(null)} />}
      {akis?.tur === 'aksam' && <AksamFlow gun={akis.gun} onClose={() => setAkis(null)} />}
      {akis?.tur === 'donus' && <DonusFlow onClose={() => setAkis(null)} />}
      {ayar && <Settings onClose={() => setAyar(false)} />}
      <ToastHost />
    </div>
  )
}
