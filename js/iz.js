/* =============================================================
   İZ: karttan çıkan bakır devre yolu
   -------------------------------------------------------------
   Girişteki kartın pinlerinden başlar, bölümlerin yanından geçip
   İletişim'e kadar iner. Kaydırdıkça çizilir, üstünde sinyal akar,
   ulaştığı noktanın lehim halkası yanar.
   Yol, sayfadaki öğelerin yerinden hesaplanır (dil, ekran genişliği
   değişince yeniden çizilir). Metnin arkasından geçmez.
   Kapatmak için: index.html'den css/iz.css ve js/iz.js satırlarını sil.
   ============================================================= */
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var main = document.getElementById("main");
  if (!main || !document.querySelector("#contact-mail")) return;

  var reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  var lite = window.matchMedia("(max-width: 760px)");

  function s(tag, cls, parent) {
    var e = document.createElementNS(NS, tag);
    if (cls) e.setAttribute("class", cls);
    if (parent) parent.appendChild(e);
    return e;
  }

  var wrap = document.createElement("div");
  wrap.className = "iz";
  wrap.setAttribute("aria-hidden", "true");
  var svg = s("svg", null, wrap);
  var clip = s("clipPath", null, s("defs", null, svg));
  clip.id = "iz-kirp";
  var clipRect = s("rect", null, clip);
  var track = s("path", "iz__bos", svg); // henüz sinyal gelmemiş yol
  var feeds = s("path", "iz__dolu iz__yan", svg); // pinlerden ana yola katılan ince kollar
  var lineEl = s("path", "iz__dolu", svg);
  var pulseBox = s("g", null, svg);
  pulseBox.setAttribute("clip-path", "url(#iz-kirp)");
  var glow = s("path", "iz__sinyal iz__sinyal--hale", pulseBox);
  var pulse = s("path", "iz__sinyal", pulseBox);
  var viaBox = s("g", null, svg);
  document.body.insertBefore(wrap, main.previousSibling);

  var total = 0;
  var samples = []; // [uzunluk, y]
  var vias = []; // {el, at}
  var cur = 0;
  var target = 0;
  var raf = 0;

  function box(sel) {
    var n = typeof sel === "string" ? document.querySelector(sel) : sel;
    if (!n) return null;
    var r = n.getBoundingClientRect();
    var y = window.pageYOffset;
    return { l: r.left, r: r.right, t: r.top + y, b: r.bottom + y, w: r.width, h: r.height };
  }

  /* Köşeleri 45 derece kırılmış yol (baskı devre gibi) */
  function chamfer(pts, c) {
    var d = "M" + pts[0][0] + " " + pts[0][1];
    for (var i = 1; i < pts.length - 1; i++) {
      var p = pts[i];
      var a = toward(p, pts[i - 1], c);
      var b = toward(p, pts[i + 1], c);
      d += "L" + a[0] + " " + a[1] + "L" + b[0] + " " + b[1];
    }
    var z = pts[pts.length - 1];
    return d + "L" + z[0] + " " + z[1];
  }
  function toward(from, to, c) {
    var dx = to[0] - from[0];
    var dy = to[1] - from[1];
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var k = Math.min(c, len / 2) / len;
    return [+(from[0] + dx * k).toFixed(1), +(from[1] + dy * k).toFixed(1)];
  }

  function lengthAtY(y) {
    var lo = 0;
    var hi = samples.length - 1;
    if (y < samples[0][1]) return 0;
    while (lo < hi) {
      var m = (lo + hi + 1) >> 1;
      if (samples[m][1] <= y) lo = m;
      else hi = m - 1;
    }
    return samples[lo][0];
  }

  function build() {
    var mainBox = box(main);
    var title = box("#services .section__title");
    var workTitle = box("#work .section__title");
    var rows = document.querySelectorAll("#services .service");
    var works = document.querySelectorAll("#work-list > *");
    var mail = box("#contact-mail");
    if (!mainBox || !title || !workTitle || !mail || !rows.length) return;

    var W = document.documentElement.clientWidth;
    var H = Math.ceil(mainBox.b);
    wrap.style.height = H + "px";
    svg.setAttribute("width", W);
    svg.setAttribute("height", H);

    var small = lite.matches;
    var gut = small ? 9 : Math.max(18, workTitle.l - 38); // sol kenar boşluğu
    var pad = small ? gut : workTitle.l - 14; // lehim halkasının x'i
    var pts = [];
    var viaPts = [];
    var feedD = "";

    var rig = document.querySelector(".sahne__rig");
    var hero = box(".hero");
    if (!small && rig && hero) {
      // Girişte dönen nesnelerin hemen altından başla: en alçak noktaları (telefon) karenin 0.94'ü
      var S = rig.offsetWidth;
      var cx = Math.round(W / 2 + W * 0.28);
      var py = Math.round(window.innerHeight * 0.52 - S / 2 + S * 0.95);
      pts.push([cx, py]);
      pts.push([cx, title.t]);
      [-64, 64].forEach(function (dx) {
        feedD += chamfer([[cx + dx, py], [cx + dx, py + 46], [cx, py + 46 + Math.abs(dx)]], 14);
        viaPts.push({ x: cx + dx, y: py, at: py });
      });
      viaPts.push({ x: cx, y: py, at: py });
      // Hizmet satırlarının solundaki çizgiden aşağı
      var col = Math.round(box(rows[0]).l) - (W < 1200 ? 8 : 22); // başlık yazısının solunda; dar ekranda karttan uzak
      pts.push([col, title.t]);
      var lastB = box(rows[rows.length - 1]).b;
      pts.push([col, Math.min(lastB, workTitle.t - 40)]);
      for (var i = 0; i < rows.length; i++) {
        var h = box(rows[i].querySelector(".service__title"));
        viaPts.push({ x: col, y: Math.round(h.t + h.h / 2), at: h.t });
      }
      // Çalışmalar başlığının çizgisi boyunca sol kenara
      pts.push([col, workTitle.t]);
      pts.push([gut, workTitle.t]);
    } else {
      pts.push([gut, title.t]);
      for (var j = 0; j < rows.length; j++) stub(box(rows[j].querySelector(".service__title")));
    }

    for (var k = 0; k < works.length; k++) stub(box(works[k].querySelector(".work__name")));
    stub(box("#about-text p"), 1.3);
    stub(box(".contact__statement"), 1.1);

    // Son durak: e-posta adresi
    var my = Math.round(mail.t + mail.h / 2);
    pts.push([gut, my]);
    pts.push([pad, my]);
    viaPts.push({ x: pad, y: my, at: my, end: true });

    function stub(b, lines) {
      if (!b) return;
      // İlk satırın ortası hizasında kısa bir kol ve lehim halkası
      var y = Math.round(b.t + Math.min(b.h, 34 * (lines || 1)) / 2);
      viaPts.push({ x: pad, y: y, at: y, stubFrom: gut });
    }

    var d = chamfer(pts, small ? 6 : 18);
    var stubD = "";
    viaPts.forEach(function (v) {
      if (v.stubFrom !== undefined) stubD += "M" + v.stubFrom + " " + v.y + "H" + v.x;
    });
    track.setAttribute("d", d + feedD + stubD);
    lineEl.setAttribute("d", d);
    pulse.setAttribute("d", d);
    glow.setAttribute("d", d);

    total = lineEl.getTotalLength();
    lineEl.style.strokeDasharray = total + " " + total;
    samples = [];
    var step = Math.max(4, total / 1200);
    var maxY = 0;
    for (var l = 0; l <= total + step; l += step) {
      var at = Math.min(l, total);
      maxY = Math.max(maxY, lineEl.getPointAtLength(at).y);
      samples.push([at, maxY]);
    }

    viaBox.textContent = "";
    feeds.setAttribute("d", feedD);
    vias = viaPts.map(function (v) {
      var g = s("g", "iz__via" + (v.end ? " iz__via--son" : ""), viaBox);
      if (v.stubFrom !== undefined) s("path", "iz__kol", g).setAttribute("d", "M" + v.stubFrom + " " + v.y + "H" + v.x);
      var c = s("circle", null, g);
      c.setAttribute("cx", v.x);
      c.setAttribute("cy", v.y);
      c.setAttribute("r", small ? 3 : v.end ? 6 : 4.5);
      return { el: g, y: v.at };
    });
    cur = Math.min(cur, total);
    update();
  }

  function update() {
    if (!total) return;
    var vh = window.innerHeight;
    var sy = window.pageYOffset;
    var atEnd = sy + vh >= document.documentElement.scrollHeight - 4;
    // Giriş ekranında da pinlerden aşağı bir parça görünsün
    var y = atEnd ? samples[samples.length - 1][1] + 1 : sy + vh * 0.74;
    target = reducedMq.matches ? total : lengthAtY(y);
    if (reducedMq.matches) cur = total;
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function tick() {
    raf = 0;
    var d = target - cur;
    cur += Math.abs(d) < 1 ? d : d * 0.09;
    lineEl.style.strokeDashoffset = total - cur;
    var tip = lineEl.getPointAtLength(cur).y;
    clipRect.setAttribute("width", "100%");
    clipRect.setAttribute("height", Math.max(0, tip + 2));
    for (var i = 0; i < vias.length; i++) {
      vias[i].el.classList.toggle("is-on", reducedMq.matches || vias[i].y <= tip + 2);
    }
    if (Math.abs(target - cur) > 0.5) raf = requestAnimationFrame(tick);
  }

  var pending = 0;
  function rebuild() {
    clearTimeout(pending);
    pending = setTimeout(build, 120);
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", rebuild);
  window.addEventListener("load", rebuild);
  if (window.ResizeObserver) new ResizeObserver(rebuild).observe(main);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(rebuild);
  if (reducedMq.addEventListener) reducedMq.addEventListener("change", update);
  build();
})();
