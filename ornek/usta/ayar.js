/* Müşteri işinde önce bu dosya doldurulur. Çınarlı Ev Servisi kurgudur. */
/* İşletme adı ve şehir index.html içindeki title, description ve og: etiketlerinde de sabit yazılı. */
window.AYAR = {
  ornek: true,                       // gerçek müşteride false yapın
  vitrin: "/hizmetler/web-sitesi/#ornekler",
  istek: "/hizmetler/web-sitesi/#contact",
  hazirlayan: "Harun Reşit Karaca",

  ad: "Çınarlı Ev Servisi",
  telefon: "+90 500 000 00 00",
  whatsapp: "905000000000",          // ülke koduyla, yalnız rakam
  eposta: "usta@ornek.example",
  adres: "Örnek Mahallesi, Deneme Caddesi No: 12, Eskişehir",
  harita: "",                        // Google Haritalar paylaşım bağlantısı; boşsa adres aranır

  // gun: 1 Pazartesi ... 7 Pazar. Kapalı günde ac ve kapa boş.
  saatler: [
    { gun: 1, ac: "08.30", kapa: "19.00" },
    { gun: 2, ac: "08.30", kapa: "19.00" },
    { gun: 3, ac: "08.30", kapa: "19.00" },
    { gun: 4, ac: "08.30", kapa: "19.00" },
    { gun: 5, ac: "08.30", kapa: "19.00" },
    { gun: 6, ac: "09.00", kapa: "16.00" },
    { gun: 7, ac: "", kapa: "" }
  ],

  // Yapılan iş türleri. Güvenlik notlarını ve çizimdeki küçük canlandırmaları belirler.
  // tesisat, elektrik, kombi, klima, boya, temizlik, hali, tadilat, ilaclama
  turler: ["tesisat", "elektrik", "kombi", "klima", "boya", "temizlik", "hali", "tadilat"],

  // Yerler sablon.js içindeki YERLER listesindeki adlardır. Listede olmayan yer "Evin geneli" sayılır.
  // fiyat: başlayan fiyat (TL), bilinmiyorsa "". Evde yalnız işi olan yerler açılır.
  isler: [
    { ad: "Musluk damlatıyor", yer: "mutfak-evye", aciklama: "Conta ya da musluk değişimi.", fiyat: 350 },
    { ad: "Evye gideri tıkandı", yer: "mutfak-evye", aciklama: "Gider açılır, sifon kontrol edilir.", fiyat: 400 },
    { ad: "Davlumbaz çekmiyor", yer: "mutfak-ocak", aciklama: "Filtre, boru ve motor kontrolü.", fiyat: "" },
    { ad: "Dolap kapağı sarktı", yer: "mutfak-dolap", aciklama: "Menteşe ayarı ya da değişimi.", fiyat: 300 },
    { ad: "Lavabo tıkandı", yer: "banyo-lavabo", aciklama: "", fiyat: 400 },
    { ad: "Klozet su akıtıyor", yer: "banyo-klozet", aciklama: "Rezervuar iç takımı.", fiyat: 500 },
    { ad: "Duş teknesi gideri tıkandı", yer: "banyo-dus", aciklama: "", fiyat: 450 },
    { ad: "Derz ve silikon yenileme", yer: "banyo-duvar", aciklama: "Küflenen derzler temizlenip yenilenir.", fiyat: "" },
    { ad: "Koltuk yıkama", yer: "salon-koltuk", aciklama: "Yerinde yıkanır, birkaç saatte kurur.", fiyat: 700 },
    { ad: "Halı yıkama", yer: "salon-hali", aciklama: "Alınır, yıkanıp teslim edilir.", fiyat: 90 },
    { ad: "Duvar boyanacak", yer: "salon-duvar", aciklama: "Oda oda ya da komple.", fiyat: "" },
    { ad: "Klima bakımı", yer: "salon-klima", aciklama: "Filtre ve iç ünite temizliği.", fiyat: 750 },
    { ad: "Priz ya da anahtar arızası", yer: "salon-priz", aciklama: "", fiyat: 300 },
    { ad: "Cam silme", yer: "salon-pencere", aciklama: "Pencere, pervaz ve sineklik.", fiyat: "" },
    { ad: "Lamba, avize takılacak", yer: "yatak-priz", aciklama: "", fiyat: 300 },
    { ad: "Oda boyanacak", yer: "yatak-duvar", aciklama: "", fiyat: "" },
    { ad: "Dolap montajı", yer: "yatak-dolap", aciklama: "", fiyat: "" },
    { ad: "Yatak yıkama", yer: "yatak-yatak", aciklama: "", fiyat: 600 },
    { ad: "Klima montajı", yer: "yatak-klima", aciklama: "", fiyat: "" },
    { ad: "Klima soğutmuyor", yer: "balkon-klima", aciklama: "Dış ünite ve gaz kontrolü.", fiyat: "" },
    { ad: "Balkon gideri tıkandı", yer: "balkon-zemin", aciklama: "", fiyat: "" },
    { ad: "Çatı akıtıyor", yer: "cati-cati", aciklama: "Kiremit, oluk ve su yalıtımı kontrolü.", fiyat: "" },
    { ad: "Kombi arıza veriyor", yer: "kiler-kombi", aciklama: "Ekrandaki kodu yazarsanız iyi olur.", fiyat: 600 },
    { ad: "Kombi bakımı", yer: "kiler-kombi", aciklama: "", fiyat: 900 },
    { ad: "Su borusu kaçırıyor", yer: "kiler-sayac", aciklama: "", fiyat: "" },
    { ad: "Sigorta atıyor", yer: "kiler-pano", aciklama: "Pano ve hat kontrolü.", fiyat: 500 },
    { ad: "Çamaşır makinesi bağlanacak", yer: "kiler-camasir", aciklama: "", fiyat: 300 },
    { ad: "Komple ev temizliği", yer: "genel", aciklama: "Taşınma öncesi ya da sonrası.", fiyat: "" },
    { ad: "Komple tadilat", yer: "genel", aciklama: "Keşif sonrası yazılı teklif.", fiyat: "" }
  ],
  fiyatOrnek: true,                  // true: sayfada "örnek fiyat" yazar

  semtler: ["Çınarlı", "Yenitepe", "Akpınar", "Gülveren", "Kumluca", "Taşbaşı", "Sazlıdere", "Uluönder"],
  semtOrnek: false,                  // true: semt listesi yer tutucudur, ziyaretçi semtini yazar

  gelisBilgisi: "Semt ve işi yazınca geliş ücretini yola çıkmadan söyleriz.",
  acil: "Su baskını ve elektrik kesintisi için akşam 22.00'ye ve pazar günü de telefona bakarız.",   // boşsa görünmez

  adimlar: [
    { baslik: "Yazın ya da arayın", metin: "Evdeki yeri seçip mesajı gönderin. Bir fotoğraf eklemek çoğu zaman soruları kısaltır." },
    { baslik: "Zamanı konuşalım", metin: "Semtinize ve işe göre hangi saatte gelinebileceğini söyleriz." },
    { baslik: "Yerinde bakalım", metin: "İşe başlamadan neyin yapılacağını ve ücretini söyleriz." },
    { baslik: "İş bitince", metin: "Çalıştığını birlikte deneriz, ortalığı toplarız." }
  ],

  // Boş liste: bölüm görünmez
  guvence: [
    { baslik: "İşçilik", metin: "Yapılan işçilikte bir sorun çıkarsa arayın, tekrar gelip bakarız." },
    { baslik: "Parça", metin: "Takılan parçanın faturasını ve kutusunu size bırakırız." }
  ]
};
