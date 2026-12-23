/* Yemekler, servis takımı ve masa tuval üzerine çizilir. Her çizim 400x400 alanda yapılır,
   ışık her zaman sol üstten gelir. Tohumlu rastgelelik: her açılışta aynı tabak. */
(function () {
  "use strict";
  var TAU = Math.PI * 2, R = Math.random;

  function tohum(s) {
    return function () {
      s |= 0; s = s + 0x6D2B79F5 | 0;
      var t = Math.imul(s ^ s >>> 15, 1 | s);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function ara(a, b) { return a + R() * (b - a); }
  function sec(d) { return d[Math.floor(R() * d.length)]; }

  /* düzensiz, yumuşak kenarlı kapalı yol */
  function damla(c, x, y, rx, ry, aci, oynama, n) {
    n = n || 11; oynama = oynama == null ? 0.08 : oynama;
    var p = [], i, ca = Math.cos(aci || 0), sa = Math.sin(aci || 0);
    for (i = 0; i < n; i++) {
      var t = i / n * TAU, k = 1 + (R() * 2 - 1) * oynama, u = Math.cos(t) * rx * k, v = Math.sin(t) * ry * k;
      p.push([x + u * ca - v * sa, y + u * sa + v * ca]);
    }
    c.beginPath();
    c.moveTo((p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2);
    for (i = 0; i < n; i++) {
      var q = p[(i + 1) % n];
      c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + q[0]) / 2, (p[i][1] + q[1]) / 2);
    }
    c.closePath();
  }
  function daire(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); }
  function radyal(c, x, y, r0, r1, duraklar, fx, fy) {
    var g = c.createRadialGradient(fx == null ? x : fx, fy == null ? y : fy, r0, x, y, r1);
    duraklar.forEach(function (d) { g.addColorStop(d[0], d[1]); });
    return g;
  }
  function dogru(c, x0, y0, x1, y1, duraklar) {
    var g = c.createLinearGradient(x0, y0, x1, y1);
    duraklar.forEach(function (d) { g.addColorStop(d[0], d[1]); });
    return g;
  }
  function golgeli(c, renk, bulanik, dx, dy, ciz) {
    c.save();
    c.shadowColor = renk; c.shadowBlur = bulanik * c._k; c.shadowOffsetX = dx * c._k; c.shadowOffsetY = dy * c._k;
    ciz(); c.restore();
  }
  /* yolun içine tane, benek */
  function benek(c, x, y, rx, ry, renkler, adet, b0, b1) {
    for (var i = 0; i < adet; i++) {
      var t = R() * TAU, u = Math.sqrt(R());
      c.fillStyle = sec(renkler);
      c.beginPath();
      c.ellipse(x + Math.cos(t) * u * rx, y + Math.sin(t) * u * ry, ara(b0, b1), ara(b0, b1) * 0.7, R() * TAU, 0, TAU);
      c.fill();
    }
  }
  function parilti(c, x, y, rx, ry, aci, guc) {
    c.save(); c.translate(x, y); c.rotate(aci || 0); c.scale(1, ry / rx);
    c.fillStyle = radyal(c, 0, 0, 0, rx, [[0, "rgba(255,252,240," + guc + ")"], [1, "rgba(255,252,240,0)"]]);
    daire(c, 0, 0, rx); c.fill(); c.restore();
  }

  /* hacimli parça: gölge, gövde, ışık, kenar kararması */
  function topak(c, x, y, rx, ry, aci, ana, acik, koyu, opt) {
    opt = opt || {};
    var kayit = R;
    golgeli(c, "rgba(35,10,0,.5)", opt.golge == null ? 9 : opt.golge, 3, 6, function () {
      damla(c, x, y, rx, ry, aci, opt.oyna == null ? 0.07 : opt.oyna, opt.n);
      c.fillStyle = ana; c.fill();
    });
    c.save(); c.clip();
    var m = Math.max(rx, ry);
    c.fillStyle = radyal(c, x, y, 0, m * 1.25, [[0, acik], [0.45, ana], [1, koyu]], x - m * 0.35, y - m * 0.4);
    c.fillRect(x - m * 1.4, y - m * 1.4, m * 2.8, m * 2.8);
    if (opt.benek) benek(c, x, y, rx, ry, opt.benek, opt.adet || 40, opt.b0 || 0.8, opt.b1 || 2);
    if (opt.parla) parilti(c, x - rx * 0.28, y - ry * 0.36, rx * 0.45, ry * 0.26, aci, opt.parla);
    c.restore();
    R = kayit;
  }

  function yaprak(c, x, y, boy, aci, renk) {
    c.save(); c.translate(x, y); c.rotate(aci);
    golgeli(c, "rgba(20,20,0,.35)", 4, 1, 3, function () {
      c.beginPath(); c.moveTo(-boy, 0);
      c.bezierCurveTo(-boy * 0.6, -boy * 0.75, -boy * 0.2, -boy * 0.45, 0, -boy * 0.7);
      c.bezierCurveTo(boy * 0.25, -boy * 0.4, boy * 0.55, -boy * 0.65, boy, 0);
      c.bezierCurveTo(boy * 0.55, boy * 0.65, boy * 0.25, boy * 0.4, 0, boy * 0.7);
      c.bezierCurveTo(-boy * 0.2, boy * 0.45, -boy * 0.6, boy * 0.75, -boy, 0);
      c.fillStyle = renk; c.fill();
    });
    c.strokeStyle = "rgba(220,245,160,.55)"; c.lineWidth = 0.9;
    c.beginPath(); c.moveTo(-boy * 0.9, 0); c.lineTo(boy * 0.7, 0); c.stroke();
    c.restore();
  }
  function maydanoz(c, x, y, boy, adet) {
    for (var i = 0; i < (adet || 5); i++) yaprak(c, x + ara(-boy, boy), y + ara(-boy, boy), boy * ara(0.6, 1), R() * TAU, sec(["#3f7d24", "#5c9a2e", "#2f661c", "#6fae35"]));
  }
  function limon(c, x, y, r, aci) {
    c.save(); c.translate(x, y); c.rotate(aci);
    golgeli(c, "rgba(40,15,0,.45)", 8, 3, 6, function () {
      c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(0, r * 1.5, r, 0); c.quadraticCurveTo(0, r * 0.15, -r, 0);
      c.fillStyle = "#f2c21b"; c.fill();
    });
    c.beginPath(); c.moveTo(-r * 0.86, r * 0.04); c.quadraticCurveTo(0, r * 1.15, r * 0.86, r * 0.04); c.quadraticCurveTo(0, r * 0.2, -r * 0.86, r * 0.04);
    c.fillStyle = "#fbe680"; c.fill();
    c.strokeStyle = "#fff6c4"; c.lineWidth = 2;
    [-0.55, 0, 0.55].forEach(function (k) { c.beginPath(); c.moveTo(0, r * 0.13); c.lineTo(r * k, r * (0.68 - Math.abs(k) * 0.35)); c.stroke(); });
    c.restore();
  }
  function pulbiber(c, x, y, rx, ry, adet) { benek(c, x, y, rx, ry, ["#a81505", "#d2330c", "#7a0d02", "#e8581a"], adet, 0.9, 2.4); }

  /* ---------- Kaplar ---------- */
  function bakirRenk(c, x, y, r, donus) {
    var g;
    if (c.createConicGradient) {
      g = c.createConicGradient(donus || -2.4, x, y);
      [[0, "#ffd9ae"], [0.09, "#c96f3a"], [0.22, "#6f2f17"], [0.36, "#b96234"], [0.5, "#f0ad74"], [0.6, "#a4522a"], [0.74, "#5c2612"], [0.88, "#c87643"], [1, "#ffd9ae"]].forEach(function (d) { g.addColorStop(d[0], d[1]); });
      return g;
    }
    return dogru(c, x - r, y - r, x + r, y + r, [[0, "#ffd9ae"], [0.4, "#b96234"], [0.7, "#6f2f17"], [1, "#c87643"]]);
  }
  function cekic(c, x, y, r0, r1, adet) {
    for (var i = 0; i < adet; i++) {
      var t = R() * TAU, u = ara(r0, r1), px = x + Math.cos(t) * u, py = y + Math.sin(t) * u, b = ara(3, 6);
      c.fillStyle = radyal(c, px, py, 0, b, [[0, "rgba(255,226,190,.34)"], [0.6, "rgba(255,200,150,.05)"], [1, "rgba(60,20,5,.28)"]], px - b * 0.3, py - b * 0.3);
      daire(c, px, py, b); c.fill();
    }
  }
  /* bakır sahan. kulp: iki yanında tutacak */
  function sahan(c, r, kulp, icR) {
    var x = 200, y = 200;
    icR = icR || r - 22;
    if (kulp) [-1, 1].forEach(function (s) {
      golgeli(c, "rgba(20,6,0,.4)", 10, 4, 8, function () {
        c.lineWidth = 13; c.lineCap = "round"; c.strokeStyle = "#8c4424";
        c.beginPath(); c.ellipse(x + s * (r + 1), y, 21, 40, 0, s > 0 ? -1.45 : Math.PI - 1.45, s > 0 ? 1.45 : Math.PI + 1.45); c.stroke();
      });
      c.lineWidth = 4; c.strokeStyle = "#eaa56b";
      c.beginPath(); c.ellipse(x + s * (r + 1) - 1, y - 2, 21, 40, 0, s > 0 ? -1.45 : Math.PI - 1.45, s > 0 ? 1.45 : Math.PI + 1.45); c.stroke();
    });
    golgeli(c, "rgba(20,6,0,.45)", 16, 6, 12, function () { daire(c, x, y, r); c.fillStyle = "#8c4424"; c.fill(); });
    daire(c, x, y, r); c.fillStyle = bakirRenk(c, x, y, r); c.fill();
    cekic(c, x, y, icR + 4, r - 6, 120);
    c.lineWidth = 3.5; c.strokeStyle = "rgba(255,230,200,.75)"; daire(c, x, y, r - 2.5); c.stroke();
    c.strokeStyle = "rgba(60,20,5,.55)"; c.lineWidth = 2; daire(c, x, y, icR + 3); c.stroke();
    daire(c, x, y, icR); c.fillStyle = bakirRenk(c, x, y, icR, 0.75); c.fill();
    c.save(); c.clip();
    c.fillStyle = "rgba(60,22,6,.28)"; c.fillRect(0, 0, 400, 400);
    cekic(c, x, y, 0, icR - 8, 90);
    c.fillStyle = radyal(c, x + 8, y + 10, icR * 0.72, icR + 6, [[0, "rgba(30,8,0,0)"], [1, "rgba(30,8,0,.62)"]]);
    c.fillRect(0, 0, 400, 400);
    c.restore();
    c.lineWidth = 2; c.strokeStyle = "rgba(255,218,180,.6)";
    c.beginPath(); c.arc(x, y, icR - 1, 0.1, 2.3); c.stroke();
  }
  function guvec(c, r, icR) {
    var x = 200, y = 200;
    [-1, 1].forEach(function (s) {
      topak(c, x + s * (r + 2), y, 24, 42, 0, "#8a3d1d", "#c26a39", "#4a1c0a", { oyna: 0.02 });
    });
    golgeli(c, "rgba(20,6,0,.5)", 18, 7, 13, function () { daire(c, x, y, r); c.fillStyle = "#7c3417"; c.fill(); });
    daire(c, x, y, r); c.fillStyle = radyal(c, x, y, r * 0.3, r * 1.15, [[0, "#c46a37"], [0.7, "#8e3f1c"], [1, "#4d1d0a"]], x - r * 0.5, y - r * 0.6); c.fill();
    c.save(); c.clip(); benek(c, x, y, r, r, ["rgba(40,14,4,.45)", "rgba(230,150,90,.3)"], 420, 0.6, 2); c.restore();
    daire(c, x, y, icR + 9); c.fillStyle = radyal(c, x, y, icR - 20, icR + 14, [[0, "#2c1006"], [1, "#5c2510"]]); c.fill();
    c.lineWidth = 5; c.strokeStyle = "rgba(255,190,130,.5)"; c.beginPath(); c.arc(x, y, r - 7, 2.9, 4.9); c.stroke();
    parilti(c, x - r * 0.62, y - r * 0.62, 34, 9, -0.78, 0.75);
    c.lineWidth = 2; c.strokeStyle = "rgba(255,205,160,.35)"; c.beginPath(); c.arc(x, y, icR + 9, 0, 2.4); c.stroke();
  }
  function seramik(c, rx, ry, dis, ic, kenar) {
    var x = 200, y = 200;
    golgeli(c, "rgba(20,6,0,.42)", 16, 6, 12, function () { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = dis; c.fill(); });
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU);
    c.fillStyle = dogru(c, x - rx, y - ry, x + rx, y + ry, [[0, "rgba(255,255,255,.55)"], [0.45, "rgba(255,255,255,0)"], [1, "rgba(0,0,0,.28)"]]); c.fill();
    if (kenar) { c.lineWidth = 5; c.strokeStyle = kenar; c.beginPath(); c.ellipse(x, y, rx - 9, ry - 9, 0, 0, TAU); c.stroke(); }
    c.beginPath(); c.ellipse(x, y, rx - 26, ry - 26, 0, 0, TAU);
    c.fillStyle = dogru(c, x - rx, y - ry, x + rx, y + ry, [[0, "rgba(0,0,0,.24)"], [0.4, ic], [1, ic]]); c.fill();
    c.lineWidth = 2.5; c.strokeStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.ellipse(x, y, rx - 2.5, ry - 2.5, 0, 2.7, 4.9); c.stroke();
  }
  function sivi(c, r, merkez, kenar) {
    daire(c, 200, 200, r);
    c.fillStyle = radyal(c, 200, 200, 0, r, [[0, merkez], [0.75, merkez], [1, kenar]], 175, 170); c.fill();
  }

  /* ---------- Yemekler ---------- */
  var CIZ = {};

  function sebzeDilim(c, x, y, r) {
    topak(c, x, y, r, r * 0.92, R() * 3, "#c9301a", "#ef6a3a", "#7d1206", { parla: 0.55, golge: 6 });
    c.fillStyle = "rgba(255,160,90,.6)";
    for (var i = 0; i < 5; i++) { var t = i / 5 * TAU; c.beginPath(); c.ellipse(x + Math.cos(t) * r * 0.45, y + Math.sin(t) * r * 0.45, r * 0.2, r * 0.13, t, 0, TAU); c.fill(); }
    benek(c, x, y, r * 0.55, r * 0.55, ["#f6d67a"], 12, 1, 2);
  }
  function biber(c, x, y, boy, aci, renk) {
    c.save(); c.translate(x, y); c.rotate(aci);
    var yol = function () {
      c.beginPath(); c.moveTo(-boy, -5);
      c.bezierCurveTo(-boy * 0.4, -22, boy * 0.4, -16, boy, 4);
      c.bezierCurveTo(boy * 0.4, 6, -boy * 0.4, 12, -boy, 9);
      c.quadraticCurveTo(-boy - 9, 2, -boy, -5);
    };
    golgeli(c, "rgba(30,10,0,.5)", 8, 3, 6, function () { yol(); c.fillStyle = renk[1]; c.fill(); });
    yol(); c.fillStyle = dogru(c, 0, -16, 0, 12, [[0, renk[0]], [1, renk[2]]]); c.fill();
    c.save(); c.clip(); benek(c, 0, 0, boy, 14, ["rgba(35,15,0,.55)"], 14, 1.5, 4.5); c.restore();
    c.strokeStyle = "rgba(255,255,220,.55)"; c.lineWidth = 2.5; c.lineCap = "round";
    c.beginPath(); c.moveTo(-boy * 0.7, -8); c.quadraticCurveTo(0, -15, boy * 0.6, -4); c.stroke();
    c.strokeStyle = "#4c6b1f"; c.lineWidth = 5; c.beginPath(); c.moveTo(-boy - 4, 2); c.quadraticCurveTo(-boy - 14, 0, -boy - 18, -8); c.stroke();
    c.restore();
  }
  var YESIL = ["#8cbf3f", "#5d8f22", "#2f5410"], KIRMIZI = ["#e8552a", "#b8280e", "#6b1003"];
  function et(c, x, y, r) {
    topak(c, x, y, r * ara(0.9, 1.15), r * ara(0.75, 0.95), R() * 3, "#7a3417", "#c97838", "#2e0e03",
      { oyna: 0.16, n: 8, benek: ["rgba(30,8,0,.55)", "rgba(215,130,60,.55)", "rgba(20,4,0,.7)"], adet: 26, b0: 0.8, b1: 3, parla: 0.45, golge: 8 });
  }

  CIZ.kagit = function (c) {
    sahan(c, 192, false, 176);
    /* buruşuk, ağzı açılmış kağıt */
    var n = 23, d = [], ic = [], i;
    for (i = 0; i < n; i++) {
      var t = (i + ara(-0.35, 0.35)) / n * TAU, r = i % 2 ? ara(138, 158) : ara(158, 174), r2 = ara(84, 122);
      d.push([200 + Math.cos(t) * r, 200 + Math.sin(t) * r]);
      ic.push([200 + Math.cos(t + ara(-0.1, 0.2)) * r2, 200 + Math.sin(t + ara(-0.1, 0.2)) * r2]);
    }
    golgeli(c, "rgba(40,12,0,.55)", 14, 4, 8, function () {
      c.beginPath(); d.forEach(function (p, k) { c[k ? "lineTo" : "moveTo"](p[0], p[1]); }); c.closePath();
      c.fillStyle = "#d9b77f"; c.fill();
    });
    for (i = 0; i < n; i++) {
      var j = (i + 1) % n, isik = -Math.cos(i / n * TAU - 0.8);
      [[d[i], d[j], ic[i]], [d[j], ic[j], ic[i]]].forEach(function (u, k) {
        var a = 0.55 + isik * 0.18 + ara(-0.1, 0.1) + (k ? -0.04 : 0.04);
        c.fillStyle = "hsl(36," + ara(50, 62) + "%," + Math.round(48 + a * 38) + "%)";
        c.beginPath(); c.moveTo(u[0][0], u[0][1]); c.lineTo(u[1][0], u[1][1]); c.lineTo(u[2][0], u[2][1]); c.closePath(); c.fill();
      });
      c.strokeStyle = "rgba(255,248,224,.45)"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(d[i][0], d[i][1]); c.lineTo(ic[i][0], ic[i][1]); c.stroke();
    }
    benek(c, 200, 200, 150, 150, ["rgba(150,80,20,.22)", "rgba(120,55,10,.14)"], 60, 3, 11);
    damla(c, 200, 202, 108, 104, 0, 0.1, 14); c.fillStyle = radyal(c, 200, 202, 20, 112, [[0, "#b04314"], [0.7, "#8a3410"], [1, "rgba(150,90,40,.5)"]]); c.fill();
    for (i = 0; i < 9; i++) parilti(c, ara(130, 270), ara(130, 280), ara(8, 18), 6, R() * 3, 0.5);
    sebzeDilim(c, 152, 168, 27); sebzeDilim(c, 247, 236, 29);
    [[200, 148], [240, 172], [175, 210], [216, 196], [188, 254], [140, 222], [252, 140], [213, 232], [164, 134], [196, 180]].forEach(function (p) { et(c, p[0] + ara(-6, 6), p[1] + ara(-6, 6), ara(23, 29)); });
    biber(c, 232, 268, 44, -0.45, YESIL); biber(c, 155, 258, 36, 0.6, KIRMIZI); biber(c, 252, 195, 38, 1.9, YESIL);
    maydanoz(c, 196, 205, 12, 4);
  };

  CIZ.sis = function (c) {
    sahan(c, 192, false, 176);
    damla(c, 200, 208, 158, 132, -0.25, 0.06, 16); lavasYuzey(c, 200, 208, 158, 132);
    [-56, 0, 56].forEach(function (dy, k) {
      c.save(); c.translate(200, 204 + dy); c.rotate(-0.34);
      golgeli(c, "rgba(30,10,0,.5)", 6, 3, 7, function () {
        c.strokeStyle = "#9b9a98"; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); c.moveTo(-168, 0); c.lineTo(160, 0); c.stroke();
      });
      c.strokeStyle = "#f4f2ee"; c.lineWidth = 2; c.beginPath(); c.moveTo(-166, -1.5); c.lineTo(158, -1.5); c.stroke();
      c.strokeStyle = "#b7803a"; c.lineWidth = 7; daire(c, 172, 0, 11); c.stroke();
      for (var i = 0; i < 5; i++) {
        var x = -96 + i * 46 + (k % 2) * 8;
        et(c, x, 0, 23);
        c.strokeStyle = "rgba(25,6,0,.55)"; c.lineWidth = 4; c.lineCap = "round";
        c.beginPath(); c.moveTo(x - 10, -13); c.lineTo(x + 3, 14); c.stroke();
      }
      c.restore();
    });
    biber(c, 118, 96, 40, 0.25, YESIL); sebzeDilim(c, 292, 292, 27); maydanoz(c, 96, 296, 17, 8);
  };

  CIZ.anali = function (c) {
    guvec(c, 176, 140);
    sivi(c, 140, "#d0561a", "#8e2a08");
    c.save(); daire(c, 200, 200, 140); c.clip();
    benek(c, 200, 200, 140, 140, ["rgba(240,140,40,.45)", "rgba(150,45,5,.4)"], 130, 2, 9);
    var i, t;
    for (i = 0; i < 34; i++) {
      t = R() * TAU; var u = Math.sqrt(R()) * 128;
      topak(c, 200 + Math.cos(t) * u, 200 + Math.sin(t) * u, 10, 9, R() * 3, "#d9a14a", "#f6d084", "#8a5316", { oyna: 0.1, n: 7, golge: 5, parla: 0.4 });
    }
    var kizlar = [[150, 118], [255, 130], [285, 205], [118, 215], [150, 282], [240, 292], [205, 108], [105, 160], [275, 262], [196, 300]];
    kizlar.forEach(function (p) {
      topak(c, p[0] + ara(-5, 5), p[1] + ara(-5, 5), 15, 14, R() * 3, "#b5601f", "#e79a4a", "#6b2a06", { benek: ["rgba(255,215,150,.5)", "rgba(90,35,5,.4)"], adet: 26, parla: 0.45 });
    });
    [[166, 176, -0.5], [240, 188, 0.7], [188, 244, 0.2]].forEach(function (p) {
      parilti(c, p[0] + 8, p[1] + 14, 56, 40, 0, 0.14);
      topak(c, p[0], p[1], 46, 34, p[2], "#b26024", "#e9a455", "#62260a", { oyna: 0.03, benek: ["rgba(255,218,155,.55)", "rgba(95,38,6,.45)"], adet: 150, b0: 0.7, b1: 1.9, parla: 0.55, golge: 14 });
    });
    c.strokeStyle = "rgba(190,28,0,.6)"; c.lineWidth = 8; c.lineCap = "round";
    c.beginPath(); c.moveTo(108, 190); c.bezierCurveTo(150, 120, 230, 250, 298, 168); c.stroke();
    c.beginPath(); c.moveTo(130, 262); c.bezierCurveTo(180, 225, 225, 300, 268, 232); c.stroke();
    for (i = 0; i < 16; i++) parilti(c, ara(100, 300), ara(100, 300), ara(3, 9), 3, -0.7, 0.8);
    benek(c, 200, 200, 105, 105, ["#3d6317", "#5a8423", "#2b4a0e"], 130, 1, 2.8);
    pulbiber(c, 200, 200, 95, 95, 60);
    c.fillStyle = radyal(c, 206, 208, 100, 142, [[0, "rgba(40,5,0,0)"], [1, "rgba(40,5,0,.55)"]]); c.fillRect(0, 0, 400, 400);
    c.restore();
    yaprak(c, 214, 162, 20, -0.6, "#4a8a26"); yaprak(c, 232, 152, 16, 0.5, "#62a332"); yaprak(c, 204, 148, 13, -2, "#3d7a1e");
  };

  function icliKofte(c, x, y, aci, l, g) {
    c.save(); c.translate(x, y); c.rotate(aci);
    var yol = function () {
      c.beginPath(); c.moveTo(-l, 0);
      c.bezierCurveTo(-l * 0.55, -g * 0.5, -l * 0.4, -g, 0, -g);
      c.bezierCurveTo(l * 0.4, -g, l * 0.55, -g * 0.5, l, 0);
      c.bezierCurveTo(l * 0.55, g * 0.5, l * 0.4, g, 0, g);
      c.bezierCurveTo(-l * 0.4, g, -l * 0.55, g * 0.5, -l, 0);
    };
    golgeli(c, "rgba(35,10,0,.6)", 14, 5, 9, function () { yol(); c.fillStyle = "#a9561a"; c.fill(); });
    yol(); c.save(); c.clip();
    c.fillStyle = radyal(c, 0, 0, 0, l, [[0, "#eca044"], [0.4, "#bc631b"], [0.78, "#8a3e0c"], [1, "#4f1e03"]], -l * 0.25, -g * 0.55);
    c.fillRect(-l, -g, l * 2, g * 2);
    benek(c, 0, 0, l, g, ["rgba(255,205,120,.55)", "rgba(90,35,0,.5)", "rgba(220,130,40,.5)", "rgba(50,18,0,.45)"], 190, 0.8, 2.6);
    parilti(c, -l * 0.15, -g * 0.45, l * 0.6, g * 0.28, 0, 0.55);
    c.restore(); c.restore();
  }
  CIZ.icli = function (c) {
    sahan(c, 186, true);
    icliKofte(c, 154, 126, 0.5, 70, 36);
    icliKofte(c, 265, 160, 1.85, 70, 36);
    icliKofte(c, 130, 228, -1.25, 68, 35);
    icliKofte(c, 210, 204, -0.35, 72, 37);
    /* kesik yarım: içi görünür */
    c.save(); c.translate(203, 290); c.rotate(0.12);
    golgeli(c, "rgba(35,10,0,.6)", 12, 5, 9, function () {
      c.beginPath(); c.moveTo(-10, -40); c.bezierCurveTo(30, -42, 50, -20, 72, 0); c.bezierCurveTo(50, 20, 30, 42, -10, 40); c.quadraticCurveTo(-30, 0, -10, -40);
      c.fillStyle = "#a9561a"; c.fill();
    });
    benek(c, 22, 0, 30, 28, ["rgba(255,200,115,.6)", "rgba(90,35,0,.5)"], 70, 0.8, 2.4);
    damla(c, -12, 0, 22, 41, 0, 0.03, 12); c.fillStyle = "#b0671f"; c.fill();
    damla(c, -12, 0, 17, 34, 0, 0.04, 12); c.fillStyle = "#e3b56e"; c.fill();
    damla(c, -12, 0, 11.5, 25, 0, 0.1, 12); c.fillStyle = "#4a1f0c"; c.fill();
    benek(c, -12, 0, 10, 23, ["#8b4a20", "#2a0e03", "#a9642c"], 55, 1.5, 3.6);
    benek(c, -12, 0, 9, 21, ["#e7c38a"], 7, 2, 3.6);
    benek(c, -12, 0, 9, 21, ["#4f7d22"], 8, 1, 2.4);
    c.restore();
    limon(c, 297, 254, 36, -0.9);
    maydanoz(c, 122, 296, 16, 8); maydanoz(c, 268, 92, 11, 5);
    pulbiber(c, 200, 200, 130, 130, 24);
  };

  function sarmaRulo(c, x, y, aci, l, g) {
    c.save(); c.translate(x, y); c.rotate(aci);
    var yol = function () {
      c.beginPath();
      c.moveTo(-l + g, -g); c.quadraticCurveTo(0, -g - 2.5, l - g, -g);
      c.quadraticCurveTo(l + 2, -g * 0.8, l, 0); c.quadraticCurveTo(l + 2, g * 0.8, l - g, g);
      c.quadraticCurveTo(0, g + 2.5, -l + g, g);
      c.quadraticCurveTo(-l - 2, g * 0.8, -l, 0); c.quadraticCurveTo(-l - 2, -g * 0.8, -l + g, -g);
    };
    golgeli(c, "rgba(30,10,0,.65)", 8, 3, 6, function () { yol(); c.fillStyle = "#525a14"; c.fill(); });
    yol(); c.save(); c.clip();
    c.fillStyle = dogru(c, 0, -g, 0, g, [[0, "#5c6616"], [0.28, "#a9ac3c"], [0.6, "#687119"], [1, "#262c05"]]);
    c.fillRect(-l - 4, -g - 4, l * 2 + 8, g * 2 + 8);
    benek(c, 0, 0, l, g, ["rgba(40,45,0,.4)", "rgba(210,205,90,.3)"], 40, 0.8, 2.4);
    c.strokeStyle = "rgba(226,226,130,.6)"; c.lineWidth = 1.3;
    var bx = ara(-l * 0.5, 0);
    c.beginPath(); c.moveTo(bx - 8, g); c.quadraticCurveTo(bx + 8, 0, bx + 26, -g); c.stroke();
    c.beginPath(); c.moveTo(bx + 6, 2); c.lineTo(bx + 24, 6); c.moveTo(bx + 12, -5); c.lineTo(bx + 4, -g); c.stroke();
    c.strokeStyle = "rgba(30,36,0,.55)"; c.beginPath(); c.moveTo(l * 0.45, -g); c.quadraticCurveTo(l * 0.28, 0, l * 0.5, g); c.stroke();
    parilti(c, -l * 0.15, -g * 0.45, l * 0.7, g * 0.3, 0, 0.6);
    c.restore(); c.restore();
  }
  CIZ.sarma = function (c) {
    sahan(c, 184, true);
    var i, t;
    for (i = 0; i < 17; i++) { t = i / 17 * TAU; sarmaRulo(c, 200 + Math.cos(t) * 120, 200 + Math.sin(t) * 120, t + ara(-0.16, 0.16), 36, 14.5); }
    for (i = 0; i < 9; i++) { t = i / 9 * TAU + 0.3; sarmaRulo(c, 200 + Math.cos(t) * 62, 200 + Math.sin(t) * 62, t + 1.57 + ara(-0.2, 0.2), 32, 14); }
    golgeli(c, "rgba(40,20,0,.5)", 12, 3, 7, function () { damla(c, 200, 200, 52, 48, 0.3, 0.14, 12); c.fillStyle = "#f4efe2"; c.fill(); });
    c.save(); c.clip();
    c.fillStyle = radyal(c, 200, 200, 0, 60, [[0, "#ffffff"], [0.65, "#f6f1e4"], [1, "#cfc6b0"]], 182, 180); c.fillRect(130, 130, 140, 140);
    c.restore();
    c.strokeStyle = "#c2380a"; c.lineCap = "round"; c.lineWidth = 9;
    c.beginPath(); c.moveTo(176, 206); c.bezierCurveTo(178, 170, 232, 176, 222, 204); c.bezierCurveTo(212, 228, 188, 210, 204, 198); c.stroke();
    c.strokeStyle = "rgba(255,170,60,.75)"; c.lineWidth = 3; c.beginPath(); c.moveTo(178, 201); c.bezierCurveTo(184, 176, 222, 178, 222, 196); c.stroke();
    pulbiber(c, 200, 200, 40, 36, 34); benek(c, 200, 200, 40, 36, ["#4f7d22"], 22, 1, 2.2);
    parilti(c, 186, 182, 14, 6, -0.6, 0.9);
  };

  CIZ.patlican = function (c) {
    seramik(c, 196, 150, "#1f5a4c", "#2c7462", "#c98b52");
    c.save(); c.beginPath(); c.ellipse(200, 200, 170, 124, 0, 0, TAU); c.clip();
    benek(c, 200, 200, 190, 145, ["rgba(5,30,22,.45)", "rgba(190,230,200,.16)"], 260, 0.7, 2.2); c.restore();
    var i;
    golgeli(c, "rgba(10,20,0,.55)", 14, 4, 8, function () { damla(c, 196, 206, 130, 82, -0.14, 0.12, 15); c.fillStyle = "#b89a5c"; c.fill(); });
    c.save(); c.clip();
    for (i = 0; i < 70; i++) topak(c, ara(80, 312), ara(130, 285), ara(13, 30), ara(8, 17), R() * 3, sec(["#c3a466", "#a9864a", "#d4bd84", "#8d6a33"]), "#ead9a6", "#6d4d20", { golge: 3, n: 7, oyna: 0.2 });
    benek(c, 196, 206, 125, 78, ["rgba(30,16,4,.8)", "rgba(60,35,8,.6)", "#e9dcae"], 110, 1, 4);
    c.restore();
    /* sapıyla közlenmiş patlıcan */
    c.save(); c.translate(176, 148); c.rotate(-0.16);
    var govde = function () {
      c.beginPath(); c.moveTo(-84, -6); c.bezierCurveTo(-40, -20, 30, -38, 78, -26); c.bezierCurveTo(112, -12, 108, 26, 70, 30); c.bezierCurveTo(20, 34, -44, 14, -84, 8); c.closePath();
    };
    golgeli(c, "rgba(10,10,0,.6)", 14, 5, 9, function () { govde(); c.fillStyle = "#241122"; c.fill(); });
    govde(); c.save(); c.clip();
    c.fillStyle = dogru(c, 0, -34, 0, 32, [[0, "#3a1b3c"], [0.3, "#5a2d55"], [1, "#0d060c"]]); c.fillRect(-100, -50, 220, 100);
    benek(c, 10, 0, 100, 34, ["rgba(10,4,6,.8)", "rgba(120,70,30,.5)"], 30, 3, 10);
    parilti(c, 20, -16, 70, 8, 0, 0.6); c.restore();
    topak(c, -86, 1, 17, 12, 0, "#4f6a26", "#82a045", "#24340c", { n: 8, oyna: 0.2, golge: 4 });
    c.strokeStyle = "#55732a"; c.lineWidth = 8; c.lineCap = "round"; c.beginPath(); c.moveTo(-94, 1); c.quadraticCurveTo(-112, 4, -118, -10); c.stroke();
    c.restore();
    biber(c, 236, 250, 52, -0.35, KIRMIZI); biber(c, 138, 244, 42, 0.45, YESIL);
    c.strokeStyle = "rgba(224,190,20,.62)"; c.lineWidth = 9; c.lineCap = "round";
    c.beginPath(); c.moveTo(102, 208); c.bezierCurveTo(150, 170, 210, 250, 296, 196); c.stroke();
    for (i = 0; i < 26; i++) topak(c, ara(110, 290), ara(175, 262), 6, 5, R() * 3, "#a80c2c", "#f3506a", "#560216", { golge: 3, n: 7, parla: 0.8 });
    maydanoz(c, 280, 180, 12, 6); maydanoz(c, 124, 188, 10, 4);
  };

  CIZ.corba = function (c) {
    sahan(c, 176, true, 148);
    sivi(c, 138, "#e59a1c", "#b8690a");
    c.save(); daire(c, 200, 200, 138); c.clip();
    benek(c, 200, 200, 138, 138, ["rgba(255,205,80,.35)", "rgba(175,95,0,.25)"], 170, 1, 6);
    var t, i;
    [["#c4340a", 13], ["rgba(255,120,20,.8)", 5]].forEach(function (s) {
      c.strokeStyle = s[0]; c.lineWidth = s[1]; c.lineCap = "round"; c.beginPath();
      for (t = 0.5; t < 11; t += 0.15) { var r = t * 7.6; c.lineTo(200 + Math.cos(t) * r, 200 + Math.sin(t) * r * 0.96); }
      c.stroke();
    });
    for (i = 0; i < 26; i++) { var a = R() * TAU, u = ara(10, 120); daire(c, 200 + Math.cos(a) * u, 200 + Math.sin(a) * u, ara(1.5, 5)); c.strokeStyle = "rgba(255,236,170,.8)"; c.lineWidth = 1.2; c.stroke(); }
    pulbiber(c, 200, 200, 80, 80, 55);
    parilti(c, 150, 145, 70, 30, -0.75, 0.4);
    c.fillStyle = radyal(c, 206, 208, 110, 140, [[0, "rgba(60,20,0,0)"], [1, "rgba(60,20,0,.45)"]]); c.fillRect(0, 0, 400, 400);
    c.restore();
    yaprak(c, 208, 196, 24, -0.5, "#4a8a26"); yaprak(c, 188, 210, 18, 2.4, "#5c9f2e"); yaprak(c, 196, 184, 16, -2.2, "#3d7a1e");
    limon(c, 310, 292, 42, -0.75);
  };

  CIZ.salata = function (c) {
    seramik(c, 184, 184, "#eef1ec", "#dfe6da", "#1f5a4c");
    var i, t, u;
    function yer(m) { t = R() * TAU; u = Math.sqrt(R()) * m; return [200 + Math.cos(t) * u, 200 + Math.sin(t) * u]; }
    for (i = 0; i < 26; i++) { var p = yer(116); topak(c, p[0], p[1], 21, 18, R() * 3, "#d3361c", "#ff7a4a", "#7c1004", { n: 6, oyna: 0.2, parla: 0.6, golge: 7, benek: ["#f8d27a"], adet: 5, b0: 1.2, b1: 2.2 }); }
    for (i = 0; i < 18; i++) {
      var q = yer(112);
      topak(c, q[0], q[1], 20, 18, R() * 3, "#3f7a24", "#74b344", "#1d4410", { golge: 6, n: 9 });
      daire(c, q[0] - 1, q[1] - 1, 14); c.fillStyle = radyal(c, q[0], q[1], 0, 15, [[0, "#e9f6c4"], [1, "#b4da85"]]); c.fill();
      benek(c, q[0], q[1], 8, 8, ["rgba(255,255,235,.95)"], 8, 1.5, 2.2);
    }
    c.lineWidth = 5;
    for (i = 0; i < 9; i++) { var s = yer(105); c.strokeStyle = sec(["#8e3a78", "#f3e9f0", "#b25a98"]); c.beginPath(); var b = R() * TAU; c.arc(s[0], s[1], ara(14, 25), b, b + ara(2, 3.8)); c.stroke(); }
    for (i = 0; i < 5; i++) { var z = yer(95); biber(c, z[0], z[1], 20, R() * TAU, YESIL); }
    for (i = 0; i < 16; i++) { var m = yer(120); yaprak(c, m[0], m[1], ara(8, 13), R() * TAU, sec(["#3f7d24", "#5c9a2e", "#2f661c"])); }
    pulbiber(c, 200, 200, 100, 100, 40);
  };

  function lavasYuzey(c, x, y, rx, ry) {
    golgeli(c, "rgba(60,25,0,.5)", 14, 5, 9, function () { c.fillStyle = "#e9c583"; c.fill(); });
    c.save(); c.clip();
    c.fillStyle = radyal(c, x, y, 0, Math.max(rx, ry) * 1.15, [[0, "#f7e2b2"], [0.65, "#ebc888"], [1, "#c58f48"]], x - rx * 0.4, y - ry * 0.4);
    c.fillRect(0, 0, 400, 400);
    var i;
    for (i = 0; i < 34; i++) {
      var px = x + ara(-rx, rx) * 0.9, py = y + ara(-ry, ry) * 0.9, b = ara(5, 17);
      c.fillStyle = radyal(c, px, py, 0, b, [[0, sec(["rgba(105,44,4,.85)", "rgba(150,75,12,.7)", "rgba(60,22,0,.8)"])], [0.55, "rgba(180,100,25,.5)"], [1, "rgba(200,130,45,0)"]]);
      daire(c, px, py, b); c.fill();
      if (i % 2) parilti(c, px - 3, py - 3, b * 0.8, b * 0.6, -0.7, 0.55);
    }
    benek(c, x, y, rx, ry, ["rgba(255,250,232,.8)", "rgba(160,100,35,.35)"], 210, 0.6, 1.8);
    c.restore();
  }
  CIZ.lavas = function (c) {
    golgeli(c, "rgba(20,6,0,.45)", 16, 6, 12, function () { daire(c, 200, 200, 190); c.fillStyle = "#8a5a22"; c.fill(); });
    var i, k;
    for (k = 0; k < 4; k++) for (i = 0; i < 60; i++) {
      var t = (i + (k % 2) * 0.5) / 60 * TAU, r = 182 - k * 12;
      topak(c, 200 + Math.cos(t) * r, 200 + Math.sin(t) * r, 11, 6.5, t + 1.57, k % 2 ? "#a9702c" : "#c08a3e", "#e8bd72", "#5e3a10", { golge: 2, n: 7, oyna: 0.02 });
    }
    daire(c, 200, 200, 144); c.fillStyle = "#6d4417"; c.fill();
    /* kırmızı çizgili bez */
    c.save(); c.translate(200, 200); c.rotate(0.62);
    golgeli(c, "rgba(30,8,0,.5)", 10, 3, 6, function () { c.fillStyle = "#e9e0cd"; c.fillRect(-124, -124, 248, 248); });
    c.fillStyle = "#9c2318";
    [-108, -92, 84, 100].forEach(function (v) { c.fillRect(v, -124, 8, 248); c.fillRect(-124, v, 248, 8); });
    c.restore();
    damla(c, 182, 188, 122, 100, 0.5, 0.07, 13); lavasYuzey(c, 182, 188, 122, 100);
    damla(c, 220, 224, 116, 92, -0.35, 0.09, 13); lavasYuzey(c, 220, 224, 116, 92);
    damla(c, 186, 232, 92, 66, 0.15, 0.1, 11); lavasYuzey(c, 186, 232, 92, 66);
  };

  CIZ.ayran = function (c) {
    golgeli(c, "rgba(20,6,0,.45)", 12, 6, 10, function () {
      c.lineWidth = 26; c.strokeStyle = "#8c4424"; c.beginPath(); c.arc(332, 200, 44, -1.9, 1.9); c.stroke();
    });
    c.lineWidth = 8; c.strokeStyle = "#f0ad74"; c.beginPath(); c.arc(330, 196, 46, -1.7, 1.4); c.stroke();
    golgeli(c, "rgba(20,6,0,.5)", 20, 8, 14, function () { daire(c, 190, 200, 160); c.fillStyle = "#8c4424"; c.fill(); });
    daire(c, 190, 200, 160); c.fillStyle = bakirRenk(c, 190, 200, 160); c.fill();
    cekic(c, 190, 200, 132, 152, 120);
    c.lineWidth = 6; c.strokeStyle = "rgba(255,232,204,.85)"; daire(c, 190, 200, 156); c.stroke();
    daire(c, 190, 200, 128); c.fillStyle = "#5c2612"; c.fill();
    daire(c, 190, 200, 122); c.fillStyle = radyal(c, 190, 200, 0, 126, [[0, "#ffffff"], [0.7, "#f4f2e9"], [1, "#cfcabb"]], 160, 165); c.fill();
    var i;
    for (i = 0; i < 330; i++) {
      var t = R() * TAU, u = i % 3 ? ara(78, 118) : ara(0, 104), x = 190 + Math.cos(t) * u, y = 200 + Math.sin(t) * u, b = ara(1.2, i % 9 ? 4.2 : 8);
      daire(c, x, y, b); c.fillStyle = radyal(c, x, y, 0, b, [[0, "rgba(255,255,255,.95)"], [0.75, "rgba(246,243,232,.6)"], [1, "rgba(170,160,128,.4)"]], x - b * 0.3, y - b * 0.3); c.fill();
    }
    c.lineWidth = 10; c.strokeStyle = "rgba(196,188,160,.35)"; c.lineCap = "round";
    c.beginPath(); c.arc(196, 206, 52, 0.3, 3.3); c.stroke(); c.beginPath(); c.arc(184, 192, 26, 3.4, 5.8); c.stroke();
    yaprak(c, 196, 190, 30, -0.6, "#4a8a26"); yaprak(c, 172, 214, 22, 2.3, "#5c9f2e");
  };

  CIZ.kayisi = function (c) {
    seramik(c, 186, 186, "#f7f4ee", "#efeae0", "#b96d3a");
    daire(c, 200, 200, 140); c.fillStyle = radyal(c, 200, 200, 30, 140, [[0, "rgba(232,140,10,.6)"], [0.82, "rgba(222,120,0,.4)"], [1, "rgba(222,120,0,0)"]]); c.fill();
    var yerler = [[200, 130], [268, 180], [242, 262], [158, 262], [132, 180], [200, 204]];
    yerler.forEach(function (p, i) {
      var a = Math.atan2(p[1] - 204, p[0] - 200) + (i === 5 ? 0.4 : 1.57);
      topak(c, p[0], p[1], 41, 36, a, "#d9670c", "#ffac34", "#7f2c00", { oyna: 0.05, parla: 0.65, golge: 12, benek: ["rgba(130,45,0,.28)", "rgba(255,190,80,.28)"], adet: 30, b0: 1, b1: 4 });
      topak(c, p[0] - 2, p[1] - 3, 23, 15, a, "#f6efdc", "#ffffff", "#c9bd9a", { oyna: 0.2, n: 9, golge: 7 });
      benek(c, p[0] - 2, p[1] - 3, 17, 11, ["#6f9a2b", "#a3c14a", "#46701a", "#c9b45c"], 30, 1.4, 3.6);
      parilti(c, p[0] - 20, p[1] - 18, 11, 6, -0.7, 0.9);
    });
    benek(c, 200, 200, 130, 130, ["#6f9a2b", "#95b63f"], 46, 1, 2.6);
  };

  /* bir kişilik servis: peçete, çatal, tabak, bıçak, kaşık, bardak */
  function metal(c, x0, x1) { return dogru(c, x0, 0, x1, 0, [[0, "#8f8a83"], [0.35, "#ffffff"], [0.55, "#cdc9c2"], [1, "#6f6a63"]]); }
  function sapli(c, x, y0, y1, ust) {
    golgeli(c, "rgba(20,6,0,.45)", 5, 3, 5, function () {
      c.fillStyle = metal(c, x - 11, x + 11);
      c.beginPath();
      c.moveTo(x - 4, y0); c.lineTo(x + 4, y0); c.quadraticCurveTo(x + 10, y1 - 10, x + 8, y1); c.quadraticCurveTo(x, y1 + 8, x - 8, y1); c.quadraticCurveTo(x - 10, y1 - 10, x - 4, y0);
      c.fill(); ust();
    });
  }
  CIZ.servis = function (c) {
    c.save(); c.translate(56, 214); c.rotate(-0.03);
    golgeli(c, "rgba(20,6,0,.4)", 7, 2, 5, function () { c.fillStyle = "#3f6b33"; c.fillRect(-36, -112, 72, 224); });
    c.fillStyle = "rgba(255,255,255,.12)"; c.fillRect(-36, -112, 36, 224);
    c.strokeStyle = "rgba(226,240,200,.55)"; c.lineWidth = 2; c.setLineDash([6, 5]); c.strokeRect(-29, -105, 58, 210); c.setLineDash([]);
    c.restore();
    sapli(c, 56, 170, 312, function () {
      c.fillStyle = metal(c, 40, 72);
      [-14, -5, 4, 13].forEach(function (d) { c.fillRect(56 + d - 3, 108, 5, 46); });
      c.beginPath(); c.moveTo(39, 148); c.quadraticCurveTo(56, 190, 73, 148); c.fill();
    });
    sapli(c, 320, 186, 312, function () {
      c.fillStyle = metal(c, 308, 334);
      c.beginPath(); c.moveTo(314, 200); c.lineTo(312, 112); c.quadraticCurveTo(336, 126, 328, 196); c.fill();
    });
    sapli(c, 362, 170, 312, function () {
      c.fillStyle = metal(c, 344, 380);
      c.beginPath(); c.ellipse(362, 146, 17, 30, 0, 0, TAU); c.fill();
      c.fillStyle = radyal(c, 362, 148, 0, 24, [[0, "#8d887f"], [1, "#e9e6df"]], 366, 156);
      c.beginPath(); c.ellipse(362, 146, 11, 22, 0, 0, TAU); c.fill();
    });
    golgeli(c, "rgba(20,6,0,.45)", 16, 6, 11, function () { daire(c, 188, 222, 112); c.fillStyle = "#f2efe8"; c.fill(); });
    daire(c, 188, 222, 112); c.fillStyle = dogru(c, 90, 120, 290, 320, [[0, "#ffffff"], [1, "#c9c4b9"]]); c.fill();
    c.lineWidth = 4; c.strokeStyle = "#b0622f"; daire(c, 188, 222, 106); c.stroke();
    daire(c, 188, 222, 80); c.fillStyle = dogru(c, 120, 150, 260, 300, [[0, "#d5d0c4"], [0.45, "#f4f1ea"], [1, "#fffdf8"]]); c.fill();
    c.lineWidth = 1.5; c.strokeStyle = "rgba(120,80,40,.3)"; daire(c, 188, 222, 80); c.stroke();
    /* su bardağı */
    golgeli(c, "rgba(20,6,0,.4)", 10, 10, 14, function () { daire(c, 322, 62, 42); c.fillStyle = "rgba(190,220,215,.22)"; c.fill(); });
    daire(c, 322, 62, 31); c.fillStyle = radyal(c, 322, 62, 0, 32, [[0, "rgba(190,225,225,.18)"], [1, "rgba(220,245,240,.45)"]]); c.fill();
    c.lineWidth = 4; c.strokeStyle = "rgba(235,250,246,.85)"; daire(c, 322, 62, 41); c.stroke();
    c.lineWidth = 1.5; c.strokeStyle = "rgba(255,255,255,.6)"; daire(c, 322, 62, 31); c.stroke();
    parilti(c, 304, 46, 16, 6, -0.75, 1); parilti(c, 338, 80, 12, 4, -0.75, 0.8);
  };

  var TOHUM = { kagit: 11, sis: 23, anali: 37, icli: 41, sarma: 53, patlican: 61, corba: 71, salata: 83, lavas: 97, ayran: 101, kayisi: 113, servis: 131 };
  var onbellek = {};
  function kaynak(ad) {
    if (onbellek[ad]) return onbellek[ad];
    var t = document.createElement("canvas"), px = 480;
    t.width = t.height = px;
    var c = t.getContext("2d");
    c._k = px / 440;
    /* kenarda kulp ve gölge payı: 400'lük çizim 440'lık alana oturur */
    c.setTransform(c._k, 0, 0, c._k, 20 * c._k, 20 * c._k);
    R = tohum(TOHUM[ad] || 7);
    CIZ[ad](c);
    R = Math.random;
    return (onbellek[ad] = t);
  }
  function tuval(ad, px) {
    var t = document.createElement("canvas");
    t.width = t.height = px || 480;
    t.getContext("2d").drawImage(kaynak(ad), 0, 0, t.width, t.height);
    t.setAttribute("aria-hidden", "true");
    return t;
  }

  /* ceviz masa tablası */
  function masa(tv, w, h, dpr) {
    tv.width = Math.round(w * dpr); tv.height = Math.round(h * dpr);
    var c = tv.getContext("2d");
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    R = tohum(5);
    var adet = Math.max(4, Math.round(h / 108)), y = 0, b = h / adet, i, k;
    for (i = 0; i < adet; i++, y += b) {
      var ton = ara(-4, 4);
      c.fillStyle = dogru(c, 0, y, w, y + b, [[0, "hsl(22,48%," + (22 + ton) + "%)"], [0.5, "hsl(20,50%," + (18 + ton) + "%)"], [1, "hsl(23,46%," + (21 + ton) + "%)"]]);
      c.fillRect(0, y, w, b + 1);
      c.save(); c.beginPath(); c.rect(0, y, w, b); c.clip();
      var bx = ara(0, w), by = y + ara(b * 0.25, b * 0.75), budak = R() > 0.45;
      for (k = 0; k < b / 2.6; k++) {
        var yy = y + ara(0, b), f = ara(0.004, 0.014), faz = R() * TAU, g = ara(1, 5);
        c.strokeStyle = sec(["rgba(12,4,0,.34)", "rgba(20,8,0,.22)", "rgba(190,120,62,.17)", "rgba(225,160,95,.1)"]);
        c.lineWidth = ara(0.5, 2.4);
        c.beginPath();
        for (var x = -10; x <= w + 10; x += 14) {
          var v = yy + Math.sin(x * f + faz) * g;
          if (budak) { var dx = (x - bx) / 70; v += (yy > by ? 1 : -1) * 13 * Math.exp(-dx * dx); }
          c[x < 0 ? "moveTo" : "lineTo"](x, v);
        }
        c.stroke();
      }
      if (budak) for (k = 5; k > 0; k--) { c.fillStyle = k % 2 ? "rgba(25,9,0,.55)" : "rgba(120,66,30,.3)"; c.beginPath(); c.ellipse(bx, by, k * 4.4, k * 1.9, 0, 0, TAU); c.fill(); }
      benek(c, w / 2, y + b / 2, w / 2 * 1.3, b / 2 * 1.3, ["rgba(10,3,0,.28)", "rgba(210,150,90,.13)"], w * b / 700, 0.5, 1.6);
      c.restore();
      c.fillStyle = "rgba(8,2,0,.75)"; c.fillRect(0, y - 1, w, 2);
      c.fillStyle = "rgba(230,165,100,.16)"; c.fillRect(0, y + 1, w, 1.2);
    }
    c.fillStyle = radyal(c, w * 0.32, h * 0.26, 0, Math.max(w, h) * 0.85, [[0, "rgba(255,200,130,.3)"], [0.45, "rgba(255,170,90,.06)"], [1, "rgba(15,3,0,.55)"]]);
    c.fillRect(0, 0, w, h);
    R = Math.random;
  }

  window.Cizim = { tuval: tuval, masa: masa };
})();
