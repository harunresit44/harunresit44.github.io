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
     foto: 4:5 dikey, koyu fonda. zemin: sahnenin kenar rengi, isik: fotoğrafın hemen çevresindeki renk.
     yer: işaretin fotoğraftaki yeri, soldan ve üstten yüzde. Fotoğrafta görünmeyen bölgeye yer yazmayın, düğme listesinde yine çıkar.
     yasFoto: "Bu yaşta neye bakılır?" bölümünde her yaş için bir fotoğraf. */
  turler: [
    { kod: "kedi", ad: "Kedi", benim: "kedim", ornekAd: "Pamuk",
      foto: "/ornek/veteriner/img/kedi.webp", fotoKucuk: "/ornek/veteriner/img/kedi-k.webp", alt: "Ahşap zeminde oturan üç renkli kedi", zemin: "#0a0a0a", isik: "#0a0a0a",
      yasFoto: ["/ornek/veteriner/img/y-kedi-1.webp", "/ornek/veteriner/img/y-kedi-1.webp", "/ornek/veteriner/img/y-kedi-2.webp", "/ornek/veteriner/img/y-kedi-3.webp", "/ornek/veteriner/img/y-kedi-4.webp"],
      bolgeler: [
      { kod: "kulak", ad: "Kulak", yer: [50.5, 17], gozlem: ["Kulağını kaşıyor", "Başını sık sık sallıyor", "Kulağına dokundurmuyor"] },
      { kod: "goz", ad: "Göz", yer: [43.5, 28], gozlem: ["Gözü sulanıyor", "Gözünü kısıyor", "Gözünde çapak oluyor"] },
      { kod: "agiz", ad: "Ağız ve diş", yer: [37, 37.5], gozlem: ["Ağzı kötü kokuyor", "Mama yerken zorlanıyor", "Ağzından salya akıyor"] },
      { kod: "karin", ad: "Karın", yer: [60, 72], gozlem: ["İştahı azaldı", "Ara sıra kusuyor", "Kum kabı düzeni değişti"] },
      { kod: "pati", ad: "Pati", yer: [44, 91.5], gozlem: ["Topallıyor", "Patisini sürekli yalıyor", "Tırnakları uzadı"] },
      { kod: "tuy", ad: "Tüy ve deri", yer: [33, 53], gozlem: ["Tüyleri dökülüyor", "Durmadan kaşınıyor", "Derisinde kızarıklık var"] }
    ] },
    { kod: "kopek", ad: "Köpek", benim: "köpeğim", ornekAd: "Karabaş",
      foto: "/ornek/veteriner/img/kopek.webp", fotoKucuk: "/ornek/veteriner/img/kopek-k.webp", alt: "Koyu fonda uzun kulaklı, kahverengi bir köpek", zemin: "#090b08", isik: "#090b08",
      yasFoto: ["/ornek/veteriner/img/y-kopek-1.webp", "/ornek/veteriner/img/y-kopek-2.webp", "/ornek/veteriner/img/y-kopek-3.webp", "/ornek/veteriner/img/y-kopek-4.webp", "/ornek/veteriner/img/y-kopek-yasli.webp"],
      bolgeler: [
      { kod: "kulak", ad: "Kulak", yer: [78, 45], gozlem: ["Kulağını kaşıyor", "Başını sık sık sallıyor", "Kulağı kötü kokuyor"] },
      { kod: "goz", ad: "Göz", yer: [53.5, 30.5], gozlem: ["Gözü sulanıyor", "Gözünü ovuşturuyor", "Gözünde çapak oluyor"] },
      { kod: "agiz", ad: "Ağız ve diş", yer: [36, 53.5], gozlem: ["Ağzı kötü kokuyor", "Sert şeyleri çiğnemiyor", "Ağzından normalden çok salya akıyor"] },
      { kod: "karin", ad: "Karın", gozlem: ["İştahı azaldı", "Ara sıra kusuyor", "Dışkısı yumuşadı"] },
      { kod: "pati", ad: "Pati", gozlem: ["Topallıyor", "Patisini sürekli yalıyor", "Tırnakları uzadı"] },
      { kod: "tuy", ad: "Tüy ve deri", yer: [66, 74], gozlem: ["Tüyleri dökülüyor", "Durmadan kaşınıyor", "Derisinde kızarıklık var"] }
    ] },
    { kod: "kus", ad: "Kuş", benim: "kuşum", ornekAd: "Limon",
      foto: "/ornek/veteriner/img/kus.webp", fotoKucuk: "/ornek/veteriner/img/kus-k.webp", alt: "Tünekte duran yeşil muhabbet kuşu", zemin: "#262528", isik: "#38393b",
      yasFoto: ["/ornek/veteriner/img/y-kus-yavru.webp", "/ornek/veteriner/img/y-kus-yavru.webp", "/ornek/veteriner/img/kus.webp", "/ornek/veteriner/img/kus.webp"],
      bolgeler: [
      { kod: "kulak", ad: "Kanat", yer: [52, 52], gozlem: ["Bir kanadını sarkıtıyor", "Uçmak istemiyor", "Kanadını açarken zorlanıyor"] },
      { kod: "goz", ad: "Göz", yer: [43.5, 24.5], gozlem: ["Gözünü kapalı tutuyor", "Gözü sulanıyor", "Gözünün çevresi şişmiş görünüyor"] },
      { kod: "agiz", ad: "Gaga", yer: [33.5, 28], gozlem: ["Gagası uzadı", "Yemini döküyor ama yemiyor", "Gagasının üstü pullandı"] },
      { kod: "karin", ad: "Karın", yer: [30, 60], gozlem: ["Yemi azalttı", "Dışkısının görünüşü değişti", "Su içmesi arttı"] },
      { kod: "pati", ad: "Ayak", yer: [41, 82.5], gozlem: ["Tek ayağını basmıyor", "Tünekte dengede zor duruyor", "Tırnakları uzadı"] },
      { kod: "tuy", ad: "Tüy", yer: [69, 80], gozlem: ["Tüyleri kabarık duruyor", "Tüylerini yoluyor", "Tüy döküyor"] }
    ] },
    { kod: "tavsan", ad: "Tavşan", benim: "tavşanım", ornekAd: "Pofuduk",
      foto: "/ornek/veteriner/img/tavsan.webp", fotoKucuk: "/ornek/veteriner/img/tavsan-k.webp", alt: "Koyu fonda kızıl tüylü bir tavşan", zemin: "#24262c", isik: "#35383f",
      yasFoto: ["/ornek/veteriner/img/y-tavsan-1.webp", "/ornek/veteriner/img/y-tavsan-1.webp", "/ornek/veteriner/img/tavsan.webp", "/ornek/veteriner/img/tavsan.webp"],
      bolgeler: [
      { kod: "kulak", ad: "Kulak", yer: [43, 33], gozlem: ["Kulağını kaşıyor", "Başını sallıyor", "Kulağının içi kirli görünüyor"] },
      { kod: "goz", ad: "Göz", yer: [32.5, 44], gozlem: ["Gözü sulanıyor", "Gözünde çapak oluyor", "Gözünü kısıyor"] },
      { kod: "agiz", ad: "Ağız ve diş", yer: [17.5, 55.5], gozlem: ["Dişleri uzamış görünüyor", "Sert şeyleri kemirmiyor", "Çenesi ıslak kalıyor"] },
      { kod: "karin", ad: "Karın", yer: [62, 76], gozlem: ["Yemeğini seçmeye başladı", "Dışkısının görünüşü değişti", "Su içmesi değişti"] },
      { kod: "pati", ad: "Pati", yer: [43, 85], gozlem: ["Zıplarken zorlanıyor", "Patisinin altı yara gibi", "Tırnakları uzadı"] },
      { kod: "tuy", ad: "Tüy ve deri", yer: [74, 56], gozlem: ["Tüyleri dökülüyor", "Durmadan kaşınıyor", "Tüyleri keçeleşti"] }
    ] }
  ],

  gunler: [["", "Fark etmez"], ["bugün", "Bugün"], ["yarın", "Yarın"], ["bu hafta içinde", "Bu hafta"], ["cumartesi günü", "Cumartesi"]],
  saatDilimi: [["", "Her saat"], ["sabah saatlerinde", "Sabah"], ["öğleden sonra", "Öğleden sonra"], ["akşamüstü", "Akşamüstü"]],

  hizmetler: [
    { kod: "muayene", foto: "/ornek/veteriner/img/h-muayene.webp", alt: "Ağzı kontrol edilen beyaz bir kedi", ad: "Muayene", metin: "Önce sizi dinleriz, sonra dostunuzu tartar, ateşine, kalbine, ağzına, kulağına ve derisine bakarız. Gerekirse kan tahlili ya da görüntüleme isteriz ve neden istediğimizi anlatırız.", not: "Ürkek hayvanlar için acele etmeyiz." },
    { kod: "asi", foto: "/ornek/veteriner/img/h-asi-takibi.webp", alt: "Muayene masasında sakin oturan yavru bir köpek", ad: "Aşı takibi", metin: "Yapılan her aşı karnesine ve kayda işlenir. Sıradaki tarih yaklaşınca size hatırlatma mesajı göndeririz, takvimi aklınızda tutmak zorunda kalmazsınız.", not: "İç ve dış parazit uygulamaları da aynı takvimde durur." },
    { kod: "ameliyat", foto: "/ornek/veteriner/img/h-ameliyat.webp", alt: "Ameliyat sonrası koruyucu yakalık takmış yavru kedi", ad: "Ameliyat", metin: "Kısırlaştırma, yumuşak doku ameliyatları ve diş işlemleri. Öncesinde ne yapılacağını, aç kalma süresini ve evde bakımı tek tek konuşuruz.", not: "Ameliyat sonrası kontrol günü baştan verilir." },
    { kod: "bakim", foto: "/ornek/veteriner/img/h-bakim.webp", alt: "Yıkandıktan sonra havluya sarılmış bir köpek", ad: "Tıraş ve bakım", metin: "Tüy tıraşı, keçe açma, yıkama, tırnak kesimi ve kulak temizliği. Makine sesinden korkan dostlarla ara vererek çalışırız.", not: "Randevu alırken tüyünün durumunu yazmanız yeter." }
  ],

  /* Yaş şeridi: genel hatırlatma. Aşı adı ve aralık yazmayın, takvimi hekim belirler. */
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

  // Örnekteki kişiler stok fotoğraftır, gerçek sitede hekimin kendi fotoğrafı konur (kare).
  // gunler: 1 Pazartesi ... 6 Cumartesi
  hekimler: [
    { foto: "/ornek/veteriner/img/hekim-1.webp", ad: "Vet. Hek. Selin Arıkan", metin: "Kedi muayeneleri, aşı takibi ve ameliyatlarla ilgilenir.", gunler: [1, 2, 3, 5, 6] },
    { foto: "/ornek/veteriner/img/hekim-2.webp", ad: "Vet. Hek. Onur Tekin", metin: "Köpek, kuş ve tavşan muayeneleriyle diş işlemlerine bakar.", gunler: [1, 2, 4, 5, 6] }
  ]
};
