/* Telveli Kahve: közde cezve (canvas), kahve falı, açık/kapalı saati */
(function () {
  "use strict";
  var hareketsiz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };

  /* ================= Kahveni pişir ================= */
  (function () {
    var bolum = $("pisir"), sahne = $("sahne"), tuval = $("tuval"), tut = $("cezve"), ana = $("ana");
    if (!bolum || !tuval.getContext) return;
    var c = tuval.getContext("2d");
    var B = 600;                       // çizim alanı 600 x 600
    var ATES = { x: 390, y: 452 };     // cezvenin tabanı, ateşte
    var TEZGAH = { x: 142, y: 540 };   // cezvenin tabanı, beklerken
    var TAM = 0.8, TAS = 1.08, ENUST = 1.2;

    var durum = "hazir";               // hazir, pisiyor, tam, tasti, dokuluyor, masada
    var seviye = 0, p = { x: TEZGAH.x, y: TEZGAH.y }, hedef = { x: TEZGAH.x, y: TEZGAH.y };
    var suruk = null, dokus = 0, tasAn = 0, masaT = 0, tasT = 0, t = 0, son = 0, kare = 0, gorunur = true, sayac = 0;
    var buhar = [], kivilcim = [], korlar = [];
    var arka = document.createElement("canvas");

    function rasgele(n) { var x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }
    function ara(a, b, k) { return a + (b - a) * k; }
    function sinirla(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function elips(g, x, y, rx, ry, dolgu) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = dolgu; g.fill(); }
    function cizgisel(g, x0, y0, x1, y1, duraklar) {
      var gr = g.createLinearGradient(x0, y0, x1, y1);
      for (var i = 0; i < duraklar.length; i += 2) gr.addColorStop(duraklar[i], duraklar[i + 1]);
      return gr;
    }
    function isik(g, x, y, r, renk, bitis) {
      var gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, renk); gr.addColorStop(1, bitis || "rgba(0,0,0,0)");
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }

    for (var k = 0; k < 70; k++) {
      var aci = rasgele(k) * Math.PI * 2, uz = Math.sqrt(rasgele(k + 90));
      korlar.push({ x: ATES.x + Math.cos(aci) * uz * 150, y: ATES.y + 8 + Math.sin(aci) * uz * 36, r: 9 + rasgele(k + 7) * 13, f: rasgele(k + 3) * 6.3 });
    }
    korlar.sort(function (a, b) { return a.y - b.y; });

    /* ----- Değişmeyen arka plan: ocak kemeri, tuğla, tezgâh, mangal ----- */
    function arkaCiz(olcek) {
      arka.width = arka.height = Math.round(B * olcek);
      var g = arka.getContext("2d");
      g.scale(olcek, olcek);
      g.fillStyle = cizgisel(g, 0, 0, 0, B, [0, "#2a100a", 0.7, "#4a1d10", 1, "#1c0a05"]);
      g.fillRect(0, 0, B, B);
      // tuğla duvar
      for (var s = 0; s < 14; s++) {
        for (var i = -1; i < 9; i++) {
          var x = i * 82 + (s % 2) * 41, y = s * 33, n = rasgele(s * 31 + i + 5);
          g.fillStyle = "rgb(" + Math.round(86 + n * 46) + "," + Math.round(36 + n * 20) + "," + Math.round(22 + n * 10) + ")";
          g.fillRect(x + 2, y + 2, 78, 29);
          g.fillStyle = "rgba(255,190,130,.10)"; g.fillRect(x + 2, y + 2, 78, 3);
          g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 2, y + 27, 78, 4);
        }
      }
      // ocak kemeri
      function kemer(pay) {
        g.beginPath();
        g.moveTo(215 - pay, 480); g.lineTo(215 - pay, 250);
        g.bezierCurveTo(215 - pay, 100 - pay * 1.3, 570 + pay, 100 - pay * 1.3, 570 + pay, 250);
        g.lineTo(570 + pay, 480); g.closePath();
      }
      kemer(30); g.fillStyle = cizgisel(g, 0, 120, 0, 480, [0, "#d6b48a", 0.5, "#a37a56", 1, "#5c3d28"]); g.fill();
      g.strokeStyle = "rgba(60,30,15,.55)"; g.lineWidth = 2;
      for (var a = 0; a <= 10; a++) {
        var th = Math.PI + a * Math.PI / 10, cx = 392, cy = 262;
        g.beginPath(); g.moveTo(cx + Math.cos(th) * 172, cy + Math.sin(th) * 118); g.lineTo(cx + Math.cos(th) * 218, cy + Math.sin(th) * 160); g.stroke();
      }
      kemer(0); g.fillStyle = "#100503"; g.fill();
      g.save(); kemer(0); g.clip(); isik(g, ATES.x, 450, 270, "rgba(255,110,30,.55)"); g.restore();
      // köşe karartma
      var kr = g.createRadialGradient(330, 370, 170, 300, 330, 470);
      kr.addColorStop(0, "rgba(0,0,0,0)"); kr.addColorStop(1, "rgba(10,3,1,.78)");
      g.fillStyle = kr; g.fillRect(0, 0, B, B);
      // tezgâh (ahşap)
      g.fillStyle = cizgisel(g, 0, 478, 0, B, [0, "#8a4c24", 0.06, "#6b3517", 1, "#2b1208"]);
      g.fillRect(0, 478, B, B - 478);
      g.fillStyle = "rgba(255,205,140,.35)"; g.fillRect(0, 478, B, 2);
      g.strokeStyle = "rgba(30,10,3,.35)"; g.lineWidth = 1.5;
      for (var d = 0; d < 26; d++) {
        var yy = 486 + rasgele(d) * 110, xx = rasgele(d + 40) * B;
        g.beginPath(); g.moveTo(xx - 80, yy); g.bezierCurveTo(xx - 20, yy - 5, xx + 30, yy + 6, xx + 100, yy); g.stroke();
      }
      // bekleme altlığı
      elips(g, TEZGAH.x, TEZGAH.y + 9, 96, 24, "rgba(0,0,0,.4)");
      elips(g, TEZGAH.x, TEZGAH.y + 4, 90, 21, "#1f4a52");
      elips(g, TEZGAH.x, TEZGAH.y, 90, 21, "#2d6a70");
      g.strokeStyle = "#f2d9a0"; g.lineWidth = 2; g.setLineDash([3, 8]);
      g.beginPath(); g.ellipse(TEZGAH.x, TEZGAH.y, 76, 16, 0, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
      // mangal
      elips(g, ATES.x, 518, 196, 30, "rgba(0,0,0,.5)");
      g.beginPath(); g.moveTo(ATES.x - 184, 456); g.bezierCurveTo(ATES.x - 170, 540, ATES.x + 170, 540, ATES.x + 184, 456); g.closePath();
      g.fillStyle = cizgisel(g, ATES.x - 184, 0, ATES.x + 184, 0, [0, "#1d0f0a", 0.25, "#7a4526", 0.33, "#c07a45", 0.45, "#5a301b", 1, "#140905"]); g.fill();
      elips(g, ATES.x, 456, 184, 50, cizgisel(g, ATES.x - 184, 0, ATES.x + 184, 0, [0, "#6a3a1f", 0.3, "#f0b777", 0.6, "#8a4f2a", 1, "#46230f"]));
      elips(g, ATES.x, 458, 170, 43, "#160a06");
    }

    function korCiz() {
      var canli = seviye > 0 && durum !== "masada" ? 1 : 0.8;
      for (var i = 0; i < korlar.length; i++) {
        var o = korlar[i], n = 0.5 + 0.5 * Math.sin(t * 2.2 + o.f) * Math.sin(t * 0.9 + o.f * 3);
        parca(o, 1, 0, 0, "#1c0c07");
        c.globalAlpha = sinirla((0.25 + n * 0.75) * canli, 0, 1);
        parca(o, 0.82, 0, 2, i % 3 ? "#d8430f" : "#ff8a1f");
        if (i % 4 === 0) parca(o, 0.42, 1, 2, "#ffd56a");
        c.globalAlpha = 1;
        // üstteki kül kabuğu
        parca(o, 0.66, -2, -o.r * 0.2, i % 5 ? "#3a211a" : "#6d5a50");
      }
      c.globalCompositeOperation = "lighter";
      c.save(); c.translate(ATES.x, ATES.y); c.scale(1, 0.45);
      isik(c, 0, 0, 215, "rgba(255,95,10," + (0.3 + 0.07 * Math.sin(t * 5)) * canli + ")");
      c.restore();
      c.globalCompositeOperation = "source-over";
    }

    function parca(o, k, dx, dy, renk) {
      c.beginPath();
      for (var i = 0; i < 7; i++) {
        var a = i / 7 * Math.PI * 2 + o.f, r = o.r * k * (0.7 + rasgele(i + o.f * 10) * 0.55);
        c[i ? "lineTo" : "moveTo"](o.x + dx + Math.cos(a) * r, o.y + dy + Math.sin(a) * r * 0.55);
      }
      c.closePath(); c.fillStyle = renk; c.fill();
    }
    function alev(x, y, boy, gen, faz) {
      var s = Math.sin(t * 9 + faz), h = boy * (0.8 + 0.2 * Math.sin(t * 13 + faz * 2));
      c.beginPath();
      c.moveTo(x - gen, y);
      c.bezierCurveTo(x - gen, y - h * 0.45, x + s * 6 - gen * 0.2, y - h * 0.55, x + s * 8, y - h);
      c.bezierCurveTo(x + gen * 0.3 + s * 4, y - h * 0.55, x + gen, y - h * 0.45, x + gen, y);
      c.closePath();
      c.fillStyle = cizgisel(c, 0, y, 0, y - h, [0, "rgba(255,230,140,.95)", 0.45, "rgba(255,130,30,.75)", 1, "rgba(210,40,10,0)"]);
      c.fill();
    }
    function alevler(onde) {
      var guc = ateste() ? 1.15 : 0.75;
      c.globalCompositeOperation = "lighter";
      var yer = onde ? [[-78, 14, 34], [-40, 26, 24], [46, 24, 28], [82, 12, 38]] : [[-112, -2, 64], [-74, -14, 96], [-30, -22, 62], [24, -22, 72], [72, -14, 104], [118, 0, 60]];
      for (var i = 0; i < yer.length; i++) alev(ATES.x + yer[i][0], ATES.y + yer[i][1], yer[i][2] * guc, 11, i * 1.7 + (onde ? 4 : 0));
      c.globalCompositeOperation = "source-over";
    }

    /* ----- Cezve: (0,0) tabanın ortası ----- */
    function govdeYolu() {
      c.beginPath();
      c.moveTo(-70, -172);
      c.bezierCurveTo(-58, -160, -46, -148, -46, -126);
      c.bezierCurveTo(-46, -96, -80, -76, -82, -34);
      c.bezierCurveTo(-83, -16, -78, -8, -72, -4);
      c.quadraticCurveTo(0, 22, 72, -4);
      c.bezierCurveTo(78, -8, 83, -16, 82, -34);
      c.bezierCurveTo(80, -76, 46, -96, 46, -126);
      c.bezierCurveTo(46, -148, 56, -160, 62, -168);
      c.bezierCurveTo(30, -146, -34, -146, -70, -172);
      c.closePath();
    }
    function cezveCiz(x, y, egim) {
      var yerde = Math.abs(x - TEZGAH.x) < 30 && Math.abs(y - TEZGAH.y) < 10;
      if (suruk || (!yerde && !ateste())) elips(c, x, Math.max(y + 14, 470), 70, 14, "rgba(0,0,0,.35)");
      c.save(); c.translate(x, y); c.rotate(egim || 0);
      // iç duvar (kalaylı)
      elips(c, 0, -168, 64, 21, cizgisel(c, -64, 0, 64, 0, [0, "#55453c", 0.45, "#d9cdbd", 1, "#6b5a4e"]));
      // kahve ve köpük
      var yukari = sinirla(seviye / 0.62, 0, 1), sy = ara(-157, -167, yukari), sr = ara(54, 62, yukari);
      c.save(); c.beginPath(); c.ellipse(0, -168, 63, 20, 0, 0, Math.PI * 2); c.clip();
      elips(c, 0, sy, sr, sr * 0.31, "#230d05");
      elips(c, -14, sy - 3, 18, 4, "rgba(255,210,160,.25)");
      var halka = sinirla((seviye - 0.18) / 0.5, 0, 1);
      if (halka > 0) {
        c.beginPath();
        c.ellipse(0, sy, sr, sr * 0.31, 0, 0, Math.PI * 2);
        if (halka < 1) c.ellipse(0, sy, sr * (1 - halka * 0.9), sr * 0.31 * (1 - halka * 0.9), 0, 0, Math.PI * 2, true);
        c.fillStyle = "#c48a53"; c.fill("evenodd");
        for (var z = 0; z < 26; z++) {
          var za = z * 2.4, zu = 1 - halka * rasgele(z + 31) * 0.85;
          elips(c, Math.cos(za) * sr * 0.9 * zu, sy + Math.sin(za) * sr * 0.27 * zu, 2 + rasgele(z) * 2.4, 1.4 + rasgele(z) * 1.4, "rgba(255,230,188,.8)");
        }
      }
      c.restore();
      // gövde
      govdeYolu();
      c.fillStyle = cizgisel(c, -84, 0, 84, 0, [0, "#4a1a08", 0.1, "#a94f22", 0.24, "#f6b27a", 0.3, "#ffdcb4", 0.38, "#d87c43", 0.62, "#9a421b", 0.82, "#5c2109", 0.93, "#b9602c", 1, "#43170a"]);
      c.fill();
      c.save(); govdeYolu(); c.clip();
      c.fillStyle = cizgisel(c, 0, -170, 0, 12, [0, "rgba(255,225,190,.18)", 0.3, "rgba(60,15,0,.28)", 0.55, "rgba(0,0,0,0)", 1, "rgba(40,8,0,.45)"]);
      c.fillRect(-90, -180, 180, 200);
      // dövme izleri
      for (var s = 0; s < 4; s++) {
        for (var i = -6; i <= 6; i++) {
          var w = [68, 77, 80, 74][s], aci = i / 13 * 2.9 + (s % 2) * 0.11;
          var dx = Math.sin(aci) * w, dy = [-66, -49, -32, -16][s] + Math.cos(aci) * 6, dr = 7 * Math.max(0.3, Math.cos(aci));
          elips(c, dx, dy + 1.5, dr, 6, "rgba(50,12,0,.22)");
          elips(c, dx - 1, dy - 1, dr * 0.8, 4.6, "rgba(255,200,150,.16)");
        }
      }
      // boğazdaki pirinç kuşak
      c.lineWidth = 9; c.strokeStyle = cizgisel(c, -50, 0, 50, 0, [0, "#6a4610", 0.3, "#ffe9a0", 0.5, "#d9a834", 1, "#5b3a0c"]);
      c.beginPath(); c.moveTo(-52, -126); c.quadraticCurveTo(0, -108, 52, -126); c.stroke();
      c.lineWidth = 2; c.strokeStyle = "rgba(60,25,0,.6)"; c.setLineDash([2, 5]);
      c.beginPath(); c.moveTo(-52, -126); c.quadraticCurveTo(0, -108, 52, -126); c.stroke(); c.setLineDash([]);
      if (ateste()) { c.globalCompositeOperation = "lighter"; c.save(); c.scale(1, 0.6); isik(c, 0, 18, 95, "rgba(255,120,20,.55)"); c.restore(); c.globalCompositeOperation = "source-over"; }
      c.restore();
      // parlama çizgisi
      c.strokeStyle = "rgba(255,244,225,.55)"; c.lineWidth = 4; c.lineCap = "round";
      c.beginPath(); c.moveTo(-41, -112); c.bezierCurveTo(-46, -92, -66, -72, -68, -46); c.stroke();
      // ağız dudağı (ön yarı ve arka yarı)
      c.lineWidth = 6;
      c.strokeStyle = cizgisel(c, -70, 0, 70, 0, [0, "#7a3211", 0.3, "#ffd3a3", 0.55, "#c46a33", 1, "#5a1f08"]);
      c.beginPath(); c.moveTo(-72, -173); c.bezierCurveTo(-60, -172, -56, -189, 0, -189); c.bezierCurveTo(48, -189, 64, -176, 64, -168);
      c.bezierCurveTo(64, -156, 36, -147, 0, -147); c.bezierCurveTo(-40, -147, -56, -164, -72, -173); c.closePath(); c.stroke();
      // kabaran köpük
      var kalan = durum === "dokuluyor" ? 1 - sinirla((dokus - 0.35) / 1.3, 0, 1) : 1;
      var kubbe = sinirla((seviye - 0.6) / 0.45, 0, 1.15) * 40 * kalan;
      if (seviye > 0.62 && kalan > 0.05) {
        c.beginPath();
        c.moveTo(-60, -168);
        c.bezierCurveTo(-58, -178 - kubbe * 1.25, 58, -178 - kubbe * 1.25, 60, -168);
        c.bezierCurveTo(44, -146, -44, -146, -60, -168);
        c.fillStyle = cizgisel(c, -60, -200, 50, -150, [0, "#f3d3a0", 0.45, "#cd9255", 1, "#7f451f"]);
        c.fill();
        for (var b = 0; b < 34; b++) {
          var bx = (rasgele(b) - 0.5) * 96, by = -160 - rasgele(b + 50) * (kubbe * 0.75 + 8) * (1 - Math.abs(bx) / 80);
          var br = 1 + rasgele(b + 9) * 3.2 + Math.sin(t * 6 + b) * 0.5;
          elips(c, bx, by, br, br * 0.85, "rgba(255,232,190,.75)");
          elips(c, bx + 0.6, by + 0.8, br * 0.55, br * 0.45, "rgba(130,70,30,.55)");
        }
      }
      // taşan köpük
      if (tasT > 0) {
        var akis = [[-46, 120, 11], [-12, 70, 8], [26, 140, 12], [50, 56, 7]];
        for (var q = 0; q < akis.length; q++) {
          var ax = akis[q][0], son2 = -160 + akis[q][1] * sinirla(tasT / 1.2, 0, 1);
          c.strokeStyle = "#c98f57"; c.lineWidth = akis[q][2]; c.beginPath(); c.moveTo(ax, -156);
          c.quadraticCurveTo(ax * 1.35, -110, ax * 1.15, son2); c.stroke();
          elips(c, ax * 1.15, son2, akis[q][2] * 0.75, akis[q][2] * 0.9, "#d9a369");
        }
      }
      // sap: perçinli bakır bağlantı, pirinç kıvrım, ahşap tutamak
      c.beginPath(); c.moveTo(48, -141); c.lineTo(66, -152); c.lineTo(72, -124); c.lineTo(50, -118); c.closePath();
      c.fillStyle = cizgisel(c, 48, -152, 72, -118, [0, "#f0a96c", 1, "#6b290d"]); c.fill();
      elips(c, 56, -135, 3.6, 3.6, "#ffe3a8"); elips(c, 61, -124, 3.6, 3.6, "#ffe3a8");
      c.lineCap = "round";
      c.strokeStyle = "#7d5212"; c.lineWidth = 13; c.beginPath(); c.moveTo(64, -139); c.quadraticCurveTo(98, -152, 122, -172); c.stroke();
      c.strokeStyle = "#f1c65c"; c.lineWidth = 6; c.beginPath(); c.moveTo(64, -141); c.quadraticCurveTo(98, -155, 121, -175); c.stroke();
      c.strokeStyle = "#2a1006"; c.lineWidth = 23; c.beginPath(); c.moveTo(124, -174); c.lineTo(178, -214); c.stroke();
      c.strokeStyle = "#7b3b17"; c.lineWidth = 17; c.beginPath(); c.moveTo(124, -175); c.lineTo(177, -214); c.stroke();
      c.strokeStyle = "rgba(255,200,140,.55)"; c.lineWidth = 4; c.beginPath(); c.moveTo(126, -181); c.lineTo(174, -217); c.stroke();
      elips(c, 184, -218, 7, 7, "#e9b94e");
      c.restore();
    }

    /* ----- Fincana dökülürken ----- */
    function dokCiz(egim) {
      var cx = 205, cy = 522;
      fincanCiz(cx, cy, 1.15);
      var k = sinirla((dokus - 0.35) / 0.25, 0, 1), bitis = sinirla((dokus - 1.7) / 0.25, 0, 1);
      if (k <= 0 || bitis >= 1) return;
      var co = Math.cos(egim), si = Math.sin(egim);
      var ax = p.x - 70 * co + 172 * si, ay = p.y - 70 * si - 172 * co, uc = cy - 66;
      var y0 = ara(ay, uc, bitis), y1 = ara(ay, uc, k);
      function akis(kalin, renk) {
        c.strokeStyle = renk; c.lineWidth = kalin; c.lineCap = "round";
        c.beginPath();
        for (var i = 0; i <= 16; i++) {
          var u = ara((y0 - ay) / (uc - ay), (y1 - ay) / (uc - ay), i / 16);
          var x = ara(ax, cx, 1 - (1 - u) * (1 - u)) + Math.sin(t * 22 + u * 9) * 1.2 * u;
          c[i ? "lineTo" : "moveTo"](x, ara(ay, uc, u));
        }
        c.stroke();
      }
      akis(11, "#5a2a10"); akis(5, "#b97c44"); akis(1.5, "#f3d3a0");
      if (k >= 1) for (var b = 0; b < 7; b++) elips(c, cx + Math.sin(t * 9 + b * 2.3) * 20, uc + 2 + Math.cos(t * 7 + b) * 4, 3, 2.2, "#eecb96");
    }

    /* ----- Buhar ve kıvılcım ----- */
    function buharEkle(x, y, guc) { buhar.push({ x: x + (Math.random() - 0.5) * 64, y: y, o: Math.random() * 0.12, r: 6 + Math.random() * 7, g: guc, f: Math.random() * 6 }); }
    function parcaciklar(dt) {
      for (var i = buhar.length - 1; i >= 0; i--) {
        var b = buhar[i];
        b.o += dt * 0.55; b.y -= dt * 48; b.r += dt * 16; b.x += Math.sin(t * 2 + b.f) * dt * 16;
        if (b.o >= 1) { buhar.splice(i, 1); continue; }
        isik(c, b.x, b.y, b.r * 1.5, "rgba(255,240,222," + (Math.sin(b.o * Math.PI) * 0.11 * b.g).toFixed(3) + ")", "rgba(255,240,222,0)");
      }
      c.globalCompositeOperation = "lighter";
      for (var j = kivilcim.length - 1; j >= 0; j--) {
        var k2 = kivilcim[j];
        k2.o += dt * 0.7; k2.y -= k2.h * dt; k2.x += Math.sin(t * 4 + k2.f) * dt * 24;
        if (k2.o >= 1) { kivilcim.splice(j, 1); continue; }
        elips(c, k2.x, k2.y, 2, 2.6, "rgba(255,170,60," + (1 - k2.o).toFixed(2) + ")");
      }
      c.globalCompositeOperation = "source-over";
    }

    /* ----- Masaya gelen tepsi ----- */
    function fincanCiz(x, y, o) {
      c.save(); c.translate(x, y); c.scale(o, o);
      elips(c, 6, 12, 76, 26, "rgba(40,15,0,.4)");
      elips(c, 0, 4, 74, 26, "#d9cbb2");
      elips(c, 0, 0, 74, 25, "#fffaf0");
      c.strokeStyle = "#23418a"; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 0, 63, 21, 0, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = "#c8952f"; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 72, 24, 0, 0, Math.PI * 2); c.stroke();
      elips(c, 0, 0, 34, 10, "rgba(90,50,20,.3)");
      c.strokeStyle = "#efe4cf"; c.lineWidth = 9; c.beginPath(); c.ellipse(44, -34, 15, 17, 0, -1.7, 1.9); c.stroke();
      c.beginPath(); c.moveTo(-44, -56); c.bezierCurveTo(-42, -16, -30, 2, -22, 3); c.quadraticCurveTo(0, 8, 22, 3); c.bezierCurveTo(30, 2, 42, -16, 44, -56); c.closePath();
      c.fillStyle = cizgisel(c, -44, 0, 44, 0, [0, "#cbbda3", 0.3, "#fffdf6", 0.65, "#f6ecd8", 1, "#b7a68a"]); c.fill();
      c.save(); c.clip();
      for (var i = -3; i <= 3; i++) {
        var px = i * 15;
        for (var yk = 0; yk < 5; yk++) elips(c, px + Math.cos(yk * 1.26) * 5.5, -27 + Math.sin(yk * 1.26) * 5.5, 3.6, 3.6, "#23418a");
        elips(c, px, -27, 3, 3, "#a81e28");
        elips(c, px + 7.5, -15, 2.2, 4, "#2f7a62");
      }
      c.strokeStyle = "#23418a"; c.lineWidth = 3; c.beginPath(); c.moveTo(-44, -43); c.quadraticCurveTo(0, -31, 44, -43); c.stroke();
      c.restore();
      elips(c, 0, -56, 44, 15, "#fffdf6");
      elips(c, 0, -55.5, 39, 12.5, "#5a2a10");
      elips(c, 0, -54.5, 37, 11.5, cizgisel(c, -37, -66, 30, -45, [0, "#e9c48b", 0.5, "#bd7f46", 1, "#8a4e24"]));
      for (var b = 0; b < 16; b++) elips(c, (rasgele(b + 2) - 0.5) * 52, -55 + (rasgele(b + 21) - 0.5) * 13, 1 + rasgele(b) * 2.2, 0.8 + rasgele(b) * 1.5, "rgba(255,232,190,.8)");
      c.strokeStyle = "#c8952f"; c.lineWidth = 2.5; c.beginPath(); c.ellipse(0, -56, 44, 15, 0, 0, Math.PI * 2); c.stroke();
      c.restore();
    }
    function lokum(x, y, ust, yan) {
      c.fillStyle = "rgba(40,15,0,.3)"; c.fillRect(x - 17, y + 10, 40, 12);
      c.fillStyle = yan; c.beginPath(); c.moveTo(x - 20, y - 6); c.lineTo(x + 8, y - 2); c.lineTo(x + 8, y + 18); c.lineTo(x - 20, y + 13); c.fill();
      c.beginPath(); c.moveTo(x + 8, y - 2); c.lineTo(x + 22, y - 12); c.lineTo(x + 22, y + 8); c.lineTo(x + 8, y + 18); c.fillStyle = yan; c.fill();
      c.fillStyle = "rgba(0,0,0,.18)"; c.fill();
      c.fillStyle = ust; c.beginPath(); c.moveTo(x - 20, y - 6); c.lineTo(x - 5, y - 16); c.lineTo(x + 22, y - 12); c.lineTo(x + 8, y - 2); c.fill();
      for (var i = 0; i < 22; i++) elips(c, x - 16 + rasgele(i + x) * 34, y - 14 + rasgele(i + y) * 26, 1.1, 0.9, "rgba(255,255,255,.85)");
    }
    function tepsiCiz(giris) {
      c.fillStyle = cizgisel(c, 0, 0, 0, B, [0, "#3a0a10", 0.45, "#7a1520", 1, "#4a0c14"]); c.fillRect(0, 0, B, B);
      // kilim örtü
      for (var y = 250; y < B; y += 74) {
        c.fillStyle = "#f2b134"; c.fillRect(0, y, B, 5); c.fillStyle = "#1f2a44"; c.fillRect(0, y + 9, B, 9);
        for (var x = -20; x < B + 20; x += 44) {
          c.fillStyle = (x / 44 & 1) ? "#f2b134" : "#f8ecd4";
          c.beginPath(); c.moveTo(x, y + 45); c.lineTo(x + 14, y + 31); c.lineTo(x + 28, y + 45); c.lineTo(x + 14, y + 59); c.fill();
        }
      }
      isik(c, 250, 210, 420, "rgba(255,190,100,.30)");
      var kay = (1 - giris) * 420;
      c.save(); c.translate(kay, 0);
      elips(c, 310, 424, 288, 150, "rgba(20,5,0,.5)");
      elips(c, 300, 408, 286, 148, "#6a3010");
      elips(c, 300, 398, 286, 148, cizgisel(c, 40, 260, 560, 540, [0, "#ffd9a6", 0.3, "#c77a3e", 0.55, "#f0ae6e", 0.8, "#a0532a", 1, "#6e2f14"]));
      elips(c, 300, 398, 258, 129, cizgisel(c, 80, 300, 520, 500, [0, "#a85a2c", 0.45, "#e6a066", 1, "#8a4420"]));
      c.strokeStyle = "rgba(75,28,6,.6)"; c.lineWidth = 2;
      [244, 214].forEach(function (r) { c.beginPath(); c.ellipse(300, 398, r, r * 0.5, 0, 0, Math.PI * 2); c.stroke(); });
      for (var i = 0; i < 44; i++) { var a = i / 44 * Math.PI * 2; elips(c, 300 + Math.cos(a) * 229, 398 + Math.sin(a) * 114.5, 7, 4, "rgba(80,30,8,.45)"); elips(c, 299 + Math.cos(a) * 229, 396.5 + Math.sin(a) * 114.5, 4, 2.2, "rgba(255,215,170,.7)"); }
      var n = +document.querySelector('input[name="fincan"]:checked').value;
      var yerler = [[[245, 408, 1.6]], [[180, 380, 1.34], [340, 438, 1.34]], [[170, 372, 1.12], [322, 338, 1.12], [272, 460, 1.12]], [[170, 362, 1], [328, 332, 1], [182, 458, 1], [324, 452, 1]]][n - 1];
      // su bardağı
      var sx = 455, sy = 352;
      elips(c, sx + 6, sy + 8, 36, 12, "rgba(40,15,0,.35)");
      c.beginPath(); c.moveTo(sx - 28, sy - 82); c.lineTo(sx - 21, sy); c.quadraticCurveTo(sx, sy + 9, sx + 21, sy); c.lineTo(sx + 28, sy - 82); c.closePath();
      c.fillStyle = "rgba(220,240,245,.28)"; c.fill(); c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 2; c.stroke();
      elips(c, sx, sy - 62, 25, 8, "rgba(210,238,248,.55)");
      c.beginPath(); c.ellipse(sx, sy - 82, 28, 9, 0, 0, Math.PI * 2); c.stroke();
      c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(sx - 18, sy - 72, 5, 60);
      // lokum tabağı
      elips(c, 466, 438, 66, 27, "rgba(40,15,0,.35)"); elips(c, 462, 430, 64, 26, "#fffaf0");
      c.strokeStyle = "#23418a"; c.lineWidth = 3; c.beginPath(); c.ellipse(462, 430, 55, 21, 0, 0, Math.PI * 2); c.stroke();
      lokum(442, 414, "#f4a9b8", "#c9506c"); lokum(486, 418, "#c5dc8f", "#7c9a3c"); lokum(462, 434, "#fbe3b0", "#d39a3f");
      yerler.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (f) { fincanCiz(f[0], f[1], f[2]); });
      c.restore();
      if (giris >= 1 && !hareketsiz && sayac % 7 === 0) yerler.forEach(function (f) { buharEkle(f[0], f[1] - 70 * f[2], 0.9); });
      // başlık
      c.textAlign = "center"; c.fillStyle = "#f8ecd4"; c.font = '900 46px "Fraunces", Georgia, serif';
      c.fillText("Afiyet olsun", 300, 112);
      c.font = '600 22px "Instrument Sans", sans-serif'; c.fillStyle = "#f2b134";
      c.fillText(n + " fincan, " + sekerAdi() + ", bol köpüklü", 300, 150);
    }

    /* ----- Durum ----- */
    function ateste() { return !suruk && hedef.x === ATES.x && (durum === "pisiyor" || durum === "tam" || durum === "tasti"); }
    function sekerAdi() { return document.querySelector('input[name="seker"]:checked').value; }
    function soyle(m) { $("durum").textContent = m; }
    function gec(d) {
      durum = d; bolum.setAttribute("data-durum", d);
      if ((d === "tasti" || d === "dokuluyor") && document.activeElement === tut) ana.focus({ preventScroll: true });
      etiket();
    }
    function etiket() {
      var y = "Ateşe koy";
      if (durum === "pisiyor") y = hareketsiz ? "Biraz daha pişir" : "Ateşten al";
      if (durum === "tam") y = hareketsiz ? "Ateşten al" : "Şimdi kaldır!";
      if (durum === "tasti") y = "Bir daha dene";
      if (durum === "dokuluyor") y = "Geliyor...";
      if (ana.textContent !== y) ana.textContent = y;
    }
    function koy() {
      if (durum !== "hazir") return;
      hedef = { x: ATES.x, y: ATES.y };
      gec(seviye >= TAM ? "tam" : "pisiyor");
      soyle(hareketsiz ? "Cezve közde. Düğmeye bastıkça köpük biraz daha kabarır." : "Közde. Köpük ağza kadar kabarınca kaldır, gözün üstünde olsun.");
    }
    function kaldir() {
      if (durum === "tam") {
        hedef = { x: 372, y: 350 };
        gec("dokuluyor"); dokus = 0;
        soyle("Tam zamanında! Köpüğü bol, fincanlara paylaştırıyorum.");
        setTimeout(masayaGetir, hareketsiz ? 0 : 2100);
      } else if (durum === "pisiyor") {
        hedef = { x: TEZGAH.x, y: TEZGAH.y };
        gec("hazir");
        soyle(seviye < 0.55 ? "Daha yeni ısındı, köpük yok. Ateşe geri koy." : "Az kaldı! Köpük daha yükselmedi, ateşe geri koy.");
      }
    }
    function tasir() {
      gec("tasti"); tasT = 0.01; tasAn = performance.now();
      soyle("Cıss! Taştı. Olsun, ocakçımızın da ilk günü böyleydi. Bir daha dene.");
    }
    function masayaGetir() {
      if (durum !== "dokuluyor") return;
      masaT = hareketsiz ? 1 : 0; buhar = []; kivilcim = [];
      gec("masada");
      $("siparis").hidden = false;
      mesajYaz();
      soyle("Kahven masada. Böyle içmek istiyorsan haber ver, gelince hazır olsun.");
      tuval.setAttribute("aria-label", "Bakır tepside " + document.querySelector('input[name="fincan"]:checked').value + " fincan bol köpüklü Türk kahvesi, lokum ve su");
      if (document.activeElement === ana || document.activeElement === document.body) $("gonder").focus({ preventScroll: true });
      if (window.innerWidth <= 880) sahne.scrollIntoView({ behavior: hareketsiz ? "auto" : "smooth", block: "start" });
      ciz(0);
    }
    function sifirla() {
      seviye = 0; tasT = 0; buhar = []; kivilcim = [];
      hedef = { x: TEZGAH.x, y: TEZGAH.y }; p = { x: TEZGAH.x, y: TEZGAH.y };
      $("siparis").hidden = true;
      tuval.setAttribute("aria-label", "Közlü ocak ve bakır cezve");
      gec("hazir");
      soyle("Cezve yeniden hazır. Közün üstüne sürükle ya da düğmeye bas.");
    }
    function bas() {
      if (durum === "tasti" && performance.now() - tasAn < 900) return;
      if (durum === "hazir") koy();
      else if (durum === "tasti") sifirla();
      else if (durum === "tam") kaldir();
      else if (durum === "pisiyor") {
        if (!hareketsiz) return kaldir();
        seviye = Math.min(0.92, seviye + 0.31);
        if (seviye >= TAM) { gec("tam"); soyle("Köpük tam kıvamında. Şimdi ateşten al."); }
        else soyle("Köpük kabarıyor, bir daha bas.");
      }
      ciz(0);
    }
    function mesajYaz() {
      var n = document.querySelector('input[name="fincan"]:checked').value;
      $("mesaj").textContent = "Merhaba, saat " + $("saat").value + " gibi geleceğim. Gelince " + n + " fincan " + sekerAdi() +
        ", bol köpüklü Türk kahvesini " + document.querySelector('input[name="masa"]:checked').value + " içmek istiyorum. Yanında lokum da olsun.";
    }

    /* ----- Döngü ----- */
    function ilerle(dt) {
      t += dt; sayac++;
      if (!hareketsiz && ateste() && durum !== "tasti") {
        seviye = Math.min(ENUST, seviye + dt * (seviye < 0.55 ? 0.12 : 0.13));
        if (seviye >= TAS) tasir();
        else if (seviye >= TAM && durum === "pisiyor") { gec("tam"); soyle("Köpük kabardı, şimdi kaldır!"); }
      }
      if (tasT > 0) tasT += dt;
      if (durum === "dokuluyor") dokus += dt;
      if (durum === "masada") masaT = Math.min(1, masaT + dt * 1.4);
      var h = suruk ? suruk.hedef : hedef, k = hareketsiz ? 1 : 1 - Math.exp(-dt * (suruk ? 28 : 9));
      p.x = ara(p.x, h.x, k); p.y = ara(p.y, h.y, k);
      if (hareketsiz) return;
      if (durum !== "masada") {
        if (seviye > 0.25 && durum !== "dokuluyor" && sayac % (seviye > 0.7 ? 5 : 11) === 0) buharEkle(p.x, p.y - 190, ateste() ? 1 : 0.7);
        if (tasT > 0 && tasT < 1.6 && sayac % 2 === 0) buharEkle(p.x, ATES.y - 10, 1.6);
        if (Math.random() < (ateste() ? 0.22 : 0.07)) kivilcim.push({ x: ATES.x + (Math.random() - 0.5) * 240, y: ATES.y, o: 0, h: 60 + Math.random() * 90, f: Math.random() * 6 });
      }
    }
    function ciz(dt) {
      if (hareketsiz) p = { x: (suruk ? suruk.hedef : hedef).x, y: (suruk ? suruk.hedef : hedef).y };
      var o = tuval.width / B;
      if (!o) return;
      c.setTransform(o, 0, 0, o, 0, 0);
      if (durum === "masada") {
        var g = 1 - Math.pow(1 - masaT, 3);
        tepsiCiz(g); parcaciklar(dt);
      } else {
        c.drawImage(arka, 0, 0, B, B);
        alevler(false); korCiz();
        var egim = durum === "dokuluyor" && !hareketsiz ? -0.55 * sinirla((ATES.y - p.y) / 140, 0, 1) : (suruk ? sinirla((suruk.hedef.x - p.x) / 300, -0.2, 0.2) : 0);
        if (ateste() && !hareketsiz && seviye > 0.7) egim = Math.sin(t * 34) * 0.006 * (seviye - 0.7) * 3;
        if (durum === "dokuluyor" && !hareketsiz) dokCiz(egim);
        cezveCiz(p.x, p.y, egim);
        if (ateste()) alevler(true);
        parcaciklar(dt);
        if (durum === "hazir" && !suruk && Math.abs(p.x - TEZGAH.x) < 8 && seviye === 0) ipucu();
      }
      tut.style.transform = "translate(" + ((p.x - 90) / 285 * 100).toFixed(2) + "%," + ((p.y - 228) / 248 * 100).toFixed(2) + "%)";
      var ok = $("olcer-ok"), yuzde = (sinirla(seviye / ENUST, 0, 1) * 100).toFixed(1) + "%";
      if (ok.style.left !== yuzde) ok.style.left = yuzde;
    }
    function ipucu() {
      var a = hareketsiz ? 0 : (t * 0.6) % 1;
      c.strokeStyle = "rgba(255,226,170,.9)"; c.lineWidth = 4; c.lineCap = "round"; c.setLineDash([2, 13]); c.lineDashOffset = -a * 45;
      c.beginPath(); c.moveTo(150, 320); c.quadraticCurveTo(215, 170, 345, 232); c.stroke(); c.setLineDash([]);
      c.beginPath(); c.moveTo(322, 232); c.lineTo(350, 235); c.lineTo(340, 208); c.stroke();
      c.fillStyle = "#ffe2aa"; c.textAlign = "center"; c.font = '900 27px "Fraunces", Georgia, serif';
      c.shadowColor = "rgba(15,4,0,.95)"; c.shadowBlur = 10 * tuval.width / B;
      c.fillText("közün üstüne sür", 215, 160); c.fillText("közün üstüne sür", 215, 160);
      c.shadowBlur = 0;
    }
    function dongu(an) {
      var dt = son ? Math.min(0.05, (an - son) / 1000) : 0.016;
      son = an; kare = 0;
      ilerle(dt); ciz(dt);
      calistir();
    }
    function calistir() {
      if (!hareketsiz && !kare && gorunur && !document.hidden) kare = requestAnimationFrame(dongu);
    }
    function durdur() { cancelAnimationFrame(kare); kare = 0; son = 0; }

    function boyutla() {
      var g = sahne.clientWidth, o = Math.min(2, window.devicePixelRatio || 1);
      if (!g) return;
      tuval.width = tuval.height = Math.round(g * o);
      arkaCiz(tuval.width / B);
      ciz(0);
    }
    if (window.ResizeObserver) new ResizeObserver(boyutla).observe(sahne); else window.addEventListener("resize", boyutla);
    boyutla();
    if (document.fonts) document.fonts.ready.then(function () { ciz(0); });
    // görünmüyorken pişmez: ziyaretçi aşağı inince kahve taşmasın
    if (window.IntersectionObserver) new IntersectionObserver(function (e) {
      gorunur = e[0].intersectionRatio > 0.3;
      if (gorunur) calistir(); else durdur();
    }, { threshold: [0, 0.3, 0.6] }).observe(sahne);
    document.addEventListener("visibilitychange", function () { if (document.hidden) durdur(); else calistir(); });
    calistir();

    /* ----- Sürükleme ----- */
    function nokta(e) { var r = sahne.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * B, y: (e.clientY - r.top) / r.height * B }; }
    tut.addEventListener("pointerdown", function (e) {
      if (e.button > 0 || (durum !== "hazir" && durum !== "pisiyor" && durum !== "tam")) return;
      var n = nokta(e);
      suruk = { id: e.pointerId, bx: n.x, by: n.y, dx: p.x - n.x, dy: p.y - n.y, oynadi: false, hedef: { x: p.x, y: p.y } };
      try { tut.setPointerCapture(e.pointerId); } catch (h) { /* önemsiz */ }
      // ateşten tutup çekince pişme hemen durur
      if (durum !== "hazir") suruk.ateste = true;
    });
    tut.addEventListener("pointermove", function (e) {
      if (!suruk || e.pointerId !== suruk.id) return;
      var n = nokta(e);
      if (Math.abs(n.x - suruk.bx) + Math.abs(n.y - suruk.by) > 12) suruk.oynadi = true;
      if (suruk.oynadi) suruk.hedef = { x: sinirla(n.x + suruk.dx, 70, 500), y: sinirla(n.y + suruk.dy, 200, 570) };
      if (hareketsiz) ciz(0);
    });
    function birak(e) {
      if (!suruk || e.pointerId !== suruk.id) return;
      var s = suruk; suruk = null;
      if (e.type === "pointercancel") { ciz(0); return; }
      if (!s.oynadi) { bas(); return; }
      var h = s.hedef, atese = Math.abs(h.x - ATES.x) < 110 && h.y > 300;
      if (atese) { if (durum === "hazir") koy(); }
      else if (durum === "pisiyor" || durum === "tam") kaldir();
      else soyle("Közün üstüne kadar getir, sonra bırak.");
      ciz(0);
    }
    tut.addEventListener("pointerup", birak);
    tut.addEventListener("pointercancel", birak);
    tut.addEventListener("click", function (e) { if (e.detail === 0) bas(); }); // klavye

    var sonBasis = 0;
    ana.addEventListener("click", function (e) {
      if (e.timeStamp - sonBasis < 300) return; // çift dokunuş cezveyi hemen geri almasın
      sonBasis = e.timeStamp;
      bas();
    });
    bolum.addEventListener("change", function () {
      if (durum === "masada") { mesajYaz(); ciz(0); }
    });
    $("yeniden").addEventListener("click", function () { sifirla(); ana.focus({ preventScroll: true }); ciz(0); });
    $("gonder").addEventListener("click", function () {
      if (window.ornekSoyle) window.ornekSoyle("Gerçek sitede WhatsApp bu mesajla açılır, masan sen gelmeden hazırlanır.");
    });
  })();

  /* ================= Kahve falı ================= */
  (function () {
    var fincan = $("fincan"), metin = $("fal-metin"), dugme = $("fal-dugme");
    if (!fincan || !metin || !dugme) return;
    var FALLAR = [
      "Fincanın kenarında uzun bir yol var. Ertelediğin o ziyaret bu ay gerçekleşiyor, giderken elin boş olmasın.",
      "Dipte bir balık duruyor. Beklediğin haber hayırlı geliyor, telefonun sesini açık tut.",
      "Kulpa yakın bir kuş görünüyor. Uzaktaki bir dost seni anıyor, ilk mesajı sen at.",
      "Ortada kabaran bir köpük var. Kafanı kurcalayan iş sandığından küçük, bir kahvelik ömrü kalmış.",
      "Telve yukarı doğru akmış. Yeni bir işe başlamak için güzel bir hafta, sabahı kaçırma.",
      "Tabakta yarım ay var. Bir sır yakında ortaya çıkıyor, merak etme, güldürecek bir sır.",
    ];
    var son = -1;
    dugme.addEventListener("click", function () {
      dugme.disabled = true;
      metin.textContent = "Kapattık. Üç kere çevir, soğusun...";
      fincan.classList.add("is-kapali");
      setTimeout(function () { fincan.classList.add("is-soguyor"); }, 1100);
      setTimeout(function () {
        var i;
        do i = Math.floor(Math.random() * FALLAR.length);
        while (i === son);
        son = i;
        fincan.classList.remove("is-soguyor", "is-kapali");
        metin.textContent = FALLAR[i];
        dugme.textContent = "Bir fincan daha";
        dugme.disabled = false;
      }, hareketsiz ? 900 : 3700);
    });
  })();

  /* ================= Şu an açık mı ================= */
  (function () {
    var d = new Date(), saat = d.getHours() + d.getMinutes() / 60, ok = $("simdi");
    if (!ok) return;
    ok.style.left = (saat / 24 * 100).toFixed(1) + "%";
    ok.hidden = false;
    $("acik").textContent = saat >= 8 && saat < 23 ? "Şu an açığız, ocak yanıyor. 23.00'e kadar bekleriz." : "Şu an kapalıyız, sabah 08.00'de ocak yeniden yanar.";
  })();
})();
