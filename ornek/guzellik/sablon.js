/* Saç evi: makasla boy ayarlanan çizim, işlem ve saat seçimi, hazır randevu mesajı. */
(function () {
  "use strict";
  var A = window.AYAR, S = window.Sablon, esc = S.esc;
  var $ = function (id) { return document.getElementById(id); };
  var TUR = ["kadin", "erkek", "karma", "guzellik"].indexOf(A.salonTuru) < 0 ? "karma" : A.salonTuru;
  var HIZMET = A.hizmetler || [], KISI = A.calisanlar || [];
  var GUN = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
  var KISA_GUN = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
  function kucuk(m) { return String(m).toLocaleLowerCase("tr-TR"); }
  function sinirla(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function adim(a, b, v) { var t = sinirla((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  /* ============================== SEÇİMLER ============================== */
  var TIP = { duz: "Düz", dalgali: "Dalgalı", kivircik: "Kıvırcık" };
  var UZUN_BOY = [
    { deger: 23, ad: "Çene hizası", cumle: "çene hizasında" },
    { deger: 32, ad: "Omuz üstü", cumle: "omuz hizasında" },
    { deger: 40, ad: "Omuz altı", cumle: "omuz altında" },
    { deger: 50, ad: "Sırt ortası", cumle: "sırt ortasında" },
    { deger: 64, ad: "Bel", cumle: "bel hizasında" }
  ];
  var KISA_BOY = [
    { deger: 4, ad: "Kısa, 4 cm kadar", cumle: "üstte kısa" },
    { deger: 7, ad: "Orta, 7 cm kadar", cumle: "üstte orta boy" },
    { deger: 12, ad: "Uzun, 12 cm kadar", cumle: "üstte uzun" }
  ];
  var UC = { kut: "Küt", katli: "Katlı" };
  var YAN = { makas: ["Makasla", 30, "yanlar makasla"], n4: ["4 numara", 14, "yanlar 4 numara"], n3: ["3 numara", 10.5, "yanlar 3 numara"], n2: ["2 numara", 7, "yanlar 2 numara"], n1: ["1 numara", 4, "yanlar 1 numara"], n0: ["Sıfıra yakın", 1.4, "yanlar sıfıra yakın"] };
  var SAKAL = { kalsin: ["Olduğu gibi", 20, ""], mm9: ["9 mm", 9, "9 mm kalsın"], mm3: ["3 mm", 3.5, "3 mm kalsın"], tiras: ["Tıraş", 0, "tıraş"], yok: ["Sakalım yok", 0, ""] };
  var RENK = {
    siyah: { ad: "Siyah", r: ["#0b090b", "#1d191d", "#3b343b", "#8b808c"] },
    kahve: { ad: "Kahve", r: ["#22110a", "#44261a", "#704429", "#c2946c"] },
    kumral: { ad: "Kumral", r: ["#48301b", "#765232", "#a47b4e", "#e6c795"] },
    sari: { ad: "Sarı", r: ["#86652f", "#b38e4f", "#d8ba7c", "#fdedc2"] },
    kizil: { ad: "Kızıl", r: ["#46160c", "#822d16", "#b5512a", "#f0a878"] },
    kir: { ad: "Kır", r: ["#45454c", "#76767f", "#a9aab3", "#eceef3"] }
  };
  var D = {
    mod: TUR === "erkek" ? "kisa" : "uzun", tip: "dalgali", renk: "kahve", renkSecildi: false,
    uzunBoy: 40, uzunKes: 8, uc: "katli", kisaBoy: 7, kisaKes: 3, yan: "n2", sakal: "kalsin",
    oynadi: false, islem: [], kisi: -1, gun: -1, saat: null,
    bicim: "badem", tboy: "orta", oje: "bordo"
  };
  var ilkKesim = HIZMET.findIndex(function (h) { return h.sahne === "kesim"; });
  if (TUR !== "guzellik" && ilkKesim >= 0) D.islem.push(ilkKesim);
  var TIRNAK_VAR = TUR === "guzellik" && HIZMET.some(function (h) { return h.sahne === "tirnak"; });
  var SAC = TUR !== "guzellik";

  function enKisa() { return D.mod === "uzun" ? 14 : 1; }
  function boy() { return D.mod === "uzun" ? D.uzunBoy : D.kisaBoy; }
  function kes() { return D.mod === "uzun" ? D.uzunKes : D.kisaKes; }
  function kesYaz(v) {
    v = sinirla(Math.round(v), 0, boy() - enKisa());
    if (D.mod === "uzun") D.uzunKes = v; else D.kisaKes = v;
  }
  function sec(sahne) {
    var zaten = D.islem.some(function (i) { return HIZMET[i].sahne === sahne; });
    var i = HIZMET.findIndex(function (h) { return h.sahne === sahne; });
    if (!zaten && i >= 0) D.islem.push(i);
  }

  /* =============================== ÇİZİM =============================== */
  var W = 640, H = 900, CX = 300, TEPE = 80, CM = 11;
  var tuval = $("tuval"), ctx = tuval.getContext("2d"), olcek = 1;

  function rastgele(tohum) {
    return function () {
      tohum = (tohum + 0x6d2b79f5) | 0;
      var t = Math.imul(tohum ^ (tohum >>> 15), 1 | tohum);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function yol(c, d) { return c.fill(new Path2D(d)); }
  function gecis(c, x0, y0, x1, y1, duraklar) {
    var g = c.createLinearGradient(x0, y0, x1, y1);
    duraklar.forEach(function (d) { g.addColorStop(d[0], d[1]); });
    return g;
  }

  /* Gövde, boyun, yanak ve kulak. Yüz çizilmez: baş arkadan, hafif sağa dönük. */
  var ORTU = "M248 368C215 420 120 432 76 496C40 552 30 700 14 900H626C606 700 598 560 558 500C515 440 408 424 362 368Z";
  var BOYUN = "M250 262C254 318 246 356 232 392C268 424 342 424 378 392C362 360 358 326 362 290Z";
  var BAS = "M295 78C222 78 180 136 182 208C183 258 210 296 244 312C282 330 330 326 354 314C368 326 392 332 406 320C424 306 428 284 420 262C416 248 418 236 414 222C412 140 372 78 295 78Z";
  function govde(c) {
    var ortu = getComputedStyle(document.documentElement).getPropertyValue("--ortu").trim() || "#2b3a8c";
    c.fillStyle = gecis(c, 200, 0, 420, 0, [[0, "#a06e57"], [0.45, "#c99a7c"], [1, "#e0b697"]]); yol(c, BOYUN);
    c.fillStyle = "rgba(70,32,20,.28)"; yol(c, "M250 262C260 320 340 340 362 292L362 320C330 362 275 355 252 320Z");
    c.fillStyle = ortu; yol(c, ORTU);
    /* çok koyu marka renginde koyu saç kaybolmasın */
    var o = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(ortu);
    if (o && parseInt(o[1], 16) * 0.3 + parseInt(o[2], 16) * 0.6 + parseInt(o[3], 16) * 0.1 < 45) { c.fillStyle = "rgba(220,225,240,.26)"; yol(c, ORTU); }
    c.fillStyle = gecis(c, 40, 0, 600, 0, [[0, "rgba(0,0,0,.34)"], [0.3, "rgba(255,255,255,.10)"], [0.55, "rgba(255,255,255,.04)"], [1, "rgba(0,0,0,.30)"]]); yol(c, ORTU);
    c.lineCap = "round";
    [[150, 470, 118, 620, 100, 900, 16], [205, 440, 196, 640, 210, 900, 10], [455, 460, 492, 610, 505, 900, 18], [396, 440, 410, 660, 396, 900, 9], [300, 450, 312, 620, 300, 900, 22]].forEach(function (k, i) {
      c.strokeStyle = i % 2 ? "rgba(255,255,255,.10)" : "rgba(0,0,0,.16)"; c.lineWidth = k[6];
      c.beginPath(); c.moveTo(k[0], k[1]); c.quadraticCurveTo(k[2], k[3], k[4], k[5]); c.stroke();
    });
    c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 9;
    c.beginPath(); c.moveTo(246, 374); c.bezierCurveTo(272, 414, 338, 414, 365, 374); c.stroke();

    c.fillStyle = gecis(c, 190, 0, 425, 0, [[0, "#9c6a54"], [0.5, "#c49578"], [1, "#e3bb9c"]]); yol(c, BAS);
    /* kulak */
    c.fillStyle = "#d3a284"; yol(c, "M372 214C384 190 410 196 408 224C407 244 398 262 384 260C374 258 368 236 372 214Z");
    c.strokeStyle = "rgba(110,55,40,.55)"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(380, 213); c.bezierCurveTo(396, 202, 406, 220, 396, 236); c.quadraticCurveTo(386, 240, 388, 250); c.stroke();
    /* çene gölgesi */
    c.strokeStyle = "rgba(110,55,40,.3)"; c.lineWidth = 6;
    c.beginPath(); c.moveTo(356, 312); c.quadraticCurveTo(392, 332, 416, 296); c.stroke();
  }

  /* ---- uzun saç: üç katman, her biri bir kez çizilip saklanır ---- */
  var katmanlar = [], katmanAnahtar = "";
  function tutamX(y, u, tip) {
    var gen = tip === "kivircik" ? 1.3 : tip === "dalgali" ? 1.12 : 1;
    var kulakArkasi = u > 0 ? u * u * 30 * adim(150, 280, y) * (1 - adim(280, 420, y)) : 0;
    if (y < 200) { var k = (200 - y) / 123; return CX - kulakArkasi + u * 132 * Math.sqrt(Math.max(0, 1 - k * k)); }
    return CX - kulakArkasi + u * (132 + (gen - 1) * 132 * adim(200, 420, y) - 20 * adim(215, 330, y) + 50 * adim(350, 760, y)) + 6 * adim(200, 300, y);
  }
  function uzunKatman(k) {
    var c = document.createElement("canvas");
    c.width = Math.round(W * olcek); c.height = Math.round(H * olcek);
    var x = c.getContext("2d"); x.setTransform(olcek, 0, 0, olcek, 0, 0);
    x.lineCap = "round"; x.lineJoin = "round";
    var r = rastgele(41 + k * 977), renk = RENK[D.renk].r, tip = D.tip, son = TEPE + D.uzunBoy * CM;
    var tonlar = [0, 1, 2].map(function (v) {
      var taban = renk[v === 0 ? 0 : 1], orta = renk[v === 2 ? 2 : 1], ust = renk[v === 0 ? 1 : v === 1 ? 2 : 3];
      return gecis(x, 0, TEPE, 0, 830, [[0, taban], [0.09, ust], [0.18, orta], [0.29, taban], [0.42, orta], [0.55, ust], [0.66, taban], [0.82, orta], [1, taban]]);
    });
    var adet = (tip === "kivircik" ? [13, 12, 9] : [17, 15, 11])[k], yayil = [1.02, 0.97, 0.8][k];
    var adimY = tip === "kivircik" ? 2.6 : 7;
    function iz(u, faz, sapma, bitis, bas, genlikKat) {
      x.beginPath();
      for (var y = bas; y <= bitis; y += y < 180 ? 3 : adimY) {
        var px = tutamX(y, u, tip) + sapma * (0.15 + 0.85 * adim(90, 230, y)), py = y, a;
        if (tip === "duz") px += 1.6 * Math.sin(y / 74 + faz);
        else if (tip === "dalgali") px += 14 * genlikKat * adim(135, 300, y) * Math.sin(y / 23 + faz);
        else { a = 12 * genlikKat * adim(92, 180, y); px += a * Math.sin(y / 9.4 + faz); py += a * 0.95 * Math.cos(y / 9.4 + faz); }
        if (y === bas) x.moveTo(px, py); else x.lineTo(px, py);
      }
      x.stroke();
    }
    var i, j, u, faz;
    for (i = 0; i < adet; i++) {
      u = (-1 + (2 * (i + 0.5)) / adet) * yayil + (r() - 0.5) * 0.08;
      faz = tip === "kivircik" ? r() * 6.3 : i * 0.55 + k * 1.3 + (r() - 0.5) * 0.9;
      var tson = son - 6 - r() * 16;
      /* tutamın gövdesi */
      x.globalAlpha = k === 0 ? 1 : tip === "kivircik" ? 0.85 : 0.6; x.strokeStyle = renk[0]; x.lineWidth = tip === "kivircik" ? 17 : 24;
      iz(u, faz, 0, tson - 22, TEPE - 1, 1);
      x.globalAlpha = 1;
      x.lineWidth = tip === "kivircik" ? 20 : 15; x.strokeStyle = tonlar[k === 0 ? 0 : 1];
      iz(u, faz, 0, tson - 40, TEPE + 1, 1);
      var tel = tip === "kivircik" ? 15 : 17;
      for (j = 0; j < tel; j++) {
        var ton = r() < 0.2 ? 0 : r() < 0.62 ? 1 : 2;
        x.strokeStyle = tonlar[ton];
        x.lineWidth = 0.8 + r() * (tip === "kivircik" ? 1.7 : 1.5);
        x.globalAlpha = 0.72 + r() * 0.28;
        iz(u, faz + (r() - 0.5) * (tip === "kivircik" ? 0.7 : 0.5), (r() - 0.5) * (tip === "kivircik" ? 17 : 27), son - r() * 30 + 4, TEPE - 1 + r() * 8, 0.85 + r() * 0.3);
      }
      x.globalAlpha = 1;
    }
    /* hacim: sol üstten ışık, kenarlarda ve ensenin altında gölge, tepede kavisli parlaklık */
    x.globalCompositeOperation = "source-atop";
    x.fillStyle = gecis(x, 110, 0, 500, 0, [[0, "rgba(8,6,18,.55)"], [0.24, "rgba(8,6,18,.06)"], [0.4, "rgba(255,244,224,.07)"], [0.62, "rgba(8,6,18,.08)"], [1, "rgba(8,6,18,.55)"]]);
    x.fillRect(0, 0, W, H);
    x.fillStyle = gecis(x, 0, 215, 0, 420, [[0, "rgba(8,6,18,0)"], [0.45, "rgba(8,6,18,.17)"], [1, "rgba(8,6,18,0)"]]);
    x.fillRect(0, 215, W, 205);
    var isik = renk[3];
    x.strokeStyle = isik;
    [[46, 0.07], [28, 0.09], [13, 0.12]].forEach(function (b) {
      x.lineWidth = b[0]; x.globalAlpha = b[1] * (tip === "kivircik" ? 0.6 : 1);
      x.beginPath(); x.ellipse(CX - 6, 228, 96, 96, 0, Math.PI * 1.13, Math.PI * 1.82); x.stroke();
      x.beginPath(); x.moveTo(CX - 135, 520); x.quadraticCurveTo(CX - 20, 478, CX + 110, 505); x.stroke();
    });
    x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
    return c;
  }
  function uzunHazirla() {
    var anahtar = [D.tip, D.renk, D.uzunBoy, olcek].join();
    if (anahtar !== katmanAnahtar) { katmanlar = [0, 1, 2].map(uzunKatman); katmanAnahtar = anahtar; }
  }
  /* Kesim kenarı: kütte düz, katlıda her katman biraz daha yukarıda ve dişli */
  function kenar(c, k, y) {
    var katli = D.uc === "katli", r = rastgele(7 + k), px, f, kisalma = katli ? Math.max(0, y - 205) * [0, 0.13, 0.27][k] : 0;
    c.beginPath(); c.moveTo(-10, -60); c.lineTo(W + 10, -60);
    for (px = W + 10; px >= -10; px -= katli ? 9 : 16) {
      f = (px - CX) / 200;
      var py = y - kisalma + (katli ? 26 * Math.max(-0.4, 1 - Math.abs(f) * 1.3) - 8 + (r() - 0.5) * 24 : 9 * (1 - f * f) - 4 + (r() - 0.5) * 3);
      c.lineTo(px, py);
    }
    c.closePath();
  }
  function uzunCiz() {
    uzunHazirla();
    var y = TEPE + (D.uzunBoy - D.uzunKes) * CM + (D.uzunKes ? 0 : 6), k;
    govde(ctx);
    if (D.uzunKes) {
      ctx.globalAlpha = 0.22;
      for (k = 0; k < 3; k++) ctx.drawImage(katmanlar[k], 0, 0, W, H);
      ctx.globalAlpha = 1;
    }
    for (k = 0; k < 3; k++) {
      ctx.save(); kenar(ctx, k, y); ctx.clip();
      ctx.shadowColor = "rgba(5,3,12,.45)"; ctx.shadowBlur = 9 * olcek; ctx.shadowOffsetY = 4 * olcek;
      ctx.drawImage(katmanlar[k], 0, 0, W, H);
      ctx.restore();
    }
    return y;
  }

  /* ---- kısa saç ve sakal ---- */
  var KAFA = "M295 77C222 77 179 136 181 208C182 250 200 283 228 300C262 320 318 318 340 304C356 284 358 258 368 240C366 212 376 193 392 190C398 198 398 215 396 232L406 236C410 205 416 190 413 172C404 120 366 77 295 77Z";
  var CENE = "M386 214C394 212 397 222 396 232C398 252 402 268 412 276C416 270 420 266 422 268C430 290 424 314 406 324C390 336 368 328 356 312C372 308 386 290 387 262C388 246 384 228 386 214Z";
  var kafaYolu = new Path2D(KAFA), ceneYolu = new Path2D(CENE);
  function sacTeli(c, x, y, ex, ey, kx, ky, tip, faz) {
    c.beginPath(); c.moveTo(x, y);
    if (tip === "duz") c.quadraticCurveTo(kx, ky, ex, ey);
    else {
      var n = tip === "kivircik" ? 14 : 8, dx = ex - x, dy = ey - y, L = Math.sqrt(dx * dx + dy * dy) || 1;
      var g = Math.min(tip === "kivircik" ? 4.6 : 3.2, L * 0.14), w = L / (tip === "kivircik" ? 4 : 7);
      for (var i = 1; i <= n; i++) {
        var t = i / n, s = 1 - t, a = faz + t * w;
        var px = s * s * x + 2 * s * t * kx + t * t * ex, py = s * s * y + 2 * s * t * ky + t * t * ey;
        c.lineTo(px + g * Math.cos(a) * (tip === "kivircik" ? 1 : dy / L), py + g * Math.sin(a) * (tip === "kivircik" ? 1 : -dx / L));
      }
    }
    c.stroke();
  }
  function ustKubbe(c, L) {
    c.beginPath(); c.moveTo(188, 186);
    c.bezierCurveTo(176 - L * 0.12, 124 - L * 0.55, 232 - L * 0.1, 78 - L * 0.72, 296, 78 - L * 0.7);
    c.bezierCurveTo(360 + L * 0.3, 78 - L * 0.78, 420 + L * 0.24, 114 - L * 0.4, 410, 170);
    c.bezierCurveTo(352, 138, 262, 138, 188, 186); c.closePath();
  }
  function kisaSac(c, ust, yanMm, renk, tip) {
    var L = ust * CM, yan = yanMm * 1.1, r = rastgele(113), i, x, y;
    c.lineCap = "round";
    /* yanlar ve ense */
    c.save(); c.globalAlpha = sinirla(0.2 + yanMm / 22, 0.28, 1); c.fillStyle = renk[0]; c.fill(kafaYolu); c.restore();
    var aralik = yanMm < 8 ? 4.6 : 6.4;
    for (y = 130; y < 322; y += aralik) for (x = 180; x < 414; x += aralik) {
      var px = x + (r() - 0.5) * aralik, py = y + (r() - 0.5) * aralik;
      if (!noktada(kafaYolu, px, py)) continue;
      var sonme = D.yan === "makas" ? 1 : 1 - 0.78 * adim(215, 312, py);
      var u = Math.max(1, yan * sonme * (0.85 + r() * 0.3) + L * 0.16 * (1 - adim(140, 195, py)));
      c.globalAlpha = sinirla(0.35 + u / 12, 0.4, 0.95) * (0.55 + 0.45 * sonme);
      c.strokeStyle = renk[r() < 0.5 ? 0 : r() < 0.93 ? 1 : 2]; c.lineWidth = u < 5 ? 1.5 : 1.2;
      var yx = (px - 300) / 120;
      sacTeli(c, px, py, px + u * (0.22 + 0.2 * yx), py + u * 0.95, px + u * 0.1, py + u * 0.45, u < 7 ? "duz" : tip, (px + py) / 14);
    }
    c.save(); c.clip(kafaYolu); c.globalAlpha = 1;
    c.fillStyle = gecis(c, 180, 0, 415, 0, [[0, "rgba(12,6,16,.42)"], [0.35, "rgba(12,6,16,0)"], [0.6, "rgba(255,240,220,.07)"], [1, "rgba(12,6,16,.25)"]]);
    c.fillRect(170, 150, 260, 180); c.restore();
    /* üst */
    c.globalAlpha = 1; c.fillStyle = gecis(c, 0, 108, 0, 188, [[0, renk[0]], [0.45, renk[0] + "cc"], [1, renk[0] + "00"]]); ustKubbe(c, L * 0.5); c.fill();
    var n = 820;
    for (i = 0; i < n; i++) {
      var f = i / n, sx = 194 + r() * 208;
      var egri = Math.pow((sx - 298) / 122, 2), ustY = 82 + egri * 62, altY = 176 - egri * 26;
      var sy = ustY + Math.pow(r(), 1.1) * Math.max(6, altY - ustY + 16);
      var yuksek = L * (0.62 + r() * 0.3) * (1 - adim(105, 185, sy) * 0.55);
      var ex = sx + yuksek * (0.5 + 0.2 * r()) + 4, ey = sy - yuksek * (0.78 - 0.2 * egri) + (1 - adim(1, 5, ust)) * 5;
      var ton = f < 0.34 ? 0 : f < 0.72 ? 1 : f < 0.955 ? 2 : 3;
      c.strokeStyle = renk[ton]; c.globalAlpha = ton === 3 ? 0.55 : 0.92; c.lineWidth = 0.9 + r() * 1.3;
      sacTeli(c, sx, sy, ex, ey, sx - yuksek * 0.04, sy - yuksek * 0.86, tip, r() * 6);
    }
    c.save(); ustKubbe(c, L * 0.6); c.clip(); c.globalAlpha = 0.16; c.strokeStyle = renk[3];
    [26, 12].forEach(function (g) { c.lineWidth = g; c.beginPath(); c.moveTo(214, 134); c.quadraticCurveTo(270, 76 - L * 0.55, 384, 100 - L * 0.4); c.stroke(); });
    c.restore(); c.globalAlpha = 1;
  }
  var olcumTuvali = document.createElement("canvas").getContext("2d");
  function noktada(p, x, y) { return olcumTuvali.isPointInPath(p, x, y); }
  function sakalCiz(c, mm, renk, tip) {
    if (!mm) {
      if (D.sakal === "tiras") { c.save(); c.clip(new Path2D(BAS)); c.fillStyle = "rgba(60,60,80,.16)"; c.fill(ceneYolu); c.restore(); }
      return;
    }
    var r = rastgele(331), uz = 2 + mm * 0.75, x, y;
    c.save(); c.globalAlpha = sinirla(mm / 24, 0.18, 0.85); c.fillStyle = renk[0]; c.fill(ceneYolu); c.restore();
    for (y = 212; y < 334; y += 3.6) for (x = 352; x < 430; x += 3.6) {
      var px = x + (r() - 0.5) * 4, py = y + (r() - 0.5) * 4;
      if (!noktada(ceneYolu, px, py)) continue;
      var u = uz * (0.65 + r() * 0.6);
      c.strokeStyle = renk[r() < 0.45 ? 0 : r() < 0.85 ? 1 : 2]; c.lineWidth = 1.2; c.globalAlpha = 0.9;
      sacTeli(c, px, py, px + u * 0.45, py + u * 0.8, px + u * 0.1, py + u * 0.5, mm > 8 ? tip : "duz", r() * 6);
    }
    c.globalAlpha = 1;
  }
  var KB = 1.45, KX = 320 - 300 * 1.45, KY = 440 - 230 * 1.45;
  function kisaCiz() {
    var renk = RENK[D.renk].r, hedef = D.kisaBoy - D.kisaKes;
    ctx.save(); ctx.translate(KX, KY); ctx.scale(KB, KB);
    govde(ctx);
    if (D.kisaKes) {
      ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = renk[1]; ustKubbe(ctx, D.kisaBoy * CM * 0.98); ctx.fill();
      ctx.globalAlpha = 0.6; ctx.strokeStyle = renk[0]; ctx.lineWidth = 1.6; ctx.setLineDash([5, 5]); ctx.stroke(); ctx.restore();
    }
    kisaSac(ctx, hedef, YAN[D.yan][1], renk, D.tip);
    sakalCiz(ctx, SAKAL[D.sakal][1], renk, D.tip);
    ctx.restore();
    return KY + KB * (80 - hedef * CM * 0.72);
  }

  /* ---- çizimi yenile ---- */
  var bekliyor = false;
  function boyutla() {
    var w = tuval.clientWidth;
    if (!w) return;
    var yeni = sinirla((w * Math.min(window.devicePixelRatio || 1, 2)) / W, 0.6, 1.5);
    yeni = Math.round(yeni * 20) / 20;
    if (yeni !== olcek || tuval.width !== Math.round(W * yeni)) {
      olcek = yeni; tuval.width = Math.round(W * olcek); tuval.height = Math.round(H * olcek);
      ciz();
    }
  }
  function cizSimdi() {
    bekliyor = false;
    ctx.setTransform(olcek, 0, 0, olcek, 0, 0); ctx.clearRect(0, 0, W, H);
    var y = D.mod === "uzun" ? uzunCiz() : kisaCiz();
    $("kesim").style.top = (y / H) * 100 + "%";
  }
  function ciz() {
    if (!SAC) return;
    if (!bekliyor) { bekliyor = true; requestAnimationFrame(cizSimdi); }
  }

  /* ============================== MAKAS ============================== */
  var makas = $("makas"), surukleme = null;
  function kesimYaz() {
    var v = kes(), en = boy() - enKisa();
    var yazi = v ? "yaklaşık " + v + " cm kısalır" : D.mod === "uzun" ? "boy aynı kalır" : "üst aynı kalır";
    $("kesim-yazi").textContent = yazi;
    makas.setAttribute("aria-label", D.mod === "uzun" ? "Kesilecek boy" : "Üstten kesilecek boy");
    makas.setAttribute("aria-valuemin", 0);
    makas.setAttribute("aria-valuemax", en);
    makas.setAttribute("aria-valuenow", v);
    makas.setAttribute("aria-valuetext", yazi);
    tuval.setAttribute("aria-label", (D.mod === "uzun" ? "Arkadan yandan görünen " : "Arkadan yandan görünen baş, ") + kucuk(TIP[D.tip]) + " " + (D.mod === "uzun" ? "uzun saç, " : "kısa saç ve çene hattı, ") + yazi);
  }
  function kesDegisti(v) {
    var onceki = kes();
    D.oynadi = true;
    kesYaz(v);
    if (kes() === onceki) return;
    if (kes() > 0) sec("kesim");
    kesimYaz(); ciz(); yenile();
  }
  makas.addEventListener("pointerdown", function (e) {
    e.preventDefault();
    makas.focus({ preventScroll: true });
    try { makas.setPointerCapture(e.pointerId); } catch (x) {}
    surukleme = { id: e.pointerId, y: e.clientY, kes: kes() };
  });
  makas.addEventListener("pointermove", function (e) {
    if (!surukleme || e.pointerId !== surukleme.id) return;
    var mantik = ((e.clientY - surukleme.y) * H) / tuval.clientHeight;
    var birim = D.mod === "uzun" ? CM : CM * 0.72 * KB;
    kesDegisti(surukleme.kes - mantik / birim);
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (t) { makas.addEventListener(t, function () { surukleme = null; }); });
  makas.addEventListener("keydown", function (e) {
    var fark = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5, Home: -100, End: 100 }[e.key];
    if (fark == null) return;
    e.preventDefault();
    kesDegisti(kes() + fark);
  });

  /* ============================ SEÇİM HAPLARI ============================ */
  function hap(ad, deger, etiket, secili, ek, tur) {
    return '<label><input type="' + (tur || "radio") + '" name="' + ad + '" value="' + esc(deger) + '"' + (secili ? " checked" : "") + "><span>" + (ek || "") + esc(etiket) + "</span></label>";
  }
  function grup(el, ad, liste, secili, ek) {
    $(el).innerHTML = liste.map(function (l) { return hap(ad, l[0], l[1], String(l[0]) === String(secili), ek ? ek(l[0]) : ""); }).join("");
  }
  function sacFormu() {
    var uzun = D.mod === "uzun";
    grup("tipler", "tip", Object.keys(TIP).map(function (k) { return [k, TIP[k]]; }), D.tip);
    $("boy-baslik").textContent = uzun ? "Şimdiki boy" : "Üstte şimdiki boy";
    grup("boylar", "boy", (uzun ? UZUN_BOY : KISA_BOY).map(function (b) { return [b.deger, b.ad]; }), boy());
    grup("uclar", "uc", Object.keys(UC).map(function (k) { return [k, UC[k]]; }), D.uc);
    grup("yanlar", "yan", Object.keys(YAN).map(function (k) { return [k, YAN[k][0]]; }), D.yan);
    grup("sakallar", "sakal", Object.keys(SAKAL).map(function (k) { return [k, SAKAL[k][0]]; }), D.sakal);
    grup("renkler", "renk", Object.keys(RENK).map(function (k) { return [k, RENK[k].ad]; }), D.renk, function (k) { return '<i style="background:' + RENK[k].r[2] + '" aria-hidden="true"></i>'; });
    $("g-uc").hidden = !uzun; $("g-yan").hidden = uzun; $("g-sakal").hidden = uzun;
    document.querySelectorAll("#kip button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.kip === D.mod)); });
  }
  $("sac-secimleri").addEventListener("change", function (e) {
    var t = e.target, v = t.value;
    if (t.name === "tip") D.tip = v;
    if (t.name === "renk") { D.renk = v; D.renkSecildi = true; }
    if (t.name === "boy") { var k = kes(); if (D.mod === "uzun") D.uzunBoy = +v; else D.kisaBoy = +v; kesYaz(k); }
    if (t.name === "uc") { D.uc = v; sec("kesim"); }
    if (t.name === "yan") { D.yan = v; sec("kesim"); }
    if (t.name === "sakal") { D.sakal = v; if (v !== "kalsin" && v !== "yok") sec("sakal"); }
    kesimYaz(); ciz(); yenile();
  });
  $("kip").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    D.mod = b.dataset.kip;
    sacFormu(); kesimYaz(); ciz(); yenile();
  });

  /* ============================ İŞLEMLER ============================ */
  function sureYaz(dk) {
    var s = Math.floor(dk / 60), m = dk % 60;
    return (s ? s + " saat" : "") + (s && m ? " " : "") + (m || !s ? m + " dakika" : "");
  }
  function para(n) { return Number(n).toLocaleString("tr-TR") + " TL"; }
  function fiyatYaz(h) { return h.fiyat === "" || h.fiyat == null ? "fiyat salonda" : h.baslayan ? para(h.fiyat) + "'den başlar" : para(h.fiyat); }
  function sureDk(h) { return Number(h.sure) > 0 ? Number(h.sure) : 30; }
  var GRUPLAR = [];
  HIZMET.forEach(function (h, i) {
    var ad = h.grup || "İşlemler", g = GRUPLAR.filter(function (x) { return x.ad === ad; })[0];
    if (!g) GRUPLAR.push((g = { ad: ad, sira: [] }));
    g.sira.push(i);
  });
  $("islem-secimi").innerHTML = GRUPLAR.map(function (g) {
    return '<p class="grup-adi">' + esc(g.ad) + '</p><div class="haplar">' + g.sira.map(function (i) {
      return '<label><input type="checkbox" name="islem" value="' + i + '"><span>' + esc(HIZMET[i].ad) + " <small>" + sureDk(HIZMET[i]) + " dk</small></span></label>";
    }).join("") + "</div>";
  }).join("");
  $("menu").innerHTML = GRUPLAR.map(function (g) {
    return '<div class="menu-grup"><h3>' + esc(g.ad) + "</h3><ul>" + g.sira.map(function (i) {
      var h = HIZMET[i];
      return '<li><span class="ad">' + esc(h.ad) + '</span><span class="bilgi">' + sureYaz(sureDk(h)) + ", " + esc(fiyatYaz(h)) + (A.fiyatOrnek && h.fiyat !== "" ? " (örnek)" : "") +
        '</span><button type="button" data-islem="' + i + '" aria-pressed="false">Ekle</button></li>';
    }).join("") + "</ul></div>";
  }).join("");
  $("fiyat-notu").textContent = (A.fiyatOrnek ? "Buradaki fiyatlar örnektir. " : "") + "Süre ve fiyat " + (TUR === "guzellik" ? "yapılacak işe göre" : "saçın boyuna ve yoğunluğuna göre") + " değişebilir.";
  function islemDegistir(i, acik) {
    var j = D.islem.indexOf(i);
    if (acik && j < 0) D.islem.push(i);
    if (!acik && j >= 0) D.islem.splice(j, 1);
    yenile();
  }
  $("g-islem").addEventListener("change", function (e) { islemDegistir(+e.target.value, e.target.checked); });
  $("menu").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) islemDegistir(+b.dataset.islem, b.getAttribute("aria-pressed") !== "true");
  });
  function secilenler() { return D.islem.slice().sort(function (a, b) { return a - b; }); }
  function toplamSure() { return D.islem.reduce(function (t, i) { return t + sureDk(HIZMET[i]); }, 0); }

  /* ============================ ÇALIŞANLAR ============================ */
  function yapar(k) {
    var g = (k.gruplar || []).map(kucuk);
    return !g.length || D.islem.every(function (i) { return g.indexOf(kucuk(HIZMET[i].grup || "İşlemler")) >= 0; });
  }
  function calisir(k, gun) { return !k.gunler || !k.gunler.length || k.gunler.indexOf(gun) >= 0; }
  function kisiCiz() {
    var not = "";
    if (D.kisi >= 0 && !yapar(KISI[D.kisi])) { not = KISI[D.kisi].ad + " seçtiğiniz işlemlerin hepsiyle ilgilenmiyor, seçim kaldırıldı."; D.kisi = -1; }
    var secili = document.activeElement && document.activeElement.name === "kisi";
    $("kisiler").innerHTML = hap("kisi", -1, "Fark etmez", D.kisi < 0) + KISI.map(function (k, i) {
      var h = hap("kisi", i, k.ad, D.kisi === i);
      return yapar(k) ? h : h.replace('type="radio"', 'type="radio" disabled');
    }).join("");
    if (secili) { var el = document.querySelector('input[name="kisi"]:checked'); if (el) el.focus({ preventScroll: true }); }
    if (not) { $("kisi-notu").textContent = not; $("kisi-notu").hidden = false; }
    else if (D.kisi >= 0) $("kisi-notu").hidden = true;
  }
  $("g-kisi").addEventListener("change", function (e) { D.kisi = +e.target.value; $("kisi-notu").hidden = true; yenile(); });

  /* ============================== ZAMAN ============================== */
  function dk(s) { var m = /^(\d{1,2})[.:](\d{2})$/.exec(s || ""); return m ? +m[1] * 60 + +m[2] : null; }
  function saatYaz(t) { t = t % 1440; return ("0" + Math.floor(t / 60)).slice(-2) + "." + ("0" + (t % 60)).slice(-2); }
  function gunBilgi(g) {
    var s = (A.saatler || []).filter(function (x) { return x.gun === g; })[0], ac = s && dk(s.ac), kapa = s && dk(s.kapa);
    if (ac == null || kapa == null) return null;
    if (kapa <= ac) kapa += 1440;
    return { ac: ac, kapa: kapa };
  }
  var simdi = new Date();
  var GUNLERIM = [0, 1, 2, 3, 4, 5, 6].map(function (i) {
    var t = new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate() + i), g = ((t.getDay() + 6) % 7) + 1;
    return { i: i, gun: g, tarih: t, saat: gunBilgi(g) };
  });
  function baslangiclar(g) {
    var out = [];
    if (!g.saat) return out;
    var sure = toplamSure() || 30, enErken = g.i === 0 ? simdi.getHours() * 60 + simdi.getMinutes() + 60 : 0;
    for (var t = g.saat.ac; t < g.saat.kapa; t += 30) out.push({ t: t, uygun: t + sure <= g.saat.kapa && t >= enErken });
    return out;
  }
  function gunAcik(g) {
    return !!g.saat && (D.kisi < 0 || calisir(KISI[D.kisi], g.gun)) && baslangiclar(g).some(function (s) { return s.uygun; });
  }
  function zamanCiz() {
    var odak = document.activeElement && /^(gun|saat)$/.test(document.activeElement.name) ? document.activeElement.name : "";
    if (D.gun < 0 || !gunAcik(GUNLERIM[D.gun])) {
      D.gun = -1;
      for (var i = 0; i < 7; i++) if (gunAcik(GUNLERIM[i])) { D.gun = i; break; }
    }
    $("gunler").innerHTML = GUNLERIM.map(function (g) {
      var ad = g.i === 0 ? "Bugün" : KISA_GUN[g.gun - 1], tarih = g.tarih.toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
      var tam = (g.i === 0 ? "Bugün, " : "") + GUN[g.gun - 1] + " " + tarih;
      return '<label><input type="radio" name="gun" value="' + g.i + '" aria-label="' + tam + (g.saat ? "" : ", kapalı") + '"' + (D.gun === g.i ? " checked" : "") + (gunAcik(g) ? "" : " disabled") + "><span>" + ad + "<small>" + tarih + "</small></span></label>";
    }).join("");
    var g = D.gun >= 0 ? GUNLERIM[D.gun] : null, liste = g ? baslangiclar(g) : [];
    if (!liste.some(function (s) { return s.uygun && s.t === D.saat; })) D.saat = null;
    $("saat-secimi").innerHTML = liste.map(function (s) {
      return '<label><input type="radio" name="saat" value="' + s.t + '"' + (D.saat === s.t ? " checked" : "") + (s.uygun ? "" : " disabled") + "><span>" + saatYaz(s.t) + "</span></label>";
    }).join("");
    var kisiGunu = D.kisi >= 0 && !GUNLERIM.some(function (x) { return x.saat && calisir(KISI[D.kisi], x.gun); });
    $("saat-notu").textContent = kisiGunu ? "Seçtiğiniz kişinin salonun açık olduğu bir günü görünmüyor. Kişi seçimini değiştirin ya da mesajla sorun." : g ? "Üstü çizili saatlerde işleminiz kapanışa kadar bitmiyor ya da saat geçti. Bu sayfa dolu saatleri bilmez, uygunluğu salon onaylar."
      : "Seçtiğiniz işlemler önümüzdeki yedi günde tek bir güne sığmıyor. Mesajı gönderin, salon size uygun günleri söylesin.";
    seritCiz(g, liste);
    if (odak) { var el = document.querySelector('input[name="' + odak + '"]:checked'); if (el) el.focus({ preventScroll: true }); }
  }
  function seritCiz(g, liste) {
    var serit = $("serit");
    if (!g) { serit.innerHTML = ""; return; }
    var ac = g.saat.ac, gen = g.saat.kapa - ac, t = D.saat;
    if (t == null) { var ilk = liste.filter(function (s) { return s.uygun; })[0]; t = ilk ? ilk.t : ac; }
    var bas = t, bloklar = secilenler().map(function (i) {
      var h = HIZMET[i], u = sureDk(h), b = '<div class="blok" style="left:' + ((bas - ac) / gen) * 100 + "%;width:" + (u / gen) * 100 + '%"><span>' + esc(h.ad) + "</span></div>";
      bas += u;
      return b;
    }).join("");
    serit.innerHTML = '<div class="serit-yol" style="--saat-eni:' + (60 / gen) * 100 + "%;opacity:" + (D.saat == null ? 0.6 : 1) + '">' + bloklar + '</div><div class="serit-uclar"><span>Açılış ' + saatYaz(ac) + "</span><span>Kapanış " + saatYaz(g.saat.kapa) + "</span></div>";
  }
  $("zaman").addEventListener("change", function (e) {
    if (e.target.name === "gun") D.gun = +e.target.value;
    if (e.target.name === "saat") D.saat = +e.target.value;
    yenile();
  });

  /* ============================== MESAJ ============================== */
  var OJE = { dogal: ["Doğal", "#e2a99c"], kirmizi: ["Kırmızı", "#b4121f"], bordo: ["Bordo", "#661028"], lacivert: ["Lacivert", "#1d2a6b"], zeytin: ["Zeytin", "#5a6430"], fransiz: ["Fransız", "#efc9bd"] };
  var BICIM = { kut: "Küt", yuvarlak: "Yuvarlak", oval: "Oval", badem: "Badem" };
  var TBOY = { kisa: ["Kısa", 8], orta: ["Orta", 34], uzun: ["Uzun", 62] };
  function ayrinti(h) {
    var p = [];
    if (SAC && h.sahne === "kesim") {
      if (D.mod === "uzun") {
        if (D.uzunKes) p.push("yaklaşık " + D.uzunKes + " cm kısalsın", kucuk(UC[D.uc]));
        else p.push("boyu kalsın, uçlar " + kucuk(UC[D.uc]) + " olsun");
      } else p.push(D.kisaKes ? "üstten yaklaşık " + D.kisaKes + " cm kısalsın" : "üst boyu kalsın", YAN[D.yan][2]);
    }
    if (SAC && h.sahne === "sakal" && D.mod === "kisa" && SAKAL[D.sakal][2]) p.push(SAKAL[D.sakal][2]);
    if (TIRNAK_VAR && h.sahne === "tirnak") p.push(kucuk(BICIM[D.bicim]), kucuk(TBOY[D.tboy][0]) + " boy", kucuk(OJE[D.oje][0]));
    return p.length ? " (" + p.join(", ") + ")" : "";
  }
  function mesajKur() {
    var s = secilenler(), m;
    if (s.length) m = "Merhaba, randevu istiyorum: " + s.map(function (i) { return kucuk(HIZMET[i].ad) + ayrinti(HIZMET[i]); }).join(", ") + ". Yaklaşık " + sureYaz(toplamSure()) + ".";
    else m = "Merhaba, randevu almak istiyorum.";
    if (D.gun >= 0) {
      var g = GUNLERIM[D.gun], ad = GUN[g.gun - 1];
      m += D.saat != null ? " " + ad + " " + saatYaz(D.saat) + " uygun mu?" : " " + ad + " günü hangi saat uygun?";
    } else m += " Hangi gün uygun?";
    if (SAC && D.oynadi && kes() && ilkKesim < 0) m += " Saçımdan yaklaşık " + kes() + " cm kısalsın, uçlar " + (D.mod === "uzun" ? kucuk(UC[D.uc]) + " olsun." : "düzeltilsin.");
    if (D.kisi >= 0) m += " Olabilirse " + KISI[D.kisi].ad + " ile.";
    if (SAC) {
      var b = (D.mod === "uzun" ? UZUN_BOY : KISA_BOY).filter(function (x) { return x.deger === boy(); })[0];
      m += " Saçım " + (D.renkSecildi ? kucuk(RENK[D.renk].ad) + ", " : "") + kucuk(TIP[D.tip]) + ", " + b.cumle + ".";
    }
    return m;
  }
  function toplamYaz() {
    var s = secilenler();
    if (!s.length) return "Henüz işlem seçmediniz. Saatler yarım saatlik randevuya göre gösteriliyor.";
    var metin = "Toplam yaklaşık " + sureYaz(toplamSure());
    if (s.every(function (i) { return HIZMET[i].fiyat !== "" && HIZMET[i].fiyat != null; })) {
      var t = s.reduce(function (a, i) { return a + Number(HIZMET[i].fiyat); }, 0);
      metin += (s.some(function (i) { return HIZMET[i].baslayan; }) ? ", " + para(t) + "'den başlar" : ", " + para(t)) + (A.fiyatOrnek ? " (örnek fiyat)" : "");
    }
    return metin + ".";
  }
  function yenile() {
    document.querySelectorAll('input[name="islem"]').forEach(function (i) { i.checked = D.islem.indexOf(+i.value) >= 0; });
    document.querySelectorAll("#menu button").forEach(function (b) {
      var a = D.islem.indexOf(+b.dataset.islem) >= 0;
      b.setAttribute("aria-pressed", String(a));
      b.textContent = a ? "Eklendi" : "Ekle";
      b.setAttribute("aria-label", HIZMET[+b.dataset.islem].ad + (a ? " randevudan çıkar" : " randevuya ekle"));
    });
    $("alerji").hidden = !D.islem.some(function (i) { return HIZMET[i].sahne === "boya"; });
    kisiCiz(); zamanCiz();
    $("toplam").textContent = toplamYaz();
    $("mesaj").textContent = mesajKur();
    if (!$("gun-sutunu").hidden) sutunCiz();
  }
  $("gonder").addEventListener("click", function () { S.whatsapp(mesajKur()); });
  $("kopyala").addEventListener("click", function () {
    var m = mesajKur();
    function olmadi() { S.soyle("Kopyalanamadı. Mesajı elle seçip kopyalayın."); }
    if (!navigator.clipboard) return olmadi();
    navigator.clipboard.writeText(m).then(function () { S.soyle("Mesaj kopyalandı."); }, olmadi);
  });

  /* ========================= GÜZELLİK SAHNELERİ ========================= */
  function tirnakSvg() {
    var parmak = [[62, 190, 66], [162, 118, 70], [262, 90, 72], [362, 112, 70], [458, 170, 62]];
    var uz = TBOY[D.tboy][1], renk = OJE[D.oje][1], s = "";
    parmak.forEach(function (p) {
      var x = p[0], tepe = p[1], g = p[2], yg = g * 0.36, tab = tepe + 104, uc = tepe + 12 - uz, ic;
      s += '<path d="M' + (x - g / 2) + " 440V" + (tepe + g / 2) + "C" + (x - g / 2) + " " + (tepe - 8) + " " + (x + g / 2) + " " + (tepe - 8) + " " + (x + g / 2) + " " + (tepe + g / 2) + 'V440Z" fill="url(#ten)"/>' +
        '<path d="M' + (x - g / 2 + 8) + " " + (tab + 76) + "q" + (g / 2 - 8) + " 12 " + (g - 16) + ' 0" fill="none" stroke="#8e5744" stroke-opacity=".35" stroke-width="2.500"/>';
      var sol = x - yg, sag = x + yg;
      if (D.bicim === "kut") ic = "V" + (uc + 7) + "Q" + sol + " " + uc + " " + (sol + 8) + " " + uc + "H" + (sag - 8) + "Q" + sag + " " + uc + " " + sag + " " + (uc + 7);
      else if (D.bicim === "yuvarlak") ic = "V" + (uc + yg) + "C" + sol + " " + (uc - yg * 0.33) + " " + sag + " " + (uc - yg * 0.33) + " " + sag + " " + (uc + yg);
      else if (D.bicim === "oval") ic = "V" + (uc + yg * 1.7) + "C" + sol + " " + (uc - yg * 0.55) + " " + sag + " " + (uc - yg * 0.55) + " " + sag + " " + (uc + yg * 1.7);
      else ic = "V" + (uc + yg * 2.1) + "C" + sol + " " + (uc + yg * 0.9) + " " + (x - 7) + " " + uc + " " + x + " " + uc + "C" + (x + 7) + " " + uc + " " + sag + " " + (uc + yg * 0.9) + " " + sag + " " + (uc + yg * 2.1);
      var tirnak = "M" + sol + " " + (tab - 14) + ic + "V" + (tab - 14) + "C" + sag + " " + (tab + 10) + " " + sol + " " + (tab + 10) + " " + sol + " " + (tab - 14) + "Z";
      s += '<path d="M' + (sol - 5) + " " + (tab - 16) + "C" + (sol - 5) + " " + (tab + 20) + " " + (sag + 5) + " " + (tab + 20) + " " + (sag + 5) + " " + (tab - 16) + '" fill="none" stroke="#8e5744" stroke-opacity=".45" stroke-width="3"/>' +
        '<path d="' + tirnak + '" fill="' + renk + '" stroke="#000" stroke-opacity=".22"/>';
      if (D.oje === "fransiz") s += '<clipPath id="k' + x + '"><path d="' + tirnak + '"/></clipPath><path clip-path="url(#k' + x + ')" d="M' + (sol - 4) + " " + (uc - 30) + "H" + (sag + 4) + "V" + (tepe + 20) + "Q" + x + " " + (tepe - 2) + " " + (sol - 4) + " " + (tepe + 20) + 'Z" fill="#fdfcfa"/>';
      s += '<path d="' + tirnak + '" fill="url(#cila)"/>' +
        '<path d="M' + (sol + 8) + " " + (tab - 22) + "C" + (sol + 5) + " " + (tab - 60) + " " + (sol + 6) + " " + (uc + yg * 2) + " " + (sol + 13) + " " + (uc + yg) + '" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="5" stroke-linecap="round"/>';
    });
    return '<svg viewBox="0 0 520 420" role="img" aria-label="Tırnak çizimi: ' + kucuk(BICIM[D.bicim]) + ", " + kucuk(TBOY[D.tboy][0]) + " boy, " + kucuk(OJE[D.oje][0]) + '">' +
      '<defs><linearGradient id="ten"><stop stop-color="#a87059"/><stop offset=".4" stop-color="#d9aa8c"/><stop offset=".65" stop-color="#e6bb9d"/><stop offset="1" stop-color="#ab735c"/></linearGradient>' +
      '<linearGradient id="cila"><stop stop-color="#000" stop-opacity=".35"/><stop offset=".35" stop-color="#fff" stop-opacity=".12"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient></defs>' + s + "</svg>";
  }
  function tirnakKur() {
    var el = $("tirnak");
    function h(ad, o, secili, renkli) {
      return '<div class="haplar">' + Object.keys(o).map(function (k) {
        var ad2 = Array.isArray(o[k]) ? o[k][0] : o[k];
        return hap(ad, k, ad2, k === secili, renkli ? '<i style="background:' + o[k][1] + '" aria-hidden="true"></i>' : "");
      }).join("") + "</div>";
    }
    el.hidden = false;
    el.innerHTML = '<div id="tirnak-cizim">' + tirnakSvg() + "</div><fieldset><legend>Biçim</legend>" + h("bicim", BICIM, D.bicim) +
      "</fieldset><fieldset><legend>Boy</legend>" + h("tboy", TBOY, D.tboy) + "</fieldset><fieldset><legend>Renk</legend>" + h("oje", OJE, D.oje, true) + "</fieldset>";
    el.addEventListener("change", function (e) {
      D[e.target.name] = e.target.value;
      $("tirnak-cizim").innerHTML = tirnakSvg();
      sec("tirnak"); yenile();
    });
  }
  function sutunCiz() {
    var g = D.gun >= 0 ? GUNLERIM[D.gun] : GUNLERIM.filter(function (x) { return x.saat; })[0], el = $("gun-sutunu");
    if (!g) { el.innerHTML = "<h2>Salon bu hafta kapalı görünüyor</h2>"; return; }
    var ac = g.saat.ac, gen = g.saat.kapa - ac, boyu = 540, o = boyu / gen, s = "", t;
    for (t = Math.ceil(ac / 60) * 60; t <= g.saat.kapa; t += 60) s += '<span class="sutun-saat" style="top:' + (t - ac) * o + 'px">' + saatYaz(t) + "</span>";
    var bas = D.saat == null ? ac : D.saat;
    secilenler().forEach(function (i) {
      var h = HIZMET[i], u = sureDk(h);
      s += '<div class="sutun-blok" style="top:' + (bas - ac) * o + "px;height:" + Math.min(u * o, Math.max(0, boyu - (bas - ac) * o)) + 'px"><span>' + esc(h.ad) + ", " + sureYaz(u) + "</span></div>";
      bas += u;
    });
    if (!D.islem.length) s += '<p class="sutun-bos">İşlem seçtikçe gününüz burada dolar.</p>';
    el.innerHTML = "<h2>" + GUN[g.gun - 1] + " gününüz</h2>" + '<div class="sutun" style="height:' + boyu + "px;background-size:100% " + 60 * o + 'px">' + s + "</div>";
  }

  /* ============================ ALT BÖLÜMLER ============================ */
  $("ekip-tablo").innerHTML = GUN.map(function (ad, i) {
    var g = i + 1, acik = !!gunBilgi(g);
    var kim = KISI.filter(function (k) { return calisir(k, g); }).map(function (k) { return "<li>" + esc(k.ad) + "</li>"; }).join("");
    return '<div class="ekip-gun' + (acik ? "" : " kapali") + '"><h3>' + ad + "</h3>" + (acik ? "<ul>" + (kim || "<li>Salona sorun</li>") + "</ul>" : "<p>Kapalı</p>") + "</div>";
  }).join("");
  $("kisi-listesi").innerHTML = KISI.map(function (k, i) {
    return "<li><h3>" + esc(k.ad) + "</h3>" + (k.metin ? "<p>" + esc(k.metin) + "</p>" : "") + '<button type="button" class="ikincil" data-kisi="' + i + '">Bu kişiden randevu iste</button></li>';
  }).join("");
  $("kisi-listesi").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var i = +b.dataset.kisi, g = (KISI[i].gruplar || []).map(kucuk);
    var once = D.islem.length;
    if (g.length) D.islem = D.islem.filter(function (n) { return g.indexOf(kucuk(HIZMET[n].grup || "İşlemler")) >= 0; });
    if (D.islem.length < once) S.soyle(KISI[i].ad + " ilgilenmediği için bazı işlemler seçimden çıkarıldı.");
    D.kisi = i;
    yenile();
    var el = document.querySelector('input[name="kisi"]:checked');
    el.focus({ preventScroll: true });
    $("g-kisi").scrollIntoView({ block: "center" });
  });
  function tanimlar(id, liste) {
    $(id).innerHTML = (liste || []).map(function (x) { return "<dt>" + esc(x.baslik) + "</dt><dd>" + esc(x.metin) + "</dd>"; }).join("");
  }
  tanimlar("ilk-listesi", A.ilkGelis);
  tanimlar("kural-listesi", A.kurallar);
  tanimlar("yollar", A.ulasim);
  if (A.urunler && A.urunler.length) $("urun-listesi").innerHTML = A.urunler.map(function (u) { return "<li>" + esc(u) + "</li>"; }).join("");
  else $("urun-kolonu").hidden = true;
  var bugun = GUNLERIM[0].gun;
  $("saat-tablosu").innerHTML = (A.saatler || []).map(function (s) {
    var g = gunBilgi(s.gun);
    return "<tr" + (s.gun === bugun ? ' class="bugun"' : "") + '><th scope="row">' + GUN[s.gun - 1] + (s.gun === bugun ? " (bugün)" : "") + "</th><td>" + (g ? saatYaz(g.ac) + " ile " + saatYaz(g.kapa) : "Kapalı") + "</td></tr>";
  }).join("");

  /* ============================== AÇILIŞ ============================== */
  if (SAC) {
    sacFormu(); kesimYaz();
    $("kip").hidden = TUR !== "karma";
    if (window.ResizeObserver) new ResizeObserver(boyutla).observe(tuval);
    boyutla();
  } else {
    $("sac-secimleri").hidden = true;
    $("tuval-kutu").hidden = true;
    $("sahne").classList.add("esnek");
    $("baslik").textContent = "Ne yaptıracaksınız?";
    $("baslik").classList.add("uzun-baslik");
    document.querySelector("#g-islem legend").textContent = "İşlemler";
    var sk = document.querySelector(".atla");
    if (sk) sk.textContent = "Randevu oluşturmaya geç";
    $("giris-metni").textContent = TIRNAK_VAR ? "Tırnağın biçimini ve rengini deneyin, işlemleri ve saati seçince randevu mesajınız hazır olur."
      : "İşlemleri seçin, gününüzde ne kadar yer tuttuğunu görün. Saati seçince randevu mesajınız hazır olur.";
    if (TIRNAK_VAR) { $("sahne-notu").textContent = "Çizim bir fikir verir. Biçim ve renk salonda tırnağınıza göre belirlenir."; tirnakKur(); }
    else { $("gun-sutunu").hidden = false; $("sahne-notu").textContent = "Süreler yaklaşıktır."; }
  }
  yenile();
})();
