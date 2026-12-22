/* =============================================================
   SAHNE: sayfanın arkasında sabit, kaydırdıkça dönen devre kartı
   -------------------------------------------------------------
   - Giriş bölümünde ESP32 yavaşça kendi kendine döner.
   - Hizmetler bölümünde Arduino, kaydırdıkça döner (kare dizisi ileri sarılır).
   - Sonraki bölümlerde sahne solar ve bulanıklaşır, yazı okunaklı kalır.
   - Mobilde: obje ortada, küçük ve soluk; kayma/parlama/kıvılcım yok.
   - "Hareketi azalt" açıksa: kart sabit durur, hiçbir şey kendiliğinden oynamaz.

   Kareler: assets/img/sahne/esp32-01..60.webp ve arduino-01..60.webp
   (yapılışı README'de). İlk kare yüklenemezse sahne kendini kaldırır,
   site sahnesiz olarak olduğu gibi çalışır.

   Kapatmak için: index.html'den css/sahne.css ve js/sahne.js satırlarını sil.
   ============================================================= */
(function () {
  "use strict";

  var secs = document.querySelectorAll("main > section");
  var lab = null; // js/lab.js bölümü (bu dosyadan önce eklenir)
  if (secs.length < 5) return; // faz hesabı: giriş, hizmetler, çalışmalar, hakkımda, iletişim

  var script = document.currentScript;
  var BASE = script && script.src ? script.src.replace(/js\/sahne\.js.*$/, "") : "";
  var IMG = BASE + "assets/img/sahne/";
  var N = 60; // her dizideki kare sayısı
  var V = "?v=3"; // görseller 30 gün önbellekte: kareler/video değişince artır
  var ROT_MS = 18000; // girişteki kartın bir tam turu
  var lite = window.matchMedia("(max-width: 760px)");
  var reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  var still = reducedMq.matches;

  /* ---- DOM ---- */
  function el(tag, cls, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (parent) parent.appendChild(e);
    return e;
  }

  var scene = el("div", "sahne");
  scene.setAttribute("aria-hidden", "true");
  if (still) scene.classList.add("is-still");
  var stage = el("div", "sahne__stage", scene);
  /* Telefonda giriş ekranının zemini: renk, ışık ve karttan çıkan yollar (CSS: .sahne__sky) */
  var sky = el("div", "sahne__sky", stage);
  el("i", "sahne__glow sahne__glow--1", sky);
  el("i", "sahne__glow sahne__glow--2", sky);
  (function () {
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
  })();
  var blobs = [];
  for (var i = 1; i <= 5; i++) blobs.push(el("i", "sahne__blob sahne__blob--" + i, stage));
  var rig = el("div", "sahne__rig", stage);
  var tilt = el("div", "sahne__tilt", rig);
  el("div", "sahne__plate", tilt); // koyu temada kartın arkasındaki ışıklı fon
  var lit = el("div", "sahne__lit", tilt);
  el("div", "sahne__halo", lit);
  el("div", "sahne__pool", lit);
  var flash = el("div", "sahne__flash", tilt);

  var SETS = {
    esp: { file: "esp32-", frames: [], cur: 0, target: 0, drawn: -1 },
    ard: { file: "arduino-", frames: [], cur: 0, target: 0, drawn: -1 },
  };
  Object.keys(SETS).forEach(function (k) {
    var s = SETS[k];
    s.box = el("div", "sahne__obj sahne__obj--" + k, tilt);
    s.canvas = el("canvas", null, s.box);
    s.canvas.width = 600;
    s.canvas.height = 600;
    s.ctx = s.canvas.getContext("2d");
  });
  for (var sp = 0; sp < 8; sp++) {
    var spark = el("i", "sahne__spark", tilt);
    spark.style.setProperty("--dx", (90 + Math.random() * 190).toFixed(0) + "px");
    spark.style.setProperty("--dy", (-60 + Math.random() * 150).toFixed(0) + "px");
    spark.style.setProperty("--dl", (sp * 0.09).toFixed(2) + "s");
  }
  document.body.insertBefore(scene, document.body.firstChild);

  /* ---- Girişte akıcı dönüş: beyaz zeminli MP4 (kare dizisi saniyede 3 kare kalıyordu) ---- */
  var hv = null; // <video>
  var hvReady = false;
  var hvActive = false;

  function canVideo() {
    if (still) return false;
    var v = document.createElement("video");
    return !!(v.canPlayType && v.canPlayType('video/mp4; codecs="avc1.64001E"'));
  }

  function initVideo() {
    if (hv || !canVideo()) return;
    hv = document.createElement("video");
    hv.className = "sahne__vid";
    hv.muted = true;
    hv.loop = true;
    hv.playsInline = true;
    hv.preload = "auto";
    hv.setAttribute("muted", "");
    hv.setAttribute("playsinline", "");
    hv.setAttribute("aria-hidden", "true");
    hv.tabIndex = -1;
    hv.addEventListener("canplay", function () {
      hvReady = true;
      schedule();
    });
    hv.addEventListener("error", dropVideo);
    hv.src = IMG + "esp32-hero.mp4" + V;
    SETS.esp.box.appendChild(hv);
  }

  function dropVideo() {
    if (hvActive) stopVideo();
    hvReady = false;
    if (hv && hv.parentNode) hv.parentNode.removeChild(hv);
    hv = null;
  }

  function stopVideo() {
    // Çıkışta kartın o anki pozu kare dizisine devredilir (poz atlamasın)
    if (hv && hv.duration) {
      SETS.esp.cur = ((hv.currentTime / hv.duration) * N) % N;
      SETS.esp.drawn = -1;
    }
    if (hv) hv.pause();
    scene.classList.remove("has-vid");
    hvActive = false;
    draw("esp");
  }

  function syncVideo() {
    if (!hv || !hvReady) return;
    var want = phase === "hero" && key === "esp" && !still && !document.hidden;
    if (want && !hvActive) {
      if (hv.duration) hv.currentTime = ((SETS.esp.cur % N) / N) * hv.duration;
      var pr = hv.play();
      if (pr && pr.catch) pr.catch(dropVideo); // otomatik oynatma engellenirse kare dizisine dön
      scene.classList.add("has-vid");
      hvActive = true;
    } else if (!want && hvActive) {
      stopVideo();
    }
  }

  var dead = false;
  function kill() {
    dead = true;
    document.documentElement.classList.remove("has-sahne");
    if (scene.parentNode) scene.parentNode.removeChild(scene);
  }

  /* ---- Kare yükleme: kabadan inceye, açılışı yavaşlatmadan ---- */
  function pad(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function order() {
    var out = [];
    var seen = {};
    var strides = lite.matches ? [30, 10, 6] : [30, 12, 6, 3, 1];
    strides.forEach(function (st) {
      for (var i = 0; i < N; i += st) {
        if (!seen[i]) {
          seen[i] = 1;
          out.push(i);
        }
      }
    });
    return out;
  }

  function nearest(set, i) {
    var f = set.frames;
    for (var d = 0; d < N; d++) {
      if (f[i - d]) return f[i - d];
      if (f[i + d]) return f[i + d];
    }
    return null;
  }

  // Arduino kareleri, ESP32'nin ilk karesi gelmeden istenmez (kare yoksa boşuna 404 üretmesin)
  var espReady = false;
  var ardWanted = false;
  function wantArd() {
    ardWanted = true;
    if (espReady) startLoading("ard");
  }

  var started = {};
  function startLoading(k) {
    if (started[k] || dead) return;
    started[k] = true;
    var set = SETS[k];
    var queue = order();
    var active = 0;
    // ESP32: önce yalnız ilk kare istenir; gelirse kalanı akar, gelmezse tek istekle bırakılır
    var limit = k === "esp" ? 1 : 3;
    (function next() {
      while (active < limit && queue.length && !dead) {
        (function (i) {
          active++;
          var im = new Image();
          im.decoding = "async";
          im.onload = function () {
            active--;
            limit = 3;
            set.frames[i] = im;
            if (k === "esp" && i === 0) {
              // ilk kare gelince sahne belirir ve hizmetler sahneye göre dizilir
              scene.classList.add("is-ready");
              document.documentElement.classList.add("has-sahne");
              espReady = true;
              if (ardWanted) startLoading("ard");
              initVideo();
            }
            set.drawn = -1;
            draw(k);
            next();
          };
          im.onerror = function () {
            active--;
            if (k === "esp" && i === 0) kill(); // ilk kare yoksa sahne hiç olmasın
            else next();
          };
          im.src = IMG + set.file + pad(i + 1) + ".webp" + V;
        })(queue.shift());
      }
    })();
  }

  // Kareler arası yumuşak geçiş: komşu iki kareyi karıştırarak çizer
  function draw(k) {
    var set = SETS[k];
    if (dead) return;
    var pos = Math.max(0, Math.min(N - 1, set.cur));
    var key2 = Math.round(pos * 50);
    if (set.drawn === key2) return;
    var i0 = Math.floor(pos);
    var f = pos - i0;
    var a = nearest(set, i0);
    if (!a) return;
    set.drawn = key2;
    var ctx = set.ctx;
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, 600, 600);
    ctx.drawImage(a, 0, 0, 600, 600);
    if (f > 0.04 && i0 + 1 < N) {
      var b = nearest(set, i0 + 1);
      if (b && b !== a) {
        ctx.globalAlpha = f;
        ctx.drawImage(b, 0, 0, 600, 600);
        ctx.globalAlpha = 1;
      }
    }
  }

  function arm() {
    setTimeout(function () {
      startLoading("esp");
    }, 300);
    // Arduino kareleri, hizmetler bölümüne yaklaşınca
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (es) {
          if (
            es.some(function (e) {
              return e.isIntersecting;
            })
          ) {
            io.disconnect();
            wantArd();
          }
        },
        { rootMargin: "0px 0px 60% 0px" }
      );
      io.observe(secs[1]);
    } else {
      setTimeout(wantArd, 2500);
    }
  }
  if (document.readyState === "complete") arm();
  else window.addEventListener("load", arm);

  /* ---- Hizmet satırları: sırası gelen vurgulanır ---- */
  var rows = [];
  function collect() {
    rows = [].slice.call(document.querySelectorAll("#services .service"));
    schedule();
  }
  var svcBox = document.getElementById("services-grid");
  if (svcBox && "MutationObserver" in window) {
    new MutationObserver(collect).observe(svcBox, { childList: true });
  }
  var activeRow = null;
  function objOf(row) {
    return row.getAttribute("data-obj") === "ard" ? "ard" : "esp";
  }

  /* ---- Durum ---- */
  var phase = "";
  var key = "";
  var flashT1, flashT2, sparkT, turnT;
  var COLORS = { esp: "rgba(201,164,106,.6)", ard: "rgba(201,164,106,.6)" };

  function applyKey(k) {
    Object.keys(SETS).forEach(function (o) {
      SETS[o].box.classList.toggle("is-on", o === k);
    });
  }

  function setKey(k) {
    if (k === key) return;
    var old = key;
    key = k;
    clearTimeout(flashT1);
    clearTimeout(flashT2);
    if (!old || lite.matches || still) {
      applyKey(k);
      return;
    }
    flash.style.setProperty("--fc", COLORS[old]);
    scene.classList.remove("is-flash");
    void scene.offsetWidth;
    scene.classList.add("is-flash");
    flashT1 = setTimeout(function () {
      applyKey(k);
    }, 260);
    flashT2 = setTimeout(function () {
      scene.classList.remove("is-flash");
    }, 800);
  }

  function setPhase(p) {
    if (p === phase) return;
    var old = phase;
    phase = p;
    scene.setAttribute("data-p", p);
    if (!lite.matches && !still && ((old === "hero" && p === "svc") || (old === "svc" && p === "hero"))) {
      scene.classList.remove("is-turn");
      void scene.offsetWidth;
      scene.classList.add("is-turn");
      clearTimeout(turnT);
      turnT = setTimeout(function () {
        scene.classList.remove("is-turn");
      }, 1600);
      if (old === "hero") {
        scene.classList.remove("is-spark");
        void scene.offsetWidth;
        scene.classList.add("is-spark");
        clearTimeout(sparkT);
        sparkT = setTimeout(function () {
          scene.classList.remove("is-spark");
        }, 2600);
      }
    }
  }

  /* ---- Kaydırma güncellemesi (rAF ile tek seferde) ---- */
  var raf = 0;
  var loopRaf = 0;
  function schedule() {
    if (!raf) raf = requestAnimationFrame(update);
  }
  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function update() {
    raf = 0;
    if (dead) return;
    var vh = window.innerHeight;
    var fy = vh * 0.5;
    var r1 = secs[1].getBoundingClientRect();
    var r2 = secs[2].getBoundingClientRect();
    var r3 = secs[3].getBoundingClientRect();
    var r4 = secs[4].getBoundingClientRect();

    var p =
      r4.top < fy
        ? "rest"
        : r3.top < vh * 0.6
        ? "about"
        : r2.top < vh * 0.6
        ? "work"
        : r1.top < vh * (lite.matches ? 0.45 : 0.75)
        ? "svc"
        : (lab = lab || document.getElementById("lab")) && lab.getBoundingClientRect().top < vh * 0.6
        ? "lab"
        : "hero";
    setPhase(p);

    // Girişte kart sayfayla birlikte kayar: altından çıkan devre yolu (js/iz.js) kartın üstüne binmesin
    var up = p === "hero" ? "0 " + -window.pageYOffset + "px" : "";
    rig.style.translate = up;
    sky.style.translate = up;
    if (p === "hero") sky.style.height = secs[0].getBoundingClientRect().bottom + window.pageYOffset + "px";

    // Hizmetlere geçerken giriş metni hâlâ görünüyorsa obje soluk kalır (yazının arkasında parlamasın)
    scene.classList.toggle("is-soft", p === "svc" && !lite.matches && r1.top > vh * 0.3);

    // Sırası gelen hizmet satırı vurgulanır; satırın nesnesi (data-obj) arka plandaki kart olur
    var act = null;
    var ai = -1;
    if (p === "svc") {
      for (var i = 0; i < rows.length; i++) {
        if (rows[i].getBoundingClientRect().top <= fy) {
          act = rows[i];
          ai = i;
        }
      }
    }
    if (act !== activeRow) {
      if (activeRow) activeRow.classList.remove("is-active");
      if (act) act.classList.add("is-active");
      activeRow = act;
    }

    var k = key || "esp";
    if (p === "hero") k = "esp";
    else if (p === "svc") k = act ? objOf(act) : "esp";
    else k = objOf(rows[rows.length - 1] || scene); // hizmetler bitti: son satırın kartı (hızlı atlamada da aynı sonuç)
    setKey(k);
    syncVideo();

    if (!still) {
      if (p === "svc" && act) {
        // Aynı nesneyi gösteren ardışık satırlar boyunca kart bir tam tur döner
        var a = ai;
        var b = ai;
        while (a > 0 && objOf(rows[a - 1]) === k) a--;
        while (b < rows.length - 1 && objOf(rows[b + 1]) === k) b++;
        var top = rows[a].getBoundingClientRect().top;
        var bot = rows[b].getBoundingClientRect().bottom;
        SETS[k].target = clamp01((fy - top) / Math.max(1, bot - top)) * (N - 1);
      } else if (p === "work" || p === "about" || p === "rest") {
        SETS[k].target = N - 1; // hizmetler bitti, kart turunu tamamlamış kalır
      } else if (p === "svc") {
        SETS.esp.target = 0;
      }
    }

    // Işık lekeleri farklı hızlarda kayar (yalnız masaüstü, hareket serbestse)
    if (!lite.matches && !still) {
      var sy = window.pageYOffset;
      for (var j = 0; j < blobs.length; j++) {
        var sp2 = 0.35 + j * 0.17;
        blobs[j].style.transform =
          "translate3d(" +
          (Math.sin((sy / 1100) * sp2 + j * 1.7) * 70).toFixed(1) +
          "px," +
          (Math.sin((sy / 800) * sp2 + j) * 110 - ((sy * (0.02 + j * 0.012)) % 400)).toFixed(1) +
          "px,0)";
      }
    }
    ensureLoop();
  }

  /* ---- Kare animasyonu: giriş kendi döner, Arduino kaydırmayı yumuşakça izler ---- */
  function heroSpinning() {
    return key === "esp" && phase === "hero" && !still && !lite.matches && !document.hidden && !hvActive;
  }

  function tick(t) {
    loopRaf = 0;
    if (dead) return;
    var busy = false;

    if (still) {
      // Hareketi azalt: her kart sabit bir açıda durur
      SETS.esp.cur = 12;
      SETS.ard.cur = 16;
    } else {
      if (hvActive && hv && hv.duration) SETS.esp.cur = ((hv.currentTime / hv.duration) * N) % N; // poz senkron
      if (heroSpinning()) {
        SETS.esp.cur = ((t / ROT_MS) * N) % N;
        busy = true;
      }
      Object.keys(SETS).forEach(function (k) {
        var s = SETS[k];
        if (k === "esp" && (heroSpinning() || hvActive)) return;
        var d = s.target - s.cur;
        if (Math.abs(d) > 0.02) {
          s.cur += d * 0.14;
          busy = true;
        } else {
          s.cur = s.target;
        }
      });
    }
    draw("esp");
    draw("ard");

    if (busy) loopRaf = requestAnimationFrame(tick);
  }

  function ensureLoop() {
    if (!loopRaf) loopRaf = requestAnimationFrame(tick);
  }

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  document.addEventListener("visibilitychange", function () {
    schedule();
    ensureLoop();
  });
  if (lite.addEventListener) lite.addEventListener("change", schedule);
  if (reducedMq.addEventListener) {
    reducedMq.addEventListener("change", function () {
      still = reducedMq.matches;
      scene.classList.toggle("is-still", still);
      if (still && hvActive) stopVideo();
      schedule();
    });
  }

  collect();
  update();
})();
