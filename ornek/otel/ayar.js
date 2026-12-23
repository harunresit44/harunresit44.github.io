/* İşletme bilgileri. Müşteri işinde önce bu dosya doldurulur. */
(function () {
  "use strict";

  /* Yalnız örnek için: dolu günler her açılışta bugüne göre kurulur.
     Gerçek sitede "2027-07-14" biçiminde sabit tarih yazılır. */
  function gun(n) {
    var d = new Date();
    d.setDate(d.getDate() + n);
    function iki(x) { return (x < 10 ? "0" : "") + x; }
    return d.getFullYear() + "-" + iki(d.getMonth() + 1) + "-" + iki(d.getDate());
  }

  window.AYAR = {
    ornek: true,                      // gerçek sitede false
    vitrin: "/hizmetler/web-sitesi/#ornekler",
  istek: "/hizmetler/web-sitesi/#contact",
  hazirlayan: "Harun Reşit Karaca",
    ad: "Göl Evleri",
    tanim: "Göl kıyısında dört ahşap ev.",
    telefon: "+90 500 000 00 00",
    whatsapp: "905000000000",
    eposta: "merhaba@ornek.example",
    adres: "Örnek Mahallesi, Kıyı Yolu No: 1",
    harita: "",                       // boşsa adresle harita araması açılır
    saatler: "Her gün 09.00 ile 21.00 arası yazabilirsiniz.",

    girisSaati: "14.00",
    cikisSaati: "11.00",
    enAzGece: 2,
    ayIleri: 12,                      // takvim kaç ay sonrasına kadar açık
    paraBirimi: "TL",

    /* Manzara dört ev çizer; sıra soldan sağa: üçgen çatılı, verandalı, iki katlı, eğik çatılı.
       dolu: her kayıt bir rezervasyon. Çıkış günü yeniden giriş alınabilir. */
    evler: [
      { ad: "Sazlık Evi", kisi: 2, yatak: "Asma katta bir çift kişilik yatak",
        ozellik: "Ön cephe tavana kadar cam, yataktan göl görünür.", fiyat: 4200,
        dolu: [{ giris: gun(3), cikis: gun(6) }, { giris: gun(16), cikis: gun(18) }, { giris: gun(34), cikis: gun(38) }] },
      { ad: "İskele Evi", kisi: 3, yatak: "Bir çift kişilik yatak, bir sedir",
        ozellik: "Verandası iskelenin başında, suya on adım.", fiyat: 4800,
        dolu: [{ giris: gun(1), cikis: gun(3) }, { giris: gun(7), cikis: gun(11) }, { giris: gun(24), cikis: gun(27) }] },
      { ad: "Çınar Evi", kisi: 5, yatak: "Üstte iki oda: bir çift kişilik, üç tek kişilik yatak",
        ozellik: "İki katlı, aşağıda odun sobası ve uzun masa.", fiyat: 6900,
        dolu: [{ giris: gun(5), cikis: gun(9) }, { giris: gun(20), cikis: gun(23) }] },
      { ad: "Yamaç Evi", kisi: 4, yatak: "Bir çift kişilik yatak, bir ranza",
        ozellik: "Boydan boya pencere ve küçük bir çalışma masası.", fiyat: 5600,
        dolu: [{ giris: gun(2), cikis: gun(4) }, { giris: gun(12), cikis: gun(15) }] }
    ],

    /* Manzaranın altında saate göre yazan cümle. "saat" ondalık: 7.5 = 07.30 */
    gun: [
      { saat: 6,     metin: "Gün ağarır, gölün üstü sisle kaplıdır." },
      { saat: 7.25,  metin: "Sis kalkar, kahvaltı sepeti kapıya gelir." },
      { saat: 9,     metin: "Verandada ikinci çay; su henüz dümdüz." },
      { saat: 10.5,  metin: "Kayık iskeleden çözülür, isteyen kürek çeker." },
      { saat: 12.5,  metin: "Güneş tepede. İskelenin ucundan göle girme vakti." },
      { saat: 14,    metin: "Giriş saati: anahtar masanın üstünde, soba hazır." },
      { saat: 15.5,  metin: "Orman yolunda bir saatlik yürüyüşe çıkılır." },
      { saat: 18,    metin: "Işık yatar, karşı dağlar leylak rengine döner." },
      { saat: 19.25, metin: "Gün batar. Sofra verandaya kurulur." },
      { saat: 21,    metin: "İskelede ateş yanar." },
      { saat: 22.5,  metin: "Ateş küllenir, pencereler tek tek söner." },
      { saat: 23.5,  metin: "Yalnız kurbağalar ve gölün sesi kalır." }
    ],

    bilgiler: [
      { baslik: "Giriş ve çıkış", metin: "Giriş 14.00'ten sonra, çıkış en geç 11.00. Daha geç geleceksiniz önceden haber verin, anahtarı bırakalım." },
      { baslik: "Evcil hayvan", metin: "Küçük ve orta boy köpekler ile kediler kabul edilir. Rezervasyon sırasında söylemeniz yeterli." },
      { baslik: "Isınma", metin: "Her evde odun sobası ve elektrikli ısıtıcı var. İlk sepet odun fiyata dahildir." },
      { baslik: "Ulaşım", metin: "Son iki kilometre stabilize yoldur, binek araçla çıkılır. Kışın zincir bulundurun." },
      { baslik: "Kahvaltı", metin: "Sabah sepetle kapıya bırakılır. Akşam yemeği için mutfak sizindir." },
      { baslik: "Ödeme ve onay", metin: "Rezervasyon, biz onaylayıp kapora alındığında kesinleşir. Sitede ödeme alınmaz." }
    ]
  };
})();
