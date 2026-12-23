/* =============================================================
   ZİYARET SAYACI
   -------------------------------------------------------------
   Çerez yok, kimlik yok, tarayıcıda iz yok. Sunucuya yalnız şunlar gider:
   hangi sayfa, ziyaret mi (dışarıdan mı gelindi), geldiği sitenin adı,
   ekran küçük mü büyük mü, WhatsApp ya da e-postaya basıldı mı.
   Sunucu IP adresini ve tarayıcı bilgisini kaydetmez (sunucu/README.md).
   Harun kendi cihazında rakam sayfasını bir kez açınca o cihaz sayılmaz.
   ============================================================= */
(function () {
  "use strict";
  var host = location.hostname;
  if (!/(^|\.)harunresitkaraca\.com\.tr$/.test(host) || navigator.webdriver) return;
  try {
    if (localStorage.getItem("sayma") === "1") return;
  } catch (e) {
    /* depolama kapalıysa say */
  }

  function yolla(olay, ek) {
    var q = "o=" + olay + "&s=" + encodeURIComponent(location.pathname.slice(0, 80)) + (ek || "");
    var url = "/say?" + q;
    if (navigator.sendBeacon && navigator.sendBeacon(url)) return;
    fetch(url, { method: "POST", keepalive: true }).catch(function () {});
  }

  var gelen = "";
  try {
    gelen = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : "";
  } catch (e) {
    /* bozuk adres: boş say */
  }
  var ic = gelen === host; // site içinde gezinme, yeni ziyaret değil
  var ekran = window.innerWidth <= 760 ? "t" : "b";
  var gonderildi = false;

  // Ön yüklenen (henüz görülmeyen) sayfayı sayma
  function gor() {
    if (gonderildi || document.visibilityState !== "visible") return;
    gonderildi = true;
    yolla("gor", "&z=" + (ic ? 0 : 1) + "&e=" + ekran + (ic || !gelen ? "" : "&g=" + encodeURIComponent(gelen.slice(0, 60))));
  }
  gor();
  document.addEventListener("visibilitychange", gor);

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    if (/^https:\/\/wa\.me\//.test(a.href)) yolla("wa", "&e=" + ekran);
    else if (/^mailto:/.test(a.href)) yolla("mail", "&e=" + ekran);
  }, true);
})();
