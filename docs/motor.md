# Nefis motoru (`src/engine/stats.ts`)

Saf ve deterministik: aynı geçmiş + aynı içerik → aynı sonuç. Her açılışta bütün geçmiş baştan oynatılır.

- **İç değer `v`, gösterim `100·(1−e^(−v/40))`.** Çubuk asla 100 olmaz; son makam yoktur. Başlangıç `V0 = 8` (herkeste bir hayır vardır).
- **Kazanç azalan getirili:** `w·oran / (1 + v/40)`. Yükseldikçe aynı iyilik daha az oynatır.
- **Kayıp ağırlıklı:** büyük ×2.2, ısrarla büyüyen ×1.5, küçük ×1; `L = 1.2`.
- **Dönüş (tövbe):** 72 saat içindeki kayıpların yarısı geri gelir, `tevbe` artar. Düşüş değil dönüş sayılır; seri sıfırlanmaz.
- **İhlas imtihanı:** 21. günden sonra iyiliklerin ~%12'si çubuğu oynatmaz (deterministik hash). Sayısı `gizliIyilik`, gizli `ihlas` çubuğu biraz artar. Nefis ekranı bunu "çubuk için mi yaptın?" dersine çevirir.
- **Puansız gün:** 14. günden sonra ~9 günde bir sayı gösterilmez.
- **Buğu:** kayıt yoksa değer düşmez; ayna buğulanır (1–3 gün 0.25, ≤7 gün 0.5, sonra 0.8).
- **Dönüşüm (Furkân 70):** bir yükün son 30 gün ortalaması önceki 30 günün yarısına indiyse "dönüşüm" rozeti.
- **Kibir sigortası:** son 7 günde görünür çubuklar toplam 22 puandan fazla arttıysa tevazu uyarısı ve tevazu görevleri.

Rapor (`report.ts`) kanaat ilkesiyle yazılır: performans yükün ağırlığıyla tartılır (`agirlikli`), "geçen aydan kötü" denmez; türler `az_veri | zor | iyi | denge | dusus` sadece metin tonunu seçer.
