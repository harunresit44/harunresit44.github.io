#!/usr/bin/env python3
"""Ziyaret sayacı: Caddy'nin /say kayıtlarını günlük toplamlara çevirir, rakam sayfasını yazar.

Kullanım: sayac.py <caddy-kaydı> <veri.json> <rakam-sayfası-klasörü> <site-adresi>
Yalnız Python'un kendi kütüphanesi. Kayıtta IP ya da tarayıcı bilgisi yok (sayac.caddy siler),
burada da yalnız gün gün toplamlar saklanır.
"""
import datetime as dt
import glob
import gzip
import html
import json
import os
import re
import sys
from urllib.parse import parse_qs, urlsplit

SAYFA = {
    "/": "Ana sayfa",
    "/hizmetler/web-sitesi/": "Web sitesi",
    "/hizmetler/mobil-uygulama/": "Mobil uygulama",
    "/hizmetler/arduino/": "Arduino ve ESP32",
    "/ornek/kafe/": "Örnek: kafe",
    "/ornek/avukat/": "Örnek: avukat",
    "/ornek/kuafor/": "Örnek: kuaför",
    "/ornek/kayisi/": "Örnek: kayısı satışı",
    "/ornek/oto/": "Örnek: oto servis",
    "/ornek/emlak/": "Örnek: emlak",
    "/ornek/dis/": "Örnek: diş kliniği",
    "/ornek/otel/": "Örnek: butik otel",
    "/ornek/spor/": "Örnek: spor salonu",
    "/ornek/toptan/": "Örnek: toptan ve ihracat",
    "/ornek/restoran/": "Örnek: restoran",
    "/ornek/dugun/": "Örnek: düğün salonu",
    "/ornek/veteriner/": "Örnek: veteriner",
    "/ornek/usta/": "Örnek: ev hizmetleri",
    "/ornek/sanayi/": "Örnek: sanayi",
    "/ornek/guzellik/": "Örnek: güzellik salonu",
    "/ornek/lokanta/": "Örnek: lokanta",
}
TR = dt.timezone(dt.timedelta(hours=3))
AY = "Oca Şub Mar Nis May Haz Tem Ağu Eyl Eki Kas Ara".split()
KAYNAK_SINIR = 60  # bir günde en çok bu kadar farklı kaynak adı tutulur


def olay_coz(satir):
    """Geçerli bir sayaç satırıysa (zaman, gün, olay, sayfa, ziyaret mi, ekran, kaynak), değilse None."""
    try:
        k = json.loads(satir)
        ts = float(k["ts"])
        u = urlsplit(k["request"]["uri"])
        if u.path != "/say":
            return None
        q = {a: b[0] for a, b in parse_qs(u.query, max_num_fields=8).items()}
    except (ValueError, KeyError, TypeError, AttributeError):
        return None
    sayfa = q.get("s", "").removesuffix("index.html")
    olay = q.get("o")
    if olay not in ("gor", "wa", "mail") or sayfa not in SAYFA:
        return None
    kaynak = q.get("g", "").lower()
    if not re.fullmatch(r"[a-z0-9.-]{3,60}", kaynak):
        kaynak = ""
    gun = dt.datetime.fromtimestamp(ts, TR).date().isoformat()
    return ts, gun, olay, sayfa, q.get("z") == "1", "t" if q.get("e") == "t" else "b", kaynak


def arti(d, k):
    d[k] = d.get(k, 0) + 1


def isle(kayit, veri):
    """Son işlenen andan sonraki satırları günlük toplamlara ekler."""
    son = veri.setdefault("son", 0.0)
    kok = kayit.removesuffix(".log")
    yeni = []
    for yol in sorted(glob.glob(glob.escape(kok) + "*.log*")):
        if os.path.getmtime(yol) < son - 5:
            continue
        ac = gzip.open if yol.endswith(".gz") else open
        with ac(yol, "rt", encoding="utf-8", errors="replace") as f:
            yeni += [o for o in map(olay_coz, f) if o and o[0] > son]
    for ts, gun, olay, sayfa, ziyaret, ekran, kaynak in sorted(yeni):
        g = veri.setdefault("gun", {}).setdefault(gun, {})
        if olay == "gor":
            arti(g.setdefault("sayfa", {}), sayfa)
            if ziyaret:
                arti(g, "ziyaret")
                arti(g.setdefault("ekran", {}), ekran)
                ks = g.setdefault("kaynak", {})
                arti(ks, kaynak if kaynak in ks or len(ks) < KAYNAK_SINIR else "diğer")
        else:
            arti(g.setdefault(olay, {}), sayfa)
        veri["son"] = max(veri["son"], ts)


def tarih(d):
    return f"{d.day} {AY[d.month - 1]}"


def topla(veri, gunler, alan):
    """alan: 'ziyaret' (sayı) ya da sözlük alanı. Sözlükse {ad: toplam}, sayıysa toplam döner."""
    t = {}
    n = 0
    for d in gunler:
        v = veri.get("gun", {}).get(d.isoformat(), {}).get(alan, 0)
        if isinstance(v, dict):
            for a, b in v.items():
                t[a] = t.get(a, 0) + b
        else:
            n += v
    return t if alan != "ziyaret" else n


def liste(baslik, d, bos, ad=lambda x: x):
    s = [f"<section><h2>{baslik}</h2>"]
    if not d:
        return s[0] + f'<p class="bos">{bos}</p></section>'
    en = max(d.values())
    s.append("<ul>")
    for a, n in sorted(d.items(), key=lambda x: (-x[1], x[0]))[:12]:
        s.append(f'<li><span>{html.escape(ad(a))}</span><b>{n}</b><i style="width:{n / en * 100:.1f}%"></i></li>')
    return "".join(s) + "</ul></section>"


def temiz_ust(n):
    for u in (4, 10, 20, 40, 100, 200, 400, 1000, 2000, 4000, 10000):
        if n <= u:
            return u
    return -(-n // 10000) * 10000


def grafik(veri, gunler):
    d = [(g, topla(veri, [g], "ziyaret"), sum(topla(veri, [g], "wa").values())) for g in gunler]
    ust = temiz_ust(max(n for _, n, _ in d))
    W, H, sol, sag, alt, tepe = 900, 280, 44, 20, 30, 42
    yuk = H - alt - tepe
    bant = (W - sol - sag) / len(d)
    kal = min(24, bant - 6)
    s = [f'<svg viewBox="0 0 {W} {H}" role="img" aria-label="Son 30 günün günlük ziyaret sayısı; sayılar aşağıdaki tabloda">']
    for k in (0, 0.5, 1):
        y = tepe + yuk * (1 - k)
        s.append(f'<line class="izgara" x1="{sol}" x2="{W - sag}" y1="{y:.1f}" y2="{y:.1f}"/><text x="{sol - 8}" y="{y + 4:.1f}" text-anchor="end">{int(ust * k)}</text>')
    for i, (g, n, w) in enumerate(d):
        x = sol + bant * i + (bant - kal) / 2
        h = yuk * n / ust
        if n:
            r = min(4, h)
            y = tepe + yuk - h
            s.append(f'<path class="cubuk" d="M{x:.1f} {tepe + yuk}V{y + r:.1f}q0 {-r:.1f} {r:.1f} {-r:.1f}h{kal - 2 * r:.1f}q{r:.1f} 0 {r:.1f} {r:.1f}V{tepe + yuk}Z"/>')
        if i % 7 == 1:
            s.append(f'<text x="{x + kal / 2:.1f}" y="{H - 8}" text-anchor="middle">{tarih(g)}</text>')
        s.append(f'<rect class="alan" data-b="{tarih(g)}: {n} ziyaret, {w} WhatsApp" x="{sol + bant * i:.1f}" y="{tepe}" width="{bant:.1f}" height="{yuk}"/>')
    s.append("</svg>")
    tablo = "".join(f"<tr><td>{tarih(g)}</td><td>{n}</td><td>{w}</td></tr>" for g, n, w in reversed(d))
    return "".join(s), tablo


CSS = """
:root{--bg:#f6f3ee;--text:#1c1815;--muted:#6b6259;--line:#ddd6cb;--bar:#b0692a;color-scheme:light}
@media(prefers-color-scheme:dark){:root{--bg:#15120f;--text:#efe8de;--muted:#a79b8c;--line:#332d27;--bar:#c08444;color-scheme:dark}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:400 1rem/1.5 Inter,system-ui,sans-serif}
main{max-width:980px;margin:auto;padding:40px 20px 72px}h1{font-size:2rem;font-weight:400;letter-spacing:-.03em;margin:0}
h2{font-size:1.2rem;font-weight:600;margin:0 0 12px}.alt{color:var(--muted);margin:6px 0 0}
.ozet{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin:36px 0 44px}.ozet p{margin:0;color:var(--muted)}
.ozet b{display:block;color:var(--text);font-size:2.6rem;font-weight:600;line-height:1.15}
.kutu{position:relative}svg{display:block;width:100%;height:auto;font:400 12px Inter,system-ui,sans-serif}svg text{fill:var(--muted)}
.izgara{stroke:var(--line)}.cubuk{fill:var(--bar)}.alan{fill:transparent}.alan:hover{fill:color-mix(in srgb,var(--bar) 14%,transparent)}
#ipucu{position:absolute;top:0;padding:6px 12px;border-radius:8px;background:var(--text);color:var(--bg);font-size:.9rem;white-space:nowrap;pointer-events:none;transform:translateX(-50%)}
#ipucu[hidden]{display:none}.ikili{display:grid;grid-template-columns:1fr 1fr;gap:44px;margin-top:48px}
ul{margin:0;padding:0;list-style:none}li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;padding:7px 0;overflow-wrap:anywhere}
li i{grid-column:1/-1;height:6px;border-radius:0 4px 4px 0;background:var(--bar)}.bos{color:var(--muted);margin:0}
details{margin-top:16px}summary{cursor:pointer;padding:10px 0;color:var(--muted)}table{border-collapse:collapse;width:100%;max-width:440px}
td,th{padding:6px 12px 6px 0;text-align:left;border-top:1px solid var(--line);font-variant-numeric:tabular-nums}
.not{margin-top:52px;padding-top:20px;border-top:1px solid var(--line);color:var(--muted)}
button{min-height:44px;padding:0 18px;border:1px solid var(--text);border-radius:8px;background:none;color:var(--text);font:inherit;cursor:pointer}
@media(max-width:640px){.ikili{grid-template-columns:1fr}.ozet{gap:12px}.ozet b{font-size:2rem}.kaydir{overflow-x:auto}.kaydir svg{min-width:640px}}
"""

JS = """
var a='sayma',d=document.getElementById('durum'),b=document.getElementById('degis');
function yaz(){var s;try{s=localStorage.getItem(a)==='1'}catch(e){}d.textContent=s?'Bu cihazdan yaptığın ziyaretler sayılmıyor.':'Bu cihazdan yaptığın ziyaretler sayılıyor.';b.textContent=s?'Bu cihazı da say':'Bu cihazı sayma'}
try{if(localStorage.getItem(a)===null)localStorage.setItem(a,'1')}catch(e){}yaz();
b.onclick=function(){try{localStorage.setItem(a,localStorage.getItem(a)==='1'?'0':'1')}catch(e){}yaz()};
var y0=document.querySelector('.kaydir');y0.scrollLeft=y0.scrollWidth;
var k=document.querySelector('.kutu'),i=document.getElementById('ipucu');
k.addEventListener('pointermove',goster);k.addEventListener('pointerdown',goster);k.addEventListener('pointerleave',function(){i.hidden=true});
function goster(e){var t=e.target.getAttribute&&e.target.getAttribute('data-b');if(!t){i.hidden=true;return}i.textContent=t;i.hidden=false;
var r=e.target.getBoundingClientRect(),K=k.getBoundingClientRect(),y=i.offsetWidth/2;i.style.left=Math.max(y,Math.min(K.width-y,r.left+r.width/2-K.left))+'px'}
"""


def sayfa_yaz(veri, site, simdi):
    bugun = simdi.date()
    gun = lambda bas, son: [bugun - dt.timedelta(days=i) for i in range(son, bas - 1, -1)]
    hafta, onceki, ay = gun(0, 6), gun(7, 13), gun(0, 29)

    def kart(ad, alan):
        say = lambda g: topla(veri, g, alan) if alan == "ziyaret" else sum(topla(veri, g, alan).values())
        return f"<p>{ad}<b>{say(hafta)}</b>önceki 7 gün: {say(onceki)}</p>"

    svg, tablo = grafik(veri, ay)
    ekran = topla(veri, ay, "ekran")
    ekran = {{"t": "Telefon", "b": "Bilgisayar ve tablet"}[a]: n for a, n in ekran.items()}
    ad = lambda p: SAYFA.get(p, p)
    return f"""<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>Site rakamları</title><style>{CSS}</style></head><body><main>
<h1>Site rakamları</h1><p class="alt">{html.escape(site)}, son 7 gün. Güncelleme: {tarih(bugun)} {simdi:%H.%M}</p>
<div class="ozet">{kart("Ziyaret", "ziyaret")}{kart("WhatsApp", "wa")}{kart("E-posta", "mail")}</div>
<h2>Son 30 gün, günlük ziyaret</h2><div class="kaydir"><div class="kutu">{svg}<div id="ipucu" hidden></div></div></div>
<details><summary>Tablo olarak gör</summary><table><tr><th>Gün</th><th>Ziyaret</th><th>WhatsApp</th></tr>{tablo}</table></details>
<div class="ikili">{liste("Açılan sayfalar", topla(veri, ay, "sayfa"), "Henüz kayıt yok.", ad)}
{liste("Nereden geldiler", topla(veri, ay, "kaynak"), "Henüz kayıt yok.", lambda k: k or "Doğrudan ya da bilinmiyor")}
{liste("WhatsApp'a hangi sayfadan basıldı", topla(veri, ay, "wa"), "Henüz basan olmadı.", ad)}
{liste("Hangi cihazla", ekran, "Henüz kayıt yok.")}</div>
<div class="not"><p>Ziyaret, siteye dışarıdan bir geliştir. Aynı kişi iki kez gelirse iki sayılır, çünkü site kimseyi tanımaz. Alt listeler son 30 günü gösterir.</p>
<p id="durum"></p><button type="button" id="degis"></button></div></main><script>{JS}</script></body></html>
"""


def yaz(yol, metin):
    gecici = yol + ".yeni"
    with open(gecici, "w", encoding="utf-8") as f:
        f.write(metin)
    os.replace(gecici, yol)


def ana(kayit, veri_yolu, klasor, site):
    veri = {}
    if os.path.exists(veri_yolu):
        with open(veri_yolu, encoding="utf-8") as f:
            veri = json.load(f)  # bozuksa dur, üstüne yazma
    isle(kayit, veri)
    yaz(veri_yolu, json.dumps(veri, ensure_ascii=False))
    yaz(os.path.join(klasor, "index.html"), sayfa_yaz(veri, site, dt.datetime.now(TR)))


if __name__ == "__main__":
    ana(*sys.argv[1:5])
