/* =============================================================
   ATÖLYE: "Siteyi robota kurdur"
   -------------------------------------------------------------
   Ziyaretçi telefon uygulamasındaki düğmeye basar, robot kol parçayı
   alıp tarayıcı penceresine yerleştirir, komut kod olarak yazılır.
   Mobil uygulama + robotik + web sitesi + yazılım tek sahnede.
   Kapatmak için: index.html'den css/lab.css ve js/lab.js satırlarını sil.
   ============================================================= */
(function () {
  "use strict";

  var hero = document.querySelector("main > .hero");
  if (!hero) return;

  var TEXT = {
    tr: {
      title: "Siteyi robota kurdur",
      lead: "Telefondan komut ver: kol yerleştirsin, kod yazılsın.",
      app: "Uygulama",
      parts: { head: "Başlık", photo: "Fotoğraf", body: "Metin", button: "Düğme" },
      code: { head: "baslik", photo: "fotograf", body: "metin", button: "dugme" },
      call: "kol.yerlestir",
      comment: "// komut bekleniyor",
      publish: "site.yayinla();",
      url: "siteniz.com",
      site: "İşletmenizin adı",
      cta: "Bize ulaşın",
      idle: "Bir parça seç.",
      moving: "Kol çalışıyor:",
      done: "Site yayında.",
      yours: "Projeni anlat",
      reset: "Baştan kur",
    },
    en: {
      title: "Let the robot build the website",
      lead: "Tap a command: the arm builds, the code writes itself.",
      app: "App",
      parts: { head: "Header", photo: "Photo", body: "Text", button: "Button" },
      code: { head: "header", photo: "photo", body: "text", button: "button" },
      call: "arm.place",
      comment: "// waiting for a command",
      publish: "site.publish();",
      url: "yoursite.com",
      site: "Your business",
      cta: "Contact us",
      idle: "Pick a part.",
      moving: "Arm at work:",
      done: "The site is live.",
      yours: "Start yours",
      reset: "Start over",
    },
  };
  var ORDER = ["head", "photo", "body", "button"];
  var SLOT = { head: [272, 68], photo: [272, 126], body: [272, 182], button: [272, 226] };
  var BASE = [130, 292];
  var L = 140; // iki kol da aynı boy
  var PICK = [44, 252]; // parçanın belirdiği yer
  var REST = [150, 110];
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  function t() {
    return TEXT[document.documentElement.lang === "en" ? "en" : "tr"];
  }
  function h(tag, cls, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (parent) parent.appendChild(e);
    return e;
  }
  function s(tag, attrs, parent) {
    var e = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.keys(attrs || {}).forEach(function (k) {
      e.setAttribute(k, attrs[k]);
    });
    if (parent) parent.appendChild(e);
    return e;
  }

  /* ---- Yapı ---- */
  var root = h("div", "lab section container");
  root.id = "lab";
  root.setAttribute("role", "region");
  root.setAttribute("aria-labelledby", "lab-title");
  var card = h("div", "lab__card", root);
  var intro = h("div", "lab__intro", card);
  var title = h("h2", "lab__title", intro);
  title.id = "lab-title";
  var lead = h("p", "lab__lead", intro);

  var svg = s("svg", { viewBox: "-30 0 430 310", class: "lab__stage", "aria-hidden": "true" }, card);
  // tarayıcı penceresi
  s("rect", { x: 164, y: 10, width: 216, height: 250, rx: 12, class: "lab__win" }, svg);
  s("path", { d: "M164 36H380", class: "lab__rule" }, svg);
  [176, 186, 196].forEach(function (x) {
    s("circle", { cx: x, cy: 23, r: 3, class: "lab__dot" }, svg);
  });
  var url = s("text", { x: 272, y: 27, class: "lab__url" }, svg);
  var live = s("circle", { cx: 366, cy: 23, r: 4, class: "lab__live" }, svg);

  // parçalar: her biri (0,0) merkezli, 184 birim genişlikte
  var blocks = {};
  var texts = {};
  ORDER.forEach(function (k) {
    var height = k === "photo" ? 50 : k === "button" ? 30 : k === "head" ? 40 : 40;
    s("rect", { x: SLOT[k][0] - 92, y: SLOT[k][1] - height / 2, width: 184, height: height, rx: 6, class: "lab__slot" }, svg);
  });
  ORDER.forEach(function (k) {
    var g = s("g", { class: "lab__block" }, svg);
    if (k === "head") {
      s("rect", { x: -92, y: -20, width: 184, height: 40, rx: 6, class: "lab__ink" }, g);
      texts.site = s("text", { x: 0, y: 5, class: "lab__sitename" }, g);
    } else if (k === "photo") {
      s("rect", { x: -92, y: -25, width: 184, height: 50, rx: 6, class: "lab__sky" }, g);
      s("path", { d: "M-92 25L-44 -6L-14 14L22 -16L92 25Z", class: "lab__hill" }, g);
      s("circle", { cx: 62, cy: -10, r: 8, class: "lab__sun" }, g);
    } else if (k === "body") {
      s("rect", { x: -92, y: -20, width: 184, height: 40, rx: 6, class: "lab__paper" }, g);
      s("path", { d: "M-80 -9H76M-80 0H60M-80 9H30", class: "lab__lines" }, g);
    } else {
      s("rect", { x: -62, y: -15, width: 124, height: 30, rx: 15, class: "lab__copper" }, g);
      texts.cta = s("text", { x: 0, y: 4, class: "lab__ctatext" }, g);
    }
    g.style.display = "none";
    blocks[k] = g;
  });

  // robot kol
  s("path", { d: "M14 300H150", class: "lab__floor" }, svg);
  s("rect", { x: 14, y: 270, width: 60, height: 8, rx: 4, class: "lab__tray" }, svg);
  s("path", { d: "M" + (BASE[0] - 26) + " 300L" + (BASE[0] - 16) + " 278H" + (BASE[0] + 16) + "L" + (BASE[0] + 26) + " 300Z", class: "lab__base" }, svg);
  var upper = s("line", { class: "lab__arm" }, svg);
  var fore = s("line", { class: "lab__arm lab__arm--fore" }, svg);
  var j0 = s("circle", { r: 11, class: "lab__joint" }, svg);
  var j1 = s("circle", { r: 9, class: "lab__joint" }, svg);
  var held = s("g", {}, svg); // taşınan parça kolun önünde çizilir
  var claw = s("g", { class: "lab__claw" }, svg);
  s("path", { d: "M-11 10V0H11V10" }, claw);
  j0.setAttribute("cx", BASE[0]);
  j0.setAttribute("cy", BASE[1]);

  var app = h("div", "lab__app", card);
  var appName = h("p", "lab__appname", app);
  var keys = h("div", "lab__keys", app);
  var buttons = {};
  ORDER.forEach(function (k) {
    var b = h("button", "lab__key", keys);
    b.type = "button";
    b.addEventListener("click", function () {
      add(k);
    });
    buttons[k] = b;
  });

  var side = h("div", "lab__side", card);
  var code = h("pre", "lab__code", side);
  code.setAttribute("aria-hidden", "true");
  var status = h("p", "lab__status", side);
  status.setAttribute("role", "status");
  var actions = h("div", "lab__actions", side);
  var yours = h("a", "btn lab__yours", actions);
  var again = h("button", "link lab__again", actions);
  again.type = "button";
  again.addEventListener("click", reset);

  hero.parentNode.insertBefore(root, hero.nextSibling);

  /* ---- Kol hesabı ---- */
  function solve(p) {
    var dx = p[0] - BASE[0];
    var dy = BASE[1] - p[1];
    var d = Math.max(1, Math.min(2 * L - 0.5, Math.sqrt(dx * dx + dy * dy)));
    var bend = Math.acos(Math.max(-1, Math.min(1, (d * d - 2 * L * L) / (2 * L * L))));
    if (p[0] < BASE[0]) bend = -bend; // dirsek hep yukarıda kalsın: solda sağa, sağda sola kırılır
    return [Math.atan2(dy, dx) + bend / 2, bend];
  }

  var pose = solve(REST);
  var carrying = null;
  var carryScale = 0.3;

  function paint() {
    var a = pose[0];
    var f = pose[0] - pose[1];
    var ex = BASE[0] + L * Math.cos(a);
    var ey = BASE[1] - L * Math.sin(a);
    var x = ex + L * Math.cos(f);
    var y = ey - L * Math.sin(f);
    upper.setAttribute("x1", BASE[0]);
    upper.setAttribute("y1", BASE[1]);
    upper.setAttribute("x2", ex);
    upper.setAttribute("y2", ey);
    fore.setAttribute("x1", ex);
    fore.setAttribute("y1", ey);
    fore.setAttribute("x2", x);
    fore.setAttribute("y2", y);
    j1.setAttribute("cx", ex);
    j1.setAttribute("cy", ey);
    claw.setAttribute("transform", "translate(" + x + " " + (y - 2) + ")");
    if (carrying) blocks[carrying].setAttribute("transform", "translate(" + x + " " + (y + 10) + ") scale(" + carryScale + ")");
  }

  /* Eklem açılarını hedefe yumuşakça götür */
  var run = 0; // "baştan kur" eski hareketi iptal eder
  function move(to, scaleTo, ms, gen, done) {
    var from = pose.slice();
    var goal = solve(to);
    var scaleFrom = carryScale;
    var start = null;
    function frame(now) {
      if (gen !== run) return;
      if (start === null) start = now;
      var k = reduced.matches ? 1 : Math.min(1, (now - start) / ms);
      var e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      pose = [from[0] + (goal[0] - from[0]) * e, from[1] + (goal[1] - from[1]) * e];
      if (scaleTo !== null) carryScale = scaleFrom + (scaleTo - scaleFrom) * e;
      paint();
      if (k < 1) requestAnimationFrame(frame);
      else done();
    }
    requestAnimationFrame(frame);
  }

  /* ---- Sıra ---- */
  var queue = [];
  var placed = [];
  var current = null;

  function add(k) {
    if (k === current || queue.indexOf(k) > -1 || placed.indexOf(k) > -1) return;
    queue.push(k);
    refresh();
    next();
  }

  function next() {
    if (current || !queue.length) return;
    var gen = run;
    var k = (current = queue.shift());
    var g = blocks[k];
    g.style.display = "";
    g.setAttribute("transform", "translate(" + PICK[0] + " " + PICK[1] + ") scale(0.3)");
    refresh();
    move(PICK, null, 450, gen, function () {
      carrying = k;
      carryScale = 0.3;
      held.appendChild(g);
      move([SLOT[k][0], SLOT[k][1] - 10], 1, 900, gen, function () {
        carrying = null;
        g.setAttribute("transform", "translate(" + SLOT[k][0] + " " + SLOT[k][1] + ")");
        svg.insertBefore(g, held.parentNode === svg ? upper : null);
        placed.push(k);
        current = null;
        refresh();
        if (queue.length) next();
        else move(REST, null, 600, gen, function () {});
      });
    });
  }

  function reset() {
    run++;
    queue = [];
    placed = [];
    current = null;
    carrying = null;
    ORDER.forEach(function (k) {
      blocks[k].style.display = "none";
    });
    pose = solve(REST);
    paint();
    refresh();
  }

  /* ---- Yazılar ve düğme durumları ---- */
  function refresh() {
    var x = t();
    var done = placed.length === ORDER.length;
    var suggest = null;
    ORDER.forEach(function (k) {
      var used = k === current || queue.indexOf(k) > -1 || placed.indexOf(k) > -1;
      var b = buttons[k];
      b.textContent = x.parts[k];
      b.setAttribute("aria-disabled", used ? "true" : "false");
      b.classList.remove("is-next");
      if (!used && !suggest) suggest = b;
    });
    if (suggest && !current) suggest.classList.add("is-next");

    var lines = placed.concat(current ? [current] : []).map(function (k) {
      return x.call + '("' + x.code[k] + '");';
    });
    if (!lines.length) lines = [x.comment];
    if (done) lines.push(x.publish);
    code.textContent = lines.join("\n");

    status.textContent = done ? x.done : current ? x.moving + " " + x.parts[current] : x.idle;
    root.classList.toggle("is-done", done);
  }

  function translate() {
    var x = t();
    title.textContent = x.title;
    lead.textContent = x.lead;
    appName.textContent = x.app;
    url.textContent = x.url;
    texts.site.textContent = x.site;
    texts.cta.textContent = x.cta;
    again.textContent = x.reset;
    yours.textContent = x.yours;
    var mail = document.getElementById("hero-mail");
    if (mail) yours.href = mail.getAttribute("href");
    refresh();
  }

  new MutationObserver(translate).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  translate();
  paint();

  // İlk görüldüğünde kol ilk parçayı kendisi koyar: oynanabildiği anlaşılsın
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (es) {
        if (!es[0].isIntersecting) return;
        io.disconnect();
        if (!placed.length && !current && !queue.length) add("head");
      },
      { threshold: 0.7 }
    );
    io.observe(svg);
  }
})();
