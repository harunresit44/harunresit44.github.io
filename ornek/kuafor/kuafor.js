/* Randevu seçici: hizmet, gün, saat. Hiçbir yere bir şey göndermez (örnek site). */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  if (!$("r-hizmet")) return;
  var HIZMET = [["Kesim", 45], ["Fön", 30], ["Boya", 120], ["Röfle", 150], ["Bakım", 40]];
  var SAAT = ["10.00", "11.30", "13.00", "14.30", "16.00", "17.30", "19.00"];
  var GUN = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
  var AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  var secim = { hizmet: null, gun: null, saat: null };

  // Yarından başlayarak beş açık gün (pazartesi kapalı)
  var gunler = [];
  for (var i = 1; gunler.length < 5; i++) {
    var d = new Date();
    d.setDate(d.getDate() + i);
    if (d.getDay() !== 1) gunler.push(d);
  }

  function kur(kutu, liste, yaz, sec) {
    kutu.textContent = "";
    liste.forEach(function (x, n) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = yaz(x);
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () {
        [].forEach.call(kutu.children, function (o) {
          o.setAttribute("aria-pressed", o === b ? "true" : "false");
        });
        sec(x, n);
        ozet();
      });
      kutu.appendChild(b);
    });
  }

  function saatler(n) {
    secim.saat = null;
    kur($("r-saat"), SAAT, String, function (s) { secim.saat = s; });
    // Örnek doluluk: günden güne değişir, aynı gün için hep aynıdır
    [].forEach.call($("r-saat").children, function (b, k) {
      b.disabled = (k * 3 + n * 2) % 5 === 1;
    });
  }

  function ozet() {
    var adim = (secim.hizmet ? 1 : 0) + (secim.gun ? 1 : 0) + (secim.saat ? 1 : 0);
    $("kadran").style.strokeDashoffset = 100 - (adim * 100) / 3;
    $("r-onay").disabled = adim < 3;
    $("r-ozet").textContent = !adim ? "Seçtikçe randevun aynada belirir." : [
      secim.hizmet ? secim.hizmet[0] + ", " + secim.hizmet[1] + " dakika" : "",
      secim.gun ? secim.gun.getDate() + " " + AY[secim.gun.getMonth()] + " " + GUN[secim.gun.getDay()] : "",
      secim.saat ? "Saat " + secim.saat : "",
    ].filter(Boolean).join("\n");
  }

  kur($("r-hizmet"), HIZMET, function (h) { return h[0]; }, function (h) { secim.hizmet = h; });
  kur($("r-gun"), gunler, function (d) { return d.getDate() + " " + GUN[d.getDay()]; }, function (d, n) {
    secim.gun = d;
    saatler(n);
  });
  saatler(0);
  ozet();
  $("r-onay").addEventListener("click", function () {
    window.ornekSoyle("Gerçek sitede bu randevu kuaförün telefonuna düşer.");
  });
})();
