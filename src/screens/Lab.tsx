// Geliştirici sayfası (#lab): sahte geçmiş üret, bileşenleri dene.
import { useState } from 'react'
import { useC, useStore } from '../lib/store'
import { CubeStrip, Mirror, Seal, StatBar } from '../components/ui'
import { addDays, dayKey, hash } from '../engine/util'
import type { Durum } from '../types'
import { metin } from '../lib/helpers'

export function sahteGecmis(d: Durum, gunSayisi: number, seed = 'lab') {
  const bugun = dayKey()
  const r = (s: string, n: number) => hash(seed + s) % n
  d.profil ??= { ad: 'Deneme', mod: 'inanc', yukler: [], sunnetler: [], olusturma: bugun, dil: 'tr' }
  d.profil.olusturma = addDays(bugun, -gunSayisi)
  for (let i = gunSayisi; i >= 1; i--) {
    const k = addDays(bugun, -i)
    if (r(k + 'bos', 10) < 2) continue
    const ilerleme = 1 - i / gunSayisi // zamanla iyileşen bir kişi
    const g = (d.gunler[k] = {} as Durum['gunler'][string])
    g.sabah = { niyet: '', ts: Date.now() }
    g.aksam = {
      yuk: Object.fromEntries(d.profil.yukler.map((y) => [y, Math.max(0, Math.round(4 - ilerleme * 4 + (r(k + y, 3) - 1)))])),
      sunnet: Object.fromEntries(d.profil.sunnetler.map((s) => [s, Math.min(10, Math.round(3 + ilerleme * 6 + r(k + s, 3)))])),
      zorluk: 1 + r(k + 'z', 5), gorev: (['tam', 'kismen', 'yok'] as const)[r(k + 'g', 3)], ts: new Date(k + 'T21:00').getTime(),
      aliskanlik: d.profil.aliskanlik ? Math.max(0, Math.round(d.profil.aliskanlik.baslangic * (1 - ilerleme * 0.6))) : undefined,
    }
    if (r(k + 'd', 4) === 0) g.donusler = [{ ts: new Date(k + 'T22:00').getTime() }]
    g.istigfar = r(k + 'i', 40)
  }
}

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
