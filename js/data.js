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
      "Bilgisayar mühendisiyim; Konya Gıda ve Tarım Üniversitesi'nden mezun oldum. AXA Sigorta'da fullstack geliştirici olarak C#, ASP.NET ve JavaScript ile çalıştım. Bugün yapay zekâ alanında yüksek lisans yapıyor, Doğa Koleji'nde robotik kodlama ve satranç dersleri veriyorum.",
      "Arduino ve devre kurulumundaki pratiğim, yazılımı donanımla birleştirmeme olanak veriyor.",
    ],
    en: [
      "I build software that is fast, reliable and easy to maintain.",
      "I'm a computer engineer and a graduate of Konya Food and Agriculture University. At AXA Insurance I worked as a fullstack developer with C#, ASP.NET and JavaScript. Today I'm doing a master's degree in artificial intelligence and teaching robotics coding and chess at Doğa College.",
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
      image: "web",
      obj: "esp", // arka plandaki kart: "esp" (ESP32) ya da "ard" (Arduino), js/sahne.js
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
      image: "mobil",
      obj: "esp",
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
      image: "arduino",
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
        tr: "İzmir Alsancak'taki dermatoloji muayenehanesi için geliştirdiğim site. Hasta hizmetleri inceliyor, yazıları okuyor ve randevusunu telefonundan istiyor.",
        en: "The website I built for a dermatology practice in Alsancak, İzmir. Patients explore the services, read articles and request an appointment from their phone.",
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
          note: {
            tr: "İlk ekranda kim olduğu, ne yaptığı ve randevu düğmesi var.",
            en: "The first screen says who, what and how to book.",
          },
        },
        {
          id: "hizmet",
          label: { tr: "Hizmetler", en: "Services" },
          note: {
            tr: "Her tedavinin kendi sayfası var, Google'da ayrı ayrı bulunabiliyor.",
            en: "Every treatment has its own page that search engines can find.",
          },
        },
        {
          id: "randevu",
          label: { tr: "Randevu", en: "Booking" },
          note: {
            tr: "Hasta hizmeti, günü ve saati seçip dört adımda randevu istiyor.",
            en: "Patients pick a service, day and time in four steps.",
          },
        },
        {
          id: "koyu",
          label: { tr: "Koyu tema", en: "Dark theme" },
          note: {
            tr: "Tek dokunuşla koyu görünüme geçiyor.",
            en: "One tap switches the whole site to a dark look.",
          },
        },
        {
          id: "en",
          label: { tr: "İngilizce", en: "English" },
          note: {
            tr: "Yurt dışından gelen hastalar için İngilizce sürüm.",
            en: "An English version for patients from abroad.",
          },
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
    {
      name: {
        tr: "Agilion — Gerçek Zamanlı Backend",
        en: "Agilion — Real-Time Backend",
      },
      description: {
        tr: ".NET ile yazdığım; oda, katılımcı ve tur yapısı üzerine kurulu bir API. SignalR ile gerçek zamanlı iletişim, Entity Framework Core ile veritabanı yönetimi ve ayrı bir servis katmanı içeriyor.",
        en: "An API built with .NET around a room, participant and round structure, with real-time communication over SignalR, Entity Framework Core for the database and a separate service layer.",
      },
      tags: ["C#", ".NET", "Minimal API", "SignalR", "EF Core"],
      image: "sunucu",
      repo: "https://github.com/harunresit44/AgilionBackend",
    },
    {
      name: {
        tr: "Kütüphane Yönetim Sistemi",
        en: "Library Management System",
      },
      description: {
        tr: "ASP.NET ve C# ile geliştirdiğim uçtan uca bir kütüphane otomasyonu: veritabanı tasarımından arayüze kadar kayıt yönetimini kapsıyor.",
        en: "An end-to-end library automation system built with ASP.NET and C#, covering record management from database design through to the interface.",
      },
      tags: ["C#", "ASP.NET", ".NET", "MySQL"],
      image: "kutuphane",
      repo: "https://github.com/harunresit44/Library_Management_Otomation",
    },
  ],
};
