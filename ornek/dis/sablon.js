/* Diş şeması ve randevu mesajı. Koordinatlar piksel cinsindendir:
   şema, kutunun gerçek genişliğine göre yeniden çizilir, böylece dokunma alanı ölçülebilir kalır. */
(function () {
  "use strict";
  var A = window.AYAR, esc = Sablon.esc;
  var $ = function (id) { return document.getElementById(id); };
  var svg = $("agiz"), kutu = $("sema"), bolgeKutu = $("bolgeler");

  /* ---------- Diş bilgileri (FDI numarası = çeyrek + sıra) ---------- */
  var CEYREK = {
    1: { ad: "sağ üst", yon: -1, dikey: 1 },
    2: { ad: "sol üst", yon: 1, dikey: 1 },
    3: { ad: "sol alt", yon: 1, dikey: -1 },
    4: { ad: "sağ alt", yon: -1, dikey: -1 }
  };
  var GUNLUK = [
    "ortadaki ön diş", "yandaki ön diş", "köpek dişi", "birinci küçük azı",
    "ikinci küçük azı", "arkadan üçüncü azı", "arkadan ikinci azı", "en arkadaki yirmi yaş dişi"
  ];
  var TUR = ["kesici", "kesici", "kopek", "kucuk", "kucuk", "azi", "azi", "yirmi"];
  /* [ön-arka genişlik, yanak-dil derinliği] milimetre ölçüleri */
  var OLCU = {
    ust: [[8.6, 7.4], [6.8, 6.6], [7.6, 8.2], [7.1, 9.2], [6.8, 9.2], [10.2, 11.2], [9.4, 11], [8.6, 10.2]],
    alt: [[5.2, 6], [5.8, 6.4], [6.8, 7.6], [7, 7.8], [7.2, 8.2], [11, 10.4], [10.4, 10], [9.8, 9.4]]
  };
  function disAdi(no) { return CEYREK[Math.floor(no / 10)].ad + ", " + GUNLUK[no % 10 - 1]; }

  /* ---------- Biçimler: u ön(-) arka(+), v dil(-) yanak(+), -0.5..0.5 ---------- */
  var BICIM = {
    kesici: [[-.49,.22],[-.36,.45],[0,.5],[.36,.45],[.49,.22],[.38,-.14],[.2,-.45],[0,-.5],[-.2,-.45],[-.38,-.14]],
    kopek: [[-.49,.04],[-.3,.33],[0,.52],[.3,.33],[.49,.02],[.32,-.3],[.1,-.49],[-.12,-.49],[-.33,-.3]],
    kucuk: [[-.47,.18],[-.34,.44],[0,.5],[.34,.44],[.47,.18],[.42,-.2],[.25,-.45],[0,-.5],[-.25,-.45],[-.42,-.2]],
    aziUst: [[-.49,.27],[-.34,.48],[-.1,.47],[.02,.41],[.18,.49],[.43,.36],[.46,.04],[.5,-.27],[.32,-.49],[.04,-.44],[-.2,-.5],[-.45,-.33],[-.45,0]],
    aziAlt: [[-.48,.33],[-.32,.49],[-.12,.45],[.02,.49],[.2,.44],[.38,.45],[.49,.2],[.47,-.3],[.3,-.48],[.03,-.43],[-.27,-.49],[-.47,-.32],[-.45,0]],
    yirmi: [[-.48,.2],[-.3,.48],[.06,.43],[.32,.46],[.47,.14],[.4,-.28],[.12,-.49],[-.2,-.43],[-.45,-.22]]
  };
  /* Çiğneme yüzeyi ayrıntıları: oluk çizgileri, sırtlar ve tepecik ışıkları */
  var YUZEY = {
    kesici: { oluk: [[[-.3,.04],[0,-.07],[.3,.04]]], sirt: [[[-.37,.24],[0,.28],[.37,.24]]], tepe: [[0,-.28,.2,.12]] },
    kopek: { oluk: [[[-.24,-.12],[-.1,-.24],[-.06,-.34]],[[.24,-.12],[.1,-.24],[.06,-.34]]], sirt: [[[-.34,.04],[-.14,.12],[0,.24]],[[0,.24],[.14,.12],[.34,.04]]], tepe: [[0,.22,.17,.17]] },
    kucuk: { oluk: [[[-.27,.02],[-.08,-.04],[.09,.04],[.27,-.01]],[[-.27,.02],[-.33,.13]],[[-.27,.02],[-.33,-.1]],[[.27,-.01],[.33,.1]],[[.27,-.01],[.33,-.13]]], sirt: [], tepe: [[0,.26,.26,.15],[0,-.26,.2,.13]] },
    aziUst: { oluk: [[[-.3,.04],[-.13,-.01],[.03,.06]],[[.03,.06],[.06,.22],[.03,.35]],[[.03,.06],[.12,-.09],[.28,-.13]],[[.12,-.09],[.11,-.25],[.14,-.37]],[[-.13,-.01],[-.16,-.14]]], sirt: [], tepe: [[-.23,.24,.17,.15],[.24,.24,.15,.14],[-.15,-.26,.21,.16],[.29,-.29,.12,.11]] },
    aziAlt: { oluk: [[[-.34,0],[-.14,-.05],[.02,.04],[.2,-.03],[.34,0]],[[-.14,-.05],[-.13,.18],[-.15,.36]],[[.02,.04],[.04,-.18],[.02,-.34]],[[.2,-.03],[.24,.16],[.22,.33]]], sirt: [], tepe: [[-.3,.25,.14,.15],[.04,.27,.12,.14],[.34,.2,.09,.13],[-.24,-.25,.17,.15],[.24,-.25,.16,.14]] },
    yirmi: { oluk: [[[-.24,.04],[0,-.02],[.22,.06]],[[0,-.02],[-.04,.22]],[[0,-.02],[.08,-.2]]], sirt: [], tepe: [[-.22,.23,.17,.15],[.2,.23,.16,.14],[0,-.25,.2,.15]] }
  };

  /* ---------- Geometri ---------- */
  function f(n) { return Math.round(n * 10) / 10; }
  function pt(p) { return f(p[0]) + " " + f(p[1]); }

  /* Noktalardan yumuşak eğri (Catmull-Rom) */
  function egri(p, kapali) {
    var n = p.length, d = "M" + pt(p[0]), son = kapali ? n : n - 1;
    for (var i = 0; i < son; i++) {
      var a = p[kapali ? (i - 1 + n) % n : Math.max(i - 1, 0)], b = p[i],
          c = p[(i + 1) % n], e = p[kapali ? (i + 2) % n : Math.min(i + 2, n - 1)];
      d += "C" + pt([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6]) + " " +
           pt([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6]) + " " + pt(c);
    }
    return kapali ? d + "Z" : d;
  }

  /* Orta hattan arkaya giden çeyrek yay ve üzerinde uzunlukla ilerleme */
  function yay(x0, y0, a, b, yon, dikey) {
    var P = [[x0, y0], [x0 + yon * a * .62, y0], [x0 + yon * a, y0 + dikey * b * .42], [x0 + yon * a, y0 + dikey * b]];
    var nk = [], uz = [0];
    for (var i = 0; i <= 120; i++) {
      var t = i / 120, m = 1 - t;
      nk.push([0, 1].map(function (k) {
        return m * m * m * P[0][k] + 3 * m * m * t * P[1][k] + 3 * m * t * t * P[2][k] + t * t * t * P[3][k];
      }));
      if (i) uz.push(uz[i - 1] + Math.hypot(nk[i][0] - nk[i - 1][0], nk[i][1] - nk[i - 1][1]));
    }
    return {
      boy: uz[120], noktalar: nk, merkez: [x0, y0 + dikey * b],
      al: function (s) {
        var i = 1;
        while (i < 120 && uz[i] < s) i++;
        var o = (s - uz[i - 1]) / (uz[i] - uz[i - 1]), p = nk[i - 1], q = nk[i];
        var T = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(T[0], T[1]);
        T = [T[0] / L, T[1] / L];
        var N = [T[1], -T[0]], c = [p[0] + (q[0] - p[0]) * o, p[1] + (q[1] - p[1]) * o];
        if (N[0] * (c[0] - x0) + N[1] * (c[1] - y0 - dikey * b) < 0) N = [-N[0], -N[1]];
        return { c: c, T: T, N: N };
      }
    };
  }

  /* Sekiz dişi yaya sığdırır. enAz: dokunma için en küçük genişlik ve derinlik */
  function yerlestir(y, cene, enAz) {
    var olcu = OLCU[cene], bos = 1.6, alt = 0, ust = 30;
    function gen(k) { return olcu.map(function (o) { return Math.max(enAz, o[0] * k); }); }
    for (var i = 0; i < 30; i++) {
      var k = (alt + ust) / 2;
      var toplam = gen(k).reduce(function (t, w) { return t + w + bos; }, 0);
      if (toplam > y.boy) ust = k; else alt = k;
    }
    var s = 0;
    return gen(alt).map(function (w, i) {
      var yer = y.al(s + w / 2);
      s += w + bos;
      yer.w = w;
      yer.d = Math.max(enAz, olcu[i][1] * alt);
      return yer;
    });
  }

  function donustur(yer) {
    return function (p) {
      return [yer.c[0] + yer.T[0] * p[0] * yer.w + yer.N[0] * p[1] * yer.d,
              yer.c[1] + yer.T[1] * p[0] * yer.w + yer.N[1] * p[1] * yer.d];
    };
  }

  /* ---------- Çizim ---------- */
  var TANIM =
    '<defs>' +
    '<radialGradient id="g-porselen" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".42" stop-color="#fdfaf1"/><stop offset=".76" stop-color="#efe6d0"/><stop offset=".92" stop-color="#dfe3dc"/><stop offset="1" stop-color="#bfc8c6"/></radialGradient>' +
    '<pattern id="g-benek" width="13" height="11" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.1" fill="#fff" opacity=".3"/><circle cx="9.5" cy="8" r="1.2" fill="#8e3f46" opacity=".16"/><circle cx="10" cy="2" r=".7" fill="#fff" opacity=".22"/></pattern>' +
    '<radialGradient id="g-secili" cx=".4" cy=".34" r=".72"><stop offset="0" stop-color="#ffc9c2"/><stop offset=".55" stop-color="#f48d8c"/><stop offset="1" stop-color="#e06570"/></radialGradient>' +
    '<radialGradient id="g-isik"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".45" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="g-cukur"><stop offset=".3" stop-color="#b89d68" stop-opacity=".55"/><stop offset="1" stop-color="#b89d68" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="g-damak" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#fbded7"/><stop offset=".6" stop-color="#eeb2ab"/><stop offset="1" stop-color="#cd7c7c"/></radialGradient>' +
    '<radialGradient id="g-dil" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="#f6bcb6"/><stop offset=".6" stop-color="#e59694"/><stop offset="1" stop-color="#b9626a"/></radialGradient>' +
    '</defs>';

  function disCiz(no, yer, etkin) {
    var sira = no % 10 - 1, cene = no < 30 ? "ust" : "alt", tur = TUR[sira];
    var bicim = tur === "azi" ? (cene === "ust" ? "aziUst" : "aziAlt") : tur;
    var yz = YUZEY[bicim], T = donustur(yer);
    var dis = egri(BICIM[bicim].map(T), true);
    /* görünmeyen dokunma alanı: dişin kapladığı kutunun tamamı, derinlikte en az 48px */
    var pay = etkin ? Math.max(1.04, 48 / yer.d) : 1;
    var alan = egri([[-.5,-.4],[0,-.52],[.5,-.4],[.52,0],[.5,.4],[0,.52],[-.5,.4],[-.52,0]].map(function (p) { return T([p[0], p[1] * pay]); }), true);
    var ic = (etkin ? '<path class="alan" d="' + alan + '"/>' : "") + '<path class="golge genis" d="' + dis + '" transform="translate(2.5 6)"/><path class="golge" d="' + dis + '" transform="translate(1.2 3)"/><path class="yuz" d="' + dis + '"/>';
    yz.tepe.forEach(function (t) {
      var c = T([t[0], t[1]]), r = (t[2] * yer.w + t[3] * yer.d) * .44;
      ic += '<circle cx="' + f(c[0] + r * .16) + '" cy="' + f(c[1] + r * .22) + '" r="' + f(r * 1.45) + '" class="cukur"/>' +
            '<circle cx="' + f(c[0] - r * .12) + '" cy="' + f(c[1] - r * .16) + '" r="' + f(r * .95) + '" fill="url(#g-isik)"/>';
    });
    yz.sirt.forEach(function (c) {
      var d = egri(c.map(T), false);
      ic += '<path class="sirt-golge" d="' + d + '"/><path class="sirt" d="' + d + '"/>';
    });
    yz.oluk.forEach(function (c) { ic += '<path class="oluk" d="' + egri(c.map(T), false) + '"/>'; });
    /* mine parlaklığı: üst soldan gelen reflektör ışığının izi */
    var mk = [yer.c[0], yer.c[1]], nk = BICIM[bicim].map(T).map(function (q) { return [mk[0] + (q[0] - mk[0]) * .76, mk[1] + (q[1] - mk[1]) * .76]; });
    var enIsik = 0;
    nk.forEach(function (q, k) { if (q[0] + q[1] < nk[enIsik][0] + nk[enIsik][1]) enIsik = k; });
    var n = nk.length;
    ic += '<path class="parilti" d="' + egri([nk[(enIsik + n - 1) % n], nk[enIsik], nk[(enIsik + 1) % n]], false) + '"/>';
    ic += '<g class="tik" transform="translate(' + pt(yer.c) + ')"><circle r="12"/><path d="M-5.5 .5l3.8 3.8 7-8"/></g>';
    var ozellik = etkin
      ? ' role="button" tabindex="-1" aria-pressed="false" aria-label="' + esc(disAdi(no)) + ', ' + no + ' numara"'
      : ' aria-hidden="true"';
    return '<g class="dis" data-no="' + no + '" data-d="' + dis + '"' + ozellik + '>' + ic + '</g>';
  }

  function etiket(x, y, satirlar) {
    return satirlar.map(function (s, i) {
      return '<text class="' + (i ? "alt-yazi" : "cene-adi") + '" x="' + f(x) + '" y="' + f(y + i * 20) + '" aria-hidden="true">' + s + '</text>';
    }).join("");
  }

  function disEti(noktalar, kalin) {
    var d = egri(noktalar.filter(function (_, i) { return i % 6 === 0; }), false);
    return '<path class="eti-kenar" d="' + d + '" stroke-width="' + f(kalin + 5) + '"/>' +
           '<path class="eti" d="' + d + '" stroke-width="' + f(kalin) + '"/>' +
           '<path class="eti-isik" d="' + d + '" stroke-width="' + f(kalin * .62) + '"/>' +
           '<path class="eti-isik" d="' + d + '" stroke-width="' + f(kalin * .3) + '"/>' +
           '<path class="eti-doku" d="' + d + '" stroke-width="' + f(kalin) + '"/>';
  }

  function damak(noktalar, merkez, cene) {
    var p = noktalar.filter(function (_, i) { return i % 6 === 0; });
    var ilk = p[0], son = p[p.length - 1], ic = cene === "ust" ? -1 : 1;
    /* arka kenar düz kesilmesin: ağzın içine doğru hafif kavis */
    var d = "M" + p.map(pt).join("L") + "Q" + pt([merkez[0], son[1] + ic * 46]) + " " + pt(ilk) + "Z";
    return '<path class="damak ' + cene + '" d="' + d + '"/>';
  }

  /* Tüm ağız */
  function tumAgiz(W, b, enAz, etkin) {
    var derin = Math.max(enAz * 1.3, W * .118);
    var y0 = derin * .42 + 12, H = 2 * (y0 + b) + derin * .6, a = W / 2 - derin / 2 - 9;
    var zemin = "", etler = "", disler = "", yazi = "";
    [["ust", 1, 2, 1, y0], ["alt", 4, 3, -1, H - y0]].forEach(function (c) {
      var cene = c[0], dikey = c[3], y = c[4];
      var sol = yay(W / 2, y, a, b, -1, dikey), sag = yay(W / 2, y, a, b, 1, dikey);
      var tam = sol.noktalar.slice().reverse().concat(sag.noktalar.slice(1));
      zemin += disEti(tam.slice(11, -11), derin) + damak(tam, sol.merkez, cene);
      var ym = y + dikey * b * .64;
      if (cene === "ust") {
        for (var i = 0; i < 3; i++) {
          var ry = y + derin * .62 + i * b * .085, rx = a * (.14 + i * .04);
          zemin += '<path class="kivrim" d="' + egri([[W/2 - rx, ry + 12], [W/2 - rx * .5, ry], [W/2 - 3, ry + 6]], false) + " " + egri([[W/2 + 3, ry + 6], [W/2 + rx * .5, ry], [W/2 + rx, ry + 12]], false) + '"/>';
        }
      } else {
        var t = y - derin * .66, u = y - b * .9, g = a * .52;
        zemin += '<path class="dil" d="' + egri([[W/2, t], [W/2 + g * .62, t - b * .09], [W/2 + g * .95, t - b * .36], [W/2 + g * .84, u + b * .08], [W/2 + g * .4, u - b * .03], [W/2, u + b * .02], [W/2 - g * .4, u - b * .03], [W/2 - g * .84, u + b * .08], [W/2 - g * .95, t - b * .36], [W/2 - g * .62, t - b * .09]], true) + '"/>' +
                 '<path class="kivrim" d="' + egri([[W/2, u + b * .12], [W/2 + 1.5, t - b * .4], [W/2, t - b * .22]], false) + '"/>' +
                 '<ellipse opacity=".55" fill="url(#g-isik)" cx="' + f(W / 2 - g * .4) + '" cy="' + f((t + u) / 2) + '" rx="' + f(g * .24) + '" ry="' + f(Math.abs(t - u) * .2) + '"/>';
      }
      yazi += etiket(W / 2, ym + (cene === "ust" ? 8 : 0), [cene === "ust" ? "Üst çene" : "Alt çene"]);
      /* ekranda soldan sağa sıra: 18..11 21..28 ve 48..41 31..38 */
      var sy = yerlestir(sol, cene, enAz), gy = yerlestir(sag, cene, enAz);
      var sira = [];
      for (var i2 = 7; i2 >= 0; i2--) sira.push([c[1] * 10 + i2 + 1, sy[i2]]);
      for (var j = 0; j < 8; j++) sira.push([c[2] * 10 + j + 1, gy[j]]);
      sira.forEach(function (s) {
        etler += '<path class="yaka" d="' + egri(BICIM.kucuk.map(donustur(s[1])), true) + '"/>';
        disler += disCiz(s[0], s[1], etkin);
      });
    });
    return { H: H, ic: zemin + etler + disler + yazi };
  }

  /* Tek çeyrek, büyütülmüş (dar ekran) */
  function ceyrekCiz(W, no) {
    var c = CEYREK[no], cene = c.dikey > 0 ? "ust" : "alt", enAz = 48;
    var H = Math.round(Math.max(372, Math.min(430, window.innerHeight - 230))), derin = 74;
    var on = 30, a = W - derin / 2 - 10 - on, b = H - 40 - 6;
    var x0 = c.yon < 0 ? W - on : on, y0 = c.dikey > 0 ? 40 : H - 40;
    var y = yay(x0, y0, a, b, c.yon, c.dikey);
    var yerler = yerlestir(y, cene, enAz);
    var uzanti = [[x0 - c.yon * 60, y0]].concat(y.noktalar);
    var ic = disEti(uzanti.slice(0, -11), derin + 4);
    var son = y.noktalar[y.noktalar.length - 1];
    ic += '<path class="damak ' + cene + '" d="M' + [[x0 - c.yon * 40, y0]].concat(y.noktalar.filter(function (_, i) { return i % 6 === 0; })).map(pt).join("L") +
          "Q" + pt([(son[0] + x0) / 2, son[1] - c.dikey * 70]) + " " + pt([x0, son[1] - c.dikey * 16]) + "L" + pt([x0 - c.yon * 40, son[1] - c.dikey * 16]) + 'Z"/>' +
          '<path class="orta-hat" d="M' + pt([x0, y0 - c.dikey * 30]) + "V" + f(son[1] - c.dikey * 16) + '"/>';
    var tx = c.yon < 0 ? x0 - 56 : x0 + 56, ty = c.dikey > 0 ? H * .66 : H * .3;
    ic += etiket(tx, ty, [c.ad.charAt(0).toLocaleUpperCase("tr-TR") + c.ad.slice(1), "ön taraf " + (c.dikey > 0 ? "yukarıda" : "aşağıda")]);
    var disler = "";
    yerler.forEach(function (yer, i) {
      ic += '<path class="yaka" d="' + egri(BICIM.kucuk.map(donustur(yer)), true) + '"/>';
      disler += disCiz(no * 10 + i + 1, yer, true);
    });
    return { H: H, ic: ic + disler };
  }

  /* ---------- Durum ---------- */
  var durum = { dis: null, bilmiyor: false, ceyrek: null, odak: 11, genis: true };
  var sonOlcu = "";

  function ciz(zorla) {
    var W = Math.floor(kutu.clientWidth);
    if (!W) return;
    var bas = $("sorun").getBoundingClientRect().top + window.scrollY + 56;
    var b = Math.round(Math.max(208, Math.min(300, (window.innerHeight - bas - 250) / 2)));
    var anahtar = W + "/" + b + "/" + durum.ceyrek;
    if (!zorla && anahtar === sonOlcu) return;
    sonOlcu = anahtar;
    var odakta = svg.contains(document.activeElement);
    durum.genis = W >= 500;
    if (durum.genis) durum.ceyrek = null;

    var r, gw = W;
    if (durum.genis) { gw = Math.min(W, 660); r = tumAgiz(gw, b, 46, true); }
    else if (durum.ceyrek) r = ceyrekCiz(W, durum.ceyrek);
    else r = tumAgiz(W, Math.round(W * .48), 0, false);

    svg.setAttribute("viewBox", "0 0 " + gw + " " + f(r.H));
    svg.setAttribute("width", gw);
    svg.setAttribute("height", Math.round(r.H));
    var genel = !durum.genis && !durum.ceyrek;
    svg.classList.toggle("genel", genel);
    if (genel) svg.setAttribute("aria-hidden", "true"); else svg.removeAttribute("aria-hidden");
    svg.innerHTML = TANIM + r.ic + '<g class="odak-halkasi" aria-hidden="true"><path class="dis-cizgi"/><path class="ic-cizgi"/></g>';
    bolgeKutu.hidden = !genel;
    $("geri").hidden = !durum.ceyrek;
    kutu.parentNode.classList.toggle("yakin", !!durum.ceyrek);
    kutu.parentNode.classList.toggle("dar", !durum.genis);
    isaretle();
    if (odakta) { var el = disEl(durum.odak); if (el) el.focus({ preventScroll: true }); }
  }

  function disEl(no) { return svg.querySelector('[data-no="' + no + '"]'); }

  function isaretle() {
    var disler = svg.querySelectorAll(".dis");
    disler.forEach(function (g) {
      var sec = +g.dataset.no === durum.dis;
      g.classList.toggle("secili", sec);
      if (g.hasAttribute("aria-pressed")) g.setAttribute("aria-pressed", sec);
      if (g.hasAttribute("tabindex")) g.setAttribute("tabindex", "-1");
    });
    /* gezici tabindex: şemada tek Tab durağı */
    var durak = disEl(durum.odak) || disEl(durum.dis) || svg.querySelector('.dis[role="button"]');
    if (durak && durak.hasAttribute("tabindex")) { durak.setAttribute("tabindex", "0"); durum.odak = +durak.dataset.no; }
    bolgeKutu.querySelectorAll("button").forEach(function (b) {
      var icinde = durum.dis && Math.floor(durum.dis / 10) === +b.dataset.ceyrek;
      b.classList.toggle("secili", !!icinde);
      b.querySelector("small").textContent = icinde ? "seçili: " + durum.dis : "";
    });
  }

  function secimYaz() {
    var ad = $("secim-adi"), not = $("secim-notu"), sira = durum.dis % 10;
    if (durum.dis) ad.innerHTML = "<strong>" + esc(ilkBuyuk(disAdi(durum.dis))) + "</strong> <span>" + durum.dis + " numara</span>";
    else ad.textContent = durum.bilmiyor ? "Sorun değil, hekim muayenede bulur." : "Henüz diş seçmediniz.";
    not.hidden = !(durum.dis && sira >= 6);
    if (!not.hidden) not.textContent = "Arkadan sayarken yirmi yaş dişinin yeri de sayılır. Sizde çıkmadıysa da sorun değil, mesajda diş numarası var.";
    $("bilmiyorum").setAttribute("aria-pressed", durum.bilmiyor);
    $("devam").hidden = !(durum.dis || durum.bilmiyor);
  }

  function ilkBuyuk(m) { return m.charAt(0).toLocaleUpperCase("tr-TR") + m.slice(1); }

  function sec(no) {
    durum.dis = durum.dis === no ? null : no;
    durum.odak = no;
    durum.bilmiyor = false;
    isaretle(); secimYaz(); mesajYaz();
  }

  /* ---------- Şema olayları ---------- */
  svg.addEventListener("click", function (e) {
    var g = e.target.closest('.dis[role="button"]');
    if (g) sec(+g.dataset.no);
  });

  svg.addEventListener("keydown", function (e) {
    var g = e.target.closest(".dis");
    if (!g) return;
    var no = +g.dataset.no;
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sec(no); halka(g); return; }
    if (e.key === "Escape" && durum.ceyrek) { e.preventDefault(); $("geri").click(); return; }
    var liste = [].slice.call(svg.querySelectorAll('.dis[role="button"]'));
    var i = liste.indexOf(g), hedef = null;
    if (durum.genis) {
      /* 0-15 üst sıra, 16-31 alt sıra; ikisi de ekranda soldan sağa */
      if (e.key === "ArrowRight") hedef = liste[i % 16 < 15 ? i + 1 : i];
      if (e.key === "ArrowLeft") hedef = liste[i % 16 > 0 ? i - 1 : i];
      if (e.key === "ArrowDown") hedef = liste[i < 16 ? i + 16 : i];
      if (e.key === "ArrowUp") hedef = liste[i >= 16 ? i - 16 : i];
    } else {
      var sol = CEYREK[durum.ceyrek].yon < 0;
      if (e.key === "ArrowRight") hedef = liste[i + (sol ? -1 : 1)];
      if (e.key === "ArrowLeft") hedef = liste[i + (sol ? 1 : -1)];
      var asagi = CEYREK[durum.ceyrek].dikey > 0 ? 1 : -1;
      if (e.key === "ArrowDown") hedef = liste[i + asagi];
      if (e.key === "ArrowUp") hedef = liste[i - asagi];
    }
    if (e.key === "Home") hedef = liste[0];
    if (e.key === "End") hedef = liste[liste.length - 1];
    if (/^(Arrow|Home|End)/.test(e.key)) e.preventDefault();
    if (hedef) {
      g.setAttribute("tabindex", "-1");
      hedef.setAttribute("tabindex", "0");
      durum.odak = +hedef.dataset.no;
      hedef.focus();
      halka(hedef);
    }
  });

  function halka(g) {
    var h = svg.querySelector(".odak-halkasi");
    h.querySelectorAll("path").forEach(function (p) { p.setAttribute("d", g.dataset.d); });
    h.classList.add("acik");
  }
  svg.addEventListener("focusin", function (e) {
    var g = e.target.closest(".dis");
    if (g && g.matches(":focus-visible")) halka(g);
  });
  svg.addEventListener("focusout", function () {
    var h = svg.querySelector(".odak-halkasi");
    if (h) h.classList.remove("acik");
  });

  /* Dar ekran: dört bölge düğmesi (ekrandaki yerleşimle aynı sırada) */
  bolgeKutu.innerHTML = [1, 2, 4, 3].map(function (n) {
    return '<button type="button" data-ceyrek="' + n + '"><span>' + ilkBuyuk(CEYREK[n].ad) + '</span><small></small></button>';
  }).join("");
  bolgeKutu.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    durum.ceyrek = +b.dataset.ceyrek;
    durum.odak = durum.dis && Math.floor(durum.dis / 10) === durum.ceyrek ? durum.dis : durum.ceyrek * 10 + 1;
    ciz(true);
    disEl(durum.odak).focus({ preventScroll: true });
    kutu.parentNode.scrollIntoView({ block: "start" });
  });
  $("geri").addEventListener("click", function () {
    var onceki = durum.ceyrek;
    durum.ceyrek = null;
    ciz(true);
    var b = bolgeKutu.querySelector('[data-ceyrek="' + onceki + '"]');
    if (b) b.focus({ preventScroll: true });
  });

  $("bilmiyorum").addEventListener("click", function () {
    durum.bilmiyor = !durum.bilmiyor;
    if (durum.bilmiyor) durum.dis = null;
    isaretle(); secimYaz(); mesajYaz();
  });

  /* ---------- Şikayet ve mesaj ---------- */
  var SIKAYET = A.sikayetler;
  $("sikayetler").innerHTML = SIKAYET.map(function (s) {
    return '<label><input type="radio" name="sikayet" value="' + esc(s.metin) + '"><span>' + esc(s.metin) + '</span></label>';
  }).join("");

  var form = $("form");
  function secilen(ad) { var el = form.querySelector('input[name="' + ad + '"]:checked'); return el ? el.value : ""; }

  function mesaj() {
    var satir = ["Merhaba, randevu almak istiyorum."];
    var s = secilen("sikayet"), z = secilen("zaman"), isim = $("isim").value.trim();
    if (durum.dis) satir.push("Diş: " + disAdi(durum.dis) + " (" + durum.dis + " numara)");
    else if (durum.bilmiyor) satir.push("Diş: hangisi olduğundan emin değilim");
    if (s) satir.push("Şikayet: " + s.toLocaleLowerCase("tr-TR"));
    if (z) satir.push("Uygun zaman: " + z);
    if (isim) satir.push("Adım: " + isim);
    return satir.join("\n");
  }

  function eksik() {
    var s = SIKAYET.filter(function (x) { return x.metin === secilen("sikayet"); })[0];
    if (!s) return { metin: "Önce ne olduğunu işaretleyin.", hedef: form.querySelector('input[name="sikayet"]') };
    if (s.disGerek && !durum.dis && !durum.bilmiyor)
      return { dis: true, metin: "Şemadan dişi seçin ya da “emin değilim” düğmesine basın.", hedef: svg.querySelector('.dis[tabindex="0"]') || bolgeKutu.querySelector("button") };
    return null;
  }

  function mesajYaz() {
    $("mesaj-metni").textContent = mesaj();
    $("hata").hidden = true;
  }

  function hazirMi() {
    var e = eksik();
    if (!e) return true;
    $("hata").textContent = e.metin;
    $("hata").hidden = false;
    /* hata, düzeltilecek alanın yanında: diş eksikse şemanın altında, şikayet eksikse seçeneklerin altında */
    var yer = e.dis ? document.querySelector(".secim") : $("sikayet");
    yer.appendChild($("hata"));
    if (e.hedef) e.hedef.focus({ preventScroll: true });
    $("hata").scrollIntoView({ block: "center" });
    return false;
  }

  /* saat tercihi, odadaki gün ışığını da değiştirir */
  form.addEventListener("input", function () {
    mesajYaz();
    var z = secilen("zaman");
    $("oda").setAttribute("data-isik", z === "öğleden sonra" ? "aksam" : z ? "sabah" : "");
  });
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (hazirMi()) Sablon.whatsapp(mesaj());
  });
  $("kopyala").addEventListener("click", function () {
    if (!hazirMi()) return;
    var olmadi = function () { Sablon.soyle("Kopyalanamadı. Mesajı elle seçip kopyalayabilirsiniz."); };
    if (!navigator.clipboard) return olmadi();
    navigator.clipboard.writeText(mesaj()).then(function () { Sablon.soyle("Mesaj kopyalandı."); }, olmadi);
  });

  /* ---------- Listeler ---------- */
  var GUN = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
  var KISA = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];

  /* İlk muayene: adıma basınca sahnede ilgili köşe aydınlanır */
  var sahne = $("kl-sahne"), adim = 1;
  var KADRAJ = { 1: "200 66 440 350", 2: "230 60 440 350", 3: "540 40 440 350", 4: "560 140 440 350" };
  var darMi = window.matchMedia("(max-width: 699px)");
  function adimSec(n) {
    adim = n;
    sahne.setAttribute("data-adim", n);
    sahne.setAttribute("viewBox", darMi.matches ? KADRAJ[n] : "-100 30 1200 480");
    $("adimlar").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", +b.dataset.adim === n); });
  }
  $("adimlar").innerHTML = A.ilkMuayene.map(function (a, i) {
    return '<li><button type="button" data-adim="' + (i + 1) + '"><b aria-hidden="true">' + (i + 1) + "</b><strong>" + esc(a.baslik) + "</strong><span>" + esc(a.metin) + "</span></button></li>";
  }).join("");
  $("adimlar").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) adimSec(+b.dataset.adim);
  });
  if (darMi.addEventListener) darMi.addEventListener("change", function () { adimSec(adim); });
  adimSec(1);

  /* Portre çerçevesi: gerçek sitede buraya hekimin klinikte, doğal ışıkta çekilmiş fotoğrafı gelir */
  function portre(h, i) {
    return '<svg class="hk-portre" viewBox="0 0 200 250" aria-hidden="true">' +
      '<defs><linearGradient id="hk-g' + i + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + (i % 2 ? "#4a95a9" : "#3b9a80") + '"/><stop offset="1" stop-color="' + (i % 2 ? "#154d5f" : "#0d5548") + '"/></linearGradient></defs>' +
      '<path fill="url(#hk-g' + i + ')" d="M0 100C0 44 45 0 100 0s100 44 100 100v150H0z"/>' +
      '<path fill="#fff" opacity=".14" d="M22 250L150 8c14 8 25 19 33 31L70 250z"/>' +
      '<path fill="#fff" opacity=".08" d="M92 250L192 62c5 10 8 22 8 36L122 250z"/>' +
      '<path fill="none" stroke="#fff" stroke-width="1.5" opacity=".8" d="M12 250V100c0-49 39-88 88-88s88 39 88 88v150"/>' +
      '<text x="100" y="142">' + esc(h.harf) + "</text>" +
      '<path class="hk-dis" d="M86 176c5-4 9 0 14 0s9-4 14 0c6 5 3 14 0 19-2 5-2 17-6 17s-3-11-8-11-4 11-8 11-4-12-6-17c-3-5-6-14 0-19z"/></svg>';
  }
  $("hekim-listesi").innerHTML = A.hekimler.map(function (h, i) {
    var serit = KISA.map(function (g, k) {
      var var_ = h.gunler.indexOf(k + 1) > -1;
      return '<li class="' + (var_ ? "var" : "yok") + '"><span aria-hidden="true">' + g + '</span><span class="gizli">' + GUN[k] + (var_ ? " klinikte" : " yok") + "</span></li>";
    }).join("");
    return "<li>" + portre(h, i) + "<div><h3>" + esc(h.ad) + "</h3><p>" + esc(h.metin) + '</p><ul class="hafta" aria-label="Klinikte olduğu günler">' + serit + "</ul></div></li>";
  }).join("");

  var bugun = (new Date().getDay() + 6) % 7 + 1;
  function saatSayi(m) { var p = String(m).split("."); return +p[0] + (+p[1] || 0) / 60; }
  $("saatler").innerHTML = A.saatler.map(function (s) {
    var b = s.gun === bugun, cubuk = "";
    if (s.ac) {
      var sol = (saatSayi(s.ac) - 8) / 12 * 100, gen = (saatSayi(s.kapa) - saatSayi(s.ac)) / 12 * 100;
      cubuk = '<svg class="cubuk" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true"><rect class="yol" width="100" height="8"/><rect class="acik" x="' + sol.toFixed(1) + '" width="' + gen.toFixed(1) + '" height="8"/></svg>';
    }
    return "<tr" + (b ? ' class="bugun"' : "") + '><th scope="row">' + GUN[s.gun - 1] + (b ? " <em>bugün</em>" : "") + "</th><td>" +
      (s.ac ? esc(s.ac) + " ile " + esc(s.kapa) + " arası" : "Kapalı") + cubuk + "</td></tr>";
  }).join("");

  $("yollar").innerHTML = A.ulasim.map(function (u) {
    return "<dt>" + esc(u.baslik) + "</dt><dd>" + esc(u.metin) + "</dd>";
  }).join("");

  secimYaz();
  mesajYaz();
  ciz(true);
  if (window.ResizeObserver) new ResizeObserver(function () { requestAnimationFrame(function () { ciz(false); }); }).observe(kutu);
  if (document.fonts) document.fonts.ready.then(function () { ciz(false); });
})();
