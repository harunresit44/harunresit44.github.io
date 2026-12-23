/* "Salonunu kur" sahnesi. Canvas 2D, tek perspektif fonksiyonu.
   Katmanlar: oda (yalnız boyut, ışık ya da çiçek değişince çizilir), masalar (hazır çizimler),
   üstüne parıltılar ve ilk dans anı. Kare başına gölge, filtre ya da yeni geçiş üretilmez. */
(function () {
  "use strict";

  var TEMA = {
    altin: { isik: [255, 206, 128], duvar: "#3d0d15", duvarAcik: "#8c2533", golge: "#190407", tavan: "#130306", zemin: "#1d0a0a", zeminAcik: "#5a2c1b", ortu: "#f7ead2", ortuGolge: "#b8935f", metal: "#d9a84e", metalAcik: "#ffe7ad", yol: "#efe0c2" },
    gul: { isik: [255, 172, 186], duvar: "#4a1029", duvarAcik: "#a63a62", golge: "#1e0510", tavan: "#17040c", zemin: "#230a14", zeminAcik: "#64253a", ortu: "#fbe0e2", ortuGolge: "#bd7b8c", metal: "#d99a7c", metalAcik: "#ffdccb", yol: "#f6dcda" },
    buz: { isik: [172, 220, 255], duvar: "#0a2338", duvarAcik: "#24627f", golge: "#030c16", tavan: "#020a12", zemin: "#06121c", zeminAcik: "#1c3f55", ortu: "#eef6fb", ortuGolge: "#86a8bd", metal: "#b9cfda", metalAcik: "#f3fbff", yol: "#dcebf4" },
    orman: { isik: [233, 236, 158], duvar: "#0b2e20", duvarAcik: "#236247", golge: "#04120b", tavan: "#030e09", zemin: "#0c1a10", zeminAcik: "#394424", ortu: "#f0efdd", ortuGolge: "#939c72", metal: "#c9ab5a", metalAcik: "#f7e7a8", yol: "#e8e4c8" }
  };
  var CICEK = {
    beyaz: { renk: ["#fffdf6", "#f4e9d2", "#e7d5b0"], yaprak: ["#2f5a3a", "#4c7a50"] },
    sakayik: { renk: ["#ffd3dc", "#f49ab0", "#d9607f"], yaprak: ["#35603f", "#5d8a5a"] },
    kirmizi: { renk: ["#e0344a", "#b01229", "#7c0719"], yaprak: ["#1f4a2e", "#376640"] },
    papatya: { renk: ["#ffffff", "#f7f7ee", "#ffffff"], yaprak: ["#4f7f52", "#89ab7c"], goz: "#efb52c" }
  };

  var TAU = Math.PI * 2;
  function rgba(c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function sinir(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tuval(w, h) { var c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
  function rastgele(tohum) { return function () { tohum = (tohum * 16807) % 2147483647; return (tohum - 1) / 2147483646; }; }
  function koyult(hex, k) {
    var n = parseInt(hex.slice(1), 16);
    var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    function u(v) { return Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); }
    return "rgb(" + u(r) + "," + u(g) + "," + u(b) + ")";
  }
  function elips(g, x, y, rx, ry) { g.beginPath(); g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, TAU); }

  /* ---------- Hazır ışık çizimleri ---------- */
  function hale(renk, boy) {
    var c = tuval(boy, boy), g = c.getContext("2d"), r = boy / 2;
    var gr = g.createRadialGradient(r, r, 0, r, r, r);
    gr.addColorStop(0, rgba(renk, 1)); gr.addColorStop(.18, rgba(renk, .55)); gr.addColorStop(.5, rgba(renk, .14)); gr.addColorStop(1, rgba(renk, 0));
    g.fillStyle = gr; g.fillRect(0, 0, boy, boy);
    return c;
  }
  function yildiz() {
    var c = tuval(64, 64), g = c.getContext("2d");
    var gr = g.createRadialGradient(32, 32, 0, 32, 32, 12);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,240,210,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    g.fillStyle = "rgba(255,248,230,.85)";
    g.beginPath(); g.moveTo(32, 2); g.lineTo(34, 30); g.lineTo(62, 32); g.lineTo(34, 34); g.lineTo(32, 62); g.lineTo(30, 34); g.lineTo(2, 32); g.lineTo(30, 30); g.fill();
    return c;
  }
  function huzme(renk) {
    var c = tuval(128, 512), g = c.getContext("2d");
    for (var i = 0; i < 8; i++) {
      var w = 62 - i * 7;
      var gr = g.createLinearGradient(0, 0, 0, 512);
      gr.addColorStop(0, rgba(renk, .11)); gr.addColorStop(.7, rgba(renk, .045)); gr.addColorStop(1, rgba(renk, 0));
      g.fillStyle = gr; g.beginPath(); g.moveTo(61, 0); g.lineTo(67, 0); g.lineTo(64 + w, 512); g.lineTo(64 - w, 512); g.fill();
    }
    return c;
  }

  /* ---------- Çiçek demeti ---------- */
  function demet(g, x, y, r, cicek, tohum, adet) {
    var rnd = rastgele(tohum), i, a, d, px, py, s;
    for (i = 0; i < adet * 1.5; i++) {
      a = rnd() * TAU; d = (.55 + rnd() * .65) * r;
      px = x + Math.cos(a) * d; py = y + Math.sin(a) * d * .7;
      g.fillStyle = cicek.yaprak[i % 2];
      g.beginPath(); g.ellipse(px, py, r * .3, r * .11, a, 0, TAU); g.fill();
    }
    for (i = 0; i < adet; i++) {
      a = rnd() * TAU; d = Math.sqrt(rnd()) * r * .9;
      px = x + Math.cos(a) * d; py = y + Math.sin(a) * d * .68; s = r * (.22 + rnd() * .14);
      var renk = cicek.renk[i % 3];
      if (cicek.goz) {
        g.fillStyle = renk;
        for (var k = 0; k < 7; k++) { var b = k * TAU / 7 + i; g.beginPath(); g.ellipse(px + Math.cos(b) * s * .62, py + Math.sin(b) * s * .62, s * .55, s * .24, b, 0, TAU); g.fill(); }
        g.fillStyle = cicek.goz; elips(g, px, py, s * .34, s * .34); g.fill();
      } else {
        g.fillStyle = koyult(cicek.renk[2], -.18); elips(g, px, py + s * .16, s * 1.05, s * .98); g.fill();
        g.fillStyle = renk; elips(g, px, py, s, s * .92); g.fill();
        g.strokeStyle = koyult(cicek.renk[2], -.08); g.lineWidth = Math.max(.6, s * .14);
        g.beginPath(); g.arc(px, py, s * .58, .3, 4.1); g.stroke();
        g.beginPath(); g.arc(px + s * .06, py, s * .27, 3, 7.2); g.stroke();
        g.fillStyle = "rgba(255,255,255,.45)"; elips(g, px - s * .35, py - s * .4, s * .32, s * .2); g.fill();
      }
    }
  }

  function mum(g, x, y, h, w) {
    g.fillStyle = "#fbf0d8"; g.fillRect(x - w / 2, y - h, w, h);
    g.fillStyle = "rgba(120,70,20,.25)"; g.fillRect(x + w * .12, y - h, w * .38, h);
    var gr = g.createRadialGradient(x, y - h - w, 0, x, y - h - w, w * 3.4);
    gr.addColorStop(0, "rgba(255,225,150,.95)"); gr.addColorStop(.25, "rgba(255,180,80,.45)"); gr.addColorStop(1, "rgba(255,160,60,0)");
    g.fillStyle = gr; g.fillRect(x - w * 4, y - h - w * 5, w * 8, w * 8);
    g.fillStyle = "#fff6d8"; elips(g, x, y - h - w * .8, w * .32, w * .9); g.fill();
  }

  /* Altın tiffany sandalye. yon: sırtlığın masaya göre tarafı */
  function sandalye(g, x, y, s, t, onde) {
    var alt = y, otur = y - s * .46, ust = y - s * .98;
    g.strokeStyle = koyult(t.metal, onde ? -.05 : -.3); g.lineWidth = s * .045; g.lineCap = "round";
    g.beginPath();
    g.moveTo(x - s * .2, alt); g.lineTo(x - s * .19, otur); g.moveTo(x + s * .2, alt); g.lineTo(x + s * .19, otur);
    g.moveTo(x - s * .19, otur); g.lineTo(x - s * .18, ust); g.moveTo(x + s * .19, otur); g.lineTo(x + s * .18, ust);
    g.moveTo(x - s * .2, alt - s * .16); g.lineTo(x + s * .2, alt - s * .16);
    g.stroke();
    g.lineWidth = s * .03; g.beginPath();
    for (var i = -1; i <= 1; i++) { g.moveTo(x + i * s * .08, otur - s * .08); g.lineTo(x + i * s * .08, ust + s * .06); }
    g.moveTo(x - s * .18, ust + s * .06); g.quadraticCurveTo(x, ust - s * .06, x + s * .18, ust + s * .06);
    g.moveTo(x - s * .18, otur - s * .1); g.lineTo(x + s * .18, otur - s * .1);
    g.stroke();
    g.strokeStyle = t.metalAcik; g.lineWidth = s * .016; g.beginPath();
    g.moveTo(x - s * .18, ust + s * .05); g.quadraticCurveTo(x, ust - s * .065, x + s * .18, ust + s * .05); g.stroke();
    g.fillStyle = koyult(t.ortu, onde ? -.06 : -.3); elips(g, x, otur, s * .23, s * .085); g.fill();
  }

  /* ---------- Yuvarlak masa çizimi. oran: elipsin basıklığı ---------- */
  function masaCiz(t, cicek, oran) {
    var R = 92, W = 300, ustY = 175, H = Math.round(ustY + R * .95 + R * oran + 38);
    var c = tuval(W, H), g = c.getContext("2d"), cx = W / 2;
    var yer = ustY + R * .84, i, a;
    var gr = g.createRadialGradient(cx, yer, R * .2, cx, yer, R * 1.5);
    gr.addColorStop(0, "rgba(0,0,0,.6)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.save(); g.translate(cx, yer); g.scale(1, oran); g.translate(-cx, -yer); g.fillStyle = gr; elips(g, cx, yer, R * 1.5, R * 1.5); g.fill(); g.restore();

    var sandalyeler = [];
    for (i = 0; i < 10; i++) {
      a = i * TAU / 10 + .31;
      sandalyeler.push({ x: cx + Math.cos(a) * R * 1.22, s: Math.sin(a) });
    }
    sandalyeler.sort(function (p, q) { return p.s - q.s; });
    function sandalyeCiz(p) { sandalye(g, p.x, yer + p.s * R * 1.2 * oran, R * .9, t, p.s > 0); }
    sandalyeler.filter(function (p) { return p.s <= .1; }).forEach(sandalyeCiz);

    /* etek */
    gr = g.createLinearGradient(cx - R, 0, cx + R, 0);
    gr.addColorStop(0, koyult(t.ortuGolge, -.35)); gr.addColorStop(.28, t.ortu); gr.addColorStop(.62, t.ortuGolge); gr.addColorStop(1, koyult(t.ortuGolge, -.5));
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(cx - R, ustY);
    g.lineTo(cx - R * 1.04, yer);
    for (i = 0; i <= 12; i++) {
      a = Math.PI - i * Math.PI / 12;
      var px = cx + Math.cos(a) * R * 1.04, py = yer + Math.sin(a) * R * 1.04 * oran;
      var oa = Math.PI - (i - .5) * Math.PI / 12;
      if (i) g.quadraticCurveTo(cx + Math.cos(oa) * R * 1.08, yer + Math.sin(oa) * R * 1.08 * oran + 7, px, py);
    }
    g.lineTo(cx + R, ustY);
    g.ellipse(cx, ustY, R, R * oran, 0, 0, Math.PI);
    g.fill();
    for (i = 1; i < 12; i++) {
      a = Math.PI - i * Math.PI / 12;
      g.strokeStyle = i % 2 ? "rgba(60,25,10,.22)" : "rgba(255,255,255,.28)"; g.lineWidth = i % 2 ? 4 : 2.5;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * R * .96, ustY + Math.sin(a) * R * oran + 6);
      g.quadraticCurveTo(cx + Math.cos(a) * R * .98, (ustY + yer) / 2 + Math.sin(a) * R * oran, cx + Math.cos(a) * R * 1.04, yer + Math.sin(a) * R * 1.04 * oran);
      g.stroke();
    }
    /* üst */
    gr = g.createRadialGradient(cx, ustY - R * oran * .2, 4, cx, ustY, R);
    gr.addColorStop(0, "#fffdf4"); gr.addColorStop(.7, t.ortu); gr.addColorStop(1, koyult(t.ortu, -.14));
    g.fillStyle = gr; elips(g, cx, ustY, R, R * oran); g.fill();
    g.strokeStyle = t.metal; g.lineWidth = 2.4; elips(g, cx, ustY, R * .995, R * oran * .995); g.stroke();
    for (i = 0; i < 10; i++) {
      a = i * TAU / 10 + .31;
      var tx = cx + Math.cos(a) * R * .74, ty = ustY + Math.sin(a) * R * oran * .74;
      g.fillStyle = t.metal; elips(g, tx, ty, 13, 13 * oran); g.fill();
      g.fillStyle = "#fffaf0"; elips(g, tx, ty, 10, 10 * oran); g.fill();
      var bx = cx + Math.cos(a + .2) * R * .6, by = ustY + Math.sin(a + .2) * R * oran * .6;
      g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(bx, by); g.lineTo(bx, by - 9); g.stroke();
      g.fillStyle = "rgba(255,235,200,.55)"; elips(g, bx, by - 13, 3.6, 5.5); g.fill(); g.stroke();
    }
    /* orta süs: ince ayaklı vazo, demet ve mumlar */
    mum(g, cx - 34, ustY + 3, 30, 6);
    mum(g, cx + 36, ustY + 1, 40, 6);
    g.fillStyle = t.metal; elips(g, cx, ustY + 4, 17, 17 * oran); g.fill();
    g.fillRect(cx - 2.6, ustY - 62, 5.2, 66);
    g.fillStyle = t.metalAcik; g.fillRect(cx - 2.6, ustY - 62, 1.8, 66);
    g.fillStyle = t.metal; g.beginPath(); g.moveTo(cx - 16, ustY - 70); g.quadraticCurveTo(cx, ustY - 48, cx + 16, ustY - 70); g.fill();
    demet(g, cx, ustY - 92, 37, cicek, 11, 26);
    mum(g, cx - 13, ustY + 16, 20, 6);
    mum(g, cx + 17, ustY + 18, 14, 6);

    sandalyeler.filter(function (p) { return p.s > .1; }).forEach(sandalyeCiz);
    return { c: c, cx: cx, yer: yer, R: R, oran: oran, mumY: ustY - 30 };
  }

  function Salon(tuvalim) {
    var g = tuvalim.getContext("2d");
    var W = 0, H = 0, dpr = 1, kam, dikey = false;
    var durum = { davetli: 250, masaBasi: 10, isik: "altin", duzen: "sira", cicek: "beyaz", kis: false };
    var oda = null, eskiOda = null, gecis = 1, sprite = null, eskiSprite = null;
    var masalar = [], yuvalar = {}, parilti = [], lambalar = [];
    var katman = null, katmanHazir = false, hareketli = true;
    var kis = 0, saat = 0, son = 0, calisiyor = false, gorunur = true, istek = 0;
    var azalt = window.matchMedia("(prefers-reduced-motion: reduce)");
    var onbellek = {};
    var yil = yildiz(), sicak = hale([255, 190, 100], 128), beyazHale = hale([255, 244, 224], 128), sis = hale([200, 205, 230], 256);
    var isikHale, isikHuzme, spotHuzme = huzme([255, 244, 224]), pembeHuzme = huzme([255, 190, 200]);
    var pist;

    function P(x, y, z) { return [W / 2 + kam.f * x / z, kam.hy + kam.f * (kam.yuk - y) / z]; }
    function olcek(z) { return kam.f / z; }

    function kamera() {
      dikey = W / H < 1.2;
      if (dikey) {
        kam = { f: Math.min(W * 1.29, H * 1.08), hy: H * .235, yuk: 12, R: 9.6, T: 14, zb: 41, zs: 36, yakin: 17, uzak: 34.6, masa: .74,
          sutun: [1.65, 3.4, 5.15, 6.9], sira: 2.1, pistZ: 32.6, pistR: 2.5 };
      } else {
        kam = { f: Math.min(W * .6, H * 1.4), hy: H * .28, yuk: 7.6, R: 15, T: 10.8, zb: 39, zs: 33.5, yakin: 15.6, uzak: 30.2, masa: .92,
          sutun: [2.6, 4.95, 7.3, 9.65, 12], sira: 2.5, pistZ: 27.6, pistR: 3.7 };
      }
      pist = { x: 0, z: kam.pistZ, r: kam.pistR };
    }

    /* ---------- Masa yerleri ---------- */
    function yuvaKur() {
      var sira = [], hilal = [], uzun = [];
      var z, i, x;
      for (i = 0; i < kam.sutun.length; i++) {
        x = kam.sutun[i];
        for (z = kam.yakin; z <= kam.uzak + .01; z += kam.sira) {
          if (Math.hypot(x, z - pist.z) < pist.r + 1.05) continue;
          sira.push({ x: x, z: z, p: x * (dikey ? 1.5 : .9) + Math.abs(z - (dikey ? 22 : 20)) });
          uzun.push({ x: x, z: z, p: i * 100 + Math.abs(z - (dikey ? 23 : 21)) });
        }
      }
      /* pist çevresi: piste bakan yaylar, yetmezse aralık sıkılaşır */
      var ara = dikey ? 2.15 : 2.6;
      var yz = dikey ? 1.42 : 1.08; /* dar ekranda yaylar derine uzar */
      while (ara > 1.5) {
        hilal = [];
        for (var k = 0, r = pist.r + 2; r < 24; k++, r += ara * .96) {
          var a = Math.asin(Math.min(1, (kam.sutun[0] + .1) / r)) + (k % 2) * ara * .28 / r;
          for (; a < 2.2; a += ara / r) {
            var hx = r * Math.sin(a), hz = pist.z - r * Math.cos(a) * yz;
            if (hx > kam.sutun[kam.sutun.length - 1] + .3 || hz < kam.yakin - .5 || hz > kam.uzak + .3) continue;
            hilal.push({ x: hx, z: hz, p: r * 10 + a });
          }
        }
        if (hilal.length >= 30) break;
        ara -= .08;
      }
      function sirala(l) { l.sort(function (a, b) { return a.p - b.p; }); return l; }
      yuvalar = { sira: sirala(sira), hilal: sirala(hilal), uzun: sirala(uzun) };
    }

    function hedefle(aninda) {
      var n = Math.min(60, Math.ceil(durum.davetli / durum.masaBasi));
      var liste = yuvalar[durum.duzen];
      while (masalar.length < 60) masalar.push({ x: 0, z: 20, a: 0, ha: 0, hx: 0, hz: 20, u: 0, gec: 0 });
      var yeni = 0;
      for (var i = 0; i < 60; i++) {
        var m = masalar[i], taraf = i % 2 ? 1 : -1, y = liste[(i >> 1) % liste.length];
        m.hx = y.x * taraf; m.hz = y.z;
        var acik = i < n ? 1 : 0;
        if (acik && !m.ha) { m.gec = yeni++ * .028; if (m.a < .02) { m.x = m.hx; m.z = m.hz; } }
        m.ha = acik;
        if (aninda) { m.x = m.hx; m.z = m.hz; m.a = m.ha; m.gec = 0; m.u = durum.duzen === "uzun" ? 1 : 0; }
      }
    }

    /* ---------- Oda katmanı ---------- */
    function cokgen(o, nokta, dolgu) {
      o.beginPath();
      for (var i = 0; i < nokta.length; i++) { var p = P(nokta[i][0], nokta[i][1], nokta[i][2]); if (i) o.lineTo(p[0], p[1]); else o.moveTo(p[0], p[1]); }
      if (dolgu) { o.closePath(); o.fillStyle = dolgu; o.fill(); }
    }
    function cizgi(o, nokta, renk, kalin) { cokgen(o, nokta); o.strokeStyle = renk; o.lineWidth = kalin; o.stroke(); }
    function ekle(o, resim, x, y, w, h, a) { o.globalAlpha = a; o.drawImage(resim, x - w / 2, y - h / 2, w, h); o.globalAlpha = 1; }

    function avizeResmi(t) {
      var c = tuval(420, 460), o = c.getContext("2d"), cx = 210, i, k;
      o.globalCompositeOperation = "lighter";
      ekle(o, isikHale, cx, 250, 420, 360, .55);
      o.globalCompositeOperation = "source-over";
      o.strokeStyle = t.metal; o.lineWidth = 4; o.beginPath(); o.moveTo(cx, 0); o.lineTo(cx, 300); o.stroke();
      var kat = [[150, 130, 6], [118, 232, 10], [64, 160, 5]];
      [kat[2], kat[0], kat[1]].forEach(function (kk, no) {
        var y = kk[1] + (no === 2 ? 40 : 0), r = no === 2 ? 185 : kk[0], adet = no === 2 ? 9 : kk[2];
        if (no === 2) y = 250;
        for (i = 0; i < adet; i++) {
          var u = i / (adet - 1) * 2 - 1, x = cx + u * r, ay = y + (1 - u * u) * 26;
          o.strokeStyle = t.metal; o.lineWidth = 3; o.beginPath(); o.moveTo(cx, y - 24); o.bezierCurveTo(cx + u * r * .2, y + 54, x - u * 26, ay + 36, x, ay); o.stroke();
          o.strokeStyle = t.metalAcik; o.lineWidth = 1; o.stroke();
          o.fillStyle = t.metal; elips(o, x, ay + 1, 9, 3.5); o.fill();
          mum(o, x, ay, 18, 5);
          o.fillStyle = "rgba(255,252,240,.85)";
          for (k = 1; k < 5; k++) { elips(o, x, ay + 4 + k * 9, 1.8 + (k === 4 ? 2 : 0), 3 + (k === 4 ? 3 : 0)); o.fill(); }
        }
        /* kristal dizileri */
        o.fillStyle = "rgba(255,246,222,.7)";
        for (i = 0; i < adet - 1; i++) {
          var u1 = i / (adet - 1) * 2 - 1, u2 = (i + 1) / (adet - 1) * 2 - 1;
          for (k = 1; k < 9; k++) {
            var s = k / 9, uu = u1 + (u2 - u1) * s;
            elips(o, cx + uu * r, y + (1 - uu * uu) * 26 + 12 + Math.sin(s * Math.PI) * 26, 2.2, 2.6); o.fill();
          }
        }
      });
      for (k = 0; k < 11; k++) { o.fillStyle = "rgba(255,248,230," + (.95 - k * .04) + ")"; elips(o, cx, 306 + k * 9, 9 - Math.abs(k - 3) * 1.1, 4); o.fill(); }
      o.fillStyle = t.metalAcik; elips(o, cx, 408, 9, 13); o.fill();
      return c;
    }

    function odaCiz() {
      var t = TEMA[durum.isik], cicek = CICEK[durum.cicek], L = t.isik;
      isikHale = onbellek["h" + durum.isik] || (onbellek["h" + durum.isik] = hale(L, 128));
      var c = tuval(W * dpr, H * dpr), o = c.getContext("2d");
      o.scale(dpr, dpr);
      var R = kam.R, T = kam.T, zb = kam.zb, z0 = kam.f * kam.yuk / (H * 1.3 - kam.hy), i, x, y, z, p, q, gr, s;
      z0 = Math.min(z0, kam.yakin * .6);
      var rnd = rastgele(7);
      parilti = []; lambalar = [];

      /* tavan */
      o.fillStyle = t.tavan; o.fillRect(0, 0, W, H);
      o.globalCompositeOperation = "lighter";
      ekle(o, isikHale, W / 2, P(0, T, zb)[1], W * 1.1, H * .7, .28);
      o.globalCompositeOperation = "source-over";
      for (z = zb; z > z0; z -= 4) cizgi(o, [[-R, T, z], [R, T, z]], rgba(L, .11), Math.max(1, olcek(z) * .12));
      for (x = -R; x <= R + .1; x += R / 3) cizgi(o, [[x, T, z0], [x, T, zb]], rgba(L, .09), 1.5);

      /* arka duvar: kadife perde */
      cokgen(o, [[-R, 0, zb], [R, 0, zb], [R, T, zb], [-R, T, zb]], t.duvar);
      var pile = dikey ? 30 : 40;
      for (i = 0; i < pile; i++) {
        var x1 = -R + i * 2 * R / pile, x2 = x1 + 2 * R / pile;
        p = P(x1, T, zb); q = P(x2, 0, zb);
        gr = o.createLinearGradient(p[0], 0, q[0], 0);
        gr.addColorStop(0, t.golge); gr.addColorStop(.45, t.duvarAcik); gr.addColorStop(.6, t.duvar); gr.addColorStop(1, t.golge);
        o.fillStyle = gr; o.fillRect(p[0], p[1], q[0] - p[0] + .6, q[1] - p[1]);
      }
      p = P(0, T, zb); q = P(0, 0, zb);
      gr = o.createLinearGradient(0, p[1], 0, q[1]);
      gr.addColorStop(0, "rgba(0,0,0,.65)"); gr.addColorStop(.4, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,.25)");
      o.fillStyle = gr; o.fillRect(P(-R, 0, zb)[0], p[1], P(R, 0, zb)[0] - P(-R, 0, zb)[0], q[1] - p[1]);
      o.globalCompositeOperation = "lighter";
      for (x = -R + 1.2; x < R; x += dikey ? 2.6 : 3) {
        if (Math.abs(x) < (dikey ? 4.4 : 5.8)) continue;
        p = P(x, 0, zb - .2);
        s = olcek(zb);
        o.globalAlpha = .75; o.drawImage(spotHuzme, p[0] - s * 1.5, p[1], s * 3, -s * T * .85);
        /* yukarı vuran ışık */
        o.save(); o.translate(p[0], p[1]); o.scale(1, -1); o.globalAlpha = .9; o.drawImage(huzme(L), -s * 1.6, 0, s * 3.2, s * T * .8); o.restore();
        ekle(o, isikHale, p[0], p[1] - s * .3, s * 2.4, s * 2.4, .9);
      }
      o.globalCompositeOperation = "source-over";

      /* sahne kemeri ve ışık perdesi */
      var ag = dikey ? 4.1 : 5.4, ah = T * .5, tepe = Math.min(T - .9, ah + ag * .8);
      function kemer(gen, ek) {
        var l = [[-gen, 0, zb]];
        for (var k = 0; k <= 24; k++) { var a = Math.PI - k * Math.PI / 24; l.push([Math.cos(a) * gen, ah + Math.sin(a) * (tepe - ah + ek), zb]); }
        l.push([gen, 0, zb]);
        return l;
      }
      p = P(0, ah, zb); s = olcek(zb);
      gr = o.createRadialGradient(p[0], p[1] + s * 2, 0, p[0], p[1] + s * 2, s * ag * 1.7);
      gr.addColorStop(0, rgba(L, .95)); gr.addColorStop(.35, rgba(L, .45)); gr.addColorStop(1, rgba(L, .04));
      cokgen(o, kemer(ag, 0), t.golge);
      cokgen(o, kemer(ag, 0), gr);
      o.globalCompositeOperation = "lighter";
      var tel = dikey ? 17 : 25;
      for (i = 1; i < tel; i++) {
        x = -ag + i * 2 * ag / tel;
        var ust = ah + Math.sqrt(Math.max(0, 1 - (x / ag) * (x / ag))) * (tepe - ah) - .25;
        cizgi(o, [[x, 1.2, zb], [x, ust, zb]], "rgba(255,240,215,.16)", 1);
        for (y = 1.4 + rnd() * .5; y < ust; y += .42 + rnd() * .3) {
          p = P(x, y, zb);
          ekle(o, beyazHale, p[0], p[1], s * .34, s * .34, .55 + rnd() * .45);
          if (rnd() < .07) parilti.push({ x: p[0], y: p[1], s: s * .7, f: rnd() * TAU, h: .8 + rnd() * 1.6 });
        }
      }
      o.globalCompositeOperation = "source-over";
      cizgi(o, kemer(ag, 0), t.metal, Math.max(2, s * .28));
      cizgi(o, kemer(ag, 0), t.metalAcik, Math.max(1, s * .08));
      cizgi(o, kemer(ag + .55, .5), t.metal, Math.max(1, s * .09));

      /* yan duvarlar */
      [-1, 1].forEach(function (yon) {
        var X = yon * R;
        var a = P(X, 0, zb), b = P(X, 0, z0);
        gr = o.createLinearGradient(a[0], 0, b[0], 0);
        gr.addColorStop(0, t.duvar); gr.addColorStop(1, t.golge);
        cokgen(o, [[X, 0, zb], [X, T, zb], [X, T, z0], [X, 0, z0]], gr);
        for (z = zb - 3.6; z > z0 + 1; z -= 4.6) {
          var l = [[X, 0, z - 1.5]], k;
          for (k = 0; k <= 16; k++) { var an = Math.PI - k * Math.PI / 16; l.push([X, T * .56 + Math.sin(an) * 1.7, z - Math.cos(an) * -1.5]); }
          l.push([X, 0, z + 1.5]);
          p = P(X, T * .75, z);
          gr = o.createLinearGradient(0, p[1], 0, P(X, 0, z)[1]);
          gr.addColorStop(0, rgba(L, .5)); gr.addColorStop(.5, rgba(L, .14)); gr.addColorStop(1, rgba(L, .03));
          cokgen(o, l, t.golge); cokgen(o, l, gr);
          cizgi(o, l, t.metal, Math.max(1, olcek(z) * .08));
          /* toplanmış perdeler */
          [-1, 1].forEach(function (k2) {
            cokgen(o, [[X, 0, z + k2 * 1.55], [X, T * .72, z + k2 * 1.55], [X, T * .72, z + k2 * .2], [X, T * .42, z + k2 * 1.1], [X, T * .28, z + k2 * 1.2], [X, 0, z + k2 * .8]], t.duvarAcik);
            cizgi(o, [[X, T * .72, z + k2 * .7], [X, T * .3, z + k2 * 1.3], [X, 0, z + k2 * 1.15]], t.golge, Math.max(1, olcek(z) * .12));
            cizgi(o, [[X, T * .3, z + k2 * 1.15], [X, T * .3, z + k2 * 1.6]], t.metalAcik, Math.max(1, olcek(z) * .1));
          });
          /* aplik */
          var az = z - 2.3;
          if (az > z0) {
            cizgi(o, [[X, 0, az], [X, T, az]], rgba(L, .16), Math.max(1, olcek(az) * .25));
            p = P(X * .985, T * .42, az); s = olcek(az);
            o.globalCompositeOperation = "lighter";
            ekle(o, isikHale, p[0], p[1], s * 3.4, s * 5, .85);
            ekle(o, beyazHale, p[0], p[1], s * .7, s * .7, 1);
            o.globalCompositeOperation = "source-over";
            lambalar.push({ x: X * .985, y: T * .42, z: az, g: .6 });
          }
        }
        cizgi(o, [[X, T * .9, z0], [X, T * .9, zb]], t.metal, 2);
        cizgi(o, [[X, .25, z0], [X, .25, zb]], rgba(L, .35), 1.5);
      });
      cizgi(o, [[-R, T * .9, zb], [R, T * .9, zb]], t.metal, 1.5);

      /* zemin */
      p = P(0, 0, zb);
      gr = o.createLinearGradient(0, p[1], 0, H);
      gr.addColorStop(0, t.zeminAcik); gr.addColorStop(.35, t.zemin); gr.addColorStop(1, t.golge);
      cokgen(o, [[-R, 0, zb], [R, 0, zb], [R, 0, z0], [-R, 0, z0]], gr);
      for (x = -R; x <= R; x += 1.5) cizgi(o, [[x, 0, z0], [x, 0, zb]], "rgba(255,255,255,.045)", 1);
      for (z = zb; z > z0; z -= 2) cizgi(o, [[-R, 0, z], [R, 0, z]], "rgba(0,0,0,.2)", 1);

      /* gelin yolu */
      var yg = dikey ? .85 : 1.15, bit = pist.z - pist.r;
      p = P(0, 0, bit);
      gr = o.createLinearGradient(0, p[1], 0, H);
      gr.addColorStop(0, t.yol); gr.addColorStop(1, koyult(t.ortuGolge, -.3));
      cokgen(o, [[-yg, 0, bit], [yg, 0, bit], [yg, 0, z0], [-yg, 0, z0]], gr);
      [-1, 1].forEach(function (k) {
        cizgi(o, [[k * yg * .86, 0, bit], [k * yg * .86, 0, z0]], t.metal, 2);
        for (z = bit - .6; z > z0; z -= 1.9) {
          p = P(k * (yg + .28), 0, z); s = olcek(z);
          demet(o, p[0], p[1] - s * .16, s * .26, cicek, 3 + Math.round(z), 9);
          mum(o, p[0] + k * s * .02, p[1] - s * .1, s * .5, Math.max(1.4, s * .08));
          o.globalCompositeOperation = "lighter"; ekle(o, sicak, p[0], p[1], s * 1.8, s * .8, .5); o.globalCompositeOperation = "source-over";
          lambalar.push({ x: k * (yg + .28), y: .68, z: z, g: .35 });
        }
      });
      for (i = 0; i < 260; i++) {
        z = z0 + rnd() * (bit - z0); x = (rnd() - .5) * yg * 1.6;
        p = P(x, 0, z); s = olcek(z);
        o.fillStyle = cicek.renk[i % 3];
        o.beginPath(); o.ellipse(p[0], p[1], s * .075, s * .03, rnd() * 3, 0, TAU); o.fill();
      }

      /* sahne platformu */
      var sg = dikey ? 6 : 8.4, zs = kam.zs;
      cokgen(o, [[-sg, .9, zb], [sg, .9, zb], [sg, .9, zs], [-sg, .9, zs]], koyult(t.duvarAcik, -.45));
      cokgen(o, [[-sg, .9, zs], [sg, .9, zs], [sg, 0, zs], [-sg, 0, zs]], t.golge);
      cizgi(o, [[-sg, .9, zs], [sg, .9, zs]], t.metalAcik, 2);
      cizgi(o, [[-sg, .12, zs], [sg, .12, zs]], rgba(L, .9), 2);
      [[.6, .9], [.3, 1.8]].forEach(function (b, n) {
        var zz = zs - b[1] + .9;
        zz = zs - (n + 1) * .55;
        cokgen(o, [[-2.6 - n * .5, b[0], zz + .55], [2.6 + n * .5, b[0], zz + .55], [2.6 + n * .5, b[0], zz], [-2.6 - n * .5, b[0], zz]], koyult(t.ortuGolge, -.2));
        cokgen(o, [[-2.6 - n * .5, b[0], zz], [2.6 + n * .5, b[0], zz], [2.6 + n * .5, b[0] - .3, zz], [-2.6 - n * .5, b[0] - .3, zz]], koyult(t.ortuGolge, -.55));
        cizgi(o, [[-2.6 - n * .5, b[0], zz], [2.6 + n * .5, b[0], zz]], rgba(L, .9), 1.5);
      });

      /* gelin ve damat koltukları, nikâh masası */
      var zm = zs + 2.4;
      s = olcek(zm);
      [-.85, .85].forEach(function (kx) {
        p = P(kx, .9, zm + .6);
        o.fillStyle = t.metal;
        o.beginPath(); o.moveTo(p[0] - s * .55, p[1]); o.lineTo(p[0] - s * .55, p[1] - s * 1.55); o.quadraticCurveTo(p[0], p[1] - s * 2.35, p[0] + s * .55, p[1] - s * 1.55); o.lineTo(p[0] + s * .55, p[1]); o.fill();
        o.fillStyle = t.ortu;
        o.beginPath(); o.moveTo(p[0] - s * .4, p[1]); o.lineTo(p[0] - s * .4, p[1] - s * 1.5); o.quadraticCurveTo(p[0], p[1] - s * 2.08, p[0] + s * .4, p[1] - s * 1.5); o.lineTo(p[0] + s * .4, p[1]); o.fill();
      });
      p = P(-2.2, 1.85, zm); q = P(2.2, .9, zm);
      gr = o.createLinearGradient(0, p[1], 0, q[1]); gr.addColorStop(0, t.ortu); gr.addColorStop(1, t.ortuGolge);
      o.fillStyle = gr; o.fillRect(p[0], p[1], q[0] - p[0], q[1] - p[1]);
      for (x = p[0]; x < q[0]; x += s * .28) { o.fillStyle = "rgba(90,50,20,.16)"; o.fillRect(x, p[1] + s * .08, s * .08, q[1] - p[1] - s * .08); }
      o.fillStyle = t.metal; o.fillRect(p[0], p[1], q[0] - p[0], Math.max(1, s * .07));
      for (i = -5; i <= 5; i++) demet(o, W / 2 + i * s * .38, p[1] - s * .02 + Math.abs(i % 2) * s * .06, s * .24, cicek, 40 + i, 9);
      mum(o, p[0] + s * .25, p[1], s * .65, s * .09); mum(o, q[0] - s * .25, p[1], s * .65, s * .09);

      /* sahnede çiçek kemeri ve iki yanda ayaklı demetler */
      s = olcek(zb - .6);
      for (i = 0; i <= 46; i++) {
        var a = Math.PI - i * Math.PI / 46;
        var yan = Math.abs(Math.cos(a));
        p = P(Math.cos(a) * (ag + .1), ah + Math.sin(a) * (tepe - ah + .1), zb - .5);
        demet(o, p[0], p[1], s * (.4 + yan * .34 + rnd() * .18), cicek, 90 + i, 9);
      }
      for (y = ah - .4; y > .9; y -= .55) [-1, 1].forEach(function (k) {
        var yy = P(k * (ag + .1 + rnd() * .2), y, zb - .5);
        demet(o, yy[0], yy[1], s * (.35 + (ah - y) * .07), cicek, 150 + Math.round(y * 9) + k, 9);
      });
      [-1, 1].forEach(function (k) {
        [sg - .7, sg - 2].forEach(function (kx, n) {
          var taban = P(k * kx, .9, zs + 1 + n), boy = olcek(zs + 1 + n);
          o.fillStyle = t.metal; o.fillRect(taban[0] - boy * .06, taban[1] - boy * (2.2 - n * .6), boy * .12, boy * (2.2 - n * .6));
          elips(o, taban[0], taban[1], boy * .3, boy * .08); o.fill();
          demet(o, taban[0], taban[1] - boy * (2.5 - n * .6), boy * .7, cicek, 200 + n + k, 26);
        });
      });

      /* dans pisti */
      var ring = function (r, y) { var l = []; for (var k = 0; k < 48; k++) l.push([Math.cos(k * TAU / 48) * r, y || 0, pist.z + Math.sin(k * TAU / 48) * r]); return l; };
      p = P(0, 0, pist.z + pist.r); q = P(0, 0, pist.z - pist.r);
      gr = o.createLinearGradient(0, p[1], 0, q[1]);
      gr.addColorStop(0, koyult(t.ortuGolge, -.15)); gr.addColorStop(.5, t.ortu); gr.addColorStop(1, t.ortuGolge);
      cokgen(o, ring(pist.r + .22), t.metal);
      cokgen(o, ring(pist.r), gr);
      o.save();
      cokgen(o, ring(pist.r)); o.clip();
      o.globalCompositeOperation = "lighter";
      p = P(0, 0, pist.z); s = olcek(pist.z);
      ekle(o, isikHale, p[0], p[1], s * pist.r * 2.2, s * pist.r, .5);
      [-ag * .7, 0, ag * .7].forEach(function (kx) { var v = P(kx, 0, pist.z + pist.r * .4); ekle(o, beyazHale, v[0], v[1], s * .8, s * 2.6, .5); });
      o.restore();
      cizgi(o, ring(pist.r * .82).concat([[pist.r * .82, 0, pist.z]]), t.metal, 1.5);
      o.save();
      o.translate(p[0], p[1]); o.scale(1, kam.yuk / pist.z * 1.15);
      o.fillStyle = koyult(t.metal, -.3); o.textAlign = "center"; o.textBaseline = "middle";
      o.font = "400 " + Math.round(s * pist.r * .9) + "px Spectral, serif";
      o.fillText("A & D", 0, 0);
      o.restore();

      /* parlak zeminde yansımalar */
      var avize = avizeResmi(t);
      var avizeler = dikey
        ? [[-5.4, T - 1.7, 27, 4.8], [5.4, T - 1.7, 27, 4.8], [0, T - 1.3, 37, 4]]
        : [[-9.9, T - 1.9, 18.5, 4.2], [9.9, T - 1.9, 18.5, 4.2], [-11.2, T - 1.7, 28, 3.6], [11.2, T - 1.7, 28, 3.6]];
      o.globalCompositeOperation = "lighter";
      avizeler.forEach(function (v) {
        var a = P(v[0], 0, v[2] - 1), s2 = olcek(v[2]);
        ekle(o, isikHale, a[0], Math.min(H - 20, a[1]), s2 * v[3] * 1.1, s2 * v[3] * 2.6, .42);
        ekle(o, beyazHale, a[0], Math.min(H - 20, a[1]), s2 * .7, s2 * v[3] * 1.3, .3);
      });
      for (i = -3; i <= 3; i++) { p = P(i * ag / 3.4, 0, zs - 1.8); ekle(o, isikHale, p[0], p[1], olcek(zs) * 1.1, olcek(zs) * 4, .45); }
      o.globalCompositeOperation = "source-over";

      /* ışık dizileri */
      var diziler = dikey ? [24, 30, 36] : [17, 22, 27, 32];
      diziler.forEach(function (dz) {
        var nokta = [];
        for (var k = 0; k <= 34; k++) {
          var u = k / 17 - 1, yu = T - .15 - (1 - Math.pow(Math.abs(u) * 2 - 1, 2)) * 1.25;
          nokta.push([u * R, yu, dz]);
        }
        cizgi(o, nokta, "rgba(0,0,0,.45)", 1);
        o.globalCompositeOperation = "lighter";
        nokta.forEach(function (n, k) {
          var v = P(n[0], n[1], n[2]), s2 = olcek(dz);
          ekle(o, isikHale, v[0], v[1], s2 * .75, s2 * .75, .9);
          ekle(o, beyazHale, v[0], v[1], s2 * .2, s2 * .2, 1);
          if (k % 5 === 2) parilti.push({ x: v[0], y: v[1], s: s2 * .55, f: rnd() * TAU, h: 1 + rnd() * 2 });
        });
        o.globalCompositeOperation = "source-over";
      });

      avizeler.slice().sort(function (a, b) { return b[2] - a[2]; }).forEach(function (v) {
        var a = P(v[0], v[1], v[2]), s2 = olcek(v[2]), w = s2 * v[3], h = w * 460 / 420;
        cizgi(o, [[v[0], T, v[2]], [v[0], v[1] + v[3] * .5, v[2]]], t.metal, Math.max(1, s2 * .06));
        o.drawImage(avize, a[0] - w / 2, a[1] - h * .5, w, h);
        for (var k = 0; k < 9; k++) parilti.push({ x: a[0] + (rnd() - .5) * w * .8, y: a[1] + (rnd() - .35) * h * .5, s: w * (.07 + rnd() * .09), f: rnd() * TAU, h: 1.2 + rnd() * 2.5 });
      });

      /* kenar karartması */
      gr = o.createRadialGradient(W / 2, H * .55, Math.min(W, H) * .35, W / 2, H * .55, Math.max(W, H) * .75);
      gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,.6)");
      o.fillStyle = gr; o.fillRect(0, 0, W, H);
      gr = o.createLinearGradient(0, 0, 0, H * .24);
      gr.addColorStop(0, "rgba(0,0,0,.55)"); gr.addColorStop(1, "rgba(0,0,0,0)");
      o.fillStyle = gr; o.fillRect(0, 0, W, H * .24);
      return c;
    }

    function spriteler() {
      var anahtar = durum.isik + durum.cicek + (dikey ? "d" : "y");
      if (!onbellek[anahtar]) {
        var oranlar = dikey ? [.34, .43, .52, .6] : [.22, .29, .37, .45];
        onbellek[anahtar] = oranlar.map(function (r) { return masaCiz(TEMA[durum.isik], CICEK[durum.cicek], r); });
        onbellek[anahtar].tema = TEMA[durum.isik];
        onbellek[anahtar].cicek = CICEK[durum.cicek];
        onbellek[anahtar].sandalye = (function () {
          var c = tuval(60, 110), o = c.getContext("2d"); sandalye(o, 30, 104, 100, TEMA[durum.isik], false); return c;
        })();
        onbellek[anahtar].vazo = (function () {
          var c = tuval(120, 150), o = c.getContext("2d");
          mum(o, 30, 146, 44, 9); mum(o, 94, 146, 62, 9);
          demet(o, 60, 108, 34, CICEK[durum.cicek], 23, 20);
          return c;
        })();
      }
      return onbellek[anahtar];
    }

    /* ---------- Masalar ---------- */
    function yuvarlak(set, m, alfa, dus) {
      var z = m.z, oran = (kam.yuk - .76) / z;
      var liste = set, en = liste[0];
      for (var i = 1; i < liste.length; i++) if (Math.abs(liste[i].oran - oran) < Math.abs(en.oran - oran)) en = liste[i];
      var p = P(m.x, 0, z), s = olcek(z) * kam.masa / en.R;
      s *= .7 + .3 * alfa;
      g.globalAlpha = alfa;
      g.drawImage(en.c, p[0] - en.cx * s, p[1] - en.yer * s - dus, en.c.width * s, en.c.height * s);
      g.globalAlpha = 1;
    }
    function uzunMasa(set, m, alfa, dus) {
      var t = set.tema, yg = dikey ? .46 : .56, z1 = m.z - kam.sira / 2 - .01, z2 = m.z + kam.sira / 2, x1 = m.x - yg, x2 = m.x + yg, y = .78;
      var s = olcek(m.z), i, p;
      function yuz(n, renk) {
        g.beginPath();
        for (var k = 0; k < n.length; k++) { var v = P(n[k][0], n[k][1], n[k][2]); if (k) g.lineTo(v[0], v[1] - dus); else g.moveTo(v[0], v[1] - dus); }
        g.fillStyle = renk; g.fill();
      }
      g.globalAlpha = alfa;
      var dis = m.x < 0 ? -1 : 1;
      function sandalyeler(kx) {
        for (var k = 2; k >= 0; k--) {
          var zz = z1 + kam.sira * (k + .5) / 3, v = P(m.x + kx * (yg + .34), 0, zz), ss = olcek(zz) * .0122;
          g.drawImage(set.sandalye, v[0] - 30 * ss, v[1] - 104 * ss - dus, 60 * ss, 110 * ss);
        }
      }
      sandalyeler(dis);
      var ic = dis < 0 ? x2 : x1;
      yuz([[ic, y, z1], [ic, y, z2], [ic, 0, z2], [ic, 0, z1]], koyult(t.ortuGolge, -.3));
      yuz([[x1, y, z1], [x2, y, z1], [x2, .02, z1], [x1, .02, z1]], t.ortuGolge);
      for (i = 0; i < 4; i++) { /* etek kıvrımları */
        var kx0 = x1 + (x2 - x1) * (i + .25) / 4;
        yuz([[kx0, y, z1], [kx0 + (x2 - x1) * .05, y, z1], [kx0 + (x2 - x1) * .1, .02, z1], [kx0 - (x2 - x1) * .02, .02, z1]], "rgba(60,25,15,.2)");
      }
      for (i = 1; i < 6; i++) {
        var kz = z1 + kam.sira * i / 6;
        yuz([[ic, y, kz], [ic, y, kz + .07], [ic, .02, kz + .12], [ic, .02, kz]], "rgba(30,10,8,.28)");
      }
      yuz([[x1, y, z1], [x2, y, z1], [x2, y, z2], [x1, y, z2]], t.ortu);
      yuz([[x1, y, z1], [x2, y, z1], [x2, y - .09, z1], [x1, y - .09, z1]], t.metal);
      yuz([[m.x - yg * .3, y, z1], [m.x + yg * .3, y, z1], [m.x + yg * .3, y, z2], [m.x - yg * .3, y, z2]], t.metal);
      for (i = 2; i >= 0; i--) {
        var zz = z1 + kam.sira * (i + .5) / 3;
        p = P(m.x, y, zz);
        var w = olcek(zz) * 1;
        g.drawImage(set.vazo, p[0] - w / 2, p[1] - w * 1.22 - dus, w, w * 1.25);
        [-1, 1].forEach(function (k) {
          var v = P(m.x + k * yg * .66, y, zz);
          g.fillStyle = "#fffaf0"; elips(g, v[0], v[1] - dus, s * .15, s * .15 * (kam.yuk - y) / zz); g.fill();
        });
      }
      sandalyeler(-dis);
      g.globalAlpha = 1;
    }

    function masalariCiz() {
      var sirali = masalar.filter(function (m) { return m.a > .01; }).sort(function (a, b) { return b.z - a.z || Math.abs(b.x) - Math.abs(a.x); });
      for (var i = 0; i < sirali.length; i++) {
        var m = sirali[i], dus = (1 - m.a) * olcek(m.z) * 1.6;
        if (m.u < .99) {
          yuvarlak(sprite, m, m.a * (1 - m.u), dus);
          if (gecis < 1 && eskiSprite) yuvarlak(eskiSprite, m, m.a * (1 - m.u) * (1 - gecis), dus);
        }
        if (m.u > .01) {
          uzunMasa(sprite, m, m.a * m.u, dus);
          if (gecis < 1 && eskiSprite) uzunMasa(eskiSprite, m, m.a * m.u * (1 - gecis), dus);
        }
      }
    }

    function sabitle() {
      if (!katman || katman.width !== oda.width || katman.height !== oda.height) katman = tuval(oda.width, oda.height);
      var ana = g;
      g = katman.getContext("2d");
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.drawImage(oda, 0, 0, W, H);
      masalariCiz();
      g = ana;
      katmanHazir = true;
    }

    /* ---------- İlk dans çifti ---------- */
    function cift(px, py, boy, t) {
      var don = Math.sin(t * .9), k = boy / 100;
      g.save();
      g.translate(px + don * boy * .16, py);
      /* zeminde yansıma */
      for (var tur = 0; tur < 2; tur++) {
        g.save();
        if (!tur) { g.scale(1, -.45); g.globalAlpha = .2; } else g.globalAlpha = 1;
        g.scale(k * (1 - Math.abs(Math.cos(t * .45)) * .08), k);
        /* damat */
        g.fillStyle = "#14101a";
        g.beginPath(); g.moveTo(8, 0); g.lineTo(11, -44); g.lineTo(7, -78); g.quadraticCurveTo(18, -84, 29, -76); g.lineTo(27, -44); g.lineTo(27, 0); g.lineTo(20, 0); g.lineTo(18, -36); g.lineTo(15, 0); g.fill();
        g.fillStyle = "#fff"; g.beginPath(); g.moveTo(11, -79); g.lineTo(16, -66); g.lineTo(19, -80); g.fill();
        g.fillStyle = "#e3b494"; elips(g, 17, -90, 8, 9.5); g.fill();
        g.fillStyle = "#1c1210"; elips(g, 19, -95, 9, 6); g.fill();
        /* gelin */
        var salin = don * 7;
        var gr = g.createLinearGradient(-44, 0, 16, 0);
        gr.addColorStop(0, "#cfc3d0"); gr.addColorStop(.45, "#fffdf8"); gr.addColorStop(1, "#e4d8cf");
        g.fillStyle = gr;
        g.beginPath(); g.moveTo(-9, -58); g.bezierCurveTo(-18, -34, -40 - salin, -18, -44 - salin, 0); g.quadraticCurveTo(-14, 9, 18 - salin * .4, 0); g.bezierCurveTo(12, -24, 8, -40, 6, -58); g.fill();
        g.beginPath(); g.moveTo(-9, -57); g.quadraticCurveTo(-12, -68, -8, -76); g.lineTo(6, -76); g.quadraticCurveTo(9, -66, 6, -57); g.fill();
        g.fillStyle = "#e9bd9e"; elips(g, -1, -86, 7.5, 9); g.fill();
        g.fillStyle = "#3a2216"; elips(g, -4, -90, 8.5, 7); g.fill(); elips(g, -10, -85, 5, 5); g.fill();
        g.fillStyle = "rgba(255,255,255,.55)";
        g.beginPath(); g.moveTo(-5, -96); g.bezierCurveTo(-24, -92, -28 - salin, -60, -36 - salin * 1.6, -28); g.quadraticCurveTo(-18, -38, -9, -74); g.fill();
        g.strokeStyle = "#e3b494"; g.lineWidth = 3.4; g.lineCap = "round";
        g.beginPath(); g.moveTo(-6, -73); g.quadraticCurveTo(-18, -70, -22, -88); g.stroke();
        g.strokeStyle = "#14101a"; g.lineWidth = 6;
        g.beginPath(); g.moveTo(24, -73); g.quadraticCurveTo(14, -56, 0, -66); g.stroke();
        g.restore();
      }
      g.restore();
    }

    /* ---------- Kare ---------- */
    function ciz(t) {
      if (!oda) return;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
      g.fillStyle = "#14040a"; g.fillRect(0, 0, W, H);
      var k = kis * kis * (3 - 2 * kis);
      var merkez = P(0, 1, pist.z), buyut = 1 + k * (dikey ? 1.1 : .62);
      var hx = merkez[0] + (W / 2 - merkez[0]) * k, hy = merkez[1] + (H * .6 - merkez[1]) * k;
      g.save();
      g.translate(hx, hy); g.scale(buyut, buyut); g.translate(-merkez[0], -merkez[1]);
      if (hareketli) {
        katmanHazir = false;
        if (gecis < 1 && eskiOda) { g.drawImage(eskiOda, 0, 0, W, H); g.globalAlpha = gecis; }
        g.drawImage(oda, 0, 0, W, H); g.globalAlpha = 1;
        masalariCiz();
      } else {
        /* her şey yerine oturunca oda ve masalar tek resim olarak saklanır */
        if (!katmanHazir) sabitle();
        g.drawImage(katman, 0, 0, W, H);
      }

      var i, p, s, v;
      if (k > .001) {
        g.fillStyle = "rgba(9,2,10," + (.72 * k) + ")";
        g.fillRect(-W, -H, W * 3, H * 3);
      }
      g.globalCompositeOperation = "lighter";
      /* mum ışıkları */
      for (i = 0; i < masalar.length; i++) {
        var m = masalar[i];
        if (m.a < .05) continue;
        s = olcek(m.z); v = P(m.x, 1.05, m.z);
        var tit = .85 + .15 * Math.sin(t * 7 + i * 2.3);
        g.globalAlpha = m.a * tit * (.16 + .5 * k);
        g.drawImage(sicak, v[0] - s, v[1] - s * .7, s * 2, s * 1.4);
      }
      for (i = 0; i < lambalar.length; i++) {
        var l = lambalar[i];
        v = P(l.x, l.y, l.z); s = olcek(l.z);
        g.globalAlpha = l.g * k * (.85 + .15 * Math.sin(t * 6 + i));
        g.drawImage(sicak, v[0] - s * .8, v[1] - s * .8, s * 1.6, s * 1.6);
      }
      /* parıltılar */
      for (i = 0; i < parilti.length; i++) {
        var q = parilti[i], a = Math.sin(t * q.h + q.f);
        a = a > .55 ? (a - .55) / .45 : 0;
        if (!a) continue;
        g.globalAlpha = a * (1 - k * .5);
        s = q.s * (.6 + a);
        g.drawImage(yil, q.x - s, q.y - s, s * 2, s * 2);
      }

      if (k > .001) {
        p = P(0, 0, pist.z); s = olcek(pist.z);
        var tavanY = Math.min(P(0, kam.T, pist.z)[1], (merkez[1] - hy / buyut));
        var uz = p[1] - tavanY;
        /* ağır dönen huzmeler */
        var kaynak = [[-.34, 0, isikHuzme], [.34, 1.9, pembeHuzme], [-.14, 3.3, pembeHuzme], [.15, 4.6, isikHuzme]];
        for (i = 0; i < kaynak.length; i++) {
          var kk = kaynak[i], sx = W / 2 + kk[0] * Math.min(W, H * 1.6);
          var hedef = Math.atan2(p[0] - sx, uz), aci = -hedef + Math.sin(t * .42 + kk[1]) * .34;
          g.save(); g.translate(sx, tavanY); g.rotate(aci);
          g.globalAlpha = k * .75;
          g.drawImage(kk[2], -uz * .17, 0, uz * .34, uz * 1.25);
          g.restore();
        }
        /* spot */
        var gen = s * pist.r * 1.5;
        g.globalAlpha = k;
        g.drawImage(spotHuzme, p[0] - gen / 2, tavanY, gen, uz);
        g.drawImage(spotHuzme, p[0] - gen / 3.4, tavanY, gen / 1.7, uz);
        g.globalAlpha = k * .75;
        g.drawImage(beyazHale, p[0] - s * pist.r * .95, p[1] - s * pist.r * .36, s * pist.r * 1.9, s * pist.r * .72);
        g.globalCompositeOperation = "source-over";
        g.globalAlpha = k;
        var boy = s * 2.8;
        cift(p[0], p[1] + s * .2, boy, t);
        /* alçak sis */
        g.globalCompositeOperation = "lighter";
        for (i = 0; i < 14; i++) {
          var f = t * .12 + i * 1.7;
          var xx = p[0] + Math.sin(f + i) * s * pist.r * 1.5, yy = p[1] + Math.cos(f * .8 + i * 2) * s * pist.r * .24 + s * .15;
          g.globalAlpha = k * .17;
          g.drawImage(sis, xx - s * 1.9, yy - s * .55, s * 3.8, s * 1.1);
        }
        /* havada süzülen ışık zerreleri */
        for (i = 0; i < 46; i++) {
          var h = (i * .618 + t * (.035 + (i % 5) * .006)) % 1;
          var zx = p[0] + Math.sin(i * 12.9 + t * .5) * gen * .5 * (.25 + h * .6), zy = tavanY + h * uz;
          g.globalAlpha = k * (.25 + .35 * Math.sin(t * 2 + i)) * Math.min(1, (1 - h) * 4);
          s = 2 + (i % 4);
          g.drawImage(yil, zx - s, zy - s, s * 2, s * 2);
        }
      }
      g.restore();
      g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    }

    function ilerlet(dt) {
      var hiz = 1 - Math.pow(.004, dt), i, oynar = gecis < 1;
      var uzunHedef = durum.duzen === "uzun" ? 1 : 0;
      for (i = 0; i < masalar.length; i++) {
        var m = masalar[i];
        if (m.gec > 0) { m.gec -= dt; oynar = true; continue; }
        if (Math.abs(m.hx - m.x) + Math.abs(m.hz - m.z) > .008 || Math.abs(m.ha - m.a) > .004 || (m.a > .01 && Math.abs(uzunHedef - m.u) > .004)) oynar = true;
        else { m.x = m.hx; m.z = m.hz; m.a = m.ha; m.u = uzunHedef; }
        m.x += (m.hx - m.x) * hiz; m.z += (m.hz - m.z) * hiz;
        m.a += (m.ha - m.a) * hiz;
        m.u += (uzunHedef - m.u) * hiz;
      }
      gecis = Math.min(1, gecis + dt / .9);
      if (gecis === 1) { eskiOda = null; eskiSprite = null; }
      if (oynar) katmanHazir = false;
      hareketli = oynar;
      kis = sinir(kis + (durum.kis ? dt : -dt) / 1.7, 0, 1);
    }

    function kare(an) {
      istek = 0;
      if (!calisiyor) return;
      var dt = Math.min(.05, (an - son) / 1000 || .016);
      son = an; saat += dt;
      ilerlet(dt);
      ciz(saat);
      istek = requestAnimationFrame(kare);
    }
    function baslat() {
      var olsun = gorunur && !document.hidden && !azalt.matches;
      if (olsun && !calisiyor) { calisiyor = true; son = performance.now(); istek = requestAnimationFrame(kare); }
      else if (!olsun && calisiyor) { calisiyor = false; cancelAnimationFrame(istek); }
    }
    function durgun() {
      if (!azalt.matches) return baslat();
      hedefle(true); gecis = 1; eskiOda = eskiSprite = null; kis = durum.kis ? 1 : 0; hareketli = true;
      ciz(2.2);
    }

    function boyutla() {
      var r = tuvalim.getBoundingClientRect();
      if (!r.width || !r.height) return;
      if (Math.abs(r.width - W) < 1 && Math.abs(r.height - H) < 1 && oda) return;
      W = r.width; H = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, W < 700 ? 1.75 : 1.5);
      tuvalim.width = Math.round(W * dpr); tuvalim.height = Math.round(H * dpr);
      var eskiDikey = dikey;
      kamera(); yuvaKur();
      isikHale = hale(TEMA[durum.isik].isik, 128);
      isikHuzme = huzme(TEMA[durum.isik].isik);
      oda = odaCiz(); sprite = spriteler(); gecis = 1; eskiOda = eskiSprite = null;
      katmanHazir = false; hareketli = true;
      hedefle(masalar.length === 0 ? false : eskiDikey !== dikey || azalt.matches);
      if (azalt.matches || !calisiyor) { durgun(); ciz(saat || 2.2); }
    }

    this.ayarla = function (yeni) {
      var gorunum = (yeni.isik && yeni.isik !== durum.isik) || (yeni.cicek && yeni.cicek !== durum.cicek);
      for (var k in yeni) durum[k] = yeni[k];
      if (!("kis" in yeni)) { hareketli = true; katmanHazir = false; }
      if (!oda) return;
      if (gorunum) {
        /* geçiş ortasında yeni seçim gelirse o anki karışım eski katman olur */
        if (gecis < 1 && eskiOda) {
          var ara = tuval(oda.width, oda.height), a = ara.getContext("2d");
          a.drawImage(eskiOda, 0, 0); a.globalAlpha = gecis; a.drawImage(oda, 0, 0);
          eskiOda = ara;
        } else eskiOda = oda;
        eskiSprite = sprite;
        isikHuzme = huzme(TEMA[durum.isik].isik);
        oda = odaCiz(); sprite = spriteler(); gecis = 0;
      }
      hedefle(false);
      durgun();
    };

    this.kur = function () {
      boyutla();
      var zaman;
      var yeniden = function () { clearTimeout(zaman); zaman = setTimeout(boyutla, 120); };
      if (window.ResizeObserver) new ResizeObserver(yeniden).observe(tuvalim); else window.addEventListener("resize", yeniden);
      if (window.IntersectionObserver) new IntersectionObserver(function (e) { gorunur = e[0].isIntersecting; baslat(); }).observe(tuvalim);
      document.addEventListener("visibilitychange", baslat);
      if (azalt.addEventListener) azalt.addEventListener("change", function () { baslat(); durgun(); });
      if (document.fonts) document.fonts.load("400 40px Spectral").then(function () { if (oda) { oda = odaCiz(); katmanHazir = false; durgun(); } });
      baslat();
    };
  }

  window.Salon = Salon;
})();
