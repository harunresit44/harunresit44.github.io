"""Dönen nesne videosunu sahne için hazırlar (js/sahne.js).

    python scripts/sahne-video-hazirla.py kaynak/video/telefon.mp4 telefon --boy 0.9
        ->  assets/img/sahne/telefon.mp4 (ek yersiz döngü, 60 fps) + telefon.webp (ilk kare)

Gerekenler: ffmpeg, Python 3, numpy, Pillow.

Ne yapar:
  1. Turun kapandığı kareyi bulur, fazlasını atar.
  2. Zemini tam beyaza çeker (kesme yok; beyazı sitede "multiply" karışımı yok eder).
  3. Kareleri gerçek hareketlerine göre zamana dağıtır (üretilen videolarda atlayan ve tekrar eden
     kareler var, gözle titreme gibi görünür) ve araya kare üretir (minterpolate).
  4. Döngünün iki ucuna komşu turdan kare ekleyip öyle hesaplar, ek yeri de dolar.
  5. Nesneyi ortalar ve verilen boya getirir (--boy: karenin kaçta kaçı).
Videonun zemini düz beyaz olmalı, içinde kesme ya da geçiş olmamalı.
"""
import argparse
import os
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def probe(path):
    o = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                                 "stream=width,height,r_frame_rate", "-of", "csv=p=0", path]).decode().strip().split(",")
    a, b = o[2].split("/")
    return int(o[0]), int(o[1]), float(a) / float(b)


def load(path, w, h):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", path, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"])
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)


def whiten(f):
    e = np.concatenate([f[:8].reshape(-1, 3), f[:, :8].reshape(-1, 3), f[:, -8:].reshape(-1, 3)])
    bg = np.maximum(np.median(e, axis=0).astype(np.float32), 200)
    g = f.astype(np.float32) * (255.0 / bg)
    # 246 üstü yumuşakça beyaza oturur: sıkıştırma gürültüsü sayfada leke olmasın
    m = g.min(axis=2, keepdims=True)
    k = np.clip((m - 243) / 8, 0, 1)
    return np.clip(g * (1 - k) + 255 * k + 0.5, 0, 255).astype(np.uint8)


def small(F):
    return np.stack([np.asarray(Image.fromarray(f).convert("L").resize((192, 192), Image.BILINEAR), np.float32) for f in F])


def encode(frames, fps, out, size, crf, vf=None):
    h, w = frames[0].shape[:2]
    filt = (vf + "," if vf else "") + f"scale={size}:{size}:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-r", f"{fps}",
                          "-i", "-", "-vf", filt, "-c:v", "libx264", "-preset", "slow", "-crf", str(crf), "-g", "48",
                          "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                          "-movflags", "+faststart", "-an", out], stdin=subprocess.PIPE)
    for f in frames:
        p.stdin.write(f.tobytes())
    p.stdin.close()
    if p.wait():
        sys.exit("ffmpeg hata verdi")


def timing(step, gamma, pattern):
    """Her kare aralığının gerçek süresi. Üretilen videolarda kareler eşit aralıklı değildir:
    model bazı kareleri atlar (adım iki kat), bazılarını iki kez koyar (adım sıfır)."""
    n = len(step)
    base = np.empty(n)
    for i in range(n):
        near = step[np.arange(i - 6, i + 7) % n]
        near = near[near > 0.25 * np.median(near)]
        base[i] = np.percentile(near, 40)
    # Fark, yer değiştirmeyle doğrusal büyümez; 1.7 kuvveti çift adımı 2'ye getirir
    q = np.clip(np.round((step / base) ** 1.7), 0, 3)
    if pattern:
        # Her 4 aralıktan biri 2 sayılır. Sıra videonun ortasında kayabilir (ESP32'de 98. karede
        # kayıyor), bu yüzden her aralık için çevresindeki 17 aralığa bakılarak bulunur.
        r = step / base
        q = np.ones(n)
        for i in range(n):
            c = min(max(i, 8), n - 9)
            near = np.arange(c - 8, c + 9)
            big = max(range(4), key=lambda k: np.median(r[near[near % 4 == k]]))
            if i % 4 == big:
                q[i] = 2.0
        # Yavaş kalkış/duruş: nesne az döndüyse o aralık da kısa sürer, turun başında duraksama olmaz
        slow = r ** 1.7 < 0.6
        q[slow] = r[slow] ** 1.7
        q[step < 0.12 * np.median(step)] = 0  # sondaki donuk kareler
    ker = np.hanning(15); ker /= ker.sum()
    base = np.convolve(np.concatenate([base[-7:], base, base[:7]]), ker, "valid")
    base = np.maximum(base, 0.2 * np.median(base))
    return q * base ** gamma, q


def interpolate(frames, dt, fps, m):
    """Kareleri gerçek zamanlarına koyup saniyede eşit aralıklı ara kareler üretir.
    Başa ve sona komşu turdan parça eklenir: ek yeri de ara karelerle dolar."""
    h, w = frames[0].shape[:2]
    n = len(frames)
    t = np.concatenate([[0], np.cumsum(dt)]) * (m / fps / dt.sum())
    pad = 10
    ids = np.arange(-pad, n + pad)
    turn = m / fps
    times = np.array([t[i % n] + (i // n) * turn for i in ids])
    lead = int(np.ceil(-times[0] * fps)) + 1
    pts = np.round((times + lead / fps) * 90000).astype(int)
    pts = np.concatenate([[0], pts])  # 0 anında bir kare: çıktı kareleri tam 1/fps katlarına otursun
    ids = np.concatenate([[ids[0]], ids])
    with tempfile.TemporaryDirectory() as td:
        src, flt = os.path.join(td, "a.mkv"), os.path.join(td, "f.txt")
        p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-r", "24",
                              "-i", "-", "-c:v", "ffv1", "-pix_fmt", "bgr0", src], stdin=subprocess.PIPE)
        for i in ids:
            p.stdin.write(frames[i % n].tobytes())
        p.stdin.close()
        p.wait()
        # Uzun ifade tek parça ayrıştırılamıyor: 30'ar karelik zincir
        chain = ",".join("setpts='PTS+" + "+".join(f"eq(N,{k})*{pts[k]}" for k in range(c, min(c + 30, len(pts)))) + "'"
                         for c in range(0, len(pts), 30))
        with open(flt, "w") as f:
            f.write(f"settb=1/90000,setpts=0,{chain},format=yuv444p,"
                    f"minterpolate=fps={fps}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none")
        raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", src, "-/filter:v", flt, "-fps_mode", "passthrough",
                                       "-f", "rawvideo", "-pix_fmt", "rgb24", "-"])
    G = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)
    if len(G) < lead + m:
        sys.exit(f"beklenen {lead + m} kare, gelen {len(G)}")
    return G[lead:lead + m]


def steady(C):
    """Düz metal yüzeyler turda birkaç kez parlayıp söner, titreme gibi görünür. Her karenin orta
    parlaklığı komşularınınkine çekilir. Üs alma beyazı beyaz, siyahı siyah bırakır."""
    m = []
    for f in C:
        g = f[::3, ::3].mean(axis=2)
        m.append(np.median(g[g < 215]))
    m = np.clip(np.array(m), 8, 200)
    n = len(m)
    ker = np.exp(-0.5 * (np.arange(-36, 37) / 12.0) ** 2)
    ker /= ker.sum()
    goal = np.exp(np.convolve(np.log(np.tile(m, 3)), ker, "same"))[n:2 * n]
    p = np.clip(np.log(goal / 255) / np.log(m / 255), 0.5, 1.8)
    v = np.arange(256) / 255.0
    return [np.round(255 * v ** p[i]).astype(np.uint8)[f] for i, f in enumerate(C)]


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("ad", help="çıktı adı: esp32, laptop, telefon, arduino")
    ap.add_argument("--boy", type=float, default=0.86, help="nesnenin uzun kenarı / kare")
    ap.add_argument("--sure", type=float, default=0, help="bir turun süresi (sn); 0: videodaki kadar")
    ap.add_argument("--fps", type=int, default=60, help="ekranlar 60 Hz: başka değer takılma yapar")
    ap.add_argument("--boyut", type=int, default=720)
    ap.add_argument("--crf", type=int, default=25)
    ap.add_argument("--basla", type=float, default=0, help="döngü bu saniyeden başlasın (önce ön yüz görünsün diye)")
    ap.add_argument("--parlaklik", action="store_true", help="arka yüzdeki parlama sönmeleri yumuşat (telefon, laptop)")
    ap.add_argument("--duzensiz", action="store_true", help="tekrar/atlama her yerde aynı sırada değilse (arduino)")
    ap.add_argument("--hiz", type=float, default=1.0,
                    help="1: dönüş hızı her yerde eşit (kartlar). 0.5: ön yüz biraz daha uzun görünür (telefon, laptop)")
    ap.add_argument("--cikti", default=os.path.join(ROOT, "assets", "img", "sahne"))
    a = ap.parse_args()

    w, h, fps = probe(a.video)
    F = load(a.video, w, h)
    S = small(F)
    step = np.abs(np.diff(S, axis=0)).mean((1, 2))
    tail = np.arange(int(len(F) * 0.7), len(F))
    d0 = np.abs(S[tail] - S[0]).mean((1, 2))
    end = int(tail[np.argmin(d0)])
    print(f"{len(F)} kare, {fps:.0f} fps; tur {end}. karede kapanıyor (fark {d0.min():.2f}, komşu kare farkı ort. {step.mean():.2f})")
    med = np.median(step)
    odd = [i for i in range(len(step)) if step[i] > 2.5 * med]
    if odd:
        print("  UYARI: ani sıçrama olan kareler:", odd)

    W = [whiten(f) for f in F[:end]]
    # Kadraj: bütün turdaki sınırların birleşimi (gölge sayılmaz)
    x0 = y0 = 10**9
    x1 = y1 = 0
    for f in W[::3]:
        ys, xs = np.nonzero(f.min(axis=2) < 170)
        x0, x1, y0, y1 = min(x0, xs.min()), max(x1, xs.max()), min(y0, ys.min()), max(y1, ys.max())
    side = int(round(max(x1 - x0, y1 - y0) / a.boy)) // 2 * 2
    cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    X, Y = cx - side // 2, cy - side // 2
    print(f"  nesne {x1 - x0}x{y1 - y0}, kadraj {side} @ ({X},{Y})")
    C = []
    for f in W:
        c = np.full((side, side, 3), 255, np.uint8)
        sx0, sy0, sx1, sy1 = max(X, 0), max(Y, 0), min(X + side, w), min(Y + side, h)
        c[sy0 - Y:sy1 - Y, sx0 - X:sx1 - X] = f[sy0:sy1, sx0:sx1]
        C.append(c)

    if a.parlaklik:
        C = steady(C)
    n = len(C)
    dur = a.sure or n / fps
    m = int(round(dur * a.fps))
    s = np.abs(np.diff(np.concatenate([S[:end], S[:1]]), axis=0)).mean((1, 2))
    dt, q = timing(s, a.hiz, not a.duzensiz)
    print("  çift adımlar:", " ".join(str(i) for i in np.nonzero(q > 1)[0]))
    print(f"  adımlar: {int((q == 0).sum())} tekrar, {int(((q > 0) & (q <= 1)).sum())} normal, {int((q > 1).sum())} atlamalı")
    # Tekrar eden kareler atılır (süresi olmayan aralık)
    keep = [i for i in range(n) if q[i] > 0]
    out = interpolate([C[i] for i in keep], dt[keep], a.fps, m)
    out = np.roll(out, -int(round(a.basla * a.fps)), axis=0)
    os.makedirs(a.cikti, exist_ok=True)
    mp4 = os.path.join(a.cikti, a.ad + ".mp4")
    encode(out, a.fps, mp4, a.boyut, a.crf)
    # Görsel, videonun kendi ilk karesinden: aralarında fark görünmesin
    webp = os.path.join(a.cikti, a.ad + ".webp")
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", mp4, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"])
    Image.fromarray(np.frombuffer(raw, np.uint8).reshape(a.boyut, a.boyut, 3)).save(webp, quality=84, method=6)
    print(f"  {a.ad}.mp4: {m} kare, {a.fps} fps, {dur:.1f} sn, {os.path.getsize(mp4) / 1024:.0f} KB; {a.ad}.webp {os.path.getsize(webp) / 1024:.0f} KB")


if __name__ == "__main__":
    main()
