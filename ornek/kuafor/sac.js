/* Aynadaki büst: yüz ve önlük SVG, saç iki tuvalde tel tel çizilir.
   Her model aynı tellerin başka bir duruşudur, bu yüzden modeller arasında yumuşakça geçilir. */
(function () {
  "use strict";
  var W = 600, H = 740;
  var sayac = 0;

  /* ---------- yüz, boyun, önlük ---------- */
  function yuzSvg(n) {
    var i = function (a) { return a + n; }, u = function (a) { return "url(#" + a + n + ")"; };
    var yuz = "M300 184 C356 184 396 222 396 282 C396 326 386 362 366 390 C346 417 324 437 300 437 C276 437 254 417 234 390 C214 362 204 326 204 282 C204 222 244 184 300 184 Z";
    var goz = function (x, y) {
      var s = x < 300 ? -1 : 1;
      return '<g transform="translate(' + x + " " + y + ") scale(" + s + ' 1)">' +
        '<ellipse cx="1" cy="-4" rx="29" ry="16" fill="' + u("golge") + '" opacity=".55"/>' +
        '<path d="M-20 0 C-10 -9 10 -10 22 -3" fill="none" stroke="#a06a58" stroke-width="1.6" opacity=".55"/>' +
        '<path d="M-21 3 C-10 12 9 13 23 1 C10 8 -8 8 -21 3 Z" fill="#3a211c"/>' +
        '<path d="M-13 8.5 l-3 6 M-4 10.5 l-1 7 M6 10 l3 6.5 M14 8 l5 5.5 M20 4 l7 3.5" stroke="#3a211c" stroke-width="1.5" stroke-linecap="round" fill="none"/>' +
        "</g>";
    };
    var kas = function (s) {
      var t = '<g transform="translate(300 0) scale(' + s + ' 1)">';
      t += '<path d="M20 263 C34 253 56 251 76 263 C57 258 37 260 22 268 Z" fill="#54362a" opacity=".82"/>';
      for (var k = 0; k < 11; k++) t += '<path d="M' + (22 + k * 4.6) + " " + (266 - Math.sin(k / 3.6) * 8) + " l7 -" + (4.5 - k * 0.32) + '" stroke="#4a2f24" stroke-width="1" opacity=".55" fill="none"/>';
      return t + "</g>";
    };
    return '<svg viewBox="0 0 600 740" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="' + i("ten") + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#dba385"/><stop offset=".3" stop-color="#f1c8ab"/><stop offset=".58" stop-color="#f7d5ba"/><stop offset="1" stop-color="#d89c7f"/></linearGradient>' +
      '<linearGradient id="' + i("boyun") + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9775d"/><stop offset=".45" stop-color="#dca387"/><stop offset="1" stop-color="#eabb9e"/></linearGradient>' +
      '<radialGradient id="' + i("golge") + '"><stop offset="0" stop-color="#a35c48" stop-opacity=".55"/><stop offset="1" stop-color="#a35c48" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + i("al") + '"><stop offset="0" stop-color="#e0705c" stop-opacity=".42"/><stop offset="1" stop-color="#e0705c" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + i("isik") + '"><stop offset="0" stop-color="#fff4e8" stop-opacity=".75"/><stop offset="1" stop-color="#fff4e8" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + i("onluk") + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f524c"/><stop offset=".45" stop-color="#1b342f"/><stop offset="1" stop-color="#0d1c1a"/></linearGradient>' +
      '<clipPath id="' + i("kirp") + '"><path d="' + yuz + '"/></clipPath></defs>' +
      /* boyun */
      '<path d="M262 380 C264 432 262 462 246 486 L300 530 L354 486 C338 462 336 432 338 380 Z" fill="' + u("boyun") + '"/>' +
      '<path d="M262 396 C276 440 324 446 338 396 C340 430 338 440 336 450 C318 470 282 470 264 450 Z" fill="#9c5f49" opacity=".28"/>' +
      /* kulaklar ve küpe */
      '<path d="M209 292 C192 278 188 304 196 326 C201 342 210 350 217 344 Z" fill="#e3ae91"/><path d="M391 292 C408 278 412 304 404 326 C399 342 390 350 383 344 Z" fill="#d89c7f"/>' +
      '<g fill="none" stroke="#e8c27a" stroke-width="3"><circle cx="203" cy="356" r="9"/><circle cx="397" cy="356" r="9"/></g>' +
      /* yüz */
      '<path d="' + yuz + '" fill="' + u("ten") + '"/>' +
      '<g clip-path="' + u("kirp") + '">' +
      '<ellipse cx="300" cy="184" rx="130" ry="44" fill="' + u("golge") + '"/>' +
      '<ellipse cx="292" cy="236" rx="56" ry="34" fill="' + u("isik") + '" opacity=".7"/>' +
      '<ellipse cx="246" cy="338" rx="38" ry="25" fill="' + u("al") + '"/><ellipse cx="354" cy="338" rx="38" ry="25" fill="' + u("al") + '"/>' +
      '<ellipse cx="240" cy="320" rx="26" ry="14" fill="' + u("isik") + '" opacity=".6"/>' +
      '<ellipse cx="206" cy="340" rx="24" ry="90" fill="' + u("golge") + '"/><ellipse cx="396" cy="340" rx="28" ry="94" fill="' + u("golge") + '"/>' +
      "</g>" + kas(-1) + kas(1) + goz(254, 287) + goz(346, 287) +
      /* burun: yalnız gölge ve ışık */
      '<path d="M309 282 C310 308 314 328 318 340 C320 346 316 350 310 349 C316 338 308 312 309 282 Z" fill="#b57159" opacity=".34"/>' +
      '<ellipse cx="299" cy="341" rx="7" ry="5" fill="' + u("isik") + '"/>' +
      '<path d="M284 345 C287 353 294 350 300 354 C306 350 313 353 316 345" fill="none" stroke="#a5604b" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>' +
      '<ellipse cx="300" cy="360" rx="17" ry="6" fill="' + u("golge") + '" opacity=".5"/>' +
      /* dudak */
      '<path d="M272 379 C282 376 289 369 295 370 C298 371 299 373 300 373 C301 373 302 371 305 370 C311 369 318 376 328 379 C318 381 309 382 300 381 C291 382 282 381 272 379 Z" fill="#b4534c"/>' +
      '<path d="M272 379 C282 381 291 382 300 381 C309 382 318 381 328 379 C321 392 311 397 300 397 C289 397 279 392 272 379 Z" fill="#cb6a60"/>' +
      '<path d="M270 378 C282 382 291 382.5 300 381.5 C309 382.5 318 382 330 378" fill="none" stroke="#8c3a37" stroke-width="1.4" stroke-linecap="round"/>' +
      '<ellipse cx="304" cy="389" rx="12" ry="3.2" fill="#f4b5a6" opacity=".75"/>' +
      '<ellipse cx="300" cy="408" rx="22" ry="8" fill="' + u("golge") + '" opacity=".4"/><ellipse cx="300" cy="421" rx="18" ry="9" fill="' + u("isik") + '" opacity=".5"/>' +
      /* kuaför önlüğü */
      '<path d="M254 470 C232 500 170 508 118 540 C64 574 38 640 26 740 L574 740 C562 640 536 574 482 540 C430 508 368 500 346 470 C338 492 320 503 300 503 C280 503 262 492 254 470 Z" fill="' + u("onluk") + '"/>' +
      '<path d="M254 470 C262 492 280 503 300 503 C320 503 338 492 346 470 L351 481 C342 507 322 518 300 518 C278 518 258 507 249 481 Z" fill="#10231f"/>' +
      '<path d="M249 481 C258 507 278 518 300 518 C322 518 342 507 351 481" fill="none" stroke="#e3b9a8" stroke-width="2" opacity=".8"/>' +
      '<circle cx="300" cy="530" r="6" fill="#e8c27a"/><circle cx="298" cy="528" r="2" fill="#fff6dd"/>' +
      '<g fill="none" stroke="#6b928a" stroke-linecap="round" opacity=".35"><path d="M268 520 C250 590 196 640 172 740" stroke-width="7"/><path d="M336 522 C356 600 410 650 420 740" stroke-width="3"/><path d="M180 540 C130 580 104 650 98 740" stroke-width="3"/></g>' +
      '<g fill="none" stroke="#06110f" stroke-linecap="round" opacity=".5"><path d="M288 538 C276 620 252 680 250 740" stroke-width="9"/><path d="M400 532 C450 580 478 650 486 740" stroke-width="8"/></g>' +
      "</svg>";
  }

  /* ---------- saç telleri ---------- */
  function rastgele(t) { return function () { t = (t * 16807) % 2147483647; return t / 2147483647; }; }
  function yumusak(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function ara(a, b, t) { return a + (b - a) * t; }
  function bez(a, b, c, d, t) { var m = 1 - t; return m * m * m * a + 3 * m * m * t * b + 3 * m * t * t * c + t * t * t * d; }

  var BAS = 12, SARKAN = 64, N = BAS + SARKAN;

  function telleriKur(kilit, adet, arka) {
    var r = rastgele(arka ? 7919 : 1237), liste = [];
    [-1, 1].forEach(function (s) {
      for (var k = 0; k < kilit; k++) {
        var tutam = { s: s, u: k / (kilit - 1), faz: r() * 6.28, boy: (r() - 0.5) * 22, teller: [] };
        for (var j = 0; j < adet; j++) {
          var z = r();
          tutam.teller.push({
            j: j / (adet - 1) - 0.5 + (r() - 0.5) * 0.18,
            boy: (r() - 0.5) * 34, faz: (r() - 0.5) * 0.7,
            ton: z < 0.26 ? 0 : z < 0.74 ? 1 : 2,
            isilti: r() < (k % 2 ? 0.55 : 0.1),
            kal: 0.7 + r() * 1.1,
          });
        }
        liste.push(tutam);
      }
    });
    /* dıştaki tutamlar önce çizilsin, yüzü çevreleyenler üstte kalsın */
    liste.sort(function (a, b) { return b.u - a.u; });
    return liste;
  }

  /* Bir telin noktaları. p: o anki ölçüler, T: tutam, t: tel (kılavuz için null) */
  function noktalar(out, p, T, t, arka) {
    var s = T.s, u = T.u, j = t ? t.j : 0;
    var yUc = 335 + p.boy * 3.75;
    var kisalik = 1 - yumusak(400, 540, yUc);
    var uc = yUc + T.boy * (1 - p.duz * 0.6) + (t ? t.boy * (1 - p.duz * 0.55) : 0) - (arka ? -6 : (1 - u) * 16 * (1 - kisalik));
    uc = ara(uc, uc - (yUc - 300) * 0.1, p.kivir);
    var rx, ry, c1x, c1y, c2x, c2y, ex, ey;
    if (arka) {
      rx = 300 + s * (4 + u * 30); ry = 172 + u * 8;
      ex = 300 + s * (30 + u * 92 + j * 20); ey = 300;
      c1x = rx + s * (30 + u * 48); c1y = ry - 8; c2x = ex + s * 14; c2y = ey - 80;
    } else {
      rx = 281 + s * (1.5 + u * 3); ry = 190 - u * 30 + j * 7;
      ex = 300 + s * (99 + u * 27 + j * 11); ey = 300 - u * 10;
      c1x = rx + s * (40 + u * 34); c1y = ry - 9 - u * 4;
      c2x = ex - s * (3 - u * 5); c2y = ey - 92 - u * 8;
    }
    var i, q, x, y, n = 0;
    for (i = 0; i < BAS; i++) {
      q = i / BAS;
      out[n++] = bez(rx, c1x, c2x, ex, q);
      out[n++] = bez(ry, c1y, c2y, ey, q);
    }
    for (i = 0; i < SARKAN; i++) {
      q = i / (SARKAN - 1);
      y = ara(ey, uc, q);
      var d = y - ey;
      /* yanakta hafif daralır, omuzda açılır */
      var yay = 9 * Math.sin(Math.min(1, d / 200) * Math.PI) * (0.3 + u) - 5 * yumusak(60, 130, d) * (1 - yumusak(150, 240, d)) * (1 - u);
      var omuz = yumusak(470, 640, y) * (arka ? (u - 0.35) * 34 : (u - 0.3) * 46);
      var ice = kisalik * yumusak(0.45, 1, q) * (arka ? 26 : 30) * (1 - p.kivir);
      /* uzun saçta uçlar tutam tutam toplanır */
      var topla = arka ? 0 : j * yumusak(0.55, 1, q) * (10 + p.kivir * -8);
      x = ex + s * (yay * (1 - p.duz * 0.55) + omuz - ice) - s * topla;
      var zarf = yumusak(255, 340, y);
      if (p.dalga > 0.002) {
        x += p.dalga * zarf * 14 * s * Math.sin(y * 0.069 + s * 0.6 + u * 1.3 + (t ? t.faz * 0.45 : 0));
        x += p.dalga * zarf * 8 * s;
      }
      if (p.kivir > 0.002) {
        var a = y * 0.19 + T.faz + (t ? t.faz : 0);
        x += p.kivir * zarf * (13 * Math.sin(a) + s * (18 + u * 26) * yumusak(270, 430, y) * (1 - 0.45 * yumusak(470, 650, y)));
        y += p.kivir * zarf * 7 * Math.cos(a);
      }
      out[n++] = x;
      out[n++] = y;
    }
    if (p.topuz > 0.002) {
      var v = Math.min(1, Math.max(0, (u * 8 + j + 0.5) / 9));
      var th = v * 1.66, hx, hy, kx, ky, bx, by;
      if (arka) { hx = 300 + s * (40 + v * 56); hy = 372 - v * 40; kx = 300 + s * (100 + u * 12); ky = 250; bx = 300 + s * u * 24; by = 168; }
      else {
        hx = 300 + s * 97 * Math.sin(th); hy = 292 - 96 * Math.cos(th);
        kx = 300 + s * (v * 124 - 5 + j * 5); ky = 164 + v * 46;
        bx = 300 + s * (v * 26 + j * 8); by = 150 + v * 8;
      }
      for (i = 0; i < N; i++) {
        q = i / (N - 1);
        var m = 1 - q;
        out[i * 2] = ara(out[i * 2], m * m * hx + 2 * m * q * kx + q * q * bx, p.topuz);
        out[i * 2 + 1] = ara(out[i * 2 + 1], m * m * hy + 2 * m * q * ky + q * q * by, p.topuz);
      }
    }
    return out;
  }

  function ciz(c, pts, son) {
    var k = son || N;
    c.beginPath();
    c.moveTo(pts[0], pts[1]);
    for (var i = 1; i < k - 1; i++) {
      c.quadraticCurveTo(pts[i * 2], pts[i * 2 + 1], (pts[i * 2] + pts[i * 2 + 2]) / 2, (pts[i * 2 + 1] + pts[i * 2 + 3]) / 2);
    }
    c.stroke();
  }

  function renk(a, k) {
    var r = a[0], g = a[1], b = a[2];
    if (k < 0) { r *= 1 + k; g *= 1 + k; b *= 1 + k; }
    else { r += (255 - r) * k; g += (245 - g) * k; b += (225 - b) * k; }
    return "rgb(" + (r | 0) + "," + (g | 0) + "," + (b | 0) + ")";
  }
  function karisim(a, b, t) { return [ara(a[0], b[0], t), ara(a[1], b[1], t), ara(a[2], b[2], t)]; }

  /* Kökten uca ışık bantları; ombre açıksa alt yarı ikinci tona döner */
  function boya(c, p, ton, koyuluk, ikinci) {
    var yUc = Math.max(420, 345 + p.boy * 3.75);
    var y0 = 140, y1 = yUc + 20;
    var g = c.createLinearGradient(0, y0, 0, y1);
    var ek = [-0.2, 0, 0.17][ton] + koyuluk;
    var parlak = [0.12, 0.27, 0.44][ton] * (1 + koyuluk * 1.6);
    var basla = 285 + (y1 - 285) * 0.22, bit = 285 + (y1 - 285) * 0.7;
    var duraklar = [[y0, -0.14], [176, 0], [197, parlak], [226, 0.02], [285, -0.12], [345, 0], [398, parlak * 0.8], [452, -0.04], [Math.max(500, y1 - 110), -0.1], [y1 - 46, parlak * 0.6], [y1, -0.02]];
    var sira = 0;
    duraklar.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (d) {
      var konum = Math.min(1, Math.max(sira, (d[0] - y0) / (y1 - y0)));
      sira = konum;
      var taban = ikinci ? p.ton2 : karisim(p.ana, p.ton2, p.ombre * yumusak(basla, bit, d[0]));
      g.addColorStop(konum, renk(taban, Math.max(-0.75, Math.min(0.85, d[1] + ek))));
    });
    return g;
  }

  function Ayna(kutu, ilk) {
    kutu.innerHTML = '<canvas class="sac sac--arka" aria-hidden="true"></canvas>' + yuzSvg(++sayac) + '<canvas class="sac sac--on" aria-hidden="true"></canvas>';
    var tuval = kutu.querySelectorAll("canvas");
    var arkaC = tuval[0].getContext("2d"), onC = tuval[1].getContext("2d");
    var ARKA = telleriKur(8, 15, true), ON = telleriKur(9, 17, false);
    var p = kopya(ilk), hedef = kopya(ilk), kare = 0, olcek = 1, kirpik = [];
    var A = new Float32Array(N * 2);
    var hizli = false, agir = false; /* hareket sırasında kare uzuyorsa tellerin bir kısmı çizilir */
    var azalt = window.matchMedia("(prefers-reduced-motion: reduce)");

    function kopya(o) { var y = {}; for (var k in o) y[k] = o[k].slice ? o[k].slice() : o[k]; return y; }

    function boyutla() {
      var g = kutu.clientWidth, dpr = Math.min(2, window.devicePixelRatio || 1);
      if (!g) return;
      var px = Math.round(g * dpr);
      olcek = px / W;
      [].forEach.call(tuval, function (t) { t.width = px; t.height = Math.round(px * H / W); });
      resim();
    }

    function tutamlar(c, liste, arka) {
      var koyu = arka ? -0.34 : 0;
      var stil = [boya(c, p, 0, koyu), boya(c, p, 1, koyu), boya(c, p, 2, koyu)];
      var isi = [boya(c, p, 1, koyu, true), boya(c, p, 2, koyu, true)];
      var dolgu = boya(c, p, 0, koyu - 0.08);
      var gen = (arka ? 27 : 17) * (1 + p.kivir * 0.35) * (1 - p.duz * 0.05) * (1 - p.topuz * 0.72);
      if (!arka && p.topuz > 0.01) kep(c);
      /* alt kütle: teller arasından zemin görünmesin */
      c.strokeStyle = dolgu;
      c.globalAlpha = 1;
      liste.forEach(function (T) {
        noktalar(A, p, T, null, arka);
        c.lineWidth = gen;
        ciz(c, A, Math.round(N * 0.82));
        c.lineWidth = gen * 0.5;
        ciz(c, A, Math.round(N * 0.93));
      });
      liste.forEach(function (T) {
        T.teller.forEach(function (t, sira) {
          if (hizli && sira % 3) return;
          noktalar(A, p, T, t, arka);
          var parla = t.isilti && p.rofle > 0.01;
          c.globalAlpha = 0.92;
          c.lineWidth = t.kal * (arka ? 2.1 : 1.45) * (hizli ? 2.1 : 1);
          c.strokeStyle = stil[t.ton];
          ciz(c, A);
          if (parla) {
            c.globalAlpha = p.rofle * 0.92;
            c.lineWidth = t.kal * (hizli ? 3 : 1.7);
            c.strokeStyle = isi[t.ton > 1 ? 1 : 0];
            ciz(c, A);
          }
        });
      });
      c.globalAlpha = 1;
    }

    /* Topuzda başı kaplayan geri toplanmış saç */
    function kep(c) {
      c.globalAlpha = p.topuz * p.topuz;
      c.fillStyle = renk(karisim(p.ana, p.ton2, p.ombre * 0.25), -0.22);
      c.beginPath();
      c.moveTo(203, 296);
      c.bezierCurveTo(190, 196, 230, 154, 300, 154);
      c.bezierCurveTo(370, 154, 410, 196, 397, 296);
      c.bezierCurveTo(394, 238, 362, 198, 300, 197);
      c.bezierCurveTo(238, 198, 206, 238, 203, 296);
      c.fill();
      c.globalAlpha = 1;
    }

    /* Topuzun kendisi: iç içe dönen teller */
    function topuz(c) {
      var a = p.topuz, R = (34 + p.boy * 0.3) * (0.4 + 0.6 * a), cx = 300, cy = 164 - R * 0.55, r = rastgele(331);
      var stil = [boya(c, p, 0, -0.04), boya(c, p, 1, 0), boya(c, p, 2, 0.05)];
      var ton2 = boya(c, p, 2, 0.05, true);
      c.globalAlpha = a;
      var g = c.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R * 1.25);
      var taban = karisim(p.ana, p.ton2, p.ombre * 0.6);
      g.addColorStop(0, renk(taban, 0.02));
      g.addColorStop(1, renk(taban, -0.45));
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(cx, cy, R * 1.16, R * 0.92, 0, 0, 7);
      c.fill();
      for (var i = 0; i < 150; i++) {
        var yr = R * (0.18 + r() * 0.95), bas = r() * 6.28, uz = 0.7 + r() * 1.7, egik = -0.35 + r() * 0.25;
        c.strokeStyle = p.rofle > 0.3 && i % 4 === 0 ? ton2 : i % 13 === 0 ? renk(taban, 0.3) : stil[i % 3];
        c.lineWidth = 1 + r() * 1.8;
        c.beginPath();
        c.ellipse(cx + (r() - 0.5) * 8, cy + (r() - 0.5) * 8, yr * 1.14, yr * 0.84, egik, bas, bas + uz);
        c.stroke();
      }
      c.globalAlpha = 1;
    }

    /* Topuzda şakaktan inen ince tutamlar */
    function perçem(c) {
      var r = rastgele(97);
      c.strokeStyle = renk(p.ana, -0.05);
      [-1, 1].forEach(function (s) {
        for (var i = 0; i < 9; i++) {
          var x = 300 + s * (93 + r() * 8), son = 370 + r() * 60;
          c.globalAlpha = p.topuz * 0.7;
          c.lineWidth = 0.6 + r() * 0.8;
          c.beginPath();
          c.moveTo(x - s * 10, 232);
          c.bezierCurveTo(x + s * 14, 275, x - s * (8 + r() * 8), 330, x + s * (r() * 14 - 2), son);
          c.stroke();
        }
      });
      c.globalAlpha = 1;
    }

    function kakul(c) {
      var a = p.kakul, r = rastgele(577);
      var stil = [boya(c, p, 0, 0), boya(c, p, 1, 0), boya(c, p, 2, 0)];
      var ton2 = boya(c, p, 1, 0, true);
      var i, q;
      c.globalAlpha = Math.min(1, a * 1.4);
      for (i = 0; i < 230; i++) {
        q = (i + r()) / 230;
        var kenar = Math.pow(Math.abs(q - 0.5) * 2, 3);
        var ux = 207 + q * 186 + (r() - 0.5) * 8, uy = 258 + kenar * 44 + r() * 9 - (i % 11 === 0 ? 10 : 0);
        var bx = 292 + (q - 0.5) * 92, by = 166 + Math.abs(q - 0.5) * 30;
        uy = ara(by + 14, uy, a);
        var dal = (p.dalga * 5 + p.kivir * 11) * Math.sin(q * 38);
        c.strokeStyle = p.rofle > 0.3 && i % 6 === 0 ? ton2 : stil[i % 3];
        c.lineWidth = 0.9 + r() * 1.5;
        c.beginPath();
        c.moveTo(bx, by);
        c.bezierCurveTo(ara(bx, ux, 0.6), by + 4, ux + (q - 0.5) * 22 + dal, ara(by, uy, 0.55), ux - dal * 0.4, uy);
        c.stroke();
      }
      c.globalAlpha = 1;
    }

    /* Makasla kesilen uçlar */
    function kirpintilar() {
      var c = onC;
      c.lineWidth = 2;
      kirpik.forEach(function (k) {
        c.globalAlpha = Math.max(0, k.omur);
        c.strokeStyle = renk(p.ana, k.i % 2 ? 0.2 : -0.05);
        c.beginPath();
        c.moveTo(k.x, k.y);
        c.quadraticCurveTo(k.x + Math.cos(k.a) * 10 + 4, k.y + Math.sin(k.a) * 10, k.x + Math.cos(k.a) * k.u, k.y + Math.sin(k.a) * k.u);
        c.stroke();
      });
      c.globalAlpha = 1;
    }

    function resim() {
      [arkaC, onC].forEach(function (c) {
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.clearRect(0, 0, c.canvas.width, c.canvas.height);
        c.setTransform(olcek, 0, 0, olcek, 0, 0);
        c.lineCap = "round";
        c.lineJoin = "round";
      });
      tutamlar(arkaC, ARKA, true);
      if (p.topuz > 0.01) topuz(arkaC);
      tutamlar(onC, ON, false);
      if (p.topuz > 0.01) perçem(onC);
      if (p.kakul > 0.01) kakul(onC);
      kirpintilar();
    }

    function adim() {
      var surer = false, k, i;
      for (k in hedef) {
        var h = hedef[k];
        if (h.length) {
          for (i = 0; i < 3; i++) {
            if (Math.abs(h[i] - p[k][i]) > 0.8) { p[k][i] += (h[i] - p[k][i]) * 0.18; surer = true; } else p[k][i] = h[i];
          }
        } else if (Math.abs(h - p[k]) > (k === "boy" ? 0.25 : 0.006)) {
          p[k] += (h - p[k]) * (k === "boy" ? 0.3 : 0.16);
          surer = true;
        } else p[k] = h;
      }
      kirpik = kirpik.filter(function (z) {
        z.v += 0.55; z.x += z.vx; z.y += z.v; z.a += z.don; z.omur -= 0.022;
        return z.omur > 0 && z.y < H;
      });
      var t0 = performance.now();
      hizli = agir && surer;
      resim();
      if (!hizli && surer && performance.now() - t0 > 9) agir = true;
      hizli = false;
      kare = surer || kirpik.length ? requestAnimationFrame(adim) : 0;
    }

    this.ayarla = function (yeni, hemen) {
      for (var k in yeni) hedef[k] = yeni[k].slice ? yeni[k].slice() : yeni[k];
      if (hemen || azalt.matches) { p = kopya(hedef); kirpik = []; resim(); return; }
      if (!kare) kare = requestAnimationFrame(adim);
    };
    this.kirp = function (yUc) {
      if (azalt.matches || kirpik.length > 90) return;
      for (var i = 0; i < 8; i++) {
        var s = i % 2 ? 1 : -1;
        kirpik.push({ i: i, x: 300 + s * (70 + Math.random() * 80), y: yUc - Math.random() * 14, vx: s * Math.random() * 1.6, v: -Math.random() * 2, a: 1.2 + Math.random(), don: (Math.random() - 0.5) * 0.2, u: 12 + Math.random() * 22, omur: 1 });
      }
    };
    if (window.ResizeObserver) new ResizeObserver(boyutla).observe(kutu);
    else window.addEventListener("resize", boyutla);
    boyutla();
  }

  window.SacAynasi = Ayna;
})();
