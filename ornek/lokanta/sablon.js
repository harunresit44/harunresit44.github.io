/* Masayı kurun: üstten görünen masa, menü, yer ayırtma mesajı. Ölçüler pikseldir;
   masa kutunun gerçek genişliğine göre yeniden çizilir, tabaklar hücrelere dizildiği için üst üste binmez. */
(function () {
  "use strict";
  var A = window.AYAR, esc = Sablon.esc;
  var $ = function (id) { return document.getElementById(id); };
  var GUNLER = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
  var AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  var EN_COK_CESIT = 12, EN_COK_ADET = 20;

  /* ============================ TABAK ÇİZİMLERİ ============================
     Hepsi 100×100. Işık sol üstten: parlak yüz sol üstte, gölge sağ altta. */
  function tohum(s) {
    return function () {
      s = (s + 0x6d2b79f5) | 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function n(v) { return Math.round(v * 10) / 10; }
  function daire(x, y, r, f, ek) { return '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(r) + '" fill="' + f + '"' + (ek || "") + "/>"; }
  function elips(x, y, rx, ry, f, don, ek) {
    return '<ellipse cx="' + n(x) + '" cy="' + n(y) + '" rx="' + n(rx) + '" ry="' + n(ry) + '" fill="' + f + '"' +
      (don ? ' transform="rotate(' + n(don) + " " + n(x) + " " + n(y) + ')"' : "") + (ek || "") + "/>";
  }
  function yol(d, f, ek) { return '<path d="' + d + '" fill="' + f + '"' + (ek || "") + "/>"; }
  function cizgi(d, renk, kalin, ek) { return '<path d="' + d + '" fill="none" stroke="' + renk + '" stroke-width="' + kalin + '" stroke-linecap="round"' + (ek || "") + "/>"; }
  function golge(x, y, rx, ry) { return elips(x + 3, y + 5, rx + 3, ry + 3, "url(#g-golge)"); }
  /* Sırlı seramik tabak: kenar, iç çukur ve ağızdaki parlama */
  function tabak(x, y, r, dis, ic) {
    return golge(x, y, r, r) + daire(x, y, r, dis || "url(#g-seramik)") + daire(x, y, r * 0.78, ic || "url(#g-cukur)") +
      cizgi("M" + n(x - r * 0.9) + " " + n(y - r * 0.22) + "A" + n(r * 0.93) + " " + n(r * 0.93) + " 0 0 1 " + n(x - r * 0.2) + " " + n(y - r * 0.91), "#fff", 2.2, ' opacity=".85"');
  }
  function kayik(x, y, rx, ry) {
    return golge(x, y, rx, ry) + elips(x, y, rx, ry, "url(#g-seramik)") + elips(x, y, rx * 0.84, ry * 0.8, "url(#g-cukur)") +
      cizgi("M" + n(x - rx * 0.88) + " " + n(y - ry * 0.3) + "Q" + n(x - rx * 0.6) + " " + n(y - ry * 0.9) + " " + n(x - rx * 0.1) + " " + n(y - ry * 0.92), "#fff", 2, ' opacity=".8"');
  }
  function serp(r, adet, x, y, yay, rmin, rmax, renkler) {
    var s = "";
    for (var i = 0; i < adet; i++) {
      var a = r() * 6.283, u = Math.sqrt(r()) * yay;
      s += elips(x + Math.cos(a) * u, y + Math.sin(a) * u, rmin + r() * (rmax - rmin), rmin * 0.7 + r() * (rmax - rmin) * 0.6, renkler[(r() * renkler.length) | 0], r() * 180);
    }
    return s;
  }
  function domates(x, y, r) {
    return daire(x + 1, y + 1.5, r, "#000", ' opacity=".18"') + daire(x, y, r, "url(#g-domates)") + daire(x, y, r * 0.6, "#e86a48") +
      cizgi("M" + n(x - r * 0.5) + " " + n(y) + "h" + n(r) + "M" + n(x) + " " + n(y - r * 0.5) + "v" + n(r), "#f7b08c", 1) +
      daire(x - r * 0.25, y - r * 0.22, 0.9, "#ffe3b0") + daire(x + r * 0.22, y + r * 0.2, 0.9, "#ffe3b0") + daire(x - r * 0.4, y - r * 0.45, r * 0.16, "#fff", ' opacity=".55"');
  }
  function salatalik(x, y, r) {
    var s = daire(x + 1, y + 1.5, r, "#000", ' opacity=".18"') + daire(x, y, r, "#3f7a2c") + daire(x, y, r * 0.84, "#cfe6a4") + daire(x, y, r * 0.45, "#e6f2c4");
    for (var i = 0; i < 6; i++) s += elips(x + Math.cos(i) * r * 0.32, y + Math.sin(i) * r * 0.32, 1, 0.6, "#9dbd6a", i * 57);
    return s;
  }
  function limon(x, y, r, don) {
    var s = '<g transform="rotate(' + don + " " + x + " " + y + ')">' + yol("M" + (x - r) + " " + y + "a" + r + " " + r + " 0 0 0 " + 2 * r + " 0z", "#e8b91e") +
      yol("M" + n(x - r * 0.84) + " " + y + "a" + n(r * 0.84) + " " + n(r * 0.84) + " 0 0 0 " + n(r * 1.68) + " 0z", "#fbe782");
    for (var i = 1; i < 4; i++) s += cizgi("M" + x + " " + y + "l" + n(Math.cos((i * Math.PI) / 4) * r * 0.8) + " " + n(Math.sin((i * Math.PI) / 4) * r * 0.8), "#fff6c8", 1.1);
    return s + "</g>";
  }
  function yaprak(x, y, boy, don, renk) {
    return '<g transform="translate(' + n(x) + " " + n(y) + ") rotate(" + n(don) + ')">' +
      yol("M0 0C" + n(boy * 0.3) + " " + n(-boy * 0.42) + " " + n(boy * 0.75) + " " + n(-boy * 0.3) + " " + n(boy) + " 0C" + n(boy * 0.75) + " " + n(boy * 0.3) + " " + n(boy * 0.3) + " " + n(boy * 0.42) + " 0 0Z", renk) +
      cizgi("M1 0H" + n(boy * 0.82), "#cfe3a0", 0.6, ' opacity=".7"') + "</g>";
  }
  function maydanoz(r, x, y, yay, adet) {
    var s = "";
    for (var i = 0; i < adet; i++) s += serp(r, 4, x + (r() - 0.5) * yay * 2, y + (r() - 0.5) * yay * 2, 2.6, 1, 2, ["#2f6b24", "#4d8c31", "#6aa53f"]);
    return s;
  }

  var CIZIM = {
    tabak: function (r) {                        // genel ev yemeği: pilav, sulu yemek, biber
      var s = tabak(50, 50, 47), i;
      s += elips(37, 45, 20, 19, "#c9bd98", 0, ' opacity=".45"') + elips(36, 43, 20, 19, "url(#g-krem)");
      for (i = 0; i < 80; i++) { var a = r() * 6.283, u = Math.sqrt(r()) * 17; s += elips(36 + Math.cos(a) * u, 43 + Math.sin(a) * u, 2.1, 0.9, r() > 0.5 ? "#fffdf4" : "#ddd2af", r() * 180); }
      s += yol("M50 34c14-10 32 3 30 19s-17 25-31 19-12-28 1-38Z", "url(#g-salca)");
      [[62, 44, 20], [70, 58, -15], [56, 61, 50], [64, 70, 5]].forEach(function (k) {
        s += '<g transform="rotate(' + k[2] + " " + k[0] + " " + k[1] + ')"><rect x="' + (k[0] - 6) + '" y="' + (k[1] - 5) + '" width="12" height="10" rx="4" fill="url(#g-kofte)"/>' + cizgi("M" + (k[0] - 3) + " " + (k[1] - 3) + "h5", "#e8a368", 1.4) + "</g>";
      });
      return s + serp(r, 14, 63, 55, 15, 1, 2.4, ["#e59a2c", "#f2b445", "#5f8d2c"]) + cizgi("M27 68q13 13 30 9", "#47701c", 6) + cizgi("M28 67q12 10 27 8", "#94b84a", 1.4) + maydanoz(r, 36, 41, 8, 3);
    },
    corba: function (r) {
      return tabak(50, 50, 46) + golge(48, 48, 31, 31) + daire(48, 48, 34, "url(#g-seramik)") + daire(48, 48, 28.5, "#8b5a1c") +
        daire(48, 48.8, 27.4, "url(#g-corba)") +
        cizgi("M35 45c4-10 22-11 25 0s-13 16-17 6c-2-6 8-9 10-3", "#c23f1d", 2.6, ' opacity=".85"') +
        serp(r, 16, 50, 50, 15, 0.6, 1.4, ["#3f7a2c", "#5c8f35", "#a8301a"]) + elips(36, 36, 8, 3.4, "#fff", -40, ' opacity=".4"') +
        '<g transform="rotate(32 84 62)">' + elips(85, 54, 5, 7, "url(#g-metal)") + yol("M83.6 59h3l1 30a2.5 2.5 0 0 1-5 0Z", "url(#g-metal)") + "</g>";
    },
    guvec: function (r) {
      var s = golge(50, 50, 42, 42) + '<rect x="2" y="41" width="14" height="18" rx="7" fill="#8e431f"/><rect x="84" y="41" width="14" height="18" rx="7" fill="#7a3718"/>' +
        daire(50, 50, 42, "url(#g-comlek)") + daire(50, 50, 35, "#5c2511") + daire(50, 51, 33.5, "url(#g-salca)");
      for (var i = 0; i < 34; i++) {
        var a = r() * 6.283, u = Math.sqrt(r()) * 27, x = 50 + Math.cos(a) * u, y = 51 + Math.sin(a) * u, d = r() * 180;
        s += elips(x + 0.6, y + 1, 5, 3.5, "#6d1f0c", d, ' opacity=".55"') + elips(x, y, 4.8, 3.2, r() > 0.5 ? "#ecc88b" : "#e2b271", d) + elips(x - 1.3, y - 1, 1.6, 0.8, "#fff2d4", d);
      }
      return s + cizgi("M34 42q14-11 30 2", "#4f7d22", 5.5) + cizgi("M35 40q13-9 28 1", "#9bc25a", 1.4) + maydanoz(r, 54, 62, 8, 3) +
        cizgi("M14 36A39 39 0 0 1 36 14", "#f0b285", 2.4, ' opacity=".75"');
    },
    sahan: function (r) {
      var s = golge(50, 50, 40, 40) + cizgi("M14 36C0 34 0 66 14 64M86 36c14-2 14 30 0 28", "#a8602a", 4.6) +
        daire(50, 50, 41, "url(#g-bakir)") + daire(50, 50, 35, "#6f3a16") + daire(50, 50.8, 33.6, "url(#g-salca)") +
        serp(r, 30, 50, 50, 29, 2, 4.6, ["#d8412a", "#c63a21", "#e66a3a", "#5f8d2c"]);
      [[38, 40, 14], [62, 56, 13]].forEach(function (y) {
        s += yol("M" + (y[0] - y[2]) + " " + y[1] + "c1-11 12-15 18-9s13 8 6 17-17 8-20 3-5-6-4-11Z", "#fff6e4") +
          daire(y[0] + 1, y[1] + 2, 6.6, "#d9820e") + daire(y[0] + 0.3, y[1] + 1.2, 6, "url(#g-sari)") + elips(y[0] - 2, y[1] - 1, 2.2, 1.3, "#fff6c2", -35);
      });
      return s + serp(r, 18, 50, 50, 26, 0.5, 1.1, ["#3a2a1c", "#8f1f10"]) + cizgi("M17 38A35 35 0 0 1 40 17", "#ffd9ad", 2, ' opacity=".8"');
    },
    izgara: function (r) {
      var s = kayik(50, 50, 49, 41) + elips(48, 51, 34, 27, "#eac98c", -8) + elips(48, 51, 32, 25, "#f3d9a2", -8) + serp(r, 14, 48, 50, 27, 1.5, 3.5, ["#d9a85c"]);
      // Adana kebabı: sıkılmış kıyma, ızgara izleri
      s += '<g transform="rotate(-24 46 40)">' + '<rect x="17" y="37" width="58" height="11.5" rx="5.7" fill="#3d1a0a" opacity=".35"/>' +
        '<rect x="16" y="34.5" width="58" height="11.5" rx="5.7" fill="url(#g-kofte)"/>';
      for (var i = 0; i < 7; i++) s += cizgi("M" + (22 + i * 7.4) + " 35.5l-2.6 9.6", "#3a1606", 2.4, ' opacity=".8"') + cizgi("M" + (25 + i * 7.4) + " 36.5l-1 3.5", "#e59a5c", 1, ' opacity=".8"');
      s += "</g>";
      // Tavuk şiş
      s += cizgi("M19 76L70 58", "#b98d55", 1.8);
      [[28, 72.6], [39, 68.8], [50, 65], [61, 61.2]].forEach(function (k, j) {
        s += '<g transform="rotate(' + (-19 + (j % 2) * 14) + " " + k[0] + " " + k[1] + ')"><rect x="' + (k[0] - 5.5) + '" y="' + (k[1] - 4) + '" width="12" height="11" rx="3.5" fill="#6b3608" opacity=".35"/>' +
          '<rect x="' + (k[0] - 6) + '" y="' + (k[1] - 6) + '" width="12" height="11" rx="3.5" fill="url(#g-tavuk)"/>' + cizgi("M" + (k[0] - 3) + " " + (k[1] - 4) + "l5 7", "#7c3d0a", 1.8, ' opacity=".75"') + "</g>";
      });
      // Pirzola
      s += cizgi("M72 46l11-12", "#f4ead2", 5) + yol("M57 44c6-9 20-7 21 2s-5 15-13 14-13-8-8-16Z", "#4a1d0b") + yol("M59 45c5-7 16-6 17 2s-4 11-10 11-11-7-7-13Z", "url(#g-kofte)") +
        cizgi("M61 47l10 9M66 43l9 8", "#2e1004", 1.8, ' opacity=".8"');
      // Közlenmiş domates ve biber, sumaklı soğan
      s += domates(73, 68, 8.5) + serp(r, 4, 73, 68, 5, 1, 2.4, ["#4a1d0b"]) +
        cizgi("M20 54Q16 33 40 23", "#47701c", 7) + cizgi("M20 52Q18 35 38 25", "#94b84a", 1.6) + serp(r, 6, 24, 40, 10, 1, 2.2, ["#33440f"]);
      s += cizgi("M24 58a7 7 0 1 0 12-6", "#f7eef2", 2.6) + cizgi("M24 58a7 7 0 1 0 12-6", "#b86a92", 0.8) + serp(r, 26, 33, 58, 9, 0.4, 0.9, ["#8d1d2c"]);
      return s;
    },
    balik: function (r) {
      var s = kayik(50, 50, 49, 39) + yaprak(14, 66, 22, -18, "#4c7f2a") + yaprak(18, 68, 24, 12, "#679b36") + yaprak(16, 63, 18, -50, "#5a8c30") + yaprak(70, 30, 20, -10, "#4c7f2a") + yaprak(70, 33, 17, 28, "#679b36");
      s += '<g transform="rotate(-16 50 50)">' + yol("M20 52C32 32 62 34 76 48l14-11c-4 9-4 17 1 26L76 54C64 68 34 70 20 52Z", "#6b3f10", ' opacity=".35" transform="translate(2 3)"') +
        yol("M18 50C30 30 62 32 76 46l14-11c-4 9-4 17 1 26L76 52C64 66 32 68 18 50Z", "url(#g-balik)") +
        cizgi("M37 38q5 12-1 25M47 36q5 13-1 30M57 38q4 11-1 25M66 41q3 8-1 17", "#4a2506", 2.6, ' opacity=".65"') +
        cizgi("M31 40q6 10 0 22", "#7a4a18", 1.2) + daire(25, 47, 3, "#f7efd8") + daire(25.3, 47.3, 1.7, "#1d1408") +
        cizgi("M19 52q5 2 9 0", "#7a4a18", 1) + cizgi("M30 41Q50 33 68 43", "#ffe9b0", 2, ' opacity=".6"') + "</g>";
      return s + limon(62, 70, 12, -14) + serp(r, 12, 50, 50, 26, 0.5, 1.2, ["#3f7a2c"]);
    },
    pide: function (r) {
      var s = '<g transform="rotate(-32 50 50)">' + elips(53, 56, 49, 20, "url(#g-golge)") +
        yol("M1 50C18 23 82 23 99 50C82 77 18 77 1 50Z", "url(#g-hamur)") +
        yol("M13 50C28 35 72 35 87 50C72 65 28 65 13 50Z", "#7a2f14") + serp(r, 46, 50, 50, 11, 1.8, 3.6, ["#8d3a18", "#a94a20", "#6a2710"]) +
        serp(r, 20, 34, 50, 9, 1.6, 3, ["#8d3a18", "#a94a20"]) + serp(r, 20, 67, 50, 9, 1.6, 3, ["#8d3a18", "#6a2710"]) +
        serp(r, 14, 50, 50, 24, 1, 2, ["#d9452a", "#56852c", "#f2c15a"]) +
        cizgi("M34 36l-5 28M50 33v34M66 36l5 28", "#f0cb84", 1.3, ' opacity=".9"') +
        cizgi("M8 46C24 31 56 28 78 34", "#ffe7ac", 2.6, ' opacity=".8"') + serp(r, 8, 20, 58, 8, 1, 2.4, ["#8a4a14"]) + serp(r, 8, 80, 42, 8, 1, 2.4, ["#8a4a14"]) + "</g>";
      return s;
    },
    lahmacun: function (r) {
      function biri(x, y, rr) {
        return golge(x, y, rr, rr) + daire(x, y, rr, "url(#g-hamur)") + serp(r, 10, x, y, rr - 3, 1, 2.6, ["#8a4a14"]) + daire(x, y, rr * 0.82, "url(#g-kiyma)") +
          serp(r, 40, x, y, rr * 0.74, 0.9, 2.4, ["#7d2410", "#c65a30", "#9c3418", "#e08a4a", "#4f7a26"]);
      }
      return biri(58, 40, 34) + biri(43, 57, 37) + maydanoz(r, 42, 56, 11, 7) + limon(79, 74, 13, -42);
    },
    meze: function (r) {
      function kase(x, y, ic) { return golge(x, y, 19, 19) + daire(x, y, 20, "url(#g-seramik)") + daire(x, y, 16, ic); }
      var s = tabak(50, 50, 49, "url(#g-koyu)", "url(#g-koyu-ic)");
      s += kase(32, 34, "url(#g-ezme)") + serp(r, 30, 32, 34, 13, 0.8, 2.2, ["#8e1a0e", "#d94a2a", "#4a7a24", "#e9713e"]) + yaprak(30, 30, 9, -30, "#4c7f2a");
      s += kase(69, 37, "url(#g-krem)") + cizgi("M61 38q4-10 13-6t1 11-11 2", "#c9c4ae", 2) + serp(r, 18, 69, 37, 11, 0.5, 1.3, ["#3f6b28"]) + daire(68, 36, 3, "#c7a52c", ' opacity=".8"');
      s += kase(49, 69, "url(#g-humus)") + cizgi("M40 70q3-11 14-8t2 12-12 1", "#a97d35", 2.4) + elips(50, 69, 6, 4.4, "#c9a21a", 20, ' opacity=".9"') +
        daire(45, 63, 2.3, "#e6c678") + daire(55, 76, 2.3, "#e6c678") + serp(r, 16, 50, 69, 12, 0.5, 1, ["#b32d15"]);
      return s;
    },
    salata: function (r) {
      var s = tabak(50, 50, 47, "url(#g-seramik)", "url(#g-cukur)"), i;
      for (i = 0; i < 11; i++) s += yaprak(24 + r() * 46, 26 + r() * 46, 17 + r() * 8, r() * 360, ["#5d8f2e", "#83ad3f", "#47731f"][i % 3]);
      s += domates(35, 36, 9) + salatalik(62, 33, 9) + domates(67, 57, 9.5) + salatalik(39, 63, 9) + domates(52, 49, 8) + salatalik(56, 72, 7.5) + salatalik(27, 50, 7);
      s += cizgi("M40 47q9-9 19-1M45 59q11 5 17-5M30 58q-2-10 8-14", "#f4ecf4", 2.4) + cizgi("M40 47q9-9 19-1M45 59q11 5 17-5", "#a9719a", 0.8);
      [[50, 33], [62, 45], [44, 74]].forEach(function (z) { s += elips(z[0] + 0.8, z[1] + 1, 5, 4, "#000", 30, ' opacity=".2"') + elips(z[0], z[1], 4.8, 3.8, "#26210f", 30) + elips(z[0] - 1.4, z[1] - 1.2, 1.4, 0.8, "#c8c2a0", 30); });
      return s + maydanoz(r, 50, 52, 18, 8);
    },
    ekmek: function (r) {
      var s = golge(50, 50, 45, 45) + daire(50, 50, 46, "url(#g-hasir)"), i;
      for (i = 0; i < 40; i++) {
        var a = (i / 40) * 6.283;
        s += elips(50 + Math.cos(a) * 41, 50 + Math.sin(a) * 41, 6, 3, i % 2 ? "#a56f31" : "#c99650", (a * 180) / Math.PI + 55);
      }
      s += daire(50, 50, 35, "#6e4519") + daire(50, 51, 33, "#e9e2d0") + cizgi("M25 40l50 34M26 62l48-30", "#c9bfa6", 1);
      [[38, 42, -38], [56, 40, 8], [63, 58, 44], [42, 62, 82]].forEach(function (d) {
        s += '<g transform="rotate(' + d[2] + " " + d[0] + " " + d[1] + ')">' + elips(d[0] + 2, d[1] + 3, 19, 11, "#3d2408", 0, ' opacity=".3"') +
          elips(d[0], d[1], 19, 11.5, "url(#g-kabuk)") + elips(d[0], d[1] + 1, 15.5, 8.6, "#f6e3b4") + serp(r, 9, d[0], d[1] + 1, 9, 0.8, 1.8, ["#dfc184"]) + "</g>";
      });
      return s;
    },
    kahvalti: function (r) {
      function kase(x, y, q) { return golge(x, y, q - 1, q - 1) + daire(x, y, q, "url(#g-seramik)") + daire(x, y, q - 2.6, "url(#g-cukur)"); }
      var s = golge(50, 50, 47, 47) + daire(50, 50, 49, "url(#g-bakir)") + daire(50, 50, 45, "#b26a33") + daire(50, 50, 43.5, "url(#g-bakir-ic)"), i;
      s += kase(34, 27, 16);
      for (i = 0; i < 12; i++) { var x = 26 + r() * 15, y = 20 + r() * 13; s += elips(x, y, 3.8, 3, "#211a12", r() * 180) + daire(x - 1.2, y - 1, 0.8, "#b9b29a"); }
      s += kase(66, 27, 15);
      s += '<g transform="rotate(14 66 27)">' + '<rect x="56" y="19" width="12" height="11" rx="1.5" fill="#fbf7e8"/><rect x="66" y="24" width="11" height="10" rx="1.5" fill="#f1ebd5"/><rect x="58" y="29" width="9" height="8" rx="1.5" fill="#fffdf2"/></g>';
      s += domates(20, 52, 9) + domates(27, 63, 9) + salatalik(19, 68, 6.5) + salatalik(37, 74, 7.5) + salatalik(47, 80, 7.5);
      // Haşlanmış yumurta
      [[46, 52, -30], [58, 47, 20]].forEach(function (e) {
        s += elips(e[0] + 1.5, e[1] + 2, 9, 11.5, "#3d2408", e[2], ' opacity=".28"') + elips(e[0], e[1], 8.8, 11.2, "#fffaf0", e[2]) + daire(e[0], e[1] + 1, 5, "url(#g-sari)");
      });
      s += kase(77, 53, 13) + daire(77, 53, 9.6, "url(#g-ezme)") + elips(73.5, 49.5, 3, 1.6, "#fff", -35, ' opacity=".55"');
      s += kase(65, 75, 13) + daire(65, 75, 9.6, "url(#g-sari)") + elips(61.5, 71.5, 3, 1.6, "#fff", -35, ' opacity=".65"');
      return s + yaprak(34, 46, 14, -25, "#4c7f2a") + yaprak(35, 47, 12, 25, "#679b36");
    },
    tatli: function (r) {
      var s = tabak(50, 50, 46);
      [[36, 37], [62, 46], [42, 66]].forEach(function (k) {
        var x = k[0], y = k[1];
        s += yol("M" + (x - 17) + " " + (y + 3) + "l17-14 18 13-17 15Z", "#5c3207", ' opacity=".28"') +
          yol("M" + (x - 17) + " " + y + "l17 12v5l-17-12Z", "#b06a12") + yol("M" + x + " " + (y + 12) + "l17-13v5l-17 13Z", "#8d4f0a") +
          yol("M" + (x - 17) + " " + y + "l17-13 17 12-17 13Z", "url(#g-baklava)") + cizgi("M" + (x - 16) + " " + (y + 2.6) + "l16 11.5 16-12.4", "#f3c35a", 0.9) +
          cizgi("M" + (x - 8) + " " + (y - 3) + "l14 9M" + (x - 2) + " " + (y - 8) + "l13 9", "#a35f0d", 0.8, ' opacity=".7"') +
          serp(r, 22, x, y - 1, 6.5, 0.8, 2, ["#6f8f22", "#8fae34", "#566f14", "#b3c95a"]) + cizgi("M" + (x - 13) + " " + (y - 1) + "l10-7.5", "#fff0b8", 1.4, ' opacity=".8"');
      });
      return s + serp(r, 14, 66, 70, 14, 0.5, 1.2, ["#8fae34"]);
    },
    sutlac: function (r) {
      var s = tabak(50, 50, 45) + golge(50, 49, 29, 29) + daire(50, 49, 32, "url(#g-comlek)") + daire(50, 49, 27, "#7c3a17") + daire(50, 49.6, 26, "url(#g-sutlac)"), i;
      for (i = 0; i < 9; i++) {
        var a = r() * 6.283, u = Math.sqrt(r()) * 15, x = 50 + Math.cos(a) * u, y = 49 + Math.sin(a) * u, q = 3 + r() * 6, d = r() * 180;
        s += elips(x, y, q, q * 0.65, "#c7781f", d, ' opacity=".5"') + elips(x, y, q * 0.6, q * 0.36, "#7a3608", d, ' opacity=".7"');
      }
      return s + elips(38, 37, 8, 3.2, "#fff", -40, ' opacity=".45"') + cizgi("M21 40A30 30 0 0 1 39 21", "#f0b285", 2, ' opacity=".75"');
    },
    cay: function (r) {
      return tabak(50, 50, 40) + cizgi("M50 14.5a35.5 35.5 0 1 1-.1 0", "#b3261e", 2.6) + golge(47, 47, 18, 18) +
        daire(47, 47, 22, "#eef4f3", ' opacity=".9"') + daire(47, 47, 21, "none", ' stroke="#9db4b4" stroke-width="1.4"') +
        daire(47, 47, 17.5, "url(#g-cay)") + daire(47, 47, 17.5, "none", ' stroke="#ffcf8a" stroke-width="1" opacity=".7"') +
        elips(40, 39, 6, 2.6, "#fff", -40, ' opacity=".75"') + cizgi("M59 57a15 15 0 0 1-9 7", "#fff", 1.6, ' opacity=".55"') +
        '<g transform="rotate(-48 72 72)">' + elips(72, 63, 3.6, 5.4, "url(#g-metal)") + '<rect x="70.8" y="67" width="2.4" height="21" rx="1.2" fill="url(#g-metal)"/></g>' +
        '<g transform="rotate(16 19 62)"><rect x="14" y="56" width="11" height="10" rx="1.5" fill="#000" opacity=".15" transform="translate(1.5 2)"/><rect x="14" y="56" width="11" height="10" rx="1.5" fill="#fffefa"/><path d="M15 57h9" stroke="#e3dfd0" stroke-width="1"/></g>';
    },
    kahve: function (r) {
      var s = tabak(50, 50, 42) + golge(44, 46, 19, 19) + cizgi("M62 46c17-6 17 19-1 13", "url(#g-seramik)", 6) +
        daire(44, 46, 22, "url(#g-seramik)") + daire(44, 46, 22, "none", ' stroke="#c7a04a" stroke-width="1.2"') + daire(44, 46, 18, "#4a2a14") + daire(44, 46.6, 17, "url(#g-kahve)") +
        serp(r, 30, 44, 46, 14, 0.4, 1.4, ["#b98756", "#8a5a32", "#d6ab78"]) + elips(38, 39, 5, 2, "#fff", -40, ' opacity=".35"');
      s += '<g transform="rotate(-12 72 74)"><rect x="63" y="67" width="17" height="16" rx="4" fill="#000" opacity=".18" transform="translate(2 2.5)"/><rect x="63" y="66" width="17" height="16" rx="4" fill="#e8859a"/>' +
        '<rect x="65" y="68" width="13" height="8" rx="3" fill="#f6b4c0"/>' + serp(r, 34, 71.5, 74, 7.5, 0.4, 1, ["#fff"]) + "</g>";
      return s;
    },
    ayran: function (r) {
      var s = golge(48, 48, 32, 32) + cizgi("M74 36c22-4 22 32 0 28", "url(#g-bakir)", 7) + daire(48, 48, 33, "url(#g-bakir)") +
        daire(48, 48, 28, "#8a4c22") + daire(48, 49, 26.6, "url(#g-krem)"), i;
      for (i = 0; i < 46; i++) {
        var a = r() * 6.283, u = Math.sqrt(r()) * 22, q = 0.8 + r() * 2.4;
        s += daire(48 + Math.cos(a) * u, 49 + Math.sin(a) * u, q, "#fff", ' stroke="#cfcab6" stroke-width=".6"');
      }
      for (i = 0; i < 12; i++) s += daire(48 + Math.cos(i * 0.524) * 30.5, 48 + Math.sin(i * 0.524) * 30.5, 1.1, "#7d431c", ' opacity=".6"');
      return s + cizgi("M19 39A31 31 0 0 1 39 19", "#ffd9ad", 2.6, ' opacity=".85"');
    },
    bardak: function (r) {
      var buz = function (x, y, d) {
        return '<g transform="rotate(' + d + " " + x + " " + y + ')"><rect x="' + (x - 7.5) + '" y="' + (y - 7.5) + '" width="15" height="15" rx="3.4" fill="#fff" opacity=".34"/><rect x="' + (x - 7.5) + '" y="' + (y - 7.5) +
          '" width="15" height="15" rx="3.4" fill="none" stroke="#fff" stroke-width="1.1" opacity=".75"/><path d="M' + (x - 4.5) + " " + (y - 4) + 'h6" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".85"/></g>';
      };
      return daire(50, 50, 38, "#d9b98a") + daire(50, 50, 38, "none", ' stroke="#a97f49" stroke-width="1.6"') + daire(50, 50, 33, "none", ' stroke="#c19a63" stroke-width="1"') +
        golge(50, 50, 28, 28) + daire(50, 50, 28, "#e6f0f0", ' opacity=".95"') + daire(50, 50, 27.4, "none", ' stroke="#8fa9aa" stroke-width="1.3"') +
        daire(50, 50, 23.5, "url(#g-serin)") + buz(43, 45, 18) + buz(58, 50, -24) + buz(47, 60, 48) + serp(r, 12, 50, 50, 20, 0.5, 1.1, ["#fff"]) +
        cizgi("M27 42A25 25 0 0 1 42 27", "#fff", 2.6, ' opacity=".9"') + cizgi("M72 60a25 25 0 0 1-10 11", "#fff", 1.6, ' opacity=".5"');
    }
  };

  /* ---------- Ortak boyalar ---------- */
  function gecis(id, duraklar, dogrusal) {
    var tip = dogrusal ? "linearGradient" : "radialGradient";
    return "<" + tip + ' id="' + id + '" ' + (dogrusal ? 'x1="0" y1="0" x2="1" y2="1"' : 'cx=".36" cy=".32" r=".8"') + ">" +
      duraklar.map(function (d) { return '<stop offset="' + d[0] + '" stop-color="' + d[1] + '"' + (d[2] == null ? "" : ' stop-opacity="' + d[2] + '"') + "/>"; }).join("") + "</" + tip + ">";
  }
  var BOYALAR =
    '<radialGradient id="g-golge"><stop offset=".55" stop-color="#1a0d02" stop-opacity=".42"/><stop offset=".8" stop-color="#1a0d02" stop-opacity=".22"/><stop offset="1" stop-color="#1a0d02" stop-opacity="0"/></radialGradient>' +
    gecis("g-seramik", [[0, "#ffffff"], [0.7, "#f1efe8"], [1, "#c9c6ba"]]) +
    gecis("g-cukur", [[0, "#d8d5ca"], [0.45, "#f1efe8"], [1, "#ffffff"]], true) +
    gecis("g-serin", [[0, "#f7d9a0"], [0.6, "#dd9a45"], [1, "#a9621f"]]) +
    gecis("g-koyu", [[0, "#54626a"], [1, "#1d262c"]]) + gecis("g-koyu-ic", [[0, "#202a30"], [1, "#46535b"]], true) +
    gecis("g-metal", [[0, "#ffffff"], [0.4, "#b9bfc2"], [0.6, "#eef1f2"], [1, "#7f878c"]], true) +
    gecis("g-bakir", [[0, "#ffc996"], [0.5, "#c26d2f"], [1, "#6f3510"]], true) + gecis("g-bakir-ic", [[0, "#d98a4c"], [1, "#9a5424"]]) +
    gecis("g-comlek", [[0, "#dd8a52"], [0.6, "#a94f22"], [1, "#6b2a0e"]]) +
    gecis("g-corba", [[0, "#ffcf5c"], [0.6, "#e89a21"], [1, "#b96c10"]]) +
    gecis("g-salca", [[0, "#d9552b"], [1, "#8c2710"]]) +
    gecis("g-sari", [[0, "#ffe36b"], [0.6, "#f7ab15"], [1, "#d97c08"]]) +
    gecis("g-domates", [[0, "#ff7a55"], [0.6, "#d22f1c"], [1, "#8e160c"]]) +
    gecis("g-kofte", [[0, "#b8652f"], [0.5, "#8a3f17"], [1, "#4f1f08"]], true) +
    gecis("g-tavuk", [[0, "#ffd27d"], [0.6, "#dc8f27"], [1, "#9c540c"]]) +
    gecis("g-balik", [[0, "#f3cf83"], [0.45, "#c98a35"], [0.75, "#9b6a37"], [1, "#6d5a4a"]], true) +
    gecis("g-hamur", [[0, "#f9d488"], [0.55, "#e3a548"], [1, "#a8631b"]]) +
    gecis("g-kiyma", [[0, "#d26638"], [1, "#96361a"]]) +
    gecis("g-ezme", [[0, "#e8573a"], [0.7, "#b52a16"], [1, "#7c170a"]]) +
    gecis("g-krem", [[0, "#ffffff"], [0.7, "#f4f0df"], [1, "#d6d0b8"]]) +
    gecis("g-humus", [[0, "#f6dfa4"], [0.7, "#e2bd6a"], [1, "#b58c3d"]]) +
    gecis("g-hasir", [[0, "#e2b46a"], [1, "#7a4a17"]], true) +
    gecis("g-kabuk", [[0, "#e7ac55"], [1, "#94561a"]], true) +
    gecis("g-baklava", [[0, "#ffd56b"], [0.6, "#e59d22"], [1, "#b66c0c"]], true) +
    gecis("g-sutlac", [[0, "#fff6da"], [0.7, "#f3ddaa"], [1, "#cfa660"]]) +
    gecis("g-cay", [[0, "#e0641a"], [0.6, "#a92f08"], [1, "#6a1602"]]) +
    gecis("g-kahve", [[0, "#8a5530"], [0.6, "#55301a"], [1, "#2c160a"]]) +
    gecis("g-bardak", [[0, "#ffffff", 0.75], [0.5, "#cfe1e2", 0.35], [1, "#8fb0b4", 0.55]]) +
    gecis("g-ahsap", [[0, "#c58a4e"], [0.5, "#a96c35"], [1, "#7c4a22"]], true) +
    gecis("g-sandalye", [[0, "#8a5a32"], [1, "#4a2c14"]], true) +
    gecis("g-kumas", [[0, "#ffffff"], [0.6, "#f2f0ea"], [1, "#dbd8ce"]], true) +
    gecis("g-kraft", [[0, "#d9b681"], [0.6, "#c29a63"], [1, "#a47f4c"]], true);

  var depo = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  depo.setAttribute("aria-hidden", "true");
  depo.setAttribute("focusable", "false");
  depo.setAttribute("style", "position:absolute;width:0;height:0;overflow:hidden");
  depo.innerHTML = "<defs>" + BOYALAR + "</defs>" + Object.keys(CIZIM).map(function (k, i) {
    return '<symbol id="t-' + k + '" viewBox="0 0 100 100">' + CIZIM[k](tohum(17 + i * 31)) + "</symbol>";
  }).join("");
  document.body.appendChild(depo);
  function resim(tur) { return '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><use href="#t-' + (CIZIM[tur] ? tur : "tabak") + '"/></svg>'; }

  /* ================================ MENÜ ================================ */
  var urunler = [];
  function ekle(liste, gunun) {
    (liste || []).forEach(function (y) {
      urunler.push({ bolum: y.bolum || "Menü", ad: y.ad, aciklama: y.aciklama || "", fiyat: typeof y.fiyat === "number" && y.fiyat > 0 ? y.fiyat : null,
        cizim: y.cizim, aci: !!y.aci, etsiz: !!y.etsiz, gunun: !!gunun, adet: 0 });
    });
  }
  ekle((A.gununYemegi || []).slice(0, 1), true);
  ekle(A.yemekler);
  var secim = [];                                   // masaya geliş sırasıyla ürün numaraları

  function tl(v) { return v.toLocaleString("tr-TR") + " TL"; }

  function satir(u, i) {
    var etiket = [u.aci ? "Acılı" : "", u.etsiz ? "Etsiz" : ""].filter(Boolean).join(", ");
    return '<li class="yemek" data-i="' + i + '"><span class="yemek-resim">' + resim(u.cizim) + "</span>" +
      '<div class="yemek-yazi"><h4>' + esc(u.ad) + "</h4>" + (u.aciklama ? "<p>" + esc(u.aciklama) + "</p>" : "") +
      (etiket ? '<p class="isaret">' + etiket + "</p>" : "") + "</div>" +
      '<div class="yemek-alt">' + (u.fiyat ? '<p class="fiyat">' + tl(u.fiyat) + "</p>" : "<span></span>") +
      '<button type="button" class="koy" data-is-yap="ekle" aria-label="' + esc(u.ad) + ': masaya koy">Masaya koy</button>' +
      '<div class="sayac" role="group" aria-label="' + esc(u.ad) + ' adedi" hidden><button type="button" data-is-yap="cikar" aria-label="' + esc(u.ad) + ': bir eksilt">&#8722;</button>' +
      '<span class="sayi">0</span><button type="button" data-is-yap="ekle" aria-label="' + esc(u.ad) + ': bir tane daha">+</button></div></div></li>';
  }
  (function menuCiz() {
    var bolumler = [], gununHtml = "";
    urunler.forEach(function (u, i) {
      if (u.gunun) { gununHtml = '<div class="gunun"><h3>Günün yemeği</h3><ul>' + satir(u, i) + "</ul></div>"; return; }
      var b = bolumler.filter(function (x) { return x.ad === u.bolum; })[0];
      if (!b) bolumler.push(b = { ad: u.bolum, ic: "" });
      b.ic += satir(u, i);
    });
    $("gunun").innerHTML = gununHtml;
    $("liste").innerHTML = bolumler.map(function (b, i) { return '<section class="bolum" id="b-' + i + '" aria-labelledby="bb-' + i + '"><h3 id="bb-' + i + '"' + (bolumler.length === 1 && b.ad === "Menü" ? ' class="gizli"' : "") + ">" + esc(b.ad) + "</h3><ul>" + b.ic + "</ul></section>"; }).join("");
    $("bolum-atla").innerHTML = bolumler.length > 1 ? bolumler.map(function (b, i) { return '<a href="#b-' + i + '">' + esc(b.ad) + "</a>"; }).join("") : "";
    $("bolum-atla").hidden = bolumler.length < 2;
    var not = [A.mutfak ? A.mutfak + "." : "", A.fiyatOrnek ? "Fiyatlar örnektir." : ""].filter(Boolean).join(" ");
    $("menu-not").textContent = not;
    $("menu-not").hidden = !not;
  })();

  /* =============================== MASA =============================== */
  var enKisi = Math.max(1, Math.min(8, Math.round(A.enKisi) || 8));
  var kisi = Math.min(2, enKisi), paket = false;
  var tezgah = $("tezgah"), kutu = $("masa"), cizimSvg = $("masa-cizim"), tabaklar = $("tabaklar");
  function sinirla(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function duzen(W, k) {
    var dikey = W < 600, uc = paket ? 0 : kisi === 7 ? 1 : kisi === 8 ? 2 : 0, yan = paket ? 0 : kisi - uc;
    var a = Math.ceil(yan / 2), b = yan - a;
    var p = Math.round(dikey ? sinirla(W * 0.14, 40, 62) : sinirla(W * 0.095, 48, 76));
    var cikis = Math.round(p * 0.52), derin = Math.round(p * 1.18 + 10), kenar = 14, adim = p * 1.74;
    var derinA = a ? derin : kenar, derinB = b ? derin : kenar, ucA = uc >= 1 ? derin : kenar, ucB = uc >= 2 ? derin : kenar;
    var d, G, L, sutun, satirSay, sol, ust, sag, alt, enKalan;
    if (dikey) {
      G = paket ? W - 24 : W - 2 * cikis - 6;
      enKalan = G - derinA - derinB;
      d = Math.floor(sinirla((enKalan - 6) / 2 - 4, 56, 96));
      sutun = Math.max(1, Math.min(3, Math.floor(enKalan / (d + 6))));
      satirSay = Math.ceil(k / sutun);
      L = Math.max(a * adim + ucA + ucB, ucA + ucB + Math.max(satirSay, 1) * (d + 8) + 8, paket ? 200 : p * 3.6);
      sol = (W - G) / 2; ust = uc >= 1 ? cikis + 4 : 8; alt = uc >= 2 ? cikis + 4 : 14;
      sag = sol;
    } else {
      d = Math.round(sinirla(W * 0.135, 72, 116));
      var enUzun = W - 2 * cikis - 8;
      var istenen = Math.max(k <= 3 ? k : Math.ceil(k / 2), 2);
      L = Math.min(enUzun, Math.max(a * adim + ucA + ucB + 24, istenen * (d + 10) + ucA + ucB + 16, p * 6.6));
      sutun = Math.max(1, Math.floor((L - ucA - ucB - 8) / (d + 8)));
      satirSay = Math.ceil(k / sutun);
      G = derinA + derinB + Math.max(Math.max(satirSay, 1) * (d + 8) + 6, p * 2.5);
      sol = (W - L) / 2; ust = b ? cikis + 8 : 12; alt = a ? cikis + 8 : 14;
    }
    var tw = dikey ? G : L, th = dikey ? L : G;
    var m = { dikey: dikey, W: W, H: Math.round(ust + th + alt), x: Math.round(sol), y: Math.round(ust), w: Math.round(tw), h: Math.round(th), p: p, d: d, cikis: cikis, koltuk: [], hucre: [] };
    var i, s;
    // Oturma yerleri: [x, y, açı]. Açı 0: oturan kişi altta
    function yanlar(adet, birinci) {
      for (i = 0; i < adet; i++) {
        s = ucA + ((i + 0.5) * (L - ucA - ucB)) / adet;
        if (dikey) m.koltuk.push(birinci ? [m.x, m.y + s, 90] : [m.x + m.w, m.y + s, -90]);
        else m.koltuk.push(birinci ? [m.x + s, m.y + m.h, 0] : [m.x + s, m.y, 180]);
      }
    }
    yanlar(a, true); yanlar(b, false);
    var orta = (derinA + G - derinB) / 2;              // karşıdaki boşsa uç servisi de ortaya yakın durur
    if (uc >= 1) m.koltuk.push(dikey ? [m.x + orta, m.y, 180] : [m.x, m.y + G - orta, 90]);
    if (uc >= 2) m.koltuk.push(dikey ? [m.x + orta, m.y + m.h, 0] : [m.x + m.w, m.y + G - orta, -90]);
    // Tabak hücreleri: masanın servislerden arta kalan ortası
    var rx = m.x + (dikey ? derinA : ucA), ry = m.y + (dikey ? ucA : derinB);
    var rw = dikey ? G - derinA - derinB : L - ucA - ucB, rh = dikey ? L - ucA - ucB : G - derinA - derinB;
    var hw = d + (dikey ? 6 : 8), hh = d + 8, blokH = satirSay * hh;
    for (i = 0; i < k; i++) {
      var sr = Math.floor(i / sutun), st = i % sutun, buSatirda = Math.min(sutun, k - sr * sutun);
      m.hucre.push([Math.round(rx + rw / 2 + (st - (buSatirda - 1) / 2) * hw - d / 2), Math.round(ry + rh / 2 - blokH / 2 + sr * hh + 4)]);
    }
    m.orta = [rx + rw / 2, ry + rh / 2];
    return m;
  }

  function kare(x, y, w, h, rx, f, ek) { return '<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + n(h) + '" rx="' + rx + '" fill="' + f + '"' + (ek || "") + "/>"; }
  function sandalye(k, m) {
    var p = m.p, w = p * 1.16, c = m.cikis;
    return '<g transform="translate(' + n(k[0]) + " " + n(k[1]) + ")" + '">' +
      '<g transform="translate(5 8)"><g transform="rotate(' + k[2] + ')">' + kare(-w / 2, -p * 0.3, w, p * 0.3 + c, 10, "#000", ' opacity=".25"') + "</g></g>" +
      '<g transform="rotate(' + k[2] + ')">' + kare(-w / 2, -p * 0.4, w, p * 0.4 + c - 5, 9, "url(#g-sandalye)") +
      kare(-w / 2 + 5, -p * 0.3, w - 10, p * 0.3 + c - 14, 6, "#d8ba85", ' opacity=".9"') +
      cizgi("M" + n(-w / 2 + 7) + " " + n(c - 15) + "H" + n(w / 2 - 7), "#9b7a45", 1, ' opacity=".7"') +
      cizgi("M" + n(-w / 2 - 1) + " " + n(c - 7) + "Q0 " + n(c + 3) + " " + n(w / 2 + 1) + " " + n(c - 7), "url(#g-sandalye)", 8) +
      cizgi("M" + n(-w / 2 + 3) + " " + n(c - 7.5) + "Q0 " + n(c) + " " + n(w / 2 - 3) + " " + n(c - 7.5), "#c9975f", 1.4, ' opacity=".8"') + "</g></g>";
  }
  function catalBicak(p) {
    var L = p * 0.9, x = p * 0.68, y0 = -(p + 8) / 1, f = "url(#g-metal)", s = "";
    var cx = -x, by = y0 + p * 0.05;
    s += kare(cx - p * 0.035, by + L * 0.34, p * 0.07, L * 0.66, 2, f);
    s += yol("M" + n(cx - p * 0.095) + " " + n(by + L * 0.18) + "h" + n(p * 0.19) + "c0 " + n(L * 0.13) + " " + n(-p * 0.05) + " " + n(L * 0.18) + " " + n(-p * 0.095) + " " + n(L * 0.2) + "c" + n(-p * 0.045) + " " + n(-L * 0.02) + " " + n(-p * 0.095) + " " + n(-L * 0.07) + " " + n(-p * 0.095) + " " + n(-L * 0.2) + "Z", f);
    for (var i = 0; i < 4; i++) s += kare(cx - p * 0.095 + i * p * 0.0545, by, p * 0.028, L * 0.22, 1, f);
    s += yol("M" + n(x - p * 0.05) + " " + n(by + L * 0.56) + "V" + n(by + p * 0.09) + "Q" + n(x - p * 0.04) + " " + n(by) + " " + n(x + p * 0.02) + " " + n(by) + "C" + n(x + p * 0.09) + " " + n(by + L * 0.14) + " " + n(x + p * 0.08) + " " + n(by + L * 0.4) + " " + n(x + p * 0.04) + " " + n(by + L * 0.56) + "Z", f);
    s += kare(x - p * 0.045, by + L * 0.55, p * 0.09, L * 0.45, 3, f);
    return s;
  }
  function servis(k, m) {
    var p = m.p, r = p / 2, don = "rotate(" + k[2] + ")", ac = (k[2] * Math.PI) / 180;
    function nokta(x, y) { return [x * Math.cos(ac) - y * Math.sin(ac), x * Math.sin(ac) + y * Math.cos(ac)]; }
    var t = nokta(0, -(r + 8)), g = nokta(p * 0.63, -(p + 2));
    var s = '<g transform="translate(' + n(k[0]) + " " + n(k[1]) + ')">';
    // peçete ve takımların gölgesi ışık yönünde kayar
    s += '<g transform="' + don + '">' + kare(-p * 0.82, -(p + 7), p * 0.3, p * 0.98, 2, "#e9e4d4", ' style="fill:var(--pecete)"') + cizgi("M" + n(-p * 0.56) + " " + n(-(p + 4)) + "v" + n(p * 0.92), "#000", 0.8, ' opacity=".14"') + "</g>";
    s += '<g transform="translate(1.6 2.4)" opacity=".28"><g class="golge-takim" transform="' + don + '">' + catalBicak(p).replace(/url\(#g-metal\)/g, "#1a0d02") + "</g></g>";
    s += '<g transform="' + don + '">' + catalBicak(p) + "</g>";
    s += golge(t[0], t[1], r - 1, r - 1) + daire(t[0], t[1], r, "url(#g-seramik)") + daire(t[0], t[1], r * 0.68, "url(#g-cukur)") +
      daire(t[0], t[1], r * 0.84, "none", ' style="stroke:var(--sahne)" stroke-width="1.2" opacity=".65"');
    var gr = p * 0.18;
    s += elips(g[0] + 4, g[1] + 5, gr * 1.1, gr, "#1a0d02", 40, ' opacity=".2"') + daire(g[0], g[1], gr, "url(#g-bardak)", ' stroke="#f2fbfb" stroke-width="1.4"') +
      daire(g[0], g[1], gr * 0.62, "none", ' stroke="#6f9296" stroke-width=".8" opacity=".6"') + cizgi("M" + n(g[0] - gr * 0.62) + " " + n(g[1] - gr * 0.15) + "A" + n(gr * 0.65) + " " + n(gr * 0.65) + " 0 0 1 " + n(g[0] - gr * 0.1) + " " + n(g[1] - gr * 0.62), "#fff", 1.6);
    return s + "</g>";
  }
  function yuzey(m) {
    var x = m.x, y = m.y, w = m.w, h = m.h, s = "", i, r = tohum(5);
    var golgeler = kare(x + 12, y + 18, w, h, 16, "#000", ' opacity=".1"') + kare(x + 8, y + 12, w, h, 16, "#000", ' opacity=".14"') + kare(x + 4, y + 6, w, h, 15, "#000", ' opacity=".18"');
    if (paket) {
      s = golgeler + kare(x, y, w, h, 4, "url(#g-kraft)");
      for (i = 0; i < 260; i++) s += elips(x + r() * w, y + r() * h, 0.4 + r() * 1.8, 0.5, r() > 0.5 ? "#7d5c31" : "#ecd3a6", r() * 180, ' opacity=".45"');
      return s + cizgi("M" + (x + 8) + " " + (y + h * 0.32) + "Q" + (x + w / 2) + " " + (y + h * 0.29) + " " + (x + w - 8) + " " + (y + h * 0.34), "#8a6836", 1, ' opacity=".35"') +
        kare(x + 6, y + 6, w - 12, h - 12, 2, "none", ' stroke="#7d5c31" stroke-dasharray="6 7" opacity=".6"');
    }
    if (A.gorunum === "ortu") {
      s = golgeler + kare(x - 3, y - 3, w + 6, h + 6, 10, "url(#g-kumas)");
      [12, 18].forEach(function (ic, j) { s += kare(x + ic, y + ic, w - 2 * ic, h - 2 * ic, 2, "none", ' style="stroke:var(--sahne)" stroke-width="' + (j ? 1 : 3) + '" opacity=".5"'); });
      for (i = 0; i < (w + h) / 5; i++) s += cizgi("M" + n(x + r() * w) + " " + n(y + r() * h) + "h" + n(3 + r() * 8), "#a9a493", 0.6, ' opacity=".35"');
      // ütü izleri ve köşe dökümü
      s += cizgi("M" + (x + w / 2) + " " + y + "v" + h + "M" + x + " " + (y + h / 2) + "h" + w, "#fff", 1.6, ' opacity=".7"') +
        cizgi("M" + (x + w / 2 + 2) + " " + y + "v" + h + "M" + x + " " + (y + h / 2 + 2) + "h" + w, "#8f8a78", 0.8, ' opacity=".1"');
      [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]].forEach(function (k) {
        s += cizgi("M" + k[0] + " " + k[1] + "l" + 22 * k[2] + " " + 22 * k[3], "#8f8a78", 1.4, ' opacity=".3"');
      });
      return s;
    }
    s = golgeler + kare(x, y, w, h, 14, "#5b3413") + kare(x, y, w, h - 4, 14, "url(#g-ahsap)");
    var boyuna = !m.dikey, en = boyuna ? h - 4 : w, boy = boyuna ? w : h - 4, tahta = Math.max(3, Math.round(en / 62)), te = en / tahta;
    var doku = "";
    function nk(u, v) { return boyuna ? n(x + u) + " " + n(y + v) : n(x + v) + " " + n(y + u); }
    for (i = 0; i < tahta; i++) {
      if (i % 2) doku += boyuna ? kare(x, y + i * te, w, te, 0, "#4d2805", ' opacity=".12"') : kare(x + i * te, y, te, h - 4, 0, "#4d2805", ' opacity=".12"');
      for (var j = 0; j < 7; j++) {
        var v = i * te + 6 + r() * (te - 12), u = r() * boy * 0.5, uz = boy * (0.25 + r() * 0.45), egim = (r() - 0.5) * 9, son = Math.min(boy - 4, u + uz);
        doku += cizgi("M" + nk(u + 3, v) + "Q" + nk((u + son) / 2, v + egim) + " " + nk(son, v + (r() - 0.5) * 3), r() > 0.35 ? "#5d320c" : "#e7b574", n(0.6 + r() * 1.2), ' opacity=".42"');
      }
      if (i) doku += cizgi("M" + nk(1, i * te) + "L" + nk(boy - 1, i * te), "#3f2006", 1.4, ' opacity=".7"') + cizgi("M" + nk(1, i * te + 1.5) + "L" + nk(boy - 1, i * te + 1.5), "#f3c988", 0.8, ' opacity=".45"');
      if (r() > 0.45) { var bu = boy * (0.15 + r() * 0.7), bv = i * te + te * 0.3 + r() * te * 0.4; var bx = boyuna ? x + bu : x + bv, by = boyuna ? y + bv : y + bu;
        doku += elips(bx, by, boyuna ? 6 : 3, boyuna ? 3 : 6, "#4a2607", 0, ' opacity=".55"') + elips(bx, by, boyuna ? 11 : 6, boyuna ? 6 : 11, "none", 0, ' stroke="#5d320c" stroke-width=".8" opacity=".45"'); }
    }
    return s + '<clipPath id="masa-kirp">' + kare(x, y, w, h - 4, 14, "#000") + "</clipPath><g clip-path=\"url(#masa-kirp)\">" + doku + "</g>" +
      kare(x + 1.5, y + 1.5, w - 3, h - 7, 13, "none", ' stroke="#ffdca8" stroke-width="1.5" opacity=".45"');
  }
  /* Boş masanın ortasında tuzluk, biberlik ve küçük bir saksı */
  function ortalik(m) {
    var x = m.orta[0], y = m.orta[1], s = "", r = tohum(9), i;
    s += elips(x + 5, y + 7, 22, 21, "url(#g-golge)") + daire(x, y, 19, "url(#g-comlek)") + daire(x, y, 15, "#3a2413");
    for (i = 0; i < 26; i++) { var a = r() * 6.283; s += yaprak(x + Math.cos(a) * r() * 7, y + Math.sin(a) * r() * 7, 9 + r() * 9, (a * 180) / Math.PI + r() * 40, ["#3f6e2a", "#5d8c34", "#7dab45"][i % 3]); }
    [[-30, 14, "#fdfcf6"], [-17, 28, "#3b332a"]].forEach(function (t) {
      s += elips(x + t[0] + 4, y + t[1] + 5, 9, 8, "url(#g-golge)") + daire(x + t[0], y + t[1], 7.5, "url(#g-bardak)", ' stroke="#eef6f6" stroke-width="1"') + daire(x + t[0], y + t[1], 5, "url(#g-metal)") + daire(x + t[0], y + t[1], 1.6, t[2]);
    });
    return s;
  }

  var dugmeler = {}, yeni = -1;
  function masaCiz() {
    var W = Math.floor(tezgah.clientWidth);
    if (W < 100) return;
    var gorunen = secim.slice(0, EN_COK_CESIT), m = duzen(W, gorunen.length);
    kutu.style.width = m.W + "px";
    kutu.style.height = m.H + "px";
    cizimSvg.setAttribute("viewBox", "0 0 " + m.W + " " + m.H);
    cizimSvg.setAttribute("width", m.W);
    cizimSvg.setAttribute("height", m.H);
    cizimSvg.innerHTML = m.koltuk.map(function (k) { return sandalye(k, m); }).join("") + yuzey(m) +
      m.koltuk.map(function (k) { return servis(k, m); }).join("") + (gorunen.length ? "" : ortalik(m));
    Object.keys(dugmeler).forEach(function (i) {
      if (gorunen.indexOf(+i) < 0) { dugmeler[i].remove(); delete dugmeler[i]; }
    });
    gorunen.forEach(function (i, sira) {
      var u = urunler[i], el = dugmeler[i];
      if (!el) {
        el = dugmeler[i] = document.createElement("button");
        el.type = "button";
        el.className = "tabak";
        el.setAttribute("data-i", i);
        el.title = u.ad;
        el.innerHTML = resim(u.cizim) + '<span class="adet" aria-hidden="true"></span>';
        tabaklar.appendChild(el);
      }
      el.style.left = m.hucre[sira][0] + "px";
      el.style.top = m.hucre[sira][1] + "px";
      el.style.width = el.style.height = m.d + "px";
      el.setAttribute("aria-label", u.adet + " " + u.ad + ". Bir tanesini kaldır");
      el.lastChild.textContent = u.adet;
      el.lastChild.hidden = u.adet < 2;
      if (i === yeni) { el.classList.remove("geldi"); void el.offsetWidth; el.classList.add("geldi"); }
    });
    yeni = -1;
  }

  /* =============================== DURUM =============================== */
  function toplam() {
    var t = 0, tam = secim.length > 0;
    secim.forEach(function (i) { var u = urunler[i]; if (u.fiyat) t += u.fiyat * u.adet; else tam = false; });
    return tam ? t : null;
  }
  function yemekYazisi(i) { return urunler[i].adet + " " + urunler[i].ad; }

  function guncelle(duyuru) {
    document.querySelectorAll(".yemek").forEach(function (li) {
      var u = urunler[li.getAttribute("data-i")];
      li.classList.toggle("secili", u.adet > 0);
      li.querySelector(".koy").hidden = u.adet > 0;
      li.querySelector(".sayac").hidden = !u.adet;
      li.querySelector(".sayi").textContent = u.adet;
    });
    $("kisi-yazi").textContent = kisi + " kişi";
    $("azalt").setAttribute("aria-disabled", String(kisi <= 1));
    $("artir").setAttribute("aria-disabled", String(kisi >= enKisi));
    $("temizle").hidden = !secim.length;
    var fazla = secim.length - EN_COK_CESIT;
    var not = duyuru || (secim.length ? "Kaldırmak için tabağa dokunun." : (paket ? "Paket boş." : "Masa boş.") + " Menüden seçtikleriniz buraya gelir.");
    if (fazla > 0) not += (paket ? " Çizime " : " Masaya ") + EN_COK_CESIT + " çeşit sığıyor; diğer " + fazla + " çeşit de mesajda yazılı.";
    $("sahne-not").textContent = not;
    masaCiz();
    mesajYaz();
    cubukYaz();
  }

  // Masa boşalınca odağın gideceği görünür düğme (pakette kişi düğmeleri gizli)
  function bosOdak() { return paket ? document.querySelector(".yemek .koy") : $("artir"); }

  function degistir(i, fark) {
    var u = urunler[i], once = u.adet;
    u.adet = sinirla(u.adet + fark, 0, EN_COK_ADET);
    if (u.adet === once) return;
    if (!once) { secim.push(i); yeni = i; }
    if (!u.adet) secim.splice(secim.indexOf(i), 1);
    $("hata").hidden = true;
    guncelle(u.ad + (fark > 0 ? (paket ? " pakete eklendi." : " masaya geldi.") : u.adet ? ": " + u.adet + " tane kaldı." : " kaldırıldı."));
  }

  document.querySelector(".menu").addEventListener("click", function (e) {
    var b = e.target.closest("[data-is-yap]");
    if (!b) return;
    var li = b.closest(".yemek"), i = +li.getAttribute("data-i"), ekleme = b.getAttribute("data-is-yap") === "ekle";
    degistir(i, ekleme ? 1 : -1);
    if (!urunler[i].adet) li.querySelector(".koy").focus({ preventScroll: true });
    else if (b.classList.contains("koy")) li.querySelector('.sayac [data-is-yap="ekle"]').focus({ preventScroll: true });
  });
  tabaklar.addEventListener("click", function (e) {
    var b = e.target.closest(".tabak");
    if (!b) return;
    var i = +b.getAttribute("data-i"), sira = secim.indexOf(i);
    degistir(i, -1);
    if (!urunler[i].adet) {                      // tabak kalktı: odak sıradaki tabağa, masa boşsa menüdeki düğmesine
      var yakin = secim[Math.min(sira, Math.min(secim.length, EN_COK_CESIT) - 1)];
      var hedef = yakin != null ? dugmeler[yakin] : bosOdak();
      hedef.focus({ preventScroll: true });
    }
  });
  $("azalt").addEventListener("click", function () { if (kisi > 1) { kisi--; guncelle(); } });
  $("artir").addEventListener("click", function () {
    if (kisi < enKisi) { kisi++; guncelle(); }
    else $("sahne-not").textContent = "Bu sayfadan en çok " + enKisi + " kişilik masa istenir. Daha kalabalıksanız lütfen arayın.";
  });
  $("temizle").addEventListener("click", function () {
    secim.forEach(function (i) { urunler[i].adet = 0; });
    secim.length = 0;
    guncelle(paket ? "Paket boşaltıldı." : "Masa boşaltıldı.");
    bosOdak().focus({ preventScroll: true });
  });

  /* ============================ GÜN VE SAAT ============================ */
  function dakika(s) { var p = String(s || "").split(/[.:]/); return p.length === 2 ? +p[0] * 60 + +p[1] : null; }
  function saatYaz(dk) { var s = Math.floor(dk / 60) % 24, d = dk % 60; return (s < 10 ? "0" : "") + s + "." + (d < 10 ? "0" : "") + d; }
  function aralik(gun) {                         // gun: 1..7. Gece yarısını geçen kapanış ertesi güne taşar
    var s = (A.saatler || []).filter(function (x) { return x.gun === gun; })[0];
    if (!s) return null;
    var ac = dakika(s.ac), kapa = dakika(s.kapa);
    if (ac == null || kapa == null) return null;
    return [ac, kapa <= ac ? kapa + 1440 : kapa];
  }
  function haftaGunu(t) { return ((t.getDay() + 6) % 7) + 1; }
  var simdi = new Date(), simdiDk = simdi.getHours() * 60 + simdi.getMinutes();

  var gunler = [];
  for (var g = 0; g < 7; g++) {
    var t = new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate() + g), ar = aralik(haftaGunu(t)), saatler = [];
    if (ar) {
      var ilk = Math.ceil(ar[0] / 30) * 30;
      for (var dk = ilk; dk <= ar[1] - 30; dk += 30) if (g > 0 || dk >= simdiDk + 30) saatler.push(dk);
    }
    gunler.push({ t: t, ad: GUNLER[haftaGunu(t) - 1], acik: !!ar, saatler: saatler, kisa: g === 0 ? "Bugün" : g === 1 ? "Yarın" : GUNLER[haftaGunu(t) - 1] });
  }
  var seciliGun = -1;
  gunler.some(function (x, i) { if (x.saatler.length) { seciliGun = i; return true; } return false; });
  $("gunler").innerHTML = gunler.map(function (x, i) {
    var kapali = !x.saatler.length;
    return '<label><input type="radio" name="gun" value="' + i + '"' + (kapali ? " disabled" : "") + (i === seciliGun ? " checked" : "") + "><span><strong>" + x.kisa + "</strong> " +
      (kapali ? (x.acik ? "geç oldu" : "kapalı") : x.t.getDate() + " " + AYLAR[x.t.getMonth()]) + "</span></label>";
  }).join("");
  function saatDoldur() {
    var x = gunler[seciliGun];
    if (!x) return;
    var onceki = +$("saat").value, liste = x.saatler;
    var sec = liste.indexOf(onceki) >= 0 ? onceki : liste.filter(function (s) { return s >= 19 * 60; })[0];
    if (sec == null) sec = liste[0];
    $("saat").innerHTML = liste.map(function (s) { return '<option value="' + s + '"' + (s === sec ? " selected" : "") + ">" + saatYaz(s) + (s >= 1440 ? " (gece)" : "") + "</option>"; }).join("");
  }
  saatDoldur();
  if (seciliGun < 0) $("masa-alanlari").hidden = true;

  (function durum() {
    var bugun = haftaGunu(simdi), dun = bugun === 1 ? 7 : bugun - 1, d = aralik(dun), b = aralik(bugun), el = $("durum"), kapanis = null;
    if (d && d[1] > 1440 && simdiDk < d[1] - 1440) kapanis = d[1];
    else if (b && simdiDk >= b[0] && simdiDk < b[1]) kapanis = b[1];
    var yazi = "";
    if (kapanis != null) yazi = "Şu an açık, kapanış " + saatYaz(kapanis);
    else {
      for (var i = 0; i < 8; i++) {
        var gun = ((bugun - 1 + i) % 7) + 1, a = aralik(gun);
        if (!a || (i === 0 && simdiDk >= a[0])) continue;
        yazi = "Şu an kapalı. Açılış " + (i === 0 ? "bugün" : i === 1 ? "yarın" : GUNLER[gun - 1]) + " " + saatYaz(a[0]);
        break;
      }
    }
    el.textContent = yazi;
    el.classList.toggle("acik", kapanis != null);
    el.hidden = !yazi;
  })();

  /* =============================== MESAJ =============================== */
  function deger(id) { return $(id).value.trim(); }
  function mesaj() {
    var s = [], tutar = toplam();
    if (paket) {
      s.push("Merhaba, paket sipariş vermek istiyorum.");
      if (secim.length) s.push(secim.map(yemekYazisi).join(", ") + ".");
      if (deger("adres")) s.push("Adres: " + deger("adres").replace(/\s+/g, " "));
    } else {
      s.push("Merhaba, masa ayırtmak istiyorum.");
      var x = gunler[seciliGun], zaman = "";
      if (x) {
        var dk = +$("saat").value;
        zaman = ", " + x.t.getDate() + " " + AYLAR[x.t.getMonth()] + " " + x.ad + " " + saatYaz(dk) + (dk >= 1440 ? " (gece yarısından sonra)" : "");
      }
      s.push(kisi + " kişilik masa" + zaman + ".");
      if (secim.length) s.push("Masada olsun: " + secim.map(yemekYazisi).join(", ") + ".");
    }
    if (tutar != null) s.push("Yaklaşık tutar: " + tl(tutar) + (A.fiyatOrnek ? " (örnek fiyatlarla)" : "") + ".");
    if (deger("isim")) s.push("Adım: " + deger("isim"));
    if (deger("not")) s.push("Alerji ya da not: " + deger("not").replace(/\s+/g, " "));
    return s.join("\n");
  }
  function mesajYaz() { $("mesaj-metni").textContent = mesaj(); }
  function eksik() {
    if (!paket) return null;
    if (!secim.length) return ["Paket için menüden en az bir yemek seçin.", document.querySelector(".yemek .koy")];
    if (!deger("adres")) return ["Paketin geleceği adresi yazın.", $("adres")];
    return null;
  }
  function hataGoster(e) {
    $("hata").textContent = e[0];
    $("hata").hidden = false;
    Sablon.soyle(e[0]);              // odak yukarı kayabilir, sebep ekranda görünsün
    $("adres").setAttribute("aria-invalid", String(e[1] === $("adres")));
    e[1].focus();
  }
  $("form").addEventListener("input", function (e) {
    if (e.target.name === "gun") { seciliGun = +e.target.value; saatDoldur(); }
    if (e.target.name === "tur") {
      paket = e.target.value === "paket";
      $("masa-alanlari").hidden = paket || seciliGun < 0;
      $("adres-alani").hidden = !paket;
      $("paket-kosulu").hidden = !paket || !A.paketKosulu;
      $("kesinlesir").textContent = (paket ? "Siparişiniz" : "Masanız") + ", size dönüş yapıldığında kesinleşir.";
      $("ayirt-baslik").textContent = paket ? "Paket isteyin" : "Yer ayırtın";
      $("kisi").hidden = paket;
      $("temizle").textContent = paket ? "Paketi boşalt" : "Masayı boşalt";
      $("cubuk").querySelector(".cubuk-masa").textContent = paket ? "Paketi gör" : "Masayı gör";
      document.querySelectorAll(".koy").forEach(function (b) {
        b.textContent = paket ? "Pakete koy" : "Masaya koy";
        b.setAttribute("aria-label", urunler[b.closest(".yemek").getAttribute("data-i")].ad + (paket ? ": pakete koy" : ": masaya koy"));
      });
      guncelle(paket ? "Seçtikleriniz paket kağıdında." : "Masanız yeniden kuruldu.");
    }
    $("hata").hidden = true;
    $("adres").setAttribute("aria-invalid", "false");
    mesajYaz();
  });
  $("form").addEventListener("submit", function (e) {
    e.preventDefault();
    var k = eksik();
    if (k) return hataGoster(k);
    Sablon.whatsapp(mesaj());
  });
  $("kopyala").addEventListener("click", function () {
    var k = eksik();
    if (k) return hataGoster(k);
    var oldu = function () { Sablon.soyle("Mesaj kopyalandı."); };
    var olmadi = function () {
      var r = document.createRange(), s = window.getSelection();
      r.selectNodeContents($("mesaj-metni"));
      s.removeAllRanges(); s.addRange(r);
      Sablon.soyle("Kopyalanamadı. Mesaj seçildi, elle kopyalayın.");
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(mesaj()).then(oldu, olmadi); else olmadi();
  });
  if (A.paket) $("tur").hidden = false;
  $("paket-kosulu").textContent = A.paketKosulu || "";

  /* ========================== ALT ÇUBUK, BİLGİ ========================== */
  var gorunur = { sahne: true, ayirt: false };
  function cubukYaz() {
    var adet = secim.reduce(function (t, i) { return t + urunler[i].adet; }, 0), tutar = toplam();
    $("cubuk-yazi").textContent = (paket ? "Pakette " : kisi + " kişi, ") + adet + " yemek" + (tutar != null ? ", " + tl(tutar).replace(" ", "\u00a0") : "");
    $("cubuk").querySelector(".cubuk-git").textContent = paket ? "Paketi gönder" : "Yer ayırt";
    var acik = adet > 0 && !gorunur.sahne && !gorunur.ayirt;
    $("cubuk").hidden = !acik;
    document.body.classList.toggle("cubuk-acik", acik);
  }
  if ("IntersectionObserver" in window) {
    var gozcu = new IntersectionObserver(function (l) {
      l.forEach(function (e) { gorunur[e.target.id] = e.isIntersecting; });
      cubukYaz();
    });
    gozcu.observe($("sahne")); gozcu.observe($("ayirt"));
  }

  var bilgiler = (A.bilgiler || []).slice();
  $("bilgiler").innerHTML = bilgiler.map(function (b) { return "<div><dt>" + esc(b.baslik) + "</dt><dd>" + esc(b.metin) + "</dd></div>"; }).join("");
  $("bilgi").hidden = !bilgiler.length;
  var bugunNo = haftaGunu(simdi);
  $("saatler").innerHTML = GUNLER.map(function (ad, i) {
    var s = (A.saatler || []).filter(function (x) { return x.gun === i + 1; })[0] || {};
    return "<tr" + (i + 1 === bugunNo ? ' class="bugun"' : "") + '><th scope="row">' + ad + (i + 1 === bugunNo ? " (bugün)" : "") + "</th><td>" + (s.ac ? esc(s.ac) + " - " + esc(s.kapa) : "Kapalı") + "</td></tr>";
  }).join("");

  var sonW = 0, bekleyen = 0;
  function boyut() {
    var W = Math.floor(tezgah.clientWidth);
    if (W === sonW) return;
    sonW = W;
    cancelAnimationFrame(bekleyen);
    bekleyen = requestAnimationFrame(masaCiz);
  }
  if ("ResizeObserver" in window) new ResizeObserver(boyut).observe(tezgah); else window.addEventListener("resize", boyut);
  guncelle();
})();
