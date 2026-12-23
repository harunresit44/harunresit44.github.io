/* Şirehan: araç, palet, koli ve ürün çizimleri (canvas). Yük hesabı burada yapılmaz,
   yalnız ekrandaki ara hareket tutulur, hesap sablon.js içindedir. */
(function () {
  "use strict";
  var DX = 0.42, DY = 0.48, W = 2.35, H = 2.45;
  var az = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var KATLAR = { k10: { nx: 4, ny: 4, h: 0.28 }, k5: { nx: 4, ny: 4, h: 0.14 }, p200: { nx: 5, ny: 4, h: 0.235 } };
  var TAHTA = 0.15;

  function yuvarla(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function cok(c, n, renk, cizgi) {
    c.beginPath(); c.moveTo(n[0][0], n[0][1]);
    for (var i = 1; i < n.length; i++) c.lineTo(n[i][0], n[i][1]);
    c.closePath();
    if (renk) { c.fillStyle = renk; c.fill(); }
    if (cizgi) { c.strokeStyle = cizgi; c.lineWidth = 1; c.stroke(); }
  }
  /* Dünya (x boy, y derinlik, z yukarı) -> ekran */
  function izdusum(ox, oy, s) {
    return function (x, y, z) { return [ox + s * (x + y * DX), oy - s * (z + y * DY)]; };
  }
  function kutu(c, P, x, y, z, dx, dy, dz, on, ust, yan, cizgi) {
    cok(c, [P(x, y, z + dz), P(x + dx, y, z + dz), P(x + dx, y + dy, z + dz), P(x, y + dy, z + dz)], ust, cizgi);
    cok(c, [P(x + dx, y, z), P(x + dx, y + dy, z), P(x + dx, y + dy, z + dz), P(x + dx, y, z + dz)], yan, cizgi);
    cok(c, [P(x, y, z), P(x + dx, y, z), P(x + dx, y, z + dz), P(x, y, z + dz)], on, cizgi);
  }

  /* ---------- Koli ve palet ---------- */
  function koli(c, P, s, x, y, z, dx, dy, dz, urun, yazi) {
    var g = 0.008;
    x += g; y += g; dx -= 2 * g; dy -= 2 * g; dz -= g;
    var kenar = "rgba(62,34,10,.45)";
    kutu(c, P, x, y, z, dx, dy, dz, "#c59159", "#e3bd86", "#97693c", s > 14 ? kenar : null);
    /* bant */
    cok(c, [P(x + dx * 0.41, y, z + dz), P(x + dx * 0.59, y, z + dz), P(x + dx * 0.59, y + dy, z + dz), P(x + dx * 0.41, y + dy, z + dz)], "rgba(255,240,205,.55)");
    /* etiket */
    var a = z + dz * 0.16, b = z + dz * 0.74;
    cok(c, [P(x, y, a), P(x + dx, y, a), P(x + dx, y, b), P(x, y, b)], urun.renk);
    cok(c, [P(x + dx, y, a), P(x + dx, y + dy, a), P(x + dx, y + dy, b), P(x + dx, y, b)], urun.renk);
    cok(c, [P(x + dx, y, a), P(x + dx, y + dy, a), P(x + dx, y + dy, b), P(x + dx, y, b)], "rgba(20,8,0,.34)");
    var w = dx * s, hh = (b - a) * s, p = P(x, y, b);
    if (yazi && w > 34 && hh > 9) {
      var punto = Math.min(hh * 0.56, w * 0.19);
      c.fillStyle = urun.yazi; c.textAlign = "center"; c.textBaseline = "middle";
      c.font = "800 " + punto + "px 'Sofia Sans', sans-serif";
      c.fillText(yazi[0], p[0] + w / 2, p[1] + hh * (yazi[1] && hh > 20 ? 0.34 : 0.52), w * 0.9);
      if (yazi[1] && hh > 20) {
        c.font = "600 " + punto * 0.74 + "px 'Sofia Sans', sans-serif";
        c.fillText(yazi[1], p[0] + w / 2, p[1] + hh * 0.74, w * 0.9);
      }
    } else if (w > 7) {
      c.fillStyle = "rgba(255,255,255,.6)";
      c.fillRect(p[0] + w * 0.2, p[1] + hh * 0.38, w * 0.6, Math.max(1, hh * 0.16));
    }
  }
  function tahta(c, P, L, D) {
    var a = "#a87b47", u = "#cfa46c", y = "#7d5730";
    [0, D * 0.44, D * 0.88].forEach(function (yy) { kutu(c, P, 0, D - D * 0.12 - yy, 0, L, D * 0.12, 0.03, a, u, y); });
    for (var j = 2; j >= 0; j--) for (var i = 0; i < 3; i++) kutu(c, P, i * (L - 0.14) / 2, j * (D - 0.14) / 2, 0.03, 0.14, 0.14, 0.08, "#8f663a", u, "#6a4a29");
    kutu(c, P, 0, 0, 0.11, L, D, 0.04, a, u, y);
  }
  function koliYeri(a, i, L, D) {
    var k = KATLAR[a], n = k.nx * k.ny, kat = Math.floor(i / n), r = i % n;
    var sira = k.ny - 1 - Math.floor(r / k.nx), sutun = r % k.nx;
    return { x: sutun * L / k.nx, y: sira * D / k.ny, z: TAHTA + kat * k.h, dx: L / k.nx, dy: D / k.ny, dz: k.h };
  }
  function paletCiz(c, ox, oy, s, urun, a, n, L, D, yazi, dusen) {
    var P = izdusum(ox, oy, s);
    tahta(c, P, L, D);
    for (var i = 0; i < n; i++) {
      var q = koliYeri(a, i, L, D);
      koli(c, P, s, q.x, q.y, q.z, q.dx, q.dy, q.dz, urun, yazi);
    }
    if (dusen != null) {
      var d = koliYeri(a, n, L, D);
      koli(c, P, s, d.x, d.y, d.z + dusen, d.dx, d.dy, d.dz, urun, yazi);
    }
  }

  var depo = new Map();
  function hazirPalet(s, dpr, urun, a, n, L, D) {
    var anahtar = [urun.id, a, n, s.toFixed(2), L, dpr].join("|"), h = depo.get(anahtar);
    if (h) return h;
    var w = (L + D * DX) * s + 4, y = (1.75 + D * DY) * s + 4;
    h = document.createElement("canvas");
    h.width = Math.ceil(w * dpr); h.height = Math.ceil(y * dpr);
    var c = h.getContext("2d");
    c.scale(dpr, dpr);
    paletCiz(c, 2, y - 2, s, urun, a, n, L, D, null);
    h.w = h.width / dpr; h.h = h.height / dpr; h.taban = y - 2;
    if (depo.size > 240) depo.clear();
    depo.set(anahtar, h);
    return h;
  }

  /* ---------- Araç ---------- */
  function olcu(arac) {
    var tir = arac.id === "tir";
    var x0 = tir ? -3.15 : -0.3, x1 = arac.boy + (tir ? 0.2 : 0.85) + W * DX;
    var alt = tir ? 1.25 : 0.5, ust = H + W * DY + 0.2;
    return { tir: tir, x0: x0, x1: x1, alt: alt, ust: ust };
  }
  function oluklu(c, P, ax, ay, bx, by, z0, z1, n, koyu, acik) {
    for (var i = 0; i < n; i++) {
      var t = i / n, u = (i + 0.5) / n, v = (i + 1) / n;
      var x = function (k) { return ax + (bx - ax) * k; }, y = function (k) { return ay + (by - ay) * k; };
      cok(c, [P(x(t), y(t), z0), P(x(u), y(u), z0), P(x(u), y(u), z1), P(x(t), y(t), z1)], koyu);
      cok(c, [P(x(u), y(u), z0), P(x(v), y(v), z0), P(x(v), y(v), z1), P(x(u), y(u), z1)], acik);
    }
  }
  function teker(c, P, s, x, z, r) {
    var p = P(x, -0.02, z), q = P(x, 0.45, z);
    function daire(m, rr, renk) { c.beginPath(); c.arc(m[0], m[1], rr * s, 0, 7); c.fillStyle = renk; c.fill(); }
    daire(q, r, "#05090c");
    daire(p, r, "#11171b");
    daire(p, r * 0.8, "#232c33");
    var g = c.createLinearGradient(p[0] - r * s, p[1] - r * s, p[0] + r * s, p[1] + r * s);
    g.addColorStop(0, "#eef2f4"); g.addColorStop(1, "#6d7b85");
    daire(p, r * 0.5, g);
    daire(p, r * 0.16, "#2b353c");
  }
  function golge(c, x, y, w, h) {
    c.save(); c.translate(x, y); c.scale(1, h / w);
    var g = c.createRadialGradient(0, 0, w * 0.2, 0, 0, w * 0.62);
    g.addColorStop(0, "rgba(0,8,14,.55)"); g.addColorStop(1, "rgba(0,8,14,0)");
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, w * 0.62, 0, 7); c.fill(); c.restore();
  }
  function arkaKatman(c, P, s, arac, o, cw) {
    var L = arac.boy, zg = -o.alt + 0.02;
    /* rıhtım zemini */
    var zy = P(0, 0, zg)[1], ufuk = P(0, W, zg)[1] - s * 0.35;
    var g = c.createLinearGradient(0, ufuk, 0, zy + s * 0.9);
    g.addColorStop(0, "rgba(120,170,190,0)"); g.addColorStop(0.35, "rgba(120,170,190,.16)"); g.addColorStop(1, "rgba(120,170,190,.04)");
    c.fillStyle = g; c.fillRect(0, ufuk, cw, zy - ufuk + s * 0.9);
    c.strokeStyle = "rgba(242,138,46,.45)"; c.lineWidth = 2; c.setLineDash([s * 0.5, s * 0.35]);
    c.beginPath(); c.moveTo(0, zy + 3); c.lineTo(cw, zy + 3); c.stroke(); c.setLineDash([]);
    var orta = P((o.tir ? -1.4 : 0) + L / 2, W / 2, zg);
    golge(c, orta[0], orta[1], (L + (o.tir ? 3.6 : 1)) * s, s * 1.5);

    if (o.tir) {
      /* branda arka yüz */
      oluklu(c, P, 0, W, L, W, 0, H, Math.round(L * 1.6), "#aebbc2", "#c3ced3");
      for (var k = 0; k <= 7; k++) kutu(c, P, k * L / 7 - 0.03, W - 0.03, 0, 0.06, 0.03, H, "#6f818b", "#8fa0a9", "#566872");
      cok(c, [P(0, 0, 0), P(0, W, 0), P(0, W, H), P(0, 0, H)], "#8a9aa3", "#5b6c76");
      kutu(c, P, 0, W, H, L, 0.08, 0.14, "#e8edef", "#fff", "#9aa8b0");
      teker(c, P, s, L - 3.4, -0.7, 0.52);
      kutu(c, P, -0.35, 0.3, -0.5, L * 0.6, W - 0.6, 0.3, "#1b2930", "#2b3d46", "#101a1f");
    } else {
      oluklu(c, P, 0, W, L, W, 0, H, Math.round(L * 2.6), "#8f4314", "#b85a1f");
      oluklu(c, P, 0, 0, 0, W, 0, H, 6, "#a24d18", "#c96a2a");
      /* açık arka kapılar */
      var kapi = function (y0, yy) {
        cok(c, [P(L, y0, 0), P(L + 0.75, yy, 0), P(L + 0.75, yy, H), P(L, y0, H)], "#c4641f", "#6e300b");
        [0.28, 0.62].forEach(function (t) {
          var a = P(L + 0.75 * t, y0 + (yy - y0) * t, 0.1), b = P(L + 0.75 * t, y0 + (yy - y0) * t, H - 0.1);
          c.strokeStyle = "#f3c9a4"; c.lineWidth = Math.max(1, s * 0.035); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
        });
      };
      kapi(W, W + 0.42);
    }
    /* taban tahtası */
    cok(c, [P(0, 0, 0), P(L, 0, 0), P(L, W, 0), P(0, W, 0)], "#5b4636");
    c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 1;
    for (var j = 1; j < 9; j++) { var a = P(0, j * W / 9, 0), b = P(L, j * W / 9, 0); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    /* boş palet yerleri */
    var sutun = Math.ceil(arac.palet / 2), ad = L / sutun;
    c.setLineDash([4, 4]);
    for (var i = 0; i < arac.palet; i++) {
      var x = Math.floor(i / 2) * ad, y = i % 2 ? 0.04 : 1.2;
      cok(c, [P(x + 0.04, y, 0), P(x + ad - 0.04, y, 0), P(x + ad - 0.04, y + 1.1, 0), P(x + 0.04, y + 1.1, 0)], null, "rgba(255,214,170,.55)");
    }
    c.setLineDash([]);
  }
  function onKatman(c, P, s, arac, o, ad) {
    var L = arac.boy;
    if (o.tir) {
      kutu(c, P, -0.05, -0.04, -0.2, L + 0.1, 0.08, 0.2, "#dfe5e8", "#fff", "#98a6ae");
      kutu(c, P, -0.35, 0.02, -0.46, L * 0.62, 0.06, 0.26, "#22333b", "#34474f", "#121d22");
      [L - 0.75, L - 1.95].forEach(function (x) { teker(c, P, s, x, -0.7, 0.52); });
      teker(c, P, s, L - 3.15, -0.7, 0.52);
      /* çekici */
      var k = function (x, z) { return P(x, 0, z); };
      cok(c, [P(-0.35, 0, 2.45), P(-0.35, W, 2.45), P(-1.9, W, 2.45), P(-1.9, 0, 2.45)], "#ffb566");
      cok(c, [P(-0.35, 0, -0.45), P(-0.35, W, -0.45), P(-0.35, W, 2.45), P(-0.35, 0, 2.45)], "#a85310");
      var g = c.createLinearGradient(0, k(0, 2.45)[1], 0, k(0, -0.6)[1]);
      g.addColorStop(0, "#ffa449"); g.addColorStop(1, "#d66a17");
      cok(c, [k(-0.35, -0.55), k(-2.95, -0.55), k(-3.05, 0.25), k(-2.9, 1.15), k(-2.45, 2.2), k(-1.9, 2.45), k(-0.35, 2.45)], g, "#7d3a08");
      cok(c, [k(-2.75, 1.22), k(-2.36, 2.08), k(-1.55, 2.12), k(-1.55, 1.22)], "#173847", "#0a1c25");
      cok(c, [k(-2.55, 1.35), k(-2.28, 1.95), k(-2.02, 1.96), k(-2.33, 1.35)], "rgba(255,255,255,.28)");
      cok(c, [k(-1.4, -0.4), k(-1.4, 2.12), k(-0.62, 2.12), k(-0.62, -0.4)], null, "rgba(90,40,4,.55)");
      cok(c, [k(-3.1, -0.62), k(-2.2, -0.62), k(-2.2, -0.32), k(-3.06, -0.32)], "#22333b");
      cok(c, [k(-3.04, 0.02), k(-2.85, 0.02), k(-2.85, 0.24), k(-3.03, 0.24)], "#ffe9b0");
      yaziYaz(c, s, ad, k(-1.55, 0.75), 2.3 * s, "#3a1a02", 0.3);
      teker(c, P, s, -2.35, -0.7, 0.52);
      teker(c, P, s, -0.85, -0.7, 0.52);
    } else {
      kutu(c, P, -0.08, -0.06, -0.3, L + 0.16, 0.1, 0.3, "#d4691f", "#f08a3c", "#8d400f");
      kutu(c, P, -0.1, -0.06, -0.48, 0.3, 0.3, 0.18, "#6e300b", "#a24d18", "#4f2206");
      kutu(c, P, L - 0.2, -0.06, -0.48, 0.3, 0.3, 0.18, "#6e300b", "#a24d18", "#4f2206");
      yaziYaz(c, s, ad, P(L / 2, -0.06, -0.15), (L - 0.4) * s, "#fff1e2", 0.22);
      kutu(c, P, -0.1, -0.06, -0.3, 0.14, 0.12, H + 0.42, "#c4611b", "#f08a3c", "#8d400f");
      kutu(c, P, L - 0.04, -0.06, -0.3, 0.14, 0.12, H + 0.42, "#c4611b", "#f08a3c", "#8d400f");
      kutu(c, P, -0.1, -0.06, H, L + 0.2, 0.12, 0.14, "#d4691f", "#f79a50", "#8d400f");
      kutu(c, P, -0.1, W - 0.04, H, L + 0.2, 0.1, 0.14, "#a24d18", "#d97628", "#6e300b");
      cok(c, [P(-0.1, 0, H + 0.14), P(0.04, 0, H + 0.14), P(0.04, W, H + 0.14), P(-0.1, W, H + 0.14)], "#e27a2e");
      cok(c, [P(L - 0.04, 0, H + 0.14), P(L + 0.1, 0, H + 0.14), P(L + 0.1, W, H + 0.14), P(L - 0.04, W, H + 0.14)], "#e27a2e");
    }
  }
  function yaziYaz(c, s, ad, p, en, renk, boy) {
    var punto = s * boy;
    if (punto < 6) return;
    c.fillStyle = renk; c.textAlign = "center"; c.textBaseline = "middle";
    c.font = "800 " + punto + "px 'Sofia Sans', sans-serif";
    c.fillText(ad, p[0], p[1], en);
  }

  /* ---------- Sahne ---------- */
  var yumusak = function (t) { return 1 - Math.pow(1 - t, 3); };
  function sahne(tuval, yakin, ayar) {
    var c = tuval.getContext("2d"), y = yakin.getContext("2d");
    var arac = ayar.araclar[0], goz = [], cikan = [], odak = null, odakN = null;
    var cw = 0, ch = 0, yw = 0, yh = 0, dpr = 1, s = 1, P, o, arka, on, kare = 0;
    var urunler = {};
    ayar.urunler.forEach(function (u) { urunler[u.id] = u; });

    function katman(f) {
      var k = document.createElement("canvas");
      k.width = tuval.width; k.height = tuval.height;
      var x = k.getContext("2d"); x.scale(dpr, dpr); f(x); return k;
    }
    function olcekle() {
      var r = tuval.getBoundingClientRect(), q = yakin.getBoundingClientRect();
      if (!r.width) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cw = r.width; ch = r.height; yw = q.width; yh = q.height;
      tuval.width = Math.round(cw * dpr); tuval.height = Math.round(ch * dpr);
      yakin.width = Math.round(yw * dpr); yakin.height = Math.round(yh * dpr);
      o = olcu(arac);
      s = Math.min((cw - 16) / (o.x1 - o.x0), (ch - 8) / (o.alt + o.ust));
      var ox = (cw - (o.x1 - o.x0) * s) / 2 - o.x0 * s, oy = ch - (ch - (o.alt + o.ust) * s) / 2 - o.alt * s;
      P = izdusum(ox, oy, s);
      arka = katman(function (x) { arkaKatman(x, P, s, arac, o, cw); });
      on = katman(function (x) { onKatman(x, P, s, arac, o, "ŞİREHAN"); });
      depo.clear();
      iste();
    }
    function paletYeri(i) {
      var sutun = Math.ceil(arac.palet / 2), ad = arac.boy / sutun;
      return { x: Math.floor(i / 2) * ad + 0.03, y: i % 2 ? 0.04 : 1.2, L: Math.round(Math.min(1.12, ad - 0.05) * 100) / 100, D: 1.1 };
    }
    function ciz(simdi) {
      kare = 0;
      if (!cw) return;
      var surer = false;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, tuval.width, tuval.height);
      c.drawImage(arka, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      var sira = [];
      goz.forEach(function (g, i) { if (g) sira.push([g, i]); });
      cikan = cikan.filter(function (g) { return simdi < g.t0 + g.sure; });
      cikan.forEach(function (g) { sira.push([g, g.yer]); });
      /* önce arka sıra, soldan sağa */
      sira.sort(function (a, b) { return (a[1] % 2) - (b[1] % 2) || a[1] - b[1]; });
      sira.forEach(function (e) {
        var g = e[0], q = paletYeri(e[1]), t = g.sure ? Math.max(0, Math.min(1, (simdi - g.t0) / g.sure)) : 1;
        var k = yumusak(t), dz = 0, alfa = 1, n = g.n, dusen = null;
        if (g.tur === "gir") { dz = (1 - k) * 1.5; alfa = Math.min(1, t * 2.5); }
        else if (g.tur === "cik") { dz = k * 1.1; alfa = 1 - t; }
        else if (g.tur === "say") {
          var v = g.once + (g.n - g.once) * k;
          n = Math.floor(v + 0.0001);
          if (g.n > g.once && n < g.n) dusen = (1 - (v - n)) * 0.7;
          g.gorunen = v;
        }
        if (t < 1) surer = true;
        var p = P(q.x, q.y, dz);
        c.globalAlpha = alfa;
        if (dusen != null) paletCiz(c, p[0], p[1], s, g.urun, g.a, n, q.L, q.D, null, dusen);
        else {
          var h = hazirPalet(s, dpr, g.urun, g.a, n, q.L, q.D);
          c.drawImage(h, p[0] - 2, p[1] - h.taban, h.w, h.h);
        }
        c.globalAlpha = 1;
      });
      c.drawImage(on, 0, 0, cw, ch);
      if (yakinCiz(simdi)) surer = true;
      if (surer) iste();
    }
    function yakinCiz(simdi) {
      y.setTransform(dpr, 0, 0, dpr, 0, 0); y.clearRect(0, 0, yw, yh);
      var L = 1.14, D = 1.1;
      var ys = Math.min((yw - 12) / (L + D * DX), (yh - 14) / (1.62 + D * DY));
      var ox = (yw - (L + D * DX) * ys) / 2, oy = yh - 8;
      golge(y, ox + (L + D * DX) * ys / 2, oy - D * DY * ys * 0.35, (L + 0.5) * ys, ys * 0.55);
      if (!odak || !odakN) { tahta(y, izdusum(ox, oy, ys), L, D); return false; }
      var t = odakN.sure ? Math.max(0, Math.min(1, (simdi - odakN.t0) / odakN.sure)) : 1;
      var v = odakN.once + (odakN.n - odakN.once) * yumusak(t), n = Math.floor(v + 0.0001);
      odakN.gorunen = v;
      paletCiz(y, ox, oy, ys, odak.urun, odak.a, n, L, D, odak.yazi, n < odakN.n ? (1 - (v - n)) * 0.3 : null);
      return t < 1;
    }
    function iste() { if (!kare) kare = requestAnimationFrame(ciz); }

    var ro = new ResizeObserver(olcekle);
    ro.observe(tuval); ro.observe(yakin);

    return {
      yenile: olcekle,
      arac: function (yeni) {
        if (yeni === arac) return;
        arac = yeni; goz = []; cikan = []; olcekle();
      },
      /* hedef: [{u, a, n}] araçtaki paletler; o: {u, a, n, yazi} yakın plan */
      goster: function (hedef, yk) {
        var simdi = performance.now(), sayac = 0, adet = Math.max(1, hedef.length);
        var ara = Math.min(75, 650 / adet);
        for (var i = 0; i < Math.max(hedef.length, goz.length); i++) {
          var h = hedef[i], g = goz[i];
          if (h && (!g || g.urun.id !== h.u || g.a !== h.a)) {
            goz[i] = { urun: urunler[h.u], a: h.a, n: h.n, tur: "gir", t0: simdi + (az ? 0 : sayac++ * ara), sure: az ? 0 : 460 };
          } else if (h && g.n !== h.n) {
            var once = g.tur === "say" && g.gorunen != null ? g.gorunen : g.n;
            goz[i] = { urun: g.urun, a: g.a, n: h.n, once: once, tur: "say", t0: simdi, sure: az ? 0 : 520 };
          } else if (!h && g) {
            if (!az) cikan.push({ urun: g.urun, a: g.a, n: g.n, yer: i, tur: "cik", t0: simdi, sure: 260 });
            goz[i] = null;
          }
        }
        goz.length = hedef.length;
        if (yk && yk.n) {
          var ayni = odak && odak.urun.id === yk.u && odak.a === yk.a && odakN;
          var bas = ayni ? (odakN.gorunen != null ? odakN.gorunen : odakN.n) : 0;
          if (ayni && odak.yazi.join() !== yk.yazi.join()) bas = 0;
          odak = { urun: urunler[yk.u], a: yk.a, yazi: yk.yazi };
          odakN = { once: az ? yk.n : bas, n: yk.n, t0: simdi, sure: az ? 0 : 620 };
        } else { odak = null; odakN = null; }
        iste();
      }
    };
  }

  /* ---------- Açık koli içinde ürün (fotoğrafı olmayanlar) ---------- */
  function rastgele(t) { return function () { t = (t * 16807) % 2147483647; return t / 2147483647; }; }
  function leke(c, x, y, r, a, b, d) {
    var g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
    g.addColorStop(0, a); g.addColorStop(0.6, b); g.addColorStop(1, d);
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
  var TANE = {
    dut: function (c, R) {
      var boy = 0.82 + R() * 0.3;
      c.scale(boy, boy);
      /* kısa, tombul meyve: üst üste binen düzensiz tanecikler */
      var renk = [["#f1d193", "#b98438", "#6f4314"], ["#e6bd74", "#a26c28", "#5c350f"], ["#f7dfa8", "#c99a4e", "#80541f"]];
      for (var i = 0; i < 34; i++) {
        var a = R() * 6.283, m = Math.sqrt(R()), k = renk[Math.floor(R() * 3)];
        leke(c, Math.cos(a) * m * 32, Math.sin(a) * m * 12, 5.5 + R() * 4, k[0], k[1], k[2]);
      }
      c.strokeStyle = "#6d5322"; c.lineWidth = 3.5; c.lineCap = "round";
      c.beginPath(); c.moveTo(31, 0); c.lineTo(42, 4 - R() * 8); c.stroke();
    },
    ceviz: function (c, R) {
      /* yarım iç: ortada yarık, iki yanda eğik duran dolgun loblar */
      function lob(x, y, rx, ry, aci) {
        c.save(); c.translate(x, y); c.rotate(aci); c.scale(1, ry / rx);
        c.beginPath(); c.arc(0, 0, rx + 1.8, 0, 7); c.fillStyle = "#70411a"; c.fill();
        leke(c, 0, 0, rx, "#f6dca4", "#cf9b55", "#96602b");
        c.restore();
      }
      c.beginPath(); c.ellipse(0, 0, 45, 31, 0, 0, 7); c.fillStyle = "#8d5a28"; c.fill();
      [-1, 1].forEach(function (yon) {
        lob(-27 + R() * 3, yon * 16, 19, 13, yon * (0.55 + R() * 0.2));
        lob(24 + R() * 3, yon * 15, 20, 13, -yon * (0.45 + R() * 0.2));
        lob(-2 + R() * 4, yon * 20, 15, 17, yon * R() * 0.3);
        lob(-10 + R() * 4, yon * 8, 14, 8, -yon * 0.3);
        lob(14 + R() * 4, yon * 8, 14, 8, yon * 0.35);
      });
      c.strokeStyle = "#55300f"; c.lineWidth = 3.5; c.lineCap = "round";
      c.beginPath(); c.moveTo(-40, 0); c.quadraticCurveTo(0, (R() - 0.5) * 6, 40, 0); c.stroke();
    },
    badem: function (c, R) {
      c.beginPath(); c.moveTo(54, 0);
      c.bezierCurveTo(30, -26, -18, -36, -42, -18); c.bezierCurveTo(-58, -5, -54, 17, -34, 25); c.bezierCurveTo(-8, 34, 30, 22, 54, 0);
      var g = c.createRadialGradient(-12, -12, 4, 0, 0, 58);
      g.addColorStop(0, "#d99a5e"); g.addColorStop(0.55, "#a55f2b"); g.addColorStop(1, "#54290e");
      c.fillStyle = g; c.fill();
      c.save(); c.clip();
      for (var i = -4; i <= 4; i++) {
        c.strokeStyle = i % 2 ? "rgba(70,30,6,.5)" : "rgba(250,200,140,.3)"; c.lineWidth = 1.3;
        c.beginPath(); c.moveTo(54, 0); c.quadraticCurveTo(R() * 12 - 6, i * 11, -52, i * 6); c.stroke();
      }
      c.restore();
    },
    pestil: function (c, R) {
      leke(c, 0, 0, 46, "#a0561d", "#773310", "#3b1606");
      c.lineCap = "round";
      c.beginPath();
      for (var t = 0; t < 12.6; t += 0.2) { var r = 15 + t * 2.3; c.lineTo(Math.cos(t) * r, Math.sin(t) * r); }
      c.strokeStyle = "rgba(255,190,100,.55)"; c.lineWidth = 3; c.stroke();
      for (var i = 0; i < 7; i++) leke(c, (R() - 0.5) * 22, (R() - 0.5) * 22, 6 + R() * 5, "#f4d9a4", "#c08c4c", "#6d421b");
      for (i = 0; i < 46; i++) { c.fillStyle = "rgba(255,246,228," + (0.25 + R() * 0.5) + ")"; var a = R() * 6.3, m = 30 + R() * 15; c.beginPath(); c.arc(Math.cos(a) * m, Math.sin(a) * m, 0.6 + R() * 1.4, 0, 7); c.fill(); }
    }
  };
  function acikKoli(tuval, tur) {
    var w = 640, h = 480, c = tuval.getContext("2d"), R = rastgele(tur.length * 977 + tur.charCodeAt(0));
    tuval.width = w; tuval.height = h;
    var g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#d6ad76"); g.addColorStop(1, "#a9773f");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (var i = 0; i < 2600; i++) { c.fillStyle = R() > 0.5 ? "rgba(255,230,190,.14)" : "rgba(80,45,10,.12)"; c.fillRect(R() * w, R() * h, 1 + R() * 3, 1); }
    c.fillStyle = "#4a2f17"; c.fillRect(30, 30, w - 60, h - 60);
    c.save(); c.beginPath(); c.rect(30, 30, w - 60, h - 60); c.clip();
    var boy = tur === "pestil" ? 1.28 : tur === "ceviz" ? 1.38 : tur === "badem" ? 1.05 : 1.12, ax = (tur === "dut" ? 68 : 92) * boy, ay = (tur === "pestil" ? 88 : tur === "dut" ? 44 : tur === "ceviz" ? 72 : 66) * boy;
    [0, 1].forEach(function (kat) {
      var sat = 0;
      for (var y = 46 + kat * 26; y < h; y += ay * (kat ? 1 : 0.9), sat++) {
        for (var x = 40 + (sat % 2) * ax / 2 + kat * 18; x < w; x += ax) {
          c.save();
          c.translate(x + (R() - 0.5) * 24, y + (R() - 0.5) * 18);
          c.rotate((R() - 0.5) * (tur === "pestil" ? 6 : tur === "badem" ? 2.6 : 5));
          c.scale(boy, boy);
          c.shadowColor = "rgba(25,10,0,.65)"; c.shadowBlur = 14; c.shadowOffsetY = 8;
          c.fillStyle = tur === "ceviz" ? "#5a3414" : tur === "dut" ? "#7a5220" : "#4a2008";
          c.beginPath(); c.ellipse(0, 0, tur === "dut" ? 27 : 36, tur === "dut" ? 15 : tur === "pestil" ? 36 : tur === "ceviz" ? 26 : 20, 0, 0, 7); c.fill();
          c.shadowColor = "transparent";
          TANE[tur](c, R);
          c.restore();
        }
      }
      if (!kat) { c.fillStyle = "rgba(30,14,0,.34)"; c.fillRect(30, 30, w - 60, h - 60); }
    });
    var v = c.createLinearGradient(0, 30, 0, 110);
    v.addColorStop(0, "rgba(20,8,0,.7)"); v.addColorStop(1, "rgba(20,8,0,0)");
    c.fillStyle = v; c.fillRect(30, 30, w - 60, 80);
    v = c.createLinearGradient(30, 0, 90, 0);
    v.addColorStop(0, "rgba(20,8,0,.6)"); v.addColorStop(1, "rgba(20,8,0,0)");
    c.fillStyle = v; c.fillRect(30, 30, 60, h - 60);
    c.restore();
    c.strokeStyle = "rgba(255,226,180,.55)"; c.lineWidth = 3; c.strokeRect(29, 29, w - 58, h - 58);
  }

  window.Sahne = { kur: sahne, acikKoli: acikKoli };
})();
