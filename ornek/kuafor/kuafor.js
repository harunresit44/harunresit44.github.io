/* Salon Ayna: aynada dene, seçtiklerin randevu mesajına dönsün. Hiçbir yere bir şey göndermez (örnek site). */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  if (!$("bust") || !window.SacAynasi) return;

  var MODEL = [["duz", "Düz"], ["dalga", "Dalgalı"], ["kivir", "Kıvırcık"], ["topuz", "Topuz"], ["kakul", "Kâküllü"]];
  var RENK = [
    ["siyah", "Siyah", [30, 24, 24]], ["koyu", "Koyu kahve", [66, 38, 28]], ["kestane", "Kestane", [106, 56, 34]],
    ["karamel", "Karamel", [156, 98, 52]], ["kumral", "Kumral", [148, 114, 80]], ["bal", "Bal sarısı", [200, 156, 96]],
    ["platin", "Platin", [222, 205, 172]], ["bakir", "Bakır", [180, 82, 40]], ["kizil", "Kızıl", [142, 40, 30]],
  ];
  var TEKNIK = [["tek", "Tek renk"], ["ombre", "Ombre"], ["rofle", "Röfle"]];
  var TON = ["karamel", "bal", "platin", "bakir", "kizil"];
  /* [anahtar, ad, dakika, örnek fiyat, açıklama] */
  var HIZMET = [
    ["kesim", "Kesim", 45, 450, "Yıkama ve kurutma dahil. Uzunluğu aynada birlikte belirleriz."],
    ["fon", "Fön ve maşa", 40, 300, "Düz, dalgalı ya da bukleli şekillendirme."],
    ["topuz", "Topuz", 60, 700, "Davet, nişan ve kına için toplu saç."],
    ["boya", "Boya", 90, 950, "Tek renk. Diplerden uca, tonu koltukta karıştırırız."],
    ["ombre", "Ombre", 150, 1800, "Kökte kendi tonun, uçlara doğru yumuşakça açılan renk."],
    ["rofle", "Röfle", 150, 1600, "İnce tutamlarla ışık. Dibi geldiğinde sert durmaz."],
    ["bakim", "Saç bakımı", 40, 400, "Boya sonrası nem ve parlaklık bakımı."],
  ];
  var USTA = [
    { ad: "Elif", ornek: "Aynadaki iş: omzun altında dalgalı, bakır röfle.", is: "Renk ve röfle. Tonu seçmeden önce saçından bir tutamda deneriz.", d: { model: "dalga", boy: 66, renk: "koyu", teknik: "rofle", ton: "bakir" } },
    { ad: "Mert", ornek: "Aynadaki iş: çene hizasında kâküllü küt kesim.", is: "Kesim. Küt, katlı ve kâkül. Yüz hattına bakmadan makası açmaz.", d: { model: "kakul", boy: 24, renk: "siyah", teknik: "tek", ton: "bal" } },
    { ad: "Zeynep", ornek: "Aynadaki iş: ombreli, dolgun topuz.", is: "Fön, bukle ve topuz. Düğün sabahları ilk onun koltuğu dolar.", d: { model: "topuz", boy: 74, renk: "karamel", teknik: "ombre", ton: "bal" } },
  ];
  var SAAT = ["10.00", "11.30", "13.00", "14.30", "16.00", "17.30", "18.30"];
  var GUN = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
  var AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

  var BASLANGIC = { model: "dalga", boy: 62, renk: "kestane", teknik: "tek", ton: "bal" };
  var d = {}, k;
  for (k in BASLANGIC) d[k] = BASLANGIC[k];
  var elle = {}; /* ziyaretçinin kendi ekleyip çıkardığı işlemler */
  var secim = { usta: null, gun: null, saat: null };

  function bul(liste, a) { for (var i = 0; i < liste.length; i++) if (liste[i][0] === a) return liste[i]; return null; }
  function el(etiket, sinif, yazi) {
    var e = document.createElement(etiket);
    if (sinif) e.className = sinif;
    if (yazi != null) e.textContent = yazi;
    return e;
  }
  function olculer(x) {
    var o = { boy: x.boy, dalga: 0, duz: 0, kivir: 0, topuz: 0, kakul: 0, ombre: 0, rofle: 0, ana: bul(RENK, x.renk)[2], ton2: bul(RENK, x.ton)[2] };
    if (x.model === "kakul") { o.kakul = 1; o.duz = 1; } else o[x.model] = 1;
    if (x.teknik !== "tek") o[x.teknik] = 1;
    return o;
  }
  function boyAdi(b) { return b < 15 ? "kulak hizasında" : b < 35 ? "çene hizasında" : b < 58 ? "omuz hizasında" : b < 80 ? "omzun altında" : "sırt hizasında"; }
  function buyukIlk(s) { return s.charAt(0).toLocaleUpperCase("tr-TR") + s.slice(1); }

  function topuzAdi(b) { return b < 34 ? "küçük" : b < 67 ? "orta boy" : "dolgun"; }
  function boyEtiketi() { return d.model === "topuz" ? topuzAdi(d.boy) + " topuz" : boyAdi(d.boy); }
  function tarif() {
    var model = { duz: "düz", dalga: "dalgalı", kivir: "kıvırcık", topuz: "topuz", kakul: "kâküllü düz" }[d.model];
    var ana = bul(RENK, d.renk)[1].toLocaleLowerCase("tr-TR");
    var ton = bul(RENK, d.ton)[1].toLocaleLowerCase("tr-TR");
    var renk = d.teknik === "tek" ? ana : ana + " üzerine " + ton + " " + (d.teknik === "ombre" ? "ombre" : "röfle");
    return buyukIlk((d.model === "topuz" ? topuzAdi(d.boy) : boyAdi(d.boy)) + " " + model + ", " + renk);
  }

  /* Başlangıçtan neyin değiştiğine bakıp işlemleri önerir */
  function onerilen() {
    var o = {};
    /* topuzda sürgü saçı kısaltmaz, topuzun büyüklüğünü değiştirir */
    if (d.model !== "topuz" && (d.boy < BASLANGIC.boy - 4 || d.model === "kakul")) o.kesim = true;
    if (d.model === "topuz") o.topuz = true;
    else if (d.model !== "kakul") o.fon = true;
    if (d.renk !== BASLANGIC.renk) o.boya = true;
    if (d.teknik !== "tek") o[d.teknik] = true;
    return o;
  }
  function seciliHizmetler() {
    var o = onerilen();
    return HIZMET.filter(function (h) { return elle[h[0]] === undefined ? o[h[0]] : elle[h[0]]; });
  }

  /* ---------- ayna ---------- */
  var ayna = new window.SacAynasi($("bust"), olculer(d));
  var makas = $("makas"), cizgi = $("cizgi"), surgu = $("boy");

  function dugmeler(kutu, liste, deger, ad, sec, sus) {
    liste.forEach(function (x) {
      var b = el("button", "", ad(x));
      b.type = "button";
      b.dataset.d = deger(x);
      b.setAttribute("aria-pressed", "false");
      if (sus) sus(b, x);
      b.addEventListener("click", function () { sec(deger(x)); });
      kutu.appendChild(b);
    });
  }
  function bas(kutu, secili) {
    [].forEach.call(kutu.children, function (b) { b.setAttribute("aria-pressed", String(secili(b.dataset.d))); });
  }
  /* Aynadaki değişir; elle seçilenler korunur, yalnız önerisi değişen işlem yeniden hesaplanır */
  function degistir(yeni) {
    var once = onerilen(), k;
    for (k in yeni) d[k] = yeni[k];
    if (d.ton === d.renk) d.ton = TON.filter(function (t) { return t !== d.renk; })[0];
    var sonra = onerilen();
    HIZMET.forEach(function (h) { if (!once[h[0]] !== !sonra[h[0]]) delete elle[h[0]]; });
    guncelle();
  }
  function ilk(x) { return x[0]; }
  function ikinciAd(x) { return x[1]; }
  function boncuk(b, x) {
    b.textContent = "";
    b.setAttribute("aria-label", x[1]);
    b.title = x[1];
    b.style.setProperty("--r", "rgb(" + x[2].join(",") + ")");
  }
  dugmeler($("s-model"), MODEL, ilk, ikinciAd, function (v) { degistir({ model: v }); });
  dugmeler($("s-renk"), RENK, ilk, ikinciAd, function (v) { degistir({ renk: v }); }, boncuk);
  dugmeler($("s-teknik"), TEKNIK, ilk, ikinciAd, function (v) { degistir({ teknik: v }); });
  dugmeler($("s-ton"), TON.map(function (t) { return bul(RENK, t); }), ilk, ikinciAd, function (v) { degistir({ ton: v }); }, boncuk);

  function makasYeri() {
    var yuzde = ((335 + d.boy * 3.75) / 740) * 100;
    makas.style.top = cizgi.style.top = yuzde + "%";
  }
  function boyAyarla(v) {
    v = Math.round(Math.min(100, Math.max(0, v)));
    if (v === d.boy) return;
    if (v < d.boy && d.model !== "topuz") ayna.kirp(335 + d.boy * 3.75);
    makas.classList.toggle("acik");
    degistir({ boy: v });
  }
  surgu.addEventListener("input", function () { boyAyarla(+surgu.value); });
  var tutulan = null;
  makas.addEventListener("pointerdown", function (e) {
    tutulan = { y: e.clientY, boy: d.boy };
    makas.setPointerCapture(e.pointerId);
    makas.classList.add("tutuk");
    e.preventDefault();
  });
  makas.addEventListener("pointermove", function (e) {
    if (!tutulan) return;
    var olcek = 740 / $("bust").clientHeight;
    boyAyarla(tutulan.boy + ((e.clientY - tutulan.y) * olcek) / 3.75);
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (t) {
    makas.addEventListener(t, function () { tutulan = null; makas.classList.remove("tutuk", "acik"); });
  });
  makas.addEventListener("keydown", function (e) {
    var adim = { ArrowUp: -5, ArrowLeft: -5, ArrowDown: 5, ArrowRight: 5, PageUp: -20, PageDown: 20, Home: -100, End: 100 }[e.key];
    if (!adim) return;
    e.preventDefault();
    boyAyarla(d.boy + adim);
  });

  /* ---------- randevu ---------- */
  var gunler = [];
  for (var i = 1; gunler.length < 6; i++) {
    var t = new Date();
    t.setDate(t.getDate() + i);
    if (t.getDay() !== 1) gunler.push(t);
  }
  function gunAdi(t) { return t.getDate() + " " + AY[t.getMonth()] + " " + GUN[t.getDay()]; }

  dugmeler($("r-hizmet"), HIZMET, ilk, ikinciAd, function (v) {
    elle[v] = !seciliHizmetler().some(function (h) { return h[0] === v; });
    guncelle();
  });
  dugmeler($("r-usta"), ["Fark etmez"].concat(USTA.map(function (u) { return u.ad; })), String, String, function (v) {
    secim.usta = v === "Fark etmez" ? null : v;
    guncelle();
  });
  gunler.forEach(function (t, n) {
    var b = el("button");
    b.type = "button";
    b.dataset.d = n;
    b.setAttribute("aria-label", gunAdi(t));
    b.setAttribute("aria-pressed", "false");
    b.appendChild(el("b", "", t.getDate()));
    b.appendChild(el("span", "", GUN[t.getDay()].slice(0, 3)));
    if (t.getDay() === 4 || t.getDay() === 5) b.lastChild.textContent = t.getDay() === 4 ? "Per" : "Cum";
    if (t.getDay() === 6) b.lastChild.textContent = "Cmt";
    if (t.getDay() === 3) b.lastChild.textContent = "Çar";
    b.addEventListener("click", function () {
      secim.gun = n;
      /* Örnek doluluk: günden güne değişir, aynı gün için hep aynıdır */
      [].forEach.call($("r-saat").children, function (s, k) {
        s.disabled = (k * 3 + n * 2) % 5 === 1;
        if (s.disabled && secim.saat === s.dataset.d) secim.saat = null;
      });
      guncelle();
    });
    $("r-gun").appendChild(b);
  });
  dugmeler($("r-saat"), SAAT, String, String, function (v) { secim.saat = v; guncelle(); });

  var mesaj = "";
  function sureYaz(dk) {
    var s = Math.floor(dk / 60), k = dk % 60;
    return (s ? s + " sa " : "") + (k ? k + " dk" : "");
  }
  function guncelle() {
    ayna.ayarla(olculer(d));
    var yazi = tarif();
    $("tarif").textContent = yazi;
    $("ayna").classList.toggle("ayna--topuz", d.model === "topuz");
    surgu.value = d.boy;
    $("boy-adi").textContent = boyEtiketi();
    $("boy-baslik").textContent = d.model === "topuz" ? "Topuz" : "Boy";
    surgu.setAttribute("aria-valuetext", boyEtiketi());
    makas.setAttribute("aria-valuenow", d.boy);
    makas.setAttribute("aria-valuetext", boyAdi(d.boy));
    makasYeri();
    bas($("s-model"), function (v) { return v === d.model; });
    bas($("s-renk"), function (v) { return v === d.renk; });
    bas($("s-teknik"), function (v) { return v === d.teknik; });
    bas($("s-ton"), function (v) { return v === d.ton; });
    $("renk-adi").textContent = bul(RENK, d.renk)[1];
    $("ton-adi").textContent = bul(RENK, d.ton)[1];
    [].forEach.call($("s-ton").children, function (b) { b.disabled = b.dataset.d === d.renk; });
    $("ikinci").hidden = d.teknik === "tek";

    var hizmet = seciliHizmetler();
    bas($("r-hizmet"), function (v) { return hizmet.some(function (h) { return h[0] === v; }); });
    bas($("r-usta"), function (v) { return v === (secim.usta || "Fark etmez"); });
    bas($("r-gun"), function (v) { return +v === secim.gun; });
    bas($("r-saat"), function (v) { return v === secim.saat; });

    var dk = 0, tl = 0;
    hizmet.forEach(function (h) { dk += h[2]; tl += h[3]; });
    var tutar = tl.toLocaleString("tr-TR") + " TL";
    $("sure").textContent = dk ? sureYaz(dk) : "-";
    $("tutar").textContent = tl ? tutar : "-";
    mesaj = [
      "Merhaba Salon Ayna, sitedeki aynada şunu denedim:",
      yazi + ".",
      "",
      "İşlem: " + (hizmet.length ? hizmet.map(function (h) { return h[1]; }).join(", ") : "koltukta konuşalım"),
      "Gün: " + (secim.gun === null ? "(gün seçilmedi)" : gunAdi(gunler[secim.gun])),
      "Saat: " + (secim.saat || "(saat seçilmedi)"),
      "Usta: " + (secim.usta || "fark etmez"),
      tl ? "Gördüğüm örnek fiyat: " + tutar : "",
    ].filter(function (s, i) { return s || i === 2; }).join("\n");
    $("mesaj").textContent = mesaj;
    if (secim.gun !== null && secim.saat) $("uyari").textContent = "";
  }

  $("gonder").addEventListener("click", function () {
    if (secim.gun === null || !secim.saat) {
      $("uyari").textContent = secim.gun === null ? "Önce bir gün ve saat seç." : "Bir de saat seç.";
      $(secim.gun === null ? "r-gun" : "r-saat").querySelector("button:not(:disabled)").focus();
      return;
    }
    window.ornekSoyle("Gerçek sitede bu mesaj salonun WhatsApp'ında hazır açılır. Bu bir örnek.");
  });
  $("kopyala").addEventListener("click", function () {
    var olmadi = function () { window.ornekSoyle("Kopyalanamadı. Mesajı elle seçip kopyalayabilirsin."); };
    if (!navigator.clipboard) return olmadi();
    navigator.clipboard.writeText(mesaj).then(function () { window.ornekSoyle("Mesaj kopyalandı."); }, olmadi);
  });

  /* ---------- hizmet listesi, ustalar, saatler ---------- */
  HIZMET.forEach(function (h) {
    var s = el("div");
    s.appendChild(el("dt", "", h[1]));
    s.appendChild(el("dd", "fiyat", h[3].toLocaleString("tr-TR") + " TL"));
    s.appendChild(el("dd", "acik", h[4]));
    s.appendChild(el("dd", "dk", sureYaz(h[2])));
    $("liste").appendChild(s);
  });

  USTA.forEach(function (u) {
    var li = el("li"), asili = el("div", "asili"), ic = el("div", "asili__ic"), bust = el("div", "asili__bust");
    bust.setAttribute("aria-hidden", "true");
    ic.appendChild(bust);
    asili.appendChild(ic);
    li.appendChild(asili);
    li.appendChild(el("h3", "", u.ad));
    li.appendChild(el("p", "", u.is));
    li.appendChild(el("p", "usta__ornek", u.ornek));
    var b = el("button", "hap hap--cizgi", "Bu saçı aynamda dene");
    b.type = "button";
    b.setAttribute("aria-label", u.ad + " ustanın saçını aynamda dene");
    b.addEventListener("click", function () {
      secim.usta = u.ad;
      degistir(u.d);
      $("ayna").scrollIntoView({ block: "center" });
      (d.model === "topuz" ? $("s-model").querySelector('[aria-pressed="true"]') : makas).focus({ preventScroll: true });
    });
    li.appendChild(b);
    $("ustalar").appendChild(li);
    /* aynalar ekrana yaklaşınca çizilir */
    var cizildi = false;
    var ciz = function () { if (!cizildi) { cizildi = true; new window.SacAynasi(bust, olculer(u.d)); } };
    if (!window.IntersectionObserver) return ciz();
    var g = new IntersectionObserver(function (k) {
      if (k.some(function (x) { return x.isIntersecting; })) { g.disconnect(); ciz(); }
    }, { rootMargin: "400px" });
    g.observe(asili);
  });

  var bugun = new Date().getDay();
  [1, 2, 3, 4, 5, 6, 0].forEach(function (n) {
    var tr = el("tr", n === bugun ? "bugun" : "");
    var th = el("th", "", GUN[n] + (n === bugun ? " (bugün)" : ""));
    th.scope = "row";
    tr.appendChild(th);
    tr.appendChild(el("td", "", n === 1 ? "Kapalı" : "10.00 - 20.00"));
    $("saatler").appendChild(tr);
  });

  guncelle();
})();
