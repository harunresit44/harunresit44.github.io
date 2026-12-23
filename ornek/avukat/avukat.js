/* Görüşmeye hazırlan: konu seçilir, dosya açılır, belgeler dosyaya konur, liste ve mesaj hazır olur */
(function () {
  "use strict";
  var KONULAR = [
    { ad: "İş hukuku", renk: "#b0503f", ifade: "iş hukukuyla ilgili bir konuda",
      ozet: "İş sözleşmesi, ücret, fesih ve tazminat konularında danışmanlık ve dava takibi. İşe iade ve arabuluculuk görüşmeleri de bu başlıktadır.",
      belge: [["İş sözleşmesi", "Varsa, imzalı nüshası", "sozlesme"], ["Ücret bordroları", "Son aylara ait", "tablo"], ["SGK hizmet dökümü", "e-Devlet'ten alınır", "resmi"], ["Fesih yazısı ya da istifa dilekçesi", "Size verilen ya da sizin verdiğiniz", "mektup"], ["Maaş hesabı dökümü", "Bankanızdan alınır", "tablo"]] },
    { ad: "Aile hukuku", renk: "#5d7fc0", ifade: "aile hukukuyla ilgili bir konuda",
      ozet: "Boşanma, nafaka, velayet ve mal paylaşımı konularında danışmanlık ve dava takibi.",
      belge: [["Kimlik ve evlilik cüzdanı", "Aslı ya da fotokopisi", "kart"], ["Nüfus kayıt örneği", "e-Devlet'ten alınır", "resmi"], ["Gelir belgeleri", "Bordro, emekli maaşı, kira geliri", "tablo"], ["Tapu ve ruhsat bilgileri", "Ortak edinilen mallar için", "resmi"], ["Önceki mahkeme kararları", "Varsa", "mektup"]] },
    { ad: "Kira", renk: "#4f9a76", ifade: "kirayla ilgili bir konuda",
      ozet: "Kiracı ve ev sahibi arasındaki sözleşme, ödeme, ihtarname ve tahliye uyuşmazlıkları.",
      belge: [["Kira sözleşmesi", "Ekleriyle birlikte", "sozlesme"], ["Kira ödeme dekontları", "Banka kayıtları", "tablo"], ["İhtarnameler", "Gönderilen ya da size gelen", "mektup"], ["Tapu bilgisi", "Ev sahibiyseniz", "resmi"], ["Teslim tutanağı ve fotoğraflar", "Taşınmazın durumu için", "foto"]] },
    { ad: "Miras", renk: "#b88746", ifade: "mirasla ilgili bir konuda",
      ozet: "Mirasçılık belgesi, mirasın paylaşımı, vasiyetname ve tapu işlemlerine ilişkin uyuşmazlıklar.",
      belge: [["Mirasçılık belgesi", "Noter ya da mahkemeden", "resmi"], ["Ölüm belgesi ya da nüfus kaydı", "e-Devlet'ten alınabilir", "resmi"], ["Taşınmaz tapu bilgileri", "Bildikleriniz yeterli", "resmi"], ["Banka ve borç bilgileri", "Elinizdeki dökümler", "tablo"], ["Vasiyetname", "Varsa", "mektup"]] },
    { ad: "Ticaret", renk: "#8d6bb0", ifade: "ticari bir konuda",
      ozet: "Ticari sözleşmeler, alacak takibi, icra işlemleri ve şirketlere hukuki danışmanlık.",
      belge: [["Taraflar arasındaki sözleşme", "Teklif ve ekleri de olur", "sozlesme"], ["Fatura ve irsaliyeler", "İlgili döneme ait", "tablo"], ["Cari hesap dökümü", "Muhasebenizden", "tablo"], ["Yazışmalar", "E-posta ve mesaj çıktıları", "yazisma"], ["İmza sirküleri ve sicil bilgisi", "Şirket adına geliyorsanız", "resmi"]] },
    { ad: "Trafik kazası", renk: "#d0a32e", ifade: "trafik kazasıyla ilgili bir konuda",
      ozet: "Kaza sonrası maddi ve bedensel zararlar, sigorta başvuruları ve buna bağlı davalar.",
      belge: [["Kaza tespit tutanağı", "Kroki dahil", "kroki"], ["Sigorta poliçeleri", "Trafik ve varsa kasko", "sozlesme"], ["Ehliyet ve araç ruhsatı", "Fotokopisi yeterli", "kart"], ["Sağlık raporları ve faturalar", "Tedavi gördüyseniz", "resmi"], ["Kaza yeri fotoğrafları", "Telefonunuzdakiler de olur", "foto"]] },
  ];

  function $(id) { return document.getElementById(id); }
  var sumen = $("sumen"), kagitlar = $("kagitlar"), durum = $("durum");
  if (!sumen || !kagitlar) return;
  var azHareket = window.matchMedia("(prefers-reduced-motion: reduce)");
  var secim = KONULAR.map(function () { return []; });
  var aktif = -1, slotlar = [], zamanlar = [], degisiyor = false;

  function el(tag, sinif, text) {
    var e = document.createElement(tag);
    if (sinif) e.className = sinif;
    if (text != null) e.textContent = text;
    return e;
  }
  function sonra(ms, fn) { if (azHareket.matches) fn(); else zamanlar.push(setTimeout(fn, ms)); }

  /* Kâğıt üstündeki çizimler: belgenin türü uzaktan belli olsun */
  function cizim(tur) {
    var s = '<svg viewBox="0 0 140 90" preserveAspectRatio="xMidYMid meet" aria-hidden="true">';
    var c = 'stroke="#b4bcc8" stroke-width="2.4" stroke-linecap="round" fill="none"';
    function satir(x, y, w) { return "M" + x + " " + y + "h" + w; }
    if (tur === "sozlesme") s += '<path ' + c + ' d="' + satir(4, 8, 130) + satir(4, 19, 118) + satir(4, 30, 126) + satir(4, 41, 96) + satir(4, 52, 122) + satir(4, 80, 48) + satir(88, 80, 46) + '"/><path d="M10 74c6-12 10-12 10-3s7 3 11-4 4 6 16 1" stroke="#1d3a66" stroke-width="1.8" fill="none"/><path d="M94 74c8-16 4 8 14-2s6 6 22-4" stroke="#1d3a66" stroke-width="1.8" fill="none"/>';
    else if (tur === "tablo") {
      s += '<rect x="3" y="4" width="134" height="14" fill="#cfd8e6"/><path stroke="#b4bcc8" stroke-width="1" fill="none" d="M3 4h134v82H3zM3 18h134M3 35h134M3 52h134M3 69h134M62 4v82M100 4v82"/><path ' + c + ' d="' + satir(10, 27, 36) + satir(10, 44, 42) + satir(10, 61, 30) + satir(108, 27, 20) + satir(112, 44, 16) + satir(106, 61, 22) + satir(70, 27, 20) + satir(70, 44, 18) + satir(70, 61, 22) + '"/><path stroke="#1d3a66" stroke-width="3" d="M108 78h20"/>';
    } else if (tur === "resmi") s += '<rect x="4" y="4" width="22" height="22" fill="#232b38"/><path stroke="#fff" stroke-width="3" d="M9 9h5v5H9zM18 18h4M18 9v6M9 20h5"/><path ' + c + ' d="' + satir(34, 10, 80) + satir(42, 21, 60) + satir(4, 40, 130) + satir(4, 51, 112) + satir(4, 62, 124) + satir(4, 73, 60) + '"/><g transform="rotate(-14 108 68)" fill="none" stroke="#3a62a8" opacity=".8"><circle cx="108" cy="68" r="18" stroke-width="2.4"/><circle cx="108" cy="68" r="12" stroke-width="1" stroke-dasharray="2 2"/><path stroke-width="2" d="M99 68h18M102 73h12M102 63h12"/></g>';
    else if (tur === "mektup") s += '<path ' + c + ' d="' + satir(92, 6, 42) + satir(4, 20, 58) + satir(4, 36, 128) + satir(4, 47, 122) + satir(4, 58, 130) + satir(4, 69, 74) + '"/><path d="M90 82c6-12 9-9 9-2s9 2 13-5 5 6 18 1" stroke="#1d3a66" stroke-width="1.8" fill="none"/>';
    else if (tur === "kart") s += '<g transform="rotate(-4 70 45)"><rect x="14" y="12" width="112" height="70" rx="7" fill="#d5deec" stroke="#8d9cb4"/><rect x="24" y="24" width="30" height="38" rx="3" fill="#f7f9fc"/><circle cx="39" cy="37" r="8" fill="#8d9cb4"/><path d="M27 60c2-14 22-14 24 0z" fill="#8d9cb4"/><path ' + c + ' d="' + satir(64, 30, 48) + satir(64, 42, 38) + satir(64, 54, 50) + satir(24, 72, 92) + '"/></g>';
    else if (tur === "foto") s += '<g transform="rotate(-7 52 46)"><rect x="8" y="10" width="86" height="68" fill="#fff" stroke="#c3cad3"/><rect x="13" y="15" width="76" height="50" fill="#8ea5bf"/><path d="M13 65l24-27 17 18 12-10 23 19z" fill="#4d6072"/><circle cx="73" cy="28" r="6" fill="#f4dd97"/></g><g transform="rotate(9 100 50)"><rect x="64" y="22" width="70" height="60" fill="#fff" stroke="#c3cad3"/><rect x="69" y="27" width="60" height="42" fill="#b3a58f"/><path d="M69 69V50h20V39h18v18h22v12z" fill="#6a5d4b"/></g>';
    else if (tur === "kroki") s += '<rect x="3" y="4" width="134" height="82" fill="#f3f5f7" stroke="#b4bcc8"/><path d="M3 45h134M70 4v82" stroke="#d3d9e1" stroke-width="22"/><path d="M3 45h134M70 4v82" stroke="#8f9aab" stroke-width="1" stroke-dasharray="5 5"/><rect x="36" y="42" width="24" height="12" rx="3" fill="#1d3a66"/><rect x="72" y="20" width="12" height="24" rx="3" fill="#7d8899"/><path d="M62 37l6 5-7 1 5 6" stroke="#a23b2b" stroke-width="2" fill="none"/><path d="M14 58h22m-6-4 6 4-6 4" stroke="#131a26" stroke-width="1.4" fill="none"/>';
    else s += '<rect x="4" y="6" width="90" height="22" rx="9" fill="#dfe4ea"/><rect x="46" y="34" width="90" height="22" rx="9" fill="#cfdaeb"/><rect x="4" y="62" width="76" height="22" rx="9" fill="#dfe4ea"/><path ' + c + ' d="' + satir(14, 17, 66) + satir(58, 45, 62) + satir(14, 73, 50) + '"/>';
    return s + "</svg>";
  }

  var konuKutu = document.querySelector(".konular");
  var alanListe = $("alan-liste");
  var konuDugme = KONULAR.map(function (k, i) {
    var b = el("button", "konu", k.ad);
    b.type = "button";
    b.style.setProperty("--renk", k.renk);
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", function () { sec(i); });
    konuKutu.appendChild(b);
    var li = alanListe.appendChild(el("li"));
    li.appendChild(el("h3", "", k.ad));
    li.appendChild(el("p", "", k.ozet));
    var h = li.appendChild(el("button", "", "Bu konu için belgeleri hazırla"));
    h.type = "button";
    h.addEventListener("click", function () {
      sec(i);
      konuDugme[i].focus({ preventScroll: true });
      $("masa").scrollIntoView();
    });
    return b;
  });

  /* Her kâğıdın dosyadaki yeri. Ölçüler dönüşümden etkilenmeyen offset değerleriyle alınır. */
  function olc() {
    var cep = sumen.querySelector(".dosya--arka");
    var dar = window.innerWidth <= 980;
    var hx = cep.offsetLeft + cep.offsetWidth / 2;
    var hy = cep.offsetTop + cep.offsetHeight * (dar ? 0.53 : 0.56);
    slotlar.forEach(function (s, n) {
      var x = s.offsetWidth / 2, y = s.offsetHeight / 2, p = s;
      while (p && p !== sumen) { x += p.offsetLeft; y += p.offsetTop; p = p.offsetParent; }
      var olcek = Math.min(1, (cep.offsetWidth * 0.82) / s.offsetWidth, (cep.offsetHeight * 0.74) / s.offsetHeight);
      s.style.setProperty("--olcek", olcek.toFixed(3));
      var sira = secim[aktif].indexOf(n);
      var k = sira < 0 ? n : sira;
      s.style.setProperty("--dx", Math.round(hx - x + (k - 2) * 5) + "px");
      s.style.setProperty("--dy", Math.round(hy - y - k * (dar ? 9 : 13) + 12) + "px");
      s.style.setProperty("--don", [-5, 3, -2, 5, -3][k % 5] + "deg");
    });
  }

  /* Kapalı dosya sümenin ortasında durur */
  function ortala() {
    var d = sumen.querySelector(".dosya--arka");
    var kx = sumen.classList.contains("acik") ? 0 : Math.round((sumen.clientWidth - d.offsetWidth) / 2 - d.offsetLeft);
    sumen.style.setProperty("--kx", kx + "px");
  }

  function yerlestir() {
    var k = KONULAR[aktif];
    kagitlar.classList.add("dur");
    slotlar.forEach(function (s) { s.remove(); });
    slotlar = k.belge.map(function (b, n) {
      var s = el("button", "slot icte");
      s.type = "button";
      var secili = secim[aktif].indexOf(n) >= 0;
      s.setAttribute("aria-pressed", secili ? "true" : "false");
      s.style.setProperty("--egim", [-1.4, 1, -0.6, 1.3, -1][n] + "deg");
      var yer = s.appendChild(el("span", "yer"));
      yer.appendChild(el("b", "", b[0]));
      yer.appendChild(el("span", "", "Dosyada"));
      yer.appendChild(el("u", "", "Geri al"));
      var kg = s.appendChild(el("span", "kagit"));
      kg.appendChild(el("b", "", b[0]));
      kg.appendChild(el("small", "", b[1]));
      kg.appendChild(el("span", "sus")).innerHTML = cizim(b[2]);
      kg.appendChild(el("span", "koy", "Elimde var"));
      adlandir(s, b);
      s.addEventListener("click", function () { degistir(n); });
      kagitlar.insertBefore(s, durum);
      return s;
    });
    $("dosya-sirt").textContent = k.ad;
    sumen.querySelector(".dosya__etiket i").textContent = k.ad;
  }

  function adlandir(s, b) {
    var secili = s.getAttribute("aria-pressed") === "true";
    s.setAttribute("aria-label", b[0] + ". " + (secili ? "Dosyada. Geri almak için basın." : b[1] + ". Elinizde varsa basın, dosyaya konsun."));
    s.removeAttribute("aria-pressed");
    s.setAttribute("aria-pressed", secili ? "true" : "false");
  }

  function cikar() {
    olc();
    void sumen.offsetWidth;
    kagitlar.classList.remove("dur");
    void sumen.offsetWidth;
    slotlar.forEach(function (s, n) {
      s.style.setProperty("--gecik", n * 0.07 + "s");
      s.classList.remove("icte");
    });
    sonra(1100, function () { slotlar.forEach(function (s) { s.style.setProperty("--gecik", "0s"); }); });
  }

  function sec(i) {
    if (i === aktif) return;
    zamanlar.forEach(clearTimeout);
    zamanlar = [];
    degisiyor = false;
    var ilk = aktif < 0;
    aktif = i;
    konuDugme.forEach(function (b, n) { b.setAttribute("aria-pressed", n === i ? "true" : "false"); });
    yaz();
    if (ilk) {
      sumen.classList.add("acik");
      ortala();
      yerlestir();
      durum.hidden = false;
      olc();
      sonra(420, cikar);
    } else {
      slotlar.forEach(function (s) { s.style.setProperty("--gecik", "0s"); s.classList.add("icte"); });
      degisiyor = true;
      sonra(360, function () { degisiyor = false; yerlestir(); olc(); sonra(30, cikar); });
    }
    /* Telefonda dosya ekranın altında kalmasın */
    if (window.innerWidth <= 980) {
      var r = sumen.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.4) window.scrollBy({ top: r.top - 90, behavior: azHareket.matches ? "auto" : "smooth" });
    }
  }

  function degistir(n) {
    if (degisiyor) return; /* eski kâğıtlar dosyaya dönerken dokunuş sayılmaz */
    var liste = secim[aktif], yeri = liste.indexOf(n);
    if (yeri < 0) liste.push(n); else liste.splice(yeri, 1);
    var s = slotlar[n];
    s.setAttribute("aria-pressed", yeri < 0 ? "true" : "false");
    adlandir(s, KONULAR[aktif].belge[n]);
    olc();
    yaz();
  }

  function yaz() {
    var k = KONULAR[aktif], liste = secim[aktif];
    var varlar = [], yoklar = [];
    k.belge.forEach(function (b, n) { (liste.indexOf(n) >= 0 ? varlar : yoklar).push(b); });
    var sayi = varlar.length, top = k.belge.length;
    $("dosya-sayi").textContent = sayi ? sayi + " belge" : "Boş";
    $("durum-yazi").textContent = !sayi ? "Elinizde olan belgelere dokunun." : sayi === top ? "Dosyanız hazır: " + top + " belgenin hepsi içinde." : top + " belgeden " + sayi + " tanesi dosyada.";
    $("bos").hidden = true;
    $("dolu").hidden = false;
    $("y-konu").textContent = k.ad + " görüşmesi";
    function doldur(id, dizi, bosYazi) {
      var ul = $(id);
      ul.textContent = "";
      dizi.forEach(function (b) { ul.appendChild(el("li", "", b[0])); });
      if (!dizi.length) ul.appendChild(el("li", "bos", bosYazi));
    }
    doldur("y-var", varlar, "Henüz seçmediniz. Masada elinizde olan belgelere dokunun.");
    doldur("y-yok", yoklar, "Eksik belge görünmüyor.");
    $("mesaj").textContent = "Merhaba, " + k.ifade + " görüşmek istiyorum.\n" +
      (sayi ? "Elimdeki belgeler:\n" + varlar.map(function (b) { return "- " + b[0]; }).join("\n") : "Elimde henüz belge yok.") +
      "\nUygun bir randevu zamanı rica ederim.";
    $("sonuc").textContent = "";
  }

  $("gonder").addEventListener("click", function () {
    window.ornekSoyle("Gerçek sitede WhatsApp bu mesajla açılır.");
  });
  $("kopyala").addEventListener("click", function () {
    var metin = $("mesaj").textContent;
    function oldu() { $("sonuc").textContent = "Mesaj kopyalandı."; }
    function eski() {
      var r = document.createRange(), sel = window.getSelection();
      r.selectNodeContents($("mesaj"));
      sel.removeAllRanges();
      sel.addRange(r);
      if (document.execCommand("copy")) oldu(); else $("sonuc").textContent = "Mesaj seçildi, kopyalayabilirsiniz.";
    }
    if (navigator.clipboard) navigator.clipboard.writeText(metin).then(oldu, eski); else eski();
  });
  $("yazdir").addEventListener("click", function () { window.print(); });

  var gun = new Date().getDay();
  var satirlar = $("saatler").rows;
  satirlar[gun === 0 || gun === 6 ? 5 : gun - 1].className = "bugun";

  var bekle = 0;
  window.addEventListener("resize", function () {
    clearTimeout(bekle);
    bekle = setTimeout(function () { ortala(); if (aktif >= 0) olc(); }, 150);
  });
  ortala();
  /* İlk yerleşimde dosya kayarak gelmesin: geçişler sonra açılır */
  void sumen.offsetWidth;
  sumen.classList.add("hazir");
})();
