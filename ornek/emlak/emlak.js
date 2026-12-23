/* Güneş planda: güneşin yeri Malatya'nın enlemi ve seçilen mevsime göre hesaplanır,
   her pencerenin camı yere yansıtılır. Pencere üstü 2,2 metre; salonunki yere kadar iner. */
(function () {
  "use strict";
  var RAD = Math.PI / 180;
  var ENLEM = 38.35 * RAD;
  var KAYMA = 180 - (38.31 / 15) * 60; // duvar saati ile güneş saati arasındaki dakika
  var M = 70; // planda 1 metre
  var PENCERE = [
    // oda numarası (clipPath), sol, sağ, duvarın y'si, dışarı yön, alt yükseklik, kanat
    { oda: 0, a: 1.2, b: 2.8, y: 0, dis: -1, alt: 1.0, kanat: 2 },
    { oda: 2, a: 8, b: 10.4, y: 0, dis: -1, alt: 0.9, kanat: 2 },
    { oda: 4, a: 1.2, b: 5, y: 8.8, dis: 1, alt: 0.05, kanat: 3 },
    { oda: 5, a: 7.8, b: 10.6, y: 8.8, dis: 1, alt: 0.9, kanat: 2 },
  ];
  var $ = function (id) { return document.getElementById(id); };
  var gun = $("gun");
  var kaydir = $("kaydir");
  var isik = $("isik");
  if (!gun || !kaydir || !isik) return;
  var cephe = 0;
  var egim = -23.44;

  function gunes(dk, eg) {
    var H = ((dk - KAYMA) / 60 - 12) * 15 * RAD;
    var d = eg * RAD;
    var yuk = Math.asin(Math.sin(ENLEM) * Math.sin(d) + Math.cos(ENLEM) * Math.cos(d) * Math.cos(H));
    // Güneyden batıya doğru artan yön açısı
    var yon = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(ENLEM) - Math.tan(d) * Math.cos(ENLEM));
    return { yuk: yuk, yon: yon };
  }
  function sinir(eg) {
    var yarim = (Math.acos(-Math.tan(ENLEM) * Math.tan(eg * RAD)) / RAD / 15) * 60;
    return [720 + KAYMA - yarim, 720 + KAYMA + yarim];
  }
  function yaz(dk) {
    dk = Math.round(dk / 5) * 5;
    return String(Math.floor(dk / 60)).padStart(2, "0") + "." + String(dk % 60).padStart(2, "0");
  }
  // Ön cephe (salon) hangi saatlerde güneş alıyor? 15 dakikadan kısa olanı saymayız.
  function aralik(cep, eg) {
    var s = sinir(eg);
    var liste = [];
    var bas = null;
    for (var t = s[0]; t <= s[1]; t += 5) {
      var g = gunes(t, eg);
      var vuruyor = g.yuk > 3 * RAD && Math.cos(g.yon - cep * RAD) > 0.09;
      if (vuruyor && bas === null) bas = t;
      if ((!vuruyor || t + 5 > s[1]) && bas !== null) {
        if (t - bas > 15) liste.push([bas, t]);
        bas = null;
      }
    }
    return liste;
  }

  var GOK = [[0, [247, 168, 130]], [7, [252, 214, 160]], [18, [206, 230, 240]], [45, [173, 219, 245]]];
  function gokRengi(derece) {
    for (var i = 1; i < GOK.length; i++) {
      if (derece <= GOK[i][0]) {
        var o = Math.max(0, (derece - GOK[i - 1][0]) / (GOK[i][0] - GOK[i - 1][0]));
        return "rgb(" + GOK[i][1].map(function (c, k) { return Math.round(GOK[i - 1][1][k] + (c - GOK[i - 1][1][k]) * o); }).join(",") + ")";
      }
    }
    return "rgb(" + GOK[GOK.length - 1][1].join(",") + ")";
  }

  var NS = "http://www.w3.org/2000/svg";
  PENCERE.forEach(function (p) {
    var g = document.createElementNS(NS, "g");
    g.setAttribute("clip-path", "url(#oda-" + p.oda + ")");
    p.yol = document.createElementNS(NS, "path");
    g.appendChild(p.yol);
    isik.appendChild(g);
  });

  function ciz() {
    var dk = +kaydir.value;
    var g = gunes(dk, egim);
    var r = g.yon - cephe * RAD;
    var ix = Math.sin(r); // ışığın planda gittiği yön
    var iy = -Math.cos(r);
    var boy = 1 / Math.tan(Math.max(g.yuk, 2 * RAD));
    PENCERE.forEach(function (p) {
      if (iy * p.dis > -0.06) { p.yol.setAttribute("d", ""); return; }
      var d = "";
      var en = (p.b - p.a) / p.kanat;
      for (var k = 0; k < p.kanat; k++) {
        var x1 = p.a + k * en + 0.06;
        var x2 = p.a + (k + 1) * en - 0.06;
        var n = [[x1, p.alt], [x2, p.alt], [x2, 2.2], [x1, 2.2]].map(function (q) {
          return ((q[0] + ix * boy * q[1]) * M).toFixed(1) + " " + ((p.y + iy * boy * q[1]) * M).toFixed(1);
        });
        d += "M" + n.join("L") + "Z";
      }
      p.yol.setAttribute("d", d);
    });
    isik.style.opacity = Math.min(1, 0.45 + (g.yuk / RAD) / 22);
    gun.style.setProperty("--gok", gokRengi(g.yuk / RAD));
    $("saat").textContent = yaz(dk);
    kaydir.setAttribute("aria-valuetext", "Saat " + yaz(dk));
  }

  function secimYaz() {
    var s = sinir(egim);
    kaydir.min = Math.ceil(s[0] / 5) * 5;
    kaydir.max = Math.floor(s[1] / 5) * 5;
    $("dogus").textContent = "Gün doğumu " + yaz(s[0]);
    $("batis").textContent = "Gün batımı " + yaz(s[1]);
    $("ibre").style.transform = "rotate(" + -cephe + "deg)";
    var a = aralik(cephe, egim);
    $("sonuc").textContent = a.length
      ? "Salona " + a.map(function (x) { return yaz(x[0]) + " ile " + yaz(x[1]); }).join(", bir de ") + " arası güneş girer."
      : "Salona bu mevsimde hiç güneş girmez.";
    ciz();
  }
  function grup(id, al) {
    var kutu = $(id);
    kutu.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      dur();
      sec(id, b.getAttribute("data-v"));
      al(+b.getAttribute("data-v"));
      secimYaz();
    });
  }
  function sec(id, v) {
    $(id).querySelectorAll("button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === String(v)));
    });
  }
  grup("cephe", function (v) { cephe = v; });
  grup("mevsim", function (v) { egim = v; });

  // Açılışta güneş bir kez sabahtan öğleye yürür; ziyaretçi dokununca hemen durur
  var kare = 0;
  function dur() { cancelAnimationFrame(kare); }
  kaydir.addEventListener("input", function () { dur(); ciz(); });
  kaydir.addEventListener("pointerdown", dur);
  kaydir.addEventListener("keydown", dur);

  document.querySelectorAll(".ilan").forEach(function (i) {
    var c = +i.getAttribute("data-cephe");
    var sure = aralik(c, -23.44).reduce(function (t, x) { return t + x[1] - x[0]; }, 0);
    var yon = { "0": "Güney", "-90": "Doğu", "90": "Batı" }[c];
    i.querySelector(".ilan__gunes").textContent = yon + " cephe. Kışın salona günde yaklaşık " + Math.round(sure / 60) + " saat güneş girer.";
    i.querySelector("button").addEventListener("click", function () {
      dur();
      cephe = c;
      egim = -23.44;
      sec("cephe", c);
      sec("mevsim", egim);
      secimYaz();
      var a = aralik(c, egim)[0];
      kaydir.value = Math.round((a[0] + a[1]) / 2);
      ciz();
      gun.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  });

  secimYaz();
  var HEDEF = 645;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    kaydir.value = HEDEF;
    ciz();
  } else {
    var bas = null;
    var ilk = +kaydir.min;
    kaydir.value = ilk;
    ciz();
    kare = requestAnimationFrame(function adim(t) {
      if (bas === null) bas = t;
      var o = Math.min(1, (t - bas) / 2600);
      o = 1 - Math.pow(1 - o, 3);
      kaydir.value = ilk + (HEDEF - ilk) * o;
      ciz();
      if (o < 1) kare = requestAnimationFrame(adim);
    });
  }
})();
