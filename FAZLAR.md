# Faz Promptları

Her fazda **yeni bir sohbet** açın ve ilgili promptu aynen yapıştırın. `Burak168ny/ayna` yerine GitHub repo adresini yazın (ör. `kullaniciadi/ayna`).
Yeni sohbet önceki sohbetleri görmez; her şeyi repodaki `PLAN.md` dosyasından öğrenir. Bu yüzden her faz sonunda PLAN.md güncellenir.

---

## Ortak giriş (her promptun başında var)

```
Burak168ny/ayna reposunu klonla. Önce PLAN.md ve CLAUDE.md'yi baştan sona oku; anayasaya (Bölüm 2) kesinlikle uy.
Sadece aşağıdaki fazı yap, sonraki fazlara geçme. Bitince: testleri çalıştır, PLAN.md "İlerleme Günlüğü"ne
ne yaptığını ve açık kalanları 3-6 satırla yaz, main dalına commit + push et. Bana Türkçe kısa özet ver.
```

---

## FAZ 1 — İskelet ve tasarım sistemi

```
[Ortak giriş]
FAZ 1: PLAN.md Bölüm 8 ve 10'a göre projeyi kur.
- React+TS+Vite, Zustand, Dexie, Framer Motion, zod, vitest, vite-plugin-pwa; build:single (vite-plugin-singlefile) betiği.
- Tema: gece mavisi/krem/altın, açık-koyu, yerel fontlar. docs/tasarim.md'ye renk/yazı/aralık tokenlarını yaz.
- 4 sekme kabuğu (Ayna, Nefis, Yol, Defter) + ayarlar ikonu; mobil öncelikli, 360px'te kusursuz.
- Bileşenler: Card (tek ekran tek kart, kaydırma), CubeStrip (parmakla sürükleyerek doldurma, 0-N küp,
  her küpte WebAudio "blop" — tonu yükselen; 'iyi' ve 'yük' için iki ayrı ses paleti; navigator.vibrate),
  StatBar (asimptotik, renkli, animasyonlu), Mirror (buğu seviyesi prop'u), Seal (mühür animasyonu).
- i18n t() + locales/tr.json; tüm UI metni oradan.
- content/ için zod şemaları (yük, sünnet, haslet, görev, hikâye, söz, tefekkür, metin) — her kayıtta
  id, kaynak, onay:"taslak"; ve npm run check:content. Her türden 3 örnek kayıt.
- Bileşenleri denemek için /#lab sayfası.
- Sonunda build:single çıktısını Artifact olarak yayınla ve linki ver.
```

## FAZ 2 — İçerik I: hasletler, yükler, sünnetler

```
[Ortak giriş]
FAZ 2: content/tr/ altında hasletler.json (20, PLAN 5.1), yukler.json (~200), sunnetler.json (~150) yaz.
- Ehl-i sünnet çizgisi. Yükler uzuvlara göre (göz, dil, kulak, el, ayak, mide, iffet, kalp, kul hakkı, ibadet edebi,
  alışkanlık) ve ağırlığa göre (buyuk / israrla_buyuyen / kucuk) sınıflanır; etiketler yumuşak ve kırıcı olmayan dille.
  PLAN 7'deki imanı zedeleyen kalp/kul hakkı listesinin tamamı mutlaka girsin. Ağır bağımlılık maddelerinde yonlendirme:"yesilay115".
- Her maddede: soru metni (akşam kartı için), giriş tipi (küp 0-5 / oransal 10 küp / evet-hayır), etki haritası
  (haslet id → ağırlık), 1 cümle "neden", varsa kaynak (ayet sure:ayet, hadis kitap/bab). Emin olmadığın rivayeti
  hadis diye yazma. Evrensel mod için evrensel_metin alanı (dinî terimsiz).
- Sünnetlerde oransal olanlar (su içmek, yemek, uyku adabı vb.) işaretlensin.
- docs/kaynaklar.md'ye kullanılan ana kaynakları listele. check:content temiz geçsin.
Kaliteye önem ver; parça parça yaz, tekrarı engelle (id'ler benzersiz).
```

## FAZ 3 — Nefis motoru ve karakter sayfası

```
[Ortak giriş]
FAZ 3: PLAN 5.2–5.4'ü uygula ve docs/motor.md'ye formülleri yaz.
- src/engine: asimptotik gösterim, etki haritası uygulama, azalan getiri, günah düşüşü, 72 saatte dönüşle kısmi geri dönüş,
  Tevbe çubuğu, 30 günlük düşüşte "dönüşüm" (kırmızı iz → altın), buğu (hareketsizlikte değer düşmez, sadece sis),
  ihlas imtihanı (olgunluktan sonra bazı iyilikler etkisiz + sık bakma tespiti → kart), puansız gün, kibir sigortası tetikleyicisi.
- Deterministik ve saf fonksiyonlar; zengin vitest testleri (60 günlük simülasyon senaryoları dahil).
- Nefis sekmesi: gruplanmış StatBar'lar, İhlas "?", haslete dokununca kısa tanım + son 30 gün mini grafik (SVG).
- Geliştirici için /#lab'a "sahte 90 gün üret" düğmesi.
```

## FAZ 4 — Günlük akış (MVP)

```
[Ortak giriş]
FAZ 4: PLAN Bölüm 4'ü eksiksiz uygula: ilk giriş (≤2 dk, atlanabilir; yük/sünnet/alışkanlık seçimi kataloğtan,
uzuv gruplu, arama ile), sabah akışı, akşam İnsaf Eleği akışı (yüklerden rastgele 2-3, sünnetlerden 1-2 oransal,
görev, yük ağırlığı, şükür, isteğe bağlı tefekkür), Dönüş akışı, mühür ve "Bugünlük bu kadar" kapanışı, "Dün nasıldı?" kartı.
- Ana ekran: Mirror + saatine göre Sabah/Akşam düğmesi + sabit Dönüş düğmesi.
- Sabah ≤30 sn, akşam ≤60 sn hedefini Playwright ile tıklama sayısı ölçerek doğrula.
- Tüm girdiler motoru besler; Nefis sekmesi canlı değişir.
- Uçtan uca dene, ekran görüntülerine bak, kusurları düzelt. build:single → Artifact olarak yayınla (ilk test sürümü).
```

## FAZ 5 — İçerik II: görevler, menkıbeler, sözler, tefekkür

```
[Ortak giriş]
FAZ 5: content/tr/ altında gorevler.json (~300, PLAN 6'daki 7 basamak; süre, zorluk, etki haritası, hangi yük/haslete hitap ettiği),
hikayeler.json (~120 menkıbe/hikâye: Mesnevî, Fîhi Mâfîh, Yunus, Yesevî, Bayezid, Cüneyd, Hz. Ömer, Bayezid'in reçetesi dahil;
80-150 kelime, kendi cümlelerinle anlat, sonuna tek ders cümlesi, kaynak eseri yaz), sozler.json (~250; tür ayet/hadis/soz;
hadislerde kitap-bab; emin değilsen soz), tefekkur.json (~150 soru). Görev öneri algoritmasını (seçilen yükler + zayıf çubuklar
+ basamak) src/engine'e ekle ve testle. Sabah "günün sözü" ve kartlardaki menkıbe bağlantılarını gerçek içerikle bağla.
```

## FAZ 6 — Reçete, Defter, Raporlar

```
[Ortak giriş]
FAZ 6: Yol sekmesine Reçete sayfası (PLAN 3; 7 adım, her biri açıklama + uygulamadaki karşılığa yönlendirme; tevhid'i derin anlat),
Defter sekmesi (münâcât, tefekkür geçmişi, dönüşler zaman çizelgesi), istiğfar/zikir dokunmalı sayaç,
Cuma Aynası ve aylık rapor (PLAN 5.3; yük ağırlığıyla tartılmış değerlendirme, SVG grafikler), metinler.json (~300 koşullu şablon).
Rapor metin seçimini test et: zor ay → kanaat/ümit, iyi ay → tevazu, asla "günahın sevgi" anlamı yok.
```

## FAZ 7 — Gizlilik, PWA, cila

```
[Ortak giriş]
FAZ 7: PLAN 9'u uygula (PIN + PBKDF2 + AES-GCM, otomatik kilit, hızlı çıkış, şifreli yedek dışa/içe aktar, PIN uyarısı),
PWA çevrimdışı ve kurulabilirlik, opsiyonel bildirim (kullanıcı saat seçer, günde en fazla 2), erişilebilirlik
(ses/titreşim/hareket kapatma), performans (ilk yük < 1.5 sn orta telefonda), mikro animasyon ve ses cilası.
Tüm akışları Playwright ile ekran görüntüsü alarak gözden geçir, polish listesi çıkar ve uygula. build:single → Artifact.
```

## FAZ 8 — Evrensel mod + İngilizce

```
[Ortak giriş]
FAZ 8: Evrensel modu tamamla (tüm içerikte evrensel_metin, haslet adları, dinî kartların modda gizlenmesi/yumuşatılması),
locales/en.json ve content/en/ çevirisi (anlamı koru, misyonerlik dili yok). Dil seçimi ayarlara.
```

## FAZ 9 — Çocuk modu (sonra planlanacak)
## FAZ 10 — Play Store (sonra)
## FAZ 11 — Mesnevî tarzı oyun (ayrı proje)

---

### Ara düzeltme promptu (istediğin zaman)

```
Burak168ny/ayna reposunu klonla, PLAN.md ve CLAUDE.md'yi oku. Şu değişiklikleri yap: <maddeler>.
Plan kararını değiştiriyorsa önce PLAN.md'yi güncelle. Test et, günlüğe yaz, commit + push, gerekirse Artifact'ı güncelle.
```
