/* İşletme bilgileri. Müşteri işinde önce bu dosya doldurulur.
   "en iyi", "garantili" gibi sözler ve sağlık ya da cilt tedavisi iddiası yazmayın. */
/* İşletme adı ve şehir index.html içindeki title, description ve og: etiketlerinde de sabit yazılı. */
window.AYAR = {
  ornek: true,                       // gerçek müşteride false yapın
  vitrin: "/hizmetler/web-sitesi/#ornekler",
  istek: "/hizmetler/web-sitesi/#contact",
  hazirlayan: "Harun Reşit Karaca",

  ad: "Mavi Tarak Saç Evi",
  telefon: "+90 500 000 00 00",
  whatsapp: "905000000000",          // ülke koduyla, yalnız rakam
  eposta: "randevu@ornek.example",
  adres: "Örnek Mahallesi, Deneme Caddesi No: 8, Eskişehir",
  harita: "",

  // "kadin": uzun saç sahnesi. "erkek": kısa saç ve sakal. "karma": ikisi.
  // "guzellik": saç sahnesi yok; tırnak işlemi varsa tırnak sahnesi, yoksa günün şeridi.
  salonTuru: "karma",
  fiyatOrnek: true,                  // true iken fiyatların yanında örnek olduğu yazar

  // gun: 1 Pazartesi ... 7 Pazar. Kapalı günde ac ve kapa boş.
  saatler: [
    { gun: 1, ac: "", kapa: "" },
    { gun: 2, ac: "09.30", kapa: "19.30" },
    { gun: 3, ac: "09.30", kapa: "19.30" },
    { gun: 4, ac: "09.30", kapa: "19.30" },
    { gun: 5, ac: "09.30", kapa: "20.00" },
    { gun: 6, ac: "09.00", kapa: "20.00" },
    { gun: 7, ac: "11.00", kapa: "17.00" }
  ],

  // sure: dakika. fiyat: TL ya da "". baslayan: fiyat "... TL'den başlar" diye yazar.
  // sahne: "kesim", "sakal", "boya" (alerji denemesi notu), "tirnak" ya da "".
  hizmetler: [
    { ad: "Kesim", grup: "Saç", sure: 45, fiyat: 450, baslayan: true, sahne: "kesim" },
    { ad: "Fön", grup: "Saç", sure: 30, fiyat: 250, baslayan: true, sahne: "" },
    { ad: "Dip boya", grup: "Boya", sure: 90, fiyat: 900, baslayan: true, sahne: "boya" },
    { ad: "Tüm saç boyası", grup: "Boya", sure: 120, fiyat: 1400, baslayan: true, sahne: "boya" },
    { ad: "Röfle", grup: "Boya", sure: 150, fiyat: 1800, baslayan: true, sahne: "boya" },
    { ad: "Bakım maskesi", grup: "Bakım", sure: 30, fiyat: 300, baslayan: false, sahne: "" },
    { ad: "Sakal", grup: "Sakal", sure: 20, fiyat: 200, baslayan: false, sahne: "sakal" },
    { ad: "Manikür", grup: "Tırnak", sure: 40, fiyat: 350, baslayan: false, sahne: "tirnak" }
  ],

  // gruplar: ilgilendiği işlem grupları; boşsa hepsi
  calisanlar: [
    { ad: "Selin Aydemir", metin: "Uzun saç kesimi ve boya.", gruplar: ["Saç", "Boya", "Bakım"], gunler: [2, 3, 4, 5, 6] },
    { ad: "Bora Tekeli", metin: "Kısa kesim, sakal ve fön.", gruplar: ["Saç", "Sakal", "Bakım"], gunler: [3, 4, 5, 6, 7] },
    { ad: "Nazlı Erkoç", metin: "Manikür ve fön.", gruplar: ["Tırnak", "Saç"], gunler: [2, 4, 5, 6] }
  ],

  kurallar: [
    { baslik: "Gecikirseniz", metin: "15 dakikadan fazla gecikecekseniz haber verin. Sıradaki randevuyu aksatmamak için işlemi kısaltmak ya da günü değiştirmek gerekebilir." },
    { baslik: "Gelemeyecekseniz", metin: "Randevudan en az bir gün önce yazın, saatinizi başkasına açalım." }
  ],

  ilkGelis: [
    { baslik: "Fotoğraf getirin", metin: "Aklınızdaki kesimin ya da rengin bir fotoğrafı, anlatmaktan daha kolaydır." },
    { baslik: "Saçınızın geçmişini söyleyin", metin: "Daha önce boya, açma ya da düzleştirme yaptırdıysanız ne zaman olduğunu belirtin." },
    { baslik: "Önce konuşulur", metin: "Kesime başlamadan boy ve biçim aynada birlikte belirlenir." }
  ],

  urunler: ["Sülfatsız şampuan", "Amonyaksız boya seçeneği", "Isıdan koruyucu sprey", "Her müşteride temiz havlu"],

  ulasim: [
    { baslik: "Toplu taşımayla", metin: "Deneme Caddesi durağında inin, salon durağın iki dükkân ilerisinde." },
    { baslik: "Arabayla", metin: "Arka sokakta park yeri bulunur. Boya randevusu uzun sürer, süreli park yerine dikkat edin." }
  ]
};
