/* Bütün şablonların ortak davranışı. Her şablon klasöründe bir kopyası durur.
   İşletme bilgileri ayar.js içindeki window.AYAR nesnesinden gelir.

   HTML'de kullanım:
     <span data-ayar="ad"></span>                       ayar.js'teki "ad" değerini yazar
     <button data-is="whatsapp" data-mesaj="Merhaba">   WhatsApp'ı hazır mesajla açar
     <button data-is="telefon">  data-is="eposta"  data-is="harita"
   JS'te kullanım:
     Sablon.whatsapp("mesaj")   Sablon.soyle("kısa bilgi")   Sablon.esc(metin)

   AYAR.ornek true iken hiçbir düğme dışarı çıkmaz, gerçek sitede ne olacağını söyler. */
(function () {
  "use strict";
  var A = window.AYAR || {};
  var zaman = 0;

  var balon = document.createElement("div");
  balon.className = "sablon-balon";
  balon.setAttribute("role", "status");
  document.body.appendChild(balon);

  function soyle(metin) {
    clearTimeout(zaman);
    balon.textContent = metin;
    balon.classList.add("is-on");
    zaman = setTimeout(function () { balon.classList.remove("is-on"); }, 5200);
  }

  function esc(m) {
    return String(m == null ? "" : m).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function rakam(m) { return String(m || "").replace(/\D/g, ""); }
  function ac(adres) { window.open(adres, "_blank", "noopener"); }

  function whatsapp(mesaj) {
    if (A.ornek) return soyle("Gerçek sitede WhatsApp şu mesajla açılır: " + (mesaj || "Merhaba"));
    ac("https://wa.me/" + rakam(A.whatsapp) + "?text=" + encodeURIComponent(mesaj || "Merhaba"));
  }

  var isler = {
    whatsapp: function (el) { whatsapp(el.getAttribute("data-mesaj")); },
    telefon: function () {
      if (A.ornek) return soyle("Gerçek sitede telefon araması başlar.");
      location.href = "tel:+" + rakam(A.telefon);
    },
    eposta: function () {
      if (A.ornek) return soyle("Gerçek sitede e-posta penceresi açılır.");
      location.href = "mailto:" + A.eposta;
    },
    harita: function () {
      if (A.ornek) return soyle("Gerçek sitede haritada yol tarifi açılır.");
      ac(A.harita || "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(A.adres || ""));
    }
  };

  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-is]");
    if (el && isler[el.getAttribute("data-is")]) isler[el.getAttribute("data-is")](el);
  });

  document.querySelectorAll("[data-ayar]").forEach(function (el) {
    var d = A[el.getAttribute("data-ayar")];
    if (d != null) el.textContent = d;
  });

  if (A.ornek) {
    var bant = document.createElement("aside");
    bant.className = "sablon-bant";
    bant.setAttribute("aria-label", "Bu bir örnek sitedir");
    var p = document.createElement("p");
    p.textContent = "Örnek çalışma. " + (A.ad || "Bu işletme") + " gerçek bir işletme değildir." + (A.hazirlayan ? " Siteyi " + A.hazirlayan + " hazırladı." : "");
    bant.appendChild(p);
    var nav = document.createElement("nav");
    nav.setAttribute("aria-label", "Örnek siteler");
    [[A.vitrin, "Diğer örnekler"], [A.istek, "Böyle bir site istiyorum"]].forEach(function (b) {
      if (!b[0]) return;
      var a = document.createElement("a");
      a.href = b[0];
      a.textContent = b[1];
      nav.appendChild(a);
    });
    if (nav.firstChild) bant.appendChild(nav);
    document.body.insertBefore(bant, document.body.firstChild);
  }

  window.Sablon = { soyle: soyle, whatsapp: whatsapp, esc: esc };
})();
