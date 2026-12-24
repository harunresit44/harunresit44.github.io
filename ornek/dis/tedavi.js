/* Tedavi kesitleri: seçilen işlemin dişte nasıl yapıldığını gösteren şematik çizimler.
   Sonuç ya da önce/sonra görseli değildir, yalnız işlemi anlatır. */
(function () {
  "use strict";
  var A = window.AYAR, esc = Sablon.esc;
  var liste = document.getElementById("td-sekmeler");
  if (!liste) return;
  var svg = document.getElementById("td-cizim");

  /* ---------- Ortak parçalar (viewBox 440 x 470) ---------- */
  var DIS = "M150 100C150 78 169 64 188 76C199 84 208 87 220 78C233 68 252 64 266 75C287 72 298 92 297 114C303 154 295 200 281 228C275 252 283 290 283 340C283 382 275 422 262 422C249 422 248 390 242 350C236 308 233 284 220 282C207 284 204 308 198 350C192 390 191 422 178 422C165 422 157 382 157 340C157 290 165 252 159 228C145 200 137 154 143 114C143 108 146 103 150 100Z";
  var DENTIN = "M163 122C170 100 188 102 204 110C214 100 230 98 240 108C256 96 276 102 280 122C286 156 282 198 272 228C268 252 276 292 276 340C276 374 270 411 262 411C255 411 254 386 249 350C242 300 236 272 220 270C204 272 198 300 191 350C186 386 185 411 178 411C170 411 164 374 164 340C164 292 172 252 168 228C158 198 156 154 163 122Z";
  var OZ = "M189 160C193 146 202 152 211 162C216 167 224 167 229 162C238 152 247 146 251 160C258 184 254 212 249 230C258 262 267 300 269 340C270 372 267 396 263 402C259 396 259 370 255 340C249 300 240 266 228 253C224 249 216 249 212 253C200 266 191 300 185 340C181 370 181 396 177 402C173 396 170 372 171 340C173 300 182 262 191 230C186 212 182 184 189 160Z";
  /* küçültülmüş (kaplama için hazırlanmış) diş */
  var GUDUK = "M178 142C180 122 198 118 220 122C242 116 262 122 264 142L278 226C275 252 283 290 283 340C283 382 275 422 262 422C249 422 248 390 242 350C236 308 233 284 220 282C207 284 204 308 198 350C192 390 191 422 178 422C165 422 157 382 157 340C157 290 165 252 162 226Z";
  var KAPAK = "M150 100C150 78 169 64 188 76C199 84 208 87 220 78C233 68 252 64 266 75C287 72 298 92 297 114C303 154 295 196 282 232C270 240 252 232 220 232C188 232 170 240 158 232C145 198 137 154 143 114C143 108 146 103 150 100Z";

  var TANIM =
    '<defs>' +
    '<linearGradient id="td-mine" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f5f5f6"/><stop offset="1" stop-color="#d6d8dc"/></linearGradient>' +
    '<linearGradient id="td-dentin" x1="0" y1="0" x2="1" y2=".4"><stop offset="0" stop-color="#f8e6bd"/><stop offset=".5" stop-color="#f1d59c"/><stop offset="1" stop-color="#d9b674"/></linearGradient>' +
    '<linearGradient id="td-oz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ec8b86"/><stop offset="1" stop-color="#c4505c"/></linearGradient>' +
    '<linearGradient id="td-eti" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3aaa6"/><stop offset=".4" stop-color="#e0807f"/><stop offset="1" stop-color="#c0595f"/></linearGradient>' +
    '<linearGradient id="td-kemik" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efdcb6"/><stop offset="1" stop-color="#d9bd8b"/></linearGradient>' +
    '<linearGradient id="td-dolgu" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6eefa"/><stop offset=".5" stop-color="#a9bfdd"/><stop offset="1" stop-color="#5f7fab"/></linearGradient>' +
    '<linearGradient id="td-kanal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffb37d"/><stop offset="1" stop-color="#e0662f"/></linearGradient>' +
    '<linearGradient id="td-metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5f7378"/><stop offset=".3" stop-color="#eef4f4"/><stop offset=".55" stop-color="#9db0b4"/><stop offset=".8" stop-color="#d5e0e1"/><stop offset="1" stop-color="#546a6f"/></linearGradient>' +
    '<clipPath id="td-kuron"><path d="M0 0H440V220Q220 242 0 220Z"/></clipPath>' +
    '<clipPath id="td-alt"><rect x="0" y="240" width="440" height="230"/></clipPath>' +
    '<pattern id="td-gozenek" width="34" height="30" patternUnits="userSpaceOnUse"><ellipse cx="8" cy="8" rx="6" ry="4" fill="#b8955c" opacity=".35"/><ellipse cx="26" cy="21" rx="5" ry="5.5" fill="#b8955c" opacity=".3"/><ellipse cx="27" cy="5" rx="2.5" ry="2" fill="#b8955c" opacity=".3"/><ellipse cx="9" cy="23" rx="3.5" ry="2.5" fill="#b8955c" opacity=".3"/></pattern>' +
    '</defs>';

  function p(d, sinif) { return '<path class="' + sinif + '" d="' + d + '"/>'; }

  function kemik(delik) {
    var k = "M34 250C90 244 130 250 158 246C180 262 260 262 282 246C310 250 350 244 406 250L406 424C406 446 392 456 370 456L70 456C48 456 34 446 34 424Z";
    return p(k, "td-kemik") + '<path fill="url(#td-gozenek)" d="' + k + '"/>' + (delik || "");
  }
  function yuva(d) { return '<g clip-path="url(#td-alt)">' + p(d, "td-bag") + "</g>"; }
  function eti() {
    var sol = "M34 236C86 236 122 222 147 206C156 214 164 234 163 262C120 262 76 266 34 272Z";
    var sag = "M406 236C354 236 318 222 293 206C284 214 276 234 277 262C320 262 364 266 406 272Z";
    return p(sol, "td-eti") + p(sag, "td-eti") +
      p("M40 243C88 242 122 230 145 216", "td-isik") + p("M400 243C352 242 318 230 295 216", "td-isik");
  }
  /* mine yalnız kuronda: kök ayrı renkte, mine diş boynunda biter */
  function mineli(d) { return p(d, "td-kok") + '<g clip-path="url(#td-kuron)">' + p(d, "td-mine") + "</g>"; }
  function dis(dolguRengi) {
    return mineli(DIS) + p(DENTIN, "td-dentin") +
      '<path class="td-oz" d="' + OZ + '"' + (dolguRengi ? ' style="fill:url(#' + dolguRengi + ')"' : "") + '/>' +
      p("M157 122C154 148 157 176 165 204", "td-parlak") + p("M166 90C173 82 182 82 189 87", "td-parlak") +
      p("M169 300C167 340 170 378 176 402", "td-parlak ince");
  }

  /* açıklama etiketi: yazı kenarda, ince çizgi parçaya gider */
  function et(x, y, satirlar, hx, hy) {
    var sag = x > 220, gen = Math.max.apply(null, satirlar.map(function (s) { return s.length; })) * 9.4;
    var bx = sag ? x - gen - 6 : x + gen + 6;
    return '<path class="td-cizgi" d="M' + bx + " " + (y - 6) + "L" + hx + " " + hy + '"/><circle class="td-nokta" cx="' + hx + '" cy="' + hy + '" r="4"/>' +
      satirlar.map(function (s, i) {
        return '<text class="td-yazi" x="' + x + '" y="' + (y + i * 20) + '" text-anchor="' + (sag ? "end" : "start") + '">' + s + "</text>";
      }).join("");
  }
  function yeni(ic) { return '<g class="td-gel">' + ic + "</g>"; }

  var CIZ = {
    dolgu: function () {
      var oyuk = "M194 81C203 88 212 86 221 78C231 70 243 67 253 70C262 92 261 120 243 131C226 142 203 133 196 117C192 106 192 92 194 81Z";
      return kemik() + yuva(DIS) + dis() + eti() +
        yeni(p(oyuk, "td-dolgu") + p("M205 92C208 110 218 118 230 118", "td-parlak")) +
        et(428, 46, ["Dolgu"], 238, 96) + et(12, 54, ["Mine"], 160, 98) +
        et(12, 168, ["Dentin"], 176, 172) + et(428, 182, ["Diş özü"], 244, 190);
    },
    kanal: function () {
      var kapak = "M197 82C204 87 212 86 221 78C229 72 236 70 243 70L236 160C229 167 218 168 208 162Z";
      return kemik() + yuva(DIS) + dis("td-kanal") + eti() +
        yeni(p(kapak, "td-dolgu") + '<path class="td-damar" d="M177 396C178 330 190 270 213 232M263 396C261 330 250 270 227 232"/>') +
        et(428, 46, ["Kapatma", "dolgusu"], 232, 100) + et(12, 330, ["Doldurulan", "kanal"], 179, 340) +
        et(12, 168, ["Dentin"], 176, 172) + et(428, 312, ["Kök ucu"], 264, 402);
    },
    tas: function () {
      var t = function (x, y, r) { return '<circle class="td-tas" cx="' + x + '" cy="' + y + '" r="' + r + '"/>'; };
      return kemik() + yuva(DIS) + dis() + eti() +
        t(148, 196, 8) + t(143, 186, 6) + t(153, 208, 9) + t(146, 204, 7) + t(155, 218, 6) +
        t(292, 198, 8) + t(297, 188, 5.5) + t(287, 210, 9) + t(294, 206, 7) +
        yeni('<path class="td-sap" d="M420 74L352 130"/><path class="td-sap ince" d="M354 128C330 148 318 164 300 190"/><path class="td-uc" d="M322 160C312 172 306 182 297 192"/>' +
          '<g class="td-su"><circle cx="316" cy="192" r="3.5"/><circle cx="324" cy="204" r="2.8"/><circle cx="308" cy="176" r="2.5"/><circle cx="330" cy="188" r="2.2"/><circle cx="318" cy="218" r="2"/></g>') +
        et(12, 150, ["Diş taşı"], 144, 192) + et(428, 44, ["Temizlik", "ucu"], 366, 118) + et(12, 330, ["Diş eti", "kenarı"], 96, 254);
    },
    cekim: function () {
      var alet = '<path class="td-alet" d="M160 204C132 176 126 120 150 84C168 58 196 46 206 10"/><path class="td-alet" d="M280 204C308 176 314 120 290 84C272 58 244 46 234 10"/>' +
        '<circle class="td-percin" cx="220" cy="36" r="10"/>';
      return kemik() + '<g clip-path="url(#td-alt)">' + p(DIS, "td-bos") + "</g>" + eti() +
        yeni('<g transform="translate(0 -46)">' + dis() + "</g>" + '<g transform="translate(0 -6)">' + alet + "</g>" +
          '<path class="td-ok" d="M338 190V112M325 126L338 110L351 126"/>') +
        et(12, 52, ["Tutucu", "alet"], 146, 100) + et(12, 340, ["Diş yuvası"], 180, 390) + et(428, 340, ["Çene", "kemiği"], 336, 330);
    },
    kaplama: function () {
      return kemik() + yuva(DIS) +
        p(GUDUK, "td-dentin") + p(OZ, "td-oz") + p("M172 170C170 190 171 206 172 220", "td-parlak") + eti() +
        '<path class="td-kilavuz" d="M150 100L170 200M290 100L272 200"/>' +
        yeni('<g transform="translate(0 -122)">' + p(KAPAK, "td-kapak") + p("M178 228L190 150C198 140 242 140 250 150L262 228", "td-ic") +
          p("M157 118C154 146 157 176 165 200", "td-parlak") + p("M166 90C173 82 182 82 189 87", "td-parlak") + "</g>") +
        et(428, -30, ["Kaplama"], 282, -14) + et(12, 130, ["Küçültülen", "diş"], 184, 144) + et(428, 320, ["Kök"], 270, 330);
    },
    implant: function () {
      var govde = "M196 252H244L240 392C240 404 232 412 220 412C208 412 200 404 200 392Z", dislar = "";
      for (var y = 270; y <= 388; y += 17) dislar += "M" + (188 + (y - 270) * .05) + " " + (y + 4) + "L" + (252 - (y - 270) * .05) + " " + (y - 6);
      var komsu = "<g class=\"td-komsu\">" + mineli("M34 96C62 76 96 84 106 112C112 150 104 204 92 228C88 260 90 340 74 372C66 384 58 340 52 300L34 290Z") + mineli("M406 96C378 76 344 84 334 112C328 150 336 204 348 228C352 260 350 340 366 372C374 384 382 340 388 300L406 290Z") + "</g>";
      return kemik() + komsu + eti() + p("M147 206C166 232 190 240 208 234H232C250 240 274 232 293 206C284 214 276 234 277 262H163C164 234 156 214 147 206Z", "td-eti") +
        yeni(p(govde, "td-metal") + '<path class="td-yiv" d="' + dislar + '"/>' +
          p("M206 252L210 196C214 190 226 190 230 196L234 252Z", "td-metal") + p("M200 236H240V254H200Z", "td-metal") +
          '<g transform="translate(0 -46)">' + p(KAPAK, "td-kapak") + p("M204 232L208 190C212 182 228 182 232 190L236 232", "td-ic") +
          p("M157 118C154 146 157 176 165 200", "td-parlak") + p("M166 90C173 82 182 82 189 87", "td-parlak") + "</g>") +
        et(428, 26, ["Yeni diş"], 276, 40) + et(12, 190, ["Ara parça"], 212, 208) + et(428, 300, ["Vida"], 244, 320) + et(12, 404, ["Çene", "kemiği"], 130, 380);
    },
    cocuk: function () {
      var sut = "M146 130C146 106 166 98 186 108C198 116 208 116 220 108C234 98 256 96 270 108C292 106 298 128 294 148C298 180 290 210 276 228C290 250 312 276 312 318C312 340 302 352 296 344C290 318 280 290 258 268C244 256 232 252 220 252C208 252 196 256 182 268C160 290 150 318 144 344C138 352 128 340 128 318C128 276 150 250 164 228C150 210 142 180 146 150Z";
      var sutIc = "M164 150C170 130 188 130 204 138C214 130 230 128 240 136C256 128 274 132 276 150C280 178 274 206 262 228C274 254 298 280 302 318C300 330 298 320 290 302C280 280 258 250 220 240C182 250 160 280 150 302C142 320 140 330 138 318C142 280 166 254 178 228C166 206 160 178 164 150Z";
      var sutOz = "M186 176C192 162 202 172 212 178C218 182 224 182 230 178C240 170 248 162 254 176C258 196 254 214 250 228C262 244 288 270 297 312C280 280 250 244 220 232C190 244 160 280 143 312C152 270 178 244 190 228C186 212 182 196 186 176Z";
      var tomur = "M188 326C188 310 200 304 210 312C216 316 224 316 230 312C242 304 254 312 253 328C258 352 250 378 240 392C228 388 212 388 200 392C190 378 184 350 188 326Z";
      var tomurIc = "M197 334C202 322 210 328 220 330C230 326 240 322 244 334C247 354 242 374 236 386C226 382 214 382 204 386C198 374 194 354 197 334Z";
      return kemik() + yuva(sut) + mineli(sut) + p(sutIc, "td-dentin") + p(sutOz, "td-oz") +
        p("M160 140C156 164 158 188 168 210", "td-parlak") + eti() +
        yeni(p("M172 318C170 288 196 282 220 286C244 282 270 288 268 318C272 364 258 414 220 414C182 414 168 364 172 318Z", "td-kese") + p(tomur, "td-mine") + p(tomurIc, "td-dentin")) +
        et(12, 76, ["Süt dişi"], 160, 122) + et(12, 424, ["Alttan gelen", "kalıcı diş"], 196, 372) + et(428, 320, ["Süt dişi", "kökü"], 300, 312);
    }
  };

  /* ---------- Sekmeler ---------- */
  var T = A.tedaviler;
  liste.innerHTML = T.map(function (t, i) {
    return '<button type="button" role="tab" id="td-s' + i + '" aria-controls="td-pano" data-i="' + i + '">' + esc(t.ad) + "</button>";
  }).join("");
  var dugmeler = [].slice.call(liste.children);
  var pano = document.getElementById("td-pano");

  function sec(i) {
    var t = T[i];
    dugmeler.forEach(function (b, k) {
      b.setAttribute("aria-selected", k === i);
      b.tabIndex = k === i ? 0 : -1;
    });
    pano.setAttribute("aria-labelledby", "td-s" + i);
    svg.setAttribute("aria-label", t.ad + " için diş kesiti çizimi");
    /* kaplama başlığı yukarıda durur, ona yer açılır */
    svg.setAttribute("viewBox", t.tur === "kaplama" ? "-33 -70 505 540" : "0 0 440 470");
    svg.innerHTML = TANIM + CIZ[t.tur]();
    document.getElementById("td-ad").textContent = t.ad;
    document.getElementById("td-metin").textContent = t.metin;
    document.getElementById("td-seans").textContent = t.seans;
    document.getElementById("td-nasil").innerHTML = t.nasil.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("");
  }
  liste.addEventListener("click", function (e) {
    var b = e.target.closest('[role="tab"]');
    if (b) sec(+b.dataset.i);
  });
  liste.addEventListener("keydown", function (e) {
    var i = dugmeler.indexOf(e.target), n = dugmeler.length, h = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") h = (i + 1) % n;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") h = (i + n - 1) % n;
    if (e.key === "Home") h = 0;
    if (e.key === "End") h = n - 1;
    if (h === null || i < 0) return;
    e.preventDefault();
    sec(h);
    dugmeler[h].focus();
  });
  sec(1);
})();
