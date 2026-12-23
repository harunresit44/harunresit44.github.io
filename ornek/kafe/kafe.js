/* Kahve falı: fincan kapanır, soğur, açılınca bir fal çıkar */
(function () {
  "use strict";
  var fincan = document.getElementById("fincan");
  var metin = document.getElementById("fal-metin");
  var dugme = document.getElementById("fal-dugme");
  if (!fincan || !metin || !dugme) return;
  var FALLAR = [
    "Fincanın kenarında uzun bir yol var. Ertelediğin o ziyaret bu ay gerçekleşiyor, giderken elin boş olmasın.",
    "Dipte bir balık duruyor. Beklediğin haber hayırlı geliyor, telefonun sesini açık tut.",
    "Kulpa yakın bir kuş görünüyor. Uzaktaki bir dost seni anıyor, ilk mesajı sen at.",
    "Ortada kabaran bir köpük var. Kafanı kurcalayan iş sandığından küçük, bir kahvelik ömrü kalmış.",
    "Telve yukarı doğru akmış. Yeni bir işe başlamak için güzel bir hafta, sabahı kaçırma.",
    "Tabakta yarım ay var. Bir sır yakında ortaya çıkıyor, merak etme, güldürecek bir sır.",
  ];
  var hareketsiz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var son = -1;

  dugme.addEventListener("click", function () {
    dugme.disabled = true;
    metin.textContent = "Kapattık. Üç kere çevir, soğusun...";
    fincan.classList.add("is-kapali");
    setTimeout(function () {
      fincan.classList.add("is-soguyor");
    }, 1100);
    setTimeout(function () {
      var i;
      do i = Math.floor(Math.random() * FALLAR.length);
      while (i === son);
      son = i;
      fincan.classList.remove("is-soguyor");
      fincan.classList.remove("is-kapali");
      metin.textContent = FALLAR[i];
      dugme.textContent = "Bir fincan daha";
      dugme.disabled = false;
    }, hareketsiz ? 900 : 3700);
  });
})();
