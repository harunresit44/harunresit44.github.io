/* Sayfa davranışı: salon seçimleri, listeler, çizimler ve tarih sorma mesajı. */
(function () {
  "use strict";
  var A = window.AYAR, esc = Sablon.esc;
  var $ = function (id) { return document.getElementById(id); };
  var secim = { davetli: A.davetli.ilk, isik: A.isiklar[0].id, duzen: A.duzenler[0].id, cicek: A.cicekler[0].id, tur: A.etkinlikler[0] };

  function bul(liste, id) { return liste.filter(function (x) { return x.id === id; })[0]; }
  function radyolar(kutu, ad, liste, secili, ornek) {
    $(kutu).innerHTML = liste.map(function (o) {
      var id = o.id || o, metin = o.ad || o;
      return '<label><input type="radio" name="' + ad + '" value="' + esc(id) + '"' + (id === secili ? " checked" : "") + ">" +
        "<span>" + (ornek ? '<i class="' + ornek + " " + ornek + "-" + esc(id) + '" aria-hidden="true"></i>' : "") + esc(metin) + "</span></label>";
    }).join("");
  }

  /* ---------- Salonunu kur ---------- */
  var salon = new window.Salon($("tuval"));
  radyolar("s-isik", "isik", A.isiklar, secim.isik, "isik");
  radyolar("s-duzen", "duzen", A.duzenler, secim.duzen, "duzen");
  radyolar("s-cicek", "cicek", A.cicekler, secim.cicek, "cicek");
  radyolar("s-tur", "tur", A.etkinlikler, secim.tur);

  var kaydir = $("davetli");
  kaydir.min = A.davetli.enAz; kaydir.max = A.davetli.enCok; kaydir.step = A.davetli.adim; kaydir.value = A.davetli.ilk;

  function masaSayisi() { return Math.ceil(secim.davetli / A.davetli.masaBasi); }
  function sahneYaz() {
    $("davetli-sayi").textContent = secim.davetli;
    var birim = secim.duzen === "uzun" ? " kişilik yer" : " masa";
    $("masa-sayi").textContent = secim.duzen === "uzun" ? "uzun masalarda" : masaSayisi() + birim;
    kaydir.style.setProperty("--dolu", (secim.davetli - A.davetli.enAz) / (A.davetli.enCok - A.davetli.enAz) * 100 + "%");
    kaydir.setAttribute("aria-valuetext", secim.davetli + " davetli");
    $("tuval").setAttribute("aria-label", "Davet salonu: " + secim.davetli + " davetli, " + bul(A.isiklar, secim.isik).ad.toLocaleLowerCase("tr-TR") + " ışık, " + bul(A.duzenler, secim.duzen).ad.toLocaleLowerCase("tr-TR") + " düzen");
  }

  salon.ayarla({ davetli: secim.davetli, masaBasi: A.davetli.masaBasi, isik: secim.isik, duzen: secim.duzen, cicek: secim.cicek });

  kaydir.addEventListener("input", function () {
    secim.davetli = +kaydir.value;
    salon.ayarla({ davetli: secim.davetli });
    sahneYaz(); mesajYaz();
  });
  $("pano").addEventListener("change", function (e) {
    var i = e.target;
    if (i.type !== "radio") return;
    secim[i.name] = i.value;
    var d = {}; d[i.name] = i.value;
    salon.ayarla(d);
    sahneYaz(); mesajYaz();
  });
  var sekmeler = document.querySelectorAll("[data-sekme]");
  sekmeler.forEach(function (b) {
    b.addEventListener("click", function () {
      sekmeler.forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      document.querySelectorAll("[data-grup]").forEach(function (f) { f.classList.toggle("acik", f.dataset.grup === b.dataset.sekme); });
    });
  });
  $("kis").addEventListener("click", function () {
    var acik = this.getAttribute("aria-pressed") !== "true";
    this.setAttribute("aria-pressed", acik);
    $("kis-yazi").textContent = acik ? "Işıkları aç" : "Işıkları kıs";
    $("sahne").classList.toggle("dans", acik);
    salon.ayarla({ kis: acik });
  });

  /* ---------- Tarih ve mesaj ---------- */
  var AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  var simdi = new Date();
  function iki(n) { return (n < 10 ? "0" : "") + n; }
  var bugun = simdi.getFullYear() + "-" + iki(simdi.getMonth() + 1) + "-" + iki(simdi.getDate());
  var aylar = "";
  for (var i = 0; i < 24; i++) {
    var d = new Date(simdi.getFullYear(), simdi.getMonth() + i, 1);
    var m = AYLAR[d.getMonth()] + " " + d.getFullYear();
    aylar += '<option value="' + m + '">' + m + "</option>";
  }
  $("ay").innerHTML = '<option value="">Ay seçin</option>' + aylar;
  $("gun").min = bugun;

  function tarih() {
    var g = $("gun").value;
    if (g && g >= bugun) {
      var p = g.split("-");
      return +p[2] + " " + AYLAR[+p[1] - 1] + " " + p[0];
    }
    return $("ay").value;
  }
  function alanUyari() {
    var alan = A.alanlar[$("alan").value];
    return alan && secim.davetli > alan.kisi ? alan.ad + " " + alan.kisi + " kişi alır. " + secim.davetli + " davetli için " + A.alanlar.salon.ad + "'u seçin ya da sayıyı azaltın." : "";
  }
  function mesaj() {
    var alan = A.alanlar[$("alan").value], isim = $("isim").value.trim();
    var kucuk = function (s) { return s.toLocaleLowerCase("tr-TR"); };
    return "Merhaba " + A.ad + (isim ? ", ben " + isim : "") + ". " + secim.tur + " için " + (tarih() || "(tarih seçilmedi)") + " uygun mu?\n" +
      "Davetli: " + secim.davetli + (alan ? ", alan: " + alan.ad : "") + "\n" +
      "Işık: " + kucuk(bul(A.isiklar, secim.isik).ad) + ", düzen: " + kucuk(bul(A.duzenler, secim.duzen).ad) + "\n" +
      "Çiçek: " + kucuk(bul(A.cicekler, secim.cicek).ad);
  }
  function mesajYaz() {
    $("mesaj").textContent = mesaj();
    $("dv-tur").textContent = secim.tur;
    $("dv-tarih").textContent = tarih() || "Tarihinizi seçin";
    $("dv-ayrinti").textContent = secim.davetli + " davetli, " + bul(A.isiklar, secim.isik).ad.toLocaleLowerCase("tr-TR") + " ışıkta";
    document.querySelector(".davetiye").dataset.isik = secim.isik;
    var u = alanUyari(), kutu = $("uyari");
    if (u) { kutu.textContent = u; kutu.hidden = false; }
    else if (!kutu.dataset.tarih || tarih()) { kutu.hidden = true; delete kutu.dataset.tarih; }
  }
  $("form").addEventListener("input", function (e) {
    if (e.target.name === "tur") secim.tur = e.target.value;
    if (e.target.id === "gun" && e.target.value) {
      var p = e.target.value.split("-"), m = AYLAR[+p[1] - 1] + " " + p[0];
      $("ay").value = m;
    }
    if (e.target.id === "ay") $("gun").value = "";
    mesajYaz();
  });
  $("form").addEventListener("change", mesajYaz);
  $("form").addEventListener("submit", function (e) {
    e.preventDefault();
    var g = $("gun").value, kutu = $("uyari");
    var hata = g && g < bugun ? "Seçtiğiniz gün geçmişte kaldı. İleri bir gün seçin." : !tarih() ? "Önce bir ay ya da gün seçin." : alanUyari();
    if (hata) {
      kutu.textContent = hata; kutu.hidden = false; kutu.dataset.tarih = "1";
      $(tarih() ? (alanUyari() ? "alan" : "gun") : "ay").focus();
      return;
    }
    Sablon.whatsapp(mesaj());
  });
  $("kopyala").addEventListener("click", function () {
    var olmadi = function () { Sablon.soyle("Kopyalanamadı. Mesajı elle seçip kopyalayabilirsiniz."); };
    if (!navigator.clipboard) return olmadi();
    navigator.clipboard.writeText(mesaj()).then(function () { Sablon.soyle("Mesaj kopyalandı."); }, olmadi);
  });

  /* ---------- Listeler ---------- */
  $("akis-listesi").innerHTML = A.akis.map(function (a) {
    return "<li><div><time>" + esc(a.saat) + "</time><h3>" + esc(a.baslik) + "</h3><p>" + esc(a.metin) + "</p></div></li>";
  }).join("");
  function liste(l) { return l.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join(""); }
  $("paket-salonla").innerHTML = liste(A.paket.salonla);
  $("paket-ek").innerHTML = liste(A.paket.isterseniz);
  $("soru-listesi").innerHTML = A.sorular.map(function (s) {
    return "<details><summary>" + esc(s[0]) + "</summary><p>" + esc(s[1]) + "</p></details>";
  }).join("");
  $("yol-listesi").innerHTML = A.yol.map(function (y) { return "<dt>" + esc(y[0]) + "</dt><dd>" + esc(y[1]) + "</dd>"; }).join("");
  $("saatler").innerHTML = A.saatler.map(function (s) { return "<li><span>" + esc(s.gun) + "</span><span>" + esc(s.saat) + "</span></li>"; }).join("");

  /* ---------- Salon ve avlu çizimleri ---------- */
  function rnd(t) { return function () { t = (t * 16807) % 2147483647; return (t - 1) / 2147483646; }; }
  function n(v) { return Math.round(v * 10) / 10; }
  function daire(x, y, r, d, ek) { return '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(r) + '" fill="' + d + '"' + (ek || "") + "/>"; }
  function elips(x, y, rx, ry, d) { return '<ellipse cx="' + n(x) + '" cy="' + n(y) + '" rx="' + n(rx) + '" ry="' + n(ry) + '" fill="' + d + '"/>'; }
  function yol(d, dolgu, ek) { return '<path d="' + d + '" fill="' + dolgu + '"' + (ek || "") + "/>"; }
  function gecis(id, duraklar, yatay) {
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (yatay ? 1 : 0) + '" y2="' + (yatay ? 0 : 1) + '">' + duraklar.map(function (d) { return '<stop offset="' + d[0] + '" stop-color="' + d[1] + '"/>'; }).join("") + "</linearGradient>";
  }
  function hale(id, renk) { return '<radialGradient id="' + id + '"><stop offset="0" stop-color="' + renk + '" stop-opacity="1"/><stop offset=".3" stop-color="' + renk + '" stop-opacity=".45"/><stop offset="1" stop-color="' + renk + '" stop-opacity="0"/></radialGradient>'; }
  function masa(x, y, k, id) {
    var s = elips(x, y + 34 * k, 52 * k, 12 * k, "rgba(0,0,0,.35)"), i;
    function iskemle(dx, dy) {
      return '<path d="M' + n(x + dx - 9 * k) + " " + n(y + dy) + "v" + n(-34 * k) + "q" + n(9 * k) + " " + n(-8 * k) + " " + n(18 * k) + " 0v" + n(34 * k) + "M" + n(x + dx) + " " + n(y + dy - 16 * k) + "v" + n(-22 * k) + '" fill="none" stroke="#d3a55a" stroke-width="' + n(2.4 * k) + '"/>';
    }
    s += iskemle(-24 * k, 14 * k) + iskemle(22 * k, 14 * k);
    s += yol("M" + n(x - 38 * k) + " " + n(y) + "L" + n(x - 41 * k) + " " + n(y + 32 * k) + "Q" + n(x) + " " + n(y + 46 * k) + " " + n(x + 41 * k) + " " + n(y + 32 * k) + "L" + n(x + 38 * k) + " " + n(y) + "Z", "url(#" + id + ")");
    s += elips(x, y, 38 * k, 10 * k, "#fff8ea");
    s += '<path d="M' + n(x) + " " + n(y) + "v" + n(-24 * k) + '" stroke="#d3a55a" stroke-width="' + n(2.5 * k) + '"/>';
    for (i = 0; i < 9; i++) s += daire(x + Math.cos(i * 2.4) * 10 * k * (i / 9 + .3), y - 28 * k + Math.sin(i * 2.4) * 6 * k, 4.6 * k, i % 3 ? "#fff6e4" : "#e8b7b0");
    [-18, 17].forEach(function (dx) { s += '<rect x="' + n(x + dx * k) + '" y="' + n(y - 12 * k) + '" width="' + n(2.6 * k) + '" height="' + n(12 * k) + '" fill="#fbeccc"/>' + daire(x + (dx + 1.3) * k, y - 15 * k, 11 * k, "url(#" + id + "h)") + daire(x + (dx + 1.3) * k, y - 15 * k, 2 * k, "#fff3cf"); });
    return s + iskemle(0, 46 * k);
  }
  function dizi(x1, y1, x2, y2, sarkma, adet, id) {
    var s = '<path d="M' + x1 + " " + y1 + "Q" + (x1 + x2) / 2 + " " + ((y1 + y2) / 2 + sarkma * 2) + " " + x2 + " " + y2 + '" fill="none" stroke="#1a0d0c" stroke-width="1.4"/>';
    for (var i = 1; i < adet; i++) {
      var t = i / adet, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t + 4 * sarkma * t * (1 - t);
      s += daire(x, y + 5, 14, "url(#" + id + "h)") + daire(x, y + 5, 3, "#fff2c8");
    }
    return s;
  }

  function avluCiz() {
    var r = rnd(31), i, x;
    var s = "<defs>" + gecis("av-gok", [[0, "#2b1d3a"], [.42, "#7c3550"], [.72, "#d97a57"], [1, "#f4bd7c"]]) +
      gecis("av-duvar", [[0, "#b98a63"], [1, "#5d3a2c"]]) + gecis("av-yer", [[0, "#7a5140"], [1, "#2a1614"]]) +
      gecis("av-m", [[0, "#8d6a4c"], [.35, "#f6e8cf"], [1, "#8a6343"]], true) + hale("av-mh", "#ffd585") + "</defs>";
    s += '<rect width="1200" height="560" fill="url(#av-gok)"/>';
    for (i = 0; i < 60; i++) s += daire(r() * 1200, r() * 170, r() * 1.3 + .3, "#fff4df", ' opacity=".7"');
    s += yol("M0 250L170 170L300 232L460 150L640 240L800 176L960 236L1090 160L1200 215V300H0Z", "#5a2a42", ' opacity=".75"');
    /* taş duvar ve kemerler */
    s += '<rect y="232" width="1200" height="168" fill="url(#av-duvar)"/>';
    for (i = 0; i < 240; i++) s += '<rect x="' + n(r() * 1180) + '" y="' + n(236 + Math.floor(r() * 9) * 18) + '" width="' + n(24 + r() * 26) + '" height="15" rx="3" fill="' + (i % 2 ? "#e0b58a" : "#2f1a14") + '" opacity=".16"/>';
    s += '<rect y="226" width="1200" height="12" fill="#d9ad80"/>';
    for (i = 0; i < 9; i++) {
      x = 40 + i * 132;
      s += yol("M" + x + " 400V316a42 46 0 0184 0v84z", "#2a1210");
      s += yol("M" + (x + 6) + " 400V318a36 40 0 0172 0v82z", "url(#av-mh)", ' opacity=".9"');
      s += yol("M" + (x - 4) + " 400V316a46 50 0 0192 0v84", "none", ' stroke="#e6bd8e" stroke-width="7"');
      s += daire(x + 108, 312, 34, "url(#av-mh)") + '<rect x="' + (x + 104) + '" y="304" width="8" height="14" rx="2" fill="#ffe9ad"/>';
    }
    s += '<rect y="398" width="1200" height="162" fill="url(#av-yer)"/>';
    for (i = 1; i < 8; i++) s += '<path d="M0 ' + n(398 + i * i * 3.3) + 'H1200" stroke="#000" opacity=".18"/>';
    for (i = -12; i <= 12; i++) s += '<path d="M' + (600 + i * 58) + " 398L" + (600 + i * 150) + ' 560" stroke="#000" opacity=".16"/>';
    /* havuz */
    s += elips(600, 442, 112, 30, "#d9ad80") + elips(600, 438, 100, 24, "#27455a") + elips(600, 440, 70, 12, "#f0a56e") +
      yol("M590 438v-52h20v52z", "#c89a70") + elips(600, 386, 40, 10, "#e6bd8e") + daire(600, 370, 50, "url(#av-mh)") +
      yol("M600 372q-30 -6 -36 46M600 372q30 -6 36 46M600 372q-10 -20 -18 40M600 372q10 -20 18 40", "none", ' stroke="#dff0f5" stroke-width="1.6" opacity=".75"');
    /* çınarlar */
    [[150, 1], [1050, -1]].forEach(function (a) {
      var cx = a[0], k = a[1], j;
      s += yol("M" + (cx - 14) + " 470C" + (cx - 6) + " 380 " + (cx - 20) + " 300 " + (cx - 6) + " 220L" + (cx + 8) + " 220C" + (cx + 2) + " 300 " + (cx + 14) + " 390 " + (cx + 18) + " 470Z", "#2c1712");
      s += '<path d="M' + cx + " 300q" + (-30 * k) + " -50 " + (-90 * k) + " -80M" + cx + " 270q" + (34 * k) + " -50 " + (100 * k) + " -70M" + cx + ' 240V130" stroke="#2c1712" stroke-width="10" fill="none" stroke-linecap="round"/>';
      for (j = 0; j < 190; j++) {
        var an = r() * 6.283, d = Math.sqrt(r());
        s += daire(cx + Math.cos(an) * d * 165, 160 + Math.sin(an) * d * 108, 9 + r() * 15, ["#1f3a26", "#2e5233", "#173022", "#4a6a38"][j % 4], ' opacity=".94"');
      }
    });
    s += dizi(150, 180, 600, 130, 70, 17, "av-m") + dizi(600, 130, 1050, 180, 70, 17, "av-m") + dizi(150, 250, 1050, 250, 62, 30, "av-m");
    s += '<path d="M600 130V0" stroke="#1a0d0c"/>';
    [[260, 428, .8], [410, 412, .62], [790, 412, .62], [940, 428, .8], [130, 486, 1.15], [350, 500, 1.2], [850, 500, 1.2], [1070, 486, 1.15], [500, 402, .48], [700, 402, .48]]
      .sort(function (a, b) { return a[1] - b[1]; }).forEach(function (m) { s += masa(m[0], m[1], m[2], "av-m"); });
    return s.replace(/url\(#av-mh\)/g, "url(#av-mh)").replace(/url\(#av-mh\)h/g, "url(#av-mh)");
  }

  function salonCiz() {
    var r = rnd(77), i, x;
    var s = "<defs>" + gecis("sl-duvar", [[0, "#1d050a"], [.55, "#66172a"], [1, "#35090f"]]) +
      gecis("sl-perde", [[0, "#2a060c"], [.45, "#9b2c3f"], [1, "#2a060c"]], true) + gecis("sl-yer", [[0, "#6b3520"], [1, "#1c0a08"]]) +
      gecis("sl-m", [[0, "#8d6a4c"], [.35, "#f6e8cf"], [1, "#8a6343"]], true) + hale("sl-mh", "#ffd585") + "</defs>";
    s += '<rect width="1200" height="560" fill="url(#sl-duvar)"/>';
    for (i = 0; i < 24; i++) s += '<rect x="' + i * 50 + '" y="60" width="50" height="330" fill="url(#sl-perde)"/>';
    s += '<rect width="1200" height="66" fill="#16040a"/><rect y="64" width="1200" height="7" fill="#d3a55a"/>';
    [130, 350, 850, 1070].forEach(function (c) {
      s += yol("M" + (c - 62) + " 390V220a62 70 0 01124 0v170z", "#1c0509") + yol("M" + (c - 54) + " 390V222a54 62 0 01108 0v168z", "url(#sl-mh)", ' opacity=".75"') +
        yol("M" + (c - 62) + " 390V220a62 70 0 01124 0v170", "none", ' stroke="#d3a55a" stroke-width="5"') +
        yol("M" + (c - 60) + " 160h54q-4 100 -46 150l6 80h-14z", "#8a2134") + yol("M" + (c + 60) + " 160h-54q4 100 46 150l-6 80h14z", "#8a2134");
    });
    s += yol("M470 392V240a130 130 0 01260 0v152z", "#2c0a10") + yol("M470 392V240a130 130 0 01260 0v152z", "url(#sl-mh)");
    for (x = 488; x < 720; x += 15) {
      var ust = 240 - Math.sqrt(Math.max(0, 130 * 130 - (x - 600) * (x - 600))) + 12;
      for (var y = ust; y < 380; y += 12 + r() * 9) s += daire(x, y, 1.6 + r(), "#fff3d4");
    }
    s += yol("M470 392V240a130 130 0 01260 0v152", "none", ' stroke="#e9c679" stroke-width="10"');
    for (i = 0; i <= 90; i++) {
      var a = Math.PI + i / 90 * Math.PI, yan = Math.abs(Math.cos(a));
      var fx = 600 + Math.cos(a) * 132 + (r() - .5) * 14, fy = 240 + Math.sin(a) * 132 + (r() - .5) * 14;
      s += daire(fx, fy, 7 + yan * 6 + r() * 5, ["#2f5a3a", "#fff6e4", "#f0dfc0", "#44704a"][i % 4]);
    }
    s += '<rect x="420" y="378" width="360" height="26" fill="#2a080e"/><rect x="420" y="376" width="360" height="4" fill="#e9c679"/>';
    s += '<rect x="540" y="342" width="120" height="36" fill="url(#sl-m)"/>';
    for (i = 0; i < 16; i++) s += daire(548 + i * 7, 342 + (i % 3), 6, i % 2 ? "#fff6e4" : "#e8b7b0");
    s += '<rect y="404" width="1200" height="156" fill="url(#sl-yer)"/>';
    for (i = -10; i <= 10; i++) s += '<path d="M' + (600 + i * 70) + " 404L" + (600 + i * 170) + ' 560" stroke="#fff" opacity=".07"/>';
    s += yol("M560 404H640L730 560H470Z", "#eddcbc") + elips(600, 440, 130, 26, "#f7ead0") + elips(600, 440, 130, 26, "url(#sl-mh)");
    [130, 350, 600, 850, 1070].forEach(function (c) { s += elips(c, 480, 26, 90, "url(#sl-mh)"); });
    [[240, 66, 1], [600, 40, 1.35], [960, 66, 1]].forEach(function (c) {
      var cx = c[0], k = c[2], alt = c[1] + 70 * k;
      s += '<path d="M' + cx + " 0V" + alt + '" stroke="#d3a55a" stroke-width="3"/>' + daire(cx, alt, 120 * k, "url(#sl-mh)", ' opacity=".8"');
      [-70, -46, -23, 0, 23, 46, 70].forEach(function (dx) {
        var ay = alt + (1 - Math.pow(dx / 70, 2)) * 18 * k;
        s += yol("M" + cx + " " + n(alt - 20 * k) + "Q" + n(cx + dx * k * .3) + " " + n(ay + 34 * k) + " " + n(cx + dx * k) + " " + n(ay), "none", ' stroke="#e9c679" stroke-width="2"') +
          '<rect x="' + n(cx + dx * k - 2) + '" y="' + n(ay - 12) + '" width="4" height="12" fill="#fbeccc"/>' + daire(cx + dx * k, ay - 16, 3, "#fff7da");
        for (var j = 1; j < 4; j++) s += daire(cx + dx * k, ay + j * 8, 1.8, "#fff1d0");
      });
    });
    [[350, 430, .66], [850, 430, .66], [200, 462, .9], [1000, 462, .9], [390, 500, 1.15], [810, 500, 1.15], [90, 505, 1.2], [1110, 505, 1.2]]
      .forEach(function (m) { s += masa(m[0], m[1], m[2], "sl-m"); });
    return s;
  }

  /* masa() mum halesi için "<kimlik>h" kullanır */
  function duzelt(s, on) { return s.split("url(#" + on + "-mh)").join("url(#" + on + "-mh)").replace(new RegExp('url\\(#' + on + '-mh\\)h', "g"), "url(#" + on + "-mh)"); }

  var CIZIM = { avlu: avluCiz, salon: salonCiz };
  var ALT = { avlu: "Akşam vakti taş kemerli avlu, ışık dizileri, iki çınar ve süslenmiş masalar", salon: "Avizeli, bordo perdeli kapalı salon, çiçekli sahne kemeri ve masalar" };
  $("salon-listesi").innerHTML = A.salonlar.map(function (sl) {
    return '<article class="mekan mekan-' + sl.id + '">' +
      '<div class="mekan-resim"><svg viewBox="0 0 1200 560" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + esc(ALT[sl.id]) + '">' + duzelt(CIZIM[sl.id](), sl.id === "avlu" ? "av" : "sl") + "</svg></div>" +
      '<div class="mekan-yazi"><h3>' + esc(sl.ad) + '</h3><p class="mekan-tur">' + esc(sl.tur) + "</p><p>" + esc(sl.metin) + "</p><dl>" +
      sl.ozellik.map(function (o) { return "<div><dt>" + esc(o[0]) + "</dt><dd>" + esc(o[1]) + "</dd></div>"; }).join("") + "</dl></div></article>";
  }).join("");

  /* ---------- Kroki ---------- */
  (function () {
    var r = rnd(5), i;
    var s = '<rect width="600" height="460" fill="#2b0a11"/>';
    for (i = 0; i < 46; i++) s += daire(r() * 600, r() * 370, 8 + r() * 14, i % 2 ? "#1f3b29" : "#2b4a30", ' opacity=".8"');
    s += '<rect y="392" width="600" height="52" fill="#120307"/><path d="M0 418H600" stroke="#e9cf9b" stroke-width="3" stroke-dasharray="18 14"/>';
    s += '<rect x="262" y="300" width="76" height="92" fill="#8b6a52"/>';
    s += '<rect x="70" y="40" width="460" height="92" rx="6" fill="#57222c" stroke="#e9cf9b" stroke-dasharray="7 6"/>';
    for (i = 0; i < 20; i++) s += '<rect x="' + (88 + (i % 10) * 43) + '" y="' + (54 + Math.floor(i / 10) * 36) + '" width="27" height="16" rx="5" fill="#d8c3a0" opacity=".55"/>';
    s += '<rect x="60" y="152" width="236" height="150" rx="6" fill="#a9805d"/><circle cx="178" cy="228" r="24" fill="#31566b" stroke="#f0d9b5" stroke-width="6"/>';
    [[92, 182], [262, 182], [92, 274], [262, 274], [178, 172], [178, 284]].forEach(function (m) { s += daire(m[0], m[1], 11, "#f6e8cf"); });
    s += '<rect x="312" y="152" width="228" height="150" rx="6" fill="#8b2033" stroke="#e9cf9b" stroke-width="3"/><circle cx="426" cy="200" r="28" fill="#f3e3c3"/>';
    [342, 382, 470, 510].forEach(function (x) { [186, 232, 276].forEach(function (y) { s += daire(x, y, 9, "#f6e8cf"); }); });
    s += yol("M262 392V356a38 38 0 0176 0v36", "none", ' stroke="#e9cf9b" stroke-width="10"');
    function yazi(x, y, t, renk) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" fill="' + (renk || "#fff6e6") + '" stroke="#2b0a11" stroke-width="6" paint-order="stroke" font-size="21" font-weight="600">' + t + "</text>"; }
    s += yazi(300, 98, "Otopark") + yazi(178, 236, "Taş Avlu") + yazi(426, 256, "Sedir Salon") + yazi(300, 376, "Giriş") + yazi(300, 453, "Deneme Caddesi", "#e9cf9b");
    $("kroki").innerHTML = s;
  })();

  sahneYaz();
  mesajYaz();
  salon.kur();
})();
