/* Müşteri işinde önce bu dosya doldurulur. Dut Altı Lokantası kurgudur. */
/* İşletme adı ve şehir index.html içindeki title, description ve og: etiketlerinde de sabit yazılı. */
window.AYAR = {
  ornek: true,                       // gerçek müşteride false yapın
  vitrin: "/hizmetler/web-sitesi/#ornekler",
  istek: "/hizmetler/web-sitesi/#contact",
  hazirlayan: "Harun Reşit Karaca",

  ad: "Dut Altı Lokantası",
  telefon: "+90 500 000 00 00",
  whatsapp: "905000000000",          // ülke koduyla, yalnız rakam
  eposta: "masa@ornek.example",
  adres: "Örnek Mahallesi, Deneme Caddesi No: 7, Amasya",
  harita: "",                        // Google Haritalar paylaşım bağlantısı; boşsa adres aranır

  // gun: 1 Pazartesi ... 7 Pazar. Kapalı günde ac ve kapa boş. Gece yarısını geçen kapanış "01.00" yazılır.
  saatler: [
    { gun: 1, ac: "", kapa: "" },
    { gun: 2, ac: "09.00", kapa: "22.00" },
    { gun: 3, ac: "09.00", kapa: "22.00" },
    { gun: 4, ac: "09.00", kapa: "22.00" },
    { gun: 5, ac: "09.00", kapa: "23.30" },
    { gun: 6, ac: "09.00", kapa: "23.30" },
    { gun: 7, ac: "09.00", kapa: "21.00" }
  ],

  mutfak: "Ev yemekleri ve ızgara",
  gorunum: "ahsap",                  // masa: "ahsap" ya da "ortu"
  paket: true,                       // paket sipariş alınmıyorsa false
  paketKosulu: "Paket servis yakın mahallelere yapılır. Süreyi mesajınıza dönünce söyleriz.",
  enKisi: 8,                         // 1 ile 8 arası; daha kalabalık için telefon
  fiyatOrnek: false,                 // true: sayfada "örnek fiyat" yazar

  // İsteğe bağlı: liste boşsa gösterilmez
  gununYemegi: [
    { ad: "Güveçte kuru fasulye", aciklama: "Ocakta ağır ağır pişer, yanında pilav.", fiyat: 190, cizim: "guvec" }
  ],

  // cizim: tabak (genel), corba, guvec, sahan, izgara, balik, pide, lahmacun, meze, salata, ekmek, kahvalti, tatli, sutlac, cay, kahve, ayran
  // fiyat boş bırakılırsa ("") yazılmaz ve toplam hesaplanmaz
  yemekler: [
    { bolum: "Kahvaltı", ad: "Serpme kahvaltı", aciklama: "Peynir, zeytin, yumurta, domates, salatalık. Kişi başı.", fiyat: 320, cizim: "kahvalti", aci: false, etsiz: true },
    { bolum: "Kahvaltı", ad: "Sahanda menemen", aciklama: "Domates, biber ve yumurta, bakır sahanda.", fiyat: 160, cizim: "sahan", aci: false, etsiz: true },
    { bolum: "Başlangıç", ad: "Mercimek çorbası", aciklama: "Limonla gelir.", fiyat: 90, cizim: "corba", aci: false, etsiz: true },
    { bolum: "Başlangıç", ad: "Karışık meze", aciklama: "Acılı ezme, haydari, humus.", fiyat: 180, cizim: "meze", aci: true, etsiz: true },
    { bolum: "Başlangıç", ad: "Çoban salata", aciklama: "Domates, salatalık, biber, soğan, maydanoz.", fiyat: 120, cizim: "salata", aci: false, etsiz: true },
    { bolum: "Başlangıç", ad: "Ekmek sepeti", aciklama: "Fırından dilim ekmek.", fiyat: 30, cizim: "ekmek", aci: false, etsiz: true },
    { bolum: "Izgara ve fırın", ad: "Karışık ızgara", aciklama: "Adana, tavuk şiş, pirzola, közlenmiş biber ve domates.", fiyat: 480, cizim: "izgara", aci: true, etsiz: false },
    { bolum: "Izgara ve fırın", ad: "Levrek ızgara", aciklama: "Roka ve limonla.", fiyat: 420, cizim: "balik", aci: false, etsiz: false },
    { bolum: "Izgara ve fırın", ad: "Kıymalı pide", aciklama: "Taş fırında, tereyağlı.", fiyat: 220, cizim: "pide", aci: false, etsiz: false },
    { bolum: "Izgara ve fırın", ad: "Lahmacun", aciklama: "Maydanoz ve limonla, iki adet.", fiyat: 160, cizim: "lahmacun", aci: true, etsiz: false },
    { bolum: "Tatlı ve içecek", ad: "Fıstıklı baklava", aciklama: "Üç dilim.", fiyat: 170, cizim: "tatli", aci: false, etsiz: true },
    { bolum: "Tatlı ve içecek", ad: "Fırın sütlaç", aciklama: "Üstü kızarmış.", fiyat: 120, cizim: "sutlac", aci: false, etsiz: true },
    { bolum: "Tatlı ve içecek", ad: "Ayran", aciklama: "Bol köpüklü.", fiyat: 45, cizim: "ayran", aci: false, etsiz: true },
    { bolum: "Tatlı ve içecek", ad: "Çay", aciklama: "İnce belli bardakta.", fiyat: 25, cizim: "cay", aci: false, etsiz: true },
    { bolum: "Tatlı ve içecek", ad: "Türk kahvesi", aciklama: "Lokumla.", fiyat: 80, cizim: "kahve", aci: false, etsiz: true }
  ],

  bilgiler: [
    { baslik: "Park yeri", metin: "Binanın yanındaki açık alana park edebilirsiniz." },
    { baslik: "Çocuk sandalyesi", metin: "Vardır. Mesajınızda kaç tane gerektiğini yazın." },
    { baslik: "Alkol", metin: "Alkollü içecek servisi yoktur." },
    { baslik: "Ödeme", metin: "Nakit ve banka kartı ile ödeyebilirsiniz." }
  ]
};
