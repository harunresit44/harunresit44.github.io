/* Müşteri işinde önce bu dosya doldurulur.

   MEVZUAT NOTU: Türkiye'de sağlık hizmeti tanıtımında fiyat, indirim, kampanya, "en iyi",
   "ağrısız", "garantili" gibi ifadeler, hasta yorumu ve önce/sonra görseli risklidir.
   Bu yüzden şablonda fiyat alanı bilerek yoktur. Yayından önce güncel mevzuatı ve bağlı
   olunan diş hekimleri odasının görüşünü kontrol edin. */
/* Klinik adı ve şehir, index.html içindeki title, description ve og: etiketlerinde de sabit yazılı:
   müşteri işinde orayı da değiştirin. */
window.AYAR = {
  ornek: true,                       // gerçek müşteride false yapın
  vitrin: "/hizmetler/web-sitesi/#ornekler",
  istek: "/hizmetler/web-sitesi/#contact",
  hazirlayan: "Harun Reşit Karaca",

  ad: "Ada Diş Kliniği",
  telefon: "+90 500 000 00 00",
  whatsapp: "905000000000",          // ülke koduyla, yalnız rakam
  eposta: "randevu@ornek.example",
  adres: "Örnek Mahallesi, Deneme Caddesi No: 12, Kat 1, Malatya",
  harita: "",                        // Google Haritalar paylaşım bağlantısı; boşsa adres aranır

  // gun: 1 Pazartesi ... 7 Pazar. Kapalı günde ac ve kapa boş bırakılır.
  saatler: [
    { gun: 1, ac: "09.00", kapa: "18.30" },
    { gun: 2, ac: "09.00", kapa: "18.30" },
    { gun: 3, ac: "09.00", kapa: "18.30" },
    { gun: 4, ac: "09.00", kapa: "18.30" },
    { gun: 5, ac: "09.00", kapa: "18.30" },
    { gun: 6, ac: "09.00", kapa: "14.00" },
    { gun: 7, ac: "", kapa: "" }
  ],

  // Randevu formundaki seçenekler. disGerek: true ise diş seçilmeden mesaj gönderilmez
  sikayetler: [
    { metin: "Soğukta sızlıyor", disGerek: true },
    { metin: "Çiğnerken ağrıyor", disGerek: true },
    { metin: "Kırıldı", disGerek: true },
    { metin: "Diş eti kanıyor", disGerek: false },
    { metin: "Yalnız kontrol", disGerek: false }
  ],

  ulasim: [
    { baslik: "Otobüsle", metin: "Deneme Caddesi durağında inin, klinik durağın karşısındaki binada, birinci katta." },
    { baslik: "Arabayla", metin: "Binanın arkasındaki sokakta park yeri bulunur. Dolu olursa caddedeki açık otoparkı kullanın." },
    { baslik: "Asansör", metin: "Binada asansör vardır. Tekerlekli sandalye ile gelecekseniz önceden haber verin." }
  ],

  // foto: dikey portre (4:5). Örnekteki kişiler stok fotoğraftır, gerçek sitede hekimin kendi fotoğrafı konur.
  // gunler: 1 Pazartesi ... 6 Cumartesi
  hekimler: [
    { ad: "Dt. Elif Karataş", foto: "/ornek/dis/img/hekim-1.webp", metin: "Dolgu, kanal tedavisi ve çocuk muayenesiyle ilgilenir.", gunler: [1, 2, 4, 5, 6] },
    { ad: "Dt. Mert Aksoy", foto: "/ornek/dis/img/hekim-2.webp", metin: "Diş çekimi, implant ve kaplama işleriyle ilgilenir.", gunler: [1, 3, 4, 5] }
  ],

  // Fiyat yazmayın (yukarıdaki mevzuat notu). Seans sayıları "genellikle" anlamındadır.
  tedaviler: [
    { ad: "Dolgu", tur: "dolgu",
      nasil: ["Gerekirse bölge uyuşturulur.", "Çürük doku temizlenir.", "Boşluk doldurulur, yüzeyi ısırışınıza göre düzeltilir."],
      metin: "Çürüyen kısım temizlenir, boşluk diş renginde bir malzemeyle kapatılır.", seans: "1 seans" },
    { ad: "Kanal tedavisi", tur: "kanal",
      nasil: ["Bölge uyuşturulur, dişin içine üstten ulaşılır.", "Kanallar temizlenir ve biçimlendirilir.", "Kanallar doldurulur, dişin üstü kapatılır."],
      metin: "Dişin içindeki sinir dokusu temizlenir, kanal doldurulur. Amaç dişi ağızda tutmaktır.", seans: "1 ile 3 seans" },
    { ad: "Diş taşı temizliği", tur: "tas",
      nasil: ["İnce uçlu bir aletle taşlar yerinden ayrılır.", "Su, ucu soğutur ve parçaları yıkar.", "Yüzeyler parlatılır, evde bakım anlatılır."],
      metin: "Dişin ve diş eti kenarının üzerinde sertleşen tabaka alınır.", seans: "1 seans" },
    { ad: "Diş çekimi", tur: "cekim",
      nasil: ["Bölge uyuşturulur.", "Diş yuvasından gevşetilerek alınır.", "Tampon konur, sonraki saatlerde ne yapacağınız anlatılır."],
      metin: "Kurtarılamayan diş yerinden alınır. Sonrasında neye dikkat edeceğiniz anlatılır.", seans: "1 seans ve kontrol" },
    { ad: "Kaplama", tur: "kaplama",
      nasil: ["Diş, başlığa yer açacak kadar küçültülür.", "Ölçü alınır, başlık hazırlanır.", "Ağızda denenir, uyumu görülünce yapıştırılır."],
      metin: "Çok madde kaybetmiş dişin üstü, ölçüye göre hazırlanan bir başlıkla örtülür.", seans: "2 ile 3 seans" },
    { ad: "İmplant", tur: "implant",
      nasil: ["Film ve muayeneyle kemiğe bakılır.", "Vida yerleştirilir, kemikle kaynaşması beklenir.", "Ara parça ve üstündeki diş takılır."],
      metin: "Eksik dişin yerine çene kemiğine bir vida yerleştirilir. Kemikle kaynaşınca üstüne diş takılır.", seans: "3 ya da daha çok, birkaç aya yayılır" },
    { ad: "Çocuk muayenesi", tur: "cocuk",
      nasil: ["Çocuk önce odayı ve aletleri tanır.", "Süt dişleri ve yeni çıkanlar sayılır, kontrol edilir.", "Fırçalama birlikte denenir."],
      metin: "Süt dişleri ve yeni çıkan dişler kontrol edilir, fırçalama birlikte gösterilir.", seans: "1 seans" }
  ],

  // Sıralı anlatım: ilk gelişte olanlar
  ilkMuayene: [
    { foto: "/ornek/dis/img/adim-1.webp", baslik: "Konuşuruz", metin: "Neyin, ne zamandır rahatsız ettiğini anlatırsınız. Kullandığınız ilaçları ve hastalıklarınızı söyleyin." },
    { foto: "/ornek/dis/img/adim-2.webp", baslik: "Bakarız", metin: "Hekim yalnız söylediğiniz dişe değil, bütün ağza bakar." },
    { foto: "/ornek/dis/img/adim-3.webp", baslik: "Gerekirse film", metin: "Gözle görülmeyen yer için röntgen istenebilir. Hamileyseniz baştan söyleyin." },
    { foto: "/ornek/dis/img/adim-4.webp", baslik: "Planı anlatırız", metin: "Ne yapılacağını, kaç seans süreceğini ve seçeneklerinizi dinler, sonra karar verirsiniz." }
  ]
};
