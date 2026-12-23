/* =============================================================
   SİTENİN TÜM İÇERİĞİ BU DOSYADA
   -------------------------------------------------------------
   Bir şeyi güncellemek istediğinde sadece burayı düzenle.
   HTML'e dokunmana gerek yok.

   Her metin { tr: "...", en: "..." } şeklinde iki dilli.
   Yeni bir hizmet/proje eklemek için listeye aynı formatta
   bir nesne daha ekle, kaydet, sayfayı yenile.

   Not: Deneyim, eğitim, sertifika ve yetenek listeleri bilerek
   kaldırıldı (site artık özgeçmiş değil, hizmet sitesi). Eski
   halleri git geçmişinde duruyor: `git log -- js/data.js`.
   ============================================================= */

const DATA = {
  /* --- Kimlik ve iletişim ------------------------------------ */
  profile: {
    name: "Harun Reşit Karaca",
  },

  contact: {
    email: "harunrstkaraca@gmail.com",
    github: "https://github.com/harunresit44",
    linkedin: "https://www.linkedin.com/in/harunrstkaraca/",

    /* WhatsApp — numara sayfa kaynağında düz metin olarak DURMUYOR.
       Parçalara bölünmüş halde duruyor, bağlantı ancak tarayıcıda
       JavaScript çalışınca birleşiyor. Numara toplayan botların
       büyük çoğunluğu sayfayı JS çalıştırmadan tarar, bu onları eler.
       Dürüst olalım: JS çalıştıran birine karşı gizlenemez —
       bu bir engel, kesin koruma değil.
       İstemezsen whatsapp: null yap, bağlantı hiç görünmez. */
    whatsapp: {
      countryCode: "90",
      parts: ["553", "722", "99", "20"],
    },
  },

  /* --- Hakkımda ---------------------------------------------
     İlk paragraf büyük punto ile çıkar, o yüzden tek cümle tut. */
  about: {
    tr: [
      "Hızlı, güvenilir ve bakımı kolay yazılımlar geliştiriyorum.",
      "Bilgisayar mühendisiyim; Konya Gıda ve Tarım Üniversitesi'nden mezun oldum. AXA Sigorta'da yazılım geliştirici olarak çalıştım. Doğa Koleji'nde robotik kodlama ve satranç dersleri verdim. Şu anda yapay zekâ alanında yüksek lisans yapıyor, web projelerim ve Deneyap'taki projelerim üzerinde çalışıyorum.",
      "Yazılımın yanında elektronikle de uğraşıyorum. Bu sayede ekrandaki bir düğmeyi gerçek bir cihaza bağlayabiliyorum.",
    ],
    en: [
      "I build software that is fast, reliable and easy to maintain.",
      "I'm a computer engineer and a graduate of Konya Food and Agriculture University. I worked as a software developer at AXA Insurance. I also taught robotics coding and chess at Doğa College. Today I'm doing a master's degree in artificial intelligence and working on my web projects and my projects at Deneyap.",
      "I work with electronics as well as software, so I can connect a button on a screen to a real device.",
    ],
  },

  /* --- Hizmetler -------------------------------------------
     "Malatya'da web sitesi yaptırmak isteyen biri" gibi aramalarda
     bulunabilmen için gerçek metin burada duruyor. Teklif etmek
     istemediğin bir hizmeti listeden çıkar. */
  services: [
    {
      title: {
        tr: "Web Sitesi Tasarımı ve Geliştirme",
        en: "Website Design & Development",
      },
      description: {
        tr: "İşletmeler, esnaf ve bireyler için hızlı açılan, her ekrana uyum sağlayan ve Google'da bulunmaya hazır web siteleri. Tanıtım sitesi, kurumsal site, kişisel portfolyo ve ürün katalogları.",
        en: "Fast, mobile-friendly and search-ready websites for businesses and individuals: landing pages, corporate sites, personal portfolios and product catalogues.",
      },
      page: "/hizmetler/web-sitesi/",
      more: { tr: "Süreci ve örnek siteleri gör", en: "See the process and sample sites" },
      obj: "web", // dönen nesne: "web" (laptop), "mob" (telefon), "ard" (Arduino), "esp" (ESP32); js/sahne.js
    },
    {
      title: {
        tr: "Mobil Uygulama Geliştirme",
        en: "Mobile App Development",
      },
      description: {
        tr: "iPhone ve Android için uygulamalar. Sipariş, randevu, üyelik, bildirim. Var olan web siteni uygulamaya da dönüştürürüm.",
        en: "Apps for iPhone and Android: orders, bookings, memberships and notifications. I can also turn your existing website into an app.",
      },
      page: "/hizmetler/mobil-uygulama/",
      more: { tr: "Örnek uygulamayı dene", en: "Try the sample app" },
      obj: "mob",
    },
    {
      title: {
        tr: "Arduino ve Akıllı Cihazlar",
        en: "Arduino & Smart Devices",
      },
      description: {
        tr: "Ölçen ve işi kendi yapan cihazlar: toprak kuruyunca sulayan bahçe, ısınınca açılan fan, telefonuna haber veren depo. Öğrenciler için robotik kodlama dersleri de veriyorum.",
        en: "Devices that measure and act on their own: a garden that waters itself, a fan that starts in the heat, a storeroom that alerts your phone. I also teach robotics coding to students.",
      },
      page: "/hizmetler/arduino/",
      more: { tr: "Akıllı serayı dene", en: "Try the smart greenhouse" },
      obj: "ard",
    },
  ],

  /* --- Çalışmalar --------------------------------------------
     Gerçek bir müşteri işi eklediğinde (izin aldıktan sonra)
     listenin başına koy; `demo` alanına canlı adresi yazarsan
     "Canlı demo" bağlantısı da çıkar. */
  projects: [
    {
      /* Vitrinli referans: `scenes` olan iş, tarayıcı + telefon ekranıyla
         gösterilir. Her sahnenin görseli assets/img/vaka/<klasör>-<id>-d.webp
         (bilgisayar) ve -m.webp (telefon). */
      name: {
        tr: "Prof. Dr. Şemsettin Karaca, Dermatoloji",
        en: "Prof. Dr. Şemsettin Karaca, Dermatology",
      },
      description: {
        tr: "İzmir'deki dermatoloji muayenehanesi için geliştirdiğim site.",
        en: "The website I built for a dermatology practice in İzmir.",
      },
      tags: [{ tr: "Türkçe ve İngilizce", en: "Turkish and English" }],
      demo: "https://drshems.com",
      domain: "drshems.com",
      folder: "drshems",
      shots: 2, // görüntüleri yenileyince bir artır (tarayıcı eskisini saklamasın)
      scenes: [
        {
          id: "ana",
          label: { tr: "Ana sayfa", en: "Home" },
        },
        {
          id: "hizmet",
          label: { tr: "Hizmetler", en: "Services" },
        },
        {
          id: "randevu",
          label: { tr: "Randevu", en: "Booking" },
        },
        {
          id: "koyu",
          label: { tr: "Koyu tema", en: "Dark theme" },
        },
        {
          id: "en",
          label: { tr: "İngilizce", en: "English" },
        },
      ],
    },
    {
      name: {
        tr: "Yapay Zekâ ile Çalışan Robot Kolu",
        en: "A Robot Arm Trained with AI",
      },
      description: {
        tr: "Yüksek lisans çalışmamda, bir robot koluna işini daha az enerji harcayarak yapmayı yapay zekâyla öğrettim.",
        en: "For my master's research I used AI to teach a robot arm to do its job with less energy.",
      },
      image: "robot-kol",
      repo: "https://github.com/harunresit44/robotic_arm_final",
    },
  ],
};
