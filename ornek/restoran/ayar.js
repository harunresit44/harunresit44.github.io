/* Müşteri işinde önce bu dosya doldurulur. Fiyatların hepsi örnektir. */
window.AYAR = {
  ornek: true,
  vitrin: "/hizmetler/web-sitesi/#ornekler",
  istek: "/hizmetler/web-sitesi/#contact",
  hazirlayan: "Harun Reşit Karaca",

  ad: "Közbaşı Sofrası",
  telefon: "+90 500 000 00 00",
  whatsapp: "905000000000",
  eposta: "sofra@ornek.example",
  adres: "Örnek Mahallesi, Deneme Sokak No: 7, Battalgazi, Malatya",
  harita: "",

  // gun: 1 Pazartesi ... 7 Pazar
  saatler: [
    { gun: 1, ac: "07.00", kapa: "22.30" },
    { gun: 2, ac: "07.00", kapa: "22.30" },
    { gun: 3, ac: "07.00", kapa: "22.30" },
    { gun: 4, ac: "07.00", kapa: "22.30" },
    { gun: 5, ac: "07.00", kapa: "23.00" },
    { gun: 6, ac: "07.00", kapa: "23.00" },
    { gun: 7, ac: "08.00", kapa: "22.30" }
  ],

  /* tur: ana, ara, ekmek, icecek, tatli. kisi: bir tabağın doyurduğu kişi.
     boy: masadaki görece büyüklük. aci: 0-3. cizim: cizim.js içindeki çizim adı. */
  yemekler: [
    { id: "kagit", ad: "Kağıt kebabı", kisa: "Kağıt kebabı", tur: "ana", kisi: 1, fiyat: 420, aci: 1, boy: 1.12, sicak: true, alerjen: "",
      metin: "Kuzu eti, domates ve biber kendi suyunda, yağlı kağıdın içinde pişer. Masada açılır." },
    { id: "sis", ad: "Közde kuzu şiş", kisa: "Kuzu şiş", tur: "ana", kisi: 1, fiyat: 390, aci: 1, boy: 1.12, sicak: true, alerjen: "gluten",
      metin: "Meşe közünde çevrilir, lavaşın üstünde, közlenmiş biberle gelir." },
    { id: "anali", ad: "Analı kızlı", kisa: "Analı kızlı", tur: "ana", kisi: 2, fiyat: 340, aci: 2, boy: 1.08, sicak: true, alerjen: "gluten, süt",
      metin: "İçli büyük köfte ve minik bulgur köfteleri, nohutlu salçalı suda, üstünde naneli tereyağı. Toprak güveçte, iki kişilik." },
    { id: "icli", ad: "İçli köfte", kisa: "İçli köfte", tur: "ara", kisi: 2, fiyat: 220, aci: 1, boy: 1, sicak: true, alerjen: "gluten, ceviz",
      metin: "İnce bulgur kabuk, içinde kıyma, soğan ve ceviz. Tabakta beş tane." },
    { id: "sarma", ad: "Kiraz yaprağı sarması", kisa: "Yaprak sarması", tur: "ara", kisi: 2, fiyat: 240, aci: 1, boy: 1.02, sicak: true, alerjen: "gluten, süt",
      metin: "Kiraz yaprağına sarılmış bulgurlu iç, üstünde yoğurt ve kızdırılmış tereyağı." },
    { id: "patlican", ad: "Közde patlıcan", kisa: "Közde patlıcan", tur: "ara", kisi: 2, fiyat: 160, aci: 0, boy: 1.02, sicak: false, alerjen: "",
      metin: "Közlenmiş patlıcan ve biber, nar tanesi, zeytinyağı." },
    { id: "corba", ad: "Süzme mercimek çorbası", kisa: "Mercimek", tur: "ara", kisi: 1, fiyat: 90, aci: 1, boy: 0.9, sicak: true, alerjen: "süt",
      metin: "Üstünde pul biberli tereyağı, yanında limon." },
    { id: "salata", ad: "Çoban salata", kisa: "Salata", tur: "ara", kisi: 2, fiyat: 110, aci: 0, boy: 0.92, sicak: false, alerjen: "",
      metin: "Domates, salatalık, biber, soğan, maydanoz." },
    { id: "lavas", ad: "Tandır lavaşı", kisa: "Lavaş", tur: "ekmek", kisi: 3, fiyat: 45, aci: 0, boy: 1.02, sicak: true, alerjen: "gluten",
      metin: "Sipariş gelince pişer, bezin içinde sıcak gelir." },
    { id: "ayran", ad: "Yayık ayranı", kisa: "Ayran", tur: "icecek", kisi: 1, fiyat: 50, aci: 0, boy: 0.66, sicak: false, alerjen: "süt",
      metin: "Bakır tasta, köpüklü." },
    { id: "kayisi", ad: "Kayısı tatlısı", kisa: "Kayısı tatlısı", tur: "tatli", kisi: 2, fiyat: 170, aci: 0, boy: 0.94, sicak: false, alerjen: "süt, fıstık",
      metin: "Şerbette pişmiş kuru kayısı, içinde kaymak, üstünde Antep fıstığı." }
  ],

  // Günün saatine göre. bas/bit saat olarak (24'lük)
  ogunler: [
    { id: "sabah", ad: "Sabah", bas: 7, bit: 11, baslik: "Sabah çorba kaynıyor", metin: "Kazan erkenden ateşe girer. İşe giderken bir kase içip çıkabilirsiniz.", yemekler: ["corba", "lavas", "ayran"] },
    { id: "oglen", ad: "Öğlen", bas: 11, bit: 16, baslik: "Öğlen tencere açılır", metin: "Ev yemeği gibi, sabahtan pişen tencereler. Bitince o günlük biter.", yemekler: ["anali", "sarma", "icli"] },
    { id: "aksam", ad: "Akşam", bas: 16, bit: 23, baslik: "Akşam köz yanar", metin: "Kebaplar siparişle közün üstüne konur. Kağıt kebabı için biraz bekleyin, değer.", yemekler: ["kagit", "sis", "patlican"] }
  ],

  // Kalabalık yemek ve paket
  toptan: [
    { id: "t-anali", ad: "Tencere analı kızlı", birim: "tencere", not: "10 kişilik", fiyat: 1600 },
    { id: "t-sarma", ad: "Yaprak sarması", birim: "kilo", not: "4 kişiye yeter", fiyat: 520 },
    { id: "t-icli", ad: "İçli köfte", birim: "10 adet", not: "pişmiş ya da donuk", fiyat: 420 },
    { id: "t-lavas", ad: "Lavaş", birim: "10 adet", not: "sıcak teslim", fiyat: 120 }
  ]
};
