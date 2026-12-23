/* Şirehan: yükünü hazırla. Yük hesabı, iki dil ve hazır mesajlar. Çizim sahne.js'te. */
(function () {
  "use strict";
  var A = window.AYAR, S = window.Sablon, esc = S.esc;
  var $ = function (id) { return document.getElementById(id); };
  var hepsi = function (q, f) { Array.prototype.forEach.call(document.querySelectorAll(q), f); };

  var URUN = {}, AMB = {};
  A.urunler.forEach(function (u) { URUN[u.id] = u; });
  A.ambalajlar.forEach(function (a) { AMB[a.id] = a; });

  var dil = /[?&](dil|lang)=en/.test(location.search) ? "en" : "tr";
  var mesajDili = null; /* null: sayfanın dilini izler */
  var arac = A.araclar[0];
  var satirlar = []; /* {u, b, a, n} eklenme sırasıyla */
  var sec = { u: A.urunler[0].id, a: "k10", boy: {} };
  A.urunler.forEach(function (u) { sec.boy[u.id] = 0; });
  A.ornekYuk.forEach(function (x) { satirlar.push({ u: x[0], b: x[1], a: x[2], n: x[3] }); sec.boy[x[0]] = x[1]; });

  function T(k, d) { return A.metin[d || dil][k]; }
  function doldurKalip(m, o) { return m.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }
  function sayi(n, d) { return Math.round(n).toLocaleString((d || dil) === "en" ? "en-GB" : "tr-TR"); }
  function buyuk(m) { return m.toLocaleUpperCase(dil === "en" ? "en-GB" : "tr-TR"); }
  function koliAd(n, d) { return (d || dil) === "en" && n === 1 ? "carton" : T("koli", d); }
  function yuzde(n, d) { return (d || dil) === "en" ? n + "%" : "%" + n; }

  var sahne = window.Sahne.kur($("tuval"), $("yakin"), A);

  /* ---------- Hesap ---------- */
  function bul() {
    for (var i = 0; i < satirlar.length; i++) {
      var s = satirlar[i];
      if (s.u === sec.u && s.b === sec.boy[sec.u] && s.a === sec.a) return s;
    }
    return null;
  }
  function paletSayisi(s) { return Math.ceil(s.n / AMB[s.a].palet); }
  function toplam() {
    var t = { kg: 0, koli: 0, palet: 0, oran: 0 };
    satirlar.forEach(function (s) {
      t.kg += s.n * AMB[s.a].kg; t.koli += s.n; t.palet += paletSayisi(s); t.oran += s.n / AMB[s.a].palet;
    });
    t.dolu = Math.min(100, Math.round(t.oran / arac.palet * 100));
    if (t.palet > arac.palet) t.dolu = 100;
    else if (t.koli && !t.dolu) t.dolu = 1;
    return t;
  }
  function paletler() {
    var d = [];
    satirlar.forEach(function (s) {
      var per = AMB[s.a].palet;
      for (var k = s.n; k > 0 && d.length < arac.palet; k -= per) d.push({ u: s.u, a: s.a, n: Math.min(per, k) });
    });
    return d;
  }
  function ayarla(n) {
    n = Math.max(0, Math.min(9999, Math.round(n) || 0));
    var s = bul();
    if (s) { if (n) s.n = n; else satirlar.splice(satirlar.indexOf(s), 1); }
    else if (n) satirlar.push({ u: sec.u, b: sec.boy[sec.u], a: sec.a, n: n });
    guncelle();
  }
  function simdiki() { var s = bul(); return s ? s.n : 0; }

  /* ---------- Ekran ---------- */
  function yakinYazi() {
    var u = URUN[sec.u], a = AMB[sec.a];
    return [buyuk(u.kisa[dil]), sec.a === "p200" ? "25 x 200 g" : a.kg + " kg"];
  }
  function guncelle() {
    var t = toplam(), n = simdiki(), per = AMB[sec.a].palet;
    $("s-kg").textContent = sayi(t.kg);
    $("s-koli").textContent = sayi(t.koli);
    $("s-palet").textContent = sayi(t.palet);
    $("s-kap").textContent = " / " + arac.palet;
    $("s-dolu").textContent = yuzde(t.dolu);
    $("s-cubuk").style.transform = "scaleX(" + t.dolu / 100 + ")";
    var d = $("durum"), tasan = t.palet - arac.palet, ad = arac.ad[dil].toLocaleLowerCase(dil === "en" ? "en-GB" : "tr-TR");
    d.classList.toggle("tasti", tasan > 0);
    d.textContent = tasan > 0 ? doldurKalip(T("tasan"), { n: tasan })
      : tasan === 0 ? doldurKalip(T(t.oran > arac.palet - 0.001 ? "tam" : "yerDoldu"), { arac: ad })
      : t.koli ? doldurKalip(T("sigan"), { arac: ad, n: arac.palet - t.palet }) : T("bos");
    if (document.activeElement !== $("adet")) $("adet").value = n;

    var not = [];
    if (n >= per) not.push(doldurKalip(T("tamPalet"), { n: Math.floor(n / per) }));
    if (n % per) not.push(doldurKalip(T("artanPalet"), { n: n % per, koli: koliAd(n % per) }));
    $("yakin-not").textContent = n ? not.join(", ") : T("yakinBos");

    listeyiYaz();
    sahne.goster(paletler(), { u: sec.u, a: sec.a, n: n ? (n % per || per) : 0, yazi: yakinYazi() });
    hepsi("#urun-secici button", function (b) {
      var top = satirlar.reduce(function (x, s) { return x + (s.u === b.dataset.u ? s.n : 0); }, 0);
      b.setAttribute("aria-pressed", b.dataset.u === sec.u);
      b.querySelector("small").textContent = top ? sayi(top) + " " + koliAd(top) : "";
    });
    $("palet-cikar").disabled = !n;
    hepsi('[data-ekle^="-"]', function (b) { b.disabled = !n; });
    mesajiYaz();
  }

  function listeyiYaz() {
    var odak = document.activeElement && document.activeElement.closest && document.activeElement.closest("#liste") && document.activeElement.dataset.i;
    $("liste").innerHTML = satirlar.map(function (s, i) {
      var u = URUN[s.u], secili = s.u === sec.u && s.a === sec.a && s.b === sec.boy[s.u];
      return '<li' + (secili ? ' class="secili"' : "") + '><button type="button" class="satir" data-i="' + i + '"><i style="background:' + u.renk + '"></i>' +
        "<span><strong>" + esc(u.ad[dil]) + "</strong><small>" + esc(u.boylar[s.b][dil]) + ", " + esc(AMB[s.a].ad[dil]) + "</small></span>" +
        "<em>" + sayi(s.n) + " " + esc(koliAd(s.n)) + "<small>" + sayi(s.n * AMB[s.a].kg) + " kg</small></em></button>" +
        '<button type="button" class="sil" data-sil="' + i + '" aria-label="' + esc(T("kaldir") + ": " + u.ad[dil] + ", " + AMB[s.a].ad[dil]) + '">×</button></li>';
    }).join("");
    $("liste-bos").hidden = satirlar.length > 0;
    if (odak != null && $("liste").querySelector('[data-i="' + odak + '"]')) $("liste").querySelector('[data-i="' + odak + '"]').focus({ preventScroll: true });
  }

  function seceneklerYaz() {
    var u = URUN[sec.u];
    $("boy-ad").textContent = u.boyAd[dil];
    $("boylar").innerHTML = u.boylar.map(function (b, i) {
      return '<label><input type="radio" name="boy" value="' + i + '"' + (i === sec.boy[u.id] ? " checked" : "") + "><span>" + esc(b[dil]) + "</span></label>";
    }).join("");
    $("ambalajlar").innerHTML = A.ambalajlar.map(function (a) {
      return '<label><input type="radio" name="amb" value="' + a.id + '"' + (a.id === sec.a ? " checked" : "") + "><span>" + esc(a.ad[dil]) + "</span></label>";
    }).join("");
  }

  /* Ürün değişince araçta o ürün varsa onun boy ve ambalajına geç */
  function urunSec(id) {
    sec.u = id;
    var s = satirlar.filter(function (x) { return x.u === id; }).pop();
    if (s) { sec.boy[id] = s.b; sec.a = s.a; }
    seceneklerYaz(); guncelle();
  }

  /* ---------- Teklif mesajı ---------- */
  function varis(d) {
    var tur = document.querySelector('input[name="tur"]:checked').value, v = $("varis").value;
    if (v === "x") return $("diger").value.trim();
    if (v === "") return "";
    return tur === "ic" ? A.iller[+v] + (d === "en" ? ", Turkey" : "") : A.ulkeler[+v][d];
  }
  function mesaj(d) {
    var en = d === "en", t = toplam(), m = [];
    m.push(en ? "Hello " + A.ad + ", I would like a quote." : "Merhaba " + A.ad + ", teklif rica ediyorum.");
    m.push("");
    satirlar.forEach(function (s) {
      var u = URUN[s.u];
      m.push("- " + u.ad[d] + " (" + u.boylar[s.b][d] + "), " + AMB[s.a].ad[d] + ": " + sayi(s.n, d) + " " + koliAd(s.n, d) + ", " + sayi(s.n * AMB[s.a].kg, d) + " kg");
    });
    if (!satirlar.length) m.push(en ? "(no products yet)" : "(henüz ürün eklenmedi)");
    m.push("");
    m.push((en ? "Total: " : "Toplam: ") + sayi(t.koli, d) + " " + koliAd(t.koli, d) + ", " + sayi(t.kg, d) + (en ? " kg net, pallets: " : " kg net, palet: ") + t.palet);
    m.push((en ? "Vehicle: " : "Araç: ") + arac.ad[d] + (t.palet > arac.palet ? (en ? " (does not fit in one)" : " (tek araca sığmıyor)") : (en ? " (about " + yuzde(t.dolu, d) + " full)" : " (yaklaşık " + yuzde(t.dolu, d) + " dolu)")));
    m.push((en ? "Destination: " : "Varış: ") + (varis(d) || (en ? "(not selected yet)" : "(henüz seçilmedi)")));
    if ($("firma").value.trim()) m.push((en ? "Company: " : "Firma: ") + $("firma").value.trim());
    if ($("kisi").value.trim()) m.push((en ? "Name: " : "Ad: ") + $("kisi").value.trim());
    if ($("not").value.trim()) m.push((en ? "Note: " : "Not: ") + $("not").value.trim());
    m.push("");
    m.push(en ? "Please send price and delivery time." : "Fiyat ve teslim süresini iletir misiniz?");
    return m.join("\n");
  }
  function mesajiYaz() {
    var d = mesajDili || dil;
    $("mesaj").textContent = mesaj(d);
    $("mesaj").lang = d;
    $("mesaj-hata").hidden = true;
    hepsi("[data-mdil]", function (b) { b.setAttribute("aria-pressed", b.dataset.mdil === d); });
  }
  function varisListesi() {
    var tur = document.querySelector('input[name="tur"]:checked').value, onceki = $("varis").value;
    var liste = tur === "ic" ? A.iller : A.ulkeler.map(function (u) { return u[dil]; });
    $("varis-ad").textContent = T(tur === "ic" ? "il" : "ulke");
    $("varis").innerHTML = '<option value="">' + esc(T("sec")) + "</option>" + liste.map(function (ad, i) {
      return '<option value="' + i + '">' + esc(ad) + "</option>";
    }).join("") + '<option value="x">' + esc(T("diger")) + "</option>";
    $("varis").value = onceki;
    $("diger-alan").hidden = $("varis").value !== "x";
  }

  function waGonder(m) {
    if (A.ornek) return S.soyle(T("ornWa"));
    S.whatsapp(m);
  }
  function epGonder(konu, m) {
    if (A.ornek) return S.soyle(T("ornMail"));
    location.href = "mailto:" + A.eposta + "?subject=" + encodeURIComponent(konu) + "&body=" + encodeURIComponent(m);
  }
  function teklifHazir() {
    var h = !satirlar.length ? T("yukYok") : !varis(dil) ? T("varisYok") : "";
    $("mesaj-hata").textContent = h; $("mesaj-hata").hidden = !h;
    if (h && satirlar.length) $($("varis").value === "x" ? "diger" : "varis").focus();
    return !h;
  }

  /* ---------- Numune ---------- */
  function numuneMetni() {
    var d = dil, en = d === "en", ids = [];
    hepsi("#numune-urunler input:checked", function (i) { ids.push(URUN[i.value].ad[d]); });
    var m = [en ? "Hello " + A.ad + ", I would like to receive samples." : "Merhaba " + A.ad + ", numune rica ediyorum.", ""];
    ids.forEach(function (x) { m.push("- " + x); });
    m.push("", (en ? "Send to: " : "Gideceği yer: ") + $("n-yer").value.trim());
    if ($("n-firma").value.trim()) m.push((en ? "Company: " : "Firma: ") + $("n-firma").value.trim());
    return m.join("\n");
  }
  function numuneKontrol() {
    var h = !document.querySelector("#numune-urunler input:checked") ? T("nHata") : !$("n-yer").value.trim() ? T("nAdresHata") : "";
    $("n-hata").textContent = h; $("n-hata").hidden = !h;
    $("n-sonuc").hidden = !!h;
    if (!h) $("n-metin").textContent = numuneMetni();
    return !h;
  }

  /* ---------- Ürünler, süreç, takvim ---------- */
  function ayAdi(i, bicim) { return new Date(2026, i, 15).toLocaleDateString(dil === "en" ? "en-GB" : "tr-TR", { month: bicim }); }
  function aylar(l) { return l.length > 1 ? ayAdi(l[0] - 1, "long") + " - " + ayAdi(l[l.length - 1] - 1, "long") : ayAdi(l[0] - 1, "long"); }

  var cizimler = {};
  function urunleriYaz() {
    $("urun-listesi").innerHTML = A.urunler.map(function (u) {
      var gorsel = u.foto
        ? '<img src="' + esc(u.foto) + '" alt="' + esc(T(u.id === "gun" ? "gunAlt" : "sariAlt")) + '" loading="lazy" width="640" height="480">'
        : '<canvas data-ciz="' + u.id + '" role="img" aria-label="' + esc(doldurKalip(T("ciz"), { urun: u.ad[dil] })) + '"></canvas>';
      return '<article class="' + (u.foto ? "buyuk" : "") + '">' + gorsel + "<h3>" + esc(u.ad[dil]) + "</h3><p>" + esc(u.metin[dil]) + "</p><dl>" +
        "<div><dt>" + esc(u.boyAd[dil].replace(/ \(.*/, "")) + "</dt><dd>" + u.boylar.map(function (b) { return esc(b[dil]); }).join("<br>") + "</dd></div>" +
        "<div><dt>" + esc(T("hasat")) + "</dt><dd>" + esc(aylar(u.hasat)) + "</dd></div>" +
        "<div><dt>" + esc(T("hazirAy")) + "</dt><dd>" + esc(ayAdi(u.hazir - 1, "long")) + "</dd></div>" +
        "<div><dt>" + esc(T("ambalaj")) + "</dt><dd>" + A.ambalajlar.map(function (a) { return esc(a.ad[dil]); }).join("<br>") + "</dd></div></dl>" +
        '<button type="button" class="dugme cizgili" data-yukle="' + u.id + '">' + esc(T("yukeEkle")) + "</button></article>";
    }).join("");
    hepsi("[data-ciz]", function (c) {
      var id = c.dataset.ciz;
      if (!cizimler[id]) { cizimler[id] = document.createElement("canvas"); window.Sahne.acikKoli(cizimler[id], id); }
      c.width = 640; c.height = 480; c.getContext("2d").drawImage(cizimler[id], 0, 0);
    });
  }
  function surecYaz() {
    $("adimlar").innerHTML = A.surec.map(function (a) {
      return "<li><h3>" + esc(a.baslik[dil]) + "</h3><p>" + esc(a.metin[dil]) + "</p></li>";
    }).join("");
  }
  function takvimYaz() {
    var bu = new Date().getMonth(), h = "<thead><tr><th scope=\"col\">" + esc(T("tkUrun")) + "</th>";
    for (var i = 0; i < 12; i++) h += '<th scope="col"' + (i === bu ? ' class="simdi" aria-current="date"' : "") + '><abbr title="' + ayAdi(i, "long") + '">' + ayAdi(i, "short") + "</abbr></th>";
    h += "</tr></thead><tbody>";
    A.urunler.forEach(function (u) {
      h += '<tr><th scope="row">' + esc(u.kisa[dil]) + "</th>";
      for (var i = 0; i < 12; i++) {
        var hs = u.hasat.indexOf(i + 1) > -1, ye = u.hazir === i + 1;
        var ad = [hs ? T("tkHasat") : "", ye ? T("tkYeni") : ""].filter(Boolean).join(", ") || T("tkDepo");
        h += '<td class="' + (i === bu ? "simdi " : "") + (hs ? "h " : "") + (ye ? "y" : "") + (!hs && !ye ? "d" : "") + '"><i></i><span class="gizli">' + esc(ad) + "</span></td>";
      }
      h += "</tr>";
    });
    $("takvim-tablo").innerHTML = h + "</tbody>";
  }

  /* ---------- Dil ---------- */
  function dilUygula() {
    document.documentElement.lang = dil;
    document.title = T("sayfaBaslik");
    document.querySelector('meta[name="description"]').content = T("sayfaTanim");
    hepsi("[data-t]", function (el) { el.textContent = T(el.dataset.t); });
    hepsi("[data-t-aria]", function (el) { el.setAttribute("aria-label", T(el.dataset.tAria)); });
    hepsi("[data-t-alt]", function (el) { el.alt = T(el.dataset.tAlt); });
    hepsi("[data-dil]", function (b) { b.setAttribute("aria-pressed", b.dataset.dil === dil); });

    var bant = document.querySelector(".sablon-bant");
    if (bant) {
      bant.setAttribute("aria-label", T("bantAd"));
      bant.querySelector("p").textContent = T("bant");
      var b = bant.querySelectorAll("a");
      if (b[0]) b[0].textContent = T("bantDiger");
      if (b[1]) b[1].textContent = T("bantIstek");
    }

    $("araclar").innerHTML = A.araclar.map(function (a) {
      return '<button type="button" data-arac="' + a.id + '" aria-pressed="' + (a === arac) + '">' + esc(a.ad[dil]) + "</button>";
    }).join("");
    $("urun-secici").innerHTML = A.urunler.map(function (u) {
      return '<button type="button" data-u="' + u.id + '"><i style="background:' + u.renk + '"></i><span>' + esc(u.kisa[dil]) + "</span><small></small></button>";
    }).join("");
    var isaretli = [];
    hepsi("#numune-urunler input:checked", function (i) { isaretli.push(i.value); });
    $("numune-urunler").innerHTML = A.urunler.map(function (u) {
      return '<label><input type="checkbox" value="' + u.id + '"' + (isaretli.indexOf(u.id) > -1 ? " checked" : "") + "><span>" + esc(u.kisa[dil]) + "</span></label>";
    }).join("");
    if (!$("n-sonuc").hidden || !$("n-hata").hidden) numuneKontrol();

    seceneklerYaz(); varisListesi(); urunleriYaz(); surecYaz(); takvimYaz(); guncelle();
  }

  /* ---------- Olaylar ---------- */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var d = b.dataset;
    if (d.dil) {
      dil = d.dil;
      try { history.replaceState(null, "", (dil === "en" ? "?dil=en" : location.pathname) + location.hash); } catch (x) {}
      dilUygula();
    } else if (d.mdil) { mesajDili = d.mdil; mesajiYaz(); }
    else if (d.arac) {
      arac = A.araclar.filter(function (a) { return a.id === d.arac; })[0];
      hepsi("[data-arac]", function (x) { x.setAttribute("aria-pressed", x === b); });
      sahne.arac(arac); guncelle();
    } else if (d.u) urunSec(d.u);
    else if (d.ekle) ayarla(simdiki() + +d.ekle);
    else if (d.i != null) { var s = satirlar[+d.i]; sec.u = s.u; sec.a = s.a; sec.boy[s.u] = s.b; seceneklerYaz(); guncelle(); }
    else if (d.sil != null) { satirlar.splice(+d.sil, 1); guncelle(); $("temizle").focus({ preventScroll: true }); }
    else if (d.yukle) {
      urunSec(d.yukle);
      ayarla(simdiki() + AMB[sec.a].palet);
      S.soyle(doldurKalip(T("eklendi"), { urun: URUN[d.yukle].ad[dil] }));
    } else if (d.iletisim) {
      var tur = d.iletisim;
      if (A.ornek) return S.soyle(T(tur === "telefon" ? "ornTel" : tur === "eposta" ? "ornEposta" : "ornHarita"));
      if (tur === "telefon") location.href = "tel:+" + A.telefon.replace(/\D/g, "");
      else if (tur === "eposta") location.href = "mailto:" + A.eposta;
      else window.open(A.harita || "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(A.adres), "_blank", "noopener");
    }
    else if (b.id === "palet-ekle") ayarla(simdiki() + AMB[sec.a].palet);
    else if (b.id === "palet-cikar") ayarla(simdiki() - AMB[sec.a].palet);
    else if (b.id === "doldur") {
      var s2 = bul(), diger = toplam().palet - (s2 ? paletSayisi(s2) : 0);
      if (diger < arac.palet) ayarla((arac.palet - diger) * AMB[sec.a].palet);
      else S.soyle(doldurKalip(T("tam"), { arac: arac.ad[dil] }));
    } else if (b.id === "temizle") { satirlar = []; guncelle(); }
    else if (b.id === "gonder-wa") { if (teklifHazir()) waGonder(mesaj(mesajDili || dil)); }
    else if (b.id === "gonder-ep") { if (teklifHazir()) epGonder((mesajDili || dil) === "en" ? "Quote request" : "Teklif isteği", mesaj(mesajDili || dil)); }
    else if (b.id === "kopyala") {
      if (!teklifHazir()) return;
      var olmadi = function () { S.soyle(T("kopyalanmadi")); };
      if (!navigator.clipboard) return olmadi();
      navigator.clipboard.writeText(mesaj(mesajDili || dil)).then(function () { S.soyle(T("kopyalandi")); }, olmadi);
    } else if (b.id === "n-wa") { if (numuneKontrol()) waGonder(numuneMetni()); }
    else if (b.id === "n-ep") { if (numuneKontrol()) epGonder(dil === "en" ? "Sample request" : "Numune isteği", numuneMetni()); }
  });

  $("adet").addEventListener("input", function () { if (this.value !== "") ayarla(+this.value); });
  $("adet").addEventListener("blur", function () { this.value = simdiki(); });
  $("adet").addEventListener("focus", function () { this.select(); });
  /* Boy ya da ambalaj değişince seçili satır dönüşür; aynısı varsa birleşir. Ambalajda palet sayısı korunur. */
  function donustur(boy, amb) {
    var s = bul();
    sec.boy[sec.u] = boy;
    var eski = sec.a;
    sec.a = amb;
    if (s) {
      var var_ = bul();
      var n = Math.min(9999, Math.max(1, Math.round(s.n / AMB[eski].palet * AMB[amb].palet)));
      if (var_ && var_ !== s) { var_.n = Math.min(9999, var_.n + n); satirlar.splice(satirlar.indexOf(s), 1); }
      else { s.b = boy; s.a = amb; s.n = n; }
    }
    guncelle();
  }
  $("boylar").addEventListener("change", function (e) { donustur(+e.target.value, sec.a); });
  $("ambalajlar").addEventListener("change", function (e) { donustur(sec.boy[sec.u], e.target.value); });
  $("form").addEventListener("input", function (e) {
    if (e.target.name === "tur") { $("varis").value = ""; varisListesi(); }
    $("diger-alan").hidden = $("varis").value !== "x";
    mesajiYaz();
  });
  $("form").addEventListener("submit", function (e) { e.preventDefault(); });
  $("numune-form").addEventListener("submit", function (e) { e.preventDefault(); numuneKontrol(); });
  $("numune-form").addEventListener("input", function () { if (!$("n-sonuc").hidden) numuneKontrol(); });

  dilUygula();
  if (document.fonts) document.fonts.ready.then(function () { sahne.yenile(); guncelle(); });
})();
