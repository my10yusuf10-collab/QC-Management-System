# Membuat ikon aplikasi MAMAH (huruf M bermotif sasirangan) untuk Android.
# Dipanggil otomatis oleh GitHub Actions setelah "npx cap add android".
import os, sys, glob
from PIL import Image, ImageDraw
RES = sys.argv[1] if len(sys.argv) > 1 else 'android/app/src/main/res'
GOLD = (212, 178, 76, 255); CREAM = (232, 226, 200, 255)
S = 3; N = 1024 * S

def mark():
    im = Image.new('RGBA', (N, N), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    def line(pts, w, col):
        pts = [(x * S, y * S) for x, y in pts]
        d.line(pts, fill=col, width=w * S, joint='curve')
        r = w * S / 2
        for x, y in (pts[0], pts[-1]):
            d.ellipse([x - r, y - r, x + r, y + r], fill=col)
    line([(260, 640), (260, 300), (512, 540), (764, 300), (764, 640)], 96, GOLD)
    line([(230 + i * 64, 764 if i % 2 == 0 else 720) for i in range(10)], 24, CREAM)
    cx, cy, k = 512 * S, 410 * S, 44 * S
    d.polygon([(cx, cy - k), (cx + k, cy), (cx, cy + k), (cx - k, cy)], fill=CREAM)
    return im.resize((1024, 1024), Image.LANCZOS)

def background():
    bg = Image.new('RGBA', (1024, 1024)); d = ImageDraw.Draw(bg)
    top, bot = (16, 92, 54), (3, 10, 6)
    for y in range(1024):
        t = y / 1023
        d.line([(0, y), (1024, y)], fill=tuple(int(top[i] + (bot[i] - top[i]) * t) for i in range(3)) + (255,))
    return bg

def legacy(m, size, circle):
    im = background(); im.alpha_composite(m)
    mask = Image.new('L', (1024 * 2, 1024 * 2), 0); md = ImageDraw.Draw(mask)
    if circle: md.ellipse([0, 0, 2047, 2047], fill=255)
    else: md.rounded_rectangle([0, 0, 2047, 2047], radius=460, fill=255)
    mask = mask.resize((1024, 1024), Image.LANCZOS)
    out = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0)); out.paste(im, (0, 0), mask)
    return out.resize((size, size), Image.LANCZOS)

m = mark()
dens = {'mdpi': (48, 108), 'hdpi': (72, 162), 'xhdpi': (96, 216), 'xxhdpi': (144, 324), 'xxxhdpi': (192, 432)}
for n, (lg, fg) in dens.items():
    d = os.path.join(RES, 'mipmap-' + n); os.makedirs(d, exist_ok=True)
    for f in glob.glob(os.path.join(d, 'ic_launcher*')): os.remove(f)
    legacy(m, lg, False).save(os.path.join(d, 'ic_launcher.png'))
    legacy(m, lg, True).save(os.path.join(d, 'ic_launcher_round.png'))
    m.resize((fg, fg), Image.LANCZOS).save(os.path.join(d, 'ic_launcher_foreground.png'))
v = os.path.join(RES, 'mipmap-anydpi-v26'); os.makedirs(v, exist_ok=True)
xml = '<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@color/ic_launcher_background"/><foreground android:drawable="@mipmap/ic_launcher_foreground"/></adaptive-icon>\n'
for f in ('ic_launcher.xml', 'ic_launcher_round.xml'): open(os.path.join(v, f), 'w').write(xml)
vd = os.path.join(RES, 'values'); os.makedirs(vd, exist_ok=True)
open(os.path.join(vd, 'ic_launcher_background.xml'), 'w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources><color name="ic_launcher_background">#0A2E1B</color></resources>\n')
legacy(m, 512, False).save('/tmp/mamah-preview.png') if os.environ.get('PREVIEW') else None
print('Ikon MAMAH dibuat di', RES)
