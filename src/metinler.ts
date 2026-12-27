// Sitenin bütün metinleri. Türkçe ve İngilizce aynı anahtarları kullanır.
export const metinler = {
  tr: {
    yol: '/',
    baslik: 'Detay Multimedia | İçerik ajansı: YouTube, sosyal medya, web yayını',
    aciklama: 'Detay Multimedia, markalar için YouTube kanalları, sosyal medya hesapları ve web yayınları kurup yürüten içerik ajansı. Projeler: Motoron, Tabanca ve Tüfek.',
    menu: { hakkimizda: 'Hakkımızda', projeler: 'Projeler', hizmetler: 'Hizmetler', iletisim: 'İletişim' },
    digerDil: { kisa: 'EN', ad: 'English', yol: '/en' },
    bolumler: ['Başlangıç', 'Hakkımızda', 'Motoron', 'Tabanca ve Tüfek', '1997’den beri', 'Hizmetler', 'İletişim'],
    bolumlerAd: 'Bölümler',
    devam: 'Devam etmek için kaydırın',
    acilis: {
      h: 'Biraz daha<br>yaklaşın.',
      p: 'Detay Multimedia bir içerik ajansı. Markalar için YouTube kanalları, sosyal medya hesapları ve web yayınları kurup yürütüyoruz.',
      dugme: 'Projelere yaklaş', mobil: 'Aşağı kaydırın', web: 'Yaklaşmak için kaydırın',
    },
    hakkimizda: {
      h: 'Kendi<br>yayınını yapan<br>ajans.',
      p: [
        'Detay Multimedia 1997’de kuruldu, İstanbul’da çalışıyor. 2003’ten beri kendi yayınlarımızı da çıkarıyoruz.',
        'Okurun neyi açtığını, neyi yarıda bıraktığını kendi sayfalarımızda görüyoruz. Markalara da bu deneyimle içerik üretiyoruz.',
      ],
    },
    projeler: { ad: 'Projeler', sonraki: 'Sonraki proje', onceki: 'Önceki proje' },
    motoron: {
      p: 'Motosiklet dergisi. Yeni modelden MotoGP’ye, ikinci el pazarından yurt dışı rotalarına kadar iki tekerin gündemi.',
      liste: [['Yayında', '2003’ten beri'], ['İçerik', 'Haber, test sürüşü, karşılaştırma, fiyat listeleri, gezi rehberi, dergi arşivi'], ['Kanallar', 'Web, YouTube, Instagram, Facebook, X']],
      dugme: 'motoron.com.tr’ye git',
    },
    tabanca: {
      p: 'Atıcılık, av ve silah sektörünün yayını. Teknik konuyu mevzuatıyla, fiyatıyla ve testiyle birlikte anlatıyor.',
      liste: [['İçerik', 'Test, karşılaştırma, video inceleme, av takvimi, poligon rehberi, fuar haberleri'], ['Kanallar', 'Web, YouTube, Instagram, Facebook, X']],
      dugme: 'tabancavetufek.com’a git',
    },
    gecmis: {
      h: 'Teknoloji<br>değişiyor, biz<br>gelişiyoruz.',
      liste: [['1997', 'İnternet Türkiye’de yeniyken kurumsal web siteleri yaptık.'], ['İlk yıllar', 'Shell, Procter & Gamble, Bayer, Anadolu Grubu, Efes ve Yeni İlaç’la çalıştık.'], ['2003', 'Motoron yayına girdi, ajanslıktan yayıncılığa geçtik.'], ['Bugün', 'YouTube, sosyal medya ve web için üretiyoruz.']],
    },
    hizmetler: {
      h: 'Hepsi bir çift<br>göz için.',
      liste: [
        ['YouTube ve video', 'Kanal kurgusu, çekim, montaj, kapak görseli ve yayın takvimi.'],
        ['Sosyal medya', 'Hesap yönetimi, kısa video, tasarım ve takipçiyle yazışma.'],
        ['Web içeriği ve SEO', 'Haber, rehber, test ve karşılaştırma yazıları; aramada bulunacak biçimde.'],
        ['Marka yayıncılığı', 'Markanıza ait bir dergi, kanal ya da site kurar, yayınını biz yürütürüz.'],
      ],
    },
    iletisim: { h: 'Sizin detayınız<br>ne?', p: 'Ne anlatmak istediğinizi bize yazın. Birlikte bakalım.', kopyala: 'Adresi kopyala' },
    // 3D nesnelerin üstündeki yazılar ve düğme yanıtları
    sahne: { yerel: 'tr-TR', kopyalandi: 'Adres kopyalandı', kopyalanamadi: 'Adresi yukarıdan seçin', manset: 'Kendi yayınını yapan ajans', disket: ['Web sitesi', 'Yedek'] },
  },
  en: {
    yol: '/en',
    baslik: 'Detay Multimedia | Content agency: YouTube, social media, web publishing',
    aciklama: 'Detay Multimedia is an Istanbul content agency that builds and runs YouTube channels, social media accounts and web publications for brands. Projects: Motoron, Tabanca ve Tüfek.',
    menu: { hakkimizda: 'About', projeler: 'Projects', hizmetler: 'Services', iletisim: 'Contact' },
    digerDil: { kisa: 'TR', ad: 'Türkçe', yol: '/' },
    bolumler: ['Start', 'About', 'Motoron', 'Tabanca ve Tüfek', 'Since 1997', 'Services', 'Contact'],
    bolumlerAd: 'Sections',
    devam: 'Scroll to continue',
    acilis: {
      h: 'Come a bit<br>closer.',
      p: 'Detay Multimedia is a content agency. We build and run YouTube channels, social media accounts and web publications for brands.',
      dugme: 'See the projects', mobil: 'Scroll down', web: 'Scroll to zoom in',
    },
    hakkimizda: {
      h: 'The agency<br>that publishes<br>its own.',
      p: [
        'Detay Multimedia was founded in 1997 and works from Istanbul. Since 2003 we have also run publications of our own.',
        'On our own pages we see what readers open and where they stop reading. We bring that experience to the content we make for brands.',
      ],
    },
    projeler: { ad: 'Projects', sonraki: 'Next project', onceki: 'Previous project' },
    motoron: {
      p: 'A Turkish motorcycle magazine covering life on two wheels, from new models and MotoGP to the used market and routes abroad.',
      liste: [['Publishing', 'Since 2003'], ['Content', 'News, test rides, comparisons, price lists, travel guides, magazine archive'], ['Channels', 'Web, YouTube, Instagram, Facebook, X']],
      dugme: 'Visit motoron.com.tr',
    },
    tabanca: {
      p: 'A Turkish title on shooting sports, hunting and the firearms industry. It covers the technical side, regulations and prices.',
      liste: [['Content', 'Tests, comparisons, video reviews, hunting calendar, range guide, trade fair news'], ['Channels', 'Web, YouTube, Instagram, Facebook, X']],
      dugme: 'Visit tabancavetufek.com',
    },
    gecmis: {
      h: 'Technology<br>changes. We<br>grow with it.',
      liste: [['1997', 'We built corporate websites when the internet was new in Turkey.'], ['Early years', 'We worked with Shell, Procter & Gamble, Bayer, Anadolu Group, Efes and Yeni İlaç.'], ['2003', 'Motoron launched, and we moved from agency work into publishing.'], ['Today', 'We produce for YouTube, social media and the web.']],
    },
    hizmetler: {
      h: 'All for one<br>pair of eyes.',
      liste: [
        ['YouTube and video', 'Channel concept, filming, editing, thumbnails and a publishing calendar.'],
        ['Social media', 'Account management, short video, design and replies to followers.'],
        ['Web content and SEO', 'News, guides, tests and comparisons, written to be found in search.'],
        ['Brand publishing', 'We set up a magazine, channel or site that belongs to your brand, and run it for you.'],
      ],
    },
    iletisim: { h: 'What’s your<br>detail?', p: 'Write and tell us what you want to say. We’ll take a look together.', kopyala: 'Copy address' },
    sahne: { yerel: 'en-GB', kopyalandi: 'Address copied', kopyalanamadi: 'Select the address above', manset: 'The agency that publishes its own', disket: ['Website', 'Backup'] },
  },
};
export type Dil = keyof typeof metinler;
