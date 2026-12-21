"""Arka plan sahnesinin kare dizilerini videodan çıkarır, beyaz zemini kaldırıp saydam yapar.

    kaynak/video/esp32.mp4    ->  assets/img/sahne/esp32-01..60.webp
    kaynak/video/arduino.mp4  ->  assets/img/sahne/arduino-01..60.webp

Kullanım (proje klasöründen):
    python scripts/sahne-kare-cikar.py
    python scripts/sahne-kare-cikar.py --onizleme onizleme.png     (siyah/beyaz zeminde kontrol levhası)
    python scripts/sahne-kare-cikar.py --esp kaynak/video/x.mp4 --ard kaynak/video/y.mp4

Gerekenler: ffmpeg, Python 3, numpy, Pillow  (pip install numpy pillow).

Ne yapar:
  1. Videoyu düşük çözünürlükte tarar: kartın kadrajdaki yerini bulur (tek sabit kare kırpma).
  2. Döngünün nerede kapandığını bulur (ilk kareye en çok benzeyen kare) ve 60 kareyi
     bu tek turun üzerine eşit aralıkla dağıtır. Böylece son kare -> ilk kare sıçramaz.
  3. Beyaz (veya düz renkli) zemini kaldırır: kenardan zemine bağlanan bölge saydam olur,
     kartın içindeki beyazımsı parçalar (gümüş USB, çip) korunur. Kenardaki beyaz halka
     renkten arındırılır, böylece hem açık hem koyu zeminde temiz görünür.
  4. 600x600 saydam webp yazar. İki dizi toplamı hedef: 1-2 MB.
Videonun zemini düz (kenarları tek renk) olmalı; kart kenara değmemeli.
"""
import argparse
import os
import subprocess
import sys

import numpy as np
from PIL import Image

OUT_SIZE = 600
WEBM_CRF = 38
N_FRAMES = 60
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def ffmpeg_raw(path, vf):
    p = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-i", path, "-vf", vf, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
        stdout=subprocess.PIPE,
    )
    return p


def read_frames(path, w, h, vf):
    p = ffmpeg_raw(path, vf)
    size = w * h * 3
    try:
        while True:
            buf = p.stdout.read(size)
            if len(buf) < size:
                break
            yield np.frombuffer(buf, np.uint8).reshape(h, w, 3)
    finally:
        p.kill()
        p.wait()


def probe_size(path):
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", path]
    ).decode().strip()
    w, h = out.split(",")
    return int(w), int(h)


def bg_color(f):
    f = f.astype(np.float32)
    border = np.concatenate([f[:6].reshape(-1, 3), f[-6:].reshape(-1, 3), f[:, :6].reshape(-1, 3), f[:, -6:].reshape(-1, 3)])
    return np.median(border, axis=0)


def distance(f, bg):
    return np.abs(f.astype(np.float32) - bg).max(axis=2)


def shift_or(m):
    """4 komşu yayılımı (numpy ile genişletme)."""
    o = m.copy()
    o[1:] |= m[:-1]
    o[:-1] |= m[1:]
    o[:, 1:] |= m[:, :-1]
    o[:, :-1] |= m[:, 1:]
    return o


def grow_from_border(allowed):
    """Kenardaki 'izinli' piksellerden başlayıp izinli bölgeye yayılan bağlı bölge."""
    reach = np.zeros_like(allowed)
    reach[0, :] = allowed[0, :]
    reach[-1, :] = allowed[-1, :]
    reach[:, 0] = allowed[:, 0]
    reach[:, -1] = allowed[:, -1]
    while True:
        nxt = shift_or(reach) & allowed
        if (nxt == reach).all():
            return reach
        reach = nxt


def erode(m, n):
    for _ in range(n):
        o = m.copy()
        o[1:] &= m[:-1]
        o[:-1] &= m[1:]
        o[:, 1:] &= m[:, :-1]
        o[:, :-1] &= m[:, 1:]
        o[0, :] = False
        o[-1, :] = False
        o[:, 0] = False
        o[:, -1] = False
        m = o
    return m


def key_frame(f, T_BG=46, T0=40, T1=100):
    """RGB kare -> RGBA (uint8). T_BG: zemin (ve hafif gölge) sayılan en büyük fark; T0..T1: kenar yumuşatma aralığı."""
    bg = bg_color(f)
    d = distance(f, bg)
    bgc = grow_from_border(d <= T_BG)  # kenardan zemine bağlı bölge
    obj = ~bgc  # kartın tamamı (içindeki beyazımsı parçalar dahil)
    interior = erode(obj, 3)
    soft = np.clip((d - T0) / (T1 - T0), 0, 1)
    alpha = np.where(interior, 1.0, np.where(obj, soft, 0.0)).astype(np.float32)
    alpha[alpha < 0.12] = 0  # silik kırıntılar hem görüntüyü kirletir hem dosyayı şişirir
    # kenar bandında zemin rengini çıkar (beyaz halka olmasın)
    a = np.maximum(alpha, 1e-3)[..., None]
    col = (f.astype(np.float32) - (1 - a) * bg) / a
    col = np.clip(col, 0, 255)
    col[~obj] = 0
    rgba = np.dstack([col, alpha * 255]).astype(np.uint8)
    return rgba


def analyse(path, seg=None):
    """Düşük çözünürlükte: kart sınırları + döngü uzunluğu. seg=(baş, son): yalnız bu kareler kullanılır."""
    w, h = probe_size(path)
    aw = 640
    ah = round(h * aw / w / 2) * 2
    frames = []
    xs0, xs1, ys0, ys1 = [], [], [], []
    for fi, f in enumerate(read_frames(path, aw, ah, f"scale={aw}:{ah}")):
        bg = bg_color(f)
        m = distance(f, bg) > 14
        if m.any() and (seg is None or seg[0] <= fi <= seg[1]):
            ys, xs = np.nonzero(m)
            xs0.append(xs.min()); xs1.append(xs.max()); ys0.append(ys.min()); ys1.append(ys.max())
        frames.append(f[::2, ::2].astype(np.float32))
    F = np.stack(frames)
    n = len(F)
    diff = np.abs(F - F[0]).mean(axis=(1, 2, 3))
    second = np.arange(n // 2, n)
    loop_end = int(second[np.argmin(diff[second])])  # ilk kareye en çok benzeyen kare = turun bittiği yer
    cx = (min(xs0) + max(xs1)) / 2 / aw * w
    cy = (min(ys0) + max(ys1)) / 2 / ah * h
    bw = (max(xs1) - min(xs0)) / aw * w
    bh = (max(ys1) - min(ys0)) / ah * h
    side = int(max(bw, bh) * 1.12)
    side = min(side, h, w) // 2 * 2
    x = int(min(max(cx - side / 2, 0), w - side))
    y = int(min(max(cy - side / 2, 0), h - side))
    return dict(w=w, h=h, n=n, loop_end=loop_end, loop_diff=float(diff[loop_end]), neighbour=float(diff[1]), crop=(side, x, y))


def process(path, name, outdir, preview_rows, seg=None, webm=False):
    print(f"[{name}] {path}")
    info = analyse(path, seg)
    side, x, y = info["crop"]
    if seg:
        a, b = seg
        L = b
        want = {}
        for k in range(N_FRAMES):
            want.setdefault(a + round(k * (b - a) / (N_FRAMES - 1)), []).append(k)
        print(f"  {info['n']} kare; yalnız {a}-{b} aralığı kullanılıyor (tam tur değil, kaydırma ile ileri-geri sarılır)")
    else:
        L = info["loop_end"]
        want = {}
        for k in range(N_FRAMES):
            want.setdefault(int(k * L / N_FRAMES), []).append(k)
        print(f"  {info['n']} kare, tek tur = ilk {L} kare, döngü farkı {info['loop_diff']:.1f} (komşu kare farkı {info['neighbour']:.1f})")
        if info["loop_diff"] > 6:
            print("  UYARI: video tam döngü değil, son kare ilk kareye benzemiyor; dönüş bir yerde sıçrayabilir.")
    print(f"  kırpma: {side}x{side} @ ({x},{y})")
    os.makedirs(outdir, exist_ok=True)
    for old in os.listdir(outdir):
        if old.startswith(name + "-") and old.endswith(".webp"):
            os.remove(os.path.join(outdir, old))
    vf = f"crop={side}:{side}:{x}:{y},scale={OUT_SIZE}:{OUT_SIZE}:flags=lanczos"
    done = {}
    for i, f in enumerate(read_frames(path, OUT_SIZE, OUT_SIZE, vf)):
        if i in want:
            rgba = key_frame(f)
            for k in want[i]:  # aralık kısaysa aynı kare birden çok sıraya yazılabilir
                Image.fromarray(rgba, "RGBA").save(
                    os.path.join(outdir, f"{name}-{k + 1:02d}.webp"), quality=66, alpha_quality=75, method=5
                )
                done[k] = rgba
        if i > L:
            break
    total = sum(os.path.getsize(os.path.join(outdir, f)) for f in os.listdir(outdir) if f.startswith(name + "-") and f.endswith(".webp"))
    print(f"  {len(done)} kare yazıldı, {total / 1024:.0f} KB")
    preview_rows.append([done[k] for k in range(0, N_FRAMES, 6)])
    if webm and not seg:
        make_webm(path, info, os.path.join(outdir, f"{name}-hero.webm"))


def make_webm(path, info, outfile):
    """Girişte oynayan akıcı döngü: tüm kareleri anahtarlayıp saydam VP9 WebM yazar (kareler 24 fps)."""
    side, x, y = info["crop"]
    L = info["loop_end"]
    vf = f"crop={side}:{side}:{x}:{y},scale={OUT_SIZE}:{OUT_SIZE}:flags=lanczos"
    enc = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{OUT_SIZE}x{OUT_SIZE}", "-r", "24", "-i", "-",
         "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0", "-crf", str(WEBM_CRF), "-deadline", "good", "-cpu-used", "2",
         "-auto-alt-ref", "0", "-an", outfile],
        stdin=subprocess.PIPE,
    )
    n = 0
    for i, f in enumerate(read_frames(path, OUT_SIZE, OUT_SIZE, vf)):
        if i >= L:
            break
        enc.stdin.write(key_frame(f).tobytes())
        n += 1
    enc.stdin.close()
    enc.wait()
    print(f"  {os.path.basename(outfile)}: {n} kare, {os.path.getsize(outfile) / 1024:.0f} KB")


def contact_sheet(rows, path):
    th = 200
    sheet = Image.new("RGB", (th * 10, th * len(rows) * 2), (0, 0, 0))
    for r, frames in enumerate(rows):
        for c, rgba in enumerate(frames):
            im = Image.fromarray(rgba, "RGBA").resize((th, th), Image.LANCZOS)
            for b, bgc in enumerate([(245, 242, 237), (21, 18, 15)]):
                tile = Image.new("RGB", (th, th), bgc)
                tile.paste(im, (0, 0), im)
                sheet.paste(tile, (c * th, (r * 2 + b) * th))
    sheet.save(path)
    print("önizleme:", path)


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("--esp", default=os.path.join(ROOT, "kaynak", "video", "esp32.mp4"))
    ap.add_argument("--ard", default=os.path.join(ROOT, "kaynak", "video", "arduino.mp4"))
    ap.add_argument("--esp-aralik", nargs=2, type=int, metavar=("BAS", "SON"), default=None,
                    help="videonun yalnız bu kare aralığını kullan (kesme/hayalet olan videolar için)")
    ap.add_argument("--ard-aralik", nargs=2, type=int, metavar=("BAS", "SON"), default=None)
    ap.add_argument("--webm-yok", action="store_true", help="girişteki akıcı WebM döngüsünü üretme")
    ap.add_argument("--onizleme", default=None, help="kontrol levhası yolu (png)")
    a = ap.parse_args()
    out = os.path.join(ROOT, "assets", "img", "sahne")
    rows = []
    for name, p, seg in (("esp32", a.esp, a.esp_aralik), ("arduino", a.ard, a.ard_aralik)):
        seg = tuple(seg) if seg else None
        if not os.path.exists(p):
            print(f"{p} yok, atlandı")
            continue
        process(p, name, out, rows, seg, webm=(name == "esp32" and not a.webm_yok))
    if a.onizleme and rows:
        contact_sheet(rows, a.onizleme)


if __name__ == "__main__":
    sys.exit(main())
