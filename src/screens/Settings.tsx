import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useStore } from '../lib/store'
import { t } from '../lib/i18n'
import { Icon, Seg, Sheet, Toggle, toast } from '../components/ui'
import { ALISKANLIKLAR, Stepper, SunnetPicker, YukPicker } from '../components/Pickers'
import { PinSetup } from './Lock'
import { indir } from '../lib/helpers'
import { dayKey } from '../engine/util'
import type { Ayarlar } from '../types'

export default function Settings({ onClose }: { onClose: () => void }) {
  const { d, up, pinli, setPin, sifirla, yedekAl, yedekYukle, lock } = useStore()
  const p = d.profil!
  const [sheet, setSheet] = useState<null | 'yuk' | 'sunnet' | 'al' | 'pin' | 'ad' | 'hakkinda'>(null)
  const [yuk, setYuk] = useState(p.yukler)
  const [sun, setSun] = useState(p.sunnetler)
  const [ad, setAd] = useState(p.ad)
  const file = useRef<HTMLInputElement>(null)
  const ay = (fn: (a: Ayarlar) => void) => up((x) => fn(x.ayarlar))

  return (
    <motion.div className="flow" initial={{ x: '100%' }} animate={{ x: 0 }} transition={{ type: 'spring', damping: 32, stiffness: 300 }} style={{ overflowY: 'auto' }}>
      <div className="page" style={{ paddingBottom: 40 }}>
        <div className="topbar"><button className="iconbtn" onClick={onClose}><Icon n="geri" /></button><span className="caps">{t('ayarlar')}</span><span style={{ width: 42 }} /></div>

        <section className="card" style={{ padding: '4px 16px' }}>
          <button className="list-item" onClick={() => setSheet('ad')}><span className="grow">{t('ayar.ad')}</span><span className="muted">{p.ad}</span></button>
          <div className="list-item col" style={{ alignItems: 'stretch', gap: 8 }}><span>{t('ayar.mod')}</span>
            <Seg value={p.mod} onChange={(m) => up((x) => { x.profil!.mod = m })} options={[['inanc', t('mod.inanc')], ['evrensel', t('mod.evrensel')]]} /></div>
          <div className="list-item col" style={{ alignItems: 'stretch', gap: 8 }}><span>{t('ayar.dil')}</span>
            <Seg value={p.dil} onChange={(l) => up((x) => { x.profil!.dil = l })} options={[['tr', 'Türkçe'], ['en', 'English']]} /></div>
        </section>

        <section className="card" style={{ padding: '4px 16px' }}>
          <Toggle label={t('ayar.cocukMod')} on={!!p.cocuk} onChange={(v) => up((x) => { x.profil!.cocuk = v || undefined })} />
        </section>

        {!p.cocuk && <section className="card" style={{ padding: '4px 16px' }}>
          <button className="list-item" onClick={() => { setYuk(p.yukler); setSheet('yuk') }}><span className="grow">{t('ayar.yukler')}</span><span className="muted">{p.yukler.length}</span><Icon n="ileri" s={16} /></button>
          <button className="list-item" onClick={() => { setSun(p.sunnetler); setSheet('sunnet') }}><span className="grow">{t('ayar.sunnetler')}</span><span className="muted">{p.sunnetler.length}</span><Icon n="ileri" s={16} /></button>
          <button className="list-item" onClick={() => setSheet('al')}><span className="grow">{t('ayar.aliskanlik')}</span><span className="muted">{p.aliskanlik ? t('al.' + p.aliskanlik.ad) : '—'}</span><Icon n="ileri" s={16} /></button>
        </section>}

        <section className="card" style={{ padding: '4px 16px' }}>
          <div className="list-item col" style={{ alignItems: 'stretch', gap: 8 }}><span>{t('ayar.tema')}</span>
            <Seg value={d.ayarlar.tema} onChange={(v) => ay((a) => { a.tema = v })} options={[['oto', t('tema.oto')], ['acik', t('tema.acik')], ['koyu', t('tema.koyu')]]} /></div>
          <Toggle label={t('ayar.ses')} on={d.ayarlar.ses} onChange={(v) => ay((a) => { a.ses = v })} />
          <Toggle label={t('ayar.titresim')} on={d.ayarlar.titresim} onChange={(v) => ay((a) => { a.titresim = v })} />
          <Toggle label={t('ayar.hareket')} on={d.ayarlar.hareket} onChange={(v) => ay((a) => { a.hareket = v })} />
          <div className="list-item col" style={{ alignItems: 'stretch', gap: 8 }}><span>{t('ayar.raporGunu')}</span>
            <Seg value={d.ayarlar.cumaGunu} onChange={(v) => ay((a) => { a.cumaGunu = v })} options={[[5, t('gun.cuma')], [0, t('gun.pazar')], [1, t('gun.pazartesi')]]} /></div>
        </section>

        <section className="card" style={{ padding: '4px 16px' }}>
          <button className="list-item" onClick={() => setSheet('pin')}><Icon n="kilit" s={18} /><span className="grow">{pinli ? t('ayar.pinDegistir') : t('ayar.pinKoy')}</span><Icon n="ileri" s={16} /></button>
          {pinli && <button className="list-item" onClick={() => { setPin(null); toast(t('ayar.pinKalkti')) }}><span className="grow">{t('ayar.pinKaldir')}</span></button>}
          {pinli && <button className="list-item" onClick={() => { onClose(); lock() }}><Icon n="cikis" s={18} /><span className="grow">{t('ayar.simdiKilitle')}</span></button>}
          <button className="list-item" onClick={async () => { indir(`ayna-yedek-${dayKey()}.json`, await yedekAl()); toast(t('ayar.yedekAlindi')) }}><span className="grow">{t('ayar.yedekAl')}</span><span className="tiny faint">{pinli ? t('ayar.sifreli') : t('ayar.sifresiz')}</span></button>
          <button className="list-item" onClick={() => file.current?.click()}><span className="grow">{t('ayar.yedekYukle')}</span></button>
          <input ref={file} type="file" accept=".json,application/json" hidden onChange={async (e) => {
            const f = e.target.files?.[0]; if (!f) return
            const text = await f.text()
            const pin = text.startsWith('{"v":1,"salt"') ? prompt(t('ayar.yedekPin')) ?? undefined : undefined
            toast((await yedekYukle(text, pin)) ? t('ayar.yedekYuklendi') : t('ayar.yedekHata'))
            e.target.value = ''
          }} />
        </section>

        <section className="card" style={{ padding: '4px 16px' }}>
          <button className="list-item" onClick={() => setSheet('hakkinda')}><span className="grow">{t('ayar.hakkinda')}</span><Icon n="ileri" s={16} /></button>
          <a className="list-item" href="tel:115" style={{ color: 'inherit', textDecoration: 'none' }}><span className="grow">{t('ayar.yesilay')}</span><span className="gold">115</span></a>
          <button className="list-item" onClick={async () => { if (confirm(t('ayar.sifirlaOnay'))) { await sifirla(); onClose() } }}><span className="grow" style={{ color: 'var(--bad)' }}>{t('ayar.sifirla')}</span></button>
        </section>
        <p className="tiny faint center">Ayna · {t('ayar.surum')} 0.1 · {t('ayar.veriNot')}</p>
      </div>

      <Sheet open={sheet === 'ad'} onClose={() => setSheet(null)}>
        <div className="col" style={{ gap: 12 }}><h2>{t('ayar.ad')}</h2>
          <input className="input" value={ad} maxLength={24} onChange={(e) => setAd(e.target.value)} />
          <button className="btn gold" onClick={() => { up((x) => { x.profil!.ad = ad.trim() || p.ad }); setSheet(null) }}>{t('kaydet')}</button></div>
      </Sheet>
      <Sheet open={sheet === 'yuk'} onClose={() => setSheet(null)}>
        <div className="col" style={{ gap: 12 }}><h2>{t('ayar.yukler')}</h2><p className="small muted">{t('ob.yukD')}</p>
          <YukPicker value={yuk} onChange={setYuk} />
          <button className="btn gold" onClick={() => { up((x) => { x.profil!.yukler = yuk }); setSheet(null) }}>{t('kaydet')}</button></div>
      </Sheet>
      <Sheet open={sheet === 'sunnet'} onClose={() => setSheet(null)}>
        <div className="col" style={{ gap: 12 }}><h2>{t('ayar.sunnetler')}</h2>
          <SunnetPicker value={sun} onChange={setSun} />
          <button className="btn gold" onClick={() => { up((x) => { x.profil!.sunnetler = sun }); setSheet(null) }}>{t('kaydet')}</button></div>
      </Sheet>
      <Sheet open={sheet === 'al'} onClose={() => setSheet(null)}><AliskanlikDuzenle onDone={() => setSheet(null)} /></Sheet>
      <Sheet open={sheet === 'pin'} onClose={() => setSheet(null)}>
        <PinSetup onDone={async (pin) => { await setPin(pin); setSheet(null); toast(t('ayar.pinKondu')) }} />
      </Sheet>
      <Sheet open={sheet === 'hakkinda'} onClose={() => setSheet(null)}>
        <div className="col story" style={{ gap: 12 }}><h2>{t('hakkinda.baslik')}</h2>
          {t('hakkinda.metin').split('\n\n').map((x, i) => <p key={i} style={{ fontSize: 15.5 }}>{x}</p>)}</div>
      </Sheet>
    </motion.div>
  )
}

function AliskanlikDuzenle({ onDone }: { onDone: () => void }) {
  const { d, up } = useStore()
  const [al, setAl] = useState<string | null>(d.profil!.aliskanlik?.ad ?? null)
  const [n, setN] = useState(d.profil!.aliskanlik?.baslangic ?? 10)
  return (
    <div className="col" style={{ gap: 14 }}>
      <h2>{t('ayar.aliskanlik')}</h2>
      <div className="row wrap" style={{ gap: 8 }}>
        {ALISKANLIKLAR.map(([a]) => <button key={a} className="chip" aria-pressed={al === a} onClick={() => setAl(al === a ? null : a)}>{t('al.' + a)}</button>)}
      </div>
      {al && <><span className="small muted center">{t('ob.alSoru', { b: t('birim.' + (ALISKANLIKLAR.find(([a]) => a === al)?.[1] ?? 'adet')) })}</span><Stepper value={n} onChange={setN} min={1} /></>}
      <button className="btn gold" onClick={() => { up((x) => { x.profil!.aliskanlik = al ? { ad: al, baslangic: n, birim: ALISKANLIKLAR.find(([a]) => a === al)![1] } : undefined }); onDone() }}>{t('kaydet')}</button>
    </div>
  )
}
