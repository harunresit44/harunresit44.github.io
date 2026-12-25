/* Ölçü girişi, canlı teknik resim, gölgeli görünüş ve teklif mesajı.
   Çizim, gölgeli görünüş, ağırlık ve mesaj aynı ölçülerden üretilir. */
(function () {
  "use strict";
  var A = window.AYAR, S = window.Sablon, esc = S.esc;
  var $ = function (id) { return document.getElementById(id); };
  var taslak = A.kip ? A.kip === "taslak" : !!A.ornek;

  /* ============================== VERİ ============================== */
  /* yog: g/cm³. renk, metal, puruz: gölgeli görünüş için */
  var MALZEME = {
    celik: { ad: "Çelik", yog: 7.85, renk: [0.56, 0.58, 0.60], metal: 1, puruz: 0.34 },
    paslanmaz: { ad: "Paslanmaz çelik", yog: 7.93, renk: [0.70, 0.70, 0.68], metal: 1, puruz: 0.26 },
    aluminyum: { ad: "Alüminyum", yog: 2.7, renk: [0.80, 0.82, 0.84], metal: 1, puruz: 0.46 },
    pirinc: { ad: "Pirinç", yog: 8.5, renk: [0.86, 0.68, 0.34], metal: 1, puruz: 0.28 },
    bronz: { ad: "Bronz", yog: 8.8, renk: [0.70, 0.47, 0.27], metal: 1, puruz: 0.34 },
    bakir: { ad: "Bakır", yog: 8.96, renk: [0.86, 0.50, 0.36], metal: 1, puruz: 0.28 },
    dokum: { ad: "Dökme demir", yog: 7.2, renk: [0.34, 0.35, 0.36], metal: 1, puruz: 0.75 },
    pom: { ad: "POM (delrin)", yog: 1.41, renk: [0.90, 0.90, 0.87], metal: 0, puruz: 0.35 },
    pa: { ad: "Poliamid (PA6)", yog: 1.14, renk: [0.85, 0.79, 0.62], metal: 0, puruz: 0.42 },
    pe: { ad: "Polietilen (PE)", yog: 0.95, renk: [0.20, 0.45, 0.30], metal: 0, puruz: 0.55 },
    pp: { ad: "Polipropilen (PP)", yog: 0.91, renk: [0.62, 0.64, 0.66], metal: 0, puruz: 0.45 },
    abs: { ad: "ABS", yog: 1.05, renk: [0.17, 0.18, 0.20], metal: 0, puruz: 0.4 },
    pvc: { ad: "PVC", yog: 1.4, renk: [0.38, 0.43, 0.49], metal: 0, puruz: 0.4 },
    ptfe: { ad: "Teflon (PTFE)", yog: 2.17, renk: [0.93, 0.93, 0.92], metal: 0, puruz: 0.5 }
  };
  var CAP = Math.max(40, Math.min(2000, Number(A.enBuyukCap) || 400));
  var BOY = Math.max(100, Math.min(12000, Number(A.enUzunBoy) || 3000));
  function kis(v, a, b) { return Math.max(a, Math.min(b, v)); }

  var ILK = {
    burc: { D: 60, d: 40, L: 120 },
    mil: { kademe: 3, d1: 30, l1: 40, d2: 45, l2: 90, d3: 25, l3: 55 },
    flans: { D: 160, d: 55, t: 18, k: 120, n: 6, dh: 14 },
    plaka: { a: 300, b: 180, t: 4, n: 4, dh: 14, e: 22 },
    profil: { a: 60, b: 40, t: 3, L: 600 }
  };
  var TUR_AD = { burc: "Masura, burç, boru", mil: "Kademeli mil", flans: "Flanş", plaka: "Sac plaka", profil: "Kutu profil" };
  var BICIMLER = [];
  (A.bicimler || []).forEach(function (b) {
    if (ILK[b.tur] && !BICIMLER.some(function (x) { return x.tur === b.tur; })) BICIMLER.push({ tur: b.tur, ad: b.ad || TUR_AD[b.tur] });
  });
  if (!BICIMLER.length) BICIMLER.push({ tur: "burc", ad: TUR_AD.burc });
  var MALZEMELER = [];
  (A.malzemeler || []).forEach(function (m) {
    if (MALZEME[m.malzeme] && !MALZEMELER.some(function (x) { return x.malzeme === m.malzeme; })) MALZEMELER.push(m);
  });
  if (!MALZEMELER.length) MALZEMELER.push({ malzeme: "celik", not: "" });

  /* ============================== SINIRLAR ============================== */
  /* Sac plakada delik yerleri: sol üst köşeden [u, v] */
  function delikler(o) {
    var x0 = o.e, x1 = o.a - o.e, y0 = o.e, y1 = o.b - o.e, xm = o.a / 2, ym = o.b / 2;
    if (o.n === 2) return [[x0, ym], [x1, ym]];
    if (o.n === 4) return [[x0, y0], [x1, y0], [x0, y1], [x1, y1]];
    if (o.n === 6) return [[x0, y0], [xm, y0], [x1, y0], [x0, y1], [xm, y1], [x1, y1]];
    if (o.n === 8) return [[x0, y0], [xm, y0], [x1, y0], [x0, ym], [x1, ym], [x0, y1], [xm, y1], [x1, y1]];
    return [];
  }
  /* Delikler kenara ve birbirine değmiyor mu? */
  function plakaUygun(o) {
    var p = delikler(o), r = o.dh / 2, i, j;
    for (i = 0; i < p.length; i++) {
      if (p[i][0] - r < 1 || p[i][0] + r > o.a - 1 || p[i][1] - r < 1 || p[i][1] + r > o.b - 1) return false;
      for (j = 0; j < i; j++) if (Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]) < o.dh + 1) return false;
    }
    return true;
  }
  /* Delik çapı ya da kenar payı için uyan en küçük ve en büyük değer */
  function tara(o, anahtar, alt, ust) {
    var kopya = {}, k, v, lo = null, hi = null, adim = Math.max(0.5, Math.round((ust - alt) / 800 * 2) / 2);
    for (k in o) kopya[k] = o[k];
    for (v = alt; v <= ust + 1e-9; v += adim) {
      kopya[anahtar] = v;
      if (plakaUygun(kopya)) { if (lo === null) lo = v; hi = v; }
    }
    return lo === null ? [o[anahtar], o[anahtar]] : [lo, hi];
  }
  function nEnCok(o) { return Math.max(2, Math.min(24, Math.floor(Math.PI * o.k / (o.dh + 3)))); }
  function asagi(v) { return Math.floor(v * 10) / 10; }
  function yukari(v) { return Math.ceil(v * 10) / 10; }

  /* [en az, en çok, az nedeni, çok nedeni] */
  function sinir(tur, o, key) {
    var r;
    if (tur === "burc") {
      if (key === "D") return [8, CAP];
      if (key === "d") return [0, o.D - 2, "", "İç çap dış çaptan küçük olmalı."];
      if (key === "et") return [1, o.D / 2, "", "Et kalınlığı dış çapın yarısını geçemez."];
      if (key === "L") return [5, BOY];
    }
    if (tur === "mil") return key.charAt(0) === "d" ? [5, CAP] : [3, BOY];
    if (tur === "flans") {
      if (key === "D") return [40, CAP];
      if (key === "d") return [0, o.D - 20, "", "İç çap dış çaptan küçük olmalı, deliklere yer kalmalı."];
      if (key === "t") return [3, Math.min(120, BOY)];
      if (key === "k") return [o.d + o.dh + 6, o.D - o.dh - 6, "Delik dairesi iç deliğe taşar.", "Delikler dış kenardan taşar."];
      if (key === "n") return [2, nEnCok(o), "", "Delikler birbirine değer."];
      if (key === "dh") return [3, asagi(Math.max(3, Math.min(o.D - o.k - 6, o.k - o.d - 6, Math.PI * o.k / o.n - 3))), "", "Delik kenara ya da yanındaki deliğe değer."];
    }
    if (tur === "plaka") {
      if (key === "a" || key === "b") return [20, BOY];
      if (key === "t") return [0.5, 60];
      if (key === "dh") { r = tara(o, "dh", 3, Math.min(200, Math.min(o.a, o.b))); return [3, Math.max(3, r[1]), "", "Delik kenara ya da yanındaki deliğe değer."]; }
      if (key === "e") { r = tara(o, "e", 1, Math.max(o.a, o.b) / 2); return [yukari(r[0]), asagi(r[1]), "Delik kenardan taşar.", "Delikler birbirine değer."]; }
    }
    if (tur === "profil") {
      if (key === "a" || key === "b") return [10, CAP];
      if (key === "t") return [0.8, asagi(Math.min(20, Math.min(o.a, o.b) / 2 - 1)), "", "Et kalınlığı kesitin yarısından küçük olmalı."];
      if (key === "L") return [20, BOY];
    }
    return [0, 1e9];
  }
  /* Dış ölçü küçülünce ona bağlı ölçüleri uyarlar. Döner: değişenlerin adları */
  function duzelt(tur, o) {
    var degisen = [];
    function koy(k, v, ad) { v = Math.round(v * 10) / 10; if (o[k] !== v) { o[k] = v; degisen.push(ad); } }
    if (tur === "burc") {
      if (o.d > o.D - 2) koy("d", Math.floor(o.D * 0.66), "iç çap");
    } else if (tur === "flans") {
      if (o.d > o.D - 20) koy("d", Math.floor(o.D * 0.35), "iç çap");
      var dhUst = Math.max(3, Math.floor((o.D - o.d) / 2 - 6));
      if (o.dh > dhUst) koy("dh", dhUst, "delik çapı");
      var kAlt = o.d + o.dh + 6, kUst = o.D - o.dh - 6;
      if (o.k < kAlt || o.k > kUst) koy("k", Math.round((kAlt + kUst) / 2), "delik dairesi");
      if (o.dh > Math.PI * o.k / o.n - 3) {
        if (o.n > nEnCok(o)) koy("n", nEnCok(o), "delik sayısı");
        koy("dh", Math.max(3, asagi(Math.PI * o.k / o.n - 3)), "delik çapı");
      }
    } else if (tur === "plaka") {
      if (o.n && !plakaUygun(o)) {
        var kisa = Math.min(o.a, o.b);
        koy("dh", Math.max(3, Math.min(o.dh, Math.floor(kisa / 6))), "delik çapı");
        koy("e", Math.max(o.dh, Math.min(o.e, Math.floor(kisa / 4))), "kenar payı");
        if (!plakaUygun(o)) koy("n", 0, "delik sayısı");
      }
    } else if (tur === "profil") {
      var tUst = sinir(tur, o, "t")[1];
      if (o.t > tUst) koy("t", tUst, "et kalınlığı");
    }
    return degisen;
  }

  /* Firmanın sınırlarına uyan başlangıç ölçüleri */
  var durum = { i: 0, olcu: {}, malzeme: MALZEMELER[0].malzeme, etkin: "" };
  Object.keys(ILK).forEach(function (tur) {
    var o = {}, k;
    for (k in ILK[tur]) o[k] = ILK[tur][k];
    if (tur === "burc") { o.D = Math.min(o.D, CAP); o.L = Math.min(o.L, BOY); }
    if (tur === "mil") [1, 2, 3].forEach(function (i) { o["d" + i] = Math.min(o["d" + i], CAP); o["l" + i] = Math.min(o["l" + i], BOY); });
    if (tur === "flans") o.D = Math.min(o.D, CAP);
    if (tur === "plaka") { o.a = Math.min(o.a, BOY); o.b = Math.min(o.b, BOY); }
    if (tur === "profil") { o.a = Math.min(o.a, CAP); o.b = Math.min(o.b, CAP); o.L = Math.min(o.L, BOY); }
    duzelt(tur, o);
    durum.olcu[tur] = o;
  });
  function tur() { return BICIMLER[durum.i].tur; }
  function olcu() { return durum.olcu[tur()]; }

  /* ============================== SAYI BİÇİMİ ============================== */
  function sayi(v, hane) { return Number(v).toLocaleString("tr-TR", { maximumFractionDigits: hane == null ? 1 : hane }); }
  function mm(v) { return sayi(v) + " mm"; }
  /* "1.200" bin iki yüz, "12,5" ve "12.5" on iki buçuk */
  function oku(m) {
    var s = String(m).replace(/\s|mm/g, "");
    if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, "");
    s = s.replace(",", ".");
    return /^(\d+(\.\d*)?|\.\d+)$/.test(s) ? Number(s) : NaN;
  }

  /* ============================== AĞIRLIK ============================== */
  function hacim(t, o) {
    var P = Math.PI / 4;
    if (t === "burc") return P * (o.D * o.D - o.d * o.d) * o.L;
    if (t === "mil") { var s = 0; for (var i = 1; i <= o.kademe; i++) s += P * o["d" + i] * o["d" + i] * o["l" + i]; return s; }
    if (t === "flans") return P * (o.D * o.D - o.d * o.d - o.n * o.dh * o.dh) * o.t;
    if (t === "plaka") return (o.a * o.b - delikler(o).length * P * o.dh * o.dh) * o.t;
    return (o.a * o.b - (o.a - 2 * o.t) * (o.b - 2 * o.t)) * o.L;
  }
  function kilo(t, o, malzeme) { return hacim(t, o) * MALZEME[malzeme].yog / 1e6; }
  function kiloYaz(kg) {
    if (kg < 1) return sayi(Math.max(1, Math.round(kg * 1000)), 0) + " g";
    return sayi(kg, kg < 10 ? 2 : kg < 100 ? 1 : 0) + " kg";
  }

  /* ============================== ALANLAR ============================== */
  /* [anahtar, ad, tür] tür: "olcu" kaydırıcılı, ya da seçenek listesi */
  function alanListesi(t, o) {
    if (t === "burc") return [["D", "Dış çap", "olcu"], ["d", "İç çap (0: dolu)", "olcu"], ["et", "Et kalınlığı", "olcu"], ["L", "Boy", "olcu"]];
    if (t === "mil") {
      var l = [["kademe", "Kademe sayısı", [2, 3]]];
      for (var i = 1; i <= o.kademe; i++) l.push(["d" + i, i + ". kademe çapı", "olcu"], ["l" + i, i + ". kademe boyu", "olcu"]);
      return l;
    }
    if (t === "flans") return [["D", "Dış çap", "olcu"], ["d", "İç çap", "olcu"], ["t", "Kalınlık", "olcu"], ["n", "Delik sayısı", "olcu"], ["dh", "Delik çapı", "olcu"], ["k", "Delik dairesi çapı", "olcu"]];
    if (t === "plaka") {
      var p = [["a", "Genişlik", "olcu"], ["b", "Yükseklik", "olcu"], ["t", "Sac kalınlığı", "olcu"], ["n", "Delik sayısı", [0, 2, 4, 6, 8]]];
      if (o.n) p.push(["dh", "Delik çapı", "olcu"], ["e", "Delik merkezi, kenardan", "olcu"]);
      return p;
    }
    return [["a", "Kesit genişliği", "olcu"], ["b", "Kesit yüksekliği", "olcu"], ["t", "Et kalınlığı", "olcu"], ["L", "Boy", "olcu"]];
  }
  function deger(key) { var o = olcu(); return key === "et" ? Math.round((o.D - o.d) * 5) / 10 : o[key]; }
  /* Kaydırıcının uçları: öteki ölçülerden bağımsız, logaritmik */
  function aralik(key) {
    var t = tur();
    if (key === "n") return [2, 24, 0];
    if (t === "burc") return key === "D" ? [8, CAP, 1] : key === "d" ? [0, CAP - 2, 2] : key === "et" ? [1, CAP / 2, 1] : [5, BOY, 1];
    if (t === "mil") return key.charAt(0) === "d" ? [5, CAP, 1] : [3, BOY, 1];
    if (t === "flans") return key === "D" ? [40, CAP, 1] : key === "d" ? [0, CAP - 20, 2] : key === "t" ? [3, Math.min(120, BOY), 1] : key === "dh" ? [3, Math.min(100, CAP / 3), 1] : [12, CAP, 1];
    if (t === "plaka") return key === "t" ? [0.5, 60, 1] : key === "dh" ? [3, 200, 1] : key === "e" ? [3, BOY / 2, 1] : [20, BOY, 1];
    return key === "t" ? [0.8, 20, 1] : key === "L" ? [20, BOY, 1] : [10, CAP, 1];
  }
  /* egri: 0 doğrusal, 1 logaritmik, 2 karesel (sıfırdan başlayanlar) */
  function konum(v, a) {
    var p = a[2] === 1 ? Math.log(v / a[0]) / Math.log(a[1] / a[0]) : a[2] === 2 ? Math.sqrt(v / a[1]) : (v - a[0]) / (a[1] - a[0]);
    return Math.round(kis(p, 0, 1) * 1000);
  }
  function konumdan(p, a) {
    var t = p / 1000, v = a[2] === 1 ? a[0] * Math.pow(a[1] / a[0], t) : a[2] === 2 ? a[1] * t * t : a[0] + (a[1] - a[0]) * t;
    var adim = a[2] === 0 ? 1 : v < 10 ? 0.5 : v < 200 ? 1 : v < 1000 ? 5 : 10;
    return Math.round(v / adim) * adim;
  }

  var alanKutu = $("alanlar"), uyari = $("uyari");

  function uyar(metin, bilgi) {
    uyari.textContent = metin || "";
    uyari.className = "uyari" + (bilgi ? " bilgi" : "");
  }

  function alanlariKur() {
    var o = olcu(), t = tur();
    alanKutu.innerHTML = alanListesi(t, o).map(function (a) {
      var id = "o-" + a[0];
      if (a[2] !== "olcu") {
        return '<div class="olcu-satiri"><label for="' + id + '">' + a[1] + '</label><select id="' + id + '" data-sec="' + a[0] + '">' +
          a[2].map(function (v) { return '<option value="' + v + '"' + (o[a[0]] === v ? " selected" : "") + ">" + (v === 0 ? "Yok" : v) + "</option>"; }).join("") + "</select></div>";
      }
      return '<div class="olcu-satiri"><label for="' + id + '">' + a[1] + '</label><input type="text" id="' + id + '" data-sayi="' + a[0] + '" inputmode="' + (a[0] === "n" ? "numeric" : "decimal") + '" autocomplete="off">' +
        '<input type="range" data-kaydir="' + a[0] + '" min="0" max="1000" step="1" aria-label="' + a[1] + ', kaydırıcı"></div>';
    }).join("");
    alanlariYaz();
  }

  function alanlariYaz(haric) {
    alanKutu.querySelectorAll("[data-sayi]").forEach(function (el) {
      if (el === haric) return;
      el.value = sayi(deger(el.getAttribute("data-sayi")));
      el.removeAttribute("aria-invalid");
    });
    alanKutu.querySelectorAll("[data-kaydir]").forEach(function (el) {
      var k = el.getAttribute("data-kaydir"), v = deger(k);
      var a = aralik(k);
      el.disabled = a[1] <= a[0];
      if (el !== haric) el.value = el.disabled ? 0 : konum(v, a);
      el.setAttribute("aria-valuetext", sayi(v) + (k === "n" ? " delik" : " mm"));
    });
    alanKutu.querySelectorAll("[data-sec]").forEach(function (el) { el.value = olcu()[el.getAttribute("data-sec")]; });
  }

  /* Geçerliyse uygular. zorla: sınıra çeker (kaydırıcı ve ok tuşları). Döner: uyarı metni */
  function uygula(key, v, zorla) {
    var t = tur(), o = olcu(), s = sinir(t, o, key), neden = "", ad = adi(key);
    if (key === "n") v = Math.round(v);
    else v = Math.round(v * 10) / 10;
    if (v < s[0] - 1e-9) { neden = (s[2] ? s[2] + " " : "") + ad + " en az " + sayi(s[0]) + (key === "n" ? "." : " mm olabilir."); if (!zorla) return { red: neden }; v = s[0]; }
    else if (v > s[1] + 1e-9) { neden = (s[3] ? s[3] + " " : "") + ad + " en çok " + sayi(s[1]) + (key === "n" ? "." : " mm olabilir."); if (!zorla) return { red: neden }; v = s[1]; }
    if (key === "et") o.d = Math.round((o.D - 2 * v) * 10) / 10;
    else o[key] = v;
    var d = duzelt(t, o);
    return { not: neden, degisen: d };
  }
  function adi(key) {
    var l = alanListesi(tur(), olcu()).filter(function (a) { return a[0] === key; })[0];
    return l ? l[1].replace(/ \(.*\)/, "") : key;
  }
  function sonucYaz(r) {
    if (r.red) return uyar(r.red);
    if (r.not) return uyar(r.not);
    uyar(r.degisen.length ? "Sığması için " + r.degisen.join(", ") + " de değiştirildi." : "", true);
  }

  /* Bir düzenleme boyunca her ara değer, düzenlemeye başlarkenki ölçülere uygulanır:
     "120" yazarken geçilen "12" öteki ölçüleri kalıcı değiştirmez. */
  var taban = null;
  function kopya(o) { var k, c = {}; for (k in o) c[k] = o[k]; return c; }
  function geriYukle(o, c) { for (var k in c) o[k] = c[k]; }
  function tabanAl() { taban = { tur: tur(), o: kopya(olcu()) }; }
  function dene(key, v, zorla) {
    if (!taban || taban.tur !== tur()) tabanAl();
    var o = olcu(), onceki = kopya(o);
    geriYukle(o, taban.o);
    var r = uygula(key, v, zorla);
    if (r.red) geriYukle(o, onceki);
    return r;
  }

  alanKutu.addEventListener("input", function (e) {
    var el = e.target, k = el.getAttribute("data-kaydir");
    if (k) {
      sonucYaz(dene(k, konumdan(+el.value, aralik(k)), true));
      alanlariYaz(el);
      degisti(true);
      return;
    }
    k = el.getAttribute("data-sayi");
    if (k) {                                   // yazarken yalnız geçerli değer uygulanır, kırpılmaz
      var v = oku(el.value);
      if (isNaN(v)) return;
      var r = dene(k, v, false);
      if (!r.red) { sonucYaz(r); el.removeAttribute("aria-invalid"); alanlariYaz(el); degisti(true); }
    }
  });
  alanKutu.addEventListener("change", function (e) {
    var el = e.target, k = el.getAttribute("data-sayi"), s = el.getAttribute("data-sec");
    if (s) {
      var o = olcu(), eski = kopya(o);
      o[s] = +el.value;
      var d = duzelt(tur(), o);
      if (s === "n" && o.n !== +el.value) { geriYukle(o, eski); uyar("Bu sayıda delik bu ölçüdeki plakaya sığmıyor."); }
      else uyar(d.length ? "Sığması için " + d.join(", ") + " değiştirildi." : "", true);
      tabanAl();
      alanlariKur();
      $("o-" + s).focus();
      degisti();
      return;
    }
    if (!k) {
      var kd = el.getAttribute("data-kaydir");
      if (kd) { el.value = konum(deger(kd), aralik(kd)); tabanAl(); }
      return;
    }
    var v = oku(el.value), r = isNaN(v) ? { red: adi(k) + " için bir sayı yazın, örneğin 25 ya da 12,5." } : dene(k, v, false);
    if (r.red) {
      uyar(r.red);
      el.value = sayi(deger(k));
      el.setAttribute("aria-invalid", "true");
    } else {
      sonucYaz(r);
      alanlariYaz();
      degisti();
    }
    tabanAl();
  });
  /* Sayı alanında ve kaydırıcıda ok tuşları 1 mm (Shift ile 10 mm) oynatır */
  alanKutu.addEventListener("keydown", function (e) {
    var el = e.target, k = el.getAttribute("data-sayi") || el.getAttribute("data-kaydir");
    if (!k) return;
    if (e.key === "Enter") { e.preventDefault(); if (el.hasAttribute("data-sayi")) el.dispatchEvent(new Event("change", { bubbles: true })); return; }
    var kaydirici = el.hasAttribute("data-kaydir");
    var yon = e.key === "ArrowUp" || (kaydirici && e.key === "ArrowRight") ? 1 : e.key === "ArrowDown" || (kaydirici && e.key === "ArrowLeft") ? -1 : 0;
    if (!yon) return;
    e.preventDefault();
    sonucYaz(uygula(k, Math.max(0, deger(k) + yon * (e.shiftKey && k !== "n" ? 10 : 1)), true));
    alanlariYaz();
    degisti();
    tabanAl();
  });
  $("olculer").addEventListener("submit", function (e) { e.preventDefault(); });
  alanKutu.addEventListener("focusin", function (e) {
    var k = e.target.getAttribute("data-sayi") || e.target.getAttribute("data-kaydir") || e.target.getAttribute("data-sec") || "";
    durum.etkin = k;
    tabanAl();
    resimCiz();
  });
  alanKutu.addEventListener("focusout", function () { durum.etkin = ""; resimCiz(); });

  /* ============================== TEKNİK RESİM ============================== */
  var svg = $("teknik"), resimKutu = $("resim");
  function f(n) { return Math.round(n * 10) / 10; }
  function cizgi(x1, y1, x2, y2, sinif) { return '<line x1="' + f(x1) + '" y1="' + f(y1) + '" x2="' + f(x2) + '" y2="' + f(y2) + '"' + (sinif ? ' class="' + sinif + '"' : "") + "/>"; }
  function kutu(x, y, w, h, sinif, dolgu) { return '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(Math.max(0, w)) + '" height="' + f(Math.max(0, h)) + '" class="' + sinif + '"' + (dolgu ? ' fill="url(#tarama)"' : "") + "/>"; }
  function daire(x, y, r, sinif) { return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" class="' + sinif + '"/>'; }
  function yazi(x, y, metin, capa, dondur) {
    return '<text x="' + f(x) + '" y="' + f(y) + '" text-anchor="' + (capa || "middle") + '"' + (dondur ? ' transform="rotate(-90 ' + f(x) + " " + f(y) + ')"' : "") + ">" + metin + "</text>";
  }
  function ok(x, y, ux, uy) {
    return '<path class="ok" d="M' + f(x) + " " + f(y) + "L" + f(x - ux * 9 - uy * 3) + " " + f(y - uy * 9 + ux * 3) + "L" + f(x - ux * 9 + uy * 3) + " " + f(y - uy * 9 - ux * 3) + 'Z"/>';
  }
  function boyGenisligi(m) { return m.length * 7.6 + 6; }
  function grup(key, ic) { return '<g class="olcu' + (key && key === durum.etkin ? " etkin" : "") + '">' + ic + "</g>"; }

  /* Yatay ölçü: uzatma çizgileri y0'dan, ölçü çizgisi y'de. Dar aralıkta oklar dışarıdan gelir */
  function olcuY(key, x1, x2, y0, y, metin) {
    var yon = y > y0 ? 1 : -1, w = x2 - x1, s = cizgi(x1, y0 + yon * 3, x1, y + yon * 5) + cizgi(x2, y0 + yon * 3, x2, y + yon * 5);
    if (w >= 24) s += cizgi(x1, y, x2, y) + ok(x1, y, -1, 0) + ok(x2, y, 1, 0);
    else s += cizgi(x1 - 14, y, x2 + 14, y) + ok(x1, y, 1, 0) + ok(x2, y, -1, 0);
    if (w >= boyGenisligi(metin) + 16) s += yazi((x1 + x2) / 2, y - 5, metin);
    else if (w >= boyGenisligi(metin)) s += yazi((x1 + x2) / 2, y + (yon > 0 ? 15 : -5), metin);
    else s += yazi((x1 + x2) / 2, y + (yon > 0 ? 17 : -7), metin);
    return grup(key, s);
  }
  /* Dikey ölçü: uzatma çizgileri x0'dan, ölçü çizgisi x'te; yazı alttan yukarı okunur */
  function olcuD(key, y1, y2, x0, x, metin) {
    var yon = x > x0 ? 1 : -1, h = y2 - y1, s = cizgi(x0 + yon * 3, y1, x + yon * 5, y1) + cizgi(x0 + yon * 3, y2, x + yon * 5, y2);
    if (h >= 24) s += cizgi(x, y1, x, y2) + ok(x, y1, 0, -1) + ok(x, y2, 0, 1);
    else s += cizgi(x, y1 - 14, x, y2 + 14) + ok(x, y1, 0, 1) + ok(x, y2, 0, -1);
    s += yazi(x - 5, (y1 + y2) / 2, metin, "middle", true);
    return grup(key, s);
  }
  /* Kılavuz çizgisiyle not: (x,y) noktasından (tx,ty)'ye */
  function kilavuz(key, x, y, tx, ty, metin) {
    var sag = tx >= x, L = Math.hypot(x - tx, y - ty) || 1;
    return grup(key, '<path class="cz" d="M' + f(x) + " " + f(y) + "L" + f(tx) + " " + f(ty) + "h" + (sag ? 8 : -8) + '"/>' + ok(x, y, (x - tx) / L, (y - ty) / L) +
      yazi(tx + (sag ? 11 : -11), ty + 4, metin, sag ? "start" : "end"));
  }
  /* Kırma çizgisi: uzun parçanın ortasından bir şerit çıkarılmış gösterilir */
  function kirma(x, y, h) {
    var yol = function (dx) { return "M" + f(x + dx) + " " + f(y - 8) + "C" + f(x + dx + 9) + " " + f(y + h * 0.3) + " " + f(x + dx - 9) + " " + f(y + h * 0.65) + " " + f(x + dx) + " " + f(y + h + 8); };
    return '<path d="' + yol(-4) + "L" + f(x + 4) + " " + f(y + h + 8) + "C" + f(x - 5) + " " + f(y + h * 0.65) + " " + f(x + 13) + " " + f(y + h * 0.3) + " " + f(x + 4) + " " + f(y - 8) + 'Z" style="fill:var(--kagit)"/>' +
      '<path d="' + yol(-4) + '" class="ince"/><path d="' + yol(4) + '" class="ince"/>';
  }
  function boyu(L, kesit, kat) { return Math.min(L, kesit * kat); }

  /* Her görünüş: {w, h (mm), sol, sag, ust, alt (px), ad, ciz(x, y, s)} */
  function gorunusler(t, o) {
    var list = [];
    if (t === "burc") {
      var Lc = boyu(o.L, o.D, 3.2), kesik = Lc < o.L;
      list.push({ ad: "Ön görünüş", w: o.D, h: o.D, sol: 14, sag: 14, ust: 16, alt: 14, ciz: function (x, y, s) {
        var r = o.D * s / 2, cx = x + r, cy = y + r;
        return daire(cx, cy, r, "dolgu") + (o.d ? daire(cx, cy, o.d * s / 2, "g") : "") + cizgi(cx - r - 10, cy, cx + r + 10, cy, "eksen") + cizgi(cx, cy - r - 10, cx, cy + r + 10, "eksen");
      } });
      list.push({ ad: "Boyuna kesit", w: Lc, h: o.D, sol: o.d ? 36 : 14, sag: 40, ust: 16, alt: 46, ciz: function (x, y, s) {
        var W = Lc * s, H = o.D * s, h = o.d * s, et = (H - h) / 2, m = "";
        if (o.d) m += kutu(x, y, W, et, "tarali", true) + kutu(x, y + H - et, W, et, "tarali", true) + kutu(x, y + et, W, h, "g");
        else m += kutu(x, y, W, H, "tarali", true);
        m += cizgi(x - 10, y + H / 2, x + W + 10, y + H / 2, "eksen");
        if (kesik) m += kirma(x + W * 0.55, y, H);
        m += olcuY("L", x, x + W, y + H, y + H + 26, mm(o.L)) + olcuD("D", y, y + H, x + W, x + W + 27, "Ø " + sayi(o.D));
        if (o.d) m += olcuD(durum.etkin === "et" ? "et" : "d", y + et, y + H - et, x, x - 20, "Ø " + sayi(o.d));
        return m;
      } });
    } else if (t === "mil") {
      var say = o.kademe, caplar = [], boylar = [], D = 0, toplam = 0, i;
      for (i = 1; i <= say; i++) { caplar.push(o["d" + i]); boylar.push(o["l" + i]); D = Math.max(D, o["d" + i]); toplam += o["l" + i]; }
      var cizBoy = boylar.map(function (l) { return boyu(l, D, 2.4); });
      /* çok kısa kademe de görünsün */
      var enKisa = Math.max.apply(null, cizBoy) * 0.07, kisaldi = false;
      cizBoy = cizBoy.map(function (l, k) { var c = Math.max(l, enKisa); if (c !== boylar[k]) kisaldi = true; return c; });
      var W = cizBoy.reduce(function (a, b) { return a + b; }, 0);
      list.push({ ad: "Uçtan görünüş", w: D, h: D, sol: 14, sag: 14, ust: 44, alt: 14, ciz: function (x, y, s) {
        var r = D * s / 2, cx = x + r, cy = y + r;
        var m = daire(cx, cy, caplar[0] * s / 2, "dolgu");
        caplar.forEach(function (c, k) {          // soldan bakınca ilk kademeden büyük olanlar arkada görünür
          if (k && c > Math.max.apply(null, caplar.slice(0, k))) m = daire(cx, cy, c * s / 2, "dolgu") + m;
        });
        return m + cizgi(cx - r - 9, cy, cx + r + 9, cy, "eksen") + cizgi(cx, cy - r - 9, cx, cy + r + 9, "eksen");
      } });
      list.push({ ad: "Yan görünüş", w: W, h: D, sol: 24, sag: 24, ust: 44, alt: 74, ciz: function (x, y, s) {
        var cy = y + D * s / 2, px = x, m = "", ust = "", alt = "", sonSag = -1e9, sira = 0;
        caplar.forEach(function (c, k) {
          var w = cizBoy[k] * s, h = c * s;
          m += kutu(px, cy - h / 2, w, h, "dolgu");
          if (cizBoy[k] < boylar[k]) m += kirma(px + w / 2, cy - h / 2, h);
          var metin = "Ø " + sayi(c), genis = boyGenisligi(metin), orta = px + w / 2;
          sira = orta - genis / 2 < sonSag + 2 ? sira + 1 : 0;
          sonSag = orta + genis / 2;
          var ty = y - 12 - (sira % 2) * 18;
          ust += grup("d" + (k + 1), '<path class="cz" d="M' + f(orta) + " " + f(cy - h / 2) + "V" + f(ty + 4) + '"/>' + ok(orta, cy - h / 2, 0, 1) + yazi(orta, ty, metin));
          alt += olcuY("l" + (k + 1), px, px + w, cy + h / 2, y + D * s + 22 + (w < boyGenisligi(sayi(boylar[k])) && k % 2 ? 14 : 0), sayi(boylar[k]));
          px += w;
        });
        return m + cizgi(x - 14, cy, px + 14, cy, "eksen") + ust + alt +
          olcuY("", x, px, cy + caplar[0] * s / 2, y + D * s + 58, mm(toplam));
      } });
      if (kisaldi) list.kisaldi = true;
    } else if (t === "flans") {
      var tw = o.t;
      list.push({ ad: "Ön görünüş", w: o.D, h: o.D, sol: 14, sag: 14, ust: 34, alt: 46, ciz: function (x, y, s) {
        var R = o.D * s / 2, cx = x + R, cy = y + R, m = daire(cx, cy, R, "dolgu");
        if (o.d) m += daire(cx, cy, o.d * s / 2, "g");
        m += daire(cx, cy, o.k * s / 2, "eksen") + cizgi(cx - R - 10, cy, cx + R + 10, cy, "eksen") + cizgi(cx, cy - R - 10, cx, cy + R + 10, "eksen");
        var hr = o.dh * s / 2, i, a, hx, hy;
        for (i = 0; i < o.n; i++) {
          a = -Math.PI / 2 + i * 2 * Math.PI / o.n;
          hx = cx + Math.cos(a) * o.k * s / 2; hy = cy + Math.sin(a) * o.k * s / 2;
          m += daire(hx, hy, hr, "g");
        }
        m += kilavuz(durum.etkin === "n" ? "n" : "dh", cx, cy - o.k * s / 2 - hr, cx + Math.min(R * 0.45, 40), y - 16, o.n + " × Ø " + sayi(o.dh));
        return m + olcuY("D", cx - R, cx + R, cy, y + o.D * s + 28, "Ø " + sayi(o.D));
      } });
      list.push({ ad: "A-A kesiti", w: tw, h: o.D, sol: o.d ? 34 : 14, sag: 58, ust: 34, alt: 46, ciz: function (x, y, s) {
        var H = o.D * s, W = Math.max(6, tw * s), cy = y + H / 2, m = kutu(x, y, W, H, "tarali", true);
        var bos = function (orta, h) { return kutu(x, orta - h / 2, W, h, "dolgu"); };
        if (o.d) m += bos(cy, o.d * s);
        m += bos(cy - o.k * s / 2, o.dh * s) + bos(cy + o.k * s / 2, o.dh * s);
        m += cizgi(x - 8, cy, x + W + 8, cy, "eksen") + cizgi(x - 8, cy - o.k * s / 2, x + W + 8, cy - o.k * s / 2, "eksen") + cizgi(x - 8, cy + o.k * s / 2, x + W + 8, cy + o.k * s / 2, "eksen");
        if (o.d) m += olcuD("d", cy - o.d * s / 2, cy + o.d * s / 2, x, x - 18, "Ø " + sayi(o.d));
        m += olcuD("k", cy - o.k * s / 2, cy + o.k * s / 2, x + W, x + W + 34, "DD Ø " + sayi(o.k));
        return m + olcuY("t", x, x + W, y + H, y + H + 28, sayi(o.t));
      } });
    } else if (t === "plaka") {
      var p = delikler(o);
      list.push({ ad: "Ön görünüş", w: o.a, h: o.b, sol: 40, sag: 14, ust: p.length ? 58 : 16, alt: 46, ciz: function (x, y, s) {
        var W = o.a * s, H = o.b * s, r = o.dh * s / 2, m = kutu(x, y, W, H, "dolgu");
        p.forEach(function (q) {
          var cx = x + q[0] * s, cy = y + q[1] * s;
          m += daire(cx, cy, r, "g") + cizgi(cx - r - 5, cy, cx + r + 5, cy, "eksen") + cizgi(cx, cy - r - 5, cx, cy + r + 5, "eksen");
        });
        m += olcuY("a", x, x + W, y + H, y + H + 28, mm(o.a)) + olcuD("b", y, y + H, x, x - 22, sayi(o.b));
        if (p.length) {
          m += olcuY("e", x, x + p[0][0] * s, y + p[0][1] * s, y - 14, sayi(o.e));
          var son = p[1], sx = x + son[0] * s, sy = y + son[1] * s;
          m += kilavuz(durum.etkin === "n" ? "n" : "dh", sx - r * 0.7, sy - r * 0.7, Math.min(sx - r - 14, x + W * 0.66), y - 39, p.length + " × Ø " + sayi(o.dh));
        }
        return m;
      } });
      var kalinTw = o.t;
      list.push({ ad: "Yan kesit", w: kalinTw, h: o.b, sol: 14, sag: 14, ust: p.length ? 58 : 16, alt: 46, ciz: function (x, y, s) {
        list.kalinNot = o.t * s < 5;
        var W = Math.max(5, o.t * s), H = o.b * s, m = kutu(x, y, W, H, "tarali", true);
        var gorulen = {};
        p.forEach(function (q) {                  // kesit soldaki delik sırasından geçer
          if (q[0] !== o.e || gorulen[q[1]]) return;
          gorulen[q[1]] = true;
          m += kutu(x, y + (q[1] - o.dh / 2) * s, W, o.dh * s, "dolgu") + cizgi(x - 7, y + q[1] * s, x + W + 7, y + q[1] * s, "eksen");
        });
        return m + olcuY("t", x, x + W, y + H, y + H + 28, sayi(o.t));
      } });
    } else {
      var Lp = boyu(o.L, Math.max(o.a, o.b), 4.2), kisa = Lp < o.L;
      list.push({ ad: "Kesit", w: o.a, h: o.b, sol: 38, sag: 14, ust: 34, alt: 46, ciz: function (x, y, s) {
        var W = o.a * s, H = o.b * s, et = Math.max(2, o.t * s);
        var m = '<path class="tarali" fill="url(#tarama)" fill-rule="evenodd" d="M' + f(x) + " " + f(y) + "h" + f(W) + "v" + f(H) + "h" + f(-W) + "zM" + f(x + et) + " " + f(y + et) + "v" + f(H - 2 * et) + "h" + f(W - 2 * et) + "v" + f(-(H - 2 * et)) + 'z"/>';
        m += cizgi(x + W / 2, y - 8, x + W / 2, y + H + 8, "eksen") + cizgi(x - 8, y + H / 2, x + W + 8, y + H / 2, "eksen");
        m += kilavuz("t", x + W - et / 2, y + et / 2, x + W * 0.55, y - 16, "et " + sayi(o.t));
        return m + olcuY("a", x, x + W, y + H, y + H + 28, sayi(o.a)) + olcuD("b", y, y + H, x, x - 20, sayi(o.b));
      } });
      list.push({ ad: "Yan görünüş", w: Lp, h: o.b, sol: 16, sag: 16, ust: 34, alt: 46, ciz: function (x, y, s) {
        var W = Lp * s, H = o.b * s, et = Math.max(2, o.t * s), m = kutu(x, y, W, H, "dolgu");
        m += cizgi(x, y + et, x + W, y + et, "gizli") + cizgi(x, y + H - et, x + W, y + H - et, "gizli") + cizgi(x - 10, y + H / 2, x + W + 10, y + H / 2, "eksen");
        if (kisa) m += kirma(x + W * 0.55, y, H);
        return m + olcuY("L", x, x + W, y + H, y + H + 28, mm(o.L));
      } });
    }
    return list;
  }

  /* İki görünüşü yan yana ya da alt alta, ikisine aynı ölçekle yerleştirir; hangisi büyük çiziyorsa o */
  function yerlestir(v, W, H) {
    var bosluk = 18, baslik = 22, pay = 10, a = v[0], b = v[1];
    var yan = Math.min((W - 2 * pay - a.sol - a.sag - b.sol - b.sag - bosluk) / (a.w + b.w),
      (H - 2 * pay - baslik - Math.max(a.ust, b.ust) - Math.max(a.alt, b.alt)) / Math.max(a.h, b.h));
    var alt = Math.min((W - 2 * pay - Math.max(a.sol + a.sag, b.sol + b.sag)) / Math.max(a.w, b.w),
      (H - 2 * pay - 2 * baslik - a.ust - a.alt - b.ust - b.alt - 6) / (a.h + b.h));
    var s = Math.max(yan, alt, 0.001), m = "";
    function baslikYaz(g, cx, y) {
      var yarim = g.ad.length * 3.5 + 4;
      return '<text class="baslik-yazi" x="' + f(kis(cx, yarim, W - yarim)) + '" y="' + f(y) + '" text-anchor="middle">' + g.ad + "</text>";
    }
    if (yan >= alt) {
      var toplam = a.sol + a.w * s + a.sag + bosluk + b.sol + b.w * s + b.sag, x = (W - toplam) / 2;
      var ust = Math.max(a.ust, b.ust), boy = Math.max(a.h, b.h) * s, y0 = (H - (ust + boy + Math.max(a.alt, b.alt) + baslik)) / 2 + ust;
      /* dar görünüşlerin başlıkları birbirine binmesin */
      var ek = [a, b].map(function (g) { return Math.max(0, g.ad.length * 7 + 4 - (g.sol + g.w * s + g.sag)) / 2; });
      x = Math.max(2, x - ek[0] - ek[1]);
      [a, b].forEach(function (g, i) {
        x += ek[i];
        var gx = x + g.sol, gy = y0 + (boy - g.h * s) / 2;
        m += g.ciz(gx, gy, s) + baslikYaz(g, gx + g.w * s / 2, y0 + boy + Math.max(a.alt, b.alt) + 14);
        x += g.sol + g.w * s + g.sag + ek[i] + bosluk;
      });
    } else {
      var tb = a.ust + a.h * s + a.alt + b.ust + b.h * s + b.alt + 2 * baslik + 6, y = (H - tb) / 2;
      var sol = Math.max(a.sol, b.sol), sag = Math.max(a.sag, b.sag);
      [a, b].forEach(function (g) {
        var gx = sol + (W - sol - sag - g.w * s) / 2, gy = y + g.ust;
        m += g.ciz(gx, gy, s) + baslikYaz(g, gx + g.w * s / 2, gy + g.h * s + g.alt + 14);
        y = gy + g.h * s + g.alt + baslik + 6;
      });
    }
    return m;
  }

  function resimCiz() {
    var W = resimKutu.clientWidth, H = resimKutu.clientHeight;
    if (!W || !H) return;
    var v = gorunusler(tur(), olcu()), m = yerlestir(v, W, H);
    var not = v.kisaldi || (tur() === "burc" && boyu(olcu().L, olcu().D, 3.2) < olcu().L) || (tur() === "profil" && boyu(olcu().L, Math.max(olcu().a, olcu().b), 4.2) < olcu().L)
      ? "Uzun yerler kısaltılarak çizildi" : v.kalinNot ? "İnce sac, kalınlığı büyütülerek gösterildi" : "";
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("aria-label", "Teknik resim. " + parcaSatirlari().join(", ") + ".");
    svg.innerHTML = '<defs><pattern id="tarama" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)">' +
      '<rect width="7" height="7" style="fill:var(--kagit)"/><line x1="0" y1="0" x2="0" y2="7" class="tarama-cizgi"/></pattern></defs>' + m +
      (not ? '<text class="baslik-yazi" x="10" y="14">' + not + "</text>" : "");
  }

  /* ============================== GÖLGELİ GÖRÜNÜŞ ============================== */
  /* Parça x ekseni boyunca uzanır. Her ışın için silindir ve kutuların girdiği çıktığı yerler hesaplanır:
     parça = eklenenlerin birleşimi eksi çıkarılanlar. */
  var tuval = $("golge"), cx2 = tuval.getContext("2d");
  var bakis = { yaw: 0, pitch: 0 };
  function ilkBakis() {
    var t = tur();
    bakis.yaw = t === "flans" || t === "plaka" ? 0.62 : 0.72;
    bakis.pitch = t === "burc" || t === "profil" ? 0.42 : 0.36;
  }

  function sil(x0, x1, y, z, r) { return { sil: true, x0: x0, x1: x1, y: y, z: z, r: r }; }
  function blok(x0, x1, y0, y1, z0, z1) { return { sil: false, x0: x0, x1: x1, y0: y0, y1: y1, z0: z0, z1: z1 }; }

  /* Ölçülerden katı modeli kurar, yarıçapı 1 olan küreye sığdırır */
  function model() {
    var t = tur(), o = olcu(), ekle = [], cikar = [], torna = false, i;
    if (t === "burc") {
      var L = boyu(o.L, o.D, 4);
      ekle.push(sil(-L / 2, L / 2, 0, 0, o.D / 2));
      if (o.d) cikar.push(sil(-L, L, 0, 0, o.d / 2));
      torna = true;
    } else if (t === "mil") {
      var D = 0, boylar = [], top = 0;
      for (i = 1; i <= o.kademe; i++) D = Math.max(D, o["d" + i]);
      for (i = 1; i <= o.kademe; i++) { boylar.push(Math.max(boyu(o["l" + i], D, 2.6), D * 0.04)); top += boylar[i - 1]; }
      var x = -top / 2;
      for (i = 1; i <= o.kademe; i++) { ekle.push(sil(x, x + boylar[i - 1], 0, 0, o["d" + i] / 2)); x += boylar[i - 1]; }
      torna = true;
    } else if (t === "flans") {
      ekle.push(sil(-o.t / 2, o.t / 2, 0, 0, o.D / 2));
      if (o.d) cikar.push(sil(-o.D, o.D, 0, 0, o.d / 2));
      for (i = 0; i < o.n; i++) {
        var a = Math.PI / 2 - i * 2 * Math.PI / o.n;
        cikar.push(sil(-o.D, o.D, Math.sin(a) * o.k / 2, Math.cos(a) * o.k / 2, o.dh / 2));
      }
      torna = true;
    } else if (t === "plaka") {
      var th = Math.max(o.t, Math.max(o.a, o.b) * 0.008);
      ekle.push(blok(-th / 2, th / 2, -o.b / 2, o.b / 2, -o.a / 2, o.a / 2));
      delikler(o).forEach(function (q) { cikar.push(sil(-o.a, o.a, o.b / 2 - q[1], q[0] - o.a / 2, o.dh / 2)); });
    } else {
      var Lp = boyu(o.L, Math.max(o.a, o.b), 5);
      var et = Math.max(o.t, Math.max(o.a, o.b) * 0.012);
      ekle.push(blok(-Lp / 2, Lp / 2, -o.b / 2, o.b / 2, -o.a / 2, o.a / 2));
      cikar.push(blok(-Lp, Lp, -o.b / 2 + et, o.b / 2 - et, -o.a / 2 + et, o.a / 2 - et));
    }
    /* sınır noktaları */
    var nk = [], R = 0, altY = 0;
    ekle.forEach(function (p) {
      if (p.sil) for (var k = 0; k < 24; k++) {
        var c = Math.cos(k * Math.PI / 12) * p.r, s = Math.sin(k * Math.PI / 12) * p.r;
        nk.push([p.x0, c, s], [p.x1, c, s]);
      } else [p.x0, p.x1].forEach(function (x) { [p.y0, p.y1].forEach(function (y) { [p.z0, p.z1].forEach(function (z) { nk.push([x, y, z]); }); }); });
    });
    nk.forEach(function (q) { R = Math.max(R, Math.hypot(q[0], q[1], q[2])); altY = Math.min(altY, q[1]); });
    var k = 1 / R;
    ekle.concat(cikar).forEach(function (p) {
      (p.sil ? ["x0", "x1", "y", "z", "r"] : ["x0", "x1", "y0", "y1", "z0", "z1"]).forEach(function (a) { p[a] *= k; });
    });
    nk.forEach(function (q) { q[0] *= k; q[1] *= k; q[2] *= k; });
    return { ekle: ekle, cikar: cikar, nk: nk, taban: altY * k - 0.004, torna: torna, mil: t === "mil" };
  }

  /* Bir ilkelin ışını kestiği aralık: sonuc[0..3] = giriş t, çıkış t, giriş yüzü, çıkış yüzü.
     yüz: 0 x ucu, 1 silindir yanı, 2 y yüzü, 3 z yüzü */
  function kes(p, ox, oy, oz, dx, dy, dz, c) {
    var t0 = -1e9, t1 = 1e9, f0 = 0, f1 = 0, a, b, tmp;
    if (Math.abs(dx) < 1e-9) { if (ox < p.x0 || ox > p.x1) return false; }
    else {
      a = (p.x0 - ox) / dx; b = (p.x1 - ox) / dx;
      if (a > b) { tmp = a; a = b; b = tmp; }
      t0 = a; t1 = b;
    }
    if (p.sil) {
      var py = oy - p.y, pz = oz - p.z, A2 = dy * dy + dz * dz, B = py * dy + pz * dz, C = py * py + pz * pz - p.r * p.r;
      if (A2 < 1e-12) { if (C > 0) return false; }
      else {
        var D = B * B - A2 * C;
        if (D <= 0) return false;
        D = Math.sqrt(D);
        a = (-B - D) / A2; b = (-B + D) / A2;
        if (a > t0) { t0 = a; f0 = 1; }
        if (b < t1) { t1 = b; f1 = 1; }
      }
    } else {
      if (Math.abs(dy) < 1e-9) { if (oy < p.y0 || oy > p.y1) return false; }
      else {
        a = (p.y0 - oy) / dy; b = (p.y1 - oy) / dy;
        if (a > b) { tmp = a; a = b; b = tmp; }
        if (a > t0) { t0 = a; f0 = 2; }
        if (b < t1) { t1 = b; f1 = 2; }
      }
      if (Math.abs(dz) < 1e-9) { if (oz < p.z0 || oz > p.z1) return false; }
      else {
        a = (p.z0 - oz) / dz; b = (p.z1 - oz) / dz;
        if (a > b) { tmp = a; a = b; b = tmp; }
        if (a > t0) { t0 = a; f0 = 3; }
        if (b < t1) { t1 = b; f1 = 3; }
      }
    }
    if (t1 <= t0) return false;
    c.t0 = t0; c.t1 = t1; c.f0 = f0; c.f1 = f1; c.p = p;
    return true;
  }

  var havuzE = [], havuzC = [];
  for (var hi = 0; hi < 40; hi++) { havuzE.push({}); havuzC.push({}); }
  var sirali = [], siraliC = [];
  function t0Sira(a, b) { return a.t0 - b.t0; }
  var vurus = { t: 0, p: null, yuz: 0, ic: false };

  /* Işının parçaya ilk girdiği yer */
  function isin(M, ox, oy, oz, dx, dy, dz) {
    var i, n = 0, m = 0;
    /* model birim küreye sığar: küreyi ıskalayan ışın hiçbir şeye değmez */
    var od = ox * dx + oy * dy + oz * dz;
    if (ox * ox + oy * oy + oz * oz - od * od / (dx * dx + dy * dy + dz * dz) > 1.001) return false;
    for (i = 0; i < M.ekle.length; i++) if (kes(M.ekle[i], ox, oy, oz, dx, dy, dz, havuzE[n])) n++;
    if (!n) return false;
    for (i = 0; i < M.cikar.length; i++) if (kes(M.cikar[i], ox, oy, oz, dx, dy, dz, havuzC[m])) m++;
    sirali.length = 0; siraliC.length = 0;
    for (i = 0; i < n; i++) sirali.push(havuzE[i]);
    for (i = 0; i < m; i++) siraliC.push(havuzC[i]);
    if (n > 1) sirali.sort(t0Sira);
    if (m > 1) siraliC.sort(t0Sira);
    var j = 0;
    while (j < n) {
      var e = sirali[j], bas = e.t0, son = e.t1, bp = e.p, byuz = e.f0, ic = false;
      j++;
      while (j < n && sirali[j].t0 <= son + 1e-6) { if (sirali[j].t1 > son) son = sirali[j].t1; j++; }
      /* mil: kademe yüzü, daha önce girilen dar kademenin içindeyken girilen geniş kademenin yüzü değildir */
      var cur = bas;
      for (i = 0; i < m; i++) {
        var c = siraliC[i];
        if (c.t0 > cur + 1e-7) break;
        if (c.t1 > cur) { cur = c.t1; bp = c.p; byuz = c.f1; ic = true; }
      }
      if (cur < son - 1e-7 && son > 1e-4) { vurus.t = cur; vurus.p = bp; vurus.yuz = byuz; vurus.ic = ic; return true; }
    }
    return false;
  }

  function yumusak(a, b, v) { var t = kis((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  /* Stüdyo ortamı: yansıma yönüne göre parlaklık (ışık kutuları ve ufuk) */
  function ortam(rx, ry, rz) {
    var v = 0.16 + 0.5 * yumusak(-0.25, 0.7, ry);
    v += 0.55 * yumusak(0.30, 0.42, ry) * (1 - yumusak(0.62, 0.8, ry)) * yumusak(-0.5, 0.3, rz + rx * 0.4);
    v += 0.75 * yumusak(0.86, 0.97, -rz * 0.78 + rx * 0.2 + ry * 0.55);
    v += 0.35 * yumusak(0.9, 0.99, -rx * 0.9 + ry * 0.35);
    v -= 0.12 * yumusak(0.0, 0.12, 0.12 - Math.abs(ry + 0.02));
    return v;
  }
  function gurultu(n) { var s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }

  /* Net çizim satır satır yapılır, arada sayfaya nefes aldırılır; yeni bir istek gelirse eskisi bırakılır */
  var surum = 0;
  function ciz3d(kalite) {
    var sira = ++surum, is = boya(kalite);
    (function yurut() {
      if (sira === surum && !is.next().done) setTimeout(yurut, 0);
    })();
  }
  function* boya(kalite) {
    var cw = tuval.clientWidth, ch = tuval.clientHeight;
    if (!cw || !ch) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var olcek = kalite < 1 ? kalite : Math.min(dpr, Math.sqrt(260000 / (cw * ch)));
    var W = Math.max(2, Math.round(cw * olcek)), H = Math.max(2, Math.round(ch * olcek));
    var M = model(), mal = MALZEME[durum.malzeme];
    var cp = Math.cos(bakis.pitch), sp = Math.sin(bakis.pitch), cyw = Math.cos(bakis.yaw), syw = Math.sin(bakis.yaw);
    /* bakış: parçadan göze doğru (vx,vy,vz), ekran sağı (ux,0,uz), ekran yukarısı (wx,wy,wz) */
    var vx = -cp * cyw, vy = sp, vz = cp * syw;
    var ux = syw, uz = cyw;
    var wx = sp * cyw, wy = cp, wz = -sp * syw;
    var U = 6;
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    M.nk.forEach(function (q) {
      var d = U - (q[0] * vx + q[1] * vy + q[2] * vz);
      var x = (q[0] * ux + q[2] * uz) / d, y = (q[0] * wx + q[1] * wy + q[2] * wz) / d;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    });
    var z = Math.min(W * 0.93 / (x1 - x0), H * 0.8 / (y1 - y0));
    var mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - H * 0.02 / z;
    var ox = vx * U, oy = vy * U, oz = vz * U;
    /* ışık göze göre sabit: sol üst ön */
    var lx = -ux * 0.55 + wx * 0.75 + vx * 0.45, ly = wy * 0.75 + vy * 0.45, lz = -uz * 0.55 + wz * 0.75 + vz * 0.45;
    var ll = Math.hypot(lx, ly, lz); lx /= ll; ly /= ll; lz /= ll;

    var img = cx2.createImageData(W, H), px = img.data;
    var kimlik = new Int32Array(W * H), nrm = new Float32Array(W * H * 3);
    var us = Math.pow(2, (1 - mal.puruz) * 7);
    var r = [0, 0, 0, 0], enB = M.ekle.length + M.cikar.length;

    function zemin() { r[0] = r[1] = r[2] = r[3] = 0; return 0; }
    /* Yer gölgesi küçük çözünürlükte hesaplanır, bulanıklaştırılır ve parçanın arkasına yumuşak geçişle yazılır */
    function yerGolgesi(px) {
      var k = Math.max(3, Math.round(W / (kalite < 1 ? 45 : 72))), gw = Math.ceil(W / k) + 1, gh = Math.ceil(H / k) + 1;
      var alan = new Float32Array(gw * gh), ara = new Float32Array(gw * gh), yon = [], i, j, n;
      var isinSayisi = kalite < 1 ? 7 : 14;
      for (n = 0; n < isinSayisi; n++) {    /* yukarı bakan bir koni: altın açıyla dağıtılmış */
        var q = Math.sqrt((n + 0.5) / isinSayisi) * 0.62, aci = n * 2.39996;
        yon.push([Math.cos(aci) * q - 0.06, 1, Math.sin(aci) * q + 0.06]);
      }
      for (j = 0; j < gh; j++) for (i = 0; i < gw; i++) {
        var a = mx + (i * k - W / 2) / z, b = my - (j * k - H / 2) / z;
        var dx = -vx + ux * a + wx * b, dy = -vy + wy * b, dz = -vz + uz * a + wz * b;
        if (dy > -1e-4) continue;
        var t = (M.taban - oy) / dy, gx = ox + dx * t, gz = oz + dz * t, uzak = Math.hypot(gx, gz);
        if (t < 0 || uzak > 1.7) continue;
        var say = 0;
        for (n = 0; n < isinSayisi; n++) if (isin(M, gx, M.taban, gz, yon[n][0], yon[n][1], yon[n][2])) say++;
        alan[j * gw + i] = say / isinSayisi * (1 - yumusak(0.85, 1.7, uzak));
      }
      for (var tur3 = 0; tur3 < 3; tur3++) {   /* üç geçişli kutu bulanıklığı */
        for (j = 0; j < gh; j++) for (i = 0; i < gw; i++) ara[j * gw + i] = (alan[j * gw + Math.max(0, i - 1)] + alan[j * gw + i] + alan[j * gw + Math.min(gw - 1, i + 1)]) / 3;
        for (j = 0; j < gh; j++) for (i = 0; i < gw; i++) alan[j * gw + i] = (ara[Math.max(0, j - 1) * gw + i] + ara[j * gw + i] + ara[Math.min(gh - 1, j + 1) * gw + i]) / 3;
      }
      for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
        var p = (y * W + x) * 4, ortu = px[p + 3] / 255;
        if (ortu >= 1) continue;
        var fx = x / k, fy = y / k, x0i = fx | 0, y0i = fy | 0, tx = fx - x0i, ty = fy - y0i, q0 = y0i * gw + x0i;
        var v = (alan[q0] * (1 - tx) + alan[q0 + 1] * tx) * (1 - ty) + (alan[q0 + gw] * (1 - tx) + alan[q0 + gw + 1] * tx) * ty;
        var kenar = Math.min(1, x / (W * 0.14), (W - 1 - x) / (W * 0.14), (H - 1 - y) / (H * 0.08));
        var g = Math.min(0.72, v * 0.95) * (1 - ortu) * kenar, top = ortu + g;
        if (top <= 0) continue;
        var oran = ortu / top;               /* gölge siyah: rengi parçanın payı kadar kalır */
        px[p] *= oran; px[p + 1] *= oran; px[p + 2] *= oran; px[p + 3] = top * 255;
      }
    }
    /* r'ye renk ve örtücülük yazar, yüzey kimliğini döndürür */
    function ornek(sx, sy) {
      var a = mx + (sx - W / 2) / z, b = my - (sy - H / 2) / z;
      var dx = -vx + ux * a + wx * b, dy = -vy + wy * b, dz = -vz + uz * a + wz * b;
      var dl = Math.hypot(dx, dy, dz); dx /= dl; dy /= dl; dz /= dl;
      if (!isin(M, ox, oy, oz, dx, dy, dz)) return zemin(dx, dy, dz);
      var t = vurus.t, p = vurus.p, yuz = vurus.yuz, ic = vurus.ic;
      var hx = ox + dx * t, hy = oy + dy * t, hz = oz + dz * t, nx = 0, ny = 0, nz = 0, rr = 0;
      if (yuz === 0) nx = dx > 0 ? -1 : 1;
      else if (yuz === 2) ny = dy > 0 ? -1 : 1;
      else if (yuz === 3) nz = dz > 0 ? -1 : 1;
      else {
        ny = (hy - p.y) / p.r; nz = (hz - p.z) / p.r;
        if (ic) { ny = -ny; nz = -nz; }
      }
      /* takım izleri: tornalanan yüzde çevresel, sacda boyuna */
      var tx = 0, ty = 0, tz = 1, doku = 1, anizo = mal.metal && mal.puruz < 0.6;
      if (M.torna && !(yuz === 1 && ic)) {
        rr = Math.hypot(hy, hz) || 1e-6;
        if (yuz === 0) { ty = -hz / rr; tz = hy / rr; doku = 1 + (gurultu(Math.floor(rr * 130)) - 0.5) * 0.13; }
        else { ty = -nz; tz = ny; doku = 1 + (gurultu(Math.floor(hx * 150)) - 0.5) * 0.09; }
      } else if (yuz === 0) { ty = 0; tz = 1; doku = 1 + (gurultu(Math.floor(hy * 240)) - 0.5) * 0.08; }
      else if (yuz === 1) { ty = -nz; tz = ny; }
      else { tx = 1; tz = 0; doku = 1 + (gurultu(Math.floor((yuz === 2 ? hz : hy) * 240)) - 0.5) * 0.07; }

      var nl = nx * lx + ny * ly + nz * lz, dif = Math.max(0, nl);
      var golgede = kalite >= 1 && dif > 0 && isin(M, hx + nx * 0.002, hy + ny * 0.002, hz + nz * 0.002, lx, ly, lz) ? 1 : 0;
      /* deliğin içi: ağızdan uzaklaştıkça kararır */
      var derin = 1;
      if (ic) {
        var icte = yuz === 1 ? Math.min(Math.abs(hx - M.ekle[0].x0), Math.abs(M.ekle[0].x1 - hx)) : 0;
        var yari = p.sil ? p.r : Math.min(p.y1 - p.y0, p.z1 - p.z0) / 2;
        derin = 1 - 0.6 * yumusak(0, 2.4 * yari, icte);
        if (!p.sil) derin = 1 - 0.55 * yumusak(0, 2.4 * yari, Math.min(Math.abs(hx - M.ekle[0].x0), Math.abs(M.ekle[0].x1 - hx)));
      }
      var vd = -(nx * dx + ny * dy + nz * dz);
      var rx = dx + 2 * vd * nx, ry = dy + 2 * vd * ny, rz = dz + 2 * vd * nz;
      var hax = lx - dx, hay = ly - dy, haz = lz - dz, hl = Math.hypot(hax, hay, haz) || 1;
      hax /= hl; hay /= hl; haz /= hl;
      var nh = Math.max(0, nx * hax + ny * hay + nz * haz), spek;
      if (anizo) {
        var th = tx * hax + ty * hay + tz * haz;
        spek = Math.pow(Math.max(0, 1 - th * th), us * 0.55) * (0.3 + 0.7 * nh) * 0.55 + Math.pow(nh, us * 2) * 0.35;
      } else spek = Math.pow(nh, us) * (mal.metal ? 0.25 : 0.35) * (1.2 - mal.puruz);
      if (golgede) spek *= 0.12;
      var isik = dif * (golgede ? 0.25 : 1), e, k, c;
      if (mal.metal) {
        e = ortam(rx, ry, rz);
        e = e * (1 - mal.puruz) + (0.42 + 0.22 * ry) * mal.puruz;
        for (k = 0; k < 3; k++) {
          c = mal.renk[k] * (0.10 + 0.34 * isik + 0.82 * e * (golgede ? 0.75 : 1)) * doku * derin;
          c += spek * derin * (0.45 + 0.55 * mal.renk[k]);
          r[k] = c;
        }
      } else {
        var dolgu = Math.max(0, nx * ux + nz * uz) * 0.14 + 0.1 * Math.max(0, vd);
        e = Math.pow(1 - Math.max(0, vd), 3) * 0.2;
        for (k = 0; k < 3; k++) r[k] = mal.renk[k] * (0.34 + 0.66 * isik + 0.1 * ny + dolgu) * derin + spek + e * derin;
      }
      r[3] = 1;
      var no = M.ekle.indexOf(p);
      if (no < 0) no = M.ekle.length + M.cikar.indexOf(p);
      r.nx = nx; r.ny = ny; r.nz = nz;
      return 1 + no * 4 + yuz;
    }
    function ton(c) { return c <= 0.8 ? c : 0.8 + 0.2 * (1 - Math.exp(-(c - 0.8) / 0.25)); }
    function yaz(i, cr, cg, cb, a) {
      px[i] = ton(cr) * 255; px[i + 1] = ton(cg) * 255; px[i + 2] = ton(cb) * 255; px[i + 3] = a * 255;
    }
    var x, y, i, n, an = performance.now();
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      n = y * W + x;
      var id = ornek(x + 0.5, y + 0.5);
      kimlik[n] = id;
      if (id) { nrm[n * 3] = r.nx; nrm[n * 3 + 1] = r.ny; nrm[n * 3 + 2] = r.nz; }
      yaz(n * 4, r[0], r[1], r[2], r[3]);
      if (x === W - 1 && kalite >= 1 && performance.now() - an > 30) { yield; an = performance.now(); }
    }
    /* yalnız kenar pikselleri dört örnekle yumuşatılır; keskin köşelere ince parlama eklenir */
    if (kalite >= 1) {
      var kayma = [[0.25, 0.375], [0.75, 0.125], [0.125, 0.875], [0.625, 0.625]];
      var farkli = function (p, q) {
        return kimlik[p] !== kimlik[q] || (kimlik[p] && nrm[p * 3] * nrm[q * 3] + nrm[p * 3 + 1] * nrm[q * 3 + 1] + nrm[p * 3 + 2] * nrm[q * 3 + 2] < 0.7);
      };
      for (y = 1; y < H - 1; y++) for (x = 1; x < W - 1; x++) {
        if (x === 1 && performance.now() - an > 30) { yield; an = performance.now(); }
        n = y * W + x;
        if (!farkli(n, n - 1) && !farkli(n, n + 1) && !farkli(n, n - W) && !farkli(n, n + W)) continue;
        var tr = 0, tg = 0, tb = 0, ta = 0;
        for (i = 0; i < 4; i++) {
          ornek(x + kayma[i][0], y + kayma[i][1]);
          tr += ton(r[0]) * r[3]; tg += ton(r[1]) * r[3]; tb += ton(r[2]) * r[3]; ta += r[3];
        }
        var par = kimlik[n] && kimlik[n + 1] && kimlik[n + W] && (farkli(n, n + 1) || farkli(n, n + W)) ? 0.09 : 0;
        i = n * 4;
        if (ta) { px[i] = (tr / ta + par) * 255; px[i + 1] = (tg / ta + par) * 255; px[i + 2] = (tb / ta + par) * 255; }
        px[i + 3] = ta / 4 * 255;
      }
    }
    yield;
    yerGolgesi(px);
    if (tuval.width !== W || tuval.height !== H) { tuval.width = W; tuval.height = H; }
    cx2.putImageData(img, 0, 0);
  }

  var bekleyen = 0, netZaman = 0;
  /* hizli: sürüklerken düşük çözünürlük, durunca net çizim */
  function golgeCiz(hizli) {
    clearTimeout(netZaman);
    if (hizli) {
      /* görünüş ekranda değilse ara kareler atlanır, kaydırıcı takılmasın */
      var yer = tuval.getBoundingClientRect();
      if (!bekleyen && yer.bottom > 0 && yer.top < window.innerHeight) bekleyen = requestAnimationFrame(function () { bekleyen = 0; ciz3d(0.42); });
      netZaman = setTimeout(function () { ciz3d(1); }, 220);
    } else netZaman = setTimeout(function () { cancelAnimationFrame(bekleyen); bekleyen = 0; ciz3d(1); }, 30);
  }

  var surukle = null;
  tuval.addEventListener("pointerdown", function (e) {
    surukle = { x: e.clientX, y: e.clientY };
    tuval.setPointerCapture(e.pointerId);
  });
  tuval.addEventListener("pointermove", function (e) {
    if (!surukle) return;
    bakis.yaw += (e.clientX - surukle.x) * 0.009;
    bakis.pitch = kis(bakis.pitch + (e.clientY - surukle.y) * 0.007, -0.15, 1.35);
    surukle = { x: e.clientX, y: e.clientY };
    golgeCiz(true);
  });
  ["pointerup", "pointercancel"].forEach(function (ad) { tuval.addEventListener(ad, function () { surukle = null; }); });
  tuval.addEventListener("keydown", function (e) {
    var d = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, 0.15], ArrowDown: [0, -0.15] }[e.key];
    if (!d) return;
    e.preventDefault();
    bakis.yaw += d[0];
    bakis.pitch = kis(bakis.pitch + d[1], -0.15, 1.35);
    golgeCiz();
  });
  $("bakis").addEventListener("click", function () { ilkBakis(); golgeCiz(); });

  /* ============================== PARÇA VE MESAJ ============================== */
  function parcaSatirlari() {
    var t = tur(), o = olcu(), s = [BICIMLER[durum.i].ad], i;
    if (t === "burc") {
      s.push("Dış çap: " + mm(o.D));
      s.push(o.d ? "İç çap: " + mm(o.d) + " (et " + mm(deger("et")) + ")" : "İçi dolu");
      s.push("Boy: " + mm(o.L));
    } else if (t === "mil") {
      for (i = 1; i <= o.kademe; i++) s.push(i + ". kademe: Ø " + sayi(o["d" + i]) + " × " + mm(o["l" + i]));
    } else if (t === "flans") {
      s.push("Dış çap: " + mm(o.D), o.d ? "İç çap: " + mm(o.d) : "Ortası dolu", "Kalınlık: " + mm(o.t), "Delik: " + o.n + " adet Ø " + sayi(o.dh), "Delik dairesi: Ø " + sayi(o.k));
    } else if (t === "plaka") {
      s.push("Ölçü: " + sayi(o.a) + " × " + mm(o.b), "Sac kalınlığı: " + mm(o.t));
      s.push(o.n ? "Delik: " + o.n + " adet Ø " + sayi(o.dh) + ", merkezi kenardan " + mm(o.e) : "Deliksiz");
    } else s.push("Kesit: " + sayi(o.a) + " × " + mm(o.b), "Et kalınlığı: " + mm(o.t), "Boy: " + mm(o.L));
    return s;
  }
  function adet() {
    var v = oku($("adet").value);
    return v >= 1 && v <= 1e7 && v === Math.round(v) ? v : 0;
  }
  function parcaMetni() {
    var s = parcaSatirlari(), n = adet(), kg = kilo(tur(), olcu(), durum.malzeme);
    s[0] = "Parça: " + s[0].toLocaleLowerCase("tr-TR");
    s.push("Malzeme: " + MALZEME[durum.malzeme].ad);
    s.push("Adet: " + (n ? sayi(n, 0) : "belirtilmedi"));
    s.push("Yaklaşık ağırlık: tanesi " + kiloYaz(kg) + (n > 1 ? ", toplam " + kiloYaz(kg * n) : ""));
    return s;
  }

  var liste = [];
  function mesaj() {
    var p = ["Merhaba, teklif istiyorum."], n = liste.length;
    if (n) liste.forEach(function (x, i) { p.push("", (i + 1) + ") " + x.join("\n")); });
    else p.push("", parcaMetni().join("\n"));
    var not = $("not").value.trim(), kimden = $("kimden").value.trim();
    if (not || kimden) p.push("");
    if (not) p.push("Not: " + not);
    if (kimden) p.push("Gönderen: " + kimden);
    return p.join("\n");
  }
  function mesajYaz() {
    $("mesaj").textContent = mesaj();
    var simdiki = liste.length ? parcaMetni().join("\n") : "";
    $("liste-notu").hidden = !liste.length || liste.some(function (x) { return x.join("\n") === simdiki; });
  }

  function antetYaz() {
    var n = adet(), kg = kilo(tur(), olcu(), durum.malzeme);
    var h = [["Firma", A.ad], ["Parça", BICIMLER[durum.i].ad], ["Malzeme", MALZEME[durum.malzeme].ad],
      ["Adet", n ? sayi(n, 0) : "Yazılmadı"], ["Ağırlık, yaklaşık", kiloYaz(kg)], ["Ölçüler", "mm"]];
    $("antet").innerHTML = h.map(function (x) { return "<div><dt>" + x[0] + "</dt><dd>" + esc(x[1]) + "</dd></div>"; }).join("");
    $("agirlik").textContent = kiloYaz(kg);
    $("agirlik-toplam").textContent = n > 1 ? sayi(n, 0) + " adet: " + kiloYaz(kg * n) : "tanesi";
  }

  function degisti(hizli) {
    resimCiz();
    antetYaz();
    mesajYaz();
    golgeCiz(hizli);
  }

  /* ---------- Biçim, malzeme, adet ---------- */
  var SIMGE = {
    burc: '<ellipse cx="12" cy="17" rx="7" ry="13"/><ellipse cx="12" cy="17" rx="3.5" ry="7"/><path d="M12 4h34c4 0 7 6 7 13s-3 13-7 13H12"/>',
    mil: '<path d="M4 11h13V5h22v8h15v8H39v8H17v-6H4z"/><path d="M1 17h56" stroke-dasharray="8 2 2 2"/>',
    flans: '<circle cx="29" cy="17" r="15.5"/><circle cx="29" cy="17" r="5.5"/><circle cx="29" cy="6.5" r="2"/><circle cx="29" cy="27.5" r="2"/><circle cx="18.500" cy="17" r="2"/><circle cx="39.500" cy="17" r="2"/>',
    plaka: '<path d="M6 4h46v26H6z"/><circle cx="12" cy="10" r="2.500"/><circle cx="46" cy="10" r="2.500"/><circle cx="12" cy="24" r="2.500"/><circle cx="46" cy="24" r="2.500"/>',
    profil: '<path d="M5 11h18v19H5zM8.500 14.500h11v12h-11zM5 11l14-8h34L23 11M53 3v19l-30 8"/>'
  };
  $("bicim-sec").innerHTML = BICIMLER.map(function (b, i) {
    return '<label><input type="radio" name="bicim" value="' + i + '"' + (i ? "" : " checked") + '><span><svg viewBox="0 0 58 34" aria-hidden="true">' + SIMGE[b.tur] + "</svg>" + esc(b.ad) + "</span></label>";
  }).join("");
  if (BICIMLER.length === 1) $("bicim-sec").className = "tek";
  $("bicim-sec").addEventListener("change", function (e) {
    durum.i = +e.target.value;
    durum.etkin = "";
    uyar("");
    ilkBakis();
    alanlariKur();
    degisti();
  });

  var malSec = $("malzeme");
  malSec.innerHTML = MALZEMELER.map(function (m) { return '<option value="' + m.malzeme + '">' + MALZEME[m.malzeme].ad + "</option>"; }).join("");
  function malzemeNotu() { $("malzeme-notu").textContent = "Yoğunluk " + sayi(MALZEME[durum.malzeme].yog, 2) + " g/cm³. Listede yoksa nota yazın."; }
  malSec.addEventListener("change", function () {
    durum.malzeme = malSec.value;
    malzemeNotu();
    degisti();
  });
  $("adet").addEventListener("input", function () { antetYaz(); mesajYaz(); });
  $("adet").addEventListener("change", function () {
    if ($("adet").value.trim() && !adet()) { uyar("Adet 1 ya da daha büyük bir tam sayı olmalı."); $("adet").setAttribute("aria-invalid", "true"); }
    else { uyar(""); $("adet").removeAttribute("aria-invalid"); }
  });
  $("not").addEventListener("input", mesajYaz);
  $("kimden").addEventListener("input", mesajYaz);

  function listeYaz() {
    $("liste").innerHTML = liste.map(function (x, i) {
      var ozet = x[0].replace("Parça: ", "") + ", " + x.filter(function (s) { return /^(Malzeme|Adet)/.test(s); }).join(", ").toLocaleLowerCase("tr-TR");
      return "<li><span>" + (i + 1) + ") " + esc(ozet) + '</span><button type="button" data-sil="' + i + '" aria-label="' + (i + 1) + '. parçayı listeden çıkar">Çıkar</button></li>';
    }).join("");
    $("ekle").textContent = liste.length ? "Sıradaki parçayı da ekle" : "Bu parçayı listeye ekle";
    mesajYaz();
  }
  $("ekle").addEventListener("click", function () {
    if (liste.length >= 8) return S.soyle("Bir mesaja en çok 8 parça sığar. Fazlası için listenizi dosya olarak gönderin.");
    liste.push(parcaMetni());
    listeYaz();
    S.soyle("Parça listeye eklendi. Mesajda artık listedeki parçalar var.");
  });
  $("liste").addEventListener("click", function (e) {
    var b = e.target.closest("[data-sil]");
    if (!b) return;
    liste.splice(+b.getAttribute("data-sil"), 1);
    listeYaz();
    $("ekle").focus();
  });

  /* ---------- Gönderme ---------- */
  function eposta(konu, metin) {
    if (taslak) return S.soyle("Gerçek sitede e-posta şu metinle açılır:\n" + metin);
    location.href = "mailto:" + A.eposta + "?subject=" + encodeURIComponent(konu) + "&body=" + encodeURIComponent(metin);
  }
  $("gonder-wa").addEventListener("click", function () { S.whatsapp(mesaj()); });
  $("gonder-eposta").addEventListener("click", function () { eposta("Teklif isteği", mesaj()); });
  var RESIM_METNI = "Merhaba, teknik resmimi ekte gönderiyorum. Teklif rica ediyorum.\n\nMalzeme:\nAdet:\nİstediğimiz teslim tarihi:";
  $("resim-wa").addEventListener("click", function () { S.whatsapp(RESIM_METNI); });
  $("resim-eposta").addEventListener("click", function () { eposta("Teknik resim ve teklif isteği", RESIM_METNI); });
  if (!A.eposta) {
    $("gonder-eposta").remove();
    $("resim-eposta").remove();
    $("resim-wa").className = "dugme ana";
  }
  $("kopyala").addEventListener("click", function () {
    var m = mesaj();
    function sec() {
      var r = document.createRange(), s = window.getSelection();
      r.selectNodeContents($("mesaj"));
      s.removeAllRanges();
      s.addRange(r);
      S.soyle("Mesaj seçildi, kopyalayabilirsiniz.");
    }
    if (navigator.clipboard) navigator.clipboard.writeText(m).then(function () { S.soyle("Mesaj kopyalandı."); }, sec);
    else sec();
  });

  /* ============================== ÖTEKİ BÖLÜMLER ============================== */
  function bolumKaldir(id) {
    var el = $(id);
    if (el) el.remove();
    document.querySelectorAll('nav a[href="#' + id + '"]').forEach(function (a) { a.remove(); });
  }
  function dolu(l) { return (l || []).filter(function (x) { return x && (x.ad || x.baslik); }); }

  var notVar = MALZEMELER.some(function (m) { return m.not; });
  if (!notVar) document.querySelector("#malzemeler th:last-child").remove();
  $("malzeme-tablo").innerHTML = MALZEMELER.map(function (m) {
    var v = MALZEME[m.malzeme];
    return '<tr><th scope="row">' + v.ad + "</th><td>" + sayi(v.yog, 2) + " g/cm³</td>" + (notVar ? "<td>" + esc(m.not || "") + "</td>" : "") + "</tr>";
  }).join("");

  var isler = dolu(A.isler);
  if (isler.length) $("is-listesi").innerHTML = isler.map(function (x) { return "<div><dt>" + esc(x.ad) + "</dt><dd>" + esc(x.metin) + "</dd></div>"; }).join("");
  else bolumKaldir("isler");

  var tezgahlar = dolu(A.tezgahlar);
  if (tezgahlar.length) $("tezgah-listesi").innerHTML = tezgahlar.map(function (x) { return "<li><strong>" + esc(x.ad) + "</strong><span>" + esc(x.bilgi) + "</span></li>"; }).join("");
  else bolumKaldir("tezgahlar");

  $("adimlar").innerHTML = dolu(A.adimlar).map(function (x) { return "<li><h3>" + esc(x.baslik) + "</h3><p>" + esc(x.metin) + "</p></li>"; }).join("");
  if (!A.adetBilgisi) $("adet-kutu").remove();
  if (!A.terminBilgisi) $("termin-kutu").remove();

  var belgeler = dolu(A.belgeler);
  if (belgeler.length) $("belge-listesi").innerHTML = belgeler.map(function (x) { return "<li><strong>" + esc(x.ad) + "</strong><span>" + esc(x.metin) + "</span></li>"; }).join("");
  else bolumKaldir("belgeler");

  var GUN = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"], bugun = (new Date().getDay() + 6) % 7 + 1;
  $("saatler").innerHTML = (A.saatler || []).map(function (s) {
    return "<tr" + (s.gun === bugun ? ' class="bugun"' : "") + "><td>" + GUN[s.gun - 1] + (s.gun === bugun ? " (bugün)" : "") + "</td><td>" + (s.ac ? esc(s.ac) + " - " + esc(s.kapa) : "Kapalı") + "</td></tr>";
  }).join("");

  /* ============================== BAŞLANGIÇ ============================== */
  ilkBakis();
  alanlariKur();
  malzemeNotu();
  antetYaz();
  listeYaz();
  var sonBoy = "";
  function boyut() {
    var s = resimKutu.clientWidth + "x" + resimKutu.clientHeight + " " + tuval.clientWidth + "x" + tuval.clientHeight;
    if (s === sonBoy) return;
    sonBoy = s;
    resimCiz();
    golgeCiz();
  }
  boyut();
  if (window.ResizeObserver) {
    var go = new ResizeObserver(function () { requestAnimationFrame(boyut); });
    go.observe(resimKutu);
    go.observe(tuval);
  } else window.addEventListener("resize", boyut);
  if (document.fonts) document.fonts.ready.then(resimCiz);
})();
