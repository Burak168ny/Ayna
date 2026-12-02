# İçerik biçimi

Kaynaklar `content/<dil>/` altında, insan tarafından düzenlenir; `npm run content` bunları `content/build/<dil>.json`'a derler. `//` yorum, `# anahtar: değer` sonraki satırlara bağlam verir, alanlar `|` ile ayrılır. Etki `haslet:ağırlık,haslet:ağırlık` biçimindedir.

| Dosya | Alanlar |
|---|---|
| hasletler.txt | id \| ad \| evrensel ad \| grup \| renk \| tanım \| karşıtı \| evrensel tanım |
| yukler.txt (`# uzuv:`) | id \| B/I/K \| etiket \| soru \| etki \| neden \| kaynak \| evrensel soru \| bayraklar |
| sunnetler.txt (`# kategori:`) | id \| oran/evet/kup \| etiket \| soru \| etki \| kaynak \| evrensel soru (`-` = evrenselde gizle) |
| gorevler.txt (`# basamak:`) | id \| gün \| başlık \| açıklama \| etki \| hitap (yük/haslet id) \| H (yalnız inanç) / E |
| sozler.txt | id \| A/H/S \| metin \| kaynak \| etiketler \| E |
| tefekkur.txt | id \| soru \| etiketler \| H |
| metinler.txt (`# kosul:`) | id \| metin \| kaynak \| E |
| hikayeler.md | `## id \| Başlık \| Kaynak \| etiketler \| E`, paragraflar, `> ders` |

Kurallar: her kayıt `onay: "taslak"` olarak derlenir; hadis yazılan her şeyin kaynağı vardır, emin olunmayan nispetler "nispet edilir" diye yazılır. `npm test` şemayı, benzersiz id'leri ve geçerli etki anahtarlarını denetler. İngilizce kayıtlar aynı id ile `content/en/` altına yazılır; çevrilmeyen kayıt İngilizce arayüzde gösterilmez.
