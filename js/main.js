/* =============================================================
   SİTENİN MANTIĞI
   -------------------------------------------------------------
   - data.js'teki içeriği sayfaya basar
   - TR / EN dil değiştirme
   - Açık / koyu tema
   - Mobil menü

   İçerik değiştirmek için bu dosyaya değil data.js'e bak.
   ============================================================= */

(function () {
  "use strict";

  var root = document.documentElement;
  var KEY_LANG = "dil";
  var KEY_THEME = "tema";

  // Sayfa açılırken head'deki küçük script dili zaten <html lang>'e yazdı
  var lang = root.getAttribute("lang") === "en" ? "en" : "tr";

  /* --- Küçük yardımcılar ---------------------------------- */
  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }

  function $$(sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  }

  function save(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      /* tarayıcıda depolama kapalıysa sessizce geç */
    }
  }

  var ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return ESCAPES[ch];
    });
  }

  // Bağlantı adreslerini sadece güvenli şemalarla sınırlar.
  // data.js'e yanlışlıkla "javascript:..." gibi bir adres yazılırsa
  // tıklanınca kod çalışmasın diye.
  function safeUrl(value) {
    var url = String(value == null ? "" : value).trim();
    return /^(https?:|mailto:|#|\/|\.\/)/i.test(url) ? url : "";
  }

  // { tr: "...", en: "..." } nesnesinden geçerli dildekini seçer.
  // Düz metin verilmişse olduğu gibi döner (ör. "C#" gibi çevrilmeyen şeyler).
  function t(value) {
    if (value && typeof value === "object") {
      return value[lang] != null ? value[lang] : value.tr || "";
    }
    return value == null ? "" : value;
  }

  // Hizmet sayfalarının (hizmetler/...) kendi başlığı ve mesaj metinleri var:
  // <body data-page="web"> ise i18n-hizmet.js > I18N.pages.web
  var pageName = document.body ? document.body.getAttribute("data-page") : null;
  var pageText = (pageName && I18N.pages && I18N.pages[pageName]) || null;

  // JS'in ürettiği metinler (i18n.js > runtime)
  function rt(key) {
    if (pageText && pageText[lang] && pageText[lang][key] != null) return pageText[lang][key];
    var table = I18N.runtime[lang] || I18N.runtime.tr;
    return table[key] != null ? table[key] : I18N.runtime.tr[key] || "";
  }

  function setText(sel, value) {
    var el = $(sel);
    if (el) el.textContent = value;
  }

  // Etiket listesi, virgülle ayrılmış düz metin olarak basılır
  function tagLine(items) {
    if (!items || !items.length) return "";
    return (
      '<p class="tags">' +
      esc(
        items
          .map(function (item) {
            return t(item);
          })
          .join(", ")
      ) +
      "</p>"
    );
  }

  /* --- 1. Sabit metinlerin çevirisi -------------------------
     Türkçeleri HTML'in içinde yazılı. İlk çalıştırmada onları
     saklıyoruz, sonra dile göre ileri geri değiştiriyoruz. */
  function applyStaticTranslations() {
    $$("[data-i18n]").forEach(function (el) {
      if (el.dataset.trText === undefined) el.dataset.trText = el.textContent.trim();
      var key = el.dataset.i18n;
      el.textContent = lang === "en" && I18N.en[key] ? I18N.en[key] : el.dataset.trText;
    });

    $$("[data-i18n-title]").forEach(function (el) {
      if (el.dataset.trTitle === undefined) el.dataset.trTitle = el.getAttribute("title") || "";
      var key = el.dataset.i18nTitle;
      el.setAttribute(
        "title",
        lang === "en" && I18N.en[key] ? I18N.en[key] : el.dataset.trTitle
      );
    });

    document.title = rt("docTitle");
    var desc = $('meta[name="description"]');
    if (desc) desc.setAttribute("content", rt("docDescription"));
  }

  /* --- 2. Bölümleri data.js'ten bas ------------------------ */
  function renderContact() {
    var c = DATA.contact;

    var mailHref = "mailto:" + c.email + "?subject=" + encodeURIComponent(rt("mailSubject"));
    ["#hero-mail", "#contact-mail"].forEach(function (sel) {
      var el = $(sel);
      if (el) el.setAttribute("href", safeUrl(mailHref));
    });
    setText("#contact-mail", c.email);

    // WhatsApp bağlantısı burada, çalışma anında birleştiriliyor.
    // Numara HTML kaynağında bütün halde hiç bulunmuyor.
    var waLinks = $$(".wa-link");
    if (c.whatsapp && c.whatsapp.parts) {
      var number = c.whatsapp.countryCode + c.whatsapp.parts.join("");
      var waHref =
        "https://wa.me/" + number + "?text=" + encodeURIComponent(rt("whatsappText"));
      waLinks.forEach(function (link) {
        link.setAttribute("href", safeUrl(waHref));
        link.hidden = false;
      });
    } else {
      // data.js'te whatsapp: null ise bağlantı hiç görünmesin
      waLinks.forEach(function (link) {
        link.hidden = true;
        link.removeAttribute("href");
      });
    }

    [
      ["#contact-github", c.github],
      ["#contact-linkedin", c.linkedin],
    ].forEach(function (row) {
      var link = $(row[0]);
      if (link) link.setAttribute("href", safeUrl(row[1]));
    });
  }

  function renderAbout() {
    var box = $("#about-text");
    if (!box) return;

    box.innerHTML = t(DATA.about)
      .map(function (para) {
        return "<p>" + esc(para) + "</p>";
      })
      .join("");
  }

  /* Temsili fotoğraf (assets/img/foto). Süs olduğu için alt metni boş */
  function photo(cls, name, w, h) {
    if (!name) return "";
    return (
      '<img class="' + cls + '" src="assets/img/foto/' + esc(name) + '.webp" alt="" width="' + w +
      '" height="' + h + '" loading="lazy" decoding="async">'
    );
  }

  function renderServices() {
    var grid = $("#services-grid");
    if (!grid) return;

    grid.innerHTML = DATA.services
      .map(function (service) {
        return (
          '<article class="service" data-obj="' +
          esc(service.obj || "esp") +
          '">' +
          '<h3 class="service__title">' +
          esc(t(service.title)) +
          "</h3>" +
          '<p class="service__desc">' +
          esc(t(service.description)) +
          "</p>" +
          tagLine(service.tags) +
          (service.page
            ? '<div class="service__resim"><img src="assets/img/kapi/' + esc(service.obj) + '.webp?v=1" alt="" width="960" height="600" loading="lazy" decoding="async"></div>' +
              '<p class="service__more"><a class="btn" href="' + esc(safeUrl(service.page)) + '">' + esc(t(service.more)) + "</a></p>"
            : "") +
          "</article>"
        );
      })
      .join("");
  }

  /* --- Vitrinli referans: tarayıcı + telefon, düğmeyle sahne değişir --- */
  var scene = 0; // dil değişince seçili sahne korunur
  var tourTimer = 0;

  function showcase(project) {
    var name = t(project.name);
    function shots(kind, w, h) {
      return project.scenes
        .map(function (s, i) {
          return (
            '<img class="vaka__shot' + (i === scene ? " is-on" : "") + '" src="/assets/img/vaka/' +
            esc(project.folder + "-" + s.id + "-" + kind) + ".webp?v=" + esc(project.shots || 1) + '" alt="" width="' + w + '" height="' + h +
            '" loading="lazy" decoding="async">'
          );
        })
        .join("");
    }
    return (
      '<article class="work vaka">' +
      '<h3 class="work__name">' + esc(name) + "</h3>" +
      '<p class="vaka__desc">' + esc(t(project.description)) + "</p>" +
      '<p class="vaka__hint" id="vaka-hint">' + esc(rt("showcaseHint")) + "</p>" +
      '<div class="vaka__tabs" role="group" aria-labelledby="vaka-hint">' +
      project.scenes
        .map(function (s, i) {
          return (
            '<button type="button" class="vaka__tab" data-scene="' + i + '" aria-pressed="' + (i === scene) + '">' +
            esc(t(s.label)) + "</button>"
          );
        })
        .join("") +
      "</div>" +
      '<div class="vaka__stage" aria-hidden="true">' +
      '<div class="vaka__browser"><div class="vaka__bar"><i></i><i></i><i></i><span>' + esc(project.domain) + "</span></div>" +
      '<div class="vaka__screen">' + shots("d", 1200, 750) + "</div></div>" +
      '<div class="vaka__phone"><div class="vaka__screen">' + shots("m", 390, 844) + "</div></div>" +
      "</div>" +
      '<div class="vaka__foot">' +
      tagLine(project.tags) +
      '<a class="btn" href="' + esc(safeUrl(project.demo)) + '" target="_blank" rel="noopener">' + esc(rt("visitSite")) + "</a></div>" +
      "</article>"
    );
  }

  function showScene(i) {
    var card = $(".vaka");
    var project = DATA.projects.filter(function (p) { return p.scenes; })[0];
    if (!card || !project) return;
    scene = i;
    $$(".vaka__tab", card).forEach(function (b, n) {
      b.setAttribute("aria-pressed", n === i ? "true" : "false");
    });
    $$(".vaka__screen", card).forEach(function (screen) {
      $$(".vaka__shot", screen).forEach(function (img, n) {
        img.classList.toggle("is-on", n === i);
      });
    });
  }

  function initShowcase() {
    var stage = $(".vaka__stage");
    var list = stage && stage.closest("#work-list, #vitrin");
    if (!list) return;

    list.addEventListener("click", function (e) {
      var tab = e.target.closest(".vaka__tab");
      if (!tab) return;
      stopTour();
      showScene(Number(tab.dataset.scene));
    });

    // İlk görüldüğünde sahneleri bir kez gezer, sonra durur
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var io = new IntersectionObserver(
      function (es) {
        if (!es[0].isIntersecting) return;
        io.disconnect();
        if (touchedTour) return;
        tourTimer = setInterval(function () {
          var count = $$(".vaka__tab").length;
          showScene((scene + 1) % count);
          if (scene === 0) stopTour();
        }, 2600);
      },
      { threshold: 0.5 }
    );
    io.observe(stage);
  }

  var touchedTour = false;
  function stopTour() {
    touchedTour = true;
    clearInterval(tourTimer);
  }

  function renderWork() {
    // Web sitesi sayfasında yalnız vitrinli iş, ana sayfadakiyle aynı görünür
    var box = $("#vitrin");
    if (box) box.innerHTML = DATA.projects.filter(function (p) { return p.scenes; }).map(showcase).join("");

    var list = $("#work-list");
    if (!list) return;

    list.innerHTML = DATA.projects
      .map(function (project) {
        if (project.scenes) return showcase(project);
        var name = t(project.name);
        var repoUrl = safeUrl(project.repo);
        var demoUrl = safeUrl(project.demo);

        function textLink(url, label) {
          return (
            '<a class="link" href="' +
            esc(url) +
            '" target="_blank" rel="noopener noreferrer" aria-label="' +
            esc(label + ": " + name) +
            '">' +
            esc(label) +
            "</a>"
          );
        }

        var links =
          (demoUrl ? textLink(demoUrl, rt("viewDemo")) : "") +
          (repoUrl ? textLink(repoUrl, rt("viewCode")) : "");

        return (
          '<article class="work">' +
          '<h3 class="work__name">' +
          esc(name) +
          "</h3>" +
          photo("work__photo", project.image, 720, 450) +
          '<div class="work__body">' +
          "<p>" +
          esc(t(project.description)) +
          "</p>" +
          tagLine(project.tags) +
          (links ? '<div class="work__links">' + links + "</div>" : "") +
          "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  function renderFooter() {
    setText("#footer-copy", "© " + new Date().getFullYear() + " " + DATA.profile.name);
  }

  function renderAll() {
    renderContact();
    renderAbout();
    renderServices();
    renderWork();
    renderFooter();
  }

  /* --- 3. Dil değiştirme ----------------------------------- */
  function setLanguage(next) {
    lang = next === "en" ? "en" : "tr";
    root.setAttribute("lang", lang);
    save(KEY_LANG, lang);

    // İngilizce sürümün paylaşılabilir ve arama motorlarınca
    // ayrı sayfa olarak görülebilen bir adresi olsun: ?lang=en
    // (Türkçe varsayılan olduğu için onda parametre eklenmiyor.)
    try {
      var url = new URL(window.location.href);
      if (lang === "en") url.searchParams.set("lang", "en");
      else url.searchParams.delete("lang");
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    } catch (e) {
      /* dosyadan (file://) açıldığında adres değiştirilemez, sorun değil */
    }

    applyStaticTranslations();
    renderAll();

    var btn = $("#lang-toggle");
    if (btn) btn.setAttribute("title", rt("langToggleTitle"));
    setText("#lang-label", rt("langToggleLabel"));
  }

  /* --- 4. Tema --------------------------------------------- */
  // Mobil tarayıcıların adres çubuğu rengi. Aktif temayla eşleşmezse
  // aydınlık temadaki kullanıcı koyu bir çubukla karşılaşıyor.
  function syncThemeColor(theme) {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "light" ? "#f6f3ee" : "#15120f");
  }

  function setTheme(next) {
    root.setAttribute("data-theme", next);
    save(KEY_THEME, next);
    syncThemeColor(next);
  }

  function initTheme() {
    // Varsayılan açık tema. boot.js bunu zaten sayfa boyanmadan yazıyor;
    // burası yalnızca boot.js bir sebeple çalışmadıysa devreye giren emniyet.
    if (root.getAttribute("data-theme") !== "light" && root.getAttribute("data-theme") !== "dark") {
      root.setAttribute("data-theme", "light");
    }

    // boot.js yalnızca data-theme'i yazıyor; meta etiketini burada
    // aktif temayla eşitliyoruz (kayıtlı tercihle açılan sayfalar için).
    syncThemeColor(root.getAttribute("data-theme"));

    var toggle = $("#theme-toggle");
    if (toggle) {
      toggle.addEventListener("click", function () {
        setTheme(root.getAttribute("data-theme") === "light" ? "dark" : "light");
      });
    }
  }

  /* --- 5. Mobil menü --------------------------------------- */
  function initNav() {
    var toggle = $("#nav-toggle");
    var nav = $("#nav");
    if (!toggle || !nav) return;

    // Menü/kapat ikonu değişimi aria-expanded üzerinden CSS ile yapılıyor
    function setOpen(open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }

    toggle.addEventListener("click", function () {
      setOpen(!nav.classList.contains("is-open"));
    });

    // Bir bağlantıya tıklanınca menü kapansın
    $$(".nav__link", nav).forEach(function (link) {
      link.addEventListener("click", function () {
        setOpen(false);
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener("click", function (e) {
      if (!nav.classList.contains("is-open")) return;
      if (!nav.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
    });

    // Masaüstü genişliğine dönülünce açık menü takılı kalmasın
    // (760 değeri styles.css'teki mobil menü kırılma noktasıyla aynı olmalı)
    window.addEventListener("resize", function () {
      if (window.innerWidth > 760) setOpen(false);
    });
  }

  /* --- 6. Başlat ------------------------------------------- */
  function init() {
    initTheme();
    initNav();
    setLanguage(lang);
    initShowcase();

    var langBtn = $("#lang-toggle");
    if (langBtn) {
      langBtn.addEventListener("click", function () {
        setLanguage(lang === "en" ? "tr" : "en");
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
