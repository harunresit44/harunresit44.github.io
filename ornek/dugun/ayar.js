/* Müşteri işinde önce bu dosya doldurulur.
   Salon adı ve şehir index.html içindeki title ve description etiketlerinde de sabit yazılı: orayı da değiştirin. */
window.AYAR = {
  ornek: true,                       // gerçek müşteride false yapın
  vitrin: "/hizmetler/web-sitesi/#ornekler",
  istek: "/hizmetler/web-sitesi/#contact",
  hazirlayan: "Harun Reşit Karaca",

  ad: "Avlu Davet",
  telefon: "+90 500 000 00 00",
  whatsapp: "905000000000",          // ülke koduyla, yalnız rakam
  eposta: "davet@ornek.example",
  adres: "Örnek Mahallesi, Deneme Caddesi No: 40, Yeşilyurt, Malatya",
  harita: "",                        // Google Haritalar paylaşım bağlantısı; boşsa adres aranır

  // Salonunu kur
  davetli: { enAz: 50, enCok: 600, adim: 10, ilk: 250, masaBasi: 10 },
  isiklar: [
    { id: "altin", ad: "Altın" },
    { id: "gul", ad: "Gül" },
    { id: "buz", ad: "Buz mavisi" },
    { id: "orman", ad: "Orman" }
  ],
  duzenler: [
    { id: "sira", ad: "Yuvarlak sıralı" },
    { id: "hilal", ad: "Pist çevresi" },
    { id: "uzun", ad: "Uzun şölen" }
  ],
  cicekler: [
    { id: "beyaz", ad: "Beyaz gül" },
    { id: "sakayik", ad: "Pembe şakayık" },
    { id: "kirmizi", ad: "Kırmızı gül" },
    { id: "papatya", ad: "Papatya ve yeşillik" }
  ],

  etkinlikler: ["Düğün", "Nişan", "Kına gecesi", "Sünnet", "Mezuniyet", "Şirket yemeği"],

  alanlar: {
    salon: { ad: "Sedir Salon", kisi: 600 },
    avlu: { ad: "Taş Avlu", kisi: 350 }
  },

  salonlar: [
    { id: "avlu", ad: "Taş Avlu", tur: "Açık hava", metin: "Taş kemerlerin ortasında, iki çınarın altında. Akşam olunca ağaçtan ağaca ışıklar yanar, havuzun yanında kokteyl verilir.",
      ozellik: [["Kaç kişi", "Yemekli 350 kişiye kadar"], ["Dönem", "Mayıs ayından eylül sonuna"], ["Yağmurda", "Sedir Salon'a geçilebilir, teklifte yazılır"]] },
    { id: "salon", ad: "Sedir Salon", tur: "Kapalı alan", metin: "Yüksek tavan, ortada geniş pist, iki yanda masalar. Sahne her masadan görünür, gelin yolu kapıdan piste kadar uzanır.",
      ozellik: [["Kaç kişi", "Yemekli 600 kişiye kadar"], ["Dönem", "Yılın her ayı, ısıtma ve klima var"], ["İçinde", "Sahne, pist, gelin odası, ayrı mutfak"]] }
  ],

  // Örnek düğün günü akışı
  akis: [
    { saat: "16.00", baslik: "Gelin odası açılır", metin: "Gelin, yakınlarıyla hazırlanır. Odada ayna, ütü ve ikram bulunur." },
    { saat: "17.30", baslik: "Avluda fotoğraf", metin: "Güneş alçalınca kemerlerin önünde çift ve aile fotoğrafları çekilir." },
    { saat: "18.30", baslik: "Misafirler karşılanır", metin: "Kapıda karşılama, avluda şerbet ve atıştırmalık." },
    { saat: "19.15", baslik: "Gelin yolu", metin: "Işıklar kısılır, gelin ve damat müzikle salona girer." },
    { saat: "19.30", baslik: "Nikâh", metin: "Nikâh masası sahnede hazırdır. Memurun saati belediyeden önceden alınır." },
    { saat: "19.45", baslik: "İlk dans", metin: "Spot piste iner, salon ikisini izler." },
    { saat: "20.00", baslik: "Yemek", metin: "Masalar aynı anda servis edilir." },
    { saat: "21.30", baslik: "Takı ve pasta", metin: "Takı sırası sahnenin yanında kurulur, ardından pasta kesilir." },
    { saat: "22.15", baslik: "Halay ve oyun", metin: "Orkestra ya da DJ ile pist herkese açılır." },
    { saat: "23.30", baslik: "Uğurlama", metin: "Maytapla yol açılır, gelin arabası kapıdan alır." }
  ],

  // Fiyat yazılmaz; her şey teklifte netleşir
  paket: {
    salonla: ["Salon ya da avlu kullanımı", "Masa, sandalye ve örtüler", "Seçtiğiniz düzende masa kurulumu", "Sahne, pist ve gelin yolu", "Salon ışıkları ve ses düzeni", "Gelin odası", "Karşılama ve servis ekibi", "Otopark"],
    isterseniz: ["Yemek menüsü", "Düğün pastası", "Masa çiçekleri ve sahne süslemesi", "Orkestra ya da DJ", "Fotoğraf ve video", "Avluda kokteyl", "Maytap ve konfeti", "Nikâh masası süslemesi"]
  },

  sorular: [
    ["Tarihi nasıl ayırtıyoruz?", "Ayı ya da günü bize yazın, boş olup olmadığını söyleyelim. Salonu gördükten sonra sözleşme ve kapora ile tarih sizin olur."],
    ["Salonu önceden görebilir miyiz?", "Evet. Hafta içi gündüz gelirseniz ışıkları açıp masa düzenini gösteririz. Gelmeden önce haber vermeniz yeter."],
    ["Yemeği dışarıdan getirebilir miyiz?", "Yemeği mutfağımızda hazırlıyoruz. Pasta ya da yöresel bir ikram getirmek isterseniz teklifte birlikte karar veririz."],
    ["Davetli sayısı sonradan değişirse?", "Düğünden bir hafta önce kesin sayıyı bildirmeniz yeterli. Masalar buna göre kurulur."],
    ["Kına ve nikâh aynı yerde olur mu?", "Olur. İki ayrı gün ya da aynı hafta için birlikte teklif hazırlanır."],
    ["Harem selamlık düzeni kurulabilir mi?", "Kurulabilir. Salon ikiye ayrılır ya da avlu ve salon birlikte kullanılır."]
  ],

  yol: [
    ["Arabayla", "Deneme Caddesi üzerinde, girişte büyük taş kemeri göreceksiniz. Gelin arabası kemerin altına kadar girer."],
    ["Otopark", "Salonun arkasında yaklaşık 150 araçlık açık otopark var. Düğün günlerinde kapıda görevli yönlendirir."],
    ["Servisle", "Şehir merkezinden gelecek misafirler için servis ayarlanabilir, teklifte yazılır."],
    ["Erişim", "Giriş düzayaktır. Salon ve avlu tekerlekli sandalye ile gezilebilir."]
  ],

  saatler: [
    { gun: "Hafta içi", saat: "10.00 ile 19.00" },
    { gun: "Cumartesi", saat: "10.00 ile 17.00" },
    { gun: "Pazar", saat: "Randevuyla" }
  ]
};
