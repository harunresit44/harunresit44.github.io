/* "Kim hasta?": tür seçimi, dokunulan bölge, gözlemler ve randevu mesajı; altındaki bölümler. */
(function () {
  "use strict";
  var A = window.AYAR, esc = Sablon.esc;
  var $ = function (id) { return document.getElementById(id); };
  var azHareket = window.matchMedia("(prefers-reduced-motion: reduce)");
  var svg = $("hayvan"), sahne = $("sahne"), form = $("form");

  var durum = { tur: A.turler[0], bolge: null, secilen: {} };

  /* ---------- Çizim ve işaretler ---------- */
  /* Aynı kimlikler iki SVG'de çakışmasın diye küçük resimlerde ek konur */
  function resim(kod, ek) {
    return Hayvan.ciz(kod).replace(/(id="|url\(#)(g-)/g, "$1" + ek + "$2");
  }

  function turDugmeleri() {
    $("turler").innerHTML = A.turler.map(function (t, i) {
      var kutu = { kedi: "125 35 350 350", kopek: "90 60 420 420", kus: "150 60 300 300", tavsan: "110 0 380 380" }[t.kod] || "0 0 600 640";
      return '<label><input type="radio" name="tur" value="' + i + '"' + (i ? "" : " checked") + '><span class="tur-kutu">' +
        '<svg class="t-' + t.kod + '" viewBox="' + kutu + '" aria-hidden="true">' + resim(t.kod, "m") + "</svg><b>" + esc(t.ad) + "</b></span></label>";
    }).join("");
  }

  /* Tıklanabilir görünmez alanlar (çizim koordinatında) */
  var ALAN = {
    kedi: { kulak: [[185, 95, 40, 55], [415, 95, 40, 55]], goz: [[238, 224, 42, 42], [362, 224, 42, 42]], agiz: [[300, 295, 55, 40]], karin: [[300, 440, 75, 80]], pati: [[262, 560, 40, 40], [338, 560, 40, 40]], tuy: [[195, 450, 45, 90], [412, 450, 45, 90], [505, 450, 45, 90]] },
    kopek: { kulak: [[160, 230, 50, 110], [440, 230, 50, 110]], goz: [[242, 216, 36, 36], [358, 216, 36, 36]], agiz: [[300, 310, 72, 58]], karin: [[300, 445, 75, 75]], pati: [[258, 562, 44, 40], [342, 562, 44, 40]], tuy: [[190, 470, 45, 85], [412, 470, 45, 85], [495, 390, 45, 80]] },
    kus: { kulak: [[205, 370, 40, 100], [395, 370, 40, 100]], goz: [[240, 180, 32, 32], [360, 180, 32, 32]], agiz: [[300, 218, 40, 50]], karin: [[300, 390, 65, 80]], pati: [[262, 495, 34, 34], [338, 495, 34, 34]], tuy: [[300, 115, 100, 40], [300, 580, 45, 60]] },
    tavsan: { kulak: [[222, 90, 42, 95], [420, 90, 70, 70]], goz: [[240, 260, 36, 36], [360, 260, 36, 36]], agiz: [[300, 320, 58, 40]], karin: [[300, 440, 75, 85]], pati: [[195, 572, 55, 30], [405, 572, 55, 30], [300, 560, 55, 35]], tuy: [[190, 450, 40, 80], [412, 450, 40, 80], [455, 505, 40, 45]] }
  };

  function sahneKur() {
    var t = durum.tur;
    svg.setAttribute("class", "t-" + t.kod);
    svg.setAttribute("aria-label", t.ad + " çizimi");
    var alanlar = t.bolgeler.map(function (b) {
      return ALAN[t.kod][b.kod].map(function (e) {
        return '<ellipse class="vur" data-bolge="' + b.kod + '" cx="' + e[0] + '" cy="' + e[1] + '" rx="' + e[2] + '" ry="' + e[3] + '"/>';
      }).join("");
    }).reverse().join("");
    svg.innerHTML = Hayvan.ciz(t.kod) + "<g>" + alanlar + "</g>";
    $("isaretler").innerHTML = t.bolgeler.map(function (b) {
      return '<button type="button" tabindex="-1" data-bolge="' + b.kod + '" style="left:' + b.yer[0] / 6 + "%;top:" + b.yer[1] / 6.4 + '%"><i></i><span>' + esc(b.ad) + "</span></button>";
    }).join("");
    $("bolgeler").innerHTML = t.bolgeler.map(function (b) {
      return '<button type="button" data-bolge="' + b.kod + '" aria-pressed="false">' + esc(b.ad) + "</button>";
    }).join("");
    $("isim").placeholder = "Örneğin " + t.ornekAd;
    bakisHazirla();
  }

  function bolgeBul(kod) { return durum.tur.bolgeler.filter(function (b) { return b.kod === kod; })[0]; }

  var sesZaman = 0, tepkiZaman = 0;
  var TEPKILER = ["v-kulak", "v-goz", "v-agiz", "v-karin", "v-pati", "v-tuy"];
  function tepki(b) {
    clearTimeout(tepkiZaman);
    svg.classList.remove.apply(svg.classList, TEPKILER);
    void svg.getBoundingClientRect();
    svg.classList.add("v-" + b.kod);
    /* tepki bitince kendi hareketlerine döner */
    tepkiZaman = setTimeout(function () { svg.classList.remove("v-" + b.kod); }, 1500);
    var ses = $("ses");
    clearTimeout(sesZaman);
    ses.textContent = b.ses;
    ses.classList.remove("acik");
    void ses.offsetWidth;
    ses.classList.add("acik");
    sesZaman = setTimeout(function () { ses.classList.remove("acik"); }, 1600);
  }

  function bolgeSec(kod) {
    var b = bolgeBul(kod);
    durum.bolge = kod;
    tepki(b);
    gozlemYaz();
    isaretle();
    $("hata").hidden = true;
  }

  function sayi(kod) { return (durum.secilen[kod] || []).filter(Boolean).length; }

  function isaretle() {
    document.querySelectorAll("#isaretler button, #bolgeler button").forEach(function (d) {
      var k = d.getAttribute("data-bolge"), sec = k === durum.bolge;
      d.classList.toggle("secili", sec);
      d.classList.toggle("dolu", sayi(k) > 0);
      if (d.parentNode.id === "bolgeler") {
        d.setAttribute("aria-pressed", sec);
        var b = bolgeBul(k);
        d.innerHTML = esc(b.ad) + (sayi(k) ? ' <small>' + sayi(k) + '<span class="gizli"> seçim</span></small>' : "");
      }
    });
  }

  function gozlemYaz() {
    var b = durum.bolge && bolgeBul(durum.bolge);
    $("gozlem-baslik").textContent = b ? b.ad + ": ne fark ettiniz?" : "Neresi rahatsız?";
    $("ipucu").hidden = !!b;
    var isaretli = (b && durum.secilen[b.kod]) || [];
    $("gozlemler").innerHTML = b ? b.gozlem.map(function (g, i) {
      return '<label><input type="checkbox" name="gozlem" value="' + i + '"' + (isaretli[i] ? " checked" : "") + "><span>" + esc(g) + "</span></label>";
    }).join("") : "";
  }

  /* ---------- Mesaj ---------- */
  function deger(ad) { var el = form.querySelector('input[name="' + ad + '"]:checked'); return el ? el.value : ""; }

  function liste() {
    var l = [];
    durum.tur.bolgeler.forEach(function (b) {
      (durum.secilen[b.kod] || []).forEach(function (v, i) {
        if (v) l.push(b.gozlem[i].charAt(0).toLocaleLowerCase("tr-TR") + b.gozlem[i].slice(1));
      });
    });
    return l;
  }

  function birlestir(l) {
    return l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " ve " + l[l.length - 1];
  }

  function mesaj() {
    var t = durum.tur, isim = $("isim").value.trim(), l = liste(), yalniz = $("yalniz").checked;
    var kim = t.benim + (isim ? " " + isim : "");
    var satir = ["Merhaba, " + kim + " için " + (yalniz && !l.length ? "kontrol ya da aşı randevusu" : "randevu") + " almak istiyorum."];
    if (l.length) satir.push("Son günlerde " + birlestir(l) + ".");
    if (l.length && yalniz) satir.push("Kontrol ve aşı durumuna da bakılsın isterim.");
    var g = deger("gun"), d = deger("dilim");
    var zaman = (g + " " + d).trim();
    satir.push(zaman ? "Bana " + zaman + " uygun." : "Uygun olduğunuz bir saati yazar mısınız?");
    return satir.join("\n");
  }

  function mesajYaz() { $("mesaj-metni").textContent = mesaj(); }

  function hazirMi() {
    if (liste().length || $("yalniz").checked) return true;
    $("hata").textContent = "Önce rahatsız görünen yere dokunup bir şey seçin ya da kontrol için geleceğinizi işaretleyin.";
    $("hata").hidden = false;
    $("bolgeler").querySelector("button").focus({ preventScroll: true });
    $("hata").scrollIntoView({ block: "center" });
    return false;
  }

  /* ---------- Olaylar ---------- */
  function bolgeTikla(e) {
    var el = e.target.closest("[data-bolge]");
    if (!el) return;
    bolgeSec(el.getAttribute("data-bolge"));
    /* dar ekranda seçenekler çizimin altında görünsün */
    if (window.innerWidth < 760) {
      var r = $("gozlemler").getBoundingClientRect();
      if (r.bottom > window.innerHeight) window.scrollBy({ top: Math.min(r.bottom - window.innerHeight + 12, sahne.getBoundingClientRect().top + sahne.offsetHeight * 0.4), behavior: azHareket.matches ? "instant" : "smooth" });
    }
  }
  sahne.addEventListener("click", bolgeTikla);
  $("bolgeler").addEventListener("click", bolgeTikla);

  form.addEventListener("change", function (e) {
    if (e.target.name === "gozlem") {
      var k = durum.bolge;
      durum.secilen[k] = durum.secilen[k] || [];
      durum.secilen[k][+e.target.value] = e.target.checked;
      isaretle();
    }
    $("hata").hidden = true;
    mesajYaz();
  });
  form.addEventListener("input", mesajYaz);
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (hazirMi()) Sablon.whatsapp(mesaj());
  });
  $("kopyala").addEventListener("click", function () {
    if (!hazirMi()) return;
    var olmadi = function () { Sablon.soyle("Kopyalanamadı. Mesajı elle seçip kopyalayabilirsiniz."); };
    if (!navigator.clipboard) return olmadi();
    navigator.clipboard.writeText(mesaj()).then(function () { Sablon.soyle("Mesaj kopyalandı."); }, olmadi);
  });

  $("turler").addEventListener("change", function (e) { turSec(+e.target.value); });

  function turSec(i) {
    durum.tur = A.turler[i];
    durum.bolge = null;
    durum.secilen = {};
    var radyo = $("turler").querySelectorAll("input")[i];
    radyo.checked = true;
    $("ses").classList.remove("acik");
    sahneKur(); gozlemYaz(); isaretle(); mesajYaz();
    takvimSec(durum.tur.kod);
  }

  /* ---------- Gözüyle izleme ---------- */
  var bebekler = [], bak = null, hedef = [0, 0], simdi = [0, 0], kare = 0, gorunur = true, sonHareket = 0;

  function bakisHazirla() {
    bebekler = [].slice.call(svg.querySelectorAll(".bebek"));
    bak = svg.querySelector(".bak");
    uygula();
  }
  function uygula() {
    var x = simdi[0], y = simdi[1];
    bebekler.forEach(function (b) { b.setAttribute("transform", "translate(" + (x * 9).toFixed(2) + " " + (y * 7).toFixed(2) + ")"); });
    if (bak) bak.setAttribute("transform", "translate(" + (x * 6).toFixed(2) + " " + (y * 4).toFixed(2) + ") rotate(" + (x * 2.2).toFixed(2) + ")");
  }
  function adim() {
    kare = 0;
    simdi[0] += (hedef[0] - simdi[0]) * 0.16;
    simdi[1] += (hedef[1] - simdi[1]) * 0.16;
    uygula();
    if (gorunur && Math.abs(hedef[0] - simdi[0]) + Math.abs(hedef[1] - simdi[1]) > 0.004) kare = requestAnimationFrame(adim);
  }
  function bakisaDon(x, y) {
    if (azHareket.matches || !gorunur) return;
    hedef = [x, y];
    if (!kare) kare = requestAnimationFrame(adim);
  }
  function izle(e) {
    var r = svg.getBoundingClientRect();
    var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.36);
    var u = Math.hypot(dx, dy) || 1, k = Math.min(1, u / (r.width * 0.45));
    sonHareket = Date.now();
    bakisaDon(dx / u * k, dy / u * k);
  }
  window.addEventListener("pointermove", izle, { passive: true });
  window.addEventListener("pointerdown", izle, { passive: true });
  if (window.IntersectionObserver) new IntersectionObserver(function (g) {
    gorunur = g[0].isIntersecting;
    sahne.classList.toggle("disarida", !gorunur);
  }).observe(sahne);
  /* kimse dokunmuyorsa ara sıra etrafa bakar */
  setInterval(function () {
    if (Date.now() - sonHareket > 3500 && !document.hidden) bakisaDon(Math.random() * 1.4 - 0.7, Math.random() * 0.8 - 0.3);
  }, 2600);

  /* ---------- Hizmetler ---------- */
  function hizmetResmi(kod) {
    var R = {
      muayene:
        '<circle cx="200" cy="200" r="150" fill="#fff" opacity=".35"/>' +
        '<ellipse cx="200" cy="332" rx="160" ry="18" fill="#14324a" opacity=".18"/>' +
        '<path d="M120 70C112 190 150 232 196 232S282 190 272 70" fill="none" stroke="#14324a" stroke-width="17" stroke-linecap="round"/>' +
        '<path d="M124 78C118 182 154 222 196 222" fill="none" stroke="#3d6483" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M196 232C196 320 310 330 312 232" fill="none" stroke="#14324a" stroke-width="17" stroke-linecap="round"/>' +
        '<g fill="#cfd9e2" stroke="#7b8d9d" stroke-width="3"><path d="M112 74l-4-34q14-9 26 0l-2 34z"/><path d="M262 74l-4-34q14-9 26 0l-2 34z"/></g>' +
        '<g fill="#14324a"><rect x="108" y="24" width="24" height="22" rx="10"/><rect x="260" y="24" width="24" height="22" rx="10"/></g>' +
        '<circle cx="312" cy="208" r="50" fill="url(#h-celik)" stroke="#6f8291" stroke-width="5"/><circle cx="312" cy="208" r="31" fill="#e9f1f6" stroke="#9db0be" stroke-width="4"/>' +
        '<g fill="#e5604a"><path d="M312 208c12 0 21 12 21 20 0 7-8 8-13 6q-8-3-16 0c-5 2-13 1-13-6 0-8 9-20 21-20z"/><circle cx="292" cy="201" r="6"/><circle cx="304" cy="190" r="6.500"/><circle cx="320" cy="190" r="6.500"/><circle cx="332" cy="201" r="6"/></g>' +
        '<path d="M280 180q16-20 42-16" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85"/>',
      asi:
        '<ellipse cx="200" cy="330" rx="165" ry="18" fill="#14324a" opacity=".18"/>' +
        '<g transform="rotate(-8 170 190)"><rect x="66" y="56" width="200" height="262" rx="16" fill="#1d6a45"/><rect x="80" y="50" width="196" height="260" rx="12" fill="#fffdf6"/>' +
        '<rect x="80" y="50" width="196" height="54" rx="12" fill="#2f8b5b"/><text x="178" y="85" text-anchor="middle" font-size="23" font-weight="600" fill="#fff">Aşı karnesi</text>' +
        [0, 1, 2, 3].map(function (i) {
          var y = 132 + i * 44;
          return '<rect x="102" y="' + y + '" width="86" height="9" rx="4" fill="#c4d3dd"/><rect x="102" y="' + (y + 16) + '" width="56" height="7" rx="3" fill="#dde7ee"/>' +
            (i < 3 ? '<circle cx="236" cy="' + (y + 9) + '" r="15" fill="#f6bb33"/><path d="M229 ' + (y + 9) + 'l5 5 9-10" fill="none" stroke="#14324a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
                   : '<circle cx="236" cy="' + (y + 9) + '" r="15" fill="none" stroke="#e5604a" stroke-width="3" stroke-dasharray="6 5"/>');
        }).join("") + "</g>" +
        '<g transform="rotate(40 290 190)"><rect x="268" y="96" width="46" height="150" rx="10" fill="#eef8fd" stroke="#14324a" stroke-width="4"/><rect x="272" y="160" width="38" height="82" rx="6" fill="#7cc8ea"/>' +
        '<path d="M272 122h16M272 140h24M272 158h16M272 176h24M272 194h16" stroke="#14324a" stroke-width="3"/>' +
        '<rect x="256" y="86" width="70" height="13" rx="6" fill="#14324a"/><rect x="283" y="42" width="16" height="46" fill="#9db0be"/><rect x="266" y="30" width="50" height="15" rx="7" fill="#e5604a"/>' +
        '<path d="M280 246h22l-6 20h-10z" fill="#e5604a"/><path d="M291 266v54" stroke="#6f8291" stroke-width="4" stroke-linecap="round"/><path d="M279 104v128" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/></g>',
      ameliyat:
        '<path d="M110 100L40 330H360L290 100z" fill="url(#h-isik)"/>' +
        '<path d="M330 8C330 50 262 30 222 62" fill="none" stroke="#6f8291" stroke-width="16" stroke-linecap="round"/><circle cx="270" cy="39" r="13" fill="#cfd9e2" stroke="#6f8291" stroke-width="4"/>' +
        '<path d="M80 118C80 62 134 46 200 46S320 62 320 118z" fill="url(#h-celik)" stroke="#6f8291" stroke-width="4"/>' +
        '<ellipse cx="200" cy="120" rx="121" ry="25" fill="#54707f"/><ellipse cx="200" cy="121" rx="106" ry="18" fill="#fff6c9"/>' +
        '<g fill="#fff"><circle cx="138" cy="120" r="11"/><circle cx="170" cy="129" r="11"/><circle cx="208" cy="132" r="11"/><circle cx="244" cy="128" r="11"/><circle cx="270" cy="118" r="11"/><circle cx="200" cy="112" r="11"/></g>' +
        '<path d="M110 92q24-30 76-34" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>' +
        '<ellipse cx="200" cy="340" rx="165" ry="14" fill="#14324a" opacity=".18"/>' +
        '<path d="M190 280h22v56h-22z" fill="#6f8291"/><rect x="70" y="254" width="262" height="30" rx="12" fill="url(#h-celik)" stroke="#6f8291" stroke-width="3"/>' +
        '<path d="M92 254q10-34 66-30h120q34 2 36 30z" fill="#3f9d84"/><path d="M120 236q50-12 142-4" fill="none" stroke="#8fd3bd" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M120 254q-2-52 36-56 4-22 22-16l8 18q26 4 30 32l6 22z" fill="#e89038"/><path d="M160 224q8 7 16 0M188 224q8 7 16 0" fill="none" stroke="#5b2608" stroke-width="3" stroke-linecap="round"/>',
      bakim:
        '<ellipse cx="200" cy="336" rx="165" ry="16" fill="#14324a" opacity=".18"/>' +
        '<g fill="#fff" stroke="#9fd2ea" stroke-width="3"><circle cx="76" cy="78" r="30"/><circle cx="122" cy="48" r="18"/><circle cx="332" cy="272" r="26"/><circle cx="352" cy="228" r="13"/><circle cx="52" cy="130" r="12"/></g>' +
        '<g transform="rotate(-20 190 190)"><path d="M184 190L170 30q26 8 36 160z" fill="url(#h-celik)" stroke="#6f8291" stroke-width="3"/><path d="M196 190L214 30q-30 8-34 160z" fill="url(#h-celik)" stroke="#6f8291" stroke-width="3"/>' +
        '<path d="M186 190Q164 232 150 252M194 190Q216 232 232 252" fill="none" stroke="#14324a" stroke-width="17" stroke-linecap="round"/><circle cx="136" cy="278" r="32" fill="none" stroke="#14324a" stroke-width="17"/><circle cx="246" cy="278" r="32" fill="none" stroke="#14324a" stroke-width="17"/><circle cx="190" cy="186" r="9" fill="#f6bb33" stroke="#14324a" stroke-width="3"/></g>' +
        '<g transform="rotate(24 300 140)"><rect x="262" y="50" width="42" height="184" rx="18" fill="#e5604a"/><path d="M272 62v160" stroke="#ff9c89" stroke-width="7" stroke-linecap="round"/>' +
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (i) { return '<rect x="300" y="' + (66 + i * 15) + '" width="40" height="7" rx="3.500" fill="#14324a"/>'; }).join("") + "</g>"
    };
    return '<svg viewBox="0 0 400 360" aria-hidden="true">' + R[kod] + "</svg>";
  }

  var ortakTanim = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    '<linearGradient id="h-celik" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#cdd9e2"/><stop offset="1" stop-color="#8ea2b2"/></linearGradient>' +
    '<linearGradient id="h-isik" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3a8" stop-opacity=".8"/><stop offset="1" stop-color="#fff3a8" stop-opacity=".1"/></linearGradient>' +
    "</defs></svg>";
  document.body.insertAdjacentHTML("beforeend", ortakTanim);

  $("hizmet-listesi").innerHTML = A.hizmetler.map(function (h) {
    return '<article class="h-' + h.kod + '"><div class="kemer">' + hizmetResmi(h.kod) + "</div><div><h3>" + esc(h.ad) + "</h3><p>" + esc(h.metin) + '</p><p class="yan-not">' + esc(h.not) + "</p></div></article>";
  }).join("");

  /* ---------- Yaş şeridi ---------- */
  var takvimTur = null;
  $("takvim-turler").innerHTML = A.turler.map(function (t) {
    return '<button type="button" data-tur="' + t.kod + '" aria-pressed="false">' + esc(t.ad) + "</button>";
  }).join("");

  function takvimSec(kod) {
    var ilk = takvimTur === null;
    takvimTur = kod;
    $("yas").max = A.yaslar[kod].length - 1;
    if (ilk) $("yas").value = 1;
    $("yas-resim").setAttribute("class", "t-" + kod);
    $("yas-resim").innerHTML = '<g id="yas-buyu">' + resim(kod, "y") + "</g>";
    $("takvim-turler").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-tur") === kod); });
    yasYaz();
  }
  function yasYaz() {
    var l = A.yaslar[takvimTur], i = +$("yas").value, y = l[i];
    var ad = A.turler.filter(function (t) { return t.kod === takvimTur; })[0].ad;
    $("yas-adi").textContent = y[1] + " " + ad.toLocaleLowerCase("tr-TR");
    $("yas-deger").textContent = y[0];
    $("yas").setAttribute("aria-valuetext", y[0]);
    $("yas-listesi").innerHTML = y[2].map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("");
    var k = 0.56 + 0.44 * Math.min(1, i / Math.max(1, l.length - 2));
    $("yas-buyu").style.transform = "scale(" + k.toFixed(3) + ")";
  }
  $("yas").addEventListener("input", yasYaz);
  $("takvim-turler").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) takvimSec(b.getAttribute("data-tur"));
  });

  /* ---------- İlk gelişte çanta ---------- */
  var RENK = ["#2f8b5b", "#e5604a", "#f6bb33", "#8a5a34", "#7cc8ea", "#7a63c9"];
  function cantaCiz(secili) {
    var esya = [
      '<rect x="128" y="96" width="62" height="86" rx="8" fill="#2f8b5b"/><rect x="140" y="112" width="38" height="8" rx="4" fill="#fff"/><rect x="140" y="128" width="28" height="6" rx="3" fill="#bfe6cf"/>',
      '<path d="M205 150c-10-70 70-80 62-14" fill="none" stroke="#e5604a" stroke-width="13" stroke-linecap="round"/><circle cx="236" cy="92" r="11" fill="#f6bb33"/>',
      '<rect x="270" y="112" width="44" height="66" rx="9" fill="#f6bb33"/><rect x="274" y="98" width="36" height="18" rx="5" fill="#14324a"/><rect x="278" y="132" width="28" height="24" rx="4" fill="#fff"/>',
      '<path d="M156 190l10-70h56l10 70z" fill="#a5703f"/><rect x="164" y="112" width="60" height="14" rx="4" fill="#8a5a34"/><circle cx="194" cy="156" r="13" fill="#ffe7c2"/>',
      '<g transform="rotate(9 270 140)"><rect x="232" y="92" width="72" height="94" rx="6" fill="#24435c"/><path d="M248 114q20 20 40 0M268 104v62M252 134q16 14 32 0M255 154q13 10 26 0" fill="none" stroke="#bfe6f7" stroke-width="4" stroke-linecap="round"/></g>',
      '<path d="M96 184q24-60 70-44 36 14 72 0 46-18 90 44z" fill="#8f79dd"/><path d="M120 170q30-24 58-10M250 168q28-18 52 0" fill="none" stroke="#c9bbf5" stroke-width="5" stroke-linecap="round"/>'
    ];
    var sira = [4, 0, 2, 1, 3, 5];
    return '<ellipse cx="210" cy="302" rx="190" ry="14" fill="#14324a" opacity=".16"/>' +
      '<path d="M150 82q0-58 60-58t60 58" fill="none" stroke="#14324a" stroke-width="16" stroke-linecap="round"/>' +
      '<path d="M66 150h288l-16-52q-4-14-20-14H102q-16 0-20 14z" fill="#0f2a3f"/>' +
      sira.map(function (i) { return '<g class="esya' + (secili[i] ? " icinde" : "") + '">' + esya[i] + "</g>"; }).join("") +
      '<path d="M54 156q-4-14 12-14h288q16 0 12 14l-24 128q-3 16-20 16H98q-17 0-20-16z" fill="#e5604a"/>' +
      '<path d="M66 150h288" stroke="#ff9c89" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M92 172l18 108M328 172l-18 108" stroke="#b9402d" stroke-width="10" stroke-linecap="round"/>' +
      '<circle cx="210" cy="226" r="44" fill="#fff4e8"/><g fill="#14324a"><path d="M210 222c13 0 24 14 24 23 0 8-9 10-15 7q-9-3-18 0c-6 3-15 1-15-7 0-9 11-23 24-23z"/><circle cx="184" cy="219" r="7.500"/><circle cx="199" cy="204" r="8"/><circle cx="221" cy="204" r="8"/><circle cx="236" cy="219" r="7.500"/></g>';
  }
  $("canta-resim").innerHTML = cantaCiz([]);
  $("canta-listesi").innerHTML = A.canta.map(function (c, i) {
    return '<li><label><input type="checkbox" value="' + i + '"><span class="kutucuk" style="border-color:' + RENK[i % 6] + '"></span><span><b>' + esc(c[0]) + "</b>" + esc(c[1]) + "</span></label></li>";
  }).join("");
  function cantaYaz() {
    var kutular = [].slice.call($("canta-listesi").querySelectorAll("input"));
    var n = kutular.filter(function (k) { return k.checked; }).length;
    kutular.forEach(function (k, i) {
      var g = $("canta-resim").querySelectorAll(".esya")[[4, 0, 2, 1, 3, 5].indexOf(i)];
      if (g) g.classList.toggle("icinde", k.checked);
    });
    $("canta-durum").textContent = !n ? "Çanta henüz boş." : n === kutular.length ? "Çanta hazır. Görüşmek üzere!" : "Çantada " + n + " şey var, " + (kutular.length - n) + " tane kaldı.";
  }
  $("canta-listesi").addEventListener("change", cantaYaz);
  cantaYaz();

  /* ---------- Hekimler ve saatler ---------- */
  var GUN = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
  var KISA = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
  var bugun = (new Date().getDay() + 6) % 7 + 1;

  $("hekim-listesi").innerHTML = A.hekimler.map(function (h) {
    var serit = KISA.map(function (g, i) {
      var v = h.gunler.indexOf(i + 1) > -1;
      return '<li class="' + (v ? "var" : "yok") + '"><span aria-hidden="true">' + g + '</span><span class="gizli">' + GUN[i] + (v ? " klinikte" : " yok") + "</span></li>";
    }).join("");
    return '<li><div class="yaka-karti"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32"/><g><path d="M32 31c8 0 15 9 15 15.500 0 5-5 7-8.500 6-2.500-.7-4-1.500-6.500-1.500s-4 .8-6.500 1.500c-3.500 1-8.500-1-8.500-6C17 40 24 31 32 31z"/><circle cx="15" cy="29" r="6"/><circle cx="25" cy="18" r="6.500"/><circle cx="39" cy="18" r="6.500"/><circle cx="49" cy="29" r="6"/></g></svg>' +
      "<h3>" + esc(h.ad) + "</h3><p>" + esc(h.metin) + '</p><ul class="hafta" aria-label="Klinikte olduğu günler">' + serit + "</ul></div></li>";
  }).join("");

  $("saatler").innerHTML = A.saatler.map(function (s) {
    var b = s.gun === bugun;
    return "<tr" + (b ? ' class="bugun"' : "") + '><th scope="row">' + GUN[s.gun - 1] + (b ? " <em>bugün</em>" : "") + "</th><td>" +
      (s.ac ? esc(s.ac) + " ile " + esc(s.kapa) + " arası" : "Kapalı") + "</td></tr>";
  }).join("");

  /* ---------- Başlat ---------- */
  function secenek(ad, liste) {
    return liste.map(function (s, i) {
      return '<label><input type="radio" name="' + ad + '" value="' + esc(s[0]) + '"' + (i ? "" : " checked") + "><span>" + esc(s[1]) + "</span></label>";
    }).join("");
  }
  $("gunler").innerHTML = secenek("gun", A.gunler);
  $("dilimler").innerHTML = secenek("dilim", A.saatDilimi);
  turDugmeleri();
  sahneKur(); gozlemYaz(); isaretle(); mesajYaz();
  takvimSec(durum.tur.kod);
})();
