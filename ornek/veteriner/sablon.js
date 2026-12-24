/* "Kim hasta?": tür seçimi, fotoğrafta dokunulan bölge, gözlemler ve randevu mesajı; altındaki bölümler. */
(function () {
  "use strict";
  var A = window.AYAR, esc = Sablon.esc;
  var $ = function (id) { return document.getElementById(id); };
  var azHareket = window.matchMedia("(prefers-reduced-motion: reduce)");
  var sahne = $("sahne"), kadraj = $("kadraj"), studyo = $("kim"), form = $("form");

  var durum = { tur: A.turler[0], bolge: null, secilen: {} };

  /* ---------- Sahne ---------- */
  $("turler").innerHTML = A.turler.map(function (t, i) {
    return '<label><input type="radio" name="tur" value="' + i + '"' + (i ? "" : " checked") + "><span>" + esc(t.ad) + "</span></label>";
  }).join("");

  /* Diğer türlerin fotoğrafı ilk ekran bittikten sonra iner, seçince beklenmez */
  function fotoEkle(i) {
    var t = A.turler[i], kap = $("hayvan");
    if (!i || kap.querySelector('[data-tur="' + i + '"]')) return;
    var im = new Image();
    im.setAttribute("data-tur", i);
    im.alt = t.alt;
    im.width = 1200; im.height = 1500;
    im.sizes = "(max-width: 759px) 100vw, 700px";
    im.srcset = t.fotoKucuk + " 700w, " + t.foto + " 1200w";
    im.src = t.foto;
    im.setAttribute("aria-hidden", "true");
    kap.appendChild(im);
  }
  $("hayvan").firstElementChild.setAttribute("data-tur", 0);
  window.addEventListener("load", function () { A.turler.forEach(function (t, i) { fotoEkle(i); }); });

  function sahneKur(i) {
    var t = durum.tur;
    fotoEkle(i);
    [].forEach.call($("hayvan").children, function (im) {
      var acik = +im.getAttribute("data-tur") === i;
      if (acik) void im.offsetWidth;
      im.classList.toggle("acik", acik);
      if (acik) im.removeAttribute("aria-hidden"); else im.setAttribute("aria-hidden", "true");
    });
    studyo.style.setProperty("--zemin", t.zemin);
    studyo.style.setProperty("--isik", t.isik);
    $("isaretler").innerHTML = t.bolgeler.filter(function (b) { return b.yer; }).map(function (b) {
      return '<button type="button" tabindex="-1" data-bolge="' + b.kod + '" style="left:' + b.yer[0] + "%;top:" + b.yer[1] + '%"><i></i><span>' + esc(b.ad) + "</span></button>";
    }).join("");
    $("bolgeler").innerHTML = t.bolgeler.map(function (b) {
      return '<button type="button" data-bolge="' + b.kod + '" aria-pressed="false">' + esc(b.ad) + "</button>";
    }).join("");
    $("isim").placeholder = "Örneğin " + t.ornekAd;
    yaklas(null);
  }

  /* Kadraj seçilen yere yaklaşır. Fotoğrafın kenarı görünmesin diye kayma sınırlanır. */
  function yaklas(yer) {
    if (!yer) { kadraj.style.transform = ""; kadraj.style.setProperty("--ters", 1); return; }
    var s = window.innerWidth < 760 ? 1.3 : 1.34;
    var k = yer.map(function (p) {
      var hedef = p + (50 - p) * 0.55;
      return Math.max(100 - 100 * s, Math.min(0, hedef - s * p));
    });
    kadraj.style.transform = "translate(" + k[0].toFixed(2) + "%," + k[1].toFixed(2) + "%) scale(" + s + ")";
    kadraj.style.setProperty("--ters", (1 / s).toFixed(4));
  }

  function bolgeBul(kod) { return durum.tur.bolgeler.filter(function (b) { return b.kod === kod; })[0]; }

  function bolgeSec(kod) {
    durum.bolge = kod;
    yaklas(bolgeBul(kod).yer);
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
        d.innerHTML = esc(bolgeBul(k).ad) + (sayi(k) ? " <small>" + sayi(k) + '<span class="gizli"> seçim</span></small>' : "");
      }
    });
  }

  function gozlemYaz() {
    var b = durum.bolge && bolgeBul(durum.bolge);
    $("gozlem-baslik").textContent = b ? b.ad + ": ne fark ettiniz?" : "Neresi rahatsız?";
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
    var zaman = (deger("gun") + " " + deger("dilim")).trim();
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
    /* dar ekranda seçenekler fotoğrafın altında görünsün, fotoğraf da ekranda kalsın */
    if (window.innerWidth < 760) {
      var r = $("gozlemler").getBoundingClientRect();
      if (r.bottom > window.innerHeight) window.scrollBy({ top: Math.min(r.bottom - window.innerHeight + 16, sahne.getBoundingClientRect().top + sahne.offsetHeight * 0.45), behavior: azHareket.matches ? "instant" : "smooth" });
    }
  }
  $("isaretler").addEventListener("click", bolgeTikla);
  $("bolgeler").addEventListener("click", bolgeTikla);

  form.addEventListener("change", function (e) {
    if (e.target.name === "tur") turSec(+e.target.value);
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

  function turSec(i) {
    durum.tur = A.turler[i];
    durum.bolge = null;
    durum.secilen = {};
    sahneKur(i); gozlemYaz(); isaretle(); mesajYaz();
    takvimSec(durum.tur.kod);
  }

  /* ---------- Hizmet şeridi: açık olan genişler ---------- */
  var serit = $("hizmet-listesi");
  serit.innerHTML = A.hizmetler.map(function (h, i) {
    return '<article' + (i ? "" : ' class="acik"') + '><div class="serit-foto"><img src="' + esc(h.foto) + '" alt="' + esc(h.alt) + '" width="1100" height="880" loading="lazy"></div>' +
      '<h3><button type="button" aria-expanded="' + !i + '" aria-controls="hz-' + h.kod + '">' + esc(h.ad) + '</button></h3><div class="serit-metin" id="hz-' + h.kod + '"><p>' + esc(h.metin) + "</p><p><strong>" + esc(h.not) + "</strong></p></div></article>";
  }).join("");
  function seritAc(el) {
    [].forEach.call(serit.children, function (a) {
      a.classList.toggle("acik", a === el);
      a.querySelector("button").setAttribute("aria-expanded", a === el);
    });
  }
  serit.addEventListener("click", function (e) { var a = e.target.closest("article"); if (a) seritAc(a); });
  if (window.matchMedia("(hover: hover) and (min-width: 900px)").matches) {
    [].forEach.call(serit.children, function (a) { a.addEventListener("mouseenter", function () { seritAc(a); }); });
  }

  /* ---------- Yaş ---------- */
  var takvimTur = null;
  $("takvim-turler").innerHTML = A.turler.map(function (t) {
    return '<button type="button" data-tur="' + t.kod + '" aria-pressed="false">' + esc(t.ad) + "</button>";
  }).join("");

  function takvimBilgi() { return A.turler.filter(function (t) { return t.kod === takvimTur; })[0]; }

  function takvimSec(kod) {
    var ilk = takvimTur === null;
    takvimTur = kod;
    $("yas").max = A.yaslar[kod].length - 1;
    if (ilk) $("yas").value = 1;
    var yollar = takvimBilgi().yasFoto.filter(function (y, i, l) { return l.indexOf(y) === i; });
    $("yas-resim").innerHTML = yollar.map(function (y) { return '<img src="' + esc(y) + '" alt="" width="900" height="1125" loading="lazy">'; }).join("");
    $("takvim-turler").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-tur") === kod); });
    yasYaz();
  }
  function yasYaz() {
    var i = +$("yas").value, y = A.yaslar[takvimTur][i], t = takvimBilgi();
    $("yas-adi").textContent = y[1] + " " + t.ad.toLocaleLowerCase("tr-TR");
    $("yas-deger").textContent = y[0];
    $("yas").setAttribute("aria-valuetext", y[0]);
    $("yas-listesi").innerHTML = y[2].map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("");
    [].forEach.call($("yas-resim").children, function (im) { im.classList.toggle("acik", im.getAttribute("src") === t.yasFoto[i]); });
  }
  $("yas").addEventListener("input", yasYaz);
  $("takvim-turler").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) takvimSec(b.getAttribute("data-tur"));
  });

  /* ---------- İlk gelişte çanta ---------- */
  $("canta-listesi").innerHTML = A.canta.map(function (c) {
    return '<li><label><input type="checkbox"><i></i><span><b>' + esc(c[0]) + "</b>" + esc(c[1]) + "</span></label></li>";
  }).join("");
  function cantaYaz() {
    var toplam = A.canta.length, n = $("canta-listesi").querySelectorAll("input:checked").length;
    $("canta-durum").textContent = !n ? "Henüz bir şey işaretlemediniz." : n === toplam ? "Hepsi hazır. Görüşmek üzere!" : n + " şey hazır, " + (toplam - n) + " tane kaldı.";
  }
  $("canta-listesi").addEventListener("change", cantaYaz);
  cantaYaz();

  /* ---------- Hekimler ve saatler ---------- */
  var GUN = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
  var KISA = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
  var bugun = (new Date().getDay() + 6) % 7 + 1;

  $("hekim-listesi").innerHTML = A.hekimler.map(function (h) {
    var hafta = KISA.map(function (g, i) {
      var v = h.gunler.indexOf(i + 1) > -1;
      return '<li class="' + (v ? "var" : "yok") + '"><span aria-hidden="true">' + g + '</span><span class="gizli">' + GUN[i] + (v ? " klinikte" : " yok") + "</span></li>";
    }).join("");
    return '<li><img src="' + esc(h.foto) + '" alt="' + esc(h.ad) + '" width="1100" height="1100" loading="lazy"><div><h3>' + esc(h.ad) + "</h3><p>" + esc(h.metin) +
      '</p><ul class="hafta" aria-label="Klinikte olduğu günler">' + hafta + "</ul></div></li>";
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
  /* geri tuşuyla dönünce tarayıcı eski seçimi hatırlayabilir, sahne ona uyar */
  turSec(+(form.querySelector('input[name="tur"]:checked') || { value: 0 }).value);
})();
