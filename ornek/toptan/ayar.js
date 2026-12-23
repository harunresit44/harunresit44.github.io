/* Müşteri işinde önce bu dosya doldurulur.
   Her yazı iki dilde durur: { tr: "...", en: "..." } ya da metin.tr / metin.en.
   Ortak alanlar (ad, telefon, whatsapp, eposta, adres) düz yazıdır, temel.js öyle okur.

   GERÇEK SİTEDE: sertifikalar, kuruluş yılı, ihracat yapılan ülkeler ve tesis kapasitesi
   yalnız belgeyle doğrulanabiliyorsa yazılır. index.html içinde yerleri yorumla belli. */
window.AYAR = {
  ornek: true,
  vitrin: "/hizmetler/web-sitesi/#ornekler",
  istek: "/hizmetler/web-sitesi/#contact",
  hazirlayan: "Harun Reşit Karaca",

  ad: "Şirehan Kuru Meyve",
  telefon: "+90 500 000 00 00",
  whatsapp: "905000000000",
  eposta: "satis@ornek.example",
  adres: "Örnek Mahallesi, Deneme Sanayi Caddesi No: 8, Malatya",
  harita: "",

  // palet: araca sığan yaklaşık palet sayısı (100 x 120 cm palet). sira: tabandaki sütun sayısı
  araclar: [
    { id: "k20", palet: 10, boy: 5.9,  ad: { tr: "20' konteyner", en: "20' container" } },
    { id: "k40", palet: 21, boy: 12.0, ad: { tr: "40' konteyner", en: "40' container" } },
    { id: "tir", palet: 26, boy: 13.6, ad: { tr: "Tır", en: "Truck" } }
  ],

  // kg: bir kolinin net ağırlığı, palet: bir palete yaklaşık koli sayısı
  ambalajlar: [
    { id: "k10", kg: 10, palet: 80,  ad: { tr: "10 kg koli", en: "10 kg carton" } },
    { id: "k5",  kg: 5,  palet: 160, ad: { tr: "5 kg koli", en: "5 kg carton" } },
    { id: "p200", kg: 5, palet: 120, ad: { tr: "200 g paket (kolide 25)", en: "200 g packs (25 per carton)" } }
  ],

  // renk: koli etiketi. hasat: toplandığı aylar (1-12). hazir: yeni mahsulün yüklemeye hazır olduğu ay
  urunler: [
    { id: "gun", renk: "#c4561a", yazi: "#ffffff",
      ad: { tr: "Gün kurusu kayısı", en: "Sun-dried apricots" }, kisa: { tr: "Gün kurusu", en: "Sun-dried" },
      metin: { tr: "Güneşte kurutulur, kükürt kullanılmaz. Koyu kahve rengi ve yoğun tadı bundandır.", en: "Dried in the sun without sulphur, which gives the deep brown colour and concentrated taste." },
      foto: "/ornek/kayisi/img/gun.webp", hasat: [6, 7], hazir: 8,
      boyAd: { tr: "Boy (kilodaki adet, yaklaşık)", en: "Size (pieces per kg, approx.)" },
      boylar: [ { tr: "1 numara, 101-120", en: "No. 1, 101-120" }, { tr: "2 numara, 121-140", en: "No. 2, 121-140" }, { tr: "3 numara, 141-160", en: "No. 3, 141-160" }, { tr: "4 numara, 161-180", en: "No. 4, 161-180" } ] },
    { id: "sari", renk: "#f2ae12", yazi: "#1c1406",
      ad: { tr: "Sarı kayısı", en: "Sulphured apricots" }, kisa: { tr: "Sarı kayısı", en: "Sulphured" },
      metin: { tr: "Kükürtlenip kurutulur, parlak turuncu rengini korur.", en: "Treated with sulphur before drying, so the bright orange colour is kept." },
      foto: "/ornek/kayisi/img/sari.webp", hasat: [6, 7], hazir: 8,
      boyAd: { tr: "Boy (kilodaki adet, yaklaşık)", en: "Size (pieces per kg, approx.)" },
      boylar: [ { tr: "1 numara, 101-120", en: "No. 1, 101-120" }, { tr: "2 numara, 121-140", en: "No. 2, 121-140" }, { tr: "3 numara, 141-160", en: "No. 3, 141-160" }, { tr: "4 numara, 161-180", en: "No. 4, 161-180" } ] },
    { id: "dut", renk: "#2c8a76", yazi: "#ffffff",
      ad: { tr: "Dut kurusu", en: "Dried mulberries" }, kisa: { tr: "Dut kurusu", en: "Mulberries" },
      metin: { tr: "Beyaz dut, serin ve gölge yerde kurutulur. Kuruyemiş karışımlarına da gider.", en: "White mulberries dried until chewy. Also used in trail mixes." },
      hasat: [6, 7], hazir: 8,
      boyAd: { tr: "Seçim", en: "Grade" },
      boylar: [ { tr: "Seçme iri", en: "Selected large" }, { tr: "Karışık boy", en: "Mixed size" } ] },
    { id: "ceviz", renk: "#5d3b22", yazi: "#ffffff",
      ad: { tr: "Ceviz içi", en: "Walnut kernels" }, kisa: { tr: "Ceviz içi", en: "Walnuts" },
      metin: { tr: "Kabuğundan ayrılmış, renk ve parça boyuna göre seçilmiş iç ceviz.", en: "Shelled kernels, sorted by colour and piece size." },
      hasat: [9, 10], hazir: 10,
      boyAd: { tr: "Kırım", en: "Cut" },
      boylar: [ { tr: "Kelebek (bütün yarım)", en: "Halves" }, { tr: "Çeyrek", en: "Quarters" }, { tr: "Kırık", en: "Pieces" } ] },
    { id: "badem", renk: "#b23a48", yazi: "#ffffff",
      ad: { tr: "Badem", en: "Almonds" }, kisa: { tr: "Badem", en: "Almonds" },
      metin: { tr: "Zarı üzerinde iç badem. Boyuna göre elenir.", en: "Natural skin-on almond kernels, screened by size." },
      hasat: [8, 9], hazir: 9,
      boyAd: { tr: "Boy", en: "Size" },
      boylar: [ { tr: "İri", en: "Large" }, { tr: "Orta", en: "Medium" } ] },
    { id: "pestil", renk: "#4c3470", yazi: "#ffffff",
      ad: { tr: "Cevizli pestil", en: "Fruit leather with walnuts" }, kisa: { tr: "Cevizli pestil", en: "Pestil" },
      metin: { tr: "Dut pestiline ceviz sarılır. Rulo ya da dilim olarak paketlenir.", en: "Mulberry fruit leather rolled around walnuts, packed as rolls or slices." },
      hasat: [8, 9, 10], hazir: 9,
      boyAd: { tr: "Kesim", en: "Cut" },
      boylar: [ { tr: "Rulo", en: "Rolls" }, { tr: "Dilim", en: "Slices" } ] }
  ],

  // Açılışta araçta duran örnek yük: urun, boy sırası, ambalaj, koli (20' konteynere göre)
  ornekYuk: [ ["gun", 0, "k10", 280], ["sari", 1, "k5", 320], ["ceviz", 0, "k10", 40] ],

  // Varış seçenekleri. Bunlar ziyaretçinin seçeceği yerlerdir, "ihracat yaptığımız ülkeler" değildir.
  iller: ["İstanbul", "Ankara", "İzmir", "Antalya", "Adana", "Bursa", "Konya", "Gaziantep", "Kayseri", "Mersin", "Kocaeli", "Diyarbakır", "Samsun", "Trabzon", "Eskişehir"],
  ulkeler: [
    { tr: "Almanya", en: "Germany" }, { tr: "Fransa", en: "France" }, { tr: "Hollanda", en: "Netherlands" }, { tr: "Birleşik Krallık", en: "United Kingdom" },
    { tr: "İtalya", en: "Italy" }, { tr: "İspanya", en: "Spain" }, { tr: "Polonya", en: "Poland" }, { tr: "Rusya", en: "Russia" },
    { tr: "Amerika Birleşik Devletleri", en: "United States" }, { tr: "Kanada", en: "Canada" }, { tr: "Brezilya", en: "Brazil" },
    { tr: "Birleşik Arap Emirlikleri", en: "United Arab Emirates" }, { tr: "Suudi Arabistan", en: "Saudi Arabia" }, { tr: "Irak", en: "Iraq" },
    { tr: "Japonya", en: "Japan" }, { tr: "Çin", en: "China" }, { tr: "Avustralya", en: "Australia" }
  ],

  metin: {
    tr: {
      sayfaBaslik: "Şirehan Kuru Meyve (örnek toptan ve ihracat firması sitesi) | Harun Reşit Karaca",
      sayfaTanim: "Harun Reşit Karaca'nın hazırladığı örnek toptan satış ve ihracat sitesi. Şirehan Kuru Meyve gerçek bir işletme değildir.",
      atla: "İçeriğe geç", nYuk: "Yükünü hazırla", nUrun: "Ürünler", nSurec: "Bahçeden sevkiyata", nTakvim: "Hasat takvimi", nNumune: "Numune", nIletisim: "İletişim",
      teklifIste: "Teklif iste", bolumler: "Sayfa bölümleri", dilSec: "Dil seçimi",
      h1: "Yükünüzü hazırlayın, teklifini isteyin.",
      giris: "Malatya'dan toptan kayısı, kuruyemiş ve pestil. Ürünü seçin, koli ekleyin, paletlerin araca dizilişini görün.",
      aracSec: "Araç", sahneAd: "Araca dizilen paletlerin çizimi",
      tKg: "Net ağırlık", tKoli: "Koli", tPalet: "Palet", tDolu: "Doluluk",
      kaba: "Hesap yaklaşıktır: 100 x 120 cm palet, paletinde 80 adet 10 kg koli. Kesin yükleme planı teklifle gelir.",
      urunSec: "Ürün", ambalajSec: "Ambalaj", adet: "Koli adedi", koli: "koli", paletDugme: "1 palet ekle", paletCikar: "1 palet çıkar",
      cikar1: "1 koli çıkar", cikar10: "10 koli çıkar", ekle1: "1 koli ekle", ekle10: "10 koli ekle",
      doldur: "Kalan yeri bununla doldur", yukListesi: "Araçtaki yük", bos: "Araç boş. Bir ürün seçip koli ekleyin.",
      temizle: "Aracı boşalt", kaldir: "Kaldır", yakin: "Seçtiğiniz ürünün paleti",
      yakinBos: "Koli ekleyince palet burada kurulur", tamPalet: "{n} tam palet", artanPalet: "son palette {n} koli", varisYok: "Teklif için varış yerini seçin ya da yazın.",
      sigan: "Yük {arac} içine sığıyor. Kalan yer yaklaşık {n} palet.", tam: "{arac} doldu.", yerDoldu: "Palet yerleri doldu. Son paletlerin üstünde koli için yer var.",
      tasan: "{n} palet sığmıyor. İkinci bir araç ya da daha büyüğü gerekir.",
      devam: "Varışı seçin ve teklif isteyin",
      tBaslik: "Nereye gidecek?", tAlt: "Varış yerini seçin, mesajınız hazırlansın.",
      yurtIci: "Yurt içi", yurtDisi: "Yurt dışı", varisTur: "Varış türü", il: "İl", ulke: "Ülke", sec: "Seçin", diger: "Listede yok, ben yazayım", digerYaz: "Varış yeri",
      firma: "Firma adı", kisi: "Adınız", not: "Notunuz", istege: "(isterseniz)",
      mesajBaslik: "Gönderilecek teklif isteği", mesajDili: "Mesaj dili",
      wa: "WhatsApp'ta gönder", ep: "E-posta ile gönder", kopyala: "Metni kopyala", kopyalandi: "Metin kopyalandı.", kopyalanmadi: "Kopyalanamadı, metni elle seçin.",
      yukYok: "Önce araca en az bir koli ekleyin.",
      uBaslik: "Ürünler", uAlt: "Altı ürün, hepsi aynı yüke girebilir. Boy, hasat zamanı ve ambalaj bilgisi her ürünün altında.",
      hasat: "Hasat", hazirAy: "Yeni mahsul", ambalaj: "Ambalaj", yukeEkle: "Yüke 1 palet ekle", eklendi: "1 palet eklendi: {urun}",
      sBaslik: "Bahçeden sevkiyata", sAlt: "Kayısının yolu. Diğer ürünlerde kurutma ve ayırma adımları ürüne göre değişir.",
      tkBaslik: "Hangi ayda ne hazır?", tkAlt: "Kuru ürün yıl boyu depodan yüklenir. Yeni mahsul, işaretli aydan itibaren çıkar.",
      tkHasat: "Hasat", tkYeni: "Yeni mahsul hazır", tkDepo: "Depodan yükleme", tkSimdi: "Bu ay", tkUrun: "Ürün",
      nBaslik: "Önce numune isteyin", nAlt: "Büyük sipariş vermeden ürünü elinize alın. Hangilerini görmek istediğinizi işaretleyin.",
      nUrunler: "Numune istenen ürünler", nAdres: "Şehir ve ülke", nGonder: "Numune isteğini hazırla", nHata: "En az bir ürün işaretleyin.", nAdresHata: "Numunenin gideceği şehri yazın.",
      nOnizle: "Numune isteği",
      iBaslik: "İletişim", adresBaslik: "Adres", saatBaslik: "Çalışma saatleri", saat1: "Pazartesi-Cuma 08.30-18.00", saat2: "Cumartesi 08.30-13.00",
      ara: "Telefonla ara", eposta: "E-posta yaz", harita: "Haritada aç",
      gizli: "Bu sayfa bilgi toplamaz ve saklamaz. Mesaj, siz gönderirseniz kendi uygulamanızdan gider.",
      ornTel: "Gerçek sitede telefon araması başlar.", ornEposta: "Gerçek sitede e-posta penceresi açılır.", ornHarita: "Gerçek sitede haritada yol tarifi açılır.",
      ornWa: "Gerçek sitede WhatsApp bu teklif isteğiyle açılır.", ornMail: "Gerçek sitede e-posta penceresi bu metinle açılır.",
      bant: "Örnek çalışma. Şirehan Kuru Meyve gerçek bir işletme değildir. Siteyi Harun Reşit Karaca hazırladı.", bantDiger: "Diğer örnekler", bantIstek: "Böyle bir site istiyorum", bantAd: "Bu bir örnek sitedir",
      altyazi1: "Sergide kayısı", bahceAlt: "Dalında olgunlaşan kayısılar", gunAlt: "Koyu kahverengi gün kurusu kayısılar", sariAlt: "Parlak turuncu sarı kayısılar", ciz: "{urun} çizimi"
    },
    en: {
      sayfaBaslik: "Şirehan Dried Fruit (sample wholesale and export company website) | Harun Reşit Karaca",
      sayfaTanim: "A sample wholesale and export website by Harun Reşit Karaca. Şirehan Kuru Meyve is not a real business.",
      atla: "Skip to content", nYuk: "Build your load", nUrun: "Products", nSurec: "Orchard to shipment", nTakvim: "Harvest calendar", nNumune: "Samples", nIletisim: "Contact",
      teklifIste: "Request a quote", bolumler: "Page sections", dilSec: "Language",
      h1: "Build your load, then ask for a price.",
      giris: "Wholesale apricots, nuts and fruit leather from Malatya, Turkey. Pick a product, add cartons and watch the pallets go in.",
      aracSec: "Vehicle", sahneAd: "Drawing of pallets being loaded into the vehicle",
      tKg: "Net weight", tKoli: "Cartons", tPalet: "Pallets", tDolu: "Space used",
      kaba: "Figures are estimates: 100 x 120 cm pallets holding 80 cartons of 10 kg each. The exact loading plan comes with the quote.",
      urunSec: "Product", ambalajSec: "Packaging", adet: "Number of cartons", koli: "cartons", paletDugme: "Add 1 pallet", paletCikar: "Remove 1 pallet",
      cikar1: "Remove 1 carton", cikar10: "Remove 10 cartons", ekle1: "Add 1 carton", ekle10: "Add 10 cartons",
      doldur: "Fill the rest with this", yukListesi: "Your load", bos: "The vehicle is empty. Pick a product and add cartons.",
      temizle: "Empty the vehicle", kaldir: "Remove", yakin: "Pallet of the selected product",
      yakinBos: "Add cartons and the pallet is built here", tamPalet: "full pallets: {n}", artanPalet: "last pallet: {n} {koli}", varisYok: "Choose or type a destination first.",
      sigan: "Your load fits in the {arac}. Pallet places left: {n}.", tam: "The {arac} is full.", yerDoldu: "All pallet places are taken. The last pallets still have room for cartons.",
      tasan: "Pallets that do not fit: {n}. You need a second or a larger vehicle.",
      devam: "Choose destination and request a quote",
      tBaslik: "Where is it going?", tAlt: "Choose the destination and your message is written for you.",
      yurtIci: "Within Turkey", yurtDisi: "Abroad", varisTur: "Destination type", il: "City", ulke: "Country", sec: "Select", diger: "Not listed, I will type it", digerYaz: "Destination",
      firma: "Company", kisi: "Your name", not: "Note", istege: "(optional)",
      mesajBaslik: "Your quote request", mesajDili: "Message language",
      wa: "Send on WhatsApp", ep: "Send by email", kopyala: "Copy text", kopyalandi: "Text copied.", kopyalanmadi: "Could not copy, please select the text.",
      yukYok: "Add at least one carton to the vehicle first.",
      uBaslik: "Products", uAlt: "Six products, and they can share one load. Sizes, harvest months and packaging are listed for each.",
      hasat: "Harvest", hazirAy: "New crop", ambalaj: "Packaging", yukeEkle: "Add 1 pallet to load", eklendi: "1 pallet added: {urun}",
      sBaslik: "From orchard to shipment", sAlt: "This is the apricot's route. Drying and sorting differ for the other products.",
      tkBaslik: "What is ready when?", tkAlt: "Dried goods ship from stock all year. The new crop ships from the marked month.",
      tkHasat: "Harvest", tkYeni: "New crop ready", tkDepo: "Ships from stock", tkSimdi: "This month", tkUrun: "Product",
      nBaslik: "Ask for samples first", nAlt: "Hold the product in your hand before a large order. Tick what you would like to see.",
      nUrunler: "Products to sample", nAdres: "City and country", nGonder: "Prepare sample request", nHata: "Tick at least one product.", nAdresHata: "Enter the city the samples should go to.",
      nOnizle: "Sample request",
      iBaslik: "Contact", adresBaslik: "Address", saatBaslik: "Opening hours", saat1: "Monday-Friday 08.30-18.00", saat2: "Saturday 08.30-13.00",
      ara: "Call us", eposta: "Email us", harita: "Open in maps",
      gizli: "This page does not collect or store anything. Your message leaves from your own app, only if you send it.",
      ornTel: "On a live site this starts a phone call.", ornEposta: "On a live site this opens your email app.", ornHarita: "On a live site this opens directions.",
      ornWa: "On a live site WhatsApp opens with this quote request.", ornMail: "On a live site your email app opens with this text.",
      bant: "Sample work. Şirehan Kuru Meyve is not a real business. Site made by Harun Reşit Karaca.", bantDiger: "Other samples", bantIstek: "I want a site like this", bantAd: "This is a sample site",
      altyazi1: "Apricots drying", bahceAlt: "Apricots ripening on the branch", gunAlt: "Dark brown sun-dried apricots", sariAlt: "Bright orange sulphured apricots", ciz: "Drawing of {urun}"
    }
  },

  // Sıralı anlatım: gerçek iş akışı
  surec: [
    { baslik: { tr: "Bahçede toplanır", en: "Picked in the orchard" }, metin: { tr: "Kayısı olgunlaşınca haziran ve temmuzda toplanır, aynı gün sergiye alınır.", en: "Ripe apricots are picked in June and July and go to the drying ground the same day." } },
    { baslik: { tr: "Kurutulur", en: "Dried" }, metin: { tr: "Sarı kayısı kükürtlenip, gün kurusu doğrudan güneşe serilerek kurutulur. Çekirdekler bu arada çıkarılır.", en: "Sulphured fruit is treated first; sun-dried fruit goes straight into the sun. Stones are removed along the way." } },
    { baslik: { tr: "Seçilir ve boylanır", en: "Sorted and sized" }, metin: { tr: "Yıkanır, yabancı madde ve bozuk tane ayrılır, kilodaki adede göre boylara bölünür.", en: "Washed, cleared of foreign matter and damaged pieces, then graded by pieces per kilo." } },
    { baslik: { tr: "Paketlenir", en: "Packed" }, metin: { tr: "İstediğiniz koli ya da paket boyunda hazırlanır, her koliye parti numarası yazılır.", en: "Packed in the carton or pack size you choose, with a lot number on every carton." } },
    { baslik: { tr: "Yüklenir", en: "Loaded" }, metin: { tr: "Koliler palete dizilip sarılır, tıra ya da konteynere yüklenir ve evraklarıyla yola çıkar.", en: "Cartons are stacked, wrapped, loaded into the truck or container and leave with their papers." } }
  ]
};
