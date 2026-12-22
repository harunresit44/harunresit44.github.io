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
      app: "İşletmenizin adını yazın",
      mine: "İşletmem",
      online: "bağlı",
      nav: "Ana sayfa   Hizmetler   İletişim",
      about: ["Kaliteli hizmet, hızlı teslimat.", "Randevu ve sipariş için bize yazın."],
      file: "site.js",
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
      app: "Type your business name",
      mine: "My business",
      online: "online",
      nav: "Home   Services   Contact",
      about: ["Quality service, fast delivery.", "Message us to book or order."],
      file: "site.js",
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
  var SLOT = { head: [272, 64], photo: [272, 123], body: [272, 185], button: [272, 232] };
  var H = { head: 32, photo: 74, body: 38, button: 28 };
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

  var svg = s("svg", { viewBox: "-30 0 430 318", class: "lab__stage", "aria-hidden": "true" }, card);

  var defs = s("defs", {}, svg);
  function gradient(id, stops, vertical) {
    var g = s("linearGradient", { id: id, x1: 0, y1: 0, x2: vertical ? 0 : 1, y2: vertical ? 1 : 0 }, defs);
    stops.forEach(function (st) {
      s("stop", { offset: st[0], "stop-color": st[1] }, g);
    });
  }
  gradient("lab-body", [[0, "#ffc061"], [0.45, "#ee9320"], [1, "#a85c0c"]], true);
  gradient("lab-steel", [[0, "#f2f0ec"], [0.5, "#a9a39b"], [1, "#56504a"]], true);
  gradient("lab-dark", [[0, "#5a524a"], [1, "#1f1b17"]], true);
  s("rect", { x: -88, y: -37, width: 176, height: 74, rx: 5 }, s("clipPath", { id: "lab-crop" }, defs));

  // zemin, gölgeler
  s("path", { d: "M-28 300H158", class: "lab__floor" }, svg);
  s("ellipse", { cx: BASE[0], cy: 307, rx: 44, ry: 5, class: "lab__shadow" }, svg);
  var dropShadow = s("ellipse", { cx: 0, cy: 303, rx: 16, ry: 3, class: "lab__shadow" }, svg);

  // tarayıcı penceresi
  s("rect", { x: 168, y: 16, width: 216, height: 250, rx: 12, class: "lab__shadow" }, svg);
  s("rect", { x: 164, y: 8, width: 216, height: 252, rx: 12, class: "lab__win" }, svg);
  s("path", { d: "M164 36V20a12 12 0 0 1 12-12H368a12 12 0 0 1 12 12V36Z", class: "lab__bar" }, svg);
  ["#ff5f57", "#febc2e", "#28c840"].forEach(function (c, i) {
    s("circle", { cx: 176 + i * 10, cy: 22, r: 3.2, fill: c }, svg);
  });
  s("rect", { x: 212, y: 14, width: 142, height: 16, rx: 8, class: "lab__address" }, svg);
  s("path", { d: "M233 21h7v5h-7ZM234.5 21v-2a2 2 0 0 1 4 0v2", class: "lab__lock" }, svg);
  var url = s("text", { x: 288, y: 26, class: "lab__url" }, svg);
  var live = s("circle", { cx: 367, cy: 22, r: 4, class: "lab__live" }, svg);
  var loading = s("rect", { x: 164, y: 36, width: 0, height: 2.5, class: "lab__loading" }, svg);

  // parçalar: her biri (0,0) merkezli, 184 birim genişlikte
  var blocks = {};
  var texts = {};
  ORDER.forEach(function (k) {
    s("rect", { x: SLOT[k][0] - 92, y: SLOT[k][1] - H[k] / 2, width: 184, height: H[k], rx: 7, class: "lab__slot" }, svg);
  });
  ORDER.forEach(function (k) {
    var g = s("g", { class: "lab__block" }, svg);
    var y = -H[k] / 2;
    s("rect", { x: -92, y: y, width: 184, height: H[k], rx: 7, class: k === "head" ? "lab__ink" : "lab__paper" }, g);
    if (k === "head") {
      s("circle", { cx: -77, cy: 0, r: 8, class: "lab__copper" }, g);
      texts.site = s("text", { x: -64, y: -1, class: "lab__sitename" }, g);
      texts.nav = s("text", { x: -64, y: 10, class: "lab__nav" }, g);
    } else if (k === "photo") {
      s("image", { href: "assets/img/foto/web.webp", x: -88, y: -37, width: 176, height: 74, preserveAspectRatio: "xMidYMid slice", "clip-path": "url(#lab-crop)" }, g);
    } else if (k === "body") {
      texts.line1 = s("text", { x: 0, y: -3, class: "lab__text" }, g);
      texts.line2 = s("text", { x: 0, y: 10, class: "lab__text lab__text--soft" }, g);
    } else {
      s("rect", { x: -58, y: -12, width: 116, height: 24, rx: 12, class: "lab__copper" }, g);
      texts.cta = s("text", { x: 0, y: 4, class: "lab__ctatext" }, g);
    }
    g.style.display = "none";
    blocks[k] = g;
  });
  var cursor = s("path", { d: "M0 0V17L4.6 13L8 20L11 18.6L7.6 12H13.4Z", class: "lab__cursor" }, svg);
  var ripple = s("circle", { cx: SLOT.button[0] + 26, cy: SLOT.button[1] + 2, r: 4, class: "lab__ripple" }, svg);

  // parça getiren bant
  s("rect", { x: -24, y: 270, width: 112, height: 18, rx: 9, fill: "url(#lab-dark)" }, svg);
  var belt = s("path", { d: "M-18 273H82", class: "lab__belt" }, svg);
  [-15, 12, 39, 66, 79].forEach(function (x) {
    s("circle", { cx: x, cy: 279, r: 5, fill: "url(#lab-steel)" }, svg);
  });
  s("path", { d: "M-12 288V300M76 288V300", class: "lab__leg" }, svg);

  // robot kol: gövde, kollar (kendi ekseninde çizilip döndürülür), motorlar, kablo
  var px = BASE[0];
  var py = BASE[1];
  s("rect", { x: px - 36, y: 297, width: 72, height: 9, rx: 3, fill: "url(#lab-dark)" }, svg);
  [-28, 28].forEach(function (dx) {
    s("circle", { cx: px + dx, cy: 301.5, r: 2, fill: "#b9b2a8" }, svg);
  });
  s("path", { d: "M" + (px - 27) + " 298L" + (px - 17) + " " + (py - 6) + "H" + (px + 17) + "L" + (px + 27) + " 298Z", fill: "url(#lab-body)", class: "lab__edge" }, svg);
  var upper = s("g", {}, svg);
  s("path", { d: "M0 -14L140 -10a10 10 0 0 1 0 20L0 14a14 14 0 0 1 0 -28Z", fill: "url(#lab-body)", class: "lab__edge" }, upper);
  s("path", { d: "M26 -5L112 -3.5V3.5L26 5Z", class: "lab__inset" }, upper);
  var label = s("text", { x: 70, y: 3, class: "lab__brand" }, upper);
  label.textContent = "HK-1";
  var fore = s("g", {}, svg);
  s("path", { d: "M0 -10L122 -6.5a6.5 6.5 0 0 1 0 13L0 10a10 10 0 0 1 0 -20Z", fill: "url(#lab-body)", class: "lab__edge" }, fore);
  s("rect", { x: 112, y: -8.5, width: 24, height: 17, rx: 4, fill: "url(#lab-dark)" }, fore);
  var cable = s("path", { class: "lab__cable" }, svg);
  function motor(r) {
    var g = s("g", {}, svg);
    s("circle", { r: r, fill: "url(#lab-dark)" }, g);
    s("circle", { r: r * 0.62, fill: "url(#lab-steel)" }, g);
    var spin = s("g", {}, g);
    [0, 90, 180, 270].forEach(function (a) {
      var x = Math.cos((a * Math.PI) / 180) * r * 0.38;
      var yy = Math.sin((a * Math.PI) / 180) * r * 0.38;
      s("circle", { cx: x, cy: yy, r: 1.5, fill: "#2a241f" }, spin);
    });
    return { g: g, spin: spin };
  }
  var j0 = motor(16);
  var j1 = motor(13);
  var held = s("g", {}, svg); // taşınan parça kolun önünde, kıskacın arkasında
  var claw = s("g", {}, svg);
  s("rect", { x: -12, y: -5, width: 24, height: 11, rx: 3, fill: "url(#lab-steel)", class: "lab__edge" }, claw);
  var fingerL = s("path", { d: "M-3 6h-4v9l5 5h3l-4-6V6Z", fill: "url(#lab-dark)" }, claw);
  var fingerR = s("path", { d: "M3 6h4v9l-5 5h-3l4-6V6Z", fill: "url(#lab-dark)" }, claw);

  // kontrol ışığı ve eklem açıları
  s("rect", { x: -24, y: 14, width: 98, height: 38, rx: 7, fill: "url(#lab-dark)" }, svg);
  var led = s("circle", { cx: -13, cy: 25, r: 3.5, class: "lab__led" }, svg);
  s("text", { x: -5, y: 28.5, class: "lab__tele" }, svg).textContent = "HK-1";
  var tele = s("text", { x: -16, y: 44, class: "lab__tele lab__tele--num" }, svg);

  var app = h("div", "lab__app", card);
  var bar = h("div", "lab__statusbar", app);
  h("span", "", bar).textContent = "9:41";
  h("i", "lab__island", bar);
  h("span", "lab__battery", bar);
  var appHead = h("p", "lab__appname", app);
  var nameBox = h("input", "lab__name", appHead);
  nameBox.type = "text";
  nameBox.maxLength = 22;
  nameBox.autocomplete = "off";
  nameBox.enterKeyHint = "go";
  var online = h("span", "lab__online", appHead);
  var keys = h("div", "lab__keys", app);
  var ICONS = {
    head: "M3 5h18v5H3ZM6 7.5h6",
    photo: "M3 5h18v14H3ZM3 17l6-6 4 4 3-3 5 5M16 9h.01",
    body: "M4 6h16M4 11h16M4 16h10",
    button: "M4 8h16a4 4 0 0 1 0 8H4a4 4 0 0 1 0-8ZM9 12h6",
  };
  var buttons = {};
  var names = {};
  ORDER.forEach(function (k) {
    var b = h("button", "lab__key", keys);
    b.type = "button";
    s("path", { d: ICONS[k] }, s("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, b));
    names[k] = h("span", "", b);
    b.addEventListener("click", function () {
      add(k);
    });
    buttons[k] = b;
  });

  var side = h("div", "lab__side", card);
  var editor = h("div", "lab__editor", side);
  editor.setAttribute("aria-hidden", "true");
  var tab = h("p", "lab__tab", editor);
  var code = h("ol", "lab__code", editor);
  var status = h("p", "lab__status", side);
  status.setAttribute("role", "status");
  var actions = h("div", "lab__actions", side);
  var yours = h("a", "btn lab__yours", actions);
  var again = h("button", "link lab__again", actions);
  again.type = "button";
  again.addEventListener("click", reset);

  hero.parentNode.insertBefore(root, hero.nextSibling);

  /* Ziyaretçinin yazdığı ad yalnız bu sayfada kullanılır: hiçbir yere gönderilmez, saklanmaz */
  nameBox.addEventListener("input", brand);
  nameBox.addEventListener("keydown", function (ev) {
    if (ev.key !== "Enter") return;
    nameBox.blur();
    add("head");
  });
  function brand() {
    var x = t();
    var name = nameBox.value.trim();
    texts.site.textContent = name || x.site;
    texts.site.removeAttribute("textLength");
    if (texts.site.getComputedTextLength && texts.site.getComputedTextLength() > 146) {
      texts.site.setAttribute("textLength", 146);
      texts.site.setAttribute("lengthAdjust", "spacingAndGlyphs");
    }
    var map = { "ç": "c", "ğ": "g", "ı": "i", "ö": "o", "ş": "s", "ü": "u" };
    var slug = name
      .toLocaleLowerCase("tr")
      .replace(/[çğıöşü]/g, function (c) {
        return map[c];
      })
      .replace(/[^a-z0-9]/g, "");
    url.textContent = slug ? slug + ".com" : x.url;
    var mail = document.getElementById("hero-mail");
    if (mail) {
      var href = mail.getAttribute("href");
      if (name) href += (href.indexOf("?") > -1 ? "&" : "?") + "body=" + encodeURIComponent(x.mine + ": " + name + "\n");
      yours.href = href;
    }
  }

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

  var grip = 1; // 1 açık, 0 kapalı
  function deg(r) {
    return (r * 180) / Math.PI;
  }
  function paint() {
    var a = pose[0];
    var f = pose[0] - pose[1];
    var ex = BASE[0] + L * Math.cos(a);
    var ey = BASE[1] - L * Math.sin(a);
    var x = ex + L * Math.cos(f);
    var y = ey - L * Math.sin(f);
    upper.setAttribute("transform", "translate(" + BASE[0] + " " + BASE[1] + ") rotate(" + -deg(a) + ")");
    fore.setAttribute("transform", "translate(" + ex + " " + ey + ") rotate(" + -deg(f) + ")");
    label.setAttribute("transform", deg(a) > 90 ? "rotate(180 70 0)" : ""); // kol sola yatınca yazı ters dönmesin
    j0.g.setAttribute("transform", "translate(" + BASE[0] + " " + BASE[1] + ")");
    j1.g.setAttribute("transform", "translate(" + ex + " " + ey + ")");
    j0.spin.setAttribute("transform", "rotate(" + -deg(a) + ")");
    j1.spin.setAttribute("transform", "rotate(" + -deg(f) + ")");
    // kablo kolun dış yanından sarkar
    var side = pose[1] < 0 ? -1 : 1;
    cable.setAttribute(
      "d",
      "M" + (BASE[0] - 14) + " " + (BASE[1] + 2) +
        "Q" + (ex - side * 34) + " " + (ey - 6) + " " + ex + " " + (ey - 17) +
        "Q" + (ex + x) / 2 + " " + ((ey + y) / 2 - 30) + " " + x + " " + (y - 8)
    );
    claw.setAttribute("transform", "translate(" + x + " " + (y - 2) + ")");
    fingerL.setAttribute("transform", "translate(" + -4 * grip + " 0)");
    fingerR.setAttribute("transform", "translate(" + 4 * grip + " 0)");
    tele.textContent = "J1 " + Math.round(deg(a)) + "\u00b0  J2 " + Math.round(Math.abs(deg(pose[1]))) + "\u00b0";
    if (carrying) {
      var drop = y + 12 + (H[carrying] * carryScale) / 2;
      blocks[carrying].setAttribute("transform", "translate(" + x + " " + drop + ") scale(" + carryScale + ")");
      dropShadow.setAttribute("cx", x);
      dropShadow.setAttribute("rx", 8 + 30 * carryScale);
    }
    dropShadow.style.display = carrying && x < 150 ? "" : "none";
  }

  /* Basit zamanlayıcı canlandırma: "baştan kur" ile iptal olur */
  function tween(ms, gen, step, done) {
    var start = null;
    function frame(now) {
      if (gen !== run) return;
      if (start === null) start = now;
      var k = reduced.matches ? 1 : Math.min(1, (now - start) / ms);
      step(k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
      if (k < 1) requestAnimationFrame(frame);
      else done();
    }
    requestAnimationFrame(frame);
  }

  /* Eklem açılarını hedefe yumuşakça götür */
  var run = 0; // "baştan kur" eski hareketi iptal eder
  function move(to, scaleTo, ms, gen, done) {
    var from = pose.slice();
    var goal = solve(to);
    var scaleFrom = carryScale;
    tween(ms, gen, function (e) {
      pose = [from[0] + (goal[0] - from[0]) * e, from[1] + (goal[1] - from[1]) * e];
      if (scaleTo !== null) carryScale = scaleFrom + (scaleTo - scaleFrom) * e;
      paint();
    }, done);
  }
  function squeeze(to, gen, done) {
    var from = grip;
    tween(180, gen, function (e) {
      grip = from + (to - from) * e;
      paint();
    }, done);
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
    var low = 12 + (H[k] * 0.3) / 2; // kavrarken bilek parçanın bu kadar üstünde
    var rest = 270 - (H[k] * 0.3) / 2; // bandın üstü
    var grab = [PICK[0], rest - low + 2];
    var put = [SLOT[k][0], SLOT[k][1] - H[k] / 2 - 12 + 2];
    g.style.display = "";
    g.style.opacity = "";
    refresh();
    // bant parçayı getirirken kol üstüne gelir
    tween(650, gen, function (e) {
      g.setAttribute("transform", "translate(" + (-30 + (PICK[0] + 30) * e) + " " + rest + ") scale(0.3)");
      belt.style.strokeDashoffset = -90 * e;
    }, function () {});
    move([grab[0], grab[1] - 36], null, 650, gen, function () {
      move(grab, null, 320, gen, function () {
        squeeze(0, gen, function () {
          carrying = k;
          carryScale = 0.3;
          held.appendChild(g);
          move([grab[0] + 14, grab[1] - 60], 0.34, 380, gen, function () {
            move([put[0], put[1] - 16], 1, 950, gen, function () {
              move(put, null, 260, gen, function () {
                carrying = null;
                dropShadow.style.display = "none";
                g.setAttribute("transform", "translate(" + SLOT[k][0] + " " + SLOT[k][1] + ")");
                svg.insertBefore(g, cursor);
                squeeze(1, gen, function () {
                  placed.push(k);
                  current = null;
                  refresh();
                  tween(450, gen, function (e) {
                    loading.setAttribute("width", e < 1 ? 216 * e : 0);
                  }, function () {});
                  if (placed.length === ORDER.length) visit(gen);
                  if (queue.length) next();
                  else move(REST, null, 650, gen, function () {});
                });
              });
            });
          });
        });
      });
    });
  }

  // site yayında: bir ziyaretçi gelip düğmeye tıklar
  function visit(gen) {
    var to = [SLOT.button[0] + 26, SLOT.button[1] + 2];
    tween(900, gen, function (e) {
      cursor.style.opacity = 1;
      cursor.setAttribute("transform", "translate(" + (370 + (to[0] - 370) * e) + " " + (285 + (to[1] - 285) * e) + ")");
    }, function () {
      tween(600, gen, function (e) {
        ripple.setAttribute("r", 4 + 26 * e);
        ripple.style.opacity = 1 - e;
      }, function () {});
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
    grip = 1;
    cursor.style.opacity = 0;
    ripple.style.opacity = 0;
    loading.setAttribute("width", 0);
    dropShadow.style.display = "none";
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
      names[k].textContent = x.parts[k];
      b.setAttribute("aria-disabled", used ? "true" : "false");
      b.classList.remove("is-next");
      if (!used && !suggest) suggest = b;
    });
    if (suggest && !current) suggest.classList.add("is-next");

    var lines = placed.concat(current ? [current] : []).map(function (k) {
      return [x.call, '("' + x.code[k] + '")', ";"];
    });
    if (!lines.length) lines = [[x.comment]];
    if (done) lines.push(x.publish === "" ? [] : [x.publish.replace(/\(\);$/, ""), "()", ";"]);
    write(lines);
    led.classList.toggle("is-busy", !!current);

    status.textContent = done ? x.done : current ? x.moving + " " + x.parts[current] : x.idle;
    root.classList.toggle("is-done", done);
  }

  /* Kod harf harf yazılır: yalnız yeni eklenen satırlar */
  var shown = 0; // yazılıp biten karakter sayısı
  var target = [];
  var typer = 0;
  function write(lines) {
    var before = target.map(function (l) { return l.join(""); }).join("\n");
    var after = lines.map(function (l) { return l.join(""); }).join("\n");
    if (after.indexOf(before) !== 0 || (target.length && target[0].length === 1)) shown = 0;
    target = lines;
    if (reduced.matches || (lines.length === 1 && lines[0].length === 1)) shown = after.length;
    render();
    if (!typer && shown < after.length) {
      typer = setInterval(function () {
        shown += 2;
        if (render()) {
          clearInterval(typer);
          typer = 0;
        }
      }, 28);
    }
  }
  function render() {
    var left = shown;
    code.textContent = "";
    target.forEach(function (parts) {
      if (left <= 0) return; // sırası gelmemiş satır
      var li = h("li", "", code);
      parts.forEach(function (part, i) {
        var cls = parts.length === 1 ? "lab__c" : i === 0 ? "lab__f" : i === 1 ? "lab__s" : "";
        h("span", cls, li).textContent = part.slice(0, Math.max(0, left));
        left -= part.length;
      });
      left -= 1;
    });
    return shown >= target.map(function (l) { return l.join(""); }).join("\n").length;
  }

  function translate() {
    var x = t();
    title.textContent = x.title;
    lead.textContent = x.lead;
    nameBox.placeholder = x.app;
    nameBox.setAttribute("aria-label", x.app);
    online.textContent = x.online;
    tab.textContent = x.file;
    texts.nav.textContent = x.nav;
    texts.line1.textContent = x.about[0];
    texts.line2.textContent = x.about[1];
    shown = 0;
    texts.cta.textContent = x.cta;
    again.textContent = x.reset;
    yours.textContent = x.yours;
    brand();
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
