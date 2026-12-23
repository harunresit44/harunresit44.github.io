/* =============================================================
   SAHNE: girişte ve Hizmetler'de dönen nesneler
   -------------------------------------------------------------
   - Giriş: ESP32, laptop, telefon ve Arduino sırayla döner.
   - Hizmetler (bilgisayar): solda, sırası gelen hizmetin nesnesi döner.
   - Hizmetler (telefon): her hizmetin üstünde kendi nesnesi döner.
   - Hakkımda (geniş ekran): yazının sağındaki boşlukta aynı sıra, Arduino'dan başlayarak.
   - "Hareketi azalt" açıksa: yalnız durağan görseller, hiçbir şey oynamaz.

   Her nesne, tek turu ek yersiz dönen bir video ve onun ilk karesidir:
   assets/img/sahne/<ad>.mp4 ve <ad>.webp (yapılışı README'de).
   Kaydırma hiçbir şeyi oynatmaz: yerleşim CSS'tedir (position: sticky),
   bu yüzden nesne sayfayla birlikte takılmadan kayar.

   Kapatmak için: index.html'den css/sahne.css ve js/sahne.js satırlarını sil.
   ============================================================= */
(function () {
  "use strict";

  var hero = document.querySelector(".hero");
  var svc = document.getElementById("services");
  var grid = document.getElementById("services-grid");
  if (!hero) return;
  var home = !!(svc && grid); // hizmet sayfalarında yalnız giriş nesnesi var

  var script = document.currentScript;
  var BASE = script && script.src ? script.src.replace(/js\/sahne\.js.*$/, "") : "";
  var IMG = BASE + "assets/img/sahne/";
  var V = "?v=5"; // görseller 30 gün önbellekte: video/görsel değişince artır
  var FILES = { esp: "esp32", web: "laptop", mob: "telefon", ard: "arduino" };
  // Hizmet sayfası kendi nesnesini söyler: <section class="hero" data-sahne="ard,esp">
  var HERO = (hero.getAttribute("data-sahne") || "esp,web,mob,ard").split(",");
  var ABOUT = home ? ["ard", "mob", "esp", "web"] : HERO.slice().reverse();
  var SWAP_MS = 1100; // css/sahne.css'teki değişim süresinden biraz uzun

  var lite = window.matchMedia("(max-width: 760px)");
  var reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  var saver = !!(navigator.connection && navigator.connection.saveData);
  var still = reducedMq.matches || saver;

  function el(tag, cls, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (parent) parent.appendChild(e);
    return e;
  }

  /* =============================================================
     Döner: bir kasada (rig) duran nesneler. Aynı anda biri görünür.
     Değişim yalnız yeni videonun ilk karesi ekrana gelince başlar,
     bu yüzden arada boş ya da donuk kare görünmez.
     ============================================================= */
  function Doner(rig, keys) {
    this.rig = rig;
    this.keys = keys;
    this.parts = {};
    this.cur = "";
    this.want = "";
    this.near = false;
    this.visible = false;
    this.timer = 0;
    el("div", "sahne__plate", rig); // koyu temada nesnenin arkasındaki ışıklı fon
    this.box = el("div", "sahne__tilt", rig);
    this.watch();
  }

  Doner.prototype.watch = function () {
    var self = this;
    if (!("IntersectionObserver" in window)) {
      self.near = self.visible = true;
      self.show(self.keys[0]);
      return;
    }
    self.ioNear = new IntersectionObserver(
      function (es) {
        if (!es[es.length - 1].isIntersecting) return;
        self.ioNear.disconnect();
        self.near = true;
        self.show(self.want || self.keys[0]);
      },
      { rootMargin: "60% 0px 60% 0px" }
    );
    self.ioNear.observe(self.rig);
    self.ioVis = new IntersectionObserver(function (es) {
      self.setVisible(es[es.length - 1].isIntersecting);
    });
    self.ioVis.observe(self.rig);
  };

  Doner.prototype.destroy = function () {
    clearTimeout(this.timer);
    if (this.ioNear) this.ioNear.disconnect();
    if (this.ioVis) this.ioVis.disconnect();
    var parts = this.parts;
    Object.keys(parts).forEach(function (k) {
      clearTimeout(parts[k].rest);
      if (parts[k].video) parts[k].video.pause();
    });
    this.dead = true;
  };

  /* Nesnenin görseli + videosu; ilk istendiğinde oluşturulur */
  Doner.prototype.part = function (k) {
    var p = this.parts[k];
    if (p) return p;
    p = this.parts[k] = { posterOk: false, live: false, video: null, rest: 0, waiters: [] };
    p.box = el("div", "sahne__obj", this.box);
    p.box.setAttribute("data-k", k);
    var im = el("img", null, p.box);
    im.alt = "";
    im.decoding = "async";
    im.onload = function () {
      p.posterOk = true;
      flush(p);
    };
    im.onerror = function () {
      if (k === HERO[0]) kill(); // görseller yoksa sahne hiç olmasın
    };
    im.src = IMG + FILES[k] + ".webp" + V;
    return p;
  };

  function flush(p) {
    p.waiters.slice().forEach(function (w) {
      if (w()) p.waiters.splice(p.waiters.indexOf(w), 1);
    });
  }

  function noVideo(p) {
    p.failed = true;
    p.live = false;
    p.box.classList.remove("is-live");
    if (p.video && p.video.parentNode) p.video.parentNode.removeChild(p.video);
    p.video = null;
    flush(p);
  }

  Doner.prototype.load = function (k) {
    var p = this.part(k);
    if (p.video || p.failed || still) return p;
    var v = document.createElement("video");
    if (!v.canPlayType || !v.canPlayType('video/mp4; codecs="avc1.640020"')) {
      p.failed = true;
      return p;
    }
    p.video = v;
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.preload = "auto";
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
    v.setAttribute("aria-hidden", "true");
    v.disablePictureInPicture = true;
    v.tabIndex = -1;
    v.addEventListener("error", function () {
      noVideo(p);
    });
    v.src = IMG + FILES[k] + ".mp4" + V;
    p.box.appendChild(v);
    return p;
  };

  /* Videoyu oynatır; ilk karesi gerçekten çizilince görselin yerini alır (aynı kare, fark görünmez) */
  function play(p) {
    var v = p.video;
    if (!v) return;
    var pr = v.play();
    if (pr && pr.catch) {
      pr.catch(function (e) {
        // Otomatik oynatma engelliyse (ör. iPhone düşük güç modu) görsel kalır
        if (e && e.name === "NotAllowedError") noVideo(p);
      });
    }
    if (p.live || p.arming) return;
    p.arming = true;
    var done = function () {
      p.arming = false;
      if (p.video !== v) return;
      p.live = true;
      p.box.classList.add("is-live");
      flush(p);
    };
    if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(done);
    else v.addEventListener("timeupdate", done, { once: true });
  }

  Doner.prototype.show = function (k) {
    var self = this;
    self.want = k;
    if (!self.near || self.dead) return;
    clearTimeout(self.timer);
    if (self.cur === k) {
      self.plan();
      return;
    }
    var p = self.load(k);
    clearTimeout(p.rest);
    if (self.visible) play(p);
    var late = false;
    var ready = function () {
      if (self.want !== k || self.cur === k || self.dead) return true; // bu arada başka nesne istendi
      // İlk nesne görseliyle hemen belirir; sonrakiler videosu akmaya başlayınca
      var ok = p.live || (p.posterOk && (!self.cur || !p.video || !self.visible || late));
      if (ok) self.commit(k);
      return ok;
    };
    if (!ready()) {
      p.waiters.push(ready);
      setTimeout(function () {
        late = true;
        flush(p);
      }, 2500);
    }
  };

  Doner.prototype.commit = function (k) {
    var self = this;
    var old = self.cur && self.parts[self.cur];
    var p = self.parts[k];
    self.cur = k;
    p.box.classList.remove("is-past");
    void p.box.offsetWidth; // giriş pozu işlensin, geçiş oradan başlasın
    p.box.classList.add("is-on");
    if (old) {
      old.box.classList.remove("is-on");
      old.box.classList.add("is-past");
      clearTimeout(old.rest);
      old.rest = setTimeout(function () {
        old.box.classList.remove("is-past");
        if (old.video) {
          old.video.pause();
          old.video.currentTime = 0; // bir dahaki sefere önden başlasın
        }
      }, SWAP_MS);
    }
    self.plan();
  };

  /* Sıradaki nesne: şimdiki turunu tamamlarken */
  Doner.prototype.plan = function () {
    var self = this;
    clearTimeout(self.timer);
    if (still || !self.visible || self.keys.length < 2 || document.hidden) return;
    var next = self.keys[(self.keys.indexOf(self.cur) + 1) % self.keys.length];
    var v = self.parts[self.cur] && self.parts[self.cur].video;
    var left = v && v.duration ? v.duration - v.currentTime - 0.45 : 7;
    if (left < 2.5) left += v && v.duration ? v.duration : 7;
    self.timer = setTimeout(function () {
      self.show(next);
    }, left * 1000);
    setTimeout(function () {
      if (!self.dead && self.visible) self.load(next); // sıradaki önceden insin
    }, 1200);
  };

  Doner.prototype.setKeys = function (keys) {
    if (keys.join() === this.keys.join()) return;
    this.keys = keys;
    this.show(keys[0]);
  };

  Doner.prototype.setVisible = function (on) {
    this.visible = on;
    var parts = this.parts;
    if (!on) {
      clearTimeout(this.timer);
      Object.keys(parts).forEach(function (k) {
        if (parts[k].video) parts[k].video.pause();
      });
      return;
    }
    if (!this.near) return;
    if (this.cur) {
      this.load(this.cur);
      play(this.parts[this.cur]);
    }
    if (this.want && this.want !== this.cur) this.show(this.want);
    else this.plan();
  };

  /* =============================================================
     Yerleşim: sayfanın arkasında, bölümlerle birlikte kayan iki şerit
     ============================================================= */
  var scene = el("div", "sahne");
  scene.setAttribute("aria-hidden", "true");
  scene.classList.toggle("is-still", still);

  var heroRay = el("div", "sahne__ray sahne__ray--hero", scene);
  buildSky(heroRay);
  var heroRig = el("div", "sahne__rig", heroRay);
  var svcRay = home && el("div", "sahne__ray sahne__ray--svc", scene);
  var svcRig = home && el("div", "sahne__rig", el("div", "sahne__pin", svcRay));
  // Geniş ekranda ikinci nesne: ana sayfada Hakkımda'nın, hizmet sayfasında İletişim'in sağında
  var about = document.getElementById(home ? "about" : "contact");
  var aboutRay = about && el("div", "sahne__ray sahne__ray--about", scene);
  var aboutRig = about && el("div", "sahne__rig", aboutRay);
  document.body.insertBefore(scene, document.body.firstChild);
  document.documentElement.classList.add("has-sahne");

  /* Telefonda giriş ekranının zemini: renk, ışık ve karttan çıkan yollar (CSS: .sahne__sky) */
  function buildSky(parent) {
    var sky = el("div", "sahne__sky", parent);
    el("i", "sahne__glow sahne__glow--1", sky);
    el("i", "sahne__glow sahne__glow--2", sky);
    var NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 100 80");
    // Kartın arkasından (orta: 50,34) kenarlara giden, 45 derece kırımlı yollar
    [
      "M34 30H22L12 20H-4",
      "M32 40H20L14 46V50L10 54H-4",
      "M40 22V14L32 6V-4",
      "M66 28H78L86 20V8L92 2H104",
      "M68 40H80L90 50H104",
      "M68 46H74L82 54H104",
      "M32 24H24L16 16V6L10 0V-4",
    ].forEach(function (d, i) {
      ["sahne__tel", "sahne__akim"].forEach(function (cls) {
        var p = document.createElementNS(NS, "path");
        p.setAttribute("d", d);
        p.setAttribute("class", cls);
        p.setAttribute("pathLength", "100");
        p.style.animationDelay = (-i * 0.55).toFixed(2) + "s";
        svg.appendChild(p);
      });
    });
    sky.appendChild(svg);
  }

  function place() {
    var y = window.pageYOffset;
    [
      [heroRay, hero],
      [svcRay, svc],
      [aboutRay, about],
    ].forEach(function (pair) {
      if (!pair[1]) return;
      var r = pair[1].getBoundingClientRect();
      var top = pair[1] === hero ? 0 : Math.round(r.top + y); // giriş şeridi üst menünün altından başlar
      pair[0].style.top = top + "px";
      pair[0].style.height = Math.round(r.bottom + y) - top + "px";
    });
  }

  /* =============================================================
     Hizmet satırları
     ============================================================= */
  function objOf(row) {
    var k = row.getAttribute("data-obj");
    return FILES[k] ? k : "esp";
  }
  // Arduino satırında iki kart dönüşümlü gösterilir
  function keysOf(row) {
    var k = objOf(row);
    return k === "ard" && !still ? ["ard", "esp"] : [k];
  }

  var heroD = null;
  var svcD = null;
  var aboutD = null;
  var rowDs = [];
  var rowIo = null;
  var killed = false;

  function kill() {
    if (killed) return;
    killed = true;
    clear();
    if (heroD) heroD.destroy();
    if (aboutD) aboutD.destroy();
    document.documentElement.classList.remove("has-sahne");
    if (scene.parentNode) scene.parentNode.removeChild(scene);
  }

  function clear() {
    if (rowIo) rowIo.disconnect();
    rowIo = null;
    rowDs.forEach(function (d) {
      d.destroy();
      var h = d.rig.parentNode;
      if (h && h.parentNode) h.parentNode.removeChild(h);
    });
    rowDs = [];
  }

  function rowsReady() {
    if (killed || !home) return;
    clear();
    var rows = [].slice.call(grid.querySelectorAll(".service"));
    if (!rows.length) return;

    if (lite.matches) {
      // Telefon: her hizmetin üstünde kendi nesnesi
      if (svcD) {
        svcD.destroy();
        svcD = null;
        svcRig.textContent = "";
      }
      rows.forEach(function (row) {
        var host = document.createElement("div");
        host.className = "service__sahne";
        host.setAttribute("aria-hidden", "true");
        row.insertBefore(host, row.firstChild);
        rowDs.push(new Doner(el("div", "sahne__rig", host), keysOf(row)));
      });
    } else {
      if (!svcD) svcD = new Doner(svcRig, keysOf(rows[0]));
      if ("IntersectionObserver" in window) {
        // Ekranın orta çizgisine gelen satır sıradaki hizmettir
        rowIo = new IntersectionObserver(
          function (es) {
            es.forEach(function (e) {
              if (!e.isIntersecting) return;
              rows.forEach(function (r) {
                r.classList.toggle("is-active", r === e.target);
              });
              svcD.setKeys(keysOf(e.target));
            });
          },
          { rootMargin: "-50% 0px -50% 0px" }
        );
        rows.forEach(function (r) {
          rowIo.observe(r);
        });
      }
    }
    place();
  }

  function build() {
    heroD = new Doner(heroRig, still ? [HERO[0]] : HERO);
    if (aboutRig) aboutD = new Doner(aboutRig, still ? [ABOUT[0]] : ABOUT); // dar ekranda gizli: hiçbir şey inmez
    rowsReady();
  }

  function start() {
    build();
    if (home && "MutationObserver" in window) {
      new MutationObserver(rowsReady).observe(grid, { childList: true }); // dil değişince satırlar yeniden çizilir
    }
  }

  place();
  start();
  window.addEventListener("load", place);
  window.addEventListener("resize", place);
  if ("ResizeObserver" in window) {
    var ro = new ResizeObserver(place);
    ro.observe(document.getElementById("main") || document.body);
    ro.observe(hero);
  }

  document.addEventListener("visibilitychange", function () {
    [heroD, svcD, aboutD].concat(rowDs).forEach(function (d) {
      if (d && !d.dead && d.visible) d.setVisible(true);
    });
  });

  if (lite.addEventListener) lite.addEventListener("change", rowsReady);
  if (reducedMq.addEventListener) {
    reducedMq.addEventListener("change", function () {
      still = reducedMq.matches || saver;
      scene.classList.toggle("is-still", still);
      if (heroD) heroD.destroy();
      if (svcD) svcD.destroy();
      if (aboutD) aboutD.destroy();
      svcD = aboutD = null;
      heroRig.textContent = "";
      if (svcRig) svcRig.textContent = "";
      if (aboutRig) aboutRig.textContent = "";
      build();
    });
  }
})();
