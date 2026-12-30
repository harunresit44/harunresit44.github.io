/* =============================================================
   DİL SÖZLÜĞÜ
   -------------------------------------------------------------
   Sitedeki sabit metinlerin (menü, başlıklar, butonlar)
   TÜRKÇESİ index.html'in içinde yazılı. Burada sadece bunların
   İNGİLİZCE karşılıkları var — böylece Türkçe metinler iki ayrı
   yerde tutulmuyor, birinde unutup diğerini güncelleme derdi olmuyor.

   Yeni bir sabit metin eklerken:
   1. index.html'de etikete data-i18n="anahtar.adi" yaz, içine Türkçesini koy
   2. Aşağıdaki en listesine "anahtar.adi": "English text" satırını ekle

   Hizmet ve proje içerikleri burada DEĞİL — onlar data.js'te.
   ============================================================= */

const I18N = {
  /* --- index.html içindeki data-i18n anahtarlarının İngilizcesi --- */
  en: {
    "a11y.skip": "Skip to content",
    "a11y.themeToggle": "Toggle theme",
    "a11y.menuToggle": "Toggle menu",

    "nav.web": "Websites",
    "nav.mob": "Mobile apps",
    "nav.ard": "Embedded systems",
    "nav.work": "Work",
    "nav.about": "About",
    "nav.contact": "Contact",

    "hero.title": "Websites, mobile apps and connected hardware.",
    "hero.lead":
      "From Malatya, for businesses and individuals. From design to launch, from code to circuit board.",
    "btn.brief": "Tell me about your project",
    "btn.whatsapp": "Message on WhatsApp",
    "btn.ornek": "Browse the sample sites",
    "btn.dene": "Try the sample app",
    "btn.sera": "Try the smart greenhouse",

    "services.title": "Services",

    "work.title": "Work",

    "about.title": "About",

    "contact.title": "Contact",
    "contact.statement": "Tell me what you have in mind.",
    "contact.lead":
      "A few sentences are enough. We will sort out the scope, process and timing together.",

    "footer.toTop": "Back to top",
    "footer.sayac": "No cookies. Visits are counted without identifying anyone.",
    "alt.web": "Websites",
    "alt.mob": "Mobile apps",
    "alt.ard": "Embedded systems",
  },

  /* --- JavaScript'in ürettiği metinler (HTML'de karşılığı yok) --- */
  runtime: {
    tr: {
      viewCode: "Kodu GitHub'da gör",
      viewDemo: "Canlı demo",
      visitSite: "Siteyi ziyaret et",
      showcaseHint: "Siteyi keşfet",
      whatsappText: "Merhaba Harun Bey, sitenizden yazıyorum.",
      langToggleLabel: "EN",
      langToggleTitle: "Siteyi İngilizce görüntüle",
      mailSubject: "Merhaba Harun Bey",
      // index.html'deki <title> ve description ile aynı kalmalı
      docTitle: "Malatya Web Sitesi ve Mobil Uygulama Geliştirme | Harun Reşit Karaca",
      docDescription:
        "Malatya'da web sitesi tasarımı, mobil uygulama geliştirme ve gömülü sistem projeleri. Bilgisayar mühendisi Harun Reşit Karaca ile iletişime geçin.",
    },
    en: {
      viewCode: "View code on GitHub",
      viewDemo: "Live demo",
      visitSite: "Visit the site",
      showcaseHint: "Explore the site",
      whatsappText: "Hello Harun, I am writing from your website.",
      langToggleLabel: "TR",
      langToggleTitle: "View this page in Turkish",
      mailSubject: "Hello Harun",
      docTitle: "Website & Mobile App Development in Malatya | Harun Reşit Karaca",
      docDescription:
        "Website design, mobile app development and embedded systems projects in Malatya, Türkiye. Get in touch with computer engineer Harun Reşit Karaca.",
    },
  },
};
