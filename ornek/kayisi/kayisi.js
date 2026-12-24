/* Kutuyu doldurma: kayısıya dokun, sıradaki boş göze dolar. Her göz 250 gram. */
(function () {
  "use strict";
  var CESIT = [
    { ad: "Gün kurusu", not: "Kükürtsüz, koyu renkli, karameli andıran tat.", fiyat: 140, foto: "gun-k" },
    { ad: "Sarı kayısı", not: "Yumuşak ve tatlı, rengi kükürtle korunur.", fiyat: 120, foto: "sari" },
    { ad: "İri sarı", not: "Elle seçilmiş, tanesi büyük olanlar.", fiyat: 160, foto: "iri" },
  ];
  var GRAM = 250;
  var kutu = [null, null, null, null, null, null];
  var tezgah = document.getElementById("tezgah");
  var gozler = document.getElementById("gozler");
  var fis = document.getElementById("fis");
  var siparis = document.getElementById("siparis");
  if (!tezgah || !gozler || !fis || !siparis) return;

  function el(tag, text) {
    var e = document.createElement(tag);
    if (text) e.textContent = text;
    return e;
  }
  function dugme() {
    var b = el("button");
    b.type = "button";
    return b;
  }

  var secim = CESIT.map(function (c, n) {
    var b = dugme();
    var im = el("img");
    im.src = "/ornek/kayisi/img/" + c.foto + ".webp";
    im.alt = "";
    var y = el("span");
    y.appendChild(el("b", c.ad));
    y.appendChild(el("span", c.not));
    y.appendChild(el("span", GRAM + " gram, " + c.fiyat + " ₺"));
    b.appendChild(im);
    b.appendChild(y);
    b.addEventListener("click", function () {
      var bos = kutu.indexOf(null);
      if (bos < 0) return;
      kutu[bos] = n;
      ciz();
    });
    tezgah.appendChild(b);
    return b;
  });

  var goz = kutu.map(function (_, i) {
    var b = dugme();
    b.className = "goz";
    b.appendChild(el("i"));
    b.addEventListener("click", function () {
      kutu[i] = null;
      ciz();
    });
    gozler.appendChild(b);
    return b;
  });

  /* Kargo etiketi: kutu dolunca açılır, sipariş mesajını yazar */
  var kargo = document.getElementById("kargo");
  var kime = document.getElementById("k-kime");
  var sehir = document.getElementById("k-sehir");
  var kart = document.getElementById("k-not");
  var mesaj = document.getElementById("k-mesaj");
  var ozet = "";

  function yazMesaj() {
    var a = kime.value.trim();
    var b = sehir.value.trim();
    var c = kart.value.trim();
    mesaj.textContent =
      "Merhaba, bir kutu kayısı istiyorum.\n" + ozet +
      (a ? "\nKime: " + a : "") +
      "\nŞehir: " + (b || "(yazılmadı)") +
      (c ? "\nKutuya not: " + c : "");
  }
  siparis.addEventListener("click", function () {
    kargo.hidden = false;
    yazMesaj();
    var az = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    kargo.scrollIntoView({ block: "center", behavior: az ? "auto" : "smooth" });
    document.getElementById("kargo-baslik").focus({ preventScroll: true });
  });
  kargo.addEventListener("input", function () {
    sehir.removeAttribute("aria-invalid");
    yazMesaj();
  });
  kargo.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!sehir.value.trim()) {
      sehir.setAttribute("aria-invalid", "true");
      sehir.focus();
      window.ornekSoyle("Önce kutunun gideceği şehri yaz.");
      return;
    }
    window.ornekSoyle("Gerçek sitede WhatsApp bu mesajla açılır, sipariş dükkâna düşer.");
  });
  document.getElementById("k-kopya").addEventListener("click", function () {
    if (!navigator.clipboard) return window.ornekSoyle("Mesajı seçip kopyalayabilirsin.");
    navigator.clipboard.writeText(mesaj.textContent).then(
      function () { window.ornekSoyle("Mesaj kopyalandı."); },
      function () { window.ornekSoyle("Mesajı seçip kopyalayabilirsin."); }
    );
  });

  function ciz() {
    var bos = kutu.indexOf(null);
    goz.forEach(function (b, i) {
      var c = kutu[i] == null ? null : CESIT[kutu[i]];
      if (c) {
        b.firstChild.style.backgroundImage = "url(/ornek/kayisi/img/" + c.foto + ".webp)";
        b.firstChild.style.backgroundPosition = (i * 37) % 100 + "% " + (i * 61) % 100 + "%";
        b.firstChild.style.backgroundSize = "230%";
      }
      b.classList.toggle("is-dolu", !!c);
      b.classList.toggle("is-sirada", i === bos);
      b.disabled = !c;
      b.setAttribute("aria-label", i + 1 + ". göz: " + (c ? c.ad + ", boşaltmak için dokun" : "boş"));
    });
    secim.forEach(function (b) {
      b.disabled = bos < 0;
    });
    var satir = [];
    var tutar = 0;
    var dolu = 0;
    CESIT.forEach(function (c, n) {
      var a = kutu.filter(function (k) { return k === n; }).length;
      if (!a) return;
      dolu += a;
      tutar += a * c.fiyat;
      satir.push(c.ad + ", " + a * GRAM + " gram");
    });
    fis.textContent = dolu
      ? satir.join("\n") + "\nToplam " + tutar + " ₺" + (dolu < 6 ? ", " + (6 - dolu) + " göz boş" : "")
      : "Kutun boş. Bir kayısı seçerek başla.";
    siparis.disabled = dolu < 6;
    ozet = satir.join("\n") + "\nToplam " + tutar + " ₺";
    if (dolu < 6) kargo.hidden = true;
    else yazMesaj();
  }
  ciz();
})();
