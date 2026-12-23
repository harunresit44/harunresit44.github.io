/* Sofra kurma, yeterlilik notu, masa ayırtma mesajı ve alttaki bölümler. */
(function () {
  "use strict";
  var A = window.AYAR, esc = Sablon.esc;
  var $ = function (id) { return document.getElementById(id); };
  var azHareket = window.matchMedia("(prefers-reduced-motion: reduce)");
  var yemek = {};
  A.yemekler.forEach(function (y) { yemek[y.id] = y; });
  function para(n) { return n.toLocaleString("tr-TR") + " ₺"; }
  function kucuk(s) { return s.toLocaleLowerCase("tr-TR"); }
  function sikis(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* Malatya saati: ziyaretçi nerede olursa olsun dükkânın saati */
  var GUN = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
  function simdi() {
    var p = {};
    new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Istanbul", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; });
    var t = new Date(Date.UTC(p.year, p.month - 1, p.day));
    return { tarih: t, gun: (t.getUTCDay() + 6) % 7 + 1, dk: p.hour * 60 + p.minute, saat: p.hour };
  }
  function dakika(s) { var p = s.split("."); return +p[0] * 60 + +p[1]; }
  function saatYaz(dk) { return ("0" + Math.floor(dk / 60)).slice(-2) + "." + ("0" + dk % 60).slice(-2); }
  function gunSaati(g) { return A.saatler.filter(function (s) { return s.gun === g; })[0]; }

  /* ================= SOFRA ================= */
  var masa = $("masa"), kapKutu = $("kaplar"), servisKutu = $("servisler");
  var kisi = 2, kaplar = [], sonKalkan = null, sira = 0, G = 0, Y = 0, ustKat = 1;
  var EN_COK = 14;

  /* kişi sayısına göre hangi kenara kaç servis */
  function kenarlar(dik) {
    var sirayla = dik ? ["alt", "ust", "sol", "sag", "sol", "sag", "sol", "sag"] : ["alt", "ust", "sol", "sag", "alt", "ust", "alt", "ust"];
    var k = { alt: 0, ust: 0, sol: 0, sag: 0 };
    for (var i = 0; i < kisi; i++) k[sirayla[i]]++;
    return k;
  }

  function servisBoyu() {
    var dik = Y > G * 1.02;
    if (dik) {
      var oran = kisi <= 2 ? 0.36 : kisi <= 4 ? 0.31 : 0.27;
      return Math.min(G * oran, Y * (kisi <= 4 ? 0.25 : 0.2), 150);
    }
    if (Y < 340) return Math.min(G * 0.22, Y * 0.29);
    return kisi <= 4 ? Math.min(G * 0.25, Y * 0.34, 215) : Math.min(G * 0.19, Y * 0.27, 160);
  }

  var eskiServis = 0;
  function servisKur() {
    var dik = Y > G * 1.02, k = kenarlar(dik), s = servisBoyu(), yer = [];
    ["alt", "ust", "sol", "sag"].forEach(function (yan) {
      for (var i = 0; i < k[yan]; i++) {
        var x, y, aci;
        if (yan === "alt" || yan === "ust") {
          x = G * (i + 1) / (k[yan] + 1);
          if (k[yan] === 3) x = G * [0.19, 0.5, 0.81][i];
          y = yan === "alt" ? Y - s * 0.5 - 4 : s * 0.5 + 4;
          aci = yan === "alt" ? 0 : 180;
        } else {
          var bas = k.ust ? s + 4 : 0, son = k.alt ? Y - s - 4 : Y;
          y = bas + (son - bas) * (i + 0.5) / k[yan];
          x = yan === "sol" ? s * 0.5 + 3 : G - s * 0.5 - 3;
          aci = yan === "sol" ? 90 : -90;
        }
        yer.push({ x: x, y: y, aci: aci });
      }
    });
    while (servisKutu.children.length > yer.length) servisKutu.removeChild(servisKutu.lastChild);
    yer.forEach(function (p, i) {
      var el = servisKutu.children[i];
      if (!el) {
        el = document.createElement("div");
        el.className = "servis";
        el.appendChild(Cizim.tuval("servis", 360));
        if (!azHareket.matches && i >= eskiServis) el.classList.add("yeni");
        servisKutu.appendChild(el);
      }
      el.style.width = el.style.height = s + "px";
      el.style.transform = "translate(" + (p.x - s / 2) + "px," + (p.y - s / 2) + "px) rotate(" + p.aci + "deg)";
    });
    eskiServis = yer.length;
  }

  /* yemeklerin duracağı orta alan */
  function ortaAlan() {
    var dik = Y > G * 1.02, k = kenarlar(dik), s = servisBoyu();
    var sol = k.sol ? s * 0.94 : 10, sag = k.sag ? s * 0.94 : 10, ust = k.ust ? s * 0.92 : 10, alt = k.alt ? s * 0.92 : 10;
    return { x: sol, y: ust, g: G - sol - sag, y2: Y - ust - alt };
  }

  function diz() {
    var alan = ortaAlan(), liste = kaplar.filter(function (k) { return !k.serbest; });
    var n = Math.max(liste.length, 1), en = 0, sutun = 1;
    for (var c = 1; c <= n; c++) {
      var h = Math.min(alan.g / c, alan.y2 / Math.ceil(n / c));
      if (h > en) { en = h; sutun = c; }
    }
    var satir = Math.ceil(n / sutun);
    var taban = Math.max(48, Math.min(en * 1.04, Math.min(G, Y) * 0.46, 250));
    var adimX = Math.min(alan.g / sutun, taban * 1.02), adimY = Math.min(alan.y2 / satir, taban * 1.02);
    liste.forEach(function (k, i) {
      var r = Math.floor(i / sutun), buSatir = r === satir - 1 ? liste.length - r * sutun : sutun;
      var cx = alan.x + alan.g / 2 + (i % sutun - (buSatir - 1) / 2) * adimX;
      var cy = alan.y + alan.y2 / 2 + (r - (satir - 1) / 2) * adimY;
      cx += ((k.no * 37) % 7 - 3) * 1.2; cy += ((k.no * 53) % 7 - 3) * 1.2;
      k.x = cx / G; k.y = cy / Y;
    });
    kaplar.forEach(function (k) { yerlestir(k, taban); });
    $("bos-not").hidden = kaplar.length > 0;
    var n1 = $("bos-not"), al = ortaAlan();
    n1.style.left = al.x + al.g / 2 + "px"; n1.style.top = al.y + al.y2 / 2 + "px";
    n1.style.width = Math.min(al.g, 260) + "px";
  }

  function yerlestir(k, taban) {
    if (taban) k.boy = Math.max(46, taban * yemek[k.id].boy);
    var b = k.boy;
    var x = sikis(k.x * G, b * 0.4, G - b * 0.4), y = sikis(k.y * Y, b * 0.4, Y - b * 0.4);
    k.el.style.width = k.el.style.height = b + "px";
    k.el.style.transform = "translate(" + (x - b / 2) + "px," + (y - b / 2) + "px)";
  }

  function ekle(id, secenek) {
    if (kaplar.length >= EN_COK) return Sablon.soyle("Masa doldu. Yeni yemek için bir tabak kaldırın.");
    var y = yemek[id], el = document.createElement("button");
    el.type = "button";
    el.className = "kap" + (y.sicak ? " sicak" : "");
    el.setAttribute("aria-label", y.ad + ", masada. Kaldırmak için Enter.");
    el.innerHTML = '<span class="kap-ic"><span class="golge"></span>' + (y.sicak ? '<span class="buhar"><i></i><i></i><i></i></span>' : "") + "</span>";
    var ic = el.firstChild;
    ic.insertBefore(Cizim.tuval(id, 480), ic.children[1] || null);
    var k = { id: id, el: el, no: ++sira, x: 0.5, y: 0.5, boy: 100, serbest: false };
    if (secenek && secenek.yer) { k.x = secenek.yer[0]; k.y = secenek.yer[1]; k.serbest = true; }
    el.style.zIndex = ++ustKat;
    el.classList.add("ilk");
    kaplar.push(k);
    kapKutu.appendChild(el);
    bagla(k);
    diz();
    void el.offsetWidth;
    el.classList.remove("ilk");
    if (!azHareket.matches && ic.animate) {
      ic.children[1].animate([{ transform: "translateY(-46px) scale(1.34) rotate(-9deg)", opacity: 0 }, { opacity: 1, offset: 0.35 }, { transform: "translateY(2px) scale(.98)", offset: 0.82 }, { transform: "none", opacity: 1 }], { duration: 620, easing: "cubic-bezier(.25,.7,.3,1)" });
      ic.children[0].animate([{ transform: "translate(34px,48px) scale(1.25)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 620, easing: "cubic-bezier(.25,.7,.3,1)" });
    }
    sonKalkan = null; $("geri-koy").hidden = true;
    $("durum").textContent = y.ad + " sofraya kondu.";
    guncelle();
  }

  function kaldir(k, odakla) {
    var i = kaplar.indexOf(k);
    if (i < 0) return;
    kaplar.splice(i, 1);
    sonKalkan = { id: k.id, yer: k.serbest ? [k.x, k.y] : null };
    k.el.disabled = true;
    k.el.classList.add("kalkiyor");
    setTimeout(function () { k.el.remove(); }, azHareket.matches ? 0 : 320);
    $("durum").textContent = yemek[k.id].ad + " sofradan kalktı.";
    $("geri-koy").hidden = false;
    diz(); guncelle();
    if (odakla) {
      var sonraki = kaplar[Math.min(i, kaplar.length - 1)];
      (sonraki ? sonraki.el : $("geri-koy")).focus({ preventScroll: true });
    }
  }
  $("geri-koy").addEventListener("click", function () {
    if (sonKalkan) ekle(sonKalkan.id, sonKalkan.yer ? { yer: sonKalkan.yer } : null);
  });

  function bagla(k) {
    var el = k.el, bas = null, tasindi = false;
    el.addEventListener("pointerdown", function (e) {
      if (e.button) return;
      bas = { x: e.clientX, y: e.clientY, kx: sikis(k.x * G, 0, G), ky: sikis(k.y * Y, 0, Y) };
      tasindi = false;
      try { el.setPointerCapture(e.pointerId); } catch (h) {}
    });
    el.addEventListener("pointermove", function (e) {
      if (!bas) return;
      var dx = e.clientX - bas.x, dy = e.clientY - bas.y;
      if (!tasindi && dx * dx + dy * dy < 64) return;
      if (!tasindi) { tasindi = true; el.classList.add("tutuluyor"); el.style.zIndex = ++ustKat; k.serbest = true; }
      k.x = sikis(bas.kx + dx, k.boy * 0.4, G - k.boy * 0.4) / G;
      k.y = sikis(bas.ky + dy, k.boy * 0.4, Y - k.boy * 0.4) / Y;
      yerlestir(k);
    });
    el.addEventListener("pointerup", function () {
      if (!bas) return;
      bas = null;
      el.classList.remove("tutuluyor");
      if (!tasindi) kaldir(k);
    });
    el.addEventListener("pointercancel", function () { bas = null; el.classList.remove("tutuluyor"); });
    /* klavye: Enter ve Boşluk click üretir, detail 0 olur */
    el.addEventListener("click", function (e) { if (e.detail === 0) kaldir(k, true); });
    el.addEventListener("keydown", function (e) {
      var yon = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (yon) {
        e.preventDefault();
        k.serbest = true;
        el.style.zIndex = ++ustKat;
        k.x = sikis(k.x * G + yon[0] * 16, k.boy * 0.4, G - k.boy * 0.4) / G;
        k.y = sikis(k.y * Y + yon[1] * 16, k.boy * 0.4, Y - k.boy * 0.4) / Y;
        yerlestir(k);
      } else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); kaldir(k, true); }
    });
  }

  function olc() {
    var g = masa.clientWidth, h = masa.clientHeight;
    if (!g || (g === G && h === Y)) return;
    G = g; Y = h;
    Cizim.masa($("tahta"), G, Y, Math.min(window.devicePixelRatio || 1, 2));
    servisKur(); diz();
  }

  /* ---------- kişi ve yemek seçimi ---------- */
  $("kisiler").innerHTML = [1, 2, 3, 4, 5, 6, 7, 8].map(function (n) {
    return '<label class="cip"><input type="radio" name="kisi" value="' + n + '"' + (n === kisi ? " checked" : "") + "><span>" + n + '<span class="gizli"> kişi</span></span></label>';
  }).join("");
  $("kisiler").addEventListener("change", function (e) {
    kisi = +e.target.value;
    servisKur(); diz(); guncelle();
  });

  $("secici").innerHTML = A.yemekler.map(function (y) {
    return '<li><button type="button" data-id="' + y.id + '"><span class="resim"></span><b>' + esc(y.kisa) + "</b><small>" + para(y.fiyat) + '</small><em class="adet" hidden></em></button></li>';
  }).join("");
  $("secici").querySelectorAll("button").forEach(function (b) {
    b.querySelector(".resim").appendChild(Cizim.tuval(b.dataset.id, 200));
  });
  $("secici").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) ekle(b.dataset.id);
  });

  /* ---------- yeterlilik ve toplam ---------- */
  function sayim() {
    var s = {};
    kaplar.forEach(function (k) { s[k.id] = (s[k.id] || 0) + 1; });
    return s;
  }
  function yeterNotu(s) {
    var ana = 0, ara = 0, ekmek = 0, icecek = 0, tatli = 0;
    Object.keys(s).forEach(function (id) {
      var y = yemek[id], p = y.kisi * s[id];
      if (y.tur === "ana") ana += p; else if (y.tur === "ara") ara += p; else if (y.tur === "ekmek") ekmek += p; else if (y.tur === "icecek") icecek += p; else tatli += p;
    });
    var doyum = ana + Math.min(ara, kisi) * 0.4, oran = sikis(doyum / kisi, 0, 1), m, kisa;
    if (!kaplar.length) { m = kisi + " kişilik masa boş. Bir ana yemekle başlayın."; kisa = "masa boş"; }
    else if (!ana) { m = "Sofrada ana yemek yok. Kebap ya da analı kızlı ekleyin."; kisa = "ana yemek yok"; }
    else if (doyum < kisi) { m = kisi + " kişiye az gelebilir, bir ana yemek daha ekleyin."; kisa = "az gelebilir"; }
    else if (ana + ara * 0.5 > kisi * 2) { m = "Bu sofra " + kisi + " kişiye fazla bile. Artanı paket yaparız."; kisa = "bol geliyor"; }
    else if (!ekmek) { m = "Yemek yeter. Lavaşı unutmayın."; kisa = "lavaş yok"; }
    else if (!icecek) { m = "Yemek yeter. İçecek yok, ayran ekleyebilirsiniz."; kisa = "içecek yok"; }
    else if (!tatli) { m = "Sofra " + kisi + " kişiye yeter. Üstüne kayısı tatlısı iyi gider."; kisa = "yeter"; }
    else { m = "Tam " + kisi + " kişilik bir sofra oldu. Afiyet olsun."; kisa = "tam oldu"; }
    return { metin: m, kisa: kisa, oran: oran, tamam: doyum >= kisi };
  }

  function guncelle() {
    var s = sayim(), t = 0;
    Object.keys(s).forEach(function (id) { t += yemek[id].fiyat * s[id]; });
    var n = yeterNotu(s);
    $("yeter-metni").textContent = n.metin;
    $("yeter").classList.toggle("tamam", n.tamam);
    $("olcek-dolu").style.transform = "scaleX(" + n.oran + ")";
    $("toplam").textContent = para(t);
    $("kisa").textContent = para(t) + ", " + kisi + " kişiye " + (n.kisa === "masa boş" || n.kisa === "ana yemek yok" ? "henüz yetmez" : n.kisa);
    $("secici").querySelectorAll("button").forEach(function (b) {
      var a = s[b.dataset.id] || 0, e = b.querySelector(".adet");
      e.hidden = !a; e.textContent = a;
      b.setAttribute("aria-label", yemek[b.dataset.id].ad + ", " + para(yemek[b.dataset.id].fiyat) + ". Sofraya ekle." + (a ? " Masada " + a + " tane." : ""));
    });
    mesajYaz();
  }

  /* ---------- gün, saat, mesaj ---------- */
  var secGun = null, secSaat = null;
  function gunler() {
    var s = simdi(), d = [];
    for (var i = 0; i < 7; i++) {
      var t = new Date(s.tarih.getTime() + i * 864e5), g = (t.getUTCDay() + 6) % 7 + 1;
      var tarih = t.toLocaleDateString("tr-TR", { day: "numeric", month: "long", timeZone: "UTC" });
      if (!saatListesi(g, i === 0).length) continue;
      d.push({ i: i, g: g, ad: i === 0 ? "Bugün" : i === 1 ? "Yarın" : GUN[g - 1], tarih: tarih });
    }
    return d;
  }
  /* kapanıştan bir saat öncesine kadar yarım saatlik dilimler; bugün için en az yarım saat sonrası */
  function saatListesi(g, bugun) {
    var h = gunSaati(g), d = [];
    if (!h || !h.ac) return d;
    var bas = dakika(h.ac) + 60, son = dakika(h.kapa) - 60, simdiki = simdi().dk + 30;
    [bas, 600, 720, 750, 780, 810, 1020, 1080, 1140, 1170, 1200, 1230, 1260].forEach(function (dk) {
      if (dk >= bas && dk <= son && (!bugun || dk >= simdiki) && d.indexOf(dk) < 0) d.push(dk);
    });
    return d.sort(function (a, b) { return a - b; });
  }
  var GUNLER = gunler();
  $("gunler").innerHTML = GUNLER.map(function (g) {
    return '<label class="cip"><input type="radio" name="gun" value="' + g.i + '"><span><b>' + g.ad + "</b><small>" + g.tarih + "</small></span></label>";
  }).join("");
  function saatKur() {
    var g = secGun, liste = g ? saatListesi(g.g, g.i === 0) : saatListesi(6, false);
    if (secSaat != null && liste.indexOf(secSaat) < 0) secSaat = null;
    $("saatler-secim").innerHTML = liste.map(function (dk) {
      return '<label class="cip"><input type="radio" name="saat" value="' + dk + '"' + (dk === secSaat ? " checked" : "") + "><span>" + saatYaz(dk) + "</span></label>";
    }).join("");
  }

  function mesaj() {
    var s = sayim(), satir = ["Merhaba, masa ayırtmak istiyorum.", kisi + " kişiyiz."];
    if (secGun) satir.push("Gün: " + secGun.tarih + " " + GUN[secGun.g - 1] + (secSaat != null ? ", saat " + saatYaz(secSaat) : ""));
    else if (secSaat != null) satir.push("Saat: " + saatYaz(secSaat));
    var yemekler = A.yemekler.filter(function (y) { return s[y.id]; }).map(function (y) { return s[y.id] + " " + kucuk(y.ad); });
    if (yemekler.length) satir.push("Sofrada olsun: " + yemekler.join(", ") + ".");
    var isim = $("isim").value.trim();
    if (isim) satir.push("Adım: " + isim);
    return satir.join("\n");
  }
  function mesajYaz() { $("mesaj-metni").textContent = mesaj(); }

  $("ayirt").addEventListener("input", function (e) {
    if (e.target.name === "gun") { secGun = GUNLER.filter(function (g) { return g.i === +e.target.value; })[0]; saatKur(); }
    if (e.target.name === "saat") secSaat = +e.target.value;
    $("hata").hidden = true;
    mesajYaz();
  });
  function hazirMi() {
    var alan = !secGun ? "gun-alani" : secSaat == null ? "saat-alani" : null;
    if (!alan) return true;
    var h = $("hata");
    h.textContent = secGun ? "Saati seçin." : "Önce günü seçin.";
    $(alan).appendChild(h);
    h.hidden = false;
    var ilk = $(alan).querySelector("input");
    if (ilk) ilk.focus({ preventScroll: true });
    $(alan).scrollIntoView({ block: "center" });
    return false;
  }
  $("ayirt").addEventListener("submit", function (e) {
    e.preventDefault();
    if (hazirMi()) Sablon.whatsapp(mesaj());
  });
  $("kopyala").addEventListener("click", function () {
    if (!hazirMi()) return;
    var olmadi = function () { Sablon.soyle("Kopyalanamadı. Mesajı elle seçip kopyalayabilirsiniz."); };
    if (!navigator.clipboard) return olmadi();
    navigator.clipboard.writeText(mesaj()).then(function () { Sablon.soyle("Mesaj kopyalandı."); }, olmadi);
  });

  /* ================= MENÜ ================= */
  function acili(n) {
    if (!n) return "";
    var bir = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13 4c1-2 3-2 4-2" fill="none" stroke="#3f6b22" stroke-width="2" stroke-linecap="round"/><path d="M14 4c3 1 2 6-2 9-3 3-7 5-10 4 4-2 5-4 6-7s3-7 6-6z" fill="#b4230f"/></svg>';
    return '<span class="aci">' + new Array(n + 1).join(bir) + (n > 1 ? "acılı" : "az acılı") + "</span>";
  }
  var GRUP = [["ana", "Ana yemekler"], ["ara", "Çorba, ara sıcak ve salata"], ["ekmek icecek tatli", "Ekmek, içecek, tatlı"]];
  $("menu-govde").innerHTML = GRUP.map(function (g) {
    return '<div class="menu-grup"><h3>' + g[1] + "</h3><ul>" + A.yemekler.filter(function (y) { return g[0].indexOf(y.tur) > -1; }).map(function (y) {
      return '<li data-id="' + y.id + '"><span class="resim" aria-hidden="true"></span><div><h4>' + esc(y.ad) + "</h4><p>" + esc(y.metin) + '</p><p class="bilgi">' + acili(y.aci) +
        (y.alerjen ? "<span>İçinde: " + esc(y.alerjen) + "</span>" : "") + '</p></div><div class="fiyat"><strong>' + para(y.fiyat) + '</strong><button type="button" data-ekle="' + y.id + '" aria-label="' + esc(y.ad) + ' sofraya ekle">Sofraya ekle</button></div></li>';
    }).join("") + "</ul></div>";
  }).join("");
  $("menu-govde").querySelectorAll("li").forEach(function (li) {
    li.querySelector(".resim").appendChild(Cizim.tuval(li.dataset.id, 240));
  });
  $("menu-govde").addEventListener("click", function (e) {
    var b = e.target.closest("[data-ekle]");
    if (!b) return;
    var once = kaplar.length;
    ekle(b.dataset.ekle);
    if (kaplar.length > once) Sablon.soyle(yemek[b.dataset.ekle].ad + " sofranıza kondu.");
  });

  /* ================= GÜNÜN SAATİ ================= */
  var S = simdi();
  var bh = gunSaati(S.gun), acik = !!(bh && bh.ac && S.dk >= dakika(bh.ac) && S.dk < dakika(bh.kapa));
  var acilmadi = !!(bh && bh.ac && S.dk < dakika(bh.ac));
  var suan = acik ? A.ogunler.filter(function (o) { return S.saat >= o.bas && S.saat < o.bit; })[0] : null;
  $("ogun-sekme").innerHTML = A.ogunler.map(function (o) {
    return '<button type="button" data-ogun="' + o.id + '"><b>' + o.ad + "</b><small>" + saatYaz(o.bas * 60) + " - " + saatYaz(o.bit * 60) + "</small></button>";
  }).join("");
  function ogunSec(id) {
    var o = A.ogunler.filter(function (x) { return x.id === id; })[0];
    $("gunun").dataset.ogun = id;
    $("ogun-sekme").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.ogun === id); });
    $("ogun-baslik").textContent = o.baslik;
    $("ogun-metin").textContent = o.metin;
    $("ogun-liste").innerHTML = o.yemekler.map(function (y) { return "<li><span>" + esc(yemek[y].ad) + "</span><strong>" + para(yemek[y].fiyat) + "</strong></li>"; }).join("");
    var sahne = $("ogun-sahne");
    sahne.textContent = "";
    o.yemekler.forEach(function (y, i) {
      var d = document.createElement("div");
      d.className = "sahne-kap k" + (i + 1) + (yemek[y].sicak ? " sicak" : "");
      d.appendChild(Cizim.tuval(y, 480));
      if (yemek[y].sicak && i === 0) d.insertAdjacentHTML("beforeend", '<span class="buhar"><i></i><i></i><i></i></span>');
      sahne.appendChild(d);
    });
  }
  $("ogun-sekme").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) ogunSec(b.dataset.ogun);
  });
  $("simdi").textContent = "Malatya'da saat " + saatYaz(S.dk) + ". " + (suan ? "Şu an " + kucuk(suan.ad) + " yemekleri çıkıyor." : acilmadi ? "Mutfak henüz açılmadı, " + bh.ac + " ile başlıyoruz." : "Mutfak kapandı, yarın sabah yine çorba kaynar.");
  ogunSec(suan ? suan.id : acik ? "aksam" : "sabah");

  /* ================= PAKET ================= */
  var adet = {};
  $("paket-liste").innerHTML = A.toptan.map(function (t) {
    adet[t.id] = 0;
    return '<li data-id="' + t.id + '"><div><h3>' + esc(t.ad) + "</h3><p>" + esc(t.birim) + ", " + esc(t.not) + ", " + para(t.fiyat) + '</p></div><div class="sayac"><button type="button" data-yon="-1" aria-label="' + esc(t.ad) + ' azalt">−</button><output aria-live="polite">0</output><button type="button" data-yon="1" aria-label="' + esc(t.ad) + ' artır">+</button></div></li>';
  }).join("");
  function paketToplam() { return A.toptan.reduce(function (a, t) { return a + t.fiyat * adet[t.id]; }, 0); }
  $("paket-liste").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var li = b.closest("li"), id = li.dataset.id;
    adet[id] = sikis(adet[id] + +b.dataset.yon, 0, 50);
    li.querySelector("output").textContent = adet[id];
    li.classList.toggle("var", adet[id] > 0);
    $("paket-toplam").textContent = para(paketToplam());
    $("paket-hata").hidden = true;
    paketYaz();
  });
  $("paket-gun").min = new Date(S.tarih.getTime() + 864e5).toISOString().slice(0, 10);
  function paketMesaj() {
    var gun = $("paket-gun").value, satir = ["Merhaba, toplu sipariş vermek istiyorum."];
    A.toptan.forEach(function (t) { if (adet[t.id]) satir.push(adet[t.id] + " x " + t.ad + " (" + t.birim + ")"); });
    if (gun) satir.push("Gün: " + new Date(gun + "T12:00:00Z").toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long", timeZone: "UTC" }));
    satir.push("Teslim: " + document.querySelector('input[name="teslim"]:checked').value);
    return satir.join("\n");
  }
  function paketYaz() { $("paket-mesaj").textContent = paketMesaj(); }
  $("paket-form").addEventListener("input", paketYaz);
  paketYaz();
  $("paket-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var secili = A.toptan.filter(function (t) { return adet[t.id]; });
    var gun = $("paket-gun").value;
    var hata = !secili.length ? "Önce ne istediğinizi artı düğmesiyle ekleyin." : !gun ? "Hangi gün istediğinizi seçin." : gun < $("paket-gun").min ? "En erken yarın için sipariş alıyoruz." : "";
    if (hata) { $("paket-hata").textContent = hata; $("paket-hata").hidden = false; return; }
    Sablon.whatsapp(paketMesaj());
  });

  /* ================= SAATLER ================= */
  $("hafta").innerHTML = A.saatler.map(function (h) {
    var b = h.gun === S.gun;
    return "<tr" + (b ? ' class="bugun"' : "") + '><th scope="row">' + GUN[h.gun - 1] + (b ? " <span>bugün</span>" : "") + "</th><td>" + (h.ac ? h.ac + " - " + h.kapa : "Kapalı") + "</td></tr>";
  }).join("");
  var sonraki = acik ? "" : (acilmadi ? "Bugün " + bh.ac : "Yarın " + gunSaati(S.gun % 7 + 1).ac);
  $("acik").textContent = acik ? "Şu an açığız, " + bh.kapa + " saatine kadar." : "Şu an kapalıyız. " + sonraki + " itibarıyla açığız.";
  $("acik").classList.toggle("kapali", !acik);

  /* ================= BAŞLANGIÇ ================= */
  saatKur();
  olc();
  /* masa boş açılmasın: ilk iki tabak kendiliğinden iner */
  if (window.ResizeObserver) new ResizeObserver(function () { olc(); }).observe(masa);
  else window.addEventListener("resize", olc);
  guncelle();
  var acilis = [
    setTimeout(function () { ekle("lavas"); }, azHareket.matches ? 0 : 500),
    setTimeout(function () { ekle("kagit"); }, azHareket.matches ? 0 : 850)
  ];
  /* ziyaretçi elini sürdüyse hazır tabaklar artık gelmez; telefonda başlığın altı kısa hesaba döner */
  ["pointerdown", "keydown", "click"].forEach(function (olay) {
    document.addEventListener(olay, function (e) {
      if (!e.target.closest || !e.target.closest("#sofra, [data-ekle]")) return;
      acilis.forEach(clearTimeout);
      if (e.target.closest("#secici, #kaplar, #kisiler")) document.querySelector(".sofra-yazi").classList.add("oynandi");
    }, true);
  });
})();
