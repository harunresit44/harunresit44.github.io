# Kişisel Site — Harun Reşit Karaca

Malatya'da web sitesi, mobil uygulama ve Arduino projeleri için hizmet sitesi.
Türkçe/İngilizce çalışır, açık temayla açılır, koyu tema düğmeyle seçilir.

Sade HTML + CSS + JavaScript ile yazıldı. **Kurulum yok, npm yok, build adımı yok.**
`index.html` dosyasına çift tıklayınca tarayıcıda açılır.

Tasarım ilkesi: az ama iyi. Tek yazı tipi (Inter), geniş boşluk, ince çizgiler, kart ve
gölge yok. Vurgu rengi (pirinç) yalnızca odak halkasında ve üzerine gelinen bağlantılarda.
Sayfadaki tek hareket, giriş metninin açılışta bir kez yumuşakça belirmesi.

---

## Klasör yapısı

```
benimsite/
├─ index.html          İskelet + SEO etiketleri + yapılandırılmış veri (JSON-LD)
├─ 404.html            Bulunamayan adresler için sayfa
├─ css/styles.css      Tüm tasarım (renkler, yerleşim, açık/koyu tema)
├─ js/data.js          ⭐ İÇERİK BURADA: hizmetler, çalışmalar, hakkımda, iletişim
├─ js/i18n.js          Sabit metinlerin İngilizcesi
├─ js/boot.js          Sayfa boyanmadan tema/dil tercihini uygular
├─ js/main.js          Sayfa mantığı: içerik basma, dil, tema, menü
├─ css/sahne.css       Arka plan sahnesinin stili (dönen devre kartı)
├─ js/sahne.js         Arka plan sahnesinin mantığı (kaydırmayla dönen kare dizisi)
├─ scripts/            sahne-kare-cikar.py: videodan sahne karelerini çıkarır, zemini kaldırır
├─ assets/             favicon.svg, og-image.png, fonts/ (Inter), img/sahne/ (kare dizileri)
├─ robots.txt          Tarama izni + sitemap adresi
└─ sitemap.xml         Site haritası
```

---

## İçeriği nasıl güncellerim?

Hizmetler, çalışmalar, "Hakkımda" ve iletişim bilgileri **`js/data.js`** içinde.
Dosyayı düzenle, kaydet, tarayıcıda yenile. Her metin iki dilli yazılır:

```js
title: { tr: "Mobil Uygulama Geliştirme", en: "Mobile App Development" },
```

Çevrilmesi gerekmeyen şeyler (ör. `"C#"`) düz metin olarak yazılır.

### Hizmetleri düzenlemek

`services` listesi, Malatya'da web sitesi arayan birinin seni bulması için var.
Bir hizmeti tamamen kaldırırsan `index.html` sonundaki JSON-LD içindeki
`hasOfferCatalog` listesinden de sil ki arama motoruna yanlış bilgi gitmesin.

### Yeni çalışma eklemek

`projects` listesinin **başına** ekle (sıra, ekrandaki sıradır):

```js
{
  name: { tr: "Proje Adı", en: "Project Name" },
  description: { tr: "Ne yaptığı, bir iki cümle.", en: "What it does." },
  tags: ["Python", "PostgreSQL"],
  repo: "https://github.com/harunresit44/depo-adi",   // isteğe bağlı
  demo: "https://ornek.com",                          // isteğe bağlı, "Canlı demo" çıkar
},
```

Gerçek bir müşteri işi eklerken müşteriden **yazılı izin** al; işletme adını
izinsiz yayınlama.

### "Hakkımda" metni

`about` listesinde ilk paragraf büyük puntoyla çıkar, onu tek cümle tut.

### Eski bölümler nereye gitti?

Deneyim, eğitim, sertifika, dil ve yetenek listeleri, site özgeçmiş değil hizmet sitesi
olsun diye kaldırıldı. Eski halleri git geçmişinde duruyor:
`git log -- js/data.js` ile bul, `git show <commit>:js/data.js` ile oku.

### Sabit metinleri değiştirmek

Menü, başlıklar ve butonların Türkçesi `index.html` içinde, İngilizcesi `js/i18n.js`
içinde. Yeni bir sabit metin eklerken etikete `data-i18n="anahtar"` yaz, Türkçesini
etiketin içine koy, İngilizcesini `i18n.js` → `en` listesine ekle.

### Renkler

`css/styles.css` en başındaki `:root` (açık tema) ve `:root[data-theme="dark"]` blokları:

- `--bg`, `--text`, `--muted` → zemin, ana metin, ikincil metin
- `--accent` → vurgu rengi
- `--btn-bg`, `--btn-text` → düğme

> Renk değiştirirken küçük metinlerin kontrastını kontrol et (WCAG AA: en az 4.5:1).
> Şu anki değerler: ikincil metin 5.6 (açık) / 6.9 (koyu), vurgu 4.8 / 8.0.

---

## Özellikler

- **TR / EN**: Sağ üstteki düğme. Seçim hatırlanır. İngilizce sürümün adresi: `/?lang=en`
- **Koyu / açık tema**: Site her zaman açık açılır; ziyaretçi koyuya geçerse hatırlanır.
- **WhatsApp**: Numara sayfa kaynağında bütün halde **yok**; `data.js`'te parçalı durur,
  bağlantı tarayıcıda birleştirilir. Numara toplayan botların çoğunu eler (JS çalıştıran
  birine karşı kesin koruma değildir).
- **Mobil uyumlu**: 760 px altında hamburger menü. 320 px'e kadar yatay taşma yok.
- Klavyeyle gezilebilir, görünür odak halkası, `prefers-reduced-motion` desteklenir.
- **Arka plan sahnesi**: Sayfanın arkasında sabit bir devre kartı. Girişte ESP32, bir videoyla
  (`esp32-hero.mp4`, saniyede 24 kare) akıcı döner; hizmetlere inince sola kayar ve kaydırdıkça döner; "Arduino" satırı gelince parlama ile Arduino'ya
  dönüşür. Açık temada soluk bir çizim olarak durur. Mobilde küçük ve soluk. "Hareketi azalt"
  açık olan ziyaretçide kart sabit durur. Hangi satırda hangi kart görüneceği `data.js`
  içinde hizmetin `obj` alanıdır (`"esp"` ya da `"ard"`).

---

## Arka plan sahnesi (sahne.js)

`assets/img/sahne/` altında: `esp32-01..60.webp`, `arduino-01..60.webp` ve girişte akıcı dönen
`esp32-hero.mp4` (236 kare, H.264). Hepsi **beyaz zeminlidir, zemin kesilmez**: beyazı `multiply`
karışımı yok eder (açık temada sayfada, koyu temada kartın arkasındaki ışıklı fonda). Kesme
yapılmadığı için kenarda yırtık olmaz. Video mobilde ve "hareketi azalt" açıkken kullanılmaz.

**Karelerin yenilenmesi** (yapay zekâ ile üretilmiş, düz beyaz zeminli, 10 sn dönen video):

1. Videoları `kaynak\video\` içine koy (`kaynak/` git'e girmez).
2. `python scripts/sahne-kare-cikar.py --esp kaynak/video/ESP.mp4 --ard kaynak/video/ARDUINO.mp4`
   (ffmpeg + `pip install numpy pillow` gerekir). `--onizleme levha.png` kontrol levhası çıkarır.
3. Video baştan sona temiz dönmüyorsa (kesme ya da iki pozun karıştığı hayalet kareler varsa)
   `--ard-aralik 64 122` gibi temiz bir kare aralığı ver. Şu an Arduino videosu böyle: yalnız
   64–122 arası kullanılıyor, kart tam tur değil yaklaşık 45° döner.
4. `js/sahne.js` içindeki `V` sürümünü artır (görseller 30 gün önbellekte), `index.html`'deki
   `sahne.css?v=` ve `sahne.js?v=` değerlerini de. Kare sayısı değişirse `N` de değişmeli.

Videoyu üretirken: kart kadrajın ortasında ve %40'ından küçük, zemin düz beyaz, kamera sabit,
**tek kesintisiz çekim** (kesme ve çapraz geçiş yok), tam bir tur. ESP32 videosu bu şekilde
mükemmel döngü verdi, Arduino'da kesme çıktı.

**Güvenli düşüş:** İlk ESP32 karesi yüklenemezse sahne kendini siler; site sahnesiz, olduğu gibi çalışır.

**Kapatmak için:** `index.html`'den `css/sahne.css` ve `js/sahne.js` satırlarını sil (isteğe bağlı
olarak `assets/img/sahne/` klasörünü de). Başka bir şeye dokunmak gerekmez.

---

## SEO

- Başlık ve açıklama hedef aramaya göre yazıldı: "Malatya Web Sitesi ve Mobil Uygulama
  Geliştirme | Harun Reşit Karaca".
- Giriş başlığı ve alt metni HTML'de sabit; hizmet metinleri `data.js`'ten basılıyor.
- JSON-LD (`Person` + `ProfessionalService` + `WebSite`), canonical, hreflang, Open Graph,
  `robots.txt`, `sitemap.xml`.
- Google Search Console doğrulama etiketi `index.html` başında; **silme**.

### Senin yapman gerekenler

1. **Search Console**: siteyi ekle, `sitemap.xml` gönder (alan adı taşınırsa yeniden).
2. **Google İşletme Profili**: yerel aramada en büyük etken. Hizmet alanı Malatya.
3. **Bing Webmaster Tools**'a da ekle.
4. LinkedIn ve GitHub profillerine site adresini koy.

Yeni bir sitenin aramalarda görünmesi genelde 1–3 ay sürer. Asıl farkı zamanla biriken
gerçek referanslar yapar.

### Alan adı

Adres: `https://harunresitkaraca.com.tr/`. Değişirse şurada güncelle: `index.html`
(canonical, og:url, og:image, twitter:image, hreflang'lar, JSON-LD), `sitemap.xml`, `robots.txt`.

---

## Güvenlik

Statik site: veri tabanı, form, giriş, çerez ve üçüncü taraf script yok.

- Sayfaya basılan her metin `esc()` ile kaçırılır (`js/main.js`).
- Bağlantılar `safeUrl()` ile yalnızca `http`, `https`, `mailto` ve site içi adreslere izin verir.
- Dış bağlantılarda `rel="noopener noreferrer"`.
- Satır içi script ve style yok; açılış kodu `js/boot.js`'te.
- localStorage'dan okunan tema/dil değerleri doğrulanır.
- Dış istek yok: font ve her şey kendi klasöründen gelir.

---

## Yayın

Site statik dosyalardan oluşur. Depo: `harunresit44/harunresit44.github.io`, dal: `main`.
`main`'e push edince site **en geç 1 dakika içinde** yayına girer:

```bash
git add . ; git commit -m "içerik güncellendi" ; git push
```

Yerelde denemek için klasörde `index.html`'i çift tıklaman yeterli.

### Sunucu (Aralık 2026'dan beri)

Site, `zombanza.com` (zombi-oyun) ile **aynı sunucuda** çalışır (Ubuntu 24.04, Caddy).
İki iş birbirinden ayrı tutuldu:

- **Caddy giriş dosyası:** `/etc/caddy/Caddyfile.root` hem zombi-oyun'un `/etc/caddy/Caddyfile`'ını
  (onu `kurulum.sh` yazar, ona dokunulmaz) hem de `/etc/caddy/sites/*.caddy` dosyalarını yükler.
  Bu, `/etc/systemd/system/caddy.service.d/benimsite.conf` ile bağlıdır.
- **Bu sitenin ayarı:** `/etc/caddy/sites/harunresitkaraca.caddy` (HTTPS sertifikası otomatik,
  `www` → apex yönlendirmesi, HSTS 1 yıl, önbellek başlıkları, özel 404). Dosyanın sonuna `.off`
  eklenirse site Caddy'den çıkar. Değişiklikten sonra: `caddy validate --config
  /etc/caddy/Caddyfile.root --adapter caddyfile && systemctl reload caddy`.
- **Yayın:** `benimsite-deploy.timer` dakikada bir GitHub'ı kontrol eder, yeni commit varsa
  `/opt/benimsite/deploy.sh` yalnızca site dosyalarını `/var/www/harunresitkaraca` altına
  kopyalar (README, `.git`, tasarım notları yayına gitmez). Kendi kullanıcısıyla (`benimsite`)
  çalışır. Bakmak için: `journalctl -t benimsite -n 5`.
- DNS: Vulut panelinde `@` ve `www` A kayıtları `164.37.236.180`.

## Bilinen sınır

İçerik JavaScript ile basılıyor. Tarayıcıda JavaScript kapalıysa hizmet, çalışma ve
hakkımda bölümleri ve e-posta adresi boş görünür (giriş metni yine görünür).

## Devre yolu

`js/iz.js` + `css/iz.css`: girişteki karttan İletişim'e inen, kaydırdıkça çizilen bakır yol. Konumlar sayfadaki öğelerden hesaplanır. Kapatmak için `index.html` içindeki iki `iz` satırını sil. Dosyaları değiştirince `?v=` sayısını artır.

## Fotoğraflar ve logo

`assets/img/foto/` içindekiler temsili stok fotoğraflardır ([Unsplash lisansı](https://unsplash.com/license): ticari kullanım serbest, atıf zorunlu değil). Hangi hizmete/projeye hangisinin gittiği `js/data.js` içindeki `image` alanında. Logo ve sekme simgesi: `assets/favicon.svg`.

## Atölye bölümü

`js/lab.js` + `css/lab.css`: girişin altındaki etkileşimli sahne (üstte yönlendirme cümlesi, ad alanı ve tek “Sitemi kur” düğmesi; robot kol, web sitesi, kod). İlk görüldüğünde örnek adla (`TEXT.demo`, pencerede “Örnek” etiketiyle) bir kez kendisi kurar; boş adla kurulum başlamaz. İlerleme adımları ve “Projeni anlat” yalnız ziyaretçinin kendi kurulumunda çıkar. Yazılan ad gönderilmez ve saklanmaz (form sunucuya gitmez, yalnız e-posta bağlantısının gövdesine eklenir). Metinleri `js/lab.js` başındaki `TEXT` içinde.

## Vitrinli referans (drshems.com)

`js/data.js` içindeki bir projede `scenes` varsa iş, tarayıcı + telefon
ekranıyla gösterilir ve düğmelerle gezilir (`js/main.js` > `showcase`).
Görseller canlı siteden alınmış ekran görüntüleridir:
`assets/img/vaka/drshems-<sahne>-d.webp` (1200x750) ve `-m.webp` (390x844).
O site değişirse görüntüleri yenile ve `shots` sayısını bir artır.

## Eski GitHub adresi

`CNAME` dosyası harunresit44.github.io adresini harunresitkaraca.com.tr'ye
yönlendirir (Google eski adresi göstermesin diye). Silme: silinirse site iki
adreste birden açılır.
