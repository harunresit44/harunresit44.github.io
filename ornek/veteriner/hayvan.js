/* Dört hayvanın çizimi. Her biri 600 x 640'lık bir alana çizilir: ışık sol üstten gelir,
   kürk ve tüy telleri sabit tohumlu rastgele sayılarla üretilir (her açılışta aynı görünür). */
(function () {
  "use strict";

  var tohum = 1;
  function r() { tohum = (tohum * 16807) % 2147483647; return (tohum - 1) / 2147483646; }
  function f(n) { return Math.round(n * 10) / 10; }
  function xy(p) { return f(p[0]) + " " + f(p[1]); }
  function ayna(n) { return n.map(function (p) { return [600 - p[0], p[1]]; }); }

  /* Kontrol noktalarından geçen yumuşak kapalı eğrinin örnek noktaları */
  function ornekle(n) {
    var u = n.length, c = [];
    for (var i = 0; i < u; i++) {
      var a = n[(i - 1 + u) % u], b = n[i], d = n[(i + 1) % u], e = n[(i + 2) % u];
      for (var j = 0; j < 14; j++) {
        var t = j / 14, t2 = t * t, t3 = t2 * t;
        c.push([0, 1].map(function (k) {
          return 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        }));
      }
    }
    return c;
  }

  /* Kenarı tutam tutam olan dış çizgi. boy 0 ise pürüzsüz */
  function cevre(p, boy, adim) {
    if (!boy) return "M" + p.map(xy).join("L") + "Z";
    var alan = 0, n = p.length;
    p.forEach(function (q, i) { var s = p[(i + 1) % n]; alan += q[0] * s[1] - s[0] * q[1]; });
    var yon = alan > 0 ? 1 : -1;
    var durak = [p[0]], yol = 0, sinir = adim;
    for (var i = 1; i < n; i++) {
      yol += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      if (yol >= sinir) { durak.push(p[i]); yol = 0; sinir = adim * (0.6 + r() * 0.8); }
    }
    var d = "M" + xy(durak[0]);
    for (var k = 0; k < durak.length; k++) {
      var a = durak[k], b = durak[(k + 1) % durak.length];
      var tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1;
      var nx = ty / l * yon, ny = -tx / l * yon, h = boy * (0.35 + r() * 0.9);
      /* uç, yer çekimiyle hafif aşağı yatar */
      var uc = [a[0] + tx * 0.72 + nx * h, a[1] + ty * 0.72 + ny * h + h * 0.35];
      d += "Q" + xy([a[0] + tx * 0.2 + nx * h * 0.75, a[1] + ty * 0.2 + ny * h * 0.75]) + " " + xy(uc) +
           "Q" + xy([a[0] + tx * 0.8 + nx * h * 0.25, a[1] + ty * 0.8 + ny * h * 0.25]) + " " + xy(b);
    }
    return d + "Z";
  }

  function icinde(p, x, y) {
    var ic = false;
    for (var i = 0, j = p.length - 1; i < p.length; j = i++) {
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) ic = !ic;
    }
    return ic;
  }

  /* Teller: merkezden dışa doğru yatan kısa kavisli çizgiler, renk başına tek path */
  function teller(sec, renkler, sayi, boy, mx, my, kalin) {
    var d = renkler.map(function () { return ""; });
    for (var i = 0; i < sayi; i++) {
      var q = sec();
      var aci = Math.atan2(q[1] - my, q[0] - mx) + (r() - 0.5) * 0.55;
      var l = boy * (0.55 + r() * 0.9), k = (r() - 0.5) * l * 0.35;
      var c = Math.cos(aci), s = Math.sin(aci), no = i % renkler.length;
      d[no] += "M" + xy([q[0] - c * l / 2, q[1] - s * l / 2]) +
               "q" + xy([c * l / 2 - s * k, s * l / 2 + c * k]) + " " + xy([c * l, s * l + l * 0.12]);
    }
    return d.map(function (yol, i) {
      return '<path d="' + yol + '" fill="none" stroke="' + renkler[i][0] + '" stroke-opacity="' + renkler[i][1] + '" stroke-width="' + (kalin || 1.5) + '" stroke-linecap="round"/>';
    }).join("");
  }

  function cizici(on) {
    var tanim = "", say = 0;
    function kimlik(e) { return "g-" + on + "-" + e + (++say); }

    function gecis(tur, ozellik, duraklar) {
      var k = kimlik("r");
      tanim += "<" + tur + ' id="' + k + '" ' + ozellik + ">" + duraklar.map(function (d) {
        return '<stop offset="' + d[0] + '" stop-color="' + d[1] + '"' + (d[2] == null ? "" : ' stop-opacity="' + d[2] + '"') + "/>";
      }).join("") + "</" + tur + ">";
      return "url(#" + k + ")";
    }
    /* sol üstten aydınlanan hacim */
    function hacim(x, y, yaricap, renkler) {
      return gecis("radialGradient", 'gradientUnits="userSpaceOnUse" cx="' + x + '" cy="' + y + '" r="' + yaricap + '"',
        [[0, renkler[0]], [0.52, renkler[1]], [1, renkler[2]]]);
    }
    /* kenarı eriyen leke: gölge, ışık, alacalar */
    function leke(x, y, rx, ry, renk, saydam, aci) {
      var g = gecis("radialGradient", "", [[0, renk, saydam], [0.55, renk, saydam * 0.8], [1, renk, 0]]);
      return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + g + '"' +
             (aci ? ' transform="rotate(' + aci + " " + x + " " + y + ')"' : "") + "/>";
    }
    /* tüylü alaca: yumuşak zemin ve üstüne aynı renkten teller */
    function tutam(x, y, rx, ry, renk, sayi, boy, mx, my, saydam) {
      return leke(x, y, rx, ry, renk, saydam == null ? 0.95 : saydam) + teller(function () {
        var a = r() * 6.283, u = Math.sqrt(r()) * 0.86;
        return [x + Math.cos(a) * u * rx, y + Math.sin(a) * u * ry];
      }, [[renk, 0.95]], sayi, boy, mx, my, 1.7);
    }
    /* bir gövde parçası: zemin, içine kırpılmış süsler ve teller */
    function parca(noktalar, o) {
      var p = ornekle(noktalar), dis = cevre(p, o.sacak, o.adim || 13), k = kimlik("k");
      tanim += '<clipPath id="' + k + '"><path d="' + dis + '"/></clipPath>';
      var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      p.forEach(function (q) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); });
      var ic = o.alt || "";
      if (o.tel) {
        ic += teller(function () {
          var x, y, i = 0;
          do { x = x0 + r() * (x1 - x0); y = y0 + r() * (y1 - y0); } while (!icinde(p, x, y) && ++i < 30);
          return [x, y];
        }, o.tel, o.sayi, o.boy || 12, o.mx, o.my, o.kalin);
      }
      ic += o.ust || "";
      return '<path d="' + dis + '" fill="' + o.dolgu + '"/><g clip-path="url(#' + k + ')">' + ic + "</g>";
    }

    /* göz: akın içinde dönen iris, sabit üst kapak gölgesi, kırpma kapağı */
    function goz(x, y, rx, ry, o) {
      var k = kimlik("z"), ir = o.iris;
      var sekil = '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"/>';
      tanim += '<clipPath id="' + k + '">' + sekil + "</clipPath>";
      var renk = gecis("radialGradient", 'cx=".5" cy=".68" r=".65"', [[0, o.renk[0]], [0.55, o.renk[1]], [1, o.renk[2]]]);
      var isin = "";
      for (var i = 0; i < 46; i++) {
        var a = i / 46 * 6.283 + r() * 0.1;
        isin += "M" + xy([x + Math.cos(a) * ir * 0.5, y + Math.sin(a) * ir * 0.5]) + "L" + xy([x + Math.cos(a) * ir * (0.72 + r() * 0.22), y + Math.sin(a) * ir * (0.72 + r() * 0.22)]);
      }
      var kapakGolge = gecis("linearGradient", 'x1="0" y1="0" x2="0" y2="1"', [[0, "#1b0d08", 0.6], [0.45, "#1b0d08", 0]]);
      return '<g class="goz">' +
        '<ellipse cx="' + x + '" cy="' + (y + 1) + '" rx="' + (rx + 5) + '" ry="' + (ry + 5) + '" fill="' + o.kenar + '"/>' +
        '<g clip-path="url(#' + k + ')">' +
          '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + (o.ak || o.renk[2]) + '"/>' +
          '<g class="bebek">' +
            '<circle cx="' + x + '" cy="' + y + '" r="' + ir + '" fill="' + renk + '" stroke="#1d0f0a" stroke-opacity=".75" stroke-width="2.5"/>' +
            '<path d="' + isin + '" stroke="' + o.renk[0] + '" stroke-opacity=".55" stroke-width="1.1" fill="none"/>' +
            '<ellipse cx="' + x + '" cy="' + y + '" rx="' + o.pw + '" ry="' + o.ph + '" fill="#0d0705"/>' +
            '<ellipse cx="' + (x - ir * 0.36) + '" cy="' + (y - ir * 0.4) + '" rx="' + (ir * 0.27) + '" ry="' + (ir * 0.23) + '" fill="#fff"/>' +
            '<circle cx="' + (x + ir * 0.38) + '" cy="' + (y + ir * 0.36) + '" r="' + (ir * 0.12) + '" fill="#fff" fill-opacity=".85"/>' +
            '<path d="M' + xy([x - ir * 0.55, y + ir * 0.55]) + "Q" + xy([x, y + ir * 0.92]) + " " + xy([x + ir * 0.5, y + ir * 0.6]) + '" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/>' +
          "</g>" +
          '<rect x="' + (x - rx) + '" y="' + (y - ry) + '" width="' + rx * 2 + '" height="' + ry * 2 + '" fill="' + kapakGolge + '"/>' +
          '<g class="kapak" style="transform-origin:' + x + "px " + (y - ry) + 'px">' +
            '<rect x="' + (x - rx - 2) + '" y="' + (y - ry - 4) + '" width="' + (rx * 2 + 4) + '" height="' + (ry * 2 + 8) + '" fill="' + o.kapak + '"/>' +
            '<path d="M' + xy([x - rx, y + ry * 0.55]) + "Q" + xy([x, y + ry * 1.25]) + " " + xy([x + rx, y + ry * 0.55]) + '" fill="none" stroke="' + o.kenar + '" stroke-width="5"/>' +
          "</g>" +
        "</g></g>";
    }

    return { gecis: gecis, hacim: hacim, leke: leke, tutam: tutam, parca: parca, goz: goz, tanim: function () { return "<defs>" + tanim + "</defs>"; } };
  }

  function yol(d, renk, kalin, ek) {
    return '<path d="' + d + '" fill="none" stroke="' + renk + '" stroke-width="' + kalin + '" stroke-linecap="round" stroke-linejoin="round"' + (ek || "") + "/>";
  }
  function dolu(d, renk, ek) { return '<path d="' + d + '" fill="' + renk + '"' + (ek || "") + "/>"; }
  function g(sinif, ox, oy, ic) { return '<g class="' + sinif + '" style="transform-origin:' + ox + "px " + oy + 'px">' + ic + "</g>"; }

  /* Hardal minder, üstünde dikiş */
  function minder(c) {
    return c.leke(300, 600, 270, 36, "#0d3550", 0.38) +
      '<ellipse cx="300" cy="580" rx="236" ry="46" fill="#b4730f"/>' +
      '<ellipse cx="300" cy="566" rx="236" ry="46" fill="' + c.hacim(220, 545, 300, ["#ffd566", "#f4b52c", "#d99314"]) + '"/>' +
      '<ellipse cx="300" cy="566" rx="214" ry="36" fill="none" stroke="#fff0bd" stroke-width="2.5" stroke-dasharray="9 8" opacity=".8"/>';
  }

  /* ---------- Kedi: turuncu tekir ---------- */
  function kedi() {
    var c = cizici("kedi");
    var TEL = [["#ffd9a0", 0.55], ["#a94f12", 0.45], ["#fff0d2", 0.3], ["#7c3507", 0.3]];
    var kurk = c.hacim(225, 170, 420, ["#ffc06a", "#e98a2e", "#a9500f"]);
    function cizgi(x, y, rx, ry, aci) { return c.leke(x, y, rx, ry, "#8c3c08", 0.85, aci); }

    var kuyruk = g("kuyruk", 390, 535,
      c.parca([[370, 500], [440, 505], [478, 462], [470, 412], [478, 372], [510, 362], [536, 392], [545, 455], [530, 520], [485, 562], [420, 575], [370, 560]],
        { dolgu: c.hacim(470, 420, 210, ["#f8a94c", "#d8761f", "#94420a"]), sacak: 9, tel: TEL, sayi: 260, mx: 420, my: 640,
          ust: cizgi(505, 385, 46, 13, 12) + cizgi(525, 432, 40, 11, -8) + cizgi(525, 484, 40, 11, -30) + cizgi(495, 535, 36, 11, -55) + c.tutam(505, 374, 30, 22, "#fff1da", 50, 12, 500, 420) }));

    var govde = c.parca([[300, 285], [368, 308], [402, 375], [428, 468], [424, 535], [372, 572], [300, 566], [228, 572], [176, 535], [172, 468], [198, 375], [232, 308]],
      { dolgu: kurk, sacak: 8, tel: TEL, sayi: 620, boy: 13, mx: 300, my: 270,
        ust: cizgi(185, 410, 42, 9, 22) + cizgi(180, 450, 46, 9, 8) + cizgi(415, 410, 42, 9, -22) + cizgi(420, 450, 46, 9, -8) +
             c.tutam(300, 420, 74, 120, "#fff3df", 260, 15, 300, 300) + c.leke(300, 335, 140, 46, "#5a2503", 0.55) + c.leke(300, 560, 150, 40, "#5a2503", 0.3) });

    function arka(n, mx) {
      return c.parca(n, { dolgu: c.hacim(mx - 25, 480, 100, ["#ffba62", "#e4862a", "#a04c0e"]), sacak: 6, tel: TEL, sayi: 130, boy: 11, mx: mx, my: 440,
        ust: cizgi(mx + (mx < 300 ? -30 : 30), 505, 30, 8, mx < 300 ? 25 : -25) });
    }
    var arkaSol = [[210, 465], [245, 490], [252, 540], [235, 572], [180, 570], [150, 535], [160, 490]];
    function onBacak(x, sinif) {
      return g("pati " + sinif, x, 470,
        c.parca([[x - 27, 420], [x + 27, 420], [x + 25, 500], [x + 28, 545], [x + 37, 568], [x + 22, 587], [x, 590], [x - 22, 587], [x - 37, 568], [x - 28, 545], [x - 25, 500]],
          { dolgu: c.hacim(x - 14, 500, 110, ["#ffc474", "#ec9236", "#b35a14"]), sacak: 3, adim: 10, tel: TEL, sayi: 90, boy: 9, mx: x, my: 380,
            ust: c.tutam(x, 570, 46, 34, "#fff5e4", 70, 8, x, 520) + c.leke(x, 420, 46, 36, "#e98a2e", 0.9) }) +
        yol("M" + (x - 13) + " 574q-2 8 0 14M" + x + " 577v13M" + (x + 13) + " 574q2 8 0 14", "#b98a66", 2.6));
    }
    var tasma = yol("M222 318Q300 366 378 318", "#1f6fa8", 15) + yol("M222 314Q300 362 378 314", "#4aa3d8", 4) +
      '<circle cx="300" cy="362" r="17" fill="' + c.hacim(294, 355, 24, ["#ffe58a", "#f2b92e", "#b97b0a"]) + '"/>' +
      yol("M292 362h16", "#8a5a05", 3);

    function kulak(n, ic, ox, cls, mx) {
      return g("kulak " + cls, ox, 160,
        c.parca(n, { dolgu: c.hacim(mx, 70, 130, ["#f7a54a", "#da7620", "#97430a"]), sacak: 4, adim: 10, tel: TEL, sayi: 80, boy: 9, mx: 300, my: 250 }) +
        c.parca(ic, { dolgu: c.hacim(mx, 130, 90, ["#ffc4b8", "#ee9187", "#b45a5a"]), sacak: 0,
          alt: "", ust: c.leke(mx + (mx < 300 ? 18 : -18), 135, 40, 40, "#8a3430", 0.45) }) +
        teller(function () { var u = r(); return [mx + (mx < 300 ? 8 : -8) + u * (mx < 300 ? 42 : -42) + (r() - 0.5) * 8, 130 - u * 8 + (r() - 0.3) * 30]; }, [["#fff6e8", 0.95]], 26, 20, mx - (mx < 300 ? 40 : -40), 200, 1.3));
    }
    var kulakSol = [[172, 200], [160, 118], [158, 52], [172, 40], [206, 58], [268, 116], [240, 170]];
    var icSol = [[188, 170], [176, 112], [176, 68], [206, 84], [244, 122], [222, 158]];

    var kafaDis = [[300, 108], [372, 116], [428, 164], [446, 232], [468, 272], [424, 290], [382, 326], [300, 344], [218, 326], [176, 290], [132, 272], [154, 232], [172, 164], [228, 116]];
    var kafa = c.parca(kafaDis, { dolgu: c.hacim(245, 165, 260, ["#ffc774", "#ee9234", "#b25711"]), sacak: 13, adim: 13, tel: TEL, sayi: 650, boy: 13, mx: 300, my: 265,
      ust: c.leke(300, 122, 9, 42, "#8c3c08", 0.9) + c.leke(266, 132, 8, 34, "#8c3c08", 0.85, -14) + c.leke(334, 132, 8, 34, "#8c3c08", 0.85, 14) +
           cizgi(165, 238, 34, 7, 8) + cizgi(168, 260, 34, 7, -6) + cizgi(435, 238, 34, 7, -8) + cizgi(432, 260, 34, 7, 6) +
           c.leke(238, 186, 40, 22, "#ffd9a0", 0.9) + c.leke(362, 186, 40, 22, "#ffd9a0", 0.9) +
           c.tutam(300, 302, 84, 52, "#fff4e2", 190, 11, 300, 262) + c.leke(300, 250, 18, 34, "#ffd9a0", 0.85) });

    var yuz =
      c.goz(238, 224, 34, 35, { iris: 33, renk: ["#e9f27a", "#7fb53c", "#2f5c25"], pw: 15, ph: 26, kenar: "#5b2608", kapak: "#e58a30" }) +
      c.goz(362, 224, 34, 35, { iris: 33, renk: ["#e9f27a", "#7fb53c", "#2f5c25"], pw: 15, ph: 26, kenar: "#5b2608", kapak: "#e58a30" }) +
      c.leke(276, 286, 30, 22, "#fffaf0", 1) + c.leke(324, 286, 30, 22, "#fffaf0", 1) +
      g("agiz", 300, 290, dolu("M285 290Q300 286 315 290Q312 318 300 318Q288 318 285 290Z", "#6d2230") + dolu("M291 308Q300 299 309 308Q308 317 300 317Q292 317 291 308Z", "#ee8b92")) +
      dolu("M284 264Q300 256 316 264Q313 275 300 282Q287 275 284 264Z", c.hacim(294, 262, 26, ["#ffb3ab", "#e56f74", "#a63d4b"])) +
      '<ellipse cx="294" cy="263" rx="6" ry="2.6" fill="#fff" opacity=".65"/>' +
      yol("M300 281v9M300 290q-8 11-22 5M300 290q8 11 22 5", "#7a3218", 2.8) +
      (function () {
        var n = "";
        [[266, 281], [255, 290], [270, 296]].forEach(function (p) { n += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.9" fill="#a5663c"/><circle cx="' + (600 - p[0]) + '" cy="' + p[1] + '" r="1.9" fill="#a5663c"/>'; });
        return n;
      })() +
      g("biyik", 300, 285, yol("M258 280Q190 262 108 266M256 290Q190 290 112 310M262 298Q205 312 142 348M342 280Q410 262 492 266M344 290Q410 290 488 310M338 298Q395 312 458 348", "#fffaf2", 1.8, ' opacity=".95"') +
        yol("M214 190Q200 160 172 146M224 188Q218 162 204 146M386 190Q400 160 428 146M376 188Q382 162 396 146", "#fff3df", 1.4, ' opacity=".8"'));

    return { sinif: "kedi", zemin: minder(c), ic:
      kuyruk + g("govde", 300, 565, govde + arka(arkaSol, 190) + arka(ayna(arkaSol), 410)) + onBacak(262, "sol") + onBacak(338, "sag") + tasma +
      g("kafa-yeri", 300, 330, g("bak", 300, 320,
        kulak(kulakSol, icSol, 215, "sol", 185) + kulak(ayna(kulakSol), ayna(icSol), 385, "sag", 415) + kafa + yuz)), tanim: c };
  }

  /* ---------- Köpek: bal rengi, sarkık kulaklı ---------- */
  function kopek() {
    var c = cizici("kopek");
    var TEL = [["#ffe3ad", 0.55], ["#9c5a1c", 0.42], ["#fff4da", 0.3], ["#70390c", 0.28]];
    var ACIK = [["#fffaf0", 0.7], ["#c99a5e", 0.35]];
    var kurk = c.hacim(225, 170, 430, ["#f8cc7c", "#d99a47", "#96601f"]);

    var kuyruk = g("kuyruk", 392, 500,
      c.parca([[378, 520], [420, 470], [462, 410], [478, 352], [508, 322], [534, 345], [530, 420], [494, 488], [440, 540], [395, 548]],
        { dolgu: c.hacim(470, 380, 190, ["#f5c372", "#cd8c3b", "#8b561c"]), sacak: 15, adim: 14, tel: TEL, sayi: 240, boy: 18, mx: 350, my: 580,
          ust: c.tutam(510, 345, 34, 30, "#fff0cf", 60, 16, 440, 480) }));

    var govde = c.parca([[300, 292], [376, 312], [412, 382], [432, 470], [426, 540], [372, 574], [300, 566], [228, 574], [174, 540], [168, 470], [188, 382], [224, 312]],
      { dolgu: kurk, sacak: 9, tel: TEL, sayi: 600, boy: 13, mx: 300, my: 270,
        ust: c.tutam(300, 418, 78, 118, "#fdeccb", 260, 17, 300, 310) + c.leke(300, 350, 140, 50, "#4e2604", 0.55) + c.leke(300, 562, 150, 40, "#4e2604", 0.3) });
    var arkaSol = [[208, 462], [246, 490], [254, 542], [236, 574], [178, 572], [146, 534], [158, 488]];
    function arka(n, mx) { return c.parca(n, { dolgu: c.hacim(mx - 25, 480, 105, ["#f9ca7a", "#d49441", "#8f5a1c"]), sacak: 6, tel: TEL, sayi: 130, boy: 12, mx: mx, my: 440 }); }
    function onBacak(x, sinif) {
      return g("pati " + sinif, x, 470,
        c.parca([[x - 31, 420], [x + 31, 420], [x + 28, 500], [x + 31, 545], [x + 43, 568], [x + 27, 589], [x, 592], [x - 27, 589], [x - 43, 568], [x - 31, 545], [x - 28, 500]],
          { dolgu: c.hacim(x - 16, 500, 115, ["#fbd086", "#dc9d4a", "#9c6422"]), sacak: 4, adim: 11, tel: TEL, sayi: 100, boy: 10, mx: x, my: 380,
            ust: c.tutam(x, 572, 48, 34, "#fff2d6", 70, 9, x, 520) + c.leke(x, 420, 50, 38, "#d99a47", 0.9) }) +
        yol("M" + (x - 15) + " 574q-3 9 0 16M" + x + " 577v15M" + (x + 15) + " 574q3 9 0 16", "#a97c4b", 3));
    }
    var tasma = yol("M220 330Q300 384 380 330", "#a93322", 17) + yol("M220 325Q300 379 380 325", "#e8604c", 5) +
      '<circle cx="300" cy="382" r="18" fill="' + c.hacim(294, 374, 26, ["#fff1a8", "#f2b92e", "#b97b0a"]) + '"/><circle cx="300" cy="382" r="5" fill="#b97b0a"/>';

    var kafaDis = [[300, 94], [368, 104], [422, 156], [436, 228], [428, 286], [380, 332], [300, 352], [220, 332], [172, 286], [164, 228], [178, 156], [232, 104]];
    var kafa = c.parca(kafaDis, { dolgu: c.hacim(248, 160, 260, ["#fbd288", "#e0a04c", "#a0661f"]), sacak: 7, adim: 12, tel: TEL, sayi: 600, boy: 11, mx: 300, my: 270,
      ust: c.tutam(300, 165, 24, 80, "#fff0cf", 60, 9, 300, 270, 0.8) + c.leke(240, 190, 44, 26, "#ffe0a3", 0.8) + c.leke(360, 190, 44, 26, "#ffe0a3", 0.8) +
           c.leke(178, 210, 40, 100, "#6b3608", 0.5) + c.leke(422, 210, 40, 100, "#6b3608", 0.5) + c.leke(300, 312, 108, 66, "#7a4310", 0.4) });

    var burunlar = c.parca([[300, 242], [344, 250], [374, 286], [364, 322], [328, 336], [300, 330], [272, 336], [236, 322], [226, 286], [256, 250]],
      { dolgu: c.hacim(280, 260, 110, ["#fffaee", "#fbe6bd", "#dcb477"]), sacak: 4, adim: 9, tel: ACIK, sayi: 170, boy: 8, mx: 300, my: 258 });

    var yuz =
      c.goz(242, 216, 26, 27, { iris: 25, ak: "#f4e7da", renk: ["#b97a35", "#6a3712", "#2c1405"], pw: 13, ph: 14, kenar: "#4a2108", kapak: "#dd9e4a" }) +
      c.goz(358, 216, 26, 27, { iris: 25, ak: "#f4e7da", renk: ["#b97a35", "#6a3712", "#2c1405"], pw: 13, ph: 14, kenar: "#4a2108", kapak: "#dd9e4a" }) +
      yol("M214 180Q236 164 266 176M386 180Q364 164 334 176", "#a56a22", 5, ' opacity=".55"') +
      burunlar +
      g("agiz", 300, 312, dolu("M270 312Q300 320 330 312Q328 362 300 364Q272 362 270 312Z", "#5c1c22") +
        dolu("M280 328Q300 318 320 328Q322 376 300 378Q278 376 280 328Z", c.hacim(292, 340, 55, ["#ffaeb2", "#ee7d88", "#bc4a5c"])) + yol("M300 332v30", "#c45565", 2.4)) +
      dolu("M268 258Q300 240 332 258Q338 276 316 290Q300 299 284 290Q262 276 268 258Z", c.hacim(288, 256, 50, ["#6b5552", "#2b1c1c", "#0d0707"])) +
      '<ellipse cx="289" cy="257" rx="15" ry="6" fill="#fff" opacity=".45" transform="rotate(-10 289 257)"/>' +
      '<ellipse cx="282" cy="277" rx="6" ry="4.500" fill="#000" opacity=".7"/><ellipse cx="318" cy="277" rx="6" ry="4.500" fill="#000" opacity=".7"/>' +
      yol("M300 295v17M300 312q-16 17-40 4M300 312q16 17 40 4", "#6e3a14", 3.4) +
      (function () {
        var n = "";
        [[262, 300], [250, 290], [270, 290], [256, 310]].forEach(function (p) { n += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2" fill="#a8753f"/><circle cx="' + (600 - p[0]) + '" cy="' + p[1] + '" r="2" fill="#a8753f"/>'; });
        return n;
      })();

    var kulakSol = [[232, 108], [196, 114], [150, 160], [118, 240], [112, 306], [140, 344], [176, 332], [194, 272], [204, 200], [238, 140]];
    function kulak(n, ox, cls, mx) {
      return g("kulak " + cls, ox, 130,
        c.parca(n, { dolgu: c.hacim(mx + 20, 170, 200, ["#cf8a3e", "#a5622a", "#683510"]), sacak: 10, adim: 13, tel: [["#eab16a", 0.5], ["#5c2b08", 0.45], ["#ffd597", 0.25]], sayi: 260, boy: 17, mx: ox, my: 80,
          ust: c.leke(mx, 300, 40, 60, "#4c2204", 0.35) }));
    }

    return { sinif: "kopek", zemin: minder(c), ic:
      kuyruk + g("govde", 300, 565, govde + arka(arkaSol, 186) + arka(ayna(arkaSol), 414)) + onBacak(258, "sol") + onBacak(342, "sag") + tasma +
      g("kafa-yeri", 300, 340, g("bak", 300, 330, kafa + yuz + kulak(kulakSol, 220, "sol", 150) + kulak(ayna(kulakSol), 380, "sag", 450))), tanim: c };
  }

  /* ---------- Muhabbet kuşu ---------- */
  function kus() {
    var c = cizici("kus");
    var YESIL = [["#c9f58a", 0.55], ["#1c7a45", 0.4], ["#f1ffb8", 0.3]];
    var SARI = [["#fffbd0", 0.7], ["#d9a20c", 0.35]];

    /* pullu kanat: aşağı doğru büyüyen, koyu ortalı sarı kenarlı tüyler */
    function pullar(yon) {
      var n = "", x0 = yon < 0 ? 190 : 410;
      for (var s = 6; s >= 0; s--) {
        var y = 300 + s * 27, adet = 4;
        for (var i = 0; i < adet; i++) {
          var x = x0 - yon * 30 + yon * i * 24 + (s % 2) * 11 * yon + (r() - 0.5) * 4, w = 14 + s * 0.8, h = 22 + s * 2.4;
          var d = "M" + xy([x - w, y]) + "Q" + xy([x - w, y + h * 0.9]) + " " + xy([x + yon * 3, y + h]) + "Q" + xy([x + w, y + h * 0.9]) + " " + xy([x + w, y]) + "Z";
          n += '<path d="' + d + '" fill="' + (s > 4 ? "#1d4152" : "#26332b") + '" stroke="' + (s > 4 ? "#6fc3c9" : "#f7e96a") + '" stroke-width="3.2"/>' +
               yol("M" + xy([x, y + 4]) + "L" + xy([x + yon * 2, y + h - 7]), "#5d6f55", 1.6);
        }
      }
      return n;
    }
    var kuyruk = g("kuyruk", 300, 450,
      dolu("M272 440Q268 540 292 632Q300 644 306 630Q316 540 328 440Z", c.hacim(290, 470, 200, ["#4ab6d8", "#1b6f9e", "#0d3b62"])) +
      dolu("M262 440Q240 520 244 590Q252 600 262 588Q282 520 292 448Z", "#177a6c") + dolu("M338 440Q360 520 356 590Q348 600 338 588Q318 520 308 448Z", "#177a6c") +
      yol("M300 460Q298 550 299 628", "#9fe3f0", 2.4, ' opacity=".7"'));

    var dal = c.leke(300, 618, 210, 18, "#0d3550", 0.25) +
      dolu("M40 488Q190 470 300 482Q430 494 566 468Q578 476 568 494Q430 524 298 512Q180 502 44 520Q30 506 40 488Z", c.hacim(220, 470, 330, ["#c99461", "#96633a", "#5f3b20"])) +
      yol("M70 500Q180 488 280 497M330 503Q440 510 540 486M120 510Q170 505 230 508", "#4f2f18", 2.4, ' opacity=".55"') +
      yol("M60 492Q190 478 300 488", "#e9bd8a", 3, ' opacity=".6"') +
      yol("M482 478Q510 440 540 430", "#7d5130", 10) +
      dolu("M538 432Q552 396 588 396Q586 434 538 432Z", "#4c9a52") + yol("M540 430Q560 414 582 402", "#bfe58d", 2) +
      dolu("M526 434Q512 404 484 398Q486 432 526 434Z", "#6cb45a");

    var govde = c.parca([[300, 222], [378, 248], [418, 330], [414, 418], [368, 478], [300, 498], [232, 478], [186, 418], [182, 330], [222, 248]],
      { dolgu: c.hacim(262, 320, 210, ["#b8ee63", "#4fbc4f", "#17714a"]), sacak: 4, adim: 14, tel: YESIL, sayi: 520, boy: 12, mx: 300, my: 210,
        ust: c.tutam(300, 260, 92, 60, "#ffe445", 90, 11, 300, 200) + c.leke(300, 284, 110, 26, "#5b4a00", 0.28) + c.leke(300, 485, 110, 34, "#0b3f2a", 0.4) });

    var kanatSol = [[208, 262], [176, 318], [172, 390], [190, 450], [238, 510], [246, 440], [250, 356], [240, 292]];
    function kanat(n, yon, ox, cls) {
      return g("kanat " + cls, ox, 280, c.parca(n, { dolgu: "#2c6a46", sacak: 3, adim: 18, ust: pullar(yon) + c.leke(yon < 0 ? 215 : 385, 288, 46, 46, "#8fd65a", 0.95) }));
    }
    function ayak(x, sinif) {
      var p = "M" + x + " 468v18M" + x + " 484q-20 2 -18 30M" + x + " 484q-1 8 -2 32M" + x + " 484q20 2 18 28";
      return g("pati " + sinif, x, 470, yol(p, "#8c5f5c", 13) + yol(p, "#e7b4a6", 8) +
        yol("M" + (x - 18) + " 514l-1 9M" + (x - 2) + " 516v10M" + (x + 18) + " 512l1 9", "#4a3a3a", 3));
    }

    var kafaDis = [[300, 76], [364, 88], [402, 134], [412, 194], [396, 254], [352, 290], [300, 300], [248, 290], [204, 254], [188, 194], [198, 134], [236, 88]];
    var kafa = c.parca(kafaDis, { dolgu: c.hacim(258, 130, 210, ["#fff9a8", "#ffd92e", "#d99a0c"]), sacak: 3, adim: 10, tel: SARI, sayi: 420, boy: 9, mx: 300, my: 190,
      ust: (function () {
        var n = "";
        for (var i = 0; i < 4; i++) {
          n += yol("M" + (222 + i * 12) + " " + (114 - i * 7) + "q28 12 40 -18", "#2c2a18", 3.4, ' opacity=".55"') +
               yol("M" + (378 - i * 12) + " " + (114 - i * 7) + "q-28 12 -40 -18", "#2c2a18", 3.4, ' opacity=".55"');
        }
        return n + c.leke(218, 240, 27, 20, "#5b4bd0", 1, 35) + c.leke(382, 240, 27, 20, "#5b4bd0", 1, -35) +
          c.leke(246, 278, 10, 12, "#1d1c14", 1) + c.leke(354, 278, 10, 12, "#1d1c14", 1) + c.leke(276, 290, 8, 10, "#1d1c14", 0.95) + c.leke(324, 290, 8, 10, "#1d1c14", 0.95);
      })() });

    var goz = { iris: 17, ak: "#f7f4ea", renk: ["#5a3a24", "#2a1a10", "#0c0705"], pw: 10, ph: 10, kenar: "#e9e2c4", kapak: "#eac22a" };
    var yuz = c.goz(240, 180, 20, 21, goz) + c.goz(360, 180, 20, 21, goz) +
      g("agiz", 300, 232, dolu("M280 226Q300 266 320 226Q300 236 280 226Z", "#b9761d")) +
      dolu("M268 188Q300 166 332 188Q336 206 318 208Q300 196 282 208Q264 206 268 188Z", c.hacim(288, 180, 55, ["#b6e4ff", "#4fa6e0", "#22669f"])) +
      '<ellipse cx="284" cy="192" rx="5" ry="3.600" fill="#174569"/><ellipse cx="316" cy="192" rx="5" ry="3.600" fill="#174569"/>' +
      dolu("M278 205Q300 188 322 205Q326 230 308 250Q300 262 294 250Q276 230 278 205Z", c.hacim(290, 208, 58, ["#ffe29a", "#e9a52c", "#a4650f"])) +
      yol("M290 207Q286 224 294 240", "#fff6d5", 4, ' opacity=".7"');

    return { sinif: "kus", zemin: dal, ic:
      kuyruk + g("govde", 300, 470, govde) + ayak(262, "sol") + ayak(338, "sag") + kanat(kanatSol, -1, 215, "sol") + kanat(ayna(kanatSol), 1, 385, "sag") +
      g("kafa-yeri", 300, 290, g("bak", 300, 270, kafa + yuz)), tanim: c };
  }

  /* ---------- Tavşan: sütlü kahve ---------- */
  function tavsan() {
    var c = cizici("tavsan");
    var TEL = [["#fff3e2", 0.6], ["#8a6a52", 0.38], ["#ffffff", 0.3], ["#5f4534", 0.22]];
    var AK = [["#ffffff", 0.8], ["#c9b7a6", 0.45]];
    var kurk = c.hacim(225, 200, 420, ["#eedbc6", "#c7a78a", "#866a53"]);

    var kuyruk = g("kuyruk", 420, 520, c.parca([[418, 462], [462, 456], [492, 490], [486, 534], [448, 552], [410, 534], [398, 496]],
      { dolgu: c.hacim(435, 480, 70, ["#ffffff", "#f3e9df", "#c3ae9b"]), sacak: 13, adim: 11, tel: AK, sayi: 110, boy: 13, mx: 445, my: 505 }));
    var govde = c.parca([[300, 298], [366, 322], [412, 396], [440, 482], [420, 548], [362, 574], [300, 568], [238, 574], [180, 548], [160, 482], [188, 396], [234, 322]],
      { dolgu: kurk, sacak: 9, tel: TEL, sayi: 650, boy: 12, mx: 300, my: 280,
        ust: c.tutam(300, 430, 72, 112, "#fffaf4", 280, 15, 300, 320) + c.leke(300, 350, 130, 46, "#432d1d", 0.5) + c.leke(300, 562, 150, 40, "#432d1d", 0.28) });
    var arkaSol = [[206, 468], [244, 500], [238, 548], [206, 566], [168, 556], [150, 516], [166, 480]];
    function arka(n, mx) { return c.parca(n, { dolgu: c.hacim(mx - 20, 490, 95, ["#ead6c0", "#bfa084", "#80634c"]), sacak: 7, tel: TEL, sayi: 120, boy: 11, mx: mx, my: 450 }); }
    var ayakSol = [[150, 562], [190, 548], [240, 562], [246, 584], [214, 596], [168, 594], [142, 582]];
    function uzunAyak(n, mx) { return c.parca(n, { dolgu: c.hacim(mx, 556, 110, ["#fffaf3", "#eaddcf", "#b49c88"]), sacak: 4, adim: 9, tel: AK, sayi: 60, boy: 9, mx: 300, my: 500 }); }
    function onBacak(x, sinif) {
      return g("pati " + sinif, x, 470,
        c.parca([[x - 22, 430], [x + 22, 430], [x + 20, 510], [x + 27, 556], [x + 17, 580], [x, 584], [x - 17, 580], [x - 27, 556], [x - 20, 510]],
          { dolgu: c.hacim(x - 12, 500, 110, ["#f6e8d8", "#d0b398", "#94765e"]), sacak: 4, adim: 9, tel: TEL, sayi: 80, boy: 9, mx: x, my: 390,
            ust: c.tutam(x, 566, 36, 30, "#fffaf4", 60, 8, x, 520) + c.leke(x, 428, 40, 34, "#d9c0a8", 0.9) }) +
        yol("M" + (x - 9) + " 568q-2 7 0 13M" + (x + 9) + " 568q2 7 0 13", "#b59a85", 2.4));
    }

    var kulakSol = [[228, 190], [196, 130], [178, 62], [188, 20], [216, 12], [248, 40], [270, 110], [272, 180]];
    var icSol = [[232, 172], [208, 120], [196, 62], [204, 34], [220, 34], [240, 66], [255, 124], [256, 168]];
    var kulakSag = [[328, 180], [334, 112], [364, 52], [406, 28], [448, 40], [478, 80], [490, 138], [466, 146], [448, 100], [420, 80], [392, 110], [376, 190]];
    var icSag = [[346, 168], [352, 116], [376, 70], [408, 48], [440, 56], [462, 84], [470, 116], [446, 84], [418, 64], [390, 84], [366, 126], [362, 170]];
    function kulak(n, ic, ox, cls, mx) {
      return g("kulak " + cls, ox, 180,
        c.parca(n, { dolgu: c.hacim(mx, 70, 190, ["#e6d0b8", "#bb9a7d", "#83664f"]), sacak: 4, adim: 10, tel: TEL, sayi: 150, boy: 9, mx: ox, my: 260 }) +
        c.parca(ic, { dolgu: c.hacim(mx, 70, 150, ["#ffd2ca", "#eea49b", "#c27970"]), sacak: 3, adim: 11, ust: c.leke(ox, 165, 40, 46, "#8a4a42", 0.4) }));
    }

    var kafaDis = [[300, 144], [362, 154], [404, 200], [416, 262], [430, 300], [394, 320], [352, 346], [300, 356], [248, 346], [206, 320], [170, 300], [184, 262], [196, 200], [238, 154]];
    var kafa = c.parca(kafaDis, { dolgu: c.hacim(252, 200, 240, ["#f3e2cd", "#cdae91", "#8c6f57"]), sacak: 10, adim: 11, tel: TEL, sayi: 640, boy: 10, mx: 300, my: 295,
      ust: c.tutam(300, 228, 20, 76, "#fffaf4", 60, 9, 300, 300, 0.9) + c.leke(240, 222, 40, 24, "#fff0de", 0.85) + c.leke(360, 222, 40, 24, "#fff0de", 0.85) +
           c.tutam(300, 318, 74, 46, "#fffdf9", 180, 10, 300, 292) });

    var goz = { iris: 28, renk: ["#8a5230", "#47230f", "#1c0b04"], pw: 16, ph: 17, kenar: "#6d4c37", kapak: "#c4a488" };
    var yuz = c.goz(240, 260, 27, 29, goz) + c.goz(360, 260, 27, 29, goz) +
      c.leke(279, 318, 30, 23, "#ffffff", 1) + c.leke(321, 318, 30, 23, "#ffffff", 1) +
      g("agiz", 300, 322, dolu("M289 320h22v17q0 5-5 5h-4q-2 0-2-2q0 2-2 2h-4q-5 0-5-5z", "#fffefb", ' stroke="#b9a393" stroke-width="1.6"') + yol("M300 322v19", "#b9a393", 1.6)) +
      g("burun", 300, 296, dolu("M286 292Q300 284 314 292Q310 302 300 309Q290 302 286 292Z", c.hacim(295, 290, 24, ["#ffc0bb", "#e9868a", "#b4525e"])) + yol("M290 292q6 1 8 6M310 292q-6 1-8 6", "#9c404e", 2)) +
      yol("M300 308v9M300 317q-9 9-20 3M300 317q9 9 20 3", "#8d6049", 2.6) +
      g("biyik", 300, 315, yol("M262 310Q205 296 140 304M262 320Q210 324 152 346M338 310Q395 296 460 304M338 320Q390 324 448 346", "#fffdf8", 1.6) +
        yol("M262 315Q212 308 160 326M338 315Q388 308 440 326", "#8d6d57", 1, ' opacity=".6"'));

    return { sinif: "tavsan", zemin: minder(c), ic:
      kuyruk + g("govde", 300, 565, govde + arka(arkaSol, 190) + arka(ayna(arkaSol), 410) + uzunAyak(ayakSol, 180) + uzunAyak(ayna(ayakSol), 400)) +
      onBacak(270, "sol") + onBacak(330, "sag") +
      g("kafa-yeri", 300, 350, g("bak", 300, 340, kulak(kulakSol, icSol, 250, "sol", 200) + kulak(kulakSag, icSag, 352, "sag", 390) + kafa + yuz)), tanim: c };
  }

  var CIZ = { kedi: kedi, kopek: kopek, kus: kus, tavsan: tavsan };
  var TOHUM = { kedi: 11, kopek: 23, kus: 37, tavsan: 53 };
  var saklanan = {};

  /* Parçaları tek SVG içeriği olarak verir */
  window.Hayvan = {
    ciz: function (tur) {
      if (!saklanan[tur]) {
        tohum = TOHUM[tur];
        var h = CIZ[tur]();
        var govde = h.zemin + '<g class="hayvan">' + h.ic + "</g>";
        saklanan[tur] = h.tanim.tanim() + govde;
      }
      return saklanan[tur];
    }
  };
})();
