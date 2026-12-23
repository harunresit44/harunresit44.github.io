/* Göl Evleri: gün boyu manzara, ev listesi, müsaitlik takvimi. */
(function () {
  "use strict";
  var A = window.AYAR, S = window.Sablon, esc = S.esc;
  var $ = function (id) { return document.getElementById(id); };
  var EVLER = A.evler.slice(0, 4);

  /* =============================== IŞIK =============================== */
  var SUTUN = ["saat", "g0", "g1", "g2", "isik", "d1", "d2", "d3", "orman", "kiyi", "su", "duvar", "cati", "yildiz", "sis", "pencere", "ates"];
  var ISIK = [
    [6,     "#333c68", "#7d749f", "#f3c3b2", "#ffd0b0", "#9d91b4", "#696c92", "#41546a", "#213642", "#2d403f", "#44557a", "#6d5350", "#33303f", 0.3, 0.9, 0.55, 0],
    [7.5,   "#44638c", "#8aabc4", "#ebe0e0", "#fff0d8", "#a9b8cc", "#748f9f", "#487075", "#24484a", "#455f4c", "#58808f", "#96725a", "#474751", 0,   1,   0.3,  0],
    [10,    "#336497", "#6da0c6", "#cbe3e8", "#fffbe8", "#92b2c6", "#578592", "#2f6064", "#1a463f", "#52744b", "#3c7385", "#ab7d58", "#4f4d56", 0,   0.3, 0,    0],
    [13.5,  "#2e5f94", "#619cc5", "#c0e0e9", "#ffffff", "#8aadc4", "#4d808f", "#285a5f", "#17423a", "#5a7e4c", "#2f6e7f", "#b5855c", "#54525a", 0,   0.1, 0,    0],
    [17,    "#3f628f", "#8ca3bc", "#f2d7b4", "#ffdf9f", "#a3a3b9", "#647888", "#38575a", "#1f4039", "#5e6842", "#4a6c7a", "#b77e4e", "#52434a", 0,   0.12, 0.15, 0],
    [19.25, "#33386a", "#8e648c", "#f8a97f", "#ffb171", "#a87797", "#6f5179", "#433d5c", "#222639", "#34303a", "#594b6e", "#77494a", "#30263a", 0.1, 0.25, 0.75, 0.35],
    [20.5,  "#18224a", "#354272", "#8a6c91", "#c992a0", "#4c4b76", "#31375a", "#212a45", "#111a2b", "#19212e", "#263056", "#43354a", "#1b1a2c", 0.6, 0.3, 1,    1],
    [22,    "#091029", "#142048", "#2b3b61", "#a9bbe0", "#223053", "#182340", "#111b31", "#081120", "#0d1826", "#101d38", "#2b2b3c", "#10142a", 1,   0.35, 1,   1],
    [24,    "#060b20", "#0d1634", "#1d2b4c", "#9fb0d8", "#1a2544", "#131d36", "#0d1628", "#060d1a", "#0a1320", "#0b152b", "#222435", "#0c1022", 1,   0.55, 0.7, 0.15]
  ];

  function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function karistir(a, b, t) {
    var x = rgb(a), y = rgb(b);
    return "#" + x.map(function (v, i) { return ("0" + Math.round(v + (y[i] - v) * t).toString(16)).slice(-2); }).join("");
  }
  function ara(a, b, t) { return a + (b - a) * t; }
  function sinirla(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function palet(saat) {
    var i = 0;
    while (i < ISIK.length - 2 && saat > ISIK[i + 1][0]) i++;
    var a = ISIK[i], b = ISIK[i + 1], t = sinirla((saat - a[0]) / (b[0] - a[0]), 0, 1), p = {};
    SUTUN.forEach(function (ad, k) {
      p[ad] = typeof a[k] === "string" ? karistir(a[k], b[k], t) : ara(a[k], b[k], t);
    });
    return p;
  }

  function degiskenler(el, p) {
    var s = el.style;
    ["g0", "g1", "g2", "isik", "d1", "d2", "d3", "orman", "kiyi", "duvar", "cati"].forEach(function (k) { s.setProperty("--" + k, p[k]); });
    s.setProperty("--p1", karistir(p.d1, p.g2, 0.62));
    s.setProperty("--p2", karistir(p.d2, p.g2, 0.45));
    s.setProperty("--p3", karistir(p.d3, p.g2, 0.28));
    s.setProperty("--su0", karistir(p.su, p.g2, 0.55));
    s.setProperty("--su1", p.su);
    s.setProperty("--su2", karistir(p.su, "#040a16", 0.55));
    s.setProperty("--cam", karistir(p.g1, "#101a26", 0.62));
    s.setProperty("--pervaz", karistir(p.duvar, p.isik, 0.45));
    s.setProperty("--iskele", karistir(p.duvar, p.cati, 0.45));
    s.setProperty("--sisr", karistir(p.g2, "#ffffff", 0.35));
    ["yildiz", "sis", "ates"].forEach(function (k) { s.setProperty("--" + k, p[k].toFixed(3)); });
  }

  /* ============================== ÇİZİM =============================== */
  function rastgele(tohum) {
    return function () {
      tohum = (tohum + 0x6d2b79f5) | 0;
      var t = Math.imul(tohum ^ (tohum >>> 15), 1 | tohum);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function n1(v) { return Math.round(v * 10) / 10; }

  /* noktalar: [x oranı, yükseklik oranı]. Aralar orta nokta kaydırmayla kırılır. */
  function sirt(noktalar, W, taban, yuk, puruz, tohum, alt) {
    var r = rastgele(tohum);
    var p = noktalar.map(function (n) { return [n[0] * (W + 40) - 20, taban - n[1] * yuk]; });
    var sapma = yuk * puruz;
    for (var tur = 0; tur < 6; tur++) {
      var yeni = [p[0]];
      for (var i = 1; i < p.length; i++) {
        yeni.push([(p[i - 1][0] + p[i][0]) / 2, (p[i - 1][1] + p[i][1]) / 2 + (r() - 0.5) * sapma], p[i]);
      }
      p = yeni;
      sapma *= 0.52;
    }
    var cizgi = "M" + p.map(function (q) { return n1(q[0]) + " " + n1(q[1]); }).join("L");
    return { cizgi: cizgi, dolu: cizgi + "L" + (W + 20) + " " + alt + "L-20 " + alt + "Z", noktalar: p };
  }
  function yukseklik(sirtim, x) {
    var p = sirtim.noktalar;
    for (var i = 1; i < p.length; i++) if (p[i][0] >= x) return p[i][1];
    return p[p.length - 1][1];
  }

  /* Ladin: katlı, uçları aşağı sarkan dallar */
  function ladin(x, y, h, r) {
    var g = h * (0.34 + r() * 0.12), kat = h > 40 ? 7 : h > 20 ? 5 : 3, sag = [], sol = [];
    for (var i = 1; i <= kat; i++) {
      var t = i / kat, yy = y - h + h * 0.92 * t, w = (g / 2) * (0.18 + 0.82 * t);
      var a = w * (0.85 + r() * 0.3), b = w * (0.85 + r() * 0.3);
      sag.push([x + a, yy + h * 0.025], [x + a * 0.42, yy - h * 0.02]);
      sol.unshift([x - b * 0.42, yy - h * 0.02], [x - b, yy + h * 0.025]);
    }
    var yol = [[x, y - h]].concat(sag, [[x + 1, y], [x - 1, y]], sol);
    return "M" + yol.map(function (q) { return n1(q[0]) + " " + n1(q[1]); }).join("L") + "Z";
  }

  function pencere(x, y, w, h, bol) {
    var s = '<rect x="' + (x - 2) + '" y="' + (y - 2) + '" width="' + (w + 4) + '" height="' + (h + 4) + '" style="fill:var(--pervaz)"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" style="fill:var(--cam)"/>' +
      '<g class="yanan"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#sicak)"/></g>';
    for (var i = 1; i < (bol || 2); i++) s += '<path d="M' + n1(x + (w * i) / (bol || 2)) + " " + y + "v" + h + '" style="stroke:var(--cati)" stroke-width="1.4"/>';
    return s + '<path d="M' + x + " " + n1(y + h * 0.42) + "h" + w + '" style="stroke:var(--cati)" stroke-width="1"/>';
  }
  function parilti(cx, cy, rx, ry) { return '<ellipse class="yanan" cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="url(#hale)"/>'; }
  function tahta(x1, x2, y1, y2) {
    var d = "";
    for (var y = y1 + 5.5; y < y2; y += 5.5) d += "M" + x1 + " " + n1(y) + "H" + x2;
    return '<path d="' + d + '" stroke="#000" stroke-opacity=".2" stroke-width="1" fill="none"/>';
  }
  function kapi(x, h) {
    return '<rect x="' + x + '" y="' + (-h - 3) + '" width="15" height="' + h + '" style="fill:var(--cati)"/>' +
      '<circle cx="' + (x + 11.5) + '" cy="' + (-h / 2 - 2) + '" r="1.2" style="fill:var(--pervaz)"/>';
  }
  function baca(x, y, h) {
    return '<rect x="' + x + '" y="' + y + '" width="10" height="' + h + '" fill="#4b4550"/><rect x="' + (x - 2) + '" y="' + (y - 3) + '" width="14" height="4" fill="#2f2b36"/>' +
      '<g class="duman" style="fill:var(--sisr)"><circle cx="' + (x + 6) + '" cy="' + (y - 10) + '" r="4" opacity=".5"/><circle cx="' + (x + 11) + '" cy="' + (y - 19) + '" r="6" opacity=".34"/><circle cx="' + (x + 19) + '" cy="' + (y - 30) + '" r="8" opacity=".2"/><circle cx="' + (x + 30) + '" cy="' + (y - 39) + '" r="10" opacity=".1"/></g>';
  }
  var W_ = 'style="fill:var(--duvar)"', C_ = 'style="fill:var(--cati)"';

  /* Dört ev. Taban y=0, ortası x=0. tepe: etiketin duracağı yükseklik, yari: yarı genişlik */
  var CIZIM = [
    { tepe: 112, yari: 62, ic: function () {
      return parilti(0, -20, 78, 52) +
        '<path d="M-58 0 0-110 58 0Z" ' + C_ + "/>" +
        '<path d="M-58 0 0-110 0-96-48 0Z" fill="#fff" opacity=".1"/>' +
        '<path d="M-43 0 0-84 43 0Z" ' + W_ + "/>" + tahta(-20, 20, -44, 0) +
        '<path d="M-33-6 0-71 33-6Z" style="fill:var(--cam);stroke:var(--pervaz)" stroke-width="2.5"/>' +
        '<g class="yanan"><path d="M-33-6 0-71 33-6Z" fill="url(#sicak)"/></g>' +
        '<path d="M0-71V-6M-16-6V-39M16-6V-39M-16.5-38H16.5" style="stroke:var(--cati)" stroke-width="1.8" fill="none"/>' +
        '<rect x="-64" y="-5" width="128" height="7" style="fill:var(--iskele)"/><path d="M-56 2v8M-20 2v8M20 2v8M56 2v8" style="stroke:var(--cati)" stroke-width="3"/>';
    } },
    { tepe: 98, yari: 66, ic: function () {
      return parilti(0, -22, 82, 50) + baca(24, -90, 26) +
        '<rect x="-50" y="-54" width="100" height="52" ' + W_ + "/>" + tahta(-50, 50, -54, -2) +
        '<path d="M-50-52 0-84 50-52Z" ' + W_ + "/>" + tahta(-24, 24, -74, -54) +
        '<path d="M-64-46 0-92 64-46 56-44 0-83-56-44Z" ' + C_ + "/>" +
        '<path d="M-64-46 0-92 0-86-58-45Z" fill="#fff" opacity=".13"/>' +
        '<circle cx="0" cy="-63" r="6.5" style="fill:var(--cam);stroke:var(--pervaz)" stroke-width="2"/><g class="yanan"><circle cx="0" cy="-63" r="5.5" fill="url(#sicak)"/></g>' +
        pencere(-39, -32, 24, 19) + pencere(17, -32, 22, 19) + kapi(-8, 31) +
        '<path d="M-60-37-52-45H52l8 8Z" ' + C_ + '/><path d="M-55-37V-3M-13-37V-3M11-37V-3M55-37V-3" style="stroke:var(--pervaz)" stroke-width="2.4"/>' +
        '<path d="M-55-13H-13M11-13H55" style="stroke:var(--pervaz)" stroke-width="1.6"/>' +
        '<rect x="-64" y="-4" width="128" height="7" style="fill:var(--iskele)"/>';
    } },
    { tepe: 138, yari: 68, ic: function () {
      return parilti(0, -46, 82, 80) + baca(-34, -128, 30) +
        '<rect x="42" y="-42" width="24" height="42" ' + W_ + "/>" + '<rect x="42" y="-42" width="24" height="42" fill="#000" opacity=".18"/><path d="M40-50 72-38 72-33 40-44Z" ' + C_ + "/>" +
        '<rect x="-46" y="-96" width="92" height="96" ' + W_ + "/>" + tahta(-46, 46, -96, 0) +
        '<path d="M-46-95 0-126 46-95Z" ' + W_ + '/><path d="M-60-88 0-134 60-88 52-86 0-124-52-86Z" ' + C_ + "/>" +
        '<path d="M-60-88 0-134 0-128-54-87Z" fill="#fff" opacity=".13"/>' +
        pencere(-33, -84, 24, 25) + pencere(9, -84, 24, 25) + pencere(-37, -34, 27, 22, 3) + pencere(19, -34, 19, 22) + kapi(-5, 33) +
        pencere(49, -28, 10, 14, 1) +
        '<rect x="-52" y="-51" width="104" height="5" style="fill:var(--iskele)"/><path d="M-50-64H50M-50-64v13M-37-64v13M-24-64v13M-11-64v13M2-64v13M15-64v13M28-64v13M41-64v13M50-64v13" style="stroke:var(--pervaz)" stroke-width="1.5" fill="none"/>' +
        '<rect x="-52" y="-3" width="122" height="6" style="fill:var(--iskele)"/>';
    } },
    { tepe: 90, yari: 70, ic: function () {
      return parilti(0, -26, 88, 52) +
        '<path d="M-52 0v10M-18 0v10M18 0v10M52 0v10" style="stroke:var(--cati)" stroke-width="3.5"/>' +
        '<path d="M-60 0V-45L60-73V0Z" ' + W_ + "/>" +
        '<path d="M-54 0V-44M-45 0V-46M39 0V-66M47 0V-68M55 0V-70" stroke="#000" stroke-opacity=".2"/>' +
        '<path d="M-70-43 68-77 68-68-70-35Z" ' + C_ + '/><path d="M-70-43 68-77 68-74-70-40Z" fill="#fff" opacity=".18"/>' +
        pencere(-36, -37, 70, 29, 4) + kapi(41, 34) + pencere(-55, -30, 11, 16, 1) +
        '<rect x="-66" y="-4" width="132" height="6" style="fill:var(--iskele)"/>';
    } }
  ];

  var EK_TANIM = '<linearGradient id="sicak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3a3"/><stop offset="1" stop-color="#f5a04a"/></linearGradient>' +
    '<radialGradient id="hale"><stop offset="0" stop-color="#ffb864" stop-opacity=".55"/><stop offset=".55" stop-color="#ff9f52" stop-opacity=".16"/><stop offset="1" stop-color="#ff9f52" stop-opacity="0"/></radialGradient>';

  function grad(id, y1, y2, duraklar) {
    return '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="0" y1="' + n1(y1) + '" x2="0" y2="' + n1(y2) + '">' +
      duraklar.map(function (d) { return '<stop offset="' + d[0] + '" style="stop-color:var(--' + d[1] + ")" + (d[2] != null ? ";stop-opacity:" + d[2] : "") + '"/>'; }).join("") + "</linearGradient>";
  }

  /* ============================= SAHNE ================================ */
  var sahne = $("sahne"), svg = $("manzara"), cisim = $("cisim"), etiket = $("etiket");
  var G = null, saat = 7.5, isaretli = null, gecici = null;

  function geometri() {
    var W = sahne.clientWidth, H = sahne.clientHeight;
    var dar = W < 700;
    var panel = $("zaman").offsetTop, basAlt = $("bas").offsetTop + $("bas").offsetHeight;
    var su = Math.round(sinirla(panel + (dar ? 40 : 56) - Math.max(84, H * 0.13), H * 0.54, H * 0.72));
    var s = dar ? sinirla(W / 440, 0.7, 1.15) : sinirla(Math.min(W / 800, H / 610), 0.85, 1.5);
    var evler = (dar
      ? [[0.2, 66], [0.33, 6], [0.66, 66], [0.83, 6]]
      : [[0.13, 14], [0.34, 9], [0.65, 15], [0.855, 10]]
    ).map(function (e) { return { x: e[0] * W, y: su - e[1] * s }; });
    var dagTepe = dar ? Math.max(basAlt + 56, su - H * 0.27) : su - H * 0.36;
    return {
      W: W, H: H, dar: dar, su: su, s: s, evler: evler, dagTepe: dagTepe,
      iskele: dar ? 0.57 * W : 0.49 * W,
      x0: dar ? 0.1 * W : Math.max(0.42 * W, Math.min(660, W * 0.55)),
      x1: dar ? 0.9 * W : 0.95 * W,
      yUfuk: dar ? dagTepe + 8 : su - H * 0.25,
      yTepe: dar ? basAlt + 28 : Math.max(96, H * 0.14),
      altSinir: H - su
    };
  }

  function ciz() {
    var bant = document.querySelector(".sablon-bant");
    sahne.style.setProperty("--bant", (bant ? bant.offsetHeight : 0) + "px");
    G = geometri();
    var W = G.W, H = G.H, su = G.su, s = G.s, dar = G.dar, r = rastgele(11);
    var yuk = su - G.dagTepe;
    var uzak = sirt(dar ? [[0, 0.55], [0.22, 0.78], [0.42, 0.5], [0.7, 1], [0.86, 0.66], [1, 0.8]]
      : [[0, 0.42], [0.14, 0.55], [0.3, 0.36], [0.44, 0.5], [0.57, 0.82], [0.66, 0.62], [0.8, 1], [0.9, 0.7], [1, 0.78]], W, su, yuk, 0.2, 5, su);
    var orta = sirt([[0, 0.66], [0.16, 0.44], [0.33, 0.6], [0.52, 0.3], [0.72, 0.58], [0.88, 0.4], [1, 0.62]], W, su, yuk * 0.68, 0.19, 23, su);
    var yakin = sirt([[0, 0.8], [0.12, 0.92], [0.3, 0.55], [0.5, 0.62], [0.68, 0.5], [0.86, 0.95], [1, 0.75]], W, su, yuk * 0.4, 0.16, 41, su);

    var h = [];
    h.push("<defs>" + EK_TANIM +
      grad("gok", 0, su, [[0, "g0"], [0.42, "g0"], [0.7, "g1"], [0.97, "g2"]]) +
      grad("r1", G.dagTepe, su, [[0, "d1"], [0.9, "p1"]]) +
      grad("r2", su - yuk * 0.5, su, [[0, "d2"], [1, "p2"]]) +
      grad("r3", su - yuk * 0.34, su, [[0, "d3"], [1, "p3"]]) +
      grad("sug", su, H, [[0, "su0"], [0.3, "su1"], [1, "su2"]]) +
      grad("sustu", su, H, [[0, "su1", 0], [0.35, "su1", 0.35], [1, "su2", 0.97]]) +
      '<radialGradient id="isikHale"><stop offset="0" style="stop-color:var(--isik);stop-opacity:.85"/><stop offset=".2" style="stop-color:var(--isik);stop-opacity:.34"/><stop offset="1" style="stop-color:var(--isik);stop-opacity:0"/></radialGradient>' +
      '<radialGradient id="sisg"><stop offset="0" style="stop-color:var(--sisr);stop-opacity:.82"/><stop offset=".55" style="stop-color:var(--sisr);stop-opacity:.36"/><stop offset="1" style="stop-color:var(--sisr);stop-opacity:0"/></radialGradient>' +
      '<linearGradient id="ustg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06122a" stop-opacity=".34"/><stop offset="1" stop-color="#06122a" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="basg"><stop offset="0" stop-color="#06122a" stop-opacity=".42"/><stop offset=".6" stop-color="#06122a" stop-opacity=".26"/><stop offset="1" stop-color="#06122a" stop-opacity="0"/></radialGradient>' +
      '<mask id="hilal"><rect x="-30" y="-30" width="60" height="60" fill="#fff"/><circle cx="8" cy="-5" r="13" fill="#000"/></mask>' +
      '<clipPath id="suk"><rect x="0" y="' + su + '" width="' + W + '" height="' + (H - su) + '"/></clipPath></defs>');

    /* gökyüzü */
    h.push('<rect width="' + W + '" height="' + su + '" fill="url(#gok)"/>');
    var yildiz = "", i;
    for (i = 0; i < (dar ? 70 : 150); i++) {
      yildiz += '<circle cx="' + n1(r() * W) + '" cy="' + n1(Math.pow(r(), 1.3) * G.dagTepe * 1.05) + '" r="' + n1(0.4 + Math.pow(r(), 3) * 1.4) + '" opacity="' + n1(0.35 + r() * 0.65) + '"/>';
    }
    h.push('<g fill="#eef2ff" style="opacity:var(--yildiz)">' + yildiz + "</g>");
    /* yazı arkasını yumuşatan gölgeler */
    h.push('<g style="pointer-events:none"><rect width="' + W + '" height="' + Math.min(su, H * 0.3) + '" fill="url(#ustg)"/>' +
      '<ellipse cx="' + (dar ? W * 0.35 : 230) + '" cy="' + (dar ? 130 : 230) + '" rx="' + (dar ? W * 0.95 : 520) + '" ry="' + (dar ? 190 : 270) + '" fill="url(#basg)"/></g>');

    h.push('<g id="gunes"><circle r="' + (dar ? 110 : 230) + '" fill="url(#isikHale)"/><circle r="' + (dar ? 17 : 24) + '" style="fill:var(--isik)"/></g>');
    h.push('<g id="ay"><circle r="70" fill="url(#isikHale)" opacity=".45"/><g transform="scale(' + (dar ? 1.1 : 1.4) + ')"><circle r="15" fill="#f1f0e6" mask="url(#hilal)"/></g></g>');
    /* ince, uzun bulutlar */
    var bulut = "";
    [[0.62, 0.55, 150], [0.82, 0.38, 100], [0.3, 0.8, 120], [0.95, 0.68, 130]].forEach(function (b) {
      var x = b[0] * W, y = b[1] * G.dagTepe, w = b[2] * (dar ? 0.6 : 1.2);
      bulut += '<ellipse cx="' + n1(x) + '" cy="' + n1(y) + '" rx="' + w + '" ry="' + n1(w * 0.055) + '"/><ellipse cx="' + n1(x + w * 0.3) + '" cy="' + n1(y - w * 0.045) + '" rx="' + n1(w * 0.55) + '" ry="' + n1(w * 0.05) + '"/>';
    });
    h.push('<g fill="url(#sisg)" opacity=".75">' + bulut + "</g>");

    /* kara: aynası suya düşer */
    var karaBas = h.length;
    h.push('<g id="kara">');
    h.push('<path d="' + uzak.dolu + '" fill="url(#r1)"/><path d="' + uzak.cizgi + '" fill="none" style="stroke:var(--isik)" stroke-opacity=".32" stroke-width="1.2"/>');
    /* yamaç kıvrımları */
    var yarik = "";
    uzak.noktalar.forEach(function (q, k) {
      var p = uzak.noktalar;
      if (k % 9 || k < 8 || k > p.length - 9 || q[1] > p[k - 8][1] || q[1] > p[k + 8][1]) return;
      yarik += "M" + n1(q[0]) + " " + n1(q[1]) + "l" + n1(yuk * 0.07) + " " + n1(yuk * 0.14) + "l" + n1(-yuk * 0.02) + " " + n1(yuk * 0.1) + "l" + n1(yuk * 0.12) + " " + n1(yuk * 0.2) + "L" + n1(q[0] + yuk * 0.34) + " " + n1(su) + "L" + n1(q[0] + yuk * 0.02) + " " + n1(su) + "Z";
    });
    h.push('<path d="' + yarik + '" fill="#101a38" opacity=".09"/>');
    h.push('<ellipse cx="' + W * 0.3 + '" cy="' + (su - yuk * 0.36) + '" rx="' + W * 0.5 + '" ry="' + yuk * 0.15 + '" fill="url(#sisg)" style="opacity:var(--sis)"/>');
    h.push('<path d="' + orta.dolu + '" fill="url(#r2)"/>');
    var sira = "", x;
    for (x = -10; x < W + 10; x += 5 + r() * 6) sira += ladin(x, yukseklik(orta, x) + 9, 9 + r() * 13, r);
    h.push('<path d="' + sira + '" style="fill:var(--d2)" opacity=".92"/>');
    h.push('<ellipse cx="' + W * 0.72 + '" cy="' + (su - yuk * 0.2) + '" rx="' + W * 0.48 + '" ry="' + yuk * 0.12 + '" fill="url(#sisg)" style="opacity:var(--sis)"/>');
    h.push('<path d="' + yakin.dolu + '" fill="url(#r3)"/>');
    sira = "";
    for (x = -10; x < W + 10; x += 6 + r() * 9) sira += ladin(x, yukseklik(yakin, x) + 12, (14 + r() * 24) * (dar ? 0.8 : 1), r);
    h.push('<path d="' + sira + '" style="fill:var(--d3)"/>');

    /* kıyı ormanı: evlerin arkası alçak, aralar yüksek */
    var orman = "", isik = "";
    for (x = -14; x < W + 14; x += (8 + r() * 13) * s) {
      var yakinEv = G.evler.some(function (e) { return Math.abs(e.x - x) < 56 * s; });
      var boy = (yakinEv ? 22 + r() * 30 : 36 + Math.pow(r(), 1.6) * 92) * s * (dar ? 0.8 : 1);
      if (x < W * 0.04 || x > W * 0.96) boy *= 1.35;
      var yol = ladin(x, su - 10 - r() * 9, boy, r);
      orman += yol;
      if (r() > 0.55) isik += yol;
    }
    h.push('<path d="' + orman + '" style="fill:var(--orman)"/><path d="' + isik + '" style="fill:var(--d3)" opacity=".34"/>');

    /* kıyı toprağı */
    var kiyi = sirt([[0, 0.9], [0.2, 0.6], [0.4, 0.75], [0.6, 0.5], [0.8, 0.8], [1, 0.65]], W, su, 24 * s, 0.3, 77, su + 1);
    if (dar) {
      var set = sirt([[0, 0.9], [0.22, 1], [0.45, 0.72], [0.66, 1], [0.85, 0.75], [1, 0.6]], W, su, 74 * s, 0.1, 61, su);
      var cali = "";
      for (x = 4; x < W; x += 11 + r() * 22) cali += ladin(x, yukseklik(set, x) + 5, (7 + r() * 13) * s, r);
      h.push('<path d="' + cali + '" style="fill:var(--orman)"/><path d="' + set.dolu + '" style="fill:var(--kiyi)"/><path d="' + set.dolu + '" fill="#000" opacity=".16"/>');
    }
    var arka = dar ? [0, 2] : [], on = dar ? [1, 3] : [0, 1, 2, 3];
    var evSvg = function (k) {
      var e = G.evler[k];
      if (!EVLER[k]) return "";
      return '<g class="ev" data-ev="' + k + '" role="button" tabindex="0" aria-pressed="false" aria-label="' + esc(EVLER[k].ad + ", " + EVLER[k].kisi + " kişilik. Seçmek için basın") + '" transform="translate(' + n1(e.x) + " " + n1(e.y) + ") scale(" + n1(s * 100) / 100 + ')">' +
        '<ellipse cy="3" rx="' + CIZIM[k].yari * 1.15 + '" ry="7" fill="#000" opacity=".22"/>' + CIZIM[k].ic() +
        '<rect class="odak" x="' + -(CIZIM[k].yari + 4) + '" y="' + -(CIZIM[k].tepe + 6) + '" width="' + (CIZIM[k].yari + 4) * 2 + '" height="' + (CIZIM[k].tepe + 18) + '" rx="8"/></g>';
    };
    arka.forEach(function (k) { h.push(evSvg(k)); });
    h.push('<path d="' + kiyi.dolu + '" style="fill:var(--kiyi)"/><path d="' + kiyi.cizgi + '" fill="none" style="stroke:var(--isik)" stroke-opacity=".22"/>');
    /* kıyı taşları ve sazlar */
    var tas = "", saz = "";
    for (x = 0; x < W; x += 14 + r() * 26) tas += '<ellipse cx="' + n1(x) + '" cy="' + n1(su - 1) + '" rx="' + n1((3 + r() * 9) * s) + '" ry="' + n1((1.5 + r() * 3) * s) + '"/>';
    [0.02, 0.24, dar ? 0.99 : 0.74, 0.97].forEach(function (k) {
      for (var j = 0; j < 16; j++) {
        var bx = k * W + (r() - 0.5) * 46 * s, bh = (12 + r() * 24) * s;
        saz += "M" + n1(bx) + " " + (su + 3) + "q" + n1((r() - 0.5) * 5) + " " + n1(-bh * 0.6) + " " + n1((r() - 0.5) * 14) + " " + n1(-bh);
      }
    });
    h.push('<g style="fill:var(--d3)">' + tas + "</g>");
    on.forEach(function (k) { h.push(evSvg(k)); });
    h.push('<path d="' + saz + '" fill="none" style="stroke:var(--orman)" stroke-width="1.6" stroke-linecap="round"/>');
    h.push("</g>");
    /* Yansıma ayrı bir kopyadır: <use> klonu klavye odağı alırdı. Kopyadan düğme nitelikleri çıkarılır. */
    var ayna = h.slice(karaBas).join("").replace(' id="kara"', "").replace(/ role="button" tabindex="0" aria-pressed="false" aria-label="[^"]*"/g, "");

    /* su ve yansıma */
    h.push('<rect y="' + su + '" width="' + W + '" height="' + (H - su) + '" fill="url(#sug)"/>');
    h.push('<g clip-path="url(#suk)" style="pointer-events:none"><g transform="matrix(1 0 0 -1 0 ' + 2 * su + ')" opacity=".58">' + ayna + "</g></g>");
    h.push('<rect y="' + su + '" width="' + W + '" height="' + (H - su) + '" fill="url(#sustu)"/>');
    var koyu = "", acik = "";
    for (i = 0; i < (dar ? 120 : 260); i++) {
      var d = Math.pow(r(), 1.5), yy = su + 3 + d * (H - su) * 0.8, uz = (8 + r() * 40) * (0.4 + d * 1.3);
      var yol2 = "M" + n1(r() * W - uz / 2) + " " + n1(yy) + "h" + n1(uz);
      if (r() > 0.45) koyu += yol2; else acik += yol2;
    }
    h.push('<path d="' + koyu + '" style="stroke:var(--su1)" stroke-width="1.8" stroke-linecap="round" opacity=".75"/>');
    h.push('<path d="' + acik + '" style="stroke:var(--sisr)" stroke-width="1" stroke-linecap="round" opacity=".2"/>');
    var pirilti = "";
    for (i = 0; i < 30; i++) {
      var t = i / 30, gen = (3 + t * 22) * (0.2 + r() * 1.2), py = su + 4 + t * (H - su) * 0.62;
      for (var j2 = 0; j2 < 2; j2++) pirilti += "M" + n1((r() - 0.5) * (18 + t * 110) - gen / 2) + " " + n1(py + r() * 5) + "h" + n1(gen * (0.3 + r() * 0.7));
    }
    h.push('<path id="pirilti" d="' + pirilti + '" style="stroke:var(--isik)" stroke-width="2" stroke-linecap="round"/>');
    G.evler.forEach(function (e, k) {
      if (!EVLER[k]) return;
      var d2 = "";
      for (var j = 0; j < 16; j++) {
        var w = (24 - j) * s * (0.15 + r() * 1.1), ox = e.x + (r() - 0.5) * 34 * s, oy = su + (su - e.y) + 8 + j * 5.2 * s + r() * 4;
        if (r() < 0.25) continue;
        d2 += "M" + n1(ox - w / 2) + " " + n1(oy) + "h" + n1(w * 0.6) + "m" + n1(3 + r() * 9) + " 0h" + n1(w * 0.3);
      }
      h.push('<path class="iz" data-iz="' + k + '" d="' + d2 + '" stroke="#ffbf6e" stroke-width="2" stroke-linecap="round"/>');
    });
    h.push('<ellipse cx="' + W * 0.55 + '" cy="' + (su + 5) + '" rx="' + W * 0.62 + '" ry="' + 20 * s + '" fill="url(#sisg)" style="opacity:var(--sis);pointer-events:none"/>');

    /* iskele, kayık, ateş */
    var ix = G.iskele, u = su + Math.min(H - su - 10, (dar ? 66 : 108) * Math.max(1, s * 0.9)), a0 = 11 * s, a1 = 26 * s, egim = dar ? -10 : -26 * s;
    var iskele = '<g style="pointer-events:none">';
    [0.3, 0.62, 0.96].forEach(function (t) {
      var cy = su - 4 + (u - su + 4) * t, cx = ix + egim * t, ya = ara(a0, a1, t);
      iskele += '<path d="M' + n1(cx - ya + 2) + " " + n1(cy) + "v" + n1(8 + 12 * t) + "M" + n1(cx + ya - 2) + " " + n1(cy) + "v" + n1(8 + 12 * t) + '" style="stroke:var(--cati)" stroke-width="' + n1(2.5 + 2.5 * t) + '"/>';
    });
    iskele += '<path d="M' + n1(ix - a0) + " " + (su - 6) + "H" + n1(ix + a0) + "L" + n1(ix + egim + a1) + " " + n1(u) + "H" + n1(ix + egim - a1) + 'Z" style="fill:var(--iskele)"/>';
    for (i = 1; i < 14; i++) {
      var t3 = Math.pow(i / 14, 1.35), cy3 = su - 6 + (u - su + 6) * t3, cx3 = ix + egim * t3, ya3 = ara(a0, a1, t3);
      iskele += '<path d="M' + n1(cx3 - ya3) + " " + n1(cy3) + "h" + n1(ya3 * 2) + '" stroke="#000" stroke-opacity=".3" stroke-width="' + n1(0.8 + t3) + '"/>';
    }
    iskele += '<path d="M' + n1(ix + egim - a1) + " " + n1(u) + "h" + n1(a1 * 2) + "v" + n1(5 * s) + "h" + n1(-a1 * 2) + 'Z" style="fill:var(--cati)"/>';
    var kx = ix + egim + (dar ? -a1 - 24 : a1 + 44 * s), ky = u - 16 * s;
    iskele += '<g transform="translate(' + n1(kx) + " " + n1(ky) + ") scale(" + n1(s) + ')"><path d="M-36-4C-24 12 24 12 38-6 14-1-14 0-36-4Z" style="fill:var(--duvar)"/><path d="M-36-4C-14 0 14-1 38-6 14-9-18-8-36-4Z" style="fill:var(--cati)"/><path d="M-36-4C-14 0 14-1 38-6" fill="none" style="stroke:var(--pervaz)" stroke-width="1.6"/><path d="M-30 12h56M-20 17h36" style="stroke:var(--su2)" stroke-width="2" opacity=".6"/>' +
      '<path d="M-36-4Q-48-2 -' + (dar ? 36 : 58) + ' 6" fill="none" style="stroke:var(--cati)" stroke-width="1"/></g>';
    var ax = ix + egim, ay = u - 7 * s;
    iskele += '<g class="ates" style="opacity:var(--ates)" transform="translate(' + n1(ax) + " " + n1(ay) + ") scale(" + n1(s * (dar ? 0.9 : 1)) + ')"><ellipse cy="-6" rx="95" ry="62" fill="url(#hale)"/>' +
      '<path class="alev" d="M-9 0C-12-10-2-14-3-27 8-18 13-9 9 0Z" fill="#f4813f"/><path class="alev" d="M-5 0C-7-7 0-9 1-17 7-10 8-5 5 0Z" fill="#ffd27a"/>' +
      '<path d="M-13 0h26l-4 7h-18Z" fill="#171420"/><path d="M-26 24h52M-18 34h38M-12 46h24M-8 58h14" stroke="#ff9a4d" stroke-width="2.4" stroke-linecap="round" opacity=".75"/></g>';
    h.push(iskele + "</g>");

    /* kahvaltı sepetleri */
    h.push('<g id="sepet" style="pointer-events:none">' + G.evler.map(function (e, k) {
      if (!EVLER[k]) return "";
      return '<g transform="translate(' + n1(e.x - [30, 30, 24, 8][k] * s) + " " + n1(e.y + 6 * s) + ") scale(" + n1(s * 0.85) + ')"><path d="M-8-8h16l-2.5 9h-11Z" fill="#c08a52"/><path d="M-7-4h14" stroke="#8a5c33" stroke-width="1.2"/><path d="M-6-8C-6-18 6-18 6-8" fill="none" stroke="#c08a52" stroke-width="1.8"/><path d="M-7-8Q0-13 7-8Z" fill="#c9d6dc"/></g>';
    }).join("") + "</g>");

    var odakli = document.activeElement && svg.contains(document.activeElement) ? document.activeElement.getAttribute("data-ev") : null;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.innerHTML = h.join("");
    if (odakli != null) svg.querySelector('.ev[data-ev="' + odakli + '"]').focus();
    uygula();
  }

  function saatYazi(v) {
    var d = Math.round(v * 60), s = Math.floor(d / 60), k = d % 60;
    return (s < 10 ? "0" : "") + s + "." + (k < 10 ? "0" : "") + k;
  }
  function cumle(v) {
    var m = A.gun[0].metin;
    A.gun.forEach(function (g) { if (v >= g.saat - 0.01) m = g.metin; });
    return m;
  }
  function gokKonum(v) {
    var x = ara(G.x0, G.x1, (v - 6) / 18), y;
    if (v <= 19.75) y = G.yUfuk - (G.yUfuk - G.yTepe) * Math.sin(Math.PI * sinirla((v - 6) / 13.75, 0.012, 0.988));
    else y = G.yUfuk - (G.yUfuk - G.yTepe) * 0.85 * Math.sin((Math.PI / 2) * (0.08 + 0.92 * (v - 19.75) / 4.25));
    return { x: x, y: y };
  }
  /* geç saatte bazı evler ışığı erken söndürür */
  function evIsigi(k, p) {
    var carpan = saat > 22.25 ? [0.35, 1, 0.55, 0.85][k] : saat > 21.75 ? [0.75, 1, 1, 0.9][k] : 1;
    return (k === isaretli || k === gecici) ? 1 : p.pencere * carpan;
  }

  function uygula() {
    if (!G) return;
    var p = palet(saat);
    degiskenler(svg, p);
    var k = gokKonum(saat), gece = saat > 19.75;
    var gunes = svg.querySelector("#gunes"), ay = svg.querySelector("#ay");
    gunes.setAttribute("transform", "translate(" + n1(k.x) + " " + n1(gece ? G.su + 300 : k.y) + ")");
    ay.setAttribute("transform", "translate(" + n1(k.x) + " " + n1(k.y) + ")");
    gunes.style.opacity = sinirla((19.9 - saat) * 2, 0, 1);
    ay.style.opacity = sinirla((saat - 19.75) * 1.5, 0, 1);
    var pr = svg.querySelector("#pirilti");
    pr.setAttribute("transform", "translate(" + n1(k.x) + " 0)");
    pr.style.opacity = gece ? 0.4 : sinirla(0.35 + Math.abs(saat - 13) / 9, 0, 0.85);
    cisim.style.transform = "translate(" + n1(k.x) + "px," + n1(k.y) + "px)";
    svg.querySelectorAll(".ev").forEach(function (el) {
      var i = +el.getAttribute("data-ev"), pen = evIsigi(i, p);
      el.style.setProperty("--pen", pen.toFixed(3));
      if (el.hasAttribute("role")) el.setAttribute("aria-pressed", String(i === isaretli));
      var iz = svg.querySelector('[data-iz="' + i + '"]');
      iz.style.opacity = (pen * sinirla(p.yildiz + p.pencere - 0.5, 0, 1) * 0.6).toFixed(3);
    });
    svg.querySelectorAll(".duman").forEach(function (d) { d.style.opacity = sinirla(p.sis + p.pencere * 0.5, 0, 1); });
    svg.querySelector("#sepet").style.display = saat >= 7.25 && saat < 10 ? "" : "none";
    etiketle();
    var yazi = saatYazi(saat), metin = cumle(saat);
    $("saat").textContent = yazi;
    if ($("saat-metni").textContent !== metin) $("saat-metni").textContent = metin;
    var sl = $("kaydirici");
    sl.value = saat;
    sl.setAttribute("aria-valuetext", yazi + ". " + metin);
    document.querySelectorAll(".anlar button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(Math.abs(+b.getAttribute("data-saat") - saat) < 0.13));
    });
  }

  function etiketle() {
    var i = gecici != null ? gecici : isaretli;
    if (i == null || !EVLER[i]) { etiket.hidden = true; return; }
    var e = G.evler[i];
    etiket.hidden = false;
    etiket.textContent = EVLER[i].ad + (i === isaretli && i === T.ev ? ", takvimde seçili" : ", " + EVLER[i].kisi + " kişilik");
    var yari = etiket.offsetWidth / 2 + 8;
    var x = sinirla(e.x, yari, G.W - yari), ust = e.y - CIZIM[i].tepe * G.s - 16;
    /* başlık bloğunun üstüne binecekse etiket evin altına iner */
    var bas = $("bas"), altta = ust - etiket.offsetHeight < bas.offsetTop + bas.offsetHeight + 6 && x - yari < bas.offsetLeft + bas.offsetWidth;
    etiket.classList.toggle("altta", altta);
    etiket.style.left = x + "px";
    etiket.style.top = (altta ? e.y + 22 : ust) + "px";
  }

  function saatVer(v) {
    saat = sinirla(Math.round(v * 4) / 4, 6, 24);
    uygula();
  }

  $("kaydirici").addEventListener("input", function () { saatVer(+this.value); });
  document.querySelector(".anlar").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) saatVer(+b.getAttribute("data-saat"));
  });

  var surukle = false;
  cisim.addEventListener("pointerdown", function (e) {
    surukle = true;
    cisim.classList.add("tutuluyor");
    cisim.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  cisim.addEventListener("pointermove", function (e) {
    if (!surukle) return;
    var x = e.clientX - sahne.getBoundingClientRect().left;
    saatVer(6 + (x - G.x0) / (G.x1 - G.x0) * 18);
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (t) {
    cisim.addEventListener(t, function () { surukle = false; cisim.classList.remove("tutuluyor"); });
  });

  svg.addEventListener("click", function (e) {
    var g = e.target.closest(".ev");
    if (!g) return;
    var i = +g.getAttribute("data-ev");
    isaretle(i);
    evSec(i);
  });
  svg.addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.closest(".ev")) {
      e.preventDefault();
      e.target.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    }
  });
  function uzerinde(i) { if (gecici !== i) { gecici = i; uygula(); } }
  svg.addEventListener("pointerover", function (e) { var g = e.target.closest(".ev"); uzerinde(g ? +g.getAttribute("data-ev") : null); });
  svg.addEventListener("pointerleave", function () { uzerinde(null); });
  svg.addEventListener("pointerup", function () { uzerinde(null); });
  svg.addEventListener("focusin", function (e) { var g = e.target.closest(".ev"); if (g) uzerinde(+g.getAttribute("data-ev")); });
  svg.addEventListener("focusout", function () { uzerinde(null); });

  function isaretle(i) {
    isaretli = i;
    uygula();
    document.querySelectorAll(".ev-kart").forEach(function (k, n) { k.classList.toggle("isikli", n === i); });
  }

  /* ============================ EV LİSTESİ ============================ */
  function portre(k) {
    var r = rastgele(100 + k), agac = "";
    for (var x = -112; x < 112; x += 9 + r() * 9) agac += ladin(x, -2, Math.abs(x) < 55 ? 22 + r() * 26 : 34 + r() * 62, r);
    return '<svg viewBox="-106 -143 212 159" aria-hidden="true" focusable="false">' +
      '<rect x="-110" y="-146" width="220" height="165" fill="url(#pgok)"/>' +
      '<path d="M-110-48-70-62-36-52 2-74 40-55 72-68 110-50V0H-110Z" fill="#5d5a86"/>' +
      '<path d="' + agac + '" fill="#1d2440"/>' +
      '<rect x="-110" y="0" width="220" height="20" fill="#2c3560"/>' +
      '<g transform="scale(1 -.45)" opacity=".3">' + CIZIM[k].ic() + "</g>" +
      '<path d="M-110 0h220v3h-220Z" fill="#1b2038"/>' + CIZIM[k].ic() +
      '<path d="M-90 8h34M-20 12h48M44 7h38" stroke="#b9a5c4" stroke-width="1" opacity=".45"/></svg>';
  }
  var para = function (v) { return Number(v).toLocaleString("tr-TR") + " " + A.paraBirimi; };

  function evListesi() {
    var tanim = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="pgok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b3766"/><stop offset=".6" stop-color="#8b6a93"/><stop offset="1" stop-color="#e9a68b"/></linearGradient></defs></svg>';
    $("ev-liste").insertAdjacentHTML("beforebegin", tanim);
    $("ev-liste").innerHTML = EVLER.map(function (ev, k) {
      return '<li class="ev-kart"><button type="button" class="ev-resim" data-isik="' + k + '" aria-pressed="false" aria-label="' + esc(ev.ad) + ' penceresini yak">' + portre(k) + "</button>" +
        '<div class="ev-bilgi"><h3>' + esc(ev.ad) + "</h3><dl><dt>Kişi sayısı</dt><dd>" + esc(ev.kisi) + " kişilik</dd><dt>Yatak düzeni</dt><dd>" + esc(ev.yatak) + "</dd></dl>" +
        '<p class="ev-ozellik">' + esc(ev.ozellik) + '</p><p class="ev-fiyat">' + esc(para(ev.fiyat)) + " <small>gecelik, örnek fiyat</small></p>" +
        '<div class="ev-isler"><button type="button" data-tarih="' + k + '">Tarih seç</button><button type="button" data-goster="' + k + '">Manzarada göster</button></div></div></li>';
    }).join("");
    var portreler = document.querySelectorAll(".ev-resim svg");
    portreler.forEach(function (s) { degiskenler(s, palet(19.6)); });

    var liste = $("ev-liste");
    liste.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      if (b.hasAttribute("data-isik")) {
        var i = +b.getAttribute("data-isik");
        isaretle(isaretli === i ? null : i);
      } else if (b.hasAttribute("data-tarih")) {
        var t = +b.getAttribute("data-tarih");
        isaretle(t); evSec(t);
        $("musaitlik").scrollIntoView();
        $("ev-sec").querySelector('input[value="' + t + '"]').focus({ preventScroll: true });
      } else {
        var g = +b.getAttribute("data-goster");
        isaretle(g);
        window.scrollTo({ top: 0 });
        svg.querySelector('.ev[data-ev="' + g + '"]').focus({ preventScroll: true });
      }
    });
    function kart(e) {
      var li = e.target.closest(".ev-kart");
      return li ? Array.prototype.indexOf.call(liste.children, li) : null;
    }
    function yak(i) {
      gecici = i;
      Array.prototype.forEach.call(liste.children, function (li, n) { li.classList.toggle("isikli", n === i || n === isaretli); });
      uygula();
    }
    liste.addEventListener("pointerover", function (e) { yak(kart(e)); });
    liste.addEventListener("pointerleave", function () { yak(null); });
    liste.addEventListener("focusin", function (e) { yak(kart(e)); });
    liste.addEventListener("focusout", function () { yak(null); });
  }

  /* ============================== TAKVİM ============================== */
  var AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  var GUNLER = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
  var KISA = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

  /* Günler 1970'ten bu yana gün sayısı olarak tutulur; yaz saati kaymaz. */
  function no(y, a, g) { return Date.UTC(y, a, g) / 864e5; }
  function tarih(n) { var d = new Date(n * 864e5); return { y: d.getUTCFullYear(), a: d.getUTCMonth(), g: d.getUTCDate(), h: (d.getUTCDay() + 6) % 7 }; }
  function coz(s) { var p = String(s).split("-"); return no(+p[0], +p[1] - 1, +p[2]); }
  function uzun(n) { var t = tarih(n); return t.g + " " + AYLAR[t.a] + " " + t.y + " " + GUNLER[t.h]; }
  function kisa(n) { var t = tarih(n); return t.g + " " + AYLAR[t.a]; }
  function ayNo(n) { var t = tarih(n); return t.y * 12 + t.a; }
  function ayEkle(n, k) {
    var t = tarih(n), son = tarih(no(t.y, t.a + k + 1, 0)).g;
    return no(t.y, t.a + k, Math.min(t.g, son));
  }

  var simdi = new Date();
  var bugun = no(simdi.getFullYear(), simdi.getMonth(), simdi.getDate());
  var son = ayEkle(bugun, A.ayIleri);
  var enAz = Math.max(1, A.enAzGece);
  var doluGece = EVLER.map(function (ev) {
    var s = new Set();
    (ev.dolu || []).forEach(function (d) { for (var n = coz(d.giris); n < coz(d.cikis); n++) s.add(n); });
    return s;
  });
  var T = { ev: 0, giris: null, cikis: null, odak: bugun, ay: ayNo(bugun), adet: 1 };

  function ilkDolu(n) {
    while (n <= son && !doluGece[T.ev].has(n)) n++;
    return n;
  }
  function durum(metin, uyari) {
    var el = $("takvim-durum");
    el.textContent = metin;
    el.classList.toggle("uyari", !!uyari);
  }

  function gunSec(n) {
    if (n < bugun) return durum("Geçmiş bir gün seçilemez.", true);
    if (n > son) return durum("Takvim henüz o tarihe açılmadı.", true);
    var bekliyor = T.giris != null && T.cikis == null;
    if (bekliyor && n === T.giris) { T.giris = null; durum("Giriş günü kaldırıldı."); }
    else if (bekliyor && n > T.giris) {
      if (n > ilkDolu(T.giris)) return durum("Arada dolu gece var (" + kisa(ilkDolu(T.giris)) + "). Daha erken bir çıkış seçin ya da tarihleri temizleyin.", true);
      if (n - T.giris < enAz) return durum("En az " + enAz + " gece. En erken çıkış " + kisa(T.giris + enAz) + ".", true);
      T.cikis = n;
      durum(kisa(T.giris) + " giriş, " + kisa(n) + " çıkış.");
    } else {
      if (doluGece[T.ev].has(n)) return durum(kisa(n) + " gecesi dolu.", true);
      var bos = ilkDolu(n) - n;
      if (bos < enAz) return durum(kisa(n) + " için yalnız " + bos + " boş gece var, en az " + enAz + " gece kalınıyor.", true);
      T.giris = n; T.cikis = null;
      durum("Giriş " + kisa(n) + ". Şimdi çıkış gününü seçin.");
    }
    $("hata").textContent = "";
  }

  function ayTablosu(ay) {
    var y = Math.floor(ay / 12), a = ay % 12, ilk = no(y, a, 1), adet = tarih(no(y, a + 1, 0)).g, bos = tarih(ilk).h;
    var dolu = doluGece[T.ev], bekliyor = T.giris != null && T.cikis == null, sinir = bekliyor ? ilkDolu(T.giris) : null;
    var h = '<table class="ay" role="grid"><caption>' + AYLAR[a] + " " + y + "</caption><thead><tr>" +
      KISA.map(function (k, i) { return '<th scope="col" abbr="' + GUNLER[i] + '">' + k + "</th>"; }).join("") + "</tr></thead><tbody><tr>";
    for (var b = 0; b < bos; b++) h += "<td></td>";
    for (var g = 1; g <= adet; g++) {
      var n = ilk + g - 1, sinif = ["gun"], ek = [], kapali = false, secili = false;
      var cikisOlur = bekliyor && n >= T.giris + enAz && n <= sinir && n <= son;
      if (n < bugun) { sinif.push("gecmis"); ek.push("geçmiş gün"); kapali = true; }
      else if (n > son) { sinif.push("gecmis"); ek.push("henüz açık değil"); kapali = true; }
      else if (dolu.has(n) && n !== T.cikis) {
        sinif.push("dolu");
        ek.push(cikisOlur ? "gecesi dolu, çıkış günü olabilir" : "dolu");
        kapali = !cikisOlur;
      } else if (bekliyor && n > T.giris && !cikisOlur) { sinif.push("uzak"); ek.push("çıkış için uygun değil"); }
      if (n === bugun) { sinif.push("bugun"); ek.push("bugün"); }
      if (n === T.giris) { sinif.push("uc", "giris"); ek.push("giriş günü"); secili = true; }
      if (n === T.cikis) { sinif.push("uc", "cikis"); ek.push("çıkış günü"); secili = true; }
      if (T.cikis != null && n > T.giris && n < T.cikis) { sinif.push("arada"); ek.push("seçili gece"); secili = true; }
      h += '<td role="gridcell" aria-selected="' + secili + '"><button type="button" class="' + sinif.join(" ") + '" data-n="' + n + '" tabindex="' + (n === T.odak ? 0 : -1) + '" aria-disabled="' + kapali + '" aria-label="' + uzun(n) + (ek.length ? ", " + ek.join(", ") : "") + '">' + g + "</button></td>";
      if ((bos + g) % 7 === 0 && g < adet) h += "</tr><tr>";
    }
    return h + "</tr></tbody></table>";
  }

  function takvimCiz(odakla) {
    var h = "";
    for (var i = 0; i < T.adet; i++) h += ayTablosu(T.ay + i);
    $("aylar").innerHTML = h;
    if (!$("aylar").querySelector('[tabindex="0"]')) {
      var ilk = $("aylar").querySelector('[aria-disabled="false"]') || $("aylar").querySelector(".gun");
      ilk.tabIndex = 0;
      T.odak = +ilk.getAttribute("data-n");
    }
    if (odakla) $("aylar").querySelector('[data-n="' + T.odak + '"]').focus();
    $("onceki").disabled = T.ay <= ayNo(bugun);
    $("sonraki").disabled = T.ay + T.adet - 1 >= ayNo(son);
    ozetle();
  }

  function mesaj() {
    var ev = EVLER[T.ev], gece = T.cikis - T.giris;
    return ["Merhaba, " + A.ad + " için yer sormak istiyorum.",
      "Ev: " + ev.ad,
      "Giriş: " + uzun(T.giris),
      "Çıkış: " + uzun(T.cikis),
      "Süre: " + gece + " gece, " + $("kisi").value + " kişi",
      "Örnek toplam: " + para(ev.fiyat * gece),
      "Adım: " + ($("isim").value.trim() || "(yazılmadı)"),
      "Uygunsa onayınızı bekliyorum."].join("\n");
  }
  function ozetle() {
    var ev = EVLER[T.ev], tam = T.giris != null && T.cikis != null;
    $("oz-giris").textContent = T.giris != null ? uzun(T.giris) : "Seçilmedi";
    $("oz-cikis").textContent = T.cikis != null ? uzun(T.cikis) : "Seçilmedi";
    $("toplam").textContent = tam
      ? (T.cikis - T.giris) + " gece, toplam " + para(ev.fiyat * (T.cikis - T.giris))
      : T.giris != null ? "Şimdi çıkış gününü seçin." : "Takvimden giriş gününü seçin.";
    $("mesaj").textContent = tam ? mesaj() : "Tarihleri seçince mesaj burada görünür.";
  }

  function evSec(i) {
    var degisti = T.ev !== i;
    T.ev = i;
    $("ev-sec").querySelector('input[value="' + i + '"]').checked = true;
    var k = $("kisi"), onceki = +k.value || 2, max = EVLER[i].kisi, h = "";
    for (var n = 1; n <= max; n++) h += '<option value="' + n + '">' + n + " kişi</option>";
    k.innerHTML = h;
    k.value = Math.min(onceki, max);
    if (degisti && T.giris != null) {
      var bitis = T.cikis != null ? T.cikis : T.giris + enAz;
      if (ilkDolu(T.giris) < bitis) {
        T.giris = T.cikis = null;
        durum("Seçtiğiniz tarihler " + EVLER[i].ad + " için dolu. Yeniden seçin.", true);
      }
    }
    takvimCiz();
  }

  function takvimKur() {
    $("kural").textContent = "En az " + enAz + " gece. Giriş saati " + A.girisSaati + ", çıkış saati " + A.cikisSaati + ". Evi seçin, sonra giriş ve çıkış gününe basın.";
    $("ev-sec").insertAdjacentHTML("beforeend", EVLER.map(function (ev, i) {
      return '<label><input type="radio" name="ev" value="' + i + '"' + (i ? "" : " checked") + "><span>" + esc(ev.ad) + "</span></label>";
    }).join(""));
    $("ev-sec").addEventListener("change", function (e) { var i = +e.target.value; evSec(i); isaretle(i); });
    $("onceki").addEventListener("click", function () { ayKaydir(-1); });
    $("sonraki").addEventListener("click", function () { ayKaydir(1); });
    function ayKaydir(k) {
      T.ay = sinirla(T.ay + k, ayNo(bugun), ayNo(son));
      T.odak = Math.max(bugun, no(Math.floor(T.ay / 12), T.ay % 12, 1));
      takvimCiz();
      /* düğme sınıra gelip kapanırsa odak kaybolmasın */
      if (document.activeElement === document.body) $(k < 0 ? "sonraki" : "onceki").focus();
    }
    $("aylar").addEventListener("click", function (e) {
      var b = e.target.closest(".gun");
      if (!b) return;
      T.odak = +b.getAttribute("data-n");
      gunSec(T.odak);
      takvimCiz(true);
    });
    $("aylar").addEventListener("keydown", function (e) {
      if (!e.target.closest(".gun")) return;
      var n = T.odak, h = tarih(n).h;
      var yeni = {
        ArrowLeft: n - 1, ArrowRight: n + 1, ArrowUp: n - 7, ArrowDown: n + 7, Home: n - h, End: n + 6 - h,
        PageUp: ayEkle(n, e.shiftKey ? -12 : -1), PageDown: ayEkle(n, e.shiftKey ? 12 : 1)
      }[e.key];
      if (yeni == null) return;
      e.preventDefault();
      T.odak = sinirla(yeni, bugun, son);
      var a = ayNo(T.odak);
      if (a < T.ay) T.ay = a;
      if (a > T.ay + T.adet - 1) T.ay = a - T.adet + 1;
      takvimCiz(true);
    });
    $("temizle").addEventListener("click", function () {
      T.giris = T.cikis = null;
      $("hata").textContent = "";
      durum("Tarihler temizlendi.");
      takvimCiz();
    });
    $("isim").addEventListener("input", function () { this.removeAttribute("aria-invalid"); $("hata").textContent = ""; ozetle(); });
    $("kisi").addEventListener("change", ozetle);
    $("form").addEventListener("submit", function (e) {
      e.preventDefault();
      if (T.giris == null || T.cikis == null) {
        $("hata").textContent = T.giris == null ? "Önce takvimden giriş ve çıkış gününü seçin." : "Çıkış gününü de seçin.";
        $("aylar").querySelector('[tabindex="0"]').focus();
        return;
      }
      if (!$("isim").value.trim()) {
        $("hata").textContent = "Adınızı yazın, mesaja eklensin.";
        $("isim").setAttribute("aria-invalid", "true");
        $("isim").focus();
        return;
      }
      $("hata").textContent = "";
      S.whatsapp(mesaj());
    });

    function sigdir() {
      var adet = $("aylar").clientWidth >= 632 ? 2 : 1;
      if (adet !== T.adet) { T.adet = adet; T.ay = Math.max(ayNo(bugun), Math.min(ayNo(T.odak), ayNo(son))); takvimCiz(); }
    }
    evSec(0);
    sigdir();
    window.addEventListener("resize", sigdir);
    durum("Giriş gününü seçin.");
  }

  /* ============================== AÇILIŞ ============================== */
  $("bilgi-liste").innerHTML = A.bilgiler.map(function (b) {
    return "<div><dt>" + esc(b.baslik) + "</dt><dd>" + esc(b.metin) + "</dd></div>";
  }).join("");

  var yerel = simdi.getHours() + simdi.getMinutes() / 60;
  saat = sinirla(Math.round((yerel < 3 ? 24 : yerel) * 4) / 4, 6, 24);

  evListesi();
  takvimKur();
  $("saat-metni").textContent = cumle(saat);
  ciz();

  var bekleyen = 0, olcu = "";
  new ResizeObserver(function () {
    cancelAnimationFrame(bekleyen);
    bekleyen = requestAnimationFrame(function () {
      var yeni = sahne.clientWidth + "x" + sahne.clientHeight + "x" + $("zaman").offsetHeight + "x" + $("bas").offsetHeight;
      if (yeni !== olcu) { olcu = yeni; ciz(); }
    });
  }).observe(sahne);
  if (document.fonts) document.fonts.ready.then(ciz);
})();
