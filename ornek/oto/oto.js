/* Araba sesleri: beş ses tarayıcıda üretilir (Web Audio), ses dosyası yok.
   Ses yalnız ziyaretçi bir tuşa basınca çalar ve üç saniyede biter. */
(function () {
  "use strict";
  var SURE = 2.8;
  var SES = [
    { id: "motor", ad: "Tık tık tık", ne: "Motordan, gaza bastıkça hızlanıyor", tani: "Motor yağı azalmış ya da supap ayarı kaçmış olabilir", yol: "Önce yağa bak", d: "dikkat",
      soyle: "Ustaya söyle: soğukken mi başlıyor, ısınınca kesiliyor mu? Yağ lambası yanıyorsa motoru hemen kapat." },
    { id: "kayis", ad: "Cıyaklama", ne: "Sabah ilk çalıştırınca", tani: "V kayışı gevşemiş ya da kurumuş olabilir", yol: "Sürebilirsin, erteleme", d: "olur",
      soyle: "Ustaya söyle: yağmurlu havada artıyor mu, direksiyonu sonuna kadar çevirince ses çıkıyor mu?" },
    { id: "fren", ad: "Metal sürtme", ne: "Frene basınca", tani: "Fren balatası bitmiş, metal diske sürtüyor olabilir", yol: "Sürme, bizi ara", d: "dur",
      soyle: "Ustaya söyle: hangi tekerden geliyor, fren pedalı titriyor mu?" },
    { id: "yay", ad: "Tok tok", ne: "Çukurdan ve kasisten geçerken", tani: "Amortisör takozu ya da rotil boşluk yapmış olabilir", yol: "Yavaş sür, bu hafta getir", d: "dikkat",
      soyle: "Ustaya söyle: önden mi arkadan mı geliyor, araba bir yana çekiyor mu?" },
    { id: "egzoz", ad: "Hırıltı", ne: "Alttan, eskisinden daha gürültülü", tani: "Egzoz borusu ya da susturucu delinmiş olabilir", yol: "Camı aç, bu hafta getir", d: "dikkat",
      soyle: "Ustaya söyle: içeride egzoz kokusu var mı? Koku varsa araçta bekleme." },
  ];
  var sesler = document.getElementById("sesler");
  var sonuc = document.getElementById("sonuc");
  var tuval = document.getElementById("dalga");
  var araba = document.getElementById("araba");
  if (!sesler || !sonuc || !tuval || !araba) return;
  var c2 = tuval.getContext("2d");
  var hareketsiz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ctx = null;
  var calan = null;
  var kare = 0;
  var bitis = 0;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  /* --- Sesin kendisi: örnekler tek tek hesaplanır, hem çalınır hem çizilir --- */
  function uret(id, hz) {
    var n = Math.floor(SURE * hz);
    var a = new Float32Array(n);
    var alt = 0;
    var bant = 0;
    var tohum = 7;
    function gurultu() {
      tohum = (tohum * 16807) % 2147483647;
      return (tohum / 1073741823.5) - 1;
    }
    var vurus = [0.15, 0.32, 0.95, 1.6, 1.74, 2.3];
    var faz = 0;
    for (var i = 0; i < n; i++) {
      var t = i / hz;
      var g = gurultu();
      var v = 0;
      if (id === "motor") {
        // Hızlanan kısa metal vuruşları + alttan motor
        faz += (9 + 6 * Math.sin((t / SURE) * Math.PI)) / hz;
        var k = (faz % 1) * 0.09;
        v = Math.exp(-k * 300) * (0.6 * Math.sin(k * 2 * Math.PI * 2600) + 0.5 * g);
        alt += (g - alt) * 0.015;
        v += alt * 0.9;
      } else if (id === "kayis") {
        faz += (1480 + 60 * Math.sin(t * 38) + 170 * Math.min(1, t * 2)) / hz;
        var s = faz % 1;
        v = (Math.sin(faz * 2 * Math.PI) * 0.5 + (s * 2 - 1) * 0.22) * (0.75 + 0.25 * Math.sin(t * 2 * Math.PI * 11));
        v *= 0.55;
      } else if (id === "fren") {
        // Gürültü, dar bir bantta; tekerlek döndükçe artıp azalır ve yavaşlar
        var f = 2 * Math.sin((Math.PI * 3100) / hz);
        bant += f * (g - alt - 0.12 * bant);
        alt += f * bant;
        faz += (4.2 - 1.15 * t) / hz;
        v = bant * 0.33 * (0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(faz * 2 * Math.PI), 2));
      } else if (id === "yay") {
        for (var j = 0; j < vurus.length; j++) {
          var d = t - vurus[j];
          if (d > 0 && d < 0.3) v += Math.exp(-d * 26) * Math.sin(2 * Math.PI * (150 - 180 * d) * d) * 0.95 + Math.exp(-d * 150) * g * 0.35;
        }
      } else {
        faz += (31 + 5 * Math.sin(t * 2.2)) / hz;
        alt += (g - alt) * 0.09;
        v = (alt * 1.5 + Math.sin(faz * 2 * Math.PI * 2) * 0.35) * (0.35 + 0.65 * Math.pow(1 - (faz % 1), 2)) * 1.25;
      }
      var zarf = Math.min(1, t / 0.03, (SURE - t) / 0.25);
      a[i] = Math.max(-1, Math.min(1, v)) * zarf * 0.55;
    }
    return a;
  }

  /* --- Dalga çizimi: çalınan yer sarı --- */
  function dalga(a, oran) {
    var W = tuval.width;
    var H = tuval.height;
    c2.clearRect(0, 0, W, H);
    var adet = 110;
    for (var i = 0; i < adet; i++) {
      var ust = 0;
      if (a) for (var j = Math.floor((i / adet) * a.length); j < ((i + 1) / adet) * a.length; j += 9) ust = Math.max(ust, Math.abs(a[j]));
      var h = Math.max(4, Math.min(1, ust * 1.7) * H);
      c2.fillStyle = i / adet < oran ? "#ffd23c" : "#4d6172";
      c2.fillRect((i * W) / adet, (H - h) / 2, W / adet - 3, h);
    }
  }

  function dur() {
    cancelAnimationFrame(kare);
    clearTimeout(bitis);
    if (calan) {
      try { calan.stop(); } catch (e) { /* zaten bitti */ }
      calan = null;
    }
    araba.querySelectorAll(".parca").forEach(function (p) { p.classList.remove("is-on"); });
  }

  function sec(i, cal) {
    var s = SES[i];
    dur();
    dugmeler.forEach(function (b, n) { b.setAttribute("aria-pressed", String(n === i && cal)); });
    sonuc.textContent = "";
    var yol = el("span", "yol", s.yol);
    yol.setAttribute("data-d", s.d);
    sonuc.appendChild(el("h3", "", s.tani));
    var p = el("p");
    p.appendChild(yol);
    sonuc.appendChild(p);
    sonuc.appendChild(el("p", "", s.soyle));

    var AC = window.AudioContext || window.webkitAudioContext;
    if (!ctx && AC) {
      // iPhone sessiz moddayken de çalsın (destekleyen tarayıcılarda)
      if (navigator.audioSession) navigator.audioSession.type = "playback";
      ctx = new AC();
    }
    var hz = ctx ? ctx.sampleRate : 44100;
    var a = s.veri || (s.veri = uret(s.id, hz));
    var parca = araba.querySelector('[data-ses="' + s.id + '"]');
    parca.classList.add("is-on");
    if (ctx) {
      ctx.resume();
      var buf = ctx.createBuffer(1, a.length, hz);
      buf.getChannelData(0).set(a);
      calan = ctx.createBufferSource();
      calan.buffer = buf;
      calan.connect(ctx.destination);
      calan.start();
    }
    var bas = performance.now();
    function ciz() {
      var o = (performance.now() - bas) / 1000 / SURE;
      dalga(a, Math.min(1, o));
      if (o < 1) kare = requestAnimationFrame(ciz);
    }
    if (hareketsiz) dalga(a, 1);
    else ciz();
    bitis = setTimeout(function () {
      dur();
      dalga(a, 1);
      parca.classList.add("is-on");
      parca.style.animation = "none";
      setTimeout(function () { parca.style.animation = ""; if (!calan) parca.classList.remove("is-on"); }, 1600);
    }, SURE * 1000);
  }

  var dugmeler = SES.map(function (s, i) {
    var b = el("button");
    b.type = "button";
    b.setAttribute("aria-pressed", "false");
    b.appendChild(el("b", "", s.ad));
    b.appendChild(el("span", "", s.ne));
    b.addEventListener("click", function () { sec(i, true); });
    sesler.appendChild(b);
    return b;
  });
  araba.addEventListener("click", function (e) {
    var p = e.target.closest(".parca");
    if (!p) return;
    SES.forEach(function (s, i) { if (s.id === p.getAttribute("data-ses")) sec(i, true); });
  });

  dalga(null, 0);
  sonuc.appendChild(el("h3", "", "Bir sese bas, dinle"));
  sonuc.appendChild(el("p", "", "Arabada hangi parçanın ses çıkardığını, sürmeye devam edip edemeyeceğini ve ustaya ne diyeceğini gösterelim."));
})();
