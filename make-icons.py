# Membuat ikon aplikasi MAMAH (huruf M bermotif sasirangan) untuk Android.
# Dipanggil otomatis oleh GitHub Actions setelah "npx cap add android".
import os, sys, glob, re
from PIL import Image, ImageDraw
RES = sys.argv[1] if len(sys.argv) > 1 else 'android/app/src/main/res'
GOLD = (212, 178, 76, 255); CREAM = (232, 226, 200, 255)
LOGO = Image.open('src/logo.png').convert('RGBA')
def place(canvas, frac):
    sz = int(canvas.width * frac); lg = LOGO.resize((sz, sz), Image.LANCZOS)
    canvas.alpha_composite(lg, ((canvas.width - sz) // 2, (canvas.height - sz) // 2)); return canvas
def legacy(size, circle):
    big = Image.new('RGBA', (1024, 1024), (255, 255, 255, 255)); place(big, 0.80)
    mask = Image.new('L', (2048, 2048), 0); md = ImageDraw.Draw(mask)
    if circle: md.ellipse([0, 0, 2047, 2047], fill=255)
    else: md.rounded_rectangle([0, 0, 2047, 2047], radius=460, fill=255)
    out = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0)); out.paste(big, (0, 0), mask.resize((1024, 1024), Image.LANCZOS))
    return out.resize((size, size), Image.LANCZOS)
def fore(size):
    return place(Image.new('RGBA', (1024, 1024), (0, 0, 0, 0)), 0.60).resize((size, size), Image.LANCZOS)
dens = {'mdpi': (48, 108), 'hdpi': (72, 162), 'xhdpi': (96, 216), 'xxhdpi': (144, 324), 'xxxhdpi': (192, 432)}
for n, (lg, fg) in dens.items():
    d = os.path.join(RES, 'mipmap-' + n); os.makedirs(d, exist_ok=True)
    for f in glob.glob(os.path.join(d, 'ic_launcher*')): os.remove(f)
    legacy(lg, False).save(os.path.join(d, 'ic_launcher.png'))
    legacy(lg, True).save(os.path.join(d, 'ic_launcher_round.png'))
    fore(fg).save(os.path.join(d, 'ic_launcher_foreground.png'))
v = os.path.join(RES, 'mipmap-anydpi-v26'); os.makedirs(v, exist_ok=True)
xml = '<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@color/ic_launcher_background"/><foreground android:drawable="@mipmap/ic_launcher_foreground"/></adaptive-icon>\n'
for f in ('ic_launcher.xml', 'ic_launcher_round.xml'): open(os.path.join(v, f), 'w').write(xml)
vd = os.path.join(RES, 'values'); os.makedirs(vd, exist_ok=True)
open(os.path.join(vd, 'ic_launcher_background.xml'), 'w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources><color name="ic_launcher_background">#FFFFFF</color></resources>\n')
legacy(512, False).save('/tmp/mamah-preview.png') if os.environ.get('PREVIEW') else None
sx = os.path.join(RES, 'values', 'styles.xml')
if os.path.exists(sx):
    t = open(sx, encoding='utf-8').read()
    it = '<item name="android:statusBarColor">#0A2E1B</item><item name="android:navigationBarColor">#040B07</item><item name="android:windowLightStatusBar">false</item>'
    open(sx, 'w', encoding='utf-8').write(re.sub(r'(<style name="AppTheme(?:\.NoActionBar)?"[^>]*>)', lambda g: g.group(1) + it, t))
print('Ikon MAMAH dibuat di', RES)
