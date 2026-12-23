/* Müşteri işinde önce bu dosya doldurulur.
   Mevzuat notu: veteriner hekimlik tanıtımında fiyat, kampanya, sonuç vaadi, "en iyi" gibi
   ifadeler ve hasta sahibi yorumu kullanmayın. Yayından önce bağlı olunan odanın görüşünü alın.
   Klinik adı index.html içindeki title ve description satırlarında da yazılıdır. */
window.AYAR = {
  ornek: true,
  vitrin: "/hizmetler/web-sitesi/#ornekler",
  istek: "/hizmetler/web-sitesi/#contact",
  hazirlayan: "Harun Reşit Karaca",

  ad: "Pati Durağı Veteriner Kliniği",
  telefon: "+90 500 000 00 00",
  whatsapp: "905000000000",
  eposta: "randevu@ornek.example",
  adres: "Örnek Mahallesi, Deneme Sokak No: 8, Zemin Kat, Malatya",
  harita: "",

  // gun: 1 Pazartesi ... 7 Pazar. Kapalı günde ac ve kapa boş bırakılır.
  saatler: [
    { gun: 1, ac: "09.00", kapa: "19.00" },
    { gun: 2, ac: "09.00", kapa: "19.00" },
    { gun: 3, ac: "09.00", kapa: "19.00" },
    { gun: 4, ac: "09.00", kapa: "19.00" },
    { gun: 5, ac: "09.00", kapa: "19.00" },
    { gun: 6, ac: "10.00", kapa: "16.00" },
    { gun: 7, ac: "", kapa: "" }
  ],

  /* İlk ekran. Her bölgede "gozlem": gözle görülen davranışlar (teşhis yazmayın, acil belirti koymayın).
     Metinler mesajda küçük harfle "Son günlerde ..." cümlesine eklenir.
     yer: işaretin 600 x 640'lık çizimdeki yeri. ses: dokununca çıkan balon. */
  turler: [
    { kod: "kedi", ad: "Kedi", benim: "kedim", ornekAd: "Pamuk", bolgeler: [
      { kod: "kulak", ad: "Kulak", yer: [178, 82], ses: "Pıt pıt", gozlem: ["Kulağını kaşıyor", "Başını sık sık sallıyor", "Kulağına dokundurmuyor"] },
      { kod: "goz", ad: "Göz", yer: [400, 205], ses: "Kırp kırp", gozlem: ["Gözü sulanıyor", "Gözünü kısıyor", "Gözünde çapak oluyor"] },
      { kod: "agiz", ad: "Ağız ve diş", yer: [392, 302], ses: "Miyav", gozlem: ["Ağzı kötü kokuyor", "Mama yerken zorlanıyor", "Ağzından salya akıyor"] },
      { kod: "karin", ad: "Karın", yer: [300, 440], ses: "Gurr", gozlem: ["İştahı azaldı", "Ara sıra kusuyor", "Kum kabı düzeni değişti"] },
      { kod: "pati", ad: "Pati", yer: [338, 566], ses: "Hop", gozlem: ["Topallıyor", "Patisini sürekli yalıyor", "Tırnakları uzadı"] },
      { kod: "tuy", ad: "Tüy ve deri", yer: [190, 440], ses: "Mırrr", gozlem: ["Tüyleri dökülüyor", "Durmadan kaşınıyor", "Derisinde kızarıklık var"] }
    ] },
    { kod: "kopek", ad: "Köpek", benim: "köpeğim", ornekAd: "Karabaş", bolgeler: [
      { kod: "kulak", ad: "Kulak", yer: [146, 210], ses: "Şlap şlap", gozlem: ["Kulağını kaşıyor", "Başını sık sık sallıyor", "Kulağı kötü kokuyor"] },
      { kod: "goz", ad: "Göz", yer: [398, 195], ses: "Kırp kırp", gozlem: ["Gözü sulanıyor", "Gözünü ovuşturuyor", "Gözünde çapak oluyor"] },
      { kod: "agiz", ad: "Ağız ve diş", yer: [394, 326], ses: "Hav", gozlem: ["Ağzı kötü kokuyor", "Sert şeyleri çiğnemiyor", "Ağzından normalden çok salya akıyor"] },
      { kod: "karin", ad: "Karın", yer: [300, 448], ses: "Hıhı", gozlem: ["İştahı azaldı", "Ara sıra kusuyor", "Dışkısı yumuşadı"] },
      { kod: "pati", ad: "Pati", yer: [342, 568], ses: "Çak", gozlem: ["Topallıyor", "Patisini sürekli yalıyor", "Tırnakları uzadı"] },
      { kod: "tuy", ad: "Tüy ve deri", yer: [186, 470], ses: "Fırt fırt", gozlem: ["Tüyleri dökülüyor", "Durmadan kaşınıyor", "Derisinde kızarıklık var"] }
    ] },
    { kod: "kus", ad: "Kuş", benim: "kuşum", ornekAd: "Limon", bolgeler: [
      { kod: "kulak", ad: "Kanat", yer: [190, 360], ses: "Pır pır", gozlem: ["Bir kanadını sarkıtıyor", "Uçmak istemiyor", "Kanadını açarken zorlanıyor"] },
      { kod: "goz", ad: "Göz", yer: [382, 160], ses: "Kırp", gozlem: ["Gözünü kapalı tutuyor", "Gözü sulanıyor", "Gözünün çevresi şişmiş görünüyor"] },
      { kod: "agiz", ad: "Gaga", yer: [352, 250], ses: "Cik!", gozlem: ["Gagası uzadı", "Yemini döküyor ama yemiyor", "Gagasının üstü pullandı"] },
      { kod: "karin", ad: "Karın", yer: [300, 390], ses: "Cik cik", gozlem: ["Yemi azalttı", "Dışkısının görünüşü değişti", "Su içmesi arttı"] },
      { kod: "pati", ad: "Ayak", yer: [338, 500], ses: "Tık tık", gozlem: ["Tek ayağını basmıyor", "Tünekte dengede zor duruyor", "Tırnakları uzadı"] },
      { kod: "tuy", ad: "Tüy", yer: [236, 108], ses: "Fırrr", gozlem: ["Tüyleri kabarık duruyor", "Tüylerini yoluyor", "Tüy döküyor"] }
    ] },
    { kod: "tavsan", ad: "Tavşan", benim: "tavşanım", ornekAd: "Pofuduk", bolgeler: [
      { kod: "kulak", ad: "Kulak", yer: [214, 62], ses: "Fıp!", gozlem: ["Kulağını kaşıyor", "Başını sallıyor", "Kulağının içi kirli görünüyor"] },
      { kod: "goz", ad: "Göz", yer: [398, 244], ses: "Kırp kırp", gozlem: ["Gözü sulanıyor", "Gözünde çapak oluyor", "Gözünü kısıyor"] },
      { kod: "agiz", ad: "Ağız ve diş", yer: [392, 336], ses: "Kıtır", gozlem: ["Dişleri uzamış görünüyor", "Sert şeyleri kemirmiyor", "Çenesi ıslak kalıyor"] },
      { kod: "karin", ad: "Karın", yer: [300, 452], ses: "Pofff", gozlem: ["Yemeğini seçmeye başladı", "Dışkısının görünüşü değişti", "Su içmesi değişti"] },
      { kod: "pati", ad: "Pati", yer: [330, 566], ses: "Güm güm", gozlem: ["Zıplarken zorlanıyor", "Patisinin altı yara gibi", "Tırnakları uzadı"] },
      { kod: "tuy", ad: "Tüy ve deri", yer: [190, 450], ses: "Pof", gozlem: ["Tüyleri dökülüyor", "Durmadan kaşınıyor", "Tüyleri keçeleşti"] }
    ] }
  ],

  gunler: [["", "Fark etmez"], ["bugün", "Bugün"], ["yarın", "Yarın"], ["bu hafta içinde", "Bu hafta"], ["cumartesi günü", "Cumartesi"]],
  saatDilimi: [["", "Her saat"], ["sabah saatlerinde", "Sabah"], ["öğleden sonra", "Öğleden sonra"], ["akşamüstü", "Akşamüstü"]],

  hizmetler: [
    { kod: "muayene", ad: "Muayene", metin: "Önce sizi dinleriz, sonra dostunuzu tartar, ateşine, kalbine, ağzına, kulağına ve derisine bakarız. Gerekirse kan tahlili ya da görüntüleme isteriz ve neden istediğimizi anlatırız.", not: "Ürkek hayvanlar için acele etmeyiz." },
    { kod: "asi", ad: "Aşı takibi", metin: "Yapılan her aşı karnesine ve kayda işlenir. Sıradaki tarih yaklaşınca size hatırlatma mesajı göndeririz, takvimi aklınızda tutmak zorunda kalmazsınız.", not: "İç ve dış parazit uygulamaları da aynı takvimde durur." },
    { kod: "ameliyat", ad: "Ameliyat", metin: "Kısırlaştırma, yumuşak doku ameliyatları ve diş işlemleri. Öncesinde ne yapılacağını, aç kalma süresini ve evde bakımı tek tek konuşuruz.", not: "Ameliyat sonrası kontrol günü baştan verilir." },
    { kod: "bakim", ad: "Tıraş ve bakım", metin: "Tüy tıraşı, keçe açma, yıkama, tırnak kesimi ve kulak temizliği. Makine sesinden korkan dostlarla ara vererek çalışırız.", not: "Randevu alırken tüyünün durumunu yazmanız yeter." }
  ],

  /* Yaş şeridi: genel hatırlatma. Aşı adı ve aralık yazmayın, takvimi hekim belirler. olcek: küçük resmin büyüklüğü */
  yaslar: {
    kedi: [
      ["2 aydan küçük", "Minicik", ["İlk tanışma muayenesi için uygun bir zaman sorun.", "Beslenmesini ve kilosunu birlikte takip edelim.", "Parazit uygulamasının ne zaman başlayacağını hekim söyler."]],
      ["2 ile 4 ay", "Yavru", ["Aşı programı genellikle bu dönemde başlar.", "Aşılar tek seferde bitmez, tekrar tarihlerini kaçırmayın.", "Taşıma çantasına alıştırmaya başlayın."]],
      ["4 ay ile 1 yaş", "Genç", ["Kalan aşı ve parazit tarihlerini tamamlayın.", "Kısırlaştırma için uygun zamanı hekimle konuşun.", "Diş değişimi sırasında ağzına göz atın."]],
      ["1 ile 7 yaş", "Yetişkin", ["Yılda en az bir genel kontrol iyi olur.", "Aşı tekrarlarını karneden izleyin.", "Kilosunu ve diş taşını kontrolde sorun."]],
      ["7 yaş üstü", "Yaş almış", ["Kontrol aralığını kısaltmak gerekebilir.", "Su içme ve tuvalet alışkanlığındaki değişikliği not edin.", "Kan tahlili isteyip istemeyeceğini hekime sorun."]]
    ],
    kopek: [
      ["2 aydan küçük", "Minicik", ["İlk tanışma muayenesi için uygun bir zaman sorun.", "Beslenmesini ve büyümesini birlikte takip edelim.", "Dışarı çıkmadan önce hekime danışın."]],
      ["2 ile 4 ay", "Yavru", ["Aşı programı genellikle bu dönemde başlar.", "Aşılar tek seferde bitmez, tekrar tarihlerini kaçırmayın.", "Mikroçip ve kayıt işlemini sorun."]],
      ["4 ay ile 1 yaş", "Genç", ["Kalan aşı ve parazit tarihlerini tamamlayın.", "Kısırlaştırma için uygun zamanı hekimle konuşun.", "Büyük ırklarda eklem gelişimini sorun."]],
      ["1 ile 7 yaş", "Yetişkin", ["Yılda en az bir genel kontrol iyi olur.", "Aşı tekrarlarını karneden izleyin.", "Kilosunu ve diş taşını kontrolde sorun."]],
      ["7 yaş üstü", "Yaş almış", ["Kontrol aralığını kısaltmak gerekebilir.", "Yürüyüşte çabuk yorulma gibi değişiklikleri not edin.", "Kan tahlili isteyip istemeyeceğini hekime sorun."]]
    ],
    kus: [
      ["6 aydan küçük", "Yavru", ["İlk kontrol için kafesiyle birlikte gelin.", "Yem çeşidini ve miktarını hekimle konuşun.", "Kafes yerini cereyandan uzak seçin."]],
      ["6 ay ile 1 yaş", "Genç", ["Tüy değiştirme dönemini not edin.", "Gaga ve tırnak uzamasını izleyin.", "Cinsiyet ve yumurtlama konusunu sorabilirsiniz."]],
      ["1 ile 5 yaş", "Yetişkin", ["Yılda bir kontrol iyi olur.", "Kilosunu takip ettirmek işe yarar.", "Aşı gerekip gerekmediğini hekim söyler."]],
      ["5 yaş üstü", "Yaş almış", ["Kontrol aralığını hekimle konuşun.", "Tünekte duruşundaki değişikliği not edin.", "Yem tercihindeki değişikliği söyleyin."]]
    ],
    tavsan: [
      ["4 aydan küçük", "Yavru", ["İlk tanışma muayenesi için uygun bir zaman sorun.", "Ota ve yeni yiyeceklere geçişi hekimle konuşun.", "Kucağa alırken arkasını mutlaka destekleyin."]],
      ["4 ay ile 1 yaş", "Genç", ["Kısırlaştırma için uygun zamanı sorun.", "Dişlerini ve tırnaklarını kontrol ettirin.", "Aşı gerekip gerekmediğini hekim söyler."]],
      ["1 ile 5 yaş", "Yetişkin", ["Yılda en az bir genel kontrol iyi olur.", "Dişler sürekli uzar, ağız kontrolünü atlamayın.", "Her gün bol kuru ot vermeye devam edin."]],
      ["5 yaş üstü", "Yaş almış", ["Kontrol aralığını hekimle konuşun.", "Zıplama ve temizlenme alışkanlığını izleyin.", "Kilosundaki değişikliği not edin."]]
    ]
  },

  canta: [
    ["Aşı karnesi", "Varsa eski karne ve pasaportu da."],
    ["Taşıma çantası ya da tasma", "Kedi ve tavşan çantada, köpek tasmayla. Kuş kendi kafesiyle."],
    ["Kullandığı ilaçlar", "Kutusunun fotoğrafı da olur."],
    ["Ne yediği", "Mamanın ya da yemin adı ve günlük miktarı."],
    ["Eski tahlil ve filmler", "Başka yerde yapıldıysa getirin."],
    ["Alıştığı bir örtü", "Tanıdık koku sakinleştirir."]
  ],

  // gunler: 1 Pazartesi ... 6 Cumartesi
  hekimler: [
    { ad: "Vet. Hek. Selin Arıkan", metin: "Kedi muayeneleri, aşı takibi ve ameliyatlarla ilgilenir.", gunler: [1, 2, 3, 5, 6] },
    { ad: "Vet. Hek. Onur Tekin", metin: "Köpek, kuş ve tavşan muayeneleriyle diş işlemlerine bakar.", gunler: [1, 2, 4, 5, 6] }
  ]
};
