/* Ağırlık Atölyesi: haftanı bara diz. */
(function () {
  "use strict";
  var A = window.AYAR, S = window.Sablon, esc = S.esc;
  var GUNLER = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
  var KISA = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
  var azHareket = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };

  function dakika(s) { var p = s.split(/[.:]/); return +p[0] * 60 + +p[1]; }
  var oturumlar = A.program.map(function (o, i) {
    var d = A.dersler[o.ders];
    return { i: i, gun: o.gun, saat: o.saat, bas: dakika(o.saat), sure: o.sure, ders: d, egitmen: A.egitmenler[o.egitmen], egitmenId: o.egitmen, duzey: o.duzey };
  }).sort(function (a, b) { return a.gun - b.gun || a.bas - b.bas; });
  oturumlar.forEach(function (o, i) { o.i = i; });

  var secim = []; /* oturum sıra numaraları, seçilme sırasıyla */

  function cakisan(o) {
    for (var k = 0; k < secim.length; k++) {
      var s = oturumlar[secim[k]];
      if (s !== o && s.gun === o.gun && s.bas < o.bas + o.sure && o.bas < s.bas + s.sure) return s;
    }
    return null;
  }
  function etiket(o) { return GUNLER[o.gun - 1] + " " + o.saat + " " + o.ders.ad; }
  function sirali() { return secim.map(function (i) { return oturumlar[i]; }).sort(function (a, b) { return a.i - b.i; }); }
  function toplamDk() { return secim.reduce(function (t, i) { return t + oturumlar[i].sure; }, 0); }

  /* ---------- Bar çizimi ---------- */
  var KAPASITE = Math.max(6, Math.ceil(oturumlar.length / 2));
  var Y = 150; /* bar ekseni */

  /* Plakalar iki uca dağılır: az plakalı tarafa, eşitse dakikası az olana. */
  function dagit() {
    var taraf = [[], []], dk = [0, 0];
    secim.forEach(function (i) {
      var t = taraf[0].length < taraf[1].length ? 0 : taraf[1].length < taraf[0].length ? 1 : (dk[0] <= dk[1] ? 0 : 1);
      taraf[t].push(i); dk[t] += oturumlar[i].sure;
    });
    return taraf;
  }

  function Cizim(svg, onek, sade) {
    var W, KOL, BILEZIK, UZUN, P, egim = 0, hedef = 0, hiz = 0, kare = 0, gruplar, govde, dokulu, eski = {};

    function kur(boy) {
      var dar = boy === 0;
      W = [560, 900, 1200][boy];
      KOL = [82, 170, 250][boy];                 /* merkezden bileziğe */
      BILEZIK = 16;
      UZUN = W / 2 - KOL - BILEZIK - 6;     /* plaka takılan kol boyu */
      svg.setAttribute("viewBox", sade ? (W / 2 - KOL - 190) + " 18 " + (2 * KOL + 380) + " 264" : "0 0 " + W + " 340");
      var c = W / 2, h = "";
      function grad(id, duraklar) {
        return '<linearGradient id="' + onek + id + '" x1="0" y1="0" x2="0" y2="1">' + duraklar.map(function (d) { return '<stop offset="' + d[0] + '" stop-color="' + d[1] + '"/>'; }).join("") + "</linearGradient>";
      }
      var u = function (id) { return "url(#" + onek + id + ")"; };
      h += "<defs>" +
        grad("celik", [[0, "#6d6874"], [0.18, "#d9d6de"], [0.3, "#ffffff"], [0.46, "#bcb8c3"], [0.72, "#7d7885"], [0.88, "#a8a3b0"], [1, "#57525e"]]) +
        grad("direk", [[0, "#5b2f59"], [1, "#2c0f2b"]]) +
        grad("mavi", [[0, "#123a75"], [0.14, "#3b7bd1"], [0.4, "#1d57aa"], [1, "#0f2f63"]]) +
        grad("kirmizi", [[0, "#7f141d"], [0.14, "#dc4a53"], [0.4, "#b8242f"], [1, "#6c1019"]]) +
        grad("sari", [[0, "#b98a06"], [0.14, "#ffd85a"], [0.4, "#f2b90f"], [1, "#a97c02"]]) +
        grad("yesil", [[0, "#105030"], [0.14, "#3aa56a"], [0.4, "#1c7544"], [1, "#0c4127"]]) +
        '<pattern id="' + onek + 'tirtik" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0L5 5M5 0L0 5" stroke="#3f3a47" stroke-width=".9" opacity=".75"/></pattern>' +
        '<radialGradient id="' + onek + 'golge"><stop offset="0" stop-color="#341233" stop-opacity=".28"/><stop offset="1" stop-color="#341233" stop-opacity="0"/></radialGradient>' +
        "</defs>";
      if (!sade) {
        h += '<ellipse cx="' + c + '" cy="320" rx="' + (W * 0.48) + '" ry="15" fill="' + u("golge") + '"/>';
        /* sehpa: iki direk ve bar yuvası */
        [-1, 1].forEach(function (y) {
          var x = c + y * (KOL - 34);
          h += '<rect x="' + (x - 9) + '" y="' + (Y + 6) + '" width="18" height="' + (318 - Y - 6) + '" rx="3" fill="' + u("direk") + '"/>' +
            '<rect x="' + (x - 34) + '" y="310" width="68" height="11" rx="4" fill="#2c0f2b"/>' +
            '<path d="M' + (x - 14) + " " + (Y - 10) + "v22h28v-22h-6v14h-16v-14z" + '" fill="#3f1a3e"/>';
          for (var d = Y + 34; d < 300; d += 24) h += '<circle cx="' + x + '" cy="' + d + '" r="3.2" fill="#ece7f1" opacity=".55"/>';
        });
      }
      h += '<g data-p="govde"></g>';
      svg.innerHTML = h;
      govde = svg.querySelector('[data-p="govde"]');
      var g = '<path data-p="mil" fill="none" stroke="#6d6874" stroke-width="15"/>' +
        '<path data-p="mil" fill="none" stroke="#bdb9c4" stroke-width="10" transform="translate(0 -1)"/>' +
        '<path data-p="mil" fill="none" stroke="#fff" stroke-width="2.6" transform="translate(0 -3.4)"/>';
      /* tırtıklı tutuş: orta işaret ve iki el bölgesi */
      var tut = [[[-48, 34], [-6, 12], [14, 34]], [[-122, 80], [-14, 28], [42, 80]], [[-190, 120], [-16, 32], [70, 120]]][boy];
      tut.forEach(function (t) { g += '<rect x="' + (c + t[0]) + '" y="' + (Y - 7.5) + '" width="' + t[1] + '" height="15" fill="' + u("tirtik") + '"/>'; });
      govde.innerHTML = g + [0, 1].map(function (t) {
        var yon = t ? 1 : -1, x0 = c + yon * KOL;
        var kutu = function (a, en, boy, r, dolgu) {
          var x = yon > 0 ? x0 + a : x0 - a - en;
          return '<rect x="' + x + '" y="' + (Y - boy / 2) + '" width="' + en + '" height="' + boy + '" rx="' + r + '" fill="' + dolgu + '"/>';
        };
        return '<g data-p="uc">' +
          kutu(0, BILEZIK, 56, 3, u("celik")) +
          kutu(BILEZIK - 1, UZUN, 32, 2, u("celik")) +
          kutu(BILEZIK + UZUN - 3, 9, 36, 3, u("celik")) +
          '<g data-p="plakalar"></g></g>';
      }).join("");
      gruplar = govde.querySelectorAll('[data-p="uc"]');
      dokulu = u;
      this_.dar = dar;
      plakalar(false);
      ciz(egim);
    }

    function plakalar(yeniMi) {
      var taraf = dagit(), c = W / 2, simdi = {};
      /* az plaka varken geniş dursun, kol dolunca incelsin */
      P = Math.min(42, (UZUN - 20) / Math.max(4, taraf[0].length, taraf[1].length));
      taraf.forEach(function (liste, t) {
        var yon = t ? 1 : -1, x = BILEZIK + 1, h = "";
        liste.forEach(function (i) {
          var o = oturumlar[i], boy = 80 + o.sure * 2.3, en = P - 2;
          var sol = yon > 0 ? c + KOL + x : c - KOL - x - en;
          var renk = o.ders.renk, yazi = renk === "sari" ? "#2a0f29" : "#fff";
          var giris = yeniMi && !eski[i] ? ' class="tak" style="--yon:' + yon + '"' : "";
          h += "<g" + giris + '><rect x="' + sol + '" y="' + (Y - boy / 2) + '" width="' + en + '" height="' + boy + '" rx="' + Math.min(9, en / 3) + '" fill="' + dokulu(renk) + '"/>' +
            '<path d="M' + (sol + 4) + " " + (Y - boy / 2 + 7) + "v" + (boy - 14) + "M" + (sol + en - 4) + " " + (Y - boy / 2 + 7) + "v" + (boy - 14) + '" stroke="#000" stroke-opacity=".22" stroke-width="1.5"/>';
          if (!sade) h += '<text transform="translate(' + (sol + en / 2) + " " + Y + ') rotate(-90)" text-anchor="middle" dominant-baseline="central" fill="' + yazi + '" font-size="' + Math.min(this_.dar ? 22 : 18, en * 0.64) + '">' + esc(o.ders.kisa + " " + KISA[o.gun - 1]) + "</text>";
          h += "</g>";
          x += P; simdi[i] = 1;
        });
        if (liste.length) { /* kilit bileziği */
          var k = yon > 0 ? c + KOL + x : c - KOL - x - 13;
          h += '<rect x="' + k + '" y="' + (Y - 23) + '" width="13" height="46" rx="4" fill="' + dokulu("celik") + '"/><rect x="' + (k + 4) + '" y="' + (Y - 31) + '" width="5" height="10" rx="2" fill="#57525e"/>';
        }
        gruplar[t].querySelector('[data-p="plakalar"]').innerHTML = h;
      });
      eski = simdi;
    }

    /* e: uçların kaç birim sarktığı. Mil sehpaların arasında düz, dışında eğilir. */
    function ciz(e) {
      var c = W / 2, a = KOL - 34;
      var d = "M" + (c - KOL) + " " + (Y + e) + "Q" + (c - a) + " " + (Y - e * 0.25) + " " + (c - a + 40) + " " + Y +
        "L" + (c + a - 40) + " " + Y + "Q" + (c + a) + " " + (Y - e * 0.25) + " " + (c + KOL) + " " + (Y + e);
      govde.querySelectorAll('[data-p="mil"]').forEach(function (p) { p.setAttribute("d", d); });
      var aci = Math.atan(e / 90) * 180 / Math.PI;
      gruplar.forEach(function (g, t) {
        var yon = t ? 1 : -1;
        g.setAttribute("transform", "translate(0 " + e + ") rotate(" + (yon * aci * 0.45) + " " + (c + yon * KOL) + " " + Y + ")");
      });
    }

    function yayla() {
      hiz = (hiz + (hedef - egim) * 0.14) * 0.82;
      egim += hiz;
      ciz(egim);
      kare = Math.abs(hiz) > 0.02 || Math.abs(hedef - egim) > 0.05 ? requestAnimationFrame(yayla) : 0;
    }

    var this_ = {
      dar: false,
      kur: kur,
      yukle: function (dk, yeni) {
        hedef = Math.min(10, dk / 55);
        plakalar(yeni && !azHareket);
        if (azHareket) { egim = hedef; ciz(egim); return; }
        if (yeni) hiz += 0.9;
        if (!kare) kare = requestAnimationFrame(yayla);
      },
      silkele: function () { if (!azHareket) { hiz = 2.4; if (!kare) kare = requestAnimationFrame(yayla); } }
    };
    return this_;
  }

  var buyuk = Cizim($("bar"), "b-", false), kucuk = Cizim($("dok-bar"), "d-", true);
  var darMi = window.matchMedia("(max-width: 700px)"), ortaMi = window.matchMedia("(max-width: 1023px)");
  function boyut() { return darMi.matches ? 0 : ortaMi.matches ? 1 : 2; }
  buyuk.kur(boyut());
  kucuk.kur(0);
  [darMi, ortaMi].forEach(function (m) { m.addEventListener("change", function () { buyuk.kur(boyut()); }); });

  /* ---------- Program ---------- */
  var DILIM = [["Sabah", 0, 600], ["Gündüz", 600, 960], ["Akşam", 960, 1440]];
  var gunSayisi = Math.max(6, Math.max.apply(null, oturumlar.map(function (o) { return o.gun; })));
  var h = '<div class="dilimler" aria-hidden="true"><span></span>' + DILIM.map(function (d) { return "<span>" + d[0] + "</span>"; }).join("") + "</div>";
  for (var g = 1; g <= gunSayisi; g++) {
    h += '<section class="gun"><h3>' + GUNLER[g - 1] + "</h3>";
    DILIM.forEach(function (d) {
      var l = oturumlar.filter(function (o) { return o.gun === g && o.bas >= d[1] && o.bas < d[2]; });
      h += '<div class="hucre">' + l.map(function (o) {
        return '<button type="button" class="oturum ' + esc(o.ders.renk) + '" data-i="' + o.i + '" aria-pressed="false">' +
          '<span class="o-saat">' + esc(o.saat) + " <small>" + o.sure + " dk</small></span>" +
          '<span class="o-ad">' + esc(o.ders.ad) + "</span>" +
          '<span class="o-kim">' + esc(o.egitmen.ad) + "</span>" +
          '<span class="o-duzey">' + esc(o.duzey) + "</span>" +
          '<span class="o-hal"></span></button>';
      }).join("") + "</div>";
    });
    h += "</section>";
  }
  $("izgara").innerHTML = h;
  $("izgara").style.setProperty("--gun", gunSayisi);

  /* ---------- Hızlı plaka düğmeleri ---------- */
  $("hizli").innerHTML = Object.keys(A.dersler).map(function (k) {
    var d = A.dersler[k];
    return '<button type="button" class="' + esc(d.renk) + '" data-ders="' + esc(k) + '"><i aria-hidden="true"></i><span>' + esc(d.ad) + "</span></button>";
  }).join("");

  /* Hızlı ekleme: önce boş bir güne, yeni başlayana uygun akşam dersinden başlar. */
  function sonraki(k) {
    var d = A.dersler[k], dolu = secim.map(function (i) { return oturumlar[i].gun; });
    var aday = oturumlar.filter(function (o) { return o.ders === d && secim.indexOf(o.i) < 0 && !cakisan(o); });
    aday.sort(function (a, b) {
      var p = function (o) {
        var yakin = dolu.some(function (x) { return Math.abs(x - o.gun) === 1; });
        return (dolu.indexOf(o.gun) >= 0 ? 4 : 0) + (yakin ? 2 : 0) + (o.bas < 960 ? 1 : 0);
      };
      return p(a) - p(b) || a.i - b.i;
    });
    return aday[0];
  }

  /* ---------- Durum ---------- */
  function mesajMetni() {
    var ad = $("isim").value.trim();
    var s = "Merhaba" + (ad ? ", ben " + ad : "") + ". Ücretsiz deneme dersi istiyorum.";
    if (!secim.length) return s;
    return s + "\nDüşündüğüm hafta:\n" + sirali().map(function (o) { return GUNLER[o.gun - 1] + " " + o.saat + " " + o.ders.ad + " (" + o.sure + " dk)"; }).join("\n") +
      "\nToplam " + secim.length + " ders, " + toplamDk() + " dakika.\nİlk denemeye hangisinde gelebilirim?";
  }

  function uyariMetni() {
    var gunler = [];
    sirali().forEach(function (o) { if (gunler.indexOf(o.gun) < 0) gunler.push(o.gun); });
    var ust = 0, seri = 0, once = -9;
    gunler.forEach(function (x) { seri = x === once + 1 ? seri + 1 : 1; once = x; ust = Math.max(ust, seri); });
    if (gunler.length >= 4) return "Seçtiklerin " + gunler.length + " güne yayılıyor. Yeni başlıyorsan haftada 2 ya da 3 gün yeter, kaslar dinlenme gününde toparlanır. İstersen birini çıkar.";
    if (ust >= 3) return "Üç gün üst üste geliyorsun. Yeni başlarken araya bir dinlenme günü koymak işini kolaylaştırır.";
    if (secim.length > gunler.length && secim.length >= 3) return "Aynı güne birden fazla ders koydun. İlk haftalarda günde bir ders yeterli.";
    return "";
  }

  var oncekiAdet = 0;
  function yaz() {
    var n = secim.length, dk = toplamDk();
    var ozet = n ? n + " ders, " + dk + " dakika" : "Bar şu an boş.";
    $("toplam").textContent = n ? "Haftada " + ozet : ozet;
    document.documentElement.style.setProperty("--agirlik", Math.round(Math.min(900, 250 + dk * 2.6)));
    buyuk.yukle(dk, n > oncekiAdet);
    kucuk.yukle(dk, false);
    oncekiAdet = n;
    $("bar").setAttribute("aria-label", n ? "Halter barı, " + n + " plaka: " + sirali().map(etiket).join(", ") : "Boş halter barı");

    $("secilenler").innerHTML = sirali().map(function (o) {
      return '<li class="' + esc(o.ders.renk) + '"><i aria-hidden="true"></i><span><b>' + esc(GUNLER[o.gun - 1] + " " + o.saat) + "</b>" + esc(o.ders.ad + ", " + o.sure + " dk") +
        '</span><button type="button" data-cikar="' + o.i + '" aria-label="' + esc(etiket(o)) + ' dersini çıkar">Çıkar</button></li>';
    }).join("");
    var u = uyariMetni();
    $("uyari").textContent = u; $("uyari").hidden = !u;
    $("bosalt").hidden = !n;

    document.querySelectorAll(".oturum").forEach(function (el) {
      var o = oturumlar[el.getAttribute("data-i")], secili = secim.indexOf(o.i) >= 0, c = secili ? null : cakisan(o);
      el.setAttribute("aria-pressed", secili);
      if (c) el.setAttribute("aria-disabled", "true"); else el.removeAttribute("aria-disabled");
      el.querySelector(".o-hal").textContent = secili ? "Barda" : c ? c.saat + " " + c.ders.kisa + " ile çakışıyor" : "";
    });
    document.querySelectorAll("#hizli button").forEach(function (el) {
      var bitti = !sonraki(el.getAttribute("data-ders"));
      if (bitti) el.setAttribute("aria-disabled", "true"); else el.removeAttribute("aria-disabled");
    });

    var uygun = -1;
    if (n) A.uyelikler.forEach(function (p, i) { if (uygun < 0 && (!p.haftada || p.haftada >= n)) uygun = i; });
    document.querySelectorAll("#fiyatlar tr").forEach(function (tr, i) {
      tr.classList.toggle("uygun", i === uygun);
      tr.querySelector(".uyum").textContent = i === uygun ? "Bara dizdiğin haftaya yeter" : "";
    });

    $("mesaj").textContent = mesajMetni();
    $("dok-metin").textContent = n + " ders, " + dk + " dk";
    dokGoster();
  }

  var durumZaman = 0;
  function durum(metin) {
    $("durum").textContent = metin;
    $("dok-durum").textContent = metin;
    clearTimeout(durumZaman);
    durumZaman = setTimeout(function () { $("durum").textContent = ""; $("dok-durum").textContent = ""; }, 7000);
  }

  function degistir(i) {
    var o = oturumlar[i], yer = secim.indexOf(o.i);
    if (yer >= 0) { secim.splice(yer, 1); durum(etiket(o) + " bardan indi."); }
    else {
      var c = cakisan(o);
      if (c) {
        buyuk.silkele();
        durum(etiket(o) + " eklenmedi: " + c.saat + " " + c.ders.ad + " dersiyle aynı saate denk geliyor. Bunu istiyorsan önce onu çıkar.");
        return;
      }
      secim.push(o.i); durum(etiket(o) + " bara takıldı.");
    }
    yaz();
  }

  document.addEventListener("click", function (e) {
    var el = e.target.closest("button");
    if (!el) return;
    if (el.classList.contains("oturum")) degistir(+el.getAttribute("data-i"));
    else if (el.hasAttribute("data-ders")) {
      var o = sonraki(el.getAttribute("data-ders"));
      if (o) degistir(o.i); else durum(A.dersler[el.getAttribute("data-ders")].ad + " için eklenebilecek başka saat kalmadı.");
    } else if (el.hasAttribute("data-cikar")) {
      var sira = Array.prototype.indexOf.call($("secilenler").querySelectorAll("button"), el);
      degistir(+el.getAttribute("data-cikar"));
      var kalan = $("secilenler").querySelectorAll("button");
      (kalan[Math.min(sira, kalan.length - 1)] || $("hizli").querySelector("button")).focus();
    } else if (el.id === "bosalt") {
      secim = []; yaz(); durum("Bar boşaltıldı."); $("hizli").querySelector("button").focus();
    } else if (el.hasAttribute("data-gonder")) {
      if (!secim.length) {
        durum("Önce bara en az bir ders ekle.");
        $("platform").scrollIntoView({ block: "start" });
        $("hizli").querySelector("button").focus({ preventScroll: true });
        return;
      }
      S.whatsapp(mesajMetni());
    }
  });
  $("isim").addEventListener("input", function () { $("mesaj").textContent = mesajMetni(); });

  /* ---------- Alt özet: büyük bar ekrandan çıkınca görünür ---------- */
  var barGorunur = true, denemeGorunur = false;
  function dokGoster() {
    var ac = secim.length > 0 && !barGorunur && !denemeGorunur;
    $("dok").hidden = !ac;
    document.body.classList.toggle("dok-acik", ac);
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (l) { barGorunur = l[0].isIntersecting; dokGoster(); }, { threshold: 0.35 }).observe($("bar-alan"));
    new IntersectionObserver(function (l) { denemeGorunur = l[0].isIntersecting; dokGoster(); }, { threshold: 0.4 }).observe($("deneme"));
  }

  /* ---------- Sabit listeler ---------- */
  var para = function (x) { return Math.round(x).toLocaleString("tr-TR") + " TL"; };
  $("fiyatlar").innerHTML = A.uyelikler.map(function (p) {
    var ders = (p.haftada || 4) * 4.3;
    return '<tr><th scope="row">' + esc(p.ad) + '<span class="uyum"></span></th>' +
      '<td data-ad="Aydan aya">' + para(p.aylik) + "</td>" +
      '<td data-ad="3 ay peşin">' + para(p.ucAylik) + "<small>ayda " + para(p.ucAylik / 3) + "</small></td>" +
      '<td data-ad="Ders başına, yaklaşık">' + para(p.aylik / ders) + (p.haftada ? "" : "<small>haftada 4 derste</small>") + "</td></tr>";
  }).join("");
  if (!A.ornek) $("ornek-fiyat").hidden = true;

  $("adimlar").innerHTML = A.ilkGun.map(function (a) {
    return "<li><h3>" + esc(a.ad) + "</h3><p>" + esc(a.anlat) + "</p><span>" + esc(a.sure) + "</span></li>";
  }).join("");

  $("kadro").innerHTML = Object.keys(A.egitmenler).map(function (k) {
    var e = A.egitmenler[k];
    var dersler = Object.keys(A.dersler).filter(function (d) { return A.program.some(function (o) { return o.egitmen === k && o.ders === d; }); });
    return "<li><h3>" + esc(e.ad) + '</h3><p class="gorev">' + esc(e.gorev) + "</p><p>" + esc(e.anlat) + '</p><ul aria-label="Verdiği dersler">' +
      dersler.map(function (d) { return '<li class="' + esc(A.dersler[d].renk) + '"><i aria-hidden="true"></i>' + esc(A.dersler[d].ad) + "</li>"; }).join("") + "</ul></li>";
  }).join("");

  $("saatler").innerHTML = A.saatler.map(function (s) { return "<div><dt>" + esc(s.gun) + "</dt><dd>" + esc(s.saat) + "</dd></div>"; }).join("");

  yaz();
  buyuk.silkele(); /* açılışta bar yuvasına oturur */
})();
