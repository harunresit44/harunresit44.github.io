/* Neresi? Kesit ev çizimi, yerine göre iş listesi ve hazır WhatsApp mesajı.
   Çizim 800×800 birimdir. Düğmeler çizimin üstünde gerçek HTML düğmesidir. */
(function () {
  "use strict";
  var A = window.AYAR, S = window.Sablon, esc = S.esc;
  var $ = function (id) { return document.getElementById(id); };
  var AZ_HAREKET = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ================================ YERLER ================================
     kutu: tıklanan alan [x, y, g, y]. nokta: küçük canlandırmanın çıktığı yer. zemin: damlanın düştüğü yükseklik */
  var ODALAR = [
    { id: "mutfak", ad: "Mutfak", kutu: [398, 426, 248, 214] },
    { id: "banyo", ad: "Banyo", kutu: [390, 204, 256, 206] },
    { id: "salon", ad: "Salon", kutu: [96, 426, 290, 214] },
    { id: "yatak", ad: "Yatak odası", kutu: [96, 204, 282, 206] },
    { id: "balkon", ad: "Balkon", kutu: [658, 204, 104, 220] },
    { id: "cati", ad: "Çatı", kutu: [84, 40, 572, 158] },
    { id: "kiler", ad: "Kombi köşesi", kutu: [96, 662, 390, 126] }
  ];
  var YERLER = {
    "mutfak-evye": { oda: "mutfak", ad: "Evye ve musluk", kutu: [430, 520, 76, 60], etki: "su", nokta: [482, 545], zemin: 556 },
    "mutfak-ocak": { oda: "mutfak", ad: "Ocak ve davlumbaz", kutu: [562, 446, 80, 132], etki: "serin", nokta: [601, 524] },
    "mutfak-dolap": { oda: "mutfak", ad: "Dolap ve tezgah", kutu: [402, 446, 150, 62], etki: "tamir", nokta: [478, 476] },
    "mutfak-duvar": { oda: "mutfak", ad: "Duvar ve zemin", kutu: [506, 510, 54, 46], etki: "boya", nokta: [532, 530], rulo: [548, 436] },
    "banyo-lavabo": { oda: "banyo", ad: "Lavabo", kutu: [484, 262, 70, 140], etki: "su", nokta: [520, 380], zemin: 398 },
    "banyo-klozet": { oda: "banyo", ad: "Klozet ve rezervuar", kutu: [566, 318, 78, 84], etki: "su", nokta: [590, 372], zemin: 398 },
    "banyo-dus": { oda: "banyo", ad: "Duş", kutu: [394, 240, 80, 162], etki: "su", nokta: [438, 268], zemin: 394 },
    "banyo-duvar": { oda: "banyo", ad: "Fayans ve tavan", kutu: [558, 214, 84, 72], etki: "temiz", nokta: [600, 250] },
    "salon-koltuk": { oda: "salon", ad: "Koltuk", kutu: [106, 552, 156, 80], etki: "temiz", nokta: [186, 580] },
    "salon-hali": { oda: "salon", ad: "Halı", kutu: [264, 602, 118, 40], etki: "temiz", nokta: [322, 626] },
    "salon-duvar": { oda: "salon", ad: "Duvar", kutu: [210, 462, 58, 82], etki: "boya", nokta: [238, 500] },
    "salon-pencere": { oda: "salon", ad: "Pencere", kutu: [106, 446, 100, 100], etki: "temiz", nokta: [156, 494] },
    "salon-priz": { oda: "salon", ad: "Priz ve lamba", kutu: [304, 490, 72, 112], etki: "isik", nokta: [346, 520] },
    "salon-klima": { oda: "salon", ad: "Klima", kutu: [272, 436, 106, 38], etki: "serin", nokta: [324, 466] },
    "yatak-yatak": { oda: "yatak", ad: "Yatak ve baza", kutu: [106, 326, 154, 76], etki: "temiz", nokta: [188, 362] },
    "yatak-dolap": { oda: "yatak", ad: "Gardırop", kutu: [300, 242, 76, 162], etki: "tamir", nokta: [337, 320] },
    "yatak-duvar": { oda: "yatak", ad: "Duvar", kutu: [194, 264, 62, 60], etki: "boya", nokta: [225, 292] },
    "yatak-pencere": { oda: "yatak", ad: "Pencere", kutu: [106, 226, 86, 98], etki: "temiz", nokta: [148, 274] },
    "yatak-priz": { oda: "yatak", ad: "Priz ve lamba", kutu: [258, 326, 42, 76], etki: "isik", nokta: [279, 346] },
    "yatak-klima": { oda: "yatak", ad: "Klima", kutu: [200, 214, 94, 38], etki: "serin", nokta: [247, 248] },
    "balkon-klima": { oda: "balkon", ad: "Klima dış ünitesi", kutu: [668, 236, 82, 58], etki: "serin", nokta: [709, 294] },
    "balkon-kapi": { oda: "balkon", ad: "Balkon kapısı", kutu: [660, 296, 42, 104], etki: "tamir", nokta: [681, 344] },
    "balkon-zemin": { oda: "balkon", ad: "Gider ve zemin", kutu: [704, 346, 56, 68], etki: "su", nokta: [738, 386], zemin: 402 },
    "cati-cati": { oda: "cati", ad: "Kiremit ve oluk", kutu: [478, 58, 106, 96], etki: "su", nokta: [470, 118], zemin: 190 },
    "cati-tavan": { oda: "cati", ad: "Çatı arası", kutu: [280, 104, 130, 88], etki: "tamir", nokta: [345, 150] },
    "kiler-kombi": { oda: "kiler", ad: "Kombi", kutu: [108, 668, 80, 92], etki: "ates", nokta: [148, 722] },
    "kiler-sayac": { oda: "kiler", ad: "Su vanası ve borular", kutu: [206, 714, 80, 56], etki: "su", nokta: [262, 744], zemin: 772 },
    "kiler-pano": { oda: "kiler", ad: "Sigorta panosu", kutu: [296, 674, 68, 72], etki: "isik", nokta: [330, 706] },
    "kiler-camasir": { oda: "kiler", ad: "Çamaşır makinesi", kutu: [386, 698, 76, 76], etki: "su", nokta: [456, 750], zemin: 772 }
  };

  var TURLER = A.turler || [];
  var var_ = function (t) { return TURLER.indexOf(t) > -1; };
  var yalniz = function (l) { return TURLER.length > 0 && TURLER.every(function (t) { return l.indexOf(t) > -1; }); };
  var AD_ETKI = [[/böcek|haşere|kurusu|ilaç|fare/, "ilac"], [/temizli|yıkama|silme/, "temiz"], [/boya|badana/, "boya"]];
  function addan(ad) {
    var m = String(ad).toLocaleLowerCase("tr-TR");
    var bulunan = AD_ETKI.filter(function (k) { return k[0].test(m); })[0];
    return bulunan ? bulunan[1] : "";
  }
  function etkisi(id) {
    var y = YERLER[id];
    /* bir yerdeki bütün işlerin adı bir şey söylüyorsa canlandırma ona uyar; böcek temizlikten önce gelir */
    var adlar = yerIsleri(id).map(function (i) { return addan(i.ad); });
    if (adlar.length && adlar.every(Boolean)) {
      var sec = adlar.indexOf("ilac") > -1 ? "ilac" : adlar[0];
      if (sec !== "boya" || y.etki === "boya") return sec;
    }
    if (yalniz(["temizlik", "hali"])) return "temiz";
    if (yalniz(["ilaclama"])) return "ilac";
    if (y.etki === "boya") return var_("boya") || var_("tadilat") ? "boya" : var_("temizlik") || var_("hali") ? "temiz" : var_("ilaclama") ? "ilac" : "tamir";
    return y.etki;
  }

  /* ================================= İŞLER ================================ */
  var ISLER = (A.isler || []).map(function (i, n) {
    return { n: n, ad: String(i.ad).replace(/[.\s]+$/, ""), yer: YERLER[i.yer] ? i.yer : "genel", aciklama: i.aciklama || "", fiyat: Number(i.fiyat) > 0 ? Number(i.fiyat) : 0 };
  });
  var secili = {};                       // iş numarası -> true
  var oda = "", nesne = "", hepsi = false;

  function yerIsleri(id) { return ISLER.filter(function (i) { return i.yer === id; }); }
  function odaIsleri(id) { return ISLER.filter(function (i) { return i.yer !== "genel" && YERLER[i.yer].oda === id; }); }
  function seciliMi(i) { return !!secili[i.n]; }
  var ACIK_ODALAR = ODALAR.filter(function (o) { return odaIsleri(o.id).length; });
  var GENEL = yerIsleri("genel");

  /* ================================= ÇİZİM ================================ */
  function r(x, y, w, h, f, ek) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"' + (ek || "") + "/>"; }
  function p(d, f, ek) { return '<path d="' + d + '" fill="' + f + '"' + (ek || "") + "/>"; }
  function l(d, renk, k, ek) { return '<path d="' + d + '" fill="none" stroke="' + renk + '" stroke-width="' + k + '" stroke-linecap="round" stroke-linejoin="round"' + (ek || "") + "/>"; }
  function c(x, y, rr, f, ek) { return '<circle cx="' + x + '" cy="' + y + '" r="' + rr + '" fill="' + f + '"' + (ek || "") + "/>"; }
  function e(x, y, rx, ry, f, ek) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"' + (ek || "") + "/>"; }
  function yk(x, y, w, h, rr, f, ek) { return r(x, y, w, h, f, ' rx="' + rr + '"' + (ek || "")); }
  function golge(x, y, rx) { return e(x, y, rx, 4.5, "#000", ' opacity=".18"'); }
  function yer(id, ic) { return '<g class="nesne" data-yer="' + id + '">' + ic + "</g>"; }

  var DEFS = "<defs>" +
    lg("isik-ust", 0, 0, 0, 1, [["0", "#000", ".16"], [".16", "#000", "0"], ["1", "#fff", ".06"]]) +
    lg("isik-yan", 0, 0, 1, 0, [["0", "#000", ".14"], [".1", "#000", "0"], [".9", "#000", "0"], ["1", "#000", ".1"]]) +
    lg("metal", 0, 0, 1, 0, [["0", "#8b979f"], [".4", "#eef2f4"], ["1", "#7d8890"]]) +
    lg("seramik", 0, 0, 1, 1, [["0", "#ffffff"], [".6", "#eef1f2"], ["1", "#c5ced3"]]) +
    lg("cam", 0, 0, 1, 1, [["0", "#cfeafb"], [".5", "#9fd0ee"], ["1", "#7ab3d8"]]) +
    lg("ahsap", 0, 0, 0, 1, [["0", "#b9824f"], ["1", "#8c5a30"]]) +
    lg("catigr", 0, 0, 0, 1, [["0", "#000", "0"], ["1", "#000", ".25"]]) +
    '<radialGradient id="isikh"><stop offset="0" stop-color="#ffe9a3" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd971" stop-opacity=".45"/><stop offset="1" stop-color="#ffd971" stop-opacity="0"/></radialGradient>' +
    '<pattern id="fayans" width="18" height="18" patternUnits="userSpaceOnUse">' + r(0, 0, 18, 18, "#a9d3d6") + r(.8, .8, 16.4, 16.4, "#bfe0e2") + r(.8, .8, 16.4, 4, "#fff", ' opacity=".18"') + "</pattern>" +
    '<pattern id="mfayans" width="26" height="13" patternUnits="userSpaceOnUse">' + r(0, 0, 26, 13, "#e6e1d6") + r(.7, .7, 24.6, 11.6, "#fbfaf6") + "</pattern>" +
    '<pattern id="tugla" width="34" height="18" patternUnits="userSpaceOnUse">' + r(0, 0, 34, 18, "#a98d73") + r(1, 1, 32, 7, "#b79c82") + r(1, 10, 15, 7, "#b4977d") + r(18, 10, 15, 7, "#bda38a") + "</pattern>" +
    '<pattern id="kiremit" width="22" height="14" patternUnits="userSpaceOnUse">' + r(0, 0, 22, 14, "var(--cati)") + p("M0 14V6a5.5 6 0 0 1 11 0v8M11 14V6a5.5 6 0 0 1 11 0v8", "#000", ' opacity=".2"') + l("M1.5 7a4 5 0 0 1 7-3M12.5 7a4 5 0 0 1 7-3", "#fff", 1, ' opacity=".22"') + "</pattern>" +
    "</defs>";
  function lg(id, x1, y1, x2, y2, st) {
    return '<linearGradient id="' + id + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '">' +
      st.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '" stop-opacity="' + (s[2] || 1) + '"/>'; }).join("") + "</linearGradient>";
  }

  /* Bir odanın duvarı: boya katmanı eşyaların altında kalır */
  function oda_(x, y, w, h, renk, boya, yeni) {
    var s = r(x, y, w, h, renk);
    if (boya) s += '<g data-yer="' + boya + '" class="duvar-kat">' + r(x, y, w, h, yeni, ' class="boya"') + "</g>";
    return s + r(x, y, w, h, "url(#isik-ust)") + r(x, y, w, h, "url(#isik-yan)");
  }
  /* Derinliği olan döşeme: arka kenarda süpürgelik */
  function parke(x, y, w, h) {
    var s = r(x, y - 5, w, 5, "#f4efe6") + r(x, y, w, h, "url(#ahsap)"), i;
    for (i = 8; i < h; i += 8) s += l("M" + x + " " + (y + i) + "h" + w, "#5c3a1e", .8, ' opacity=".35"');
    for (i = 24; i < w; i += 46) s += l("M" + (x + i) + " " + y + "l-5 " + h, "#5c3a1e", .8, ' opacity=".35"');
    return s;
  }
  function karo(x, y, w, h, renk) {
    var s = r(x, y, w, h, renk), i, orta = x + w / 2;
    s += l("M" + x + " " + (y + h * .45) + "h" + w, "#fff", 1, ' opacity=".55"');
    for (i = 14; i < w; i += 30) s += l("M" + (x + i) + " " + y + "L" + (x + i + (x + i - orta) * .12) + " " + (y + h), "#fff", 1, ' opacity=".55"');
    return s + r(x, y, w, 3, "#000", ' opacity=".1"');
  }
  function pencere(x, y, w, h) {
    return r(x - 6, y - 6, w + 12, h + 12, "#fbfbf9") + r(x, y, w, h, "url(#cam)") +
      p("M" + x + " " + (y + h) + "v-" + h * .22 + "q" + w * .2 + " -14 " + w * .42 + " -2q" + w * .2 + " -12 " + w * .58 + " 4V" + (y + h) + "Z", "#8fb98a") +
      e(x + w * .7, y + h * .24, 12, 5, "#fff", ' opacity=".8"') + e(x + w * .78, y + h * .2, 8, 5, "#fff", ' opacity=".8"') +
      l("M" + (x + w / 2) + " " + y + "v" + h + "M" + x + " " + (y + h * .36) + "h" + w, "#fbfbf9", 3.5) +
      p("M" + (x + 6) + " " + (y + 2) + "l18 0 -20 " + (h - 6) + "h-2Z", "#fff", ' opacity=".35"') +
      r(x - 10, y + h + 6, w + 20, 5, "#e8e4da") + r(x - 10, y + h + 11, w + 20, 3, "#000", ' opacity=".14"');
  }
  function perde(x, y, h, renk, yon) {
    return p("M" + x + " " + y + "h" + 14 * yon + "q" + -3 * yon + " " + h * .5 + " " + 3 * yon + " " + h + "h" + -17 * yon + "Z", renk) +
      l("M" + (x + 5 * yon) + " " + (y + 4) + "q" + -3 * yon + " " + h * .5 + " 0 " + (h - 6), "#000", 1.4, ' opacity=".18"');
  }
  function klima(x, y, w) {
    return r(x + 4, y + 26, w - 8, 4, "#000", ' opacity=".12"') + yk(x, y, w, 26, 8, "url(#seramik)", ' stroke="#b9c3c9"') +
      l("M" + (x + 8) + " " + (y + 19) + "h" + (w - 16) + "M" + (x + 8) + " " + (y + 22.5) + "h" + (w - 16), "#8b979f", 1) + c(x + w - 12, y + 9, 2, "#3aa86b");
  }
  function cerceve(x, y, w, h) {
    return r(x + 2, y + 3, w, h, "#000", ' opacity=".18"') + r(x, y, w, h, "#3b3a37") + r(x + 3, y + 3, w - 6, h - 6, "#fbf8f1") +
      p("M" + (x + 3) + " " + (y + h - 3) + "l" + w * .3 + " -" + h * .4 + " " + w * .2 + " " + h * .2 + " " + w * .2 + " -" + h * .3 + " " + (w * .3 - 6) + " " + h * .5 + "Z", "#5e8f79") + c(x + w * .68, y + h * .28, 4, "#e9b44c");
  }
  function saksi(x, y, s) {
    return golge(x, y, 12 * s) + p("M" + (x - 9 * s) + " " + (y - 16 * s) + "h" + 18 * s + "l" + -3 * s + " " + 16 * s + "h" + -12 * s + "Z", "#d9d4c8") +
      l("M" + x + " " + (y - 16 * s) + "q" + -2 * s + " " + -14 * s + " " + -10 * s + " " + -20 * s + "M" + x + " " + (y - 16 * s) + "q" + 4 * s + " " + -18 * s + " " + 11 * s + " " + -24 * s + "M" + x + " " + (y - 16 * s) + "v" + -30 * s, "#3f6f45", 2) +
      [[-11, -37], [12, -41], [0, -48], [-6, -28], [7, -29]].map(function (q, i) { return e(x + q[0] * s, y + q[1] * s, 8 * s, 4.5 * s, i % 2 ? "#4d8a53" : "#659f62", ' transform="rotate(' + (q[0] * 3) + " " + (x + q[0] * s) + " " + (y + q[1] * s) + ')"'); }).join("");
  }

  /* -------------------------------- kabuk -------------------------------- */
  function arka() {
    var s = "";
    [[92, 66, 1], [680, 46, .8], [736, 150, .6]].forEach(function (b) {
      s += '<g fill="#fff" opacity=".8">' + e(b[0], b[1], 40 * b[2], 12 * b[2], "#fff") + c(b[0] - 10 * b[2], b[1] - 8 * b[2], 14 * b[2], "#fff") + c(b[0] + 12 * b[2], b[1] - 6 * b[2], 11 * b[2], "#fff") + "</g>";
    });
    /* toprak, çimen, bahçe */
    s += r(0, 648, 800, 152, "#8a7058") + r(0, 648, 800, 14, "#6c553f") + r(0, 644, 800, 8, "#7ba25a");
    [[20, 690], [44, 744], [540, 700], [610, 760], [700, 694], [748, 752], [524, 776], [666, 724], [780, 710]].forEach(function (t, i) { s += e(t[0], t[1], 7 + (i % 3) * 3, 4 + (i % 2) * 2, "#a68d72", ' opacity=".7"'); });
    s += l("M500 724H560q14 0 14 14V800", "#5c4a3a", 14) + l("M500 722H560q16 0 16 16V800", "#9aa7ae", 5);
    /* ağaç ve çalılar */
    s += l("M722 646V548M722 590l-20-24M722 570l18-20", "#6d4c33", 9) +
      c(722, 516, 40, "#557f4a") + c(694, 544, 27, "#4b7342") + c(750, 540, 28, "#628d52") + c(712, 500, 24, "#6b9a59") + c(740, 504, 18, "#77a662") + c(706, 540, 22, "#628d52");
    s += c(34, 636, 18, "#557f4a") + c(56, 640, 14, "#6b9a59") + c(16, 642, 12, "#628d52") + c(674, 640, 12, "#628d52") + c(690, 643, 9, "#77a662");
    return s;
  }
  function catiCiz() {
    var s = p("M48 198L370 34L692 198Z", "url(#kiremit)") + p("M48 198L370 34L692 198Z", "url(#catigr)");
    s += p("M96 194L370 56L644 194Z", "#c8a67c");                                   // çatı arası
    s += l("M96 194L370 56L644 194", "#7b5a38", 7) + l("M370 58V194M232 126V194M508 126V194M232 126L370 194 508 126", "#7b5a38", 5, ' opacity=".85"');
    s += p("M96 194L370 56L644 194Z", "url(#isik-ust)") + l("M48 198L370 34L692 198", "#2f3b46", 5);
    s += r(500, 50, 30, 66, "url(#tugla)") + r(494, 44, 42, 10, "#4a555f");                /* baca */
    s += l("M44 200H696", "#dfe5e8", 6) + l("M70 202V640q0 4 -10 6", "#b9c4ca", 6);        /* oluk ve iniş borusu */
    return s;
  }
  function kabuk() {
    var k = "#37424a";
    return r(80, 196, 580, 452, k) + r(82, 648, 420, 150, k) +
      l("M87 204V640M653 204V640", "#fff", 1, ' opacity=".25" stroke-dasharray="2 9"') +
      r(646, 410, 118, 14, k) + r(646, 424, 110, 4, "#000", ' opacity=".18"');
  }

  /* -------------------------------- odalar ------------------------------- */
  function yatakOdasi() {
    var s = oda_(96, 204, 282, 206, "#d6c6d3", "yatak-duvar", "#a9bcd0");
    s += parke(96, 386, 282, 24);
    s += yer("yatak-pencere", pencere(116, 236, 66, 80) + perde(108, 230, 92, "#8d6a86", 1) + perde(190, 230, 92, "#8d6a86", -1) + l("M104 229H194", "#5d4a3a", 3));
    s += yer("yatak-duvar", cerceve(202, 270, 46, 40));
    s += yer("yatak-klima", klima(204, 218, 86));
    s += l("M335 204v16", "#5b5b5b", 1.5) + p("M322 232q13-22 26 0Z", "#f3efe6") + e(335, 232, 13, 3, "#d8d2c4");
    s += yer("yatak-yatak",
      golge(184, 402, 82) + r(110, 330, 14, 72, "#6f4a32") + r(112, 332, 3, 68, "#fff", ' opacity=".16"') +
      r(122, 374, 134, 18, "#8c5f40") + r(128, 392, 6, 10, "#5b3d29") + r(244, 392, 6, 10, "#5b3d29") +
      yk(124, 358, 132, 20, 7, "#f4f2ee") + yk(127, 346, 34, 16, 8, "#ffffff", ' stroke="#d9d6cf"') +
      p("M162 356H250q9 0 9 10v14q-48 6-97 0Z", "#c9785f") + l("M164 363q40 6 92 0", "#fff", 2, ' opacity=".45"') + p("M236 357h16v24h-16Z", "#e6c17a"));
    s += yer("yatak-priz",
      golge(279, 401, 17) + r(264, 372, 30, 28, "#9b6a45") + l("M268 385h22", "#5b3d29", 1.5) + c(279, 379, 1.8, "#e9d9b8") +
      l("M279 372v-18", "#4a4a48", 2.5) + p("M267 356l5-20h14l5 20Z", "#e9e2d0", ' class="abajur"') + r(264, 336, 1, 1, "none") +
      r(294, 356, 7, 10, "#fff", ' stroke="#8b8b86"') + c(297.5, 361, 1.3, "#555"));
    s += yer("yatak-dolap",
      golge(337, 402, 40) + r(302, 246, 70, 154, "url(#ahsap)") + r(299, 242, 76, 8, "#7a4e2b") +
      r(306, 254, 29, 112, "#c79565") + r(339, 254, 29, 112, "#bd8a5c") + r(306, 370, 62, 24, "#c28f61") +
      l("M331 300v24M343 300v24M330 381h14", "#4a3320", 2.6) + r(309, 257, 4, 106, "#fff", ' opacity=".18"'));
    return s;
  }
  function banyoOdasi() {
    var s = oda_(390, 204, 256, 206, "#eef0ec");
    s += r(390, 236, 256, 150, "url(#fayans)") + r(390, 233, 256, 4, "#4f8a90") + r(390, 236, 256, 150, "url(#isik-yan)");
    s += karo(390, 386, 256, 24, "#8d9ea6");
    s += yer("banyo-duvar", yk(588, 222, 30, 10, 2, "#dfe3e4") + l("M592 225h22M592 229h22", "#8b979f", 1) + yk(566, 244, 74, 4, 2, "url(#metal)") +
      r(572, 228, 9, 16, "#7fb3a0") + r(584, 232, 8, 12, "#e8b4a2") + p("M596 248h34l-3 30q-14 8-28 0Z", "#f7f4ee") + l("M598 270h30M598 275h29", "#4f8a90", 2));
    s += yer("banyo-dus",
      r(394, 388, 80, 12, "url(#seramik)") + r(394, 398, 80, 3, "#000", ' opacity=".15"') +
      l("M404 386V254q0-10 12-10h18", "url(#metal)", 4.5) + p("M428 244h20l5 12h-30Z", "url(#metal)") + c(404, 340, 5.5, "url(#metal)") + l("M404 340l9 6", "#7d8890", 3) +
      r(396, 250, 76, 138, "#d8f0f6", ' opacity=".22"') + l("M472 248V390", "url(#metal)", 3.5) + l("M448 262l-30 70M460 270l-24 56", "#fff", 2, ' opacity=".5"'));
    s += yer("banyo-lavabo",
      yk(492, 264, 54, 62, 26, "#c9d2d6") + yk(495, 267, 48, 56, 23, "url(#cam)") + l("M505 278l-6 20M513 280l-4 12", "#fff", 2.4, ' opacity=".7"') +
      r(488, 332, 62, 3, "#000", ' opacity=".1"') + r(514, 328, 10, 14, "url(#metal)") + l("M519 330h-1q-8 0-8 9", "url(#metal)", 3.5) +
      p("M486 342h66q-2 16-18 16h-30q-16 0-18-16Z", "url(#seramik)", ' stroke="#b9c3c9"') +
      golge(519, 401, 30) + r(494, 358, 50, 42, "#f7f5f0") + l("M519 361v36M511 374v10M527 374v10", "#8b979f", 1.6) + l("M519 358v6", "#8b979f", 5));
    s += yer("banyo-klozet",
      golge(606, 401, 34) + yk(614, 322, 28, 44, 5, "url(#seramik)", ' stroke="#b9c3c9"') + yk(622, 318, 12, 5, 2, "url(#metal)") +
      p("M574 362h54v8q0 14-16 17l2 13h-26l-2-13q-12-6-12-17Z", "url(#seramik)", ' stroke="#b9c3c9"') + yk(570, 356, 60, 8, 4, "#fff", ' stroke="#b9c3c9"') +
      yk(652 - 16, 374, 8, 8, 1, "#e6e2da"));
    return s;
  }
  function balkonu() {
    var s = r(660, 204, 100, 206, "#fff", ' opacity=".28"');
    s += p("M658 204h104l-6 14h-98Z", "#4c5a66") + r(752, 214, 4, 196, "#4c5a66");
    s += yer("balkon-klima",
      l("M660 282h14M660 262h14", "#5e6a72", 4) + yk(672, 242, 72, 48, 5, "url(#seramik)", ' stroke="#9aa7ae"') + c(700, 266, 18, "#54626b") + c(700, 266, 15, "#76858e") +
      l("M700 253v26M687 266h26M691 257l18 18M709 257l-18 18", "#39454d", 1.6) + c(700, 266, 4, "#cfd8dd") + l("M726 252h12M726 258h12M726 264h12M726 270h12M726 276h12", "#9aa7ae", 2) +
      l("M734 290q0 18-14 24", "#d9d4c8", 3));
    s += yer("balkon-kapi",
      r(662, 298, 36, 100, "#fbfbf9") + r(666, 303, 28, 90, "url(#cam)") + l("M666 345h28", "#fbfbf9", 3) + p("M670 306h8l-10 34h-2v-18Z", "#fff", ' opacity=".4"') + l("M691 352v12", "#59666e", 3));
    s += karo(660, 396, 96, 14, "#c9b59a");
    var par = "";
    for (var x = 706; x <= 752; x += 9) par += "M" + x + " 364V402";
    s += yer("balkon-zemin", c(742, 403, 3.5, "#4a4a48") + saksi(718, 400, .72) + l(par, "#33424c", 2.6) + yk(698, 358, 62, 7, 3, "#33424c"));
    return s;
  }
  function salonOdasi() {
    var s = oda_(96, 426, 290, 214, "#c4d6c3", "salon-duvar", "#efd9a6");
    s += parke(96, 612, 290, 28);
    s += yer("salon-hali", p("M178 620H372l10 18H166Z", "#a8485a") + p("M188 623H364l6 12H180Z", "none", ' stroke="#f0d9b0" stroke-width="2"') +
      [236, 274, 312].map(function (x) { return p("M" + x + " 624l10 5-10 5-10-5Z", "#f0d9b0"); }).join("") + l("M167 638h214", "#000", 2, ' opacity=".2"'));
    s += yer("salon-pencere", pencere(116, 456, 76, 78) + perde(108, 450, 100, "#e9e1cf", 1) + perde(200, 450, 100, "#e9e1cf", -1) + l("M104 449H204", "#5d4a3a", 3));
    s += yer("salon-duvar", cerceve(216, 476, 46, 54));
    s += yer("salon-klima", klima(276, 440, 98));
    s += yer("salon-priz",
      golge(346, 618, 16) + l("M346 614V522", "#3d3d3a", 3) + e(346, 616, 14, 3.5, "#3d3d3a") +
      p("M330 524l8-30h16l8 30Z", "#efe7d3", ' class="abajur"') + l("M330 524h32", "#c9bea2", 2) +
      yk(316, 576, 16, 16, 3, "#fff", ' stroke="#8b8b86"') + c(321, 584, 1.7, "#555") + c(327, 584, 1.7, "#555") + l("M324 592q2 22 20 24", "#3d3d3a", 1.4));
    s += yer("salon-koltuk",
      golge(184, 628, 80) + l("M122 616v10M248 616v10", "#4a3320", 5) +
      yk(116, 558, 140, 44, 14, "#2f6f73") + yk(122, 564, 62, 32, 9, "#3a8287") + yk(188, 564, 62, 32, 9, "#3a8287") +
      yk(108, 584, 156, 34, 10, "#2f6f73") + yk(124, 582, 62, 20, 7, "#469398") + yk(188, 582, 62, 20, 7, "#469398") +
      yk(108, 576, 20, 42, 9, "#286064") + yk(244, 576, 20, 42, 9, "#286064") +
      yk(132, 568, 24, 22, 6, "#e9b44c", ' transform="rotate(-12 144 579)"') + yk(218, 570, 24, 22, 6, "#e8e0ca", ' transform="rotate(10 230 581)"'));
    s += golge(302, 628, 26) + e(302, 601, 28, 5.5, "#9b6a45") + l("M284 604l-5 22M320 604l5 22", "#6f4a32", 3) + r(292, 590, 10, 9, "#fbfaf6") + l("M302 592q6 2 0 5", "#fbfaf6", 2);
    return s;
  }
  function mutfakOdasi() {
    var s = oda_(398, 426, 248, 214, "#f1ddb0", "mutfak-duvar", "#cfe0c8");
    s += r(402, 506, 244, 54, "url(#mfayans)") + r(402, 506, 244, 8, "#000", ' opacity=".07"');
    s += karo(398, 616, 248, 24, "#b9785a");
    var dolap = r(404, 500, 146, 5, "#000", ' opacity=".14"');
    [404, 453, 502].forEach(function (x, i) {
      dolap += r(x, 450, 48, 50, "#4f7d6b") + r(x + 4, 454, 40, 42, "none", ' stroke="#6c9a87" stroke-width="1.5"') + l("M" + (i === 0 ? x + 40 : x + 8) + " 480v10", "#e6dcc2", 2.6);
    });
    s += yer("mutfak-dolap", dolap);
    s += yer("mutfak-duvar", r(508, 538, 46, 4, "#9b6a45") + r(512, 524, 9, 14, "#c9785f") + r(511, 521, 11, 4, "#4a4a48") + r(525, 520, 10, 18, "#e6c17a") + r(524, 517, 12, 4, "#4a4a48") + r(539, 527, 10, 11, "#8fae8a") + r(538, 524, 12, 4, "#4a4a48"));
    /* alt dolaplar ve tezgah */
    s += golge(522, 627, 122) + r(404, 570, 238, 54, "#4f7d6b") + r(404, 618, 238, 8, "#2f4b40");
    [404, 452, 500, 548, 596].forEach(function (x) { s += r(x + 3, 576, 40, 38, "none", ' stroke="#6c9a87" stroke-width="1.5"') + l("M" + (x + 16) + " 582h14", "#e6dcc2", 2.6); });
    s += yk(400, 558, 246, 13, 2, "#d9cbb4") + r(400, 558, 246, 3, "#fff", ' opacity=".55"') + r(402, 571, 244, 4, "#000", ' opacity=".18"');
    s += yer("mutfak-evye",
      yk(436, 556, 62, 6, 2, "url(#metal)") + p("M440 562h54l-4 15q-1 4-5 4h-36q-4 0-5-4Z", "#8b979f", ' opacity=".55"') +
      l("M464 556v-18q0-10 10-10t9 12v4", "url(#metal)", 4.5) + l("M464 548h-9", "#7d8890", 3) +
      r(416, 540, 9, 18, "#7fb3a0") + l("M420 540v-4h5", "#4a4a48", 2) + yk(428, 551, 10, 7, 2, "#e9b44c"));
    s += yer("mutfak-ocak",
      r(586, 450, 30, 48, "url(#metal)") + p("M568 520l10-24h46l10 24Z", "url(#metal)") + r(566, 519, 70, 6, "#59666e") + c(590, 522, 1.6, "#ffe9a3") + c(612, 522, 1.6, "#ffe9a3") +
      yk(566, 553, 70, 6, 2, "#22282c") + l("M576 551h16M610 551h16", "#59666e", 3) +
      p("M575 535h26v14q0 3-3 3h-20q-3 0-3-3Z", "#c0473c") + l("M572 540h-5M601 540h5", "#c0473c", 3) + e(588, 535, 14, 3, "#d96a5c") + c(588, 531, 2.5, "#3a3a38") +
      r(576, 578, 50, 30, "#22282c") + r(580, 586, 42, 18, "#4b5a63") + l("M582 582h38", "url(#metal)", 2.4) + p("M584 603l12-15h7l-12 15Z", "#fff", ' opacity=".18"'));
    s += l("M532 426v26", "#5b5b5b", 1.5) + p("M518 466q14-24 28 0Z", "#c0473c") + e(532, 466, 14, 3, "#8f2f27");
    return s;
  }
  function kilerOdasi() {
    var s = oda_(96, 662, 390, 124, "#d3d0c8") + r(96, 764, 390, 22, "#9a978f") + l("M96 764h390", "#000", 2, ' opacity=".15"');
    /* borular */
    s += l("M128 742V776H234V748H290V776H424V770", "#b87333", 5) + l("M162 742V758H198V662", "#8b979f", 5) + l("M148 670V662", "#8b979f", 8);
    s += l("M330 674V662M330 738q0 14 14 14h14", "#4a4a48", 3);
    s += yer("kiler-kombi",
      r(122, 746, 60, 4, "#000", ' opacity=".12"') + yk(114, 670, 66, 74, 6, "url(#seramik)", ' stroke="#9aa7ae"') + yk(124, 680, 46, 18, 3, "#27333a") +
      l("M130 690h12", "#7fd6a0", 3) + c(160, 689, 3, "#59666e") + c(132, 712, 6, "#d5dce0", ' stroke="#9aa7ae"') + c(162, 712, 6, "#d5dce0", ' stroke="#9aa7ae"') +
      yk(136, 716, 22, 16, 3, "#2d3a42") + l("M118 736h58", "#c5ced3", 2));
    s += yer("kiler-sayac",
      c(234, 744, 17, "#3d6f8c") + c(234, 744, 12, "#eef2f4") + l("M234 744l6-6", "#c0473c", 2) + r(226, 750, 16, 4, "#27333a") +
      r(258, 741, 10, 12, "#b87333") + l("M263 741v-10", "#8b979f", 3) + e(263, 730, 12, 4, "none", ' stroke="#c0473c" stroke-width="4"'));
    s += yer("kiler-pano",
      r(303, 679, 58, 62, "#000", ' opacity=".12"') + yk(300, 674, 58, 62, 3, "#e9ece9", ' stroke="#8f989c"') + r(306, 686, 46, 30, "#fff", ' stroke="#b9c3c9"') +
      [310, 321, 332, 343].map(function (x) { return r(x, 691, 7, 20, "#48565e") + r(x + 1.5, 694, 4, 7, "#fff"); }).join("") +
      r(306, 722, 46, 7, "#c5ced3") + c(311, 681, 2, "#c0473c"));
    var cm = golge(423, 772, 34) + yk(392, 706, 62, 66, 4, "url(#seramik)", ' stroke="#9aa7ae"') + r(396, 710, 54, 11, "#d5dce0") + c(442, 715.5, 3.4, "#59666e") + r(400, 713, 20, 5, "#27333a") +
      c(423, 747, 19, "#8b979f") + c(423, 747, 14.5, "url(#cam)") + l("M414 749q9 7 18 0", "#fff", 2, ' opacity=".8"');
    s += yer("kiler-camasir", cm);
    s += r(436, 682, 36, 4, "#9b6a45") + r(440, 668, 10, 14, "#5e8f79") + r(453, 672, 12, 10, "#c9785f");
    s += l("M262 662v10", "#4a4a48", 1.5) + p("M256 678q6-12 12 0Z", "#59666e") + c(262, 679, 3, "#ffe9a3");
    return s;
  }
  function catiEsyasi() {
    var s = yer("cati-tavan",
      c(370, 112, 18, "#fbfbf9") + c(370, 112, 13, "url(#cam)") + l("M357 112h26M370 99v26", "#fbfbf9", 2.5) +
      golge(318, 193, 34) + r(286, 164, 40, 28, "#b58a5c") + l("M286 172h40M306 164v28", "#8c6540", 2) + r(330, 172, 28, 20, "#c49a6a") + l("M330 178h28", "#8c6540", 2) +
      r(300, 146, 28, 18, "#caa374") + yk(402, 168, 28, 24, 9, "#7fa3b5") + l("M402 176h28", "#5b8194", 2));
    s += yer("cati-cati", l("M448 80l18 4-6 9 22 4", "#e8eef1", 2.5, ' class="once"'));
    return s;
  }

  /* ---------------------------- küçük canlandırmalar ---------------------------- */
  function yildiz(x, y, b, i) {
    return '<path class="parlak" style="animation-delay:' + i * .35 + 's" d="M' + x + " " + (y - b) + "q1.5 " + (b - 1.5) + " " + b + " " + b + "q-" + (b - 1.5) + " 1.5 -" + b + " " + b + "q-1.5 -" + (b - 1.5) + " -" + b + " -" + b + "q" + (b - 1.5) + " -1.5 " + b + " -" + b + 'Z" fill="#fff" stroke="#e0a82e" stroke-width="1.2"/>';
  }
  function parilti(x, y) { return yildiz(x - 18, y - 8, 9, 0) + yildiz(x + 16, y - 18, 7, 1) + yildiz(x + 12, y + 10, 6, 2); }
  function bocek(x, y, don) {
    return '<g transform="translate(' + x + " " + y + ") rotate(" + don + ')">' + e(0, 0, 6, 3.8, "#3b2517") + c(6.5, 0, 2.4, "#3b2517") +
      l("M-3 -3l-2 -4M1 -3.6v-4M4 -3l3 -3M-3 3l-2 4M1 3.6v4M4 3l3 3M8 -1l4 -3M8 1l4 3", "#3b2517", 1) + "</g>";
  }
  var ETKI = {
    su: function (x, y, z) {
      var d = e(x, z, 15, 3, "#4d9fd0", ' opacity=".6"');
      for (var i = 0; i < 2; i++) d += '<path class="damla" style="animation-delay:' + i * .65 + "s;--dus:" + (z - y - 8) + 'px" d="M' + x + " " + y + "q5 7 4 10a4 4 0 0 1-8 0q-1-3 4-10Z" + '" fill="#2f8fc8" stroke="#fff" stroke-width=".8"/>';
      return [d, yildiz(x, y - 2, 9, 0) + yildiz(x + 14, y + 12, 6, 1)];
    },
    isik: function (x, y) {
      return ["", '<circle cx="' + x + '" cy="' + y + '" r="54" fill="url(#isikh)" class="hale"/>' + c(x, y + 3, 5, "#fff4bf") + l("M" + (x - 22) + " " + (y - 14) + "l-8 -5M" + (x + 22) + " " + (y - 14) + "l8 -5M" + x + " " + (y - 24) + "v-9", "#e0a82e", 2.4)];
    },
    ates: function (x, y) {
      var alev = "";
      [-7, 0, 7].forEach(function (k, i) { alev += '<path class="alev" style="animation-delay:' + i * .17 + 's" d="M' + (x + k) + " " + (y - 4) + 'q6 7 3 11q-3 3 -6 0q-3 -4 3 -11Z" fill="#3fa9f5"/>'; });
      return [c(x + 12, y - 33, 4.5, "#e03a2f", ' class="yanson"'), alev + l("M" + (x - 16) + " " + (y - 56) + "q6 -6 0 -12M" + x + " " + (y - 58) + "q6 -6 0 -12M" + (x + 16) + " " + (y - 56) + "q6 -6 0 -12", "#e2692f", 2.6, ' class="dalga"')];
    },
    serin: function (x, y) {
      return [l("M" + (x - 14) + " " + (y + 8) + "q6 6 0 12t0 12M" + x + " " + (y + 8) + "q6 6 0 12t0 12M" + (x + 14) + " " + (y + 8) + "q6 6 0 12t0 12", "#d0682c", 2.4, ' opacity=".8"'), l("M" + (x - 24) + " " + (y + 2) + "q-4 18 -18 28M" + x + " " + (y + 4) + "q2 20 -6 34M" + (x + 24) + " " + (y + 2) + "q8 18 6 32", "#2f8fc8", 3, ' class="dalga" stroke-dasharray="10 8"')];
    },
    temiz: function (x, y) {
      return [e(x - 16, y + 3, 8, 4.5, "#7a5a33", ' opacity=".28"') + e(x + 11, y - 9, 5, 4, "#7a5a33", ' opacity=".24"') + c(x + 17, y + 10, 2.6, "#7a5a33", ' opacity=".28"') + c(x - 4, y - 14, 1.8, "#7a5a33", ' opacity=".28"'), parilti(x, y)];
    },
    tamir: function (x, y) {
      return [l("M" + (x - 9) + " " + (y - 11) + "l7 7-4 4 9 5-3 5 7 5", "#3a2a1c", 1.6, ' opacity=".8"'), parilti(x, y)];
    },
    ilac: function (x, y) { return [bocek(x - 16, y + 6, 20) + bocek(x + 12, y - 8, -35) + bocek(x + 18, y + 16, 150), parilti(x, y)]; },
    boya: function (x, y, z, rulo) {
      var a = rulo ? rulo[0] : x + 28, b = rulo ? rulo[1] : y + 6;
      return [p("M" + (x - 56) + " " + (y - 18) + "q10-8 16 0t-4 12q-14 2-12-12ZM" + (x + 36) + " " + (y + 8) + "q12-4 12 8t-14 6q-6-8 2-14Z", "#8d7a63", ' opacity=".5"'),
        '<g class="rulo">' + yk(a, b, 34, 13, 5, "#e9b44c", ' stroke="#8a6320"') + l("M" + (a + 34) + " " + (b + 6) + "h6v14h-20v10", "#4a4a48", 2.6) + yk(a + 16, b + 28, 8, 18, 3, "#4a4a48") + "</g>"];
    }
  };
  function etkiler() {
    var s = "";
    Object.keys(YERLER).forEach(function (id) {
      var y = YERLER[id];
      if (!yerIsleri(id).length) return;
      var k = ETKI[etkisi(id)](y.nokta[0], y.nokta[1], y.zemin || y.kutu[1] + y.kutu[3] - 6, y.rulo);
      s += '<g data-yer="' + id + '" class="etki"><g class="once">' + k[0] + '</g><g class="sonra">' + k[1] + "</g></g>";
    });
    if (GENEL.length) {
      s += '<g data-yer="genel" class="etki"><g class="sonra">';
      [[140, 290], [430, 300], [150, 520], [610, 530], [300, 150], [450, 720]].forEach(function (q, i) { s += yildiz(q[0], q[1], 11, i) + yildiz(q[0] + 22, q[1] + 18, 7, i + 1); });
      s += "</g></g>";
    }
    return s;
  }
  function ciz() {
    var svg = $("ev");
    var perdeler = ODALAR.filter(function (o) { return !odaIsleri(o.id).length; }).map(function (o) {
      var k = o.kutu;
      return o.id === "cati" ? p("M96 194L370 56L644 194Z", "#fff", ' opacity=".45"') : r(k[0], k[1], k[2], k[3], "#fff", ' opacity=".45"');
    }).join("");
    svg.innerHTML = DEFS + arka() + catiCiz() + kabuk() + yatakOdasi() + banyoOdasi() + balkonu() + salonOdasi() + mutfakOdasi() + kilerOdasi() + catiEsyasi() +
      '<g id="etkiler">' + etkiler() + "</g>" + perdeler;
    /* İşi olmayan eşya ve oda sönük durur */
    Array.prototype.forEach.call(svg.querySelectorAll(".nesne"), function (g) {
      if (!yerIsleri(g.getAttribute("data-yer")).length) g.classList.add("kapali");
    });
  }

  /* =============================== GÖRÜNÜM ================================ */
  var gorunen = [0, 0, 800, 800], animasyon = 0;
  function hedefKutu() {
    if (!oda) return [0, 0, 800, 800];
    var k = ODALAR.filter(function (o) { return o.id === oda; })[0].kutu;
    var kenar = Math.min(800, Math.max(k[2] + 14, k[3] + 62));
    var x = Math.max(0, Math.min(800 - kenar, k[0] + k[2] / 2 - kenar / 2));
    var y = Math.max(0, Math.min(800 - kenar, k[1] + k[3] / 2 - kenar / 2 + 16));
    return [x, y, kenar, kenar];
  }
  function yaklas() {
    var svg = $("ev"), bas = gorunen.slice(), son = hedefKutu(), t0 = 0, katman = $("noktalar");
    cancelAnimationFrame(animasyon);
    svg.classList.toggle("yakin", !!oda);        // arızalar yalnız yaklaşınca görünür, bütün ev sakin durur
    function yaz(v) { gorunen = v; svg.setAttribute("viewBox", v.map(function (n) { return Math.round(n * 10) / 10; }).join(" ")); }
    if (AZ_HAREKET || document.hidden || bas.join() === son.join()) { yaz(son); katman.classList.remove("bekliyor"); return; }
    katman.classList.add("bekliyor");
    (function adim(t) {
      t0 = t0 || t || performance.now();
      var u = Math.min(1, ((t || t0) - t0) / 520), k = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      yaz(bas.map(function (v, i) { return v + (son[i] - v) * k; }));
      if (u < 1) animasyon = requestAnimationFrame(adim); else katman.classList.remove("bekliyor");
    })();
  }
  function yuzde(k, v) {
    return "left:" + ((k[0] - v[0]) / v[2] * 100).toFixed(2) + "%;top:" + ((k[1] - v[1]) / v[3] * 100).toFixed(2) + "%;width:" + (k[2] / v[2] * 100).toFixed(2) + "%;height:" + (k[3] / v[3] * 100).toFixed(2) + "%";
  }
  function noktalariKur() {
    var v = hedefKutu(), s = "";
    if (!oda) {
      ACIK_ODALAR.forEach(function (o) {
        var n = odaIsleri(o.id).filter(seciliMi).length;
        s += '<button type="button" class="oda-dugme o-' + o.id + '" data-oda="' + o.id + '" style="' + yuzde(o.kutu, v) + '" aria-label="' + esc(o.ad + (n ? ", " + n + " iş seçili" : "") + ". Yaklaş") + '">' +
          '<span class="ad">' + esc(o.ad) + (n ? ' <span class="sayi">' + n + "</span>" : "") + "</span></button>";
      });
    } else {
      Object.keys(YERLER).forEach(function (id) {
        var y = YERLER[id];
        if (y.oda !== oda || !yerIsleri(id).length) return;
        var n = yerIsleri(id).filter(seciliMi).length, x = y.kutu[0] + y.kutu[2] / 2;
        var yan = (x - v[0]) / v[2] > .8 ? " saga" : (x - v[0]) / v[2] < .2 ? " sola" : "";
        s += '<button type="button" class="nokta' + (n ? " dolu" : "") + (id === nesne ? " bakiyor" : "") + yan + '" data-nesne="' + id + '" style="' + yuzde(y.kutu, v) + '" aria-pressed="' + (id === nesne) + '" aria-label="' + esc(y.ad + (n ? ", " + n + " iş seçili" : "")) + '">' +
          '<span class="pim" aria-hidden="true">' + (n ? "&#10003;" : "+") + "</span></button>";
      });
    }
    var odak = document.activeElement, anahtar = odak && odak.parentNode === $("noktalar") ? odak.getAttribute("data-oda") || odak.getAttribute("data-nesne") : "";
    $("noktalar").innerHTML = s;
    if (anahtar) { var b = $("noktalar").querySelector('[data-oda="' + anahtar + '"],[data-nesne="' + anahtar + '"]'); if (b) b.focus({ preventScroll: true }); }
    $("geri").hidden = !oda;
  }
  function cipleriKur() {
    var s = '<button type="button" data-git="" aria-pressed="' + (!oda) + '">Bütün ev</button>';
    ACIK_ODALAR.forEach(function (o) {
      var n = odaIsleri(o.id).filter(seciliMi).length;
      s += '<button type="button" data-git="' + o.id + '" aria-pressed="' + (oda === o.id) + '">' + esc(o.ad) + (n ? ' <span class="sayi">' + n + '<span class="gizli"> iş seçili</span></span>' : "") + "</button>";
    });
    var odak = document.activeElement, g = odak && odak.parentNode === $("odalar") ? odak.getAttribute("data-git") : null;
    $("odalar").innerHTML = s;
    if (g !== null) $("odalar").querySelector('[data-git="' + g + '"]').focus({ preventScroll: true });
  }
  function boya() {
    var svg = $("ev");
    Array.prototype.forEach.call(svg.querySelectorAll("[data-yer]"), function (g) {
      g.classList.toggle("secili", yerIsleri(g.getAttribute("data-yer")).some(seciliMi));
    });
  }

  /* ================================= LİSTE ================================ */
  function para(n) { return n.toLocaleString("tr-TR") + " TL"; }
  function satir(i) {
    return '<li><label class="is"><input type="checkbox" data-is-no="' + i.n + '"' + (secili[i.n] ? " checked" : "") + '><span class="is-ad">' + esc(i.ad) + "</span>" +
      (i.fiyat ? '<span class="is-fiyat">' + para(i.fiyat) + "’den</span>" : "") +
      (i.aciklama ? '<span class="is-aciklama">' + esc(i.aciklama) + "</span>" : "") + "</label></li>";
  }
  function grup(baslik, isler) { return isler.length ? '<div class="grup">' + (baslik ? "<h3>" + esc(baslik) + "</h3>" : "") + "<ul>" + isler.map(satir).join("") + "</ul></div>" : ""; }
  function odaGruplari(o, on) {
    return Object.keys(YERLER).filter(function (id) { return YERLER[id].oda === o.id && (!nesne || nesne === id); })
      .map(function (id) { return grup(on + YERLER[id].ad, yerIsleri(id)); }).join("");
  }
  function listeKur() {
    var s = "", baslik;
    var odak = document.activeElement, no = odak && odak.getAttribute ? odak.getAttribute("data-is-no") : null;
    if (oda) {
      var o = ODALAR.filter(function (x) { return x.id === oda; })[0];
      baslik = o.ad + (nesne ? ": " + YERLER[nesne].ad.toLocaleLowerCase("tr-TR") : "");
      s = odaGruplari(o, nesne ? "" : "");
      if (nesne) s += '<button type="button" class="baglanti" data-tumu="oda">Bu bölümdeki bütün işler</button>';
    } else if (ISLER.length <= 6) {                 // az iş: aramaya gerek yok, hepsi açıkta
      baslik = "Yapılan işler";
      ACIK_ODALAR.forEach(function (o2) { s += grup(o2.ad, odaIsleri(o2.id)); });
      s += grup(ACIK_ODALAR.length ? "Evin geneli" : "", GENEL);
    } else if (hepsi) {
      baslik = "Bütün işler";
      ACIK_ODALAR.forEach(function (o2) { s += grup(o2.ad, odaIsleri(o2.id)); });
      s += grup("Evin geneli", GENEL) + '<button type="button" class="baglanti" data-tumu="kapat">Listeyi kapat</button>';
    } else {
      var baska = ISLER.filter(function (i) { return secili[i.n] && i.yer !== "genel"; });
      baslik = baska.length ? "Seçtikleriniz" : GENEL.length ? "Evin geneli" : "Nerede?";
      s = grup("", baska) + grup(baska.length ? "Evin geneli" : "", GENEL);
      if (!baska.length) s += '<p class="ipucu">Belli bir yer için evde o bölüme dokunun.</p>';
      if (ISLER.length > GENEL.length) s += '<button type="button" class="baglanti" data-tumu="hepsi">Bütün işleri liste olarak göster</button>';
    }
    $("isler-baslik").textContent = baslik;
    $("is-listesi").innerHTML = s;
    if (no !== null) { var k = $("is-listesi").querySelector('[data-is-no="' + no + '"]'); if (k) k.focus({ preventScroll: true }); }
  }

  function git(yeni, yerim) {
    var eski = oda;
    oda = yeni; nesne = yerim || ""; hepsi = false;
    cipleriKur(); noktalariKur(); listeKur();
    $("cevaplar-dar").hidden = !!oda;                // bir odaya bakılırken iş listesi hemen altta kalsın
    if (eski !== oda) yaklas();
  }
  function gorunur() {
    var b = $("isler-baslik"), r_ = b.getBoundingClientRect(), alt = window.innerHeight - 150;
    if (r_.top > alt) window.scrollBy({ top: r_.top - alt, behavior: AZ_HAREKET ? "auto" : "smooth" });
  }

  $("odalar").addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-git]");
    if (b) git(b.getAttribute("data-git"));
  });
  $("noktalar").addEventListener("click", function (ev) {
    var b = ev.target.closest("button");
    if (!b) return;
    if (b.hasAttribute("data-oda")) {
      git(b.getAttribute("data-oda"));
      var ilk = $("noktalar").querySelector("button");
      if (ilk && ev.detail === 0) ilk.focus({ preventScroll: true });
      $("sahne-not").textContent = "Şimdi eşyaya dokunun ya da aşağıdaki listeden seçin.";
    } else {
      var id = b.getAttribute("data-nesne");
      nesne = nesne === id ? "" : id;
      noktalariKur(); listeKur();
      $("sahne-not").textContent = nesne ? YERLER[nesne].ad + " için işler listede." : "";
      if (nesne) gorunur();
    }
  });
  $("geri").addEventListener("click", function () {
    var onceki = oda;
    git("");
    $("sahne-not").textContent = "";
    var b = $("noktalar").querySelector('[data-oda="' + onceki + '"]');
    if (b) b.focus({ preventScroll: true });
  });
  $("sahne").addEventListener("keydown", function (ev) { if (ev.key === "Escape" && oda) $("geri").click(); });
  $("is-listesi").addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-tumu]");
    if (!b) return;
    var t = b.getAttribute("data-tumu");
    if (t === "oda") nesne = ""; else hepsi = t === "hepsi";
    noktalariKur(); listeKur();
    $("isler").focus({ preventScroll: true });
  });
  $("is-listesi").addEventListener("change", function (ev) {
    var no = ev.target.getAttribute("data-is-no");
    if (no === null) return;
    var i = ISLER[+no];
    if (ev.target.checked) secili[i.n] = true; else delete secili[i.n];
    boya(); cipleriKur(); noktalariKur(); mesajYaz();
    if (!oda && !hepsi && ISLER.length > 6) listeKur();
    $("sahne-not").textContent = i.ad + (ev.target.checked ? " eklendi." : " çıkarıldı.");
    $("hata").hidden = true;
  });

  /* ================================= MESAJ ================================ */
  var ACIL = { bugun: "Bugün olursa iyi olur.", hafta: "Bu hafta olabilir.", acelesiz: "Acelesi yok." };
  var TUR_AD = { daire: "daire", mustakil: "müstakil ev", isyeri: "iş yeri" };
  var SEMT_LISTE = !A.semtOrnek && A.semtler && A.semtler.length;
  function deger(ad) { var el = document.querySelector('input[name="' + ad + '"]:checked'); return el ? el.value : ""; }
  function semtDegeri() {
    var sec = $("semt");
    return (SEMT_LISTE && sec.value !== "__" ? sec.value : $("semt-yaz").value).trim();
  }
  function kucukIlk(m) {                     // "LED", "TV" gibi kısaltmalar bozulmasın
    return /^.[A-ZÇĞİÖŞÜ0-9]/.test(m) ? m : m.charAt(0).toLocaleLowerCase("tr-TR") + m.slice(1);
  }
  function isSatirlari() {
    var satirlar = [];
    ODALAR.concat([{ id: "genel", ad: "Evin geneli" }]).forEach(function (o) {
      var l_ = ISLER.filter(function (i) { return secili[i.n] && (i.yer === "genel" ? o.id === "genel" : YERLER[i.yer].oda === o.id); });
      if (l_.length) satirlar.push(o.ad + ": " + l_.map(function (i) { return kucukIlk(i.ad); }).join(", ") + ".");
    });
    return satirlar;
  }
  function mesaj() {
    var s = ["Merhaba, " + A.ad + "."].concat(isSatirlari()), not = $("not").value.trim(), semt = semtDegeri();
    if (not) s.push("Not: " + not);
    s.push(ACIL[deger("acil")]);
    var yer_ = [TUR_AD[deger("tur")]];
    if (deger("tur") !== "mustakil") {
      if ($("kat").value) yer_.push($("kat").value === "0" ? "zemin kat" : $("kat").value === "-1" ? "bodrum kat" : $("kat").value + ". kat");
      if ($("asansor").checked) yer_.push("asansör var");
    }
    var y = yer_.join(", ");
    s.push(semt ? "Semt: " + semt + ", " + y + "." : y.charAt(0).toLocaleUpperCase("tr-TR") + y.slice(1) + ".");
    if ($("foto").checked) s.push("Fotoğraf ekleyeceğim.");
    return s.join("\n");
  }
  function mesajYaz() {
    var m = mesaj(), dolu = isSatirlari().length || $("not").value.trim();
    $("mesaj-metni").textContent = dolu ? m : "Evden bir iş seçtiğinizde mesajınız burada yazılır.";
    $("mesaj-metni").classList.toggle("bos", !dolu);
    var wa = $("cubuk-wa");
    if (wa) wa.setAttribute("data-mesaj", dolu ? m : "Merhaba, " + A.ad + ". Evde bir iş için yazıyorum.");
  }
  function hataYaz(el, metin) { el.textContent = metin; el.hidden = !metin; }
  function denetle() {
    var semtAlan = SEMT_LISTE && $("semt").value !== "__" ? $("semt") : $("semt-yaz");
    $("semt").removeAttribute("aria-invalid"); $("semt-yaz").removeAttribute("aria-invalid");
    hataYaz($("semt-hata"), ""); hataYaz($("hata"), "");
    if (!isSatirlari().length && !$("not").value.trim()) {
      hataYaz($("hata"), "Önce evden bir iş seçin ya da “Eklemek istediğiniz” kutusuna yazın.");
      return false;
    }
    if (!semtDegeri()) {
      hataYaz($("semt-hata"), "Gelip gelemeyeceğimizi söyleyebilmemiz için semtinizi yazın.");
      semtAlan.setAttribute("aria-invalid", "true");
      semtAlan.setAttribute("aria-describedby", "semt-hata");
      semtAlan.focus();
      return false;
    }
    return true;
  }
  $("form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (denetle()) S.whatsapp(mesaj());
  });
  $("kopyala").addEventListener("click", function () {
    if (!denetle()) return;
    var m = mesaj();
    function olmadi() {
      var k = document.createRange();
      k.selectNodeContents($("mesaj-metni"));
      getSelection().removeAllRanges(); getSelection().addRange(k);
      S.soyle("Mesaj seçildi, kopyalayabilirsiniz.");
    }
    if (navigator.clipboard) navigator.clipboard.writeText(m).then(function () { S.soyle("Mesaj kopyalandı."); }, olmadi);
    else olmadi();
  });

  function formKur() {
    if (SEMT_LISTE) {
      $("semt").innerHTML = '<option value="">Seçin</option>' + A.semtler.map(function (x) { return "<option>" + esc(x) + "</option>"; }).join("") + '<option value="__">Listede yok</option>';
      $("semt").hidden = false; $("semt-yaz").hidden = true;
      $("semt-etiket").htmlFor = "semt";
    } else $("semt-etiket").htmlFor = "semt-yaz";
    var k = '<option value="">Seçin</option><option value="-1">Bodrum</option><option value="0">Zemin</option>';
    for (var i = 1; i <= 20; i++) k += '<option value="' + i + '">' + i + "</option>";
    $("kat").innerHTML = k;
    var degisti = function (ev) {
      if (SEMT_LISTE && ev.target === $("semt")) {
        var baska = $("semt").value === "__";
        $("semt-yaz").hidden = !baska;
        if (baska) $("semt-yaz").focus();
      }
      $("kat-alani").hidden = deger("tur") === "mustakil";
      if (semtDegeri()) { hataYaz($("semt-hata"), ""); $("semt").removeAttribute("aria-invalid"); $("semt-yaz").removeAttribute("aria-invalid"); }
      if ($("not").value.trim()) hataYaz($("hata"), "");
      mesajYaz();
    };
    $("form").addEventListener("input", degisti);
    $("form").addEventListener("change", degisti);
  }

  /* ============================== DİĞER BÖLÜMLER ========================== */
  var GUNLER = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
  function dakika(s) { var m = String(s).split(/[.:]/); return +m[0] * 60 + +(m[1] || 0); }
  function durum() {
    var d = new Date(), g = (d.getDay() + 6) % 7 + 1, simdi = d.getHours() * 60 + d.getMinutes(), acik = "";
    (A.saatler || []).forEach(function (s) {
      if (!s.ac) return;
      var ac = dakika(s.ac), kapa = dakika(s.kapa), gece = kapa <= ac;
      if (s.gun === g && simdi >= ac && (gece || simdi < kapa)) acik = s.kapa;
      if (gece && s.gun === (g + 5) % 7 + 1 && simdi < kapa) acik = s.kapa;
    });
    $("durum").textContent = acik ? "Şu an açık, " + acik + " saatine kadar" : "Şu an kapalı, mesaj bırakabilirsiniz";
    $("durum").classList.toggle("acik", !!acik);
  }
  function saatleriYaz() {
    var bugun = (new Date().getDay() + 6) % 7 + 1;
    $("saatler").innerHTML = (A.saatler || []).map(function (s) {
      return '<tr' + (s.gun === bugun ? ' class="bugun"' : "") + '><th scope="row">' + GUNLER[s.gun - 1] + (s.gun === bugun ? ' <span class="gizli">(bugün)</span>' : "") + "</th><td>" + (s.ac ? esc(s.ac) + " - " + esc(s.kapa) : "Kapalı") + "</td></tr>";
    }).join("");
  }
  function cevaplar() {
    var s = [], sm = A.semtler || [];
    if (sm.length) s.push(["semtler", "Nereye geliyoruz?", A.semtOrnek ? sm[0] : sm.slice(0, 3).join(", ") + (sm.length > 3 ? " ve " + (sm.length - 3) + " yer daha" : "")]);
    if (A.acil) s.push(["yer", "Acil durumda", A.acil]);
    if (A.gelisBilgisi) s.push(["yurur", "Geliş ücreti", A.gelisBilgisi]);
    var h = s.map(function (x) { return '<li><a href="#' + x[0] + '">' + esc(x[1]) + "</a><span>" + esc(x[2]) + "</span></li>"; }).join("");
    $("cevaplar").innerHTML = h;
    $("cevaplar-dar").innerHTML = h;                 // telefonda evin altında
    if (A.acil) { $("acil-not").textContent = A.acil; $("acil-not").hidden = false; }
  }
  function onceYapilacaklar() {
    var k = [];
    if (var_("tesisat") || var_("kombi")) k.push(["Doğal gaz kokusu", ["Elektrik düğmesine, prize ve sigortaya dokunmayın, ateş yakmayın.", "Güvenliyse gaz vanasını kapatıp pencereleri açın.", "Evden çıkın, 187 Doğal Gaz Acil’i dışarıdan arayın. Yangın ya da baygınlık varsa 112."]]);
    if (var_("tesisat")) k.push(["Su baskını", ["Ana su vanasını kapatın. Çoğu evde su sayacının yanındadır.", "Su prizlere yaklaştıysa elektriği kesin. Sigortaya yalnız kuru yerde durarak ulaşabiliyorsanız dokunun, yoksa uzak durun."]]);
    if (var_("elektrik")) k.push(["Elektrik çarpması ya da yanık kokusu", ["Çarpılan kişiye elinizle dokunmayın, önce sigortadan elektriği kesin.", "112’yi arayın.", "Yanık kokan priz ya da kabloyu kullanmayın, sigortasını kapatın."]]);
    if (!k.length) return;
    $("once").hidden = false;
    $("once-liste").innerHTML = k.map(function (x) { return "<div><h3>" + esc(x[0]) + "</h3><ol>" + x[1].map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + "</ol></div>"; }).join("");
    var a = document.createElement("a");
    a.className = "tehlike";
    a.href = "#once";
    var adlar = [];
    if (var_("tesisat") || var_("kombi")) adlar.push("gaz kokusu");
    if (var_("tesisat")) adlar.push("su baskını");
    if (var_("elektrik")) adlar.push("elektrik çarpması");
    var liste = adlar.length > 1 ? adlar.slice(0, -1).join(", ") + " ya da " + adlar[adlar.length - 1] : adlar[0];
    a.textContent = liste.charAt(0).toLocaleUpperCase("tr-TR") + liste.slice(1) + " varsa önce bunu yapın";
    document.querySelector(".giris").appendChild(a);
  }
  function bolumler() {
    var sm = A.semtler || [];
    if (sm.length) {
      $("semt-listesi").innerHTML = sm.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
      $("semt-not").textContent = "Mahalleniz listede yoksa yine de yazın, gelip gelemeyeceğimizi söyleyelim.";
    } else {
      $("semtler").remove();
      var a = document.querySelector('.ust nav a[href="#semtler"]');
      if (a) a.remove();
    }
    $("adimlar").innerHTML = (A.adimlar || []).map(function (x) { return "<li><h3>" + esc(x.baslik) + "</h3><p>" + esc(x.metin) + "</p></li>"; }).join("");
    if (A.gelisBilgisi) { $("ucret").textContent = A.gelisBilgisi; $("ucret").hidden = false; }
    var g = A.guvence || [];
    if (g.length) $("guvence-liste").innerHTML = g.map(function (x) { return "<div><dt>" + esc(x.baslik) + "</dt><dd>" + esc(x.metin) + "</dd></div>"; }).join("");
    else $("guvence").remove();
    if (A.fiyatOrnek) { $("fiyat-not").textContent = "Fiyatlar örnektir, başlangıç fiyatını gösterir."; $("fiyat-not").hidden = false; }
    else if (ISLER.some(function (i) { return i.fiyat; })) { $("fiyat-not").textContent = "Yazan tutarlar başlangıç fiyatıdır. Kesin ücret iş görülünce belli olur."; $("fiyat-not").hidden = false; }
  }

  ciz();
  formKur();
  cevaplar();
  onceYapilacaklar();
  bolumler();
  saatleriYaz();
  durum();
  setInterval(durum, 60000);
  git("");
  mesajYaz();
})();
