/* Örnek sitelerin ortak davranışı: gerçek bir yere gitmeyen düğmeler ne olacağını söyler.
   <button data-ornek="Gerçek sitede burada WhatsApp açılır."> */
(function () {
  "use strict";
  var balon = document.createElement("div");
  balon.className = "ornek-balon";
  balon.setAttribute("role", "status");
  document.body.appendChild(balon);
  var t = 0;
  function soyle(text) {
    clearTimeout(t);
    balon.textContent = text;
    balon.classList.add("is-on");
    t = setTimeout(function () {
      balon.classList.remove("is-on");
    }, 4200);
  }
  window.ornekSoyle = soyle;
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-ornek]");
    if (b) soyle(b.getAttribute("data-ornek"));
  });
})();
