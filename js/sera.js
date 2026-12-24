/* =============================================================
   SERA: Arduino sayfasındaki simülasyon
   -------------------------------------------------------------
   Ziyaretçi havayı seçer, sürgüleri oynatır ya da seranın bir gününü
   izler. Sera ısıtıcıyı, fanı, pompayı, lambayı ve perdeyi kurallara
   göre kendisi çalıştırır, yaptığını telefona bildirir.
   "Hareketi azalt" açıksa kendiliğinden bir şey kıpırdamaz, gün
   düğmesi saati dörder dörder ilerletir.
   ============================================================= */
(function () {
  "use strict";
  function al(id) { return document.getElementById(id); }
  var kok = al("sera"), resim = al("sera-resim"), kural = al("sera-kural"), tel = al("sera-tel");
  var canli = al("sera-canli"), gunDugme = al("sera-gun"), iklimler = al("sera-iklim");
  if (!kok || !resim || !kural || !tel || !canli || !gunDugme || !iklimler) return;

  var TEXT = {
    tr: { fan: "FAN", isitici: "ISITICI", pompa: "POMPA", lamba: "LAMBA", perde: "PERDE",
      gun: "Seranın bir gününü izle", yine: "Günü yeniden izle", dur: "Durdur, saat ", adim: "Saati ilerlet, şimdi ",
      seram: "Seram", hava: "Hava", toprak: "Toprak", depo: "Su deposu", simdi: "şimdi", once: "az önce", doldur: "Depoyu doldur",
      n: { fan: "Hava ısındı, fanı açtım.", isitici: "Hava soğudu, ısıtıcıyı yaktım.", pompa: "Toprak kurudu, suluyorum.",
        lamba: "Işık azaldı, lambayı yaktım.", perde: "Güneş çok yaktı, perdeyi çektim.", su: "Depoda su azaldı, haberin olsun.",
        dolu: "Depo doldu, sulamaya hazırım.", yagmur: "Yağmur yağıyor, depo doluyor.", kar: "Kar yağıyor, içerisi bende.",
        bos: "Her şey yolunda, domateslerin keyfi yerinde." },
      son: function (n, su) { return "Gün bitti. Bugün " + n + " kez kendim harekete geçtim, sen " + (su ? "yalnız depoyu doldurdun." : "hiçbir şeye dokunmadın."); },
      resim: "Fanı, ısıtıcısı, pompası, lambası ve perdesi kendi çalışan sera" },
    en: { fan: "FAN", isitici: "HEATER", pompa: "PUMP", lamba: "LAMP", perde: "SHADE",
      gun: "Watch a day in the greenhouse", yine: "Watch the day again", dur: "Stop, it is ", adim: "Move time on, now ",
      seram: "My greenhouse", hava: "Air", toprak: "Soil", depo: "Water tank", simdi: "now", once: "just now", doldur: "Fill the tank",
      n: { fan: "It got hot, I started the fan.", isitici: "It got cold, I turned on the heater.", pompa: "The soil dried out, I am watering.",
        lamba: "The light faded, I turned on the lamp.", perde: "The sun was too strong, I drew the shade.", su: "The water tank is running low.",
        dolu: "The tank is full, ready to water.", yagmur: "It is raining, the tank is filling.", kar: "It is snowing, I have the inside covered.",
        bos: "All is well, the tomatoes are happy." },
      son: function (n, su) { return "The day is over. I acted " + n + " times on my own and you " + (su ? "only filled the tank." : "touched nothing."); },
      resim: "Greenhouse with a fan, heater, pump, lamp and shade that run on their own" },
  };

  // Kurallar: çalışan yanar. Simgeler 32x32, çizgi
  var KURAL = [
    { k: "isitici", tr: ["Hava soğursa", "ısıtıcı yanar"], en: ["If the air gets cold", "the heater comes on"],
      c: "M16 4c1 5 8 8 8 15a8 8 0 0 1-16 0c0-4 2-6 4-8 0 3 1 4 2 5 2-3 3-7 2-12z" },
    { k: "fan", tr: ["Hava ısınırsa", "fan döner"], en: ["If the air gets hot", "the fan starts"],
      c: "M16 16C11 12 11 4 16 3C21 4 21 12 16 16ZM16 16C22 13.7 28.9 17.7 27.3 22.5C23.9 26.3 17 22.3 16 16ZM16 16C10 13.7 3.1 17.7 4.7 22.5C8.1 26.3 15 22.3 16 16Z" },
    { k: "pompa", tr: ["Toprak kurursa", "su gelir"], en: ["If the soil dries out", "the water runs"],
      c: "M16 4c5 6 8 10 8 15a8 8 0 0 1-16 0c0-5 3-9 8-15zM12 20c0 2 1 3 3 4" },
    { k: "lamba", tr: ["Işık azalırsa", "lamba yanar"], en: ["If the light fades", "the lamp comes on"],
      c: "M12 22c0-3-4-5-4-10a8 8 0 0 1 16 0c0 5-4 7-4 10zM13 27h6" },
    { k: "perde", tr: ["Güneş yakarsa", "perde çekilir"], en: ["If the sun is too strong", "the shade is drawn"],
      c: "M4 6h24M6 6v17c3 3 4 3 6 0 2 3 5 3 8 0 2 3 4 3 6 0V6M12 6v17M20 6v17" },
    { k: "su", tr: ["Su azalırsa", "telefonuna haber gelir"], en: ["If the water runs low", "your phone tells you"],
      c: "M10 3h12a2 2 0 0 1 2 2v22a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM14 25h4M12 9h8v6h-8z" },
  ];
  var AYGIT = ["isitici", "fan", "pompa", "lamba", "perde"];
  var DEGER = ["isi", "nem", "isik"];

  // Havalar: dis = dışarının içeriyi çektiği sıcaklık, kalanı seçilince gidilecek değerler
  var IKLIM = {
    gunes: { dis: 31, isi: 27, isik: 75 },
    sicak: { dis: 40, isi: 37, isik: 100, nem: 31 },
    yagmur: { dis: 19, isi: 20, isik: 24, yagis: "yagmur" },
    kar: { dis: -4, isi: 9, isik: 4, yagis: "kar" },
  };
  // Seranın bir günü: [saat, dışarısı, ışık, yağış]; 06.00'dan ertesi sabaha
  var GUN = [[6, 2, 10], [8, 14, 42], [10, 27, 72], [12, 39, 96], [14.5, 41, 100], [16, 32, 74], [16.6, 24, 46, "yagmur"], [19, 18, 36, "yagmur"],
    [20.5, 12, 14], [22.5, 2, 4], [24, -4, 2, "kar"], [28.5, -5, 2, "kar"], [29.6, 2, 8], [30, 4, 14]];
  var GUN_ADIM = 1 / 11; // 100 ms'de geçen saat: bütün gün yaklaşık yarım dakika

  var hareketsiz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var g = { isi: 27, nem: 58, isik: 75, depo: 46 };
  var acik = { isitici: false, fan: false, pompa: false, lamba: false, perde: false, su: false };
  var tut = { isi: 0, nem: 0, isik: 0 }; // bu ana kadar ziyaretçinin elinde
  var iklim = "gunes", dis = 31, yagis = "", hedef = null, gecis = 0;
  var saat = null, sayi = 0, izlendi = false, doluyor = false, elle = false; // saat null değilse gün oynuyor
  var kart = [{ k: "bos", s: "" }]; // en yeni bildirim başta
  var girdi = {}, cikti = {};
  DEGER.forEach(function (k) { girdi[k] = al(k); cikti[k] = al(k + "-d"); });

  /* --- Çizim --- */
  function bitki(x, s, faz) {
    var yaprak = "M0 0C10 -16 34 -20 48 -8C36 4 14 8 0 0Z";
    var out = '<g transform="translate(' + x + ' 338) scale(' + s + ')"><path class="sera__sap" d="M0 0C-3 -30 4 -60 0 -104"/>';
    [[-18, 1], [-36, -1], [-54, 1], [-72, -1], [-90, 1]].forEach(function (y, i) {
      out += '<g transform="translate(0 ' + y[0] + ") scale(" + y[1] * (1 - i * 0.09) + " " + (1 - i * 0.09) + ')"><path class="sera__yaprak" style="transition-delay:' + (i + faz) * 40 + 'ms" d="' + yaprak + '"/></g>';
    });
    return out + '<circle class="sera__meyve" cx="13" cy="-34" r="9"/><circle class="sera__meyve" cx="-13" cy="-56" r="8"/><circle class="sera__meyve" cx="11" cy="-80" r="6.5"/></g>';
  }
  function pin(x, y, n) {
    var s = "";
    for (var j = 0; j < n; j++) s += '<rect x="' + (x + j * 10) + '" y="' + y + '" width="6" height="6" rx="1" fill="#c9a24a"/>';
    return '<rect x="' + (x - 4) + '" y="' + (y - 4) + '" width="' + (n * 10 + 4) + '" height="14" rx="2" fill="#17191d"/>' + s;
  }
  function kablo(k, d) {
    return '<g class="sera__kablo" data-k="' + k + '"><path d="' + d + '"/><path class="sera__akim" d="' + d + '"/></g>';
  }
  function bulut(x, y, s, n) {
    return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')"><path class="sera__bulut sera__bulut--' + n + '" d="M-52 18a19 19 0 0 1 4-37 28 28 0 0 1 52-9 22 22 0 0 1 33 16 16 16 0 0 1 11 30z"/></g>';
  }
  var damla = "", yagmur = "", kar = ["", "", ""], i;
  for (i = 0; i < 9; i++) damla += '<path class="sera__damla" style="animation-delay:' + -((i * 37) % 90) / 100 + 's" d="M' + (246 + i * 28) + ' 222c4 6 5 8 5 11a5 5 0 0 1-10 0c0-3 1-5 5-11z"/>';
  for (i = 0; i < 27; i++) yagmur += '<path style="animation-delay:-' + ((i * 29) % 70) / 100 + 's" d="M' + (i * 32 - 16) + " " + -((i * 53) % 60) + 'l-46 520"/>';
  for (i = 0; i < 54; i++) {
    var ky = (i * 97) % 460, kx = (i * 151) % 780, kr = 2.2 + (i % 3) * 1.1;
    kar[i % 3] += '<circle cx="' + kx + '" cy="' + ky + '" r="' + kr + '"/><circle cx="' + kx + '" cy="' + (ky - 460) + '" r="' + kr + '"/>';
  }
  var TEPE1 = "M0 372C120 344 250 366 400 358S680 340 780 364V460H0Z", TEPE2 = "M0 398C160 380 420 398 780 388V460H0Z";

  resim.innerHTML =
    '<svg viewBox="0 0 780 460" role="img" aria-labelledby="sera-baslik"><title id="sera-baslik"></title>' +
    "<defs>" +
    '<linearGradient id="s-cam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".5" stop-color="#d8f0ea" stop-opacity=".26"/><stop offset="1" stop-color="#fff" stop-opacity=".4"/></linearGradient>' +
    '<linearGradient id="s-huzme" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd66b" stop-opacity=".85"/><stop offset="1" stop-color="#ffd66b" stop-opacity="0"/></linearGradient>' +
    '<radialGradient id="s-kor"><stop offset="0" stop-color="#ff7a26" stop-opacity=".75"/><stop offset="1" stop-color="#ff7a26" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="s-buz" cx=".5" cy=".62" r=".62"><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#f3fbff" stop-opacity=".95"/></radialGradient>' +
    '<linearGradient id="s-depo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".22" stop-color="#fff" stop-opacity=".62"/><stop offset=".45" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#0c2a3a" stop-opacity=".3"/></linearGradient>' +
    '<linearGradient id="s-kart" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#12808a"/><stop offset="1" stop-color="#0a5a63"/></linearGradient>' +
    '<clipPath id="s-kirp"><rect width="780" height="460" rx="22"/></clipPath><clipPath id="s-kap"><rect x="536" y="316" width="112" height="86" rx="12"/></clipPath></defs>' +
    '<g clip-path="url(#s-kirp)">' +
    // gökyüzü
    '<rect width="780" height="460" fill="#16213a"/><rect class="sera__gok" width="780" height="460" fill="#bfe3ee"/>' +
    '<g class="sera__yildiz" fill="#fff"><circle cx="60" cy="150" r="2"/><circle cx="118" cy="128" r="1.5"/><circle cx="205" cy="40" r="1.8"/><circle cx="430" cy="30" r="1.6"/><circle cx="500" cy="84" r="2"/><circle cx="36" cy="214" r="1.4"/><circle cx="712" cy="28" r="1.7"/><circle cx="700" cy="250" r="1.6"/>' +
    '<path d="M96 58a32 32 0 1 0 22 56 27 27 0 0 1-22-56z" fill="#f4ecd2"/></g>' +
    '<g class="sera__gunes"><circle class="sera__yakan" cx="84" cy="88" r="60" fill="#ffc83d"/><circle cx="84" cy="88" r="34" fill="#ffc83d"/></g>' +
    '<g class="sera__bulutlar">' + bulut(96, 66, 1.25, 1) + bulut(392, 40, 1, 2) + bulut(700, 276, 0.9, 3) + "</g>" +
    '<path d="' + TEPE1 + '" fill="#7fa65a"/><path d="' + TEPE2 + '" fill="#69904a"/>' +
    '<g class="sera__kar-yer"><path d="' + TEPE1 + '" fill="#dfeaf1"/><path d="' + TEPE2 + '" fill="#f6fafc"/></g>' +
    '<path class="sera__gece" d="' + TEPE1 + '" fill="#101a30"/>' +
    '<g class="sera__yagmur">' + yagmur + '</g><g class="sera__kar">' + kar.map(function (k, n) { return '<g class="sera__kar-' + n + '">' + k + "</g>"; }).join("") + "</g>" +
    // sera içi
    '<path class="sera__ic" d="M150 152L330 62L510 152V384H150Z" fill="#33405a"/><path d="M150 152L330 62L510 152V384H150Z" fill="url(#s-cam)"/>' +
    '<path class="sera__golge" d="M150 152L330 62L510 152V384H150Z" fill="#2a2412"/>' +
    '<path class="sera__huzme" d="M306 124H354L452 340H208Z" fill="url(#s-huzme)"/>' +
    '<circle class="sera__kor" cx="182" cy="336" r="118" fill="url(#s-kor)"/>' +
    '<path d="M214 336H492V384H214Z" fill="#8a5a34"/><path class="sera__toprak" d="M214 336C240 327 276 340 312 331S396 340 432 330S474 334 492 332V352H214Z" fill="#3d2414"/>' +
    bitki(262, 0.94, 0) + bitki(348, 1.06, 1) + bitki(432, 0.9, 2) +
    // damlama borusu
    '<path d="M236 216H480" stroke="#2f3a42" stroke-width="7" stroke-linecap="round"/>' + damla +
    // lamba
    '<path d="M330 66V104" stroke="#2f3a42" stroke-width="3"/><path d="M302 124C302 108 316 100 330 100S358 108 358 124Z" fill="#38434b"/><ellipse class="sera__ampul" cx="330" cy="125" rx="17" ry="7"/>' +
    // perde: tepeden saçağa iner
    '<g class="sera__perde"><path pathLength="100" d="M327 78L156 163.5"/><path pathLength="100" d="M333 78L504 163.5"/></g>' +
    // fan
    '<circle cx="180" cy="184" r="27" fill="#e8ecec" stroke="#2f3a42" stroke-width="5"/><g transform="translate(180 184)"><g class="sera__pervane"><path d="M0 0C-9 -8 -9 -20 0 -22C7 -18 6 -8 0 0ZM0 0C11 -4 21 2 19 11C12 15 4 8 0 0ZM0 0C-2 12 -12 18 -19 11C-19 3 -9 -1 0 0Z" fill="#4c5c66"/></g><circle r="4" fill="#2f3a42"/></g>' +
    '<g class="sera__hava" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"><path d="M138 172C122 164 112 180 94 172"/><path d="M136 187C118 180 106 196 84 187"/><path d="M138 202C122 194 112 210 96 202"/></g>' +
    // ısıtıcı
    '<g class="sera__sicak" fill="none" stroke="#ff8a3c" stroke-width="4" stroke-linecap="round"><path d="M170 298c-8 -12 8 -20 0 -32s8 -20 0 -30"/><path d="M184 300c-8 -12 8 -20 0 -32s8 -22 0 -36"/><path d="M198 298c-8 -12 8 -20 0 -32s8 -20 0 -30"/></g>' +
    '<path d="M166 380v5M200 380v5" stroke="#20272c" stroke-width="6" stroke-linecap="round"/><rect x="158" y="310" width="50" height="70" rx="8" fill="#39444c" stroke="#20272c" stroke-width="2.5"/>' +
    '<g class="sera__tel-kor" stroke-width="6" stroke-linecap="round"><path d="M168 326H198M168 340H198M168 354H198"/></g><circle cx="183" cy="369" r="4" fill="#9aa6ad"/>' +
    // termometre
    '<rect x="476" y="236" width="14" height="72" rx="7" fill="#fff" stroke="#2f3a42" stroke-width="2.5"/><rect class="sera__civa" x="480" y="240" width="6" height="64" rx="3" fill="#d4312e"/><circle cx="483" cy="308" r="10" fill="#d4312e" stroke="#2f3a42" stroke-width="2.5"/>' +
    '<path class="sera__buz" d="M150 152L330 62L510 152V384H150Z" fill="url(#s-buz)"/>' +
    // sera iskeleti
    '<g fill="none" stroke="#f7faf9" stroke-width="7" stroke-linejoin="round"><path d="M150 384V152L330 62L510 152V384"/><path d="M150 152H510" stroke-width="4"/><path d="M270 92V152M390 92V152" stroke-width="3.5"/></g><path d="M142 384H518" stroke="#55606a" stroke-width="9" stroke-linecap="round"/>' +
    '<path class="sera__kar-cati" d="M142 153L330 57L518 153" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>' +
    // su deposu + hortum
    '<path d="M480 216H560V338" fill="none" stroke="#2f3a42" stroke-width="7" stroke-linejoin="round"/>' +
    '<rect x="536" y="316" width="112" height="86" rx="12" fill="#c9dbe2"/><g clip-path="url(#s-kap)"><g class="sera__su"><rect x="536" y="322" width="112" height="90" fill="#2f8fca"/><path class="sera__dalga" d="M508 322q14 -7 28 0t28 0t28 0t28 0t28 0t28 0V332H508Z" fill="#2f8fca"/></g></g>' +
    '<rect x="536" y="316" width="112" height="86" rx="12" fill="url(#s-depo)" stroke="#48697c" stroke-width="3"/><rect x="546" y="298" width="28" height="24" rx="5" fill="#38434b"/>' +
    '<g class="sera__uyari"><circle cx="646" cy="314" r="17" fill="#d4312e" stroke="#fff" stroke-width="3"/><path d="M646 304v12M646 322v.5" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/></g>' +
    // kablolar
    kablo("fan", "M560 84H540V26H216L180 62V152") + kablo("lamba", "M560 105H528V44H344L330 58V96") + kablo("perde", "M560 126H514V150") +
    kablo("pompa", "M604 196V252L574 282V300") + kablo("isitici", "M668 196V418H183V390") +
    // kart
    '<g><rect x="554" y="56" width="204" height="144" rx="12" fill="url(#s-kart)" stroke="#063f46" stroke-width="2"/><rect x="738" y="78" width="30" height="34" rx="3" fill="#cfd4d6"/><rect x="732" y="142" width="30" height="36" rx="4" fill="#17191d"/>' + pin(620, 64, 11) + pin(620, 182, 11) +
    '<rect x="642" y="132" width="78" height="26" rx="3" fill="#17191d"/><path d="M650 129v-4M662 129v-4M674 129v-4M686 129v-4M698 129v-4M710 129v-4M650 165v-4M662 165v-4M674 165v-4M686 165v-4M698 165v-4M710 165v-4" stroke="#cfd4d6" stroke-width="2.5"/>' +
    '<text x="643" y="108" fill="#e9fbf8" font-size="17" font-weight="600">HK UNO</text>' +
    ["fan", "lamba", "perde", "pompa", "isitici"].map(function (k, n) {
      var y = 84 + n * 21;
      return '<g class="sera__led" data-k="' + k + '"><circle cx="571" cy="' + y + '" r="11" class="sera__hale"/><circle cx="571" cy="' + y + '" r="6" class="sera__isik"/><text x="584" y="' + (y + 4) + '" fill="#e9fbf8" font-size="10.5" font-weight="600"></text></g>';
    }).join("") + "</g></g></svg>";

  /* --- Metinler --- */
  function dil() { return TEXT[document.documentElement.lang === "en" ? "en" : "tr"]; }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function saatYaz(s) {
    var d = s == null ? new Date() : null;
    var h = d ? d.getHours() : Math.floor(s) % 24, m = d ? d.getMinutes() : Math.floor((s % 1) * 6) * 10;
    return (h < 10 ? "0" : "") + h + (dil() === TEXT.en ? ":" : ".") + (m < 10 ? "0" : "") + m;
  }
  function yuzde(v) { return dil() === TEXT.en ? Math.round(v) + "%" : "%" + Math.round(v); }

  KURAL.forEach(function (r) {
    r.el = el("li");
    r.el.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="' + r.c + '"/></svg>';
    var p = r.el.appendChild(el("p"));
    r.eger = p.appendChild(el("span"));
    r.o = p.appendChild(el("b"));
    kural.appendChild(r.el);
  });

  // Telefon: üstte saat, üç değer, altında bildirimler
  var ustSaat = el("b", "tel__saat"), ustAd = el("span", "tel__ad"), liste = el("ul", "tel__liste"), kutu = {};
  var ust = el("div", "tel__ust"), degerler = el("div", "tel__deger");
  ust.appendChild(ustSaat);
  ust.appendChild(ustAd);
  ["hava", "toprak", "depo"].forEach(function (k) {
    var d = degerler.appendChild(el("div"));
    kutu[k] = { ad: d.appendChild(el("span")), v: d.appendChild(el("b")) };
  });
  [ust, degerler, liste].forEach(function (x) { tel.appendChild(x); });

  function yazKart() {
    var T = dil();
    var odak = document.activeElement && document.activeElement.className === "tel__dugme";
    liste.textContent = "";
    if (kart[0]) { // en yenisi resmin altında da yazar (telefon çizimi mobilde aşağıda kalıyor)
      canli.textContent = kart[0].k === "son" ? T.son(kart[0].n, elle) : T.n[kart[0].k];
      if (kart[0].yeni && canli.animate && !hareketsiz) canli.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 300, easing: "ease-out" });
    }
    // Su uyarısı çözülene kadar en üstte durur
    kart.slice().sort(function (a, b) { return (b.k === "su") - (a.k === "su"); }).forEach(function (c, n) {
      var li = el("li", "tel__kart" + (c.yeni ? " is-yeni" : "") + (c.k === "su" ? " is-uyari" : "") + (c.k === "son" ? " is-son" : ""));
      li.appendChild(el("span", "tel__ne", c.s || (n ? T.once : T.simdi)));
      li.appendChild(el("p", "", c.k === "son" ? T.son(c.n, elle) : T.n[c.k]));
      if (c.k === "su") {
        var b = li.appendChild(el("button", "tel__dugme", T.doldur));
        b.type = "button";
        b.addEventListener("click", doldur);
        if (odak) setTimeout(function () { b.focus({ preventScroll: true }); }, 0);
      }
      liste.appendChild(li);
      c.yeni = false;
    });
  }
  function bildir(k, n) {
    kart = kart.filter(function (c) { return c.k !== k && c.k !== "bos"; });
    kart.unshift({ k: k, n: n, s: saat == null || k === "son" ? "" : saatYaz(saat), yeni: true });
    kart = kart.slice(0, 4);
    yazKart();
  }
  function doldur() {
    doluyor = elle = true;
    if (hareketsiz) { g.depo = 92; doluyor = false; bildir("dolu"); karar(); ciz(); }
    gunDugme.focus({ preventScroll: true }); // düğme birazdan kaybolacak
  }

  function etiketler() {
    var T = dil(), en = T === TEXT.en;
    resim.querySelectorAll(".sera__led").forEach(function (x) {
      x.querySelector("text").textContent = T[x.getAttribute("data-k")];
    });
    resim.querySelector("title").textContent = T.resim;
    KURAL.forEach(function (r) {
      var m = en ? r.en : r.tr;
      r.eger.textContent = m[0] + " ";
      r.o.textContent = m[1];
    });
    ustAd.textContent = T.seram;
    ["hava", "toprak", "depo"].forEach(function (k) { kutu[k].ad.textContent = T[k]; });
    yazKart();
  }

  /* --- Kurallar --- */
  function esik(k, ac, kapa) { return ac ? true : kapa ? false : acik[k]; }
  function karar() {
    var y = {
      isitici: esik("isitici", g.isi < 15, g.isi > 20),
      fan: esik("fan", g.isi > 28, g.isi < 24),
      pompa: esik("pompa", g.nem < 35, g.nem > 60) && g.depo > 1,
      lamba: esik("lamba", g.isik < 30, g.isik > 36),
      perde: esik("perde", g.isik > 88, g.isik < 78),
      su: esik("su", g.depo < 25, g.depo > 40),
    };
    AYGIT.concat("su").forEach(function (k) {
      if (y[k] === acik[k]) return;
      acik[k] = y[k];
      if (y[k]) {
        if (k !== "su") sayi++;
        bildir(k);
      } else if (k === "su") {
        kart = kart.filter(function (c) { return c.k !== "su"; });
        yazKart();
      }
    });
  }
  function yagisSec(y) {
    if (y === yagis) return;
    yagis = y;
    if (y) bildir(y);
  }

  function ciz() {
    var T = dil();
    DEGER.forEach(function (k) {
      var v = Math.round(g[k]);
      if (+girdi[k].value !== v && Date.now() > tut[k]) girdi[k].value = v;
      cikti[k].textContent = k === "isi" ? v + " °C" : yuzde(v);
      girdi[k].style.setProperty("--dolu", ((v - girdi[k].min) / (girdi[k].max - girdi[k].min)) * 100 + "%");
    });
    AYGIT.concat("su").forEach(function (k) { kok.classList.toggle("is-" + k, acik[k]); });
    kok.classList.toggle("is-yagmur", yagis === "yagmur");
    kok.classList.toggle("is-kar", yagis === "kar");
    kok.style.setProperty("--gun", (g.isik / 100).toFixed(2));
    kok.style.setProperty("--kuru", Math.max(0, Math.min(1, (45 - g.nem) / 40)).toFixed(2));
    kok.style.setProperty("--civa", ((g.isi + 3) / 48).toFixed(2));
    kok.style.setProperty("--buz", Math.max(0, Math.min(1, (17 - g.isi) / 12)).toFixed(2));
    kok.style.setProperty("--su", (1 - g.depo / 100).toFixed(3));
    KURAL.forEach(function (r) { r.el.classList.toggle("is-on", acik[r.k]); });
    ustSaat.textContent = saatYaz(saat);
    kutu.hava.v.textContent = Math.round(g.isi) + "°";
    kutu.toprak.v.textContent = yuzde(g.nem);
    kutu.depo.v.textContent = yuzde(g.depo);
    [].forEach.call(iklimler.querySelectorAll("button"), function (b) {
      b.setAttribute("aria-pressed", saat == null && b.getAttribute("data-iklim") === iklim ? "true" : "false");
    });
    var yazi = saat == null ? (izlendi ? T.yine : T.gun) : (hareketsiz ? T.adim : T.dur) + saatYaz(Math.floor(saat));
    if (gunDugme.textContent !== yazi) gunDugme.textContent = yazi;
    gunDugme.style.setProperty("--ilerle", saat == null ? "0%" : ((saat - 6) / 24) * 100 + "%");
    kok.classList.toggle("is-gun", saat != null);
  }

  /* --- Zaman --- */
  function adim() {
    var n = Date.now(), h = saat == null ? 1 : 3;
    if (saat != null) {
      saat += GUN_ADIM;
      if (saat >= 30) return gunBitti();
      for (var j = 1; GUN[j][0] < saat;) j++;
      var a = GUN[j - 1], b = GUN[j], o = (saat - a[0]) / (b[0] - a[0]);
      dis = a[1] + (b[1] - a[1]) * o;
      g.isik = a[2] + (b[2] - a[2]) * o;
      yagisSec(a[3] || "");
    }
    if (gecis > 0) { // hava seçildi: değerler yumuşakça yerine gider
      DEGER.forEach(function (k) {
        if (hedef[k] != null && n > tut[k]) g[k] += (hedef[k] - g[k]) / gecis;
      });
      gecis--;
    } else {
      if (n > tut.isi) g.isi += (dis - g.isi) * (saat == null ? 0.006 : 0.027) * (acik.perde ? 0.7 : 1) + (acik.fan ? -0.17 * h : 0) + (acik.isitici ? 0.22 * h : 0);
      if (n > tut.nem) g.nem += acik.pompa ? (h > 1 ? 1.4 : 0.7) : -0.06 * h;
    }
    g.depo += (acik.pompa ? (h > 1 ? -0.7 : -0.35) : 0) + (yagis === "yagmur" && g.depo < 95 ? 0.5 * h : 0) + (doluyor ? 3 : 0);
    if (doluyor && g.depo >= 92) { doluyor = false; bildir("dolu"); }
    g.nem = Math.max(0, Math.min(100, g.nem));
    g.depo = Math.max(0, Math.min(100, g.depo));
    karar();
    ciz();
  }

  function havaSec(k, sessiz) {
    var v = IKLIM[k];
    iklim = k;
    dis = v.dis;
    hedef = v;
    gecis = 12;
    if (sessiz) yagis = v.yagis || "";
    else yagisSec(v.yagis || "");
    if (hareketsiz) {
      DEGER.forEach(function (d) { if (v[d] != null) g[d] = v[d]; });
      gecis = 0;
      karar();
    }
    ciz();
  }
  function gunBasla() {
    saat = 6;
    sayi = 0;
    gecis = 0;
    doluyor = elle = false;
    g = { isi: 13, nem: 48, isik: 10, depo: 34 };
    dis = 2;
    yagis = "";
    AYGIT.concat("su").forEach(function (k) { acik[k] = false; });
    kart = [];
    karar();
    ciz();
  }
  function gunBitti() {
    var n = sayi;
    saat = null;
    izlendi = true;
    havaSec("gunes", true);
    kart = kart.filter(function (c) { return c.k === "su"; });
    bildir("son", n);
    ciz();
  }
  function gunDur() {
    if (saat == null) return;
    saat = null;
    havaSec("gunes", true);
  }

  gunDugme.addEventListener("click", function () {
    if (saat == null) return gunBasla();
    if (!hareketsiz) return gunDur();
    for (var j = 0; j < 44 && saat != null; j++) adim();
  });
  iklimler.addEventListener("click", function (e) {
    var b = e.target.closest("[data-iklim]");
    if (!b) return;
    saat = null;
    havaSec(b.getAttribute("data-iklim"));
  });
  DEGER.forEach(function (k) {
    var x = girdi[k];
    x.value = g[k];
    x.addEventListener("pointerdown", function () { tut[k] = Infinity; });
    ["pointerup", "pointercancel", "blur"].forEach(function (tur) {
      x.addEventListener(tur, function () { tut[k] = Date.now() + 700; });
    });
    x.addEventListener("input", function () {
      var v = +x.value;
      gunDur();
      gecis = 0;
      if (tut[k] !== Infinity) tut[k] = Date.now() + 1500; // klavye
      g[k] = v;
      karar();
      ciz();
    });
  });

  etiketler();
  karar();
  ciz();
  new MutationObserver(function () { etiketler(); ciz(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  if (hareketsiz) return;
  var zaman = 0;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      var gorunur = es[es.length - 1].isIntersecting;
      kok.classList.toggle("is-dur", !gorunur);
      clearInterval(zaman);
      if (gorunur) zaman = setInterval(adim, 100);
    }).observe(kok);
  } else zaman = setInterval(adim, 100);
})();
