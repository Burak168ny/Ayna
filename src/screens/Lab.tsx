// Geliştirici sayfası (#lab): sahte geçmiş üret, bileşenleri dene.
import { useState } from 'react'
import { useC, useStore } from '../lib/store'
import { CubeStrip, Mirror, Seal, StatBar } from '../components/ui'
import { dayKey } from '../engine/util'
import { sahteGecmis } from '../engine/sim'
import { metin } from '../lib/helpers'

export default function Lab() {
  const { up, sifirla } = useStore()
  const c = useC()
  const [v, setV] = useState(3)
  return (
    <div className="page">
      <h1>Lab</h1>
      <div className="row wrap">
        {[30, 90].map((n) => <button key={n} className="btn sm" onClick={() => up((d) => {
          d.profil ??= { ad: 'Deneme', mod: 'inanc', yukler: c.yukler.slice(0, 4).map((y) => y.id), sunnetler: c.sunnetler.slice(0, 3).map((s) => s.id), olusturma: dayKey(), dil: 'tr', aliskanlik: { ad: 'sigara', baslangic: 15, birim: 'adet' } }
          sahteGecmis(d, n)
        })}>Sahte {n} gün</button>)}
        <button className="btn sm soft" onClick={() => sifirla()}>Sıfırla</button>
        <a className="btn sm ghost" href="#">Uygulamaya dön</a>
      </div>
      <CubeStrip count={10} value={v} onChange={setV} labels={['Hiçbiri', 'Hepsi']} />
      <CubeStrip count={5} value={Math.min(v, 5)} onChange={setV} kind="yuk" />
      <StatBar name="Cömertlik" value={v * 9} color="#7cc47f" />
      <StatBar name="İhlas" value={0} color="#fff" hidden />
      <Mirror fog={v / 12} />
      <Seal text="Mühür" />
      <p>{metin(c, 'kapanis', 'x', false)?.metin}</p>
    </div>
  )
}
