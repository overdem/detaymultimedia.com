# detaymultimedia.com

Detay Multimedia içerik ajansının tek sayfalık, statik sitesi. Astro ile derlenir, Vercel'de yayınlanır (`main` dalına giden her commit canlıya çıkar).

- `src/pages/index.astro`: sayfanın metni ve stili
- `src/scripts/anasayfa.js`: three.js ile 3D sahne (mercek, teker, hedef, 1997 bilgisayarı, göz, telefon) ve hizmet metinleri
- `src/pages/tr/index.astro`: aynı sayfa. Eski site `/` adresini `/tr`ye 301 ile yönlendirdiği için `/tr` asla `/` adresine yönlendirilmemeli, yoksa döngü oluşur.
- `vercel.json`: eski adreslerin yönlendirmeleri

Eski site (otomasyon sayfaları, blog, müşteri ve yönetim paneli) `eski-site-2026-12-25` dalında duruyor.
