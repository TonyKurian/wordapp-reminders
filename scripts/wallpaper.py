"""Renders today's WordAPP word as a full-screen iPhone lock screen wallpaper (today.png)."""
import json, sys, time, textwrap
from PIL import Image, ImageDraw, ImageFont
W, H = 1290, 2796
BG, FG, MUTED, GILT, LINE = "#14100C", "#F2E9DA", "#A6977F", "#D4A65A", "#3A3026"
def font(path, size, wght=None):
    f = ImageFont.truetype(path, size)
    if wght:
        try: f.set_variation_by_axes([wght] if "Cormorant" in path else [wght, min(max(size, 8), 60)])
        except Exception: pass
    return f
rows = json.load(open("words.json"))
EPOCH = 20786  # 29 Nov 2026
day = int((time.time() + 330 * 60) // 86400) if len(sys.argv) < 2 else int(sys.argv[1])
w, ipa, pos, d, ex, rep = rows[(day - EPOCH) % len(rows)][:6]
img = Image.new("RGB", (W, H), BG); g = ImageDraw.Draw(img)
X = 120; maxw = W - 2 * X
# soft gilt glow behind the word
glow = Image.new("L", (W, H), 0); gd = ImageDraw.Draw(glow)
for r in range(520, 0, -8): gd.ellipse([W//2 - r*1.4, 1500 - r, W//2 + r*1.4, 1500 + r], fill=int(22 * (1 - r/520)))
img.paste(Image.new("RGB", (W, H), GILT), (0, 0), glow); g = ImageDraw.Draw(img)
y = 1080  # below the lock screen clock
lab = font("fonts/SourceSerif4.ttf", 34, 700)
g.text((X, y), "W O R D   O F   T H E   D A Y", font=lab, fill=GILT); y += 90
old = font("fonts/SourceSerif4.ttf", 54, 400)
s = f"Instead of “{rep}”"; g.text((X, y), s, font=old, fill=MUTED)
tw = g.textlength("Instead of “", font=old); ew = g.textlength(f"Instead of “{rep}", font=old)
bb = g.textbbox((X, y), "x", font=old); mid = (bb[1] + bb[3]) // 2
g.line([(X + tw - 4, mid), (X + ew + 4, mid)], fill=GILT, width=4); y += 96
size = 230
while True:
    big = font("fonts/CormorantGaramond.ttf", size, 600)
    if g.textlength(w, font=big) <= maxw or size <= 120: break
    size -= 8
g.text((X - 6, y), w, font=big, fill=FG); y += int(size * 1.18)
meta = ImageFont.truetype("fonts/DejaVuSerif.ttf", 40)
g.text((X, y), f"/{ipa}/", font=meta, fill=MUTED)
g.text((X + g.textlength(f"/{ipa}/  ", font=meta), y + 2), pos.upper(), font=font("fonts/SourceSerif4.ttf", 36, 700), fill=GILT); y += 110
body = font("fonts/SourceSerif4.ttf", 60, 400)
for line in textwrap.wrap(d, 34)[:5]: g.text((X, y), line, font=body, fill=FG); y += 84
if ex and y < 2050:
    y += 30; g.line([(X, y), (W - X, y)], fill=LINE, width=3); y += 50
    it = font("fonts/SourceSerif4-Italic.ttf", 52, 400)
    for line in textwrap.wrap(f"“{ex}”", 38)[:3]: g.text((X, y), line, font=it, fill=MUTED); y += 74
img.save("today.png", optimize=True)
print("wallpaper:", w)
