/* Telefonda "üstüne gelmek" yok: örnek site penceresi ekranın ortasına gelince kendiliğinden kayar */
(function () {
  "use strict";
  if (!("IntersectionObserver" in window) || window.matchMedia("(hover: hover)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      e.target.classList.toggle("is-gez", e.isIntersecting);
    });
  }, { rootMargin: "-35% 0px -35% 0px" });
  document.querySelectorAll(".ornek__ekran").forEach(function (x) { io.observe(x); });
})();
