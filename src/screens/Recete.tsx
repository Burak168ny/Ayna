import { useState } from 'react'
import { motion } from 'framer-motion'
import { t } from '../lib/i18n'
import { Icon, Sheet } from '../components/ui'
import { useNav } from '../App'
import { Tesbih } from './Yol'

/** Bayezid-i Bistâmî'ye nispet edilen "günah hastalığının ilacı". Kalıp değil, uygulamanın ruhu. */
const ADIMLAR = ['tovbe', 'istigfar', 'havan', 'tevhid', 'insaf', 'gozyasi', 'ask', 'bal', 'kanaat'] as const
type Adim = (typeof ADIMLAR)[number]

export default function Recete({ onBack }: { onBack: () => void }) {
  const nav = useNav()
  const [tesbih, setTesbih] = useState<'istigfar' | 'zikir' | null>(null)
  const eylem: Partial<Record<Adim, [string, () => void]>> = {
    tovbe: [t('recete.git.donus'), () => nav.akis({ tur: 'donus' })],
    istigfar: [t('recete.git.istigfar'), () => setTesbih('istigfar')],
    havan: [t('recete.git.defter'), () => nav.tab('defter')],
    tevhid: [t('recete.git.zikir'), () => setTesbih('zikir')],
    insaf: [t('recete.git.aksam'), () => nav.akis({ tur: 'aksam' })],
    gozyasi: [t('recete.git.munacat'), () => nav.tab('defter')],
    bal: [t('recete.git.iyilik'), () => onBack()],
  }
  return (
    <div className="page">
      <div className="topbar"><button className="iconbtn" onClick={onBack}><Icon n="geri" /></button><span className="caps">{t('yol.recete')}</span><span style={{ width: 42 }} /></div>
      <div className="col center" style={{ gap: 10 }}>
        <span className="serif gold" style={{ fontSize: 46, lineHeight: 1 }}>℞</span>
        <h1>{t('recete.baslik')}</h1>
        <p className="muted small">{t('recete.kaynak')}</p>
      </div>
      <div className="card" style={{ padding: 22 }}>
        <p className="story" style={{ fontSize: 16 }}>{t('recete.hikaye')}</p>
        <p className="quote" style={{ marginTop: 14, fontSize: 21 }}>{t('recete.ilac')}</p>
      </div>
      {ADIMLAR.map((a, i) => (
        <motion.div key={a} className="card col" style={{ gap: 10 }} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.04 }}>
          <div className="row" style={{ gap: 12 }}>
            <span className="serif gold" style={{ fontSize: 28, width: 24 }}>{i + 1}</span>
            <h3 className="grow">{t('recete.' + a)}</h3>
          </div>
          <p style={{ fontSize: 15.5, lineHeight: 1.6 }}>{t('recete.' + a + 'D')}</p>
          <p className="small muted"><b>{t('recete.aynada')}</b> {t('recete.' + a + 'A')}</p>
          {eylem[a] && <button className="btn soft sm" style={{ alignSelf: 'flex-start' }} onClick={eylem[a]![1]}>{eylem[a]![0]}</button>}
        </motion.div>
      ))}
      <p className="serif center" style={{ fontSize: 20, padding: '8px 10px' }}>{t('recete.son')}</p>
      <Sheet open={!!tesbih} onClose={() => setTesbih(null)}>{tesbih && <Tesbih tur={tesbih} />}</Sheet>
    </div>
  )
}
