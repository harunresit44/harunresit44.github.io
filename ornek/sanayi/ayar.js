/* İşletme bilgileri ve listeler. Müşteri işinde önce bu dosya doldurulur.
   Firma adı ve şehir, index.html içindeki title, description ve og: etiketlerinde de sabit yazılı. */
window.AYAR = {
  ornek: true,                       // gerçek müşteride false yapın
  vitrin: "/hizmetler/web-sitesi/#ornekler",
  istek: "/hizmetler/web-sitesi/#contact",
  hazirlayan: "Harun Reşit Karaca",

  ad: "Yaylım Makine",
  telefon: "+90 500 000 00 00",
  whatsapp: "905000000000",          // ülke koduyla, yalnız rakam
  eposta: "teklif@ornek.example",
  adres: "Örnek Mahallesi, Deneme Caddesi No: 14, Konya",
  harita: "",                        // Google Haritalar paylaşım bağlantısı; boşsa adres aranır

  // gun: 1 Pazartesi ... 7 Pazar. Kapalı günde ac ve kapa boş bırakılır.
  saatler: [
    { gun: 1, ac: "08.00", kapa: "18.00" },
    { gun: 2, ac: "08.00", kapa: "18.00" },
    { gun: 3, ac: "08.00", kapa: "18.00" },
    { gun: 4, ac: "08.00", kapa: "18.00" },
    { gun: 5, ac: "08.00", kapa: "18.00" },
    { gun: 6, ac: "08.00", kapa: "13.00" },
    { gun: 7, ac: "", kapa: "" }
  ],

  tanitim: "Masura, mil, flanş, sac ve profil işleri. Parçanın biçimini seçip ölçülerini girin; resmi ve yaklaşık ağırlığı burada görün, teklifi WhatsApp'tan isteyin.",

  // Çizim aracında görünecek biçimler. tur: burc, mil, flans, plaka, profil
  bicimler: [
    { tur: "burc", ad: "Masura, burç, boru" },
    { tur: "mil", ad: "Kademeli mil" },
    { tur: "flans", ad: "Flanş" },
    { tur: "plaka", ad: "Sac plaka" },
    { tur: "profil", ad: "Kutu profil" }
  ],
  enBuyukCap: 400,                   // mm: en büyük çap ya da profil kesiti
  enUzunBoy: 3000,                   // mm: en uzun boy ya da sac kenarı

  // malzeme: celik, paslanmaz, aluminyum, pirinc, bronz, bakir, dokum, pom, pa, pe, pp, abs, pvc, ptfe
  malzemeler: [
    { malzeme: "celik", not: "Mil, flanş, sac ve profil" },
    { malzeme: "paslanmaz", not: "Nem ve temizlik isteyen yerler" },
    { malzeme: "aluminyum", not: "Hafif parça, makine gövdesi" },
    { malzeme: "pirinc", not: "Burç ve bağlantı parçası" },
    { malzeme: "dokum", not: "Gövde ve kasnak" },
    { malzeme: "pom", not: "Sessiz çalışan masura ve dişli" },
    { malzeme: "pa", not: "Makara ve aşınma parçası" }
  ],

  isler: [
    { ad: "Torna işleri", metin: "Mil, burç, masura, makara ve flanş. Tek parça ya da seri." },
    { ad: "CNC freze", metin: "Gövde, bağlantı plakası ve cep açılan parçalar." },
    { ad: "Sac kesim ve büküm", metin: "Lazerle kesim, abkant büküm, delikli ve katlı parçalar." },
    { ad: "Kaynaklı imalat", metin: "Profil ve sacdan sehpa, şase, koruyucu kapak." },
    { ad: "Plastik parça", metin: "Çubuk ve plakadan işlenen ya da kalıptan basılan parçalar." },
    { ad: "Numuneden üretim", metin: "Elinizdeki kırık ya da aşınmış parça ölçülür, resmi çıkarılır, yenisi yapılır." }
  ],

  // Makine parkı. Liste boşsa bölüm ve menü bağlantısı kalkar.
  tezgahlar: [
    { ad: "CNC torna", bilgi: "Çap 400 mm, boy 1000 mm'ye kadar" },
    { ad: "Üniversal torna", bilgi: "Boy 2000 mm'ye kadar, tek parça ve onarım işleri" },
    { ad: "İşlem merkezi", bilgi: "800 × 500 mm tabla" },
    { ad: "Lazer kesim", bilgi: "3000 × 1500 mm sac" },
    { ad: "Abkant pres", bilgi: "3000 mm büküm boyu" },
    { ad: "Silindirik taşlama", bilgi: "Mil yatağı yüzeyleri" }
  ],

  adetBilgisi: "Tek parça numune de seri iş de alınır. Fiyat adede göre değişir.",
  terminBilgisi: "Termin, malzeme ve tezgâh durumuna bakılarak teklifte yazılır.",

  adimlar: [
    { baslik: "Ölçü ya da resim gelir", metin: "Buradaki araçtan, teknik resminizden ya da numune parçadan." },
    { baslik: "Teklif yazılır", metin: "Malzeme, adet, fiyat ve teslim süresi birlikte bildirilir." },
    { baslik: "İlk parça onayı", metin: "Seri işte istenirse önce bir parça yapılır, ölçüsünü siz onaylarsınız." },
    { baslik: "Üretim ve teslim", metin: "Parçalar ölçülür, paketlenir; atölyeden alınır ya da kargoyla gider." }
  ],

  // Kalite ve uygunluk belgeleri. Gerçekte elde olmayan belge yazılmaz; boşsa bölüm kalkar.
  belgeler: []
};
