/* =============================================================
   SERA: Arduino sayfasındaki simülasyon
   -------------------------------------------------------------
   Ziyaretçi sıcaklığı, toprak nemini ve gün ışığını değiştirir;
   cihaz kurallara göre fanı, pompayı, lambayı çalıştırır.
   Fan havayı soğutur, pompa toprağı ıslatır: sürgüler kendiliğinden
   normale döner. "Hareketi azalt" açıksa yalnız açık/kapalı değişir.
   ============================================================= */
(function () {
  "use strict";
  var kok = document.getElementById("sera");
  var resim = document.getElementById("sera-resim");
  var kural = document.getElementById("sera-kural");
  var olay = document.getElementById("sera-olay");
  if (!kok || !resim || !kural || !olay) return;

  var TEXT = {
    tr: { fan: "FAN", pompa: "POMPA", lamba: "LAMBA", olay: "Serada neler oluyor",
      fan1: "hava ısındı, fan açıldı", fan0: "hava serinledi, fan durdu",
      pompa1: "toprak kurudu, pompa açıldı", pompa0: "toprak ıslandı, pompa durdu",
      lamba1: "ışık azaldı, lamba yandı", lamba0: "gün ışığı yeterli, lamba söndü", bos: "her şey yolunda" },
    en: { fan: "FAN", pompa: "PUMP", lamba: "LAMP", olay: "What is happening",
      fan1: "air is hot, fan on", fan0: "air has cooled, fan off",
      pompa1: "soil is dry, pump on", pompa0: "soil is wet, pump off",
      lamba1: "light is low, lamp on", lamba0: "enough daylight, lamp off", bos: "all is well" },
  };
  // Resmin altındaki üç kural; çalışan yanar
  var KURAL = [
    { k: "fan", tr: ["Hava ısınırsa", "fan açılır"], en: ["If the air gets hot", "the fan starts"] },
    { k: "pompa", tr: ["Toprak kurursa", "pompa sular"], en: ["If the soil dries out", "the pump waters it"] },
    { k: "lamba", tr: ["Işık azalırsa", "lamba yanar"], en: ["If the light fades", "the lamp comes on"] },
  ];

  var hareketsiz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var g = { isi: 34, nem: 58, isik: 75 };
  var acik = { fan: false, pompa: false, lamba: false };
  var tut = { isi: 0, nem: 0, isik: 0 }; // bu ana kadar ziyaretçinin elinde
  var olaylar = ["bos"]; // en yenisi başta
  var girdi = {};
  var cikti = {};
  ["isi", "nem", "isik"].forEach(function (k) {
    girdi[k] = document.getElementById(k);
    cikti[k] = document.getElementById(k + "-d");
  });

  /* --- Çizim --- */
  function bitki(x, s, faz) {
    var yaprak = "M0 0C10 -16 34 -20 48 -8C36 4 14 8 0 0Z";
    var out = '<g transform="translate(' + x + ' 338) scale(' + s + ')"><path class="sera__sap" d="M0 0C-3 -30 4 -60 0 -104"/>';
    [[-18, 1], [-36, -1], [-54, 1], [-72, -1], [-90, 1]].forEach(function (y, i) {
      out += '<g transform="translate(0 ' + y[0] + ") scale(" + y[1] * (1 - i * 0.09) + " " + (1 - i * 0.09) + ')"><path class="sera__yaprak" style="transition-delay:' + (i + faz) * 40 + 'ms" d="' + yaprak + '"/></g>';
    });
    return out + '<circle class="sera__meyve" cx="13" cy="-34" r="9"/><circle class="sera__meyve" cx="-13" cy="-56" r="8"/><circle class="sera__meyve" cx="11" cy="-80" r="6.5"/></g>';
  }
  var damla = "";
  for (var i = 0; i < 9; i++) damla += '<path class="sera__damla" style="animation-delay:' + -((i * 37) % 90) / 100 + 's" d="M' + (206 + i * 33) + ' 222c4 6 5 8 5 11a5 5 0 0 1-10 0c0-3 1-5 5-11z"/>';
  function pin(x, y, n) {
    var s = "";
    for (var j = 0; j < n; j++) s += '<rect x="' + (x + j * 10) + '" y="' + y + '" width="6" height="6" rx="1" fill="#c9a24a"/>';
    return '<rect x="' + (x - 4) + '" y="' + (y - 4) + '" width="' + (n * 10 + 4) + '" height="14" rx="2" fill="#17191d"/>' + s;
  }
  resim.innerHTML =
    '<svg viewBox="0 0 780 460" role="img" aria-labelledby="sera-baslik"><title id="sera-baslik"></title>' +
    "<defs>" +
    '<linearGradient id="s-cam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".5" stop-color="#d8f0ea" stop-opacity=".26"/><stop offset="1" stop-color="#fff" stop-opacity=".4"/></linearGradient>' +
    '<linearGradient id="s-huzme" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd66b" stop-opacity=".85"/><stop offset="1" stop-color="#ffd66b" stop-opacity="0"/></linearGradient>' +
    '<linearGradient id="s-depo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5d7f93"/><stop offset=".35" stop-color="#a9c6d3"/><stop offset="1" stop-color="#48697c"/></linearGradient>' +
    '<linearGradient id="s-kart" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#12808a"/><stop offset="1" stop-color="#0a5a63"/></linearGradient>' +
    '<clipPath id="s-kirp"><rect width="780" height="460" rx="22"/></clipPath></defs>' +
    '<g clip-path="url(#s-kirp)">' +
    '<rect width="780" height="460" fill="#1d2b45"/><rect class="sera__gok" width="780" height="460" fill="#bfe3ee"/>' +
    '<g class="sera__yildiz" fill="#fff"><circle cx="60" cy="60" r="2"/><circle cx="118" cy="128" r="1.5"/><circle cx="205" cy="40" r="1.8"/><circle cx="430" cy="34" r="1.6"/><circle cx="500" cy="84" r="2"/><circle cx="36" cy="190" r="1.4"/></g>' +
    '<circle class="sera__gunes" cx="84" cy="88" r="34" fill="#ffc83d"/>' +
    '<path d="M0 372C120 344 250 366 400 358S680 340 780 364V460H0Z" fill="#7fa65a"/><path d="M0 398C160 380 420 398 780 388V460H0Z" fill="#69904a"/>' +
    // sera içi
    '<path d="M150 152L330 62L510 152V384H150Z" fill="url(#s-cam)"/>' +
    '<path class="sera__huzme" d="M306 124H354L452 340H208Z" fill="url(#s-huzme)"/>' +
    '<path d="M168 336H492V384H168Z" fill="#8a5a34"/><path class="sera__toprak" d="M168 336C200 326 240 340 280 331S380 340 420 330S470 334 492 332V352H168Z" fill="#3d2414"/>' +
    bitki(228, 1, 0) + bitki(330, 1.12, 1) + bitki(432, 0.96, 2) +
    // damlama borusu
    '<path d="M196 216H480" stroke="#2f3a42" stroke-width="7"/>' + damla +
    // lamba
    '<path d="M330 66V104" stroke="#2f3a42" stroke-width="3"/><path d="M302 124C302 108 316 100 330 100S358 108 358 124Z" fill="#38434b"/><ellipse class="sera__ampul" cx="330" cy="125" rx="17" ry="7"/>' +
    // fan
    '<circle cx="180" cy="184" r="27" fill="#e8ecec" stroke="#2f3a42" stroke-width="5"/><g transform="translate(180 184)"><g class="sera__pervane"><path d="M0 0C-9 -8 -9 -20 0 -22C7 -18 6 -8 0 0ZM0 0C11 -4 21 2 19 11C12 15 4 8 0 0ZM0 0C-2 12 -12 18 -19 11C-19 3 -9 -1 0 0Z" fill="#4c5c66"/></g><circle r="4" fill="#2f3a42"/></g>' +
    '<g class="sera__hava" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"><path d="M138 172C122 164 112 180 94 172"/><path d="M136 187C118 180 106 196 84 187"/><path d="M138 202C122 194 112 210 96 202"/></g>' +
    // termometre
    '<rect x="476" y="236" width="14" height="72" rx="7" fill="#fff" stroke="#2f3a42" stroke-width="2.5"/><rect class="sera__civa" x="480" y="240" width="6" height="64" rx="3" fill="#d4312e"/><circle cx="483" cy="308" r="10" fill="#d4312e" stroke="#2f3a42" stroke-width="2.5"/>' +
    // sera iskeleti
    '<g fill="none" stroke="#f7faf9" stroke-width="7" stroke-linejoin="round"><path d="M150 384V152L330 62L510 152V384"/><path d="M150 152H510" stroke-width="4"/><path d="M270 92V152M390 92V152" stroke-width="3.5"/></g><path d="M142 384H518" stroke="#55606a" stroke-width="9" stroke-linecap="round"/>' +
    // su deposu + hortum
    '<path class="sera__hortum" d="M480 216H560V338" fill="none" stroke="#2f3a42" stroke-width="7" stroke-linejoin="round"/><rect x="536" y="316" width="112" height="86" rx="12" fill="url(#s-depo)"/><path d="M536 342H648M536 372H648" stroke="#3b5868" stroke-width="2" opacity=".6"/><rect x="546" y="300" width="28" height="24" rx="5" fill="#38434b"/>' +
    // kablolar
    '<g class="sera__kablo" data-k="fan"><path d="M560 92H536V26H216L180 62V152"/><path class="sera__akim" pathLength="100" d="M560 92H536V26H216L180 62V152"/></g>' +
    '<g class="sera__kablo" data-k="lamba"><path d="M560 116H524V44H344L330 58V96"/><path class="sera__akim" pathLength="100" d="M560 116H524V44H344L330 58V96"/></g>' +
    '<g class="sera__kablo" data-k="pompa"><path d="M604 196V252L574 282V302"/><path class="sera__akim" pathLength="100" d="M604 196V252L574 282V302"/></g>' +
    // kart
    '<g><rect x="554" y="56" width="204" height="144" rx="12" fill="url(#s-kart)" stroke="#063f46" stroke-width="2"/><rect x="738" y="78" width="30" height="34" rx="3" fill="#cfd4d6"/><rect x="732" y="142" width="30" height="36" rx="4" fill="#17191d"/>' + pin(620, 64, 11) + pin(620, 182, 11) +
    '<rect x="632" y="132" width="86" height="26" rx="3" fill="#17191d"/><g stroke="#cfd4d6" stroke-width="2.5"><path d="M640 129v-4M652 129v-4M664 129v-4M676 129v-4M688 129v-4M700 129v-4M712 129v-4M640 165v-4M652 165v-4M664 165v-4M676 165v-4M688 165v-4M700 165v-4M712 165v-4"/></g>' +
    '<text x="634" y="108" fill="#e9fbf8" font-size="17" font-weight="600">HK UNO</text>' +
    ["fan", "lamba", "pompa"].map(function (k, n) {
      var y = 92 + n * 32;
      return '<g class="sera__led" data-k="' + k + '"><circle cx="572" cy="' + y + '" r="12" class="sera__hale"/><circle cx="572" cy="' + y + '" r="6.5" class="sera__isik"/><text x="586" y="' + (y + 4) + '" fill="#e9fbf8" font-size="10.5" font-weight="600"></text></g>';
    }).join("") + "</g></g></svg>";

  function dil() {
    return TEXT[document.documentElement.lang === "en" ? "en" : "tr"];
  }

  KURAL.forEach(function (r) {
    r.el = document.createElement("li");
    r.eger = r.el.appendChild(document.createElement("span"));
    r.o = r.el.appendChild(document.createElement("b"));
    kural.appendChild(r.el);
  });

  function etiketler() {
    var T = dil();
    resim.querySelectorAll(".sera__led").forEach(function (x) {
      x.querySelector("text").textContent = T[x.getAttribute("data-k")];
    });
    resim.querySelector("title").textContent = T === TEXT.en ? "Greenhouse with a fan, pump and lamp that run on their own" : "Kendi çalışan fanı, pompası ve lambası olan sera";
    KURAL.forEach(function (r) {
      var m = T === TEXT.en ? r.en : r.tr;
      r.eger.textContent = m[0] + " ";
      r.o.textContent = m[1];
    });
    yazOlay();
  }
  function yazOlay() {
    var T = dil();
    olay.textContent = "";
    var b = document.createElement("b");
    b.textContent = T.olay;
    olay.appendChild(b);
    olaylar.forEach(function (o) {
      var s = document.createElement("span");
      s.textContent = T[o].charAt(0).toLocaleUpperCase(document.documentElement.lang) + T[o].slice(1);
      olay.appendChild(s);
    });
  }

  function karar() {
    var y = {
      fan: g.isi > 28 ? true : g.isi < 24 ? false : acik.fan,
      pompa: g.nem < 35 ? true : g.nem > 60 ? false : acik.pompa,
      lamba: g.isik < 30,
    };
    ["fan", "pompa", "lamba"].forEach(function (k) {
      if (y[k] === acik[k]) return;
      acik[k] = y[k];
      olaylar = [k + (y[k] ? "1" : "0")].concat(olaylar).slice(0, 5);
      yazOlay();
    });
  }

  function ciz() {
    var birim = { isi: " °C", nem: "%", isik: "%" };
    ["isi", "nem", "isik"].forEach(function (k) {
      var v = Math.round(g[k]);
      if (+girdi[k].value !== v && Date.now() > tut[k]) girdi[k].value = v;
      cikti[k].textContent = k === "isi" ? v + birim.isi : dil() === TEXT.en ? v + "%" : "%" + v;
      girdi[k].style.setProperty("--dolu", ((v - girdi[k].min) / (girdi[k].max - girdi[k].min)) * 100 + "%");
    });
    ["fan", "pompa", "lamba"].forEach(function (k) {
      kok.classList.toggle("is-" + k, acik[k]);
    });
    kok.style.setProperty("--gun", (g.isik / 100).toFixed(2));
    kok.style.setProperty("--kuru", Math.max(0, Math.min(1, (45 - g.nem) / 40)).toFixed(2));
    kok.style.setProperty("--civa", ((g.isi - 5) / 42).toFixed(2));
    KURAL.forEach(function (r) {
      r.el.classList.toggle("is-on", acik[r.k]);
    });
  }

  ["isi", "nem", "isik"].forEach(function (k) {
    var x = girdi[k];
    x.value = g[k];
    x.addEventListener("pointerdown", function () { tut[k] = Infinity; });
    ["pointerup", "pointercancel", "blur"].forEach(function (tur) {
      x.addEventListener(tur, function () { tut[k] = Date.now() + 700; });
    });
    x.addEventListener("input", function () {
      if (tut[k] !== Infinity) tut[k] = Date.now() + 1500; // klavye
      g[k] = +x.value;
      olay.setAttribute("aria-live", "polite");
      karar();
      ciz();
    });
  });
  olay.setAttribute("aria-live", "off"); // ziyaretçi dokunana kadar ekran okuyucuyu meşgul etme

  function adim() {
    var n = Date.now();
    if (n > tut.isi) g.isi += acik.fan ? -0.16 : g.isik > 30 && g.isi < 36 ? 0.03 : 0;
    if (n > tut.nem) g.nem = Math.max(0, g.nem + (acik.pompa ? 0.7 : -0.06));
    karar();
    ciz();
  }

  etiketler();
  karar();
  ciz();
  new MutationObserver(function () { etiketler(); ciz(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  if (hareketsiz) return;
  var saat = 0;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      var gorunur = es[es.length - 1].isIntersecting;
      kok.classList.toggle("is-dur", !gorunur);
      clearInterval(saat);
      if (gorunur) saat = setInterval(adim, 100);
    }).observe(kok);
  } else saat = setInterval(adim, 100);
})();
