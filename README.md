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
├─ css/sahne.css       Dönen nesnelerin stili (ESP32, laptop, telefon, Arduino)
├─ js/sahne.js         Dönen nesnelerin mantığı (sıra, geçiş, oynatma)
├─ scripts/            sahne-video-hazirla.py: üretilen videoyu ek yersiz, akıcı döngüye çevirir
├─ assets/             favicon.svg, og-image.png, fonts/ (Inter), img/sahne/ (nesne videoları)
├─ hizmetler/          Hizmet sayfaları: web-sitesi, mobil-uygulama, arduino
├─ css/hizmet.css      Hizmet sayfalarının ortak stili; js/i18n-hizmet.js İngilizceleri
├─ js/telefon.js       Mobil uygulama sayfasındaki denenebilir telefon (+ css/telefon.css)
├─ js/sera.js          Arduino sayfasındaki sera: hava seçimi, bir günlük oynatma, telefona bildirim (+ css/sera.css)
├─ ornek/              Örnek siteler: kafe, avukat, kuafor, kayisi, oto, emlak, dis, otel, spor, toptan, restoran, dugun, veteriner, usta, sanayi, guzellik, lokanta (kurgu işletmeler, Google'a kapalı)
├─ js/sayac.js         Çerezsiz ziyaret sayacı; sunucu tarafı sunucu/ klasöründe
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
- **WhatsApp**: Kapalı. Telefon numarası siteden kaldırıldı; `data.js`'te `whatsapp: null` iken
  WhatsApp bağlantıları hiç görünmez. İletişim e-posta üzerinden.
- **Mobil uyumlu**: 760 px altında hamburger menü. 320 px'e kadar yatay taşma yok.
- Klavyeyle gezilebilir, görünür odak halkası, `prefers-reduced-motion` desteklenir.
- **Dönen nesneler**: Girişte laptop, telefon, Arduino ve ESP32 sırayla döner. Hizmetler'de
  bilgisayarda solda, telefonda her hizmetin üstünde o hizmetin nesnesi döner. "Hareketi azalt"
  ya da veri tasarrufu açıksa yalnız durağan görseller görünür. Hangi hizmette hangi nesnenin
  döneceği `data.js` içinde hizmetin `obj` alanıdır (`"web"`, `"mob"`, `"ard"`, `"esp"`).

---

## Dönen nesneler (sahne.js)

`assets/img/sahne/` altında her nesne için iki dosya: `<ad>.mp4` (bir tam tur, 60 kare/sn, ek yersiz
döngü) ve `<ad>.webp` (videonun ilk karesi). Adlar: `esp32`, `laptop`, `telefon`, `arduino`. Hepsi
**beyaz zeminlidir, zemin kesilmez**: beyazı `multiply` karışımı yok eder (açık temada sayfada, koyu
temada nesnenin arkasındaki ışıklı fonda).

Akıcılık kuralları (bozulursa takılma geri gelir):

- Kaydırma hiçbir şeyi oynatmaz. Yerleşim CSS'tedir (`position: sticky`), dönüş videonun kendisidir.
- Nesne değişimi, yeni videonun ilk karesi ekrana çizilince başlar. Geçişler `transition` ile yapılır,
  `@keyframes` ile değil: yarıda yön değişince bulunduğu yerden devam eder.

**Yeni nesne ya da video:**

1. Videoyu üret (ElevenLabs'te `minimax-h3`, 768p, 8 sn, kare; başlangıç ve bitiş karesi aynı görsel).
   Düz beyaz zemin, sabit kamera, tek kesintisiz çekim, sabit hızda tam bir tur. Açık renkli gövde
   ve beyaz ekran kullanma: beyaz yerler sayfaya karışır.
2. `kaynak/video/uretim/` içine koy (`kaynak/` git'e girmez).
3. `python scripts/sahne-video-hazirla.py kaynak/video/uretim/X.mp4 telefon --hiz 0.5 --boy 0.94 --parlaklik --basla 6.6`
   (ffmpeg + `pip install numpy pillow`). Üretilen videolarda atlayan ve tekrar eden kareler olur,
   araç bunları düzeltir. Kartlarda `--hiz` verme.
4. `js/sahne.js` içindeki `V` sürümünü (görseller 30 gün önbellekte) ve `index.html`'deki
   `sahne.js?v=` değerini artır.

**Güvenli düşüş:** Girişteki ilk nesnenin görseli yüklenemezse sahne kendini siler. Tarayıcı videoyu oynatmazsa
(ör. iPhone düşük güç modu) durağan görsel kalır.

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

Statik site: veri tabanı, giriş, çerez ve üçüncü taraf script yok. Ziyaret sayacı kimlik tutmaz.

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

Ana sayfayı yerelde görmek için `index.html`'i çift tıklaman yeterli. Hizmet sayfaları ve örnek
siteler `/css/...` gibi kök adresler kullandığı için yerel sunucu ister: klasörde
`python -m http.server 8000` çalıştır, `http://localhost:8000` adresini aç.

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

- **Yayına giden klasörler** `deploy.sh` ve `deploy-deneme.sh` içindeki `--include` listesinde yazar.
  Yeni bir kök klasör eklersen oraya da ekle, yoksa sunucuya gitmez.
- **Deneme adresi:** `deneme` dalına push edilen her şey `deneme.harunresitkaraca.com.tr`'de görünür.

### Ziyaret sayacı

`js/sayac.js` sayfa açılınca ve WhatsApp ya da e-posta bağlantısına basılınca `/say` adresine küçük bir
istek yollar. Çerez yok, kimlik yok; Caddy bu isteği IP ve tarayıcı bilgisini silerek kaydeder. Sunucuda
`benimsite-sayac@<site>.timer` beş dakikada bir `sunucu/sayac.py`'yi çalıştırır, günlük toplamlardan
rakam sayfasını üretir. Rakam sayfasının adresi gizlidir ve **bu depoya yazılmaz** (depo herkese açık);
sunucuda `/etc/caddy/benimsite/sayac-<site>.caddy` içinde durur. O sayfayı açan cihaz artık sayılmaz,
sayfanın altındaki düğmeyle geri alınır. Yeni bir sayfa eklersen `sayac.py` içindeki `SAYFA` listesine
de ekle, yoksa sayılmaz.

| Sunucudaki yer | Ne |
|---|---|
| `/opt/benimsite-sayac/sayac.py` | özet betiği (`sunucu/sayac.py`'nin kopyası, elle güncellenir) |
| `/etc/caddy/benimsite/sayac-<site>.caddy` | `sunucu/sayac.caddy`'den üretilen ayar, site bloğuna `import` edilir |
| `/var/log/caddy/sayac-<site>.log` | ham kayıt (en çok 5 MB × 6, eskisi silinir) |
| `/var/lib/benimsite-sayac/<site>.json` | günlük toplamlar |

## Hizmet sayfaları ve örnek siteler

Türkçe metinler `hizmetler/<ad>/index.html` içinde, İngilizceleri `js/i18n-hizmet.js` içinde aynı
anahtarla. Sayfa başlığı, açıklaması ve hazır WhatsApp mesajı aynı dosyadaki `I18N.pages`'te. Üst menü,
alt bilgi ve simgeler `index.html`'den kopyadır: orada değişirse üç sayfada da değiştir.

`dis`, `otel`, `spor`, `usta`, `sanayi`, `guzellik` ve `lokanta` kendi içinde tamdır (kaynağı `Desktop/site-templateler`): bilgileri `ayar.js`'te, şeridi `temel.js`'te.
Diğer örnek siteler de birbirinden bağımsızdır; ortak olan yalnız `ornek/ornek.css` ve `ornek/ornek.js`
("örnek çalışma" şeridi). Hiçbir düğmeleri gerçek işlem yapmaz. Fotoğraflar Unsplash'ten, yazı tipleri
açık lisanslı (SIL OFL). Birini değiştirince kart görüntüsünü yenile: yerel sunucu açıkken
`node scripts/ornek-goruntu.mjs http://127.0.0.1:8000 <klasör>`, çıkanları
`assets/img/vaka/ornek-<ad>.webp` olarak koy ve sayfadaki `?v=` sayısını artır.
Örnek sayısı değişince `js/data.js` içindeki "17 örnek siteyi gez" yazısını da güncelle.

Ana sayfadaki üç hizmet görseli (`assets/img/kapi/`) bu sayfalardan çekilir. Yenilemek için yerel
sunucu açıkken `node scripts/kapi-goruntu.mjs http://127.0.0.1:8000`, sonra `kapi/...webp?v=`
sayısını `index.html` ve `js/main.js` içinde artır.

## Bilinen sınır

İçerik JavaScript ile basılıyor. Tarayıcıda JavaScript kapalıysa hizmet, çalışma ve
hakkımda bölümleri ve e-posta adresi boş görünür (giriş metni yine görünür).

## Devre yolu

`js/iz.js` + `css/iz.css`: girişteki karttan İletişim'e inen, kaydırdıkça çizilen bakır yol. Konumlar sayfadaki öğelerden hesaplanır. Kapatmak için `index.html` içindeki iki `iz` satırını sil. Dosyaları değiştirince `?v=` sayısını artır.

## Fotoğraflar ve logo

`assets/img/foto/` içindekiler temsili stok fotoğraflardır ([Unsplash lisansı](https://unsplash.com/license): ticari kullanım serbest, atıf zorunlu değil). Hangi projeye hangisinin gittiği `js/data.js` içindeki `image` alanında. Logo ve sekme simgesi: `assets/favicon.svg`.

## Atölye bölümü

`js/lab.js` + `css/lab.css`: girişin altındaki etkileşimli sahne (üstte yönlendirme cümlesi, ad alanı ve tek “Sitemi kur” düğmesi; robot kol, web sitesi, kod). İlk görüldüğünde örnek adla (`TEXT.demo`, pencerede “Örnek” etiketiyle) bir kez kendisi kurar; boş adla kurulum başlamaz. İlerleme adımları ve “Projeni anlat” yalnız ziyaretçinin kendi kurulumunda çıkar. Yazılan ad gönderilmez ve saklanmaz (form sunucuya gitmez, yalnız e-posta bağlantısının gövdesine eklenir). Metinleri `js/lab.js` başındaki `TEXT` içinde.

## Vitrinli referans (drshems.com)

`js/data.js` içindeki bir projede `scenes` varsa iş, tarayıcı + telefon
ekranıyla gösterilir ve düğmelerle gezilir (`js/main.js` > `showcase`).
Hem ana sayfadaki Çalışmalar'da hem web sitesi sayfasında (`#vitrin`) çıkar.
Görseller canlı siteden alınmış ekran görüntüleridir:
`assets/img/vaka/drshems-<sahne>-d.webp` (1200x750) ve `-m.webp` (390x844).
O site değişirse görüntüleri yenile ve `shots` sayısını bir artır.

## Eski GitHub adresi

`CNAME` dosyası harunresit44.github.io adresini harunresitkaraca.com.tr'ye
yönlendirir (Google eski adresi göstermesin diye). Silme: silinirse site iki
adreste birden açılır.
