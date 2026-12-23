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
      "Bilgisayar mühendisiyim; Konya Gıda ve Tarım Üniversitesi'nden mezun oldum. AXA Sigorta'da fullstack geliştirici olarak C#, ASP.NET ve JavaScript ile çalıştım. Doğa Koleji'nde robotik kodlama ve satranç dersleri verdim. Şu anda yapay zekâ alanında yüksek lisans yapıyor, web projelerim ve Deneyap'taki projelerim üzerinde çalışıyorum.",
      "Arduino ve devre kurulumundaki pratiğim, yazılımı donanımla birleştirmeme olanak veriyor.",
    ],
    en: [
      "I build software that is fast, reliable and easy to maintain.",
      "I'm a computer engineer and a graduate of Konya Food and Agriculture University. At AXA Insurance I worked as a fullstack developer with C#, ASP.NET and JavaScript. I also taught robotics coding and chess at Doğa College. Today I'm doing a master's degree in artificial intelligence and working on my web projects and my projects at Deneyap.",
      "My hands-on practice with Arduino and circuit building lets me connect software to hardware.",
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
        tr: "İşletmeler, esnaf ve bireyler için hızlı açılan, her ekrana uyum sağlayan ve arama motorlarına hazır web siteleri. Tanıtım sitesi, kurumsal site, kişisel portfolyo ve ürün katalogları.",
        en: "Fast, mobile-friendly and search-ready websites for businesses and individuals: landing pages, corporate sites, personal portfolios and product catalogues.",
      },
      tags: ["HTML", "CSS", "JavaScript", "ASP.NET MVC", "SEO"],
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
        tr: "iOS ve Android tarafında uygulama geliştirme. API bağlantısı, veri tabanı entegrasyonu ve mevcut bir web sitesinin mobil uygulamaya taşınması.",
        en: "App development for iOS and Android, including API integration, database work and turning an existing website into a mobile app.",
      },
      tags: ["Swift", "Kotlin", "Flutter", "REST API"],
      page: "/hizmetler/mobil-uygulama/",
      more: { tr: "Örnek uygulamayı dene", en: "Try the sample app" },
      obj: "mob",
    },
    {
      title: {
        tr: "Arduino ve Gömülü Sistemler",
        en: "Arduino & Embedded Systems",
      },
      description: {
        tr: "Sensör tabanlı ölçüm ve kontrol sistemleri, devre kurulumu ve prototipleme. Ayrıca öğrenciler için Scratch ve Arduino ile robotik kodlama eğitimi.",
        en: "Sensor-based measurement and control systems, circuit building and prototyping. Also robotics coding lessons for students with Scratch and Arduino.",
      },
      tags: ["Arduino", "C++", { tr: "Sensörler", en: "Sensors" }, "Scratch"],
      page: "/hizmetler/arduino/",
      more: { tr: "Sensör simülasyonunu dene", en: "Try the sensor simulation" },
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
      tags: ["Next.js", { tr: "Türkçe ve İngilizce", en: "Turkish and English" }, "SEO"],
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
        tr: "Pekiştirmeli Öğrenme ile Robot Kolu Kontrolü",
        en: "Robot Arm Control with Reinforcement Learning",
      },
      description: {
        tr: "Yüksek lisans çalışmam kapsamında, robot kolunun enerji tasarruflu kontrolü için kendi ortamımı tasarlayıp PPO algoritmasıyla iki aşamalı eğittim ve her aşamanın sonunda modelleri karşılaştırdım.",
        en: "Part of my master's research: I designed a custom environment for energy-efficient robot arm control, trained it in two stages with PPO and compared the models after each stage.",
      },
      tags: [
        "Python",
        "PPO",
        { tr: "Pekiştirmeli Öğrenme", en: "Reinforcement Learning" },
        "Gym",
      ],
      image: "robot-kol",
      repo: "https://github.com/harunresit44/robotic_arm_final",
    },
  ],
};
