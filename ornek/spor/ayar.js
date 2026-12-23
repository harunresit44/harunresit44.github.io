/* Müşteri işinde önce burası doldurulur. Fiyat, program, eğitmen: hepsi burada.
   Gerçek siteye geçerken ornek: false yap ve index.html içindeki robots notunu sil. */
window.AYAR = {
  ornek: true,
  vitrin: "/hizmetler/web-sitesi/#ornekler",
  istek: "/hizmetler/web-sitesi/#contact",
  hazirlayan: "Harun Reşit Karaca",
  ad: "Ağırlık Atölyesi",
  telefon: "90 500 000 00 00",
  whatsapp: "90 500 000 00 00",
  eposta: "merhaba@ornek.example",
  adres: "Örnek Mahallesi, Deneme Caddesi No: 12, Yeşilyurt / Malatya",
  harita: "",
  saatler: [
    { gun: "Pazartesi, Çarşamba, Cuma", saat: "07.00 - 21.00" },
    { gun: "Salı, Perşembe", saat: "10.00 - 21.00" },
    { gun: "Cumartesi", saat: "10.00 - 16.00" },
    { gun: "Pazar", saat: "Kapalı" }
  ],

  /* Ders türleri. renk: kirmizi, mavi, sari, yesil (plaka rengi). kisa: plakanın üstüne yazılır. */
  dersler: {
    kuvvet:  { ad: "Temel kuvvet",    kisa: "Kuvvet",  renk: "mavi",    anlat: "Çömelme, itme ve çekme hareketleri, hafif ağırlıktan başlayarak." },
    teknik:  { ad: "Halter tekniği",  kisa: "Teknik",  renk: "kirmizi", anlat: "Bar ile kaldırışlar. Önce boş bar, sonra plaka." },
    kondisyon: { ad: "Kondisyon",     kisa: "Kondisyon", renk: "sari",  anlat: "Kısa turlar, kendi temponda. Nefes açmak için." },
    hareket: { ad: "Hareketlilik",    kisa: "Esneme",  renk: "yesil",   anlat: "Kalça, omuz ve sırt için sakin bir ders." }
  },

  /* gun: 1 Pazartesi ... 6 Cumartesi, 7 Pazar. saat "SS.DD". sure dakika.
     egitmen: egitmenler listesindeki kimlik. Çakışan dersler otomatik bulunur. */
  program: [
    { gun: 1, saat: "07.00", sure: 60, ders: "kuvvet",    egitmen: "selin",  duzey: "Yeni başlayan" },
    { gun: 1, saat: "18.30", sure: 45, ders: "hareket",   egitmen: "elif",   duzey: "Herkes" },
    { gun: 1, saat: "19.00", sure: 60, ders: "kuvvet",    egitmen: "mert",   duzey: "Yeni başlayan" },
    { gun: 2, saat: "19.00", sure: 40, ders: "kondisyon", egitmen: "elif",   duzey: "Herkes" },
    { gun: 2, saat: "19.00", sure: 75, ders: "teknik",    egitmen: "mert",   duzey: "Birkaç hafta sonra" },
    { gun: 3, saat: "07.00", sure: 40, ders: "kondisyon", egitmen: "elif",   duzey: "Herkes" },
    { gun: 3, saat: "19.00", sure: 60, ders: "kuvvet",    egitmen: "selin",  duzey: "Yeni başlayan" },
    { gun: 4, saat: "18.00", sure: 45, ders: "hareket",   egitmen: "elif",   duzey: "Herkes" },
    { gun: 4, saat: "19.00", sure: 75, ders: "teknik",    egitmen: "mert",   duzey: "Birkaç hafta sonra" },
    { gun: 5, saat: "07.00", sure: 60, ders: "kuvvet",    egitmen: "selin",  duzey: "Yeni başlayan" },
    { gun: 5, saat: "19.00", sure: 40, ders: "kondisyon", egitmen: "mert",   duzey: "Herkes" },
    { gun: 6, saat: "10.00", sure: 75, ders: "teknik",    egitmen: "mert",   duzey: "Birkaç hafta sonra" },
    { gun: 6, saat: "11.00", sure: 45, ders: "hareket",   egitmen: "elif",   duzey: "Herkes" },
    { gun: 6, saat: "12.00", sure: 40, ders: "kondisyon", egitmen: "selin",  duzey: "Herkes" }
  ],

  egitmenler: {
    selin: { ad: "Selin Aksoy", gorev: "Yeni başlayanların eğitmeni", anlat: "İlk haftalarda seninle en çok o ilgilenir. Hareketi önce ağırlıksız gösterir." },
    mert:  { ad: "Mert Yıldız", gorev: "Kuvvet ve halter", anlat: "Kaldırış tekniğine bakar, ne zaman plaka ekleneceğine birlikte karar verirsiniz." },
    elif:  { ad: "Elif Demir",  gorev: "Kondisyon ve hareketlilik", anlat: "Dersi herkesin kendi temposuna göre ayarlar. Durmak serbest." }
  },

  /* haftada: o üyeliğin haftalık ders hakkı (0 = sınırsız). aylik ve ucAylik TL. Örnek fiyatlar. */
  uyelikler: [
    { ad: "Haftada 2 ders", haftada: 2, aylik: 1200, ucAylik: 3200 },
    { ad: "Haftada 3 ders", haftada: 3, aylik: 1550, ucAylik: 4200 },
    { ad: "Sınırsız",       haftada: 0, aylik: 2100, ucAylik: 5700 }
  ],

  /* İlk gelişte sırayla olanlar */
  ilkGun: [
    { sure: "5 dakika",  ad: "Kapıda tanışırız", anlat: "Adını, daha önce spor yapıp yapmadığını ve seni çekindiren bir şey varsa onu sorarız." },
    { sure: "5 dakika",  ad: "Sağlık soruları",  anlat: "Kalp, tansiyon, eklem, ameliyat gibi konular. Gerekirse önce doktoruna danışmanı isteriz." },
    { sure: "10 dakika", ad: "Salonu gezeriz",   anlat: "Soyunma odası, dolaplar, su ve hangi aletin nerede durduğu." },
    { sure: "30 dakika", ad: "Seçtiğin derse girersin", anlat: "Eğitmen yanında olur. Ağırlık zorunlu değil, boş barla ya da sopayla başlayabilirsin." },
    { sure: "5 dakika",  ad: "Haftanı konuşuruz", anlat: "Nasıl geçtiğini sorarız. Üyelik kararını o gün vermen gerekmez." }
  ]
};
