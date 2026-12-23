/* Mobil uygulama sayfasındaki denenebilir telefon: örnek kafenin sipariş uygulaması.
   Hiçbir yere veri göndermez. Metinler aşağıdaki TEXT içinde. */
(function () {
  "use strict";
  var tel = document.getElementById("tel");
  var arkasi = document.getElementById("arkasi");
  if (!tel || !arkasi) return;

  var TEXT = {
    tr: { damga: "damga, beşincide kahve bizden", ver: "Siparişi ver", ekle: "Ekle: ", cikar: "Çıkar: ",
      adim: ["Sipariş alındı", "Közde pişiyor", "Hazır"], yeni: "Yeniden sipariş ver", bBas: "Telveli", bMetin: "Kahven hazır, köpüğü kaçmadan gel." },
    en: { damga: "stamps, the 5th coffee is on us", ver: "Place order", ekle: "Add: ", cikar: "Remove: ",
      adim: ["Order received", "Brewing on embers", "Ready"], yeni: "Order again", bBas: "Telveli", bMetin: "Your coffee is ready, come while the foam lasts." },
  };
  var URUN = [
    { ad: { tr: "Türk kahvesi", en: "Turkish coffee" }, f: 90, g: "kor" },
    { ad: { tr: "Dibek kahvesi", en: "Dibek coffee" }, f: 100, g: "kilim" },
    { ad: { tr: "Menengiç kahvesi", en: "Terebinth coffee" }, f: 110, g: "masa" },
    { ad: { tr: "Fallı kahve", en: "Coffee with a reading" }, f: 120, g: "fal" },
    { ad: { tr: "Fıstıklı baklava", en: "Pistachio baklava" }, f: 180, g: "baklava" },
  ];
  var ADIM_MS = 2000;
  var adet = [0, 0, 0, 0, 0];
  var damga = 3;
  var ekran = "menu";
  var adim = 0;
  var bildirim = false;
  var saat = 0;

  function dil() {
    return document.documentElement.lang === "en" ? "en" : "tr";
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function dugme(cls, text, fn, label) {
    var b = el("button", cls, text);
    b.type = "button";
    if (label) b.setAttribute("aria-label", label);
    b.addEventListener("click", fn);
    return b;
  }
  function foto(ad) {
    var im = el("img");
    im.src = "/ornek/kafe/img/" + ad + ".webp";
    im.alt = "";
    im.loading = "lazy";
    return im;
  }
  function vurgula(n) {
    [].forEach.call(arkasi.children, function (li, i) {
      li.classList.toggle("is-on", i === n);
    });
  }

  function ust(T) {
    var u = el("div", "tel__ust");
    u.appendChild(el("b", "tel__marka", "Telveli"));
    var d = u.appendChild(el("div", "tel__damga"));
    for (var i = 0; i < 5; i++) d.appendChild(el("i", i < damga ? "is-dolu" : ""));
    d.appendChild(el("span", "", damga + " " + T.damga));
    return u;
  }

  function menu(T, L) {
    var ul = el("ul", "tel__liste");
    var toplam = 0;
    var parca = [];
    URUN.forEach(function (u, i) {
      var ad = u.ad[L];
      var li = ul.appendChild(el("li"));
      li.appendChild(foto(u.g));
      var y = li.appendChild(el("div"));
      y.appendChild(el("b", "", ad));
      y.appendChild(el("small", "", u.f + " ₺"));
      var k = li.appendChild(el("div", "tel__adet"));
      var eksi = dugme("", null, function () { degis(-1); }, T.cikar + ad);
      eksi.appendChild(el("span", "", "−"));
      var sayi = el("output", "", "");
      var arti = dugme("", null, function () { degis(1); }, T.ekle + ad);
      arti.appendChild(el("span", "", "+"));
      k.appendChild(eksi);
      k.appendChild(sayi);
      k.appendChild(arti);
      function degis(n) {
        adet[i] = Math.max(0, Math.min(9, adet[i] + n));
        if (!adet[i] && n < 0) arti.focus();
        guncelle();
      }
      parca.push(function () {
        eksi.hidden = sayi.hidden = !adet[i];
        sayi.textContent = adet[i] || "";
      });
    });
    var ver = dugme("tel__siparis", null, function () {
      siparis();
    });
    var yazi = ver.appendChild(el("span", "", T.ver));
    var tutar = ver.appendChild(el("span"));
    function guncelle() {
      toplam = URUN.reduce(function (t, u, i) { return t + u.f * adet[i]; }, 0);
      parca.forEach(function (f) { f(); });
      ver.disabled = !toplam;
      tutar.textContent = toplam ? toplam + " ₺" : "";
      yazi.textContent = T.ver;
    }
    guncelle();
    tel.appendChild(ul);
    tel.appendChild(ver);
  }

  function durum(T) {
    var d = el("div", "tel__durum");
    var h = d.appendChild(el("div", "tel__halka"));
    h.innerHTML = '<svg viewBox="0 0 176 176" aria-hidden="true"><circle cx="88" cy="88" r="84"/><circle class="is-dolu" cx="88" cy="88" r="84" pathLength="100"/></svg>';
    h.appendChild(foto("kor"));
    var ol = d.appendChild(el("ol"));
    ol.setAttribute("aria-live", "polite");
    T.adim.forEach(function (a, i) {
      ol.appendChild(el("li", i <= adim ? "is-on" : "", a));
    });
    var yeni = d.appendChild(dugme("tel__yeni", T.yeni, function () {
      clearTimeout(saat);
      adet = [0, 0, 0, 0, 0];
      if (damga >= 5) damga = 0;
      ekran = "menu";
      bildirim = false;
      ciz();
      tel.querySelector(".tel__liste button:not([hidden])").focus({ preventScroll: true });
    }));
    yeni.hidden = adim < 2;
    tel.appendChild(d);
    var halka = h.querySelector(".is-dolu");
    halka.style.strokeDashoffset = 100 - adim * 50;
    if (adim < 2) {
      void halka.getBoundingClientRect();
      halka.style.strokeDashoffset = 100 - (adim + 1) * 50;
    }
    var b = tel.appendChild(el("div", "tel__bildirim"));
    b.setAttribute("role", "status");
    if (adim === 2) {
      b.appendChild(el("i", "", "T")).setAttribute("aria-hidden", "true");
      var m = b.appendChild(el("div"));
      m.appendChild(el("b", "", T.bBas));
      m.appendChild(document.createTextNode(T.bMetin));
      if (bildirim) b.classList.add("is-on");
    }
  }

  function siparis() {
    ekran = "durum";
    adim = 0;
    bildirim = false;
    ciz();
    ilerle();
  }
  function ilerle() {
    clearTimeout(saat);
    saat = setTimeout(function () {
      adim++;
      if (adim === 2) damga = Math.min(5, damga + 1);
      ciz();
      if (adim < 2) return ilerle();
      // Hazır: bildirim yukarıdan iner
      setTimeout(function () {
        bildirim = true;
        var b = tel.querySelector(".tel__bildirim");
        if (b) b.classList.add("is-on");
      }, 350);
    }, ADIM_MS);
  }

  function ciz() {
    var L = dil();
    var T = TEXT[L];
    tel.textContent = "";
    tel.appendChild(ust(T));
    if (ekran === "menu") menu(T, L);
    else durum(T);
    vurgula(ekran === "menu" ? 0 : adim < 2 ? 1 : 2);
  }

  ciz();
  new MutationObserver(ciz).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
