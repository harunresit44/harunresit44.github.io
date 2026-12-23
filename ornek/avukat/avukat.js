/* Kitaplık: cilt çekilince o konunun ilk görüşme belgeleri açılır */
(function () {
  "use strict";
  var KONULAR = [
    { ad: "İş hukuku", deri: "#6e2424", en: 96, boy: 330, kay: 0, giris: "İşten çıkarılma, ücret ve tazminat konuları için.",
      belge: ["İş sözleşmesi (varsa)", "Son aylara ait ücret bordroları", "SGK hizmet dökümü (e-Devlet'ten alınır)", "Fesih bildirimi ya da istifa dilekçesi", "Maaşın yattığı banka hesabının dökümü"] },
    { ad: "Aile hukuku", deri: "#23364f", en: 82, boy: 304, kay: 26, giris: "Boşanma, nafaka ve velayet konuları için.",
      belge: ["Kimlik ve evlilik cüzdanı", "Vukuatlı nüfus kayıt örneği", "Gelir durumunu gösteren belgeler", "Ortak mallara ait tapu ve ruhsat bilgileri", "Varsa önceki mahkeme kararları"] },
    { ad: "Kira", deri: "#28483b", en: 66, boy: 288, kay: 48, giris: "Kiracı ve ev sahibi uyuşmazlıkları için.",
      belge: ["Kira sözleşmesi", "Kira ödemelerinin dekontları", "Gönderilen ya da alınan ihtarnameler", "Tapu bilgisi (ev sahibiyseniz)", "Taşınmaya ait tutanak ve fotoğraflar"] },
    { ad: "Miras", deri: "#5b3a1e", en: 104, boy: 342, kay: 10, giris: "Veraset, paylaşım ve vasiyet konuları için.",
      belge: ["Veraset ilamı (mirasçılık belgesi)", "Ölüm belgesi", "Bilinen taşınmazların tapu bilgileri", "Banka ve borç bilgileri", "Varsa vasiyetname"] },
    { ad: "Ticaret", deri: "#45305a", en: 78, boy: 312, kay: 36, giris: "Alacak, sözleşme ve şirket konuları için.",
      belge: ["Taraflar arasındaki sözleşme", "Faturalar ve irsaliyeler", "Cari hesap dökümü", "Yazışmalar (e-posta, mesaj)", "İmza sirküleri ve ticaret sicil bilgisi"] },
  ];
  var raf = document.querySelector(".raf__kitaplar");
  var sayfa = document.getElementById("sayfa");
  if (!raf || !sayfa) return;

  function el(tag, text) {
    var e = document.createElement(tag);
    if (text) e.textContent = text;
    return e;
  }

  var dugmeler = KONULAR.map(function (k, i) {
    var b = el("button");
    b.type = "button";
    b.className = "kitap";
    b.style.setProperty("--deri", k.deri);
    b.style.setProperty("--en", k.en + "px");
    b.style.setProperty("--boy", k.boy + "px");
    b.style.setProperty("--kay", k.kay + "px");
    b.appendChild(el("span", k.ad));
    b.addEventListener("click", function () {
      ac(i, true);
    });
    raf.appendChild(b);
    return b;
  });

  function ac(i, canli) {
    var k = KONULAR[i];
    dugmeler.forEach(function (b, n) {
      b.setAttribute("aria-pressed", n === i ? "true" : "false");
    });
    sayfa.textContent = "";
    sayfa.appendChild(el("h3", k.ad + " için yanınızda getirin"));
    sayfa.appendChild(el("p", k.giris));
    var ul = sayfa.appendChild(el("ul"));
    k.belge.forEach(function (ad) {
      var l = ul.appendChild(el("li")).appendChild(el("label"));
      l.appendChild(el("input")).type = "checkbox";
      l.appendChild(el("span", ad));
    });
    if (canli) {
      sayfa.classList.remove("is-yeni");
      void sayfa.offsetWidth;
      sayfa.classList.add("is-yeni");
    }
  }
  ac(0, false);
})();
