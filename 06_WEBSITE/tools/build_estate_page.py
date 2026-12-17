#!/usr/bin/env python3
"""Build 06_WEBSITE/site/estate.html (/collection/estate) from 08_HANDOFF/estate/estate.html.

Run from project root:  python 06_WEBSITE/tools/build_estate_page.py
- derives optimized images (WebP + JPG, srcset) from 04_ASSETS/masters/estate/ (PNG master preferred, else JPG)
- rewrites prototype paths to production paths; text is not touched
Originals are never modified.
"""
import re, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
PROTO = ROOT / "08_HANDOFF" / "estate" / "estate.html"
MASTERS = ROOT / "04_ASSETS" / "masters" / "estate"
SITE = ROOT / "06_WEBSITE" / "site"
IMG = SITE / "assets" / "img" / "estate"
WIDTHS = [400, 800, 1200, 1600, 2400]

# name -> (alt, sizes). Empty alt = decorative.
SLOTS = {
    "est-01-hero":      ("", "100vw"),
    "est-02-rooms":     ("", "(min-width:1000px) 62vw, 100vw"),
    "est-02-views":     ("", "(min-width:1000px) 62vw, 100vw"),
    "est-02-amenities": ("", "(min-width:1000px) 62vw, 100vw"),
    "est-02-details":   ("", "(min-width:1000px) 62vw, 100vw"),
    "est-04-gia":       ("", "(min-width:1000px) 40vw, 90vw"),
}
THUMB_SIZES = "140px"


def master(name):
    for ext in ("png", "jpg", "jpeg", "webp"):
        p = MASTERS / f"{name}.{ext}"
        if p.exists():
            return p


def derive(name):
    im = Image.open(master(name)).convert("RGB")
    w0, h0 = im.size
    if w0 > 2400:
        im = im.resize((2400, round(h0 * 2400 / w0)), Image.LANCZOS); w0, h0 = im.size
    widths = sorted({w for w in WIDTHS if w < w0} | {w0})
    for w in widths:
        r = im if w == w0 else im.resize((w, round(h0 * w / w0)), Image.LANCZOS)
        r.save(IMG / f"{name}-{w}.webp", "WEBP", quality=80, method=6)
        r.save(IMG / f"{name}-{w}.jpg", "JPEG", quality=82, optimize=True, progressive=True)
    return widths, w0, h0


def picture(name, info, sizes, attrs):
    widths, w0, h0 = info
    base = f"assets/img/estate/{name}"
    ss = lambda ext: ", ".join(f"{base}-{w}.{ext} {w}w" for w in widths)
    return (f'<picture><source type="image/webp" srcset="{ss("webp")}" sizes="{sizes}">'
            f'<img src="{base}-{widths[-1]}.jpg" srcset="{ss("jpg")}" sizes="{sizes}" '
            f'width="{w0}" height="{h0}" alt="" {attrs} decoding="async"></picture>')


def main():
    IMG.mkdir(parents=True, exist_ok=True)
    for old in IMG.glob("est-*.jpg"):  # remove unoptimized copies without width suffix
        if not re.search(r"-\d+\.jpg$", old.name):
            old.unlink()
    infos = {n: derive(n) for n in SLOTS}

    h = PROTO.read_text(encoding="utf-8")
    h = h.replace("../_shared/css/site.css", "css/site.css").replace("../_shared/js/site.js", "js/site.js")
    h = h.replace("../_shared/assets/logo.png", "assets/logo.png").replace('href="home.html"', 'href="index.html"')
    lw = round(Image.open(SITE / "assets" / "logo.png").size[0] * 64 / Image.open(SITE / "assets" / "logo.png").size[1])
    lw2 = round(lw * 80 / 64)
    h = h.replace('alt="Glonari Privé" width="165" height="64"', f'alt="Glonari Privé" width="{lw}" height="64"')
    h = h.replace('alt="Glonari Privé" width="206" height="80"', f'alt="Glonari Privé" width="{lw2}" height="80"')

    # thumbs live inside <span class="evth">
    h = re.sub(r'(<span class="evth">)<img src="media/(est-[a-z0-9-]+)\.jpg"[^>]*>',
               lambda m: m.group(1) + picture(m.group(2), infos[m.group(2)], THUMB_SIZES, 'loading="lazy"'), h)
    h = re.sub(r'<img src="media/(est-[a-z0-9-]+)\.jpg"([^>]*)>',
               lambda m: picture(m.group(1), infos[m.group(1)], SLOTS[m.group(1)][1],
                                 'fetchpriority="high"' if "fetchpriority" in m.group(2) else 'loading="lazy"'), h)
    h = h.replace('<meta name="robots"', '<link rel="icon" href="data:,">\n<meta name="robots"', 1)
    assert "../" not in h and "media/" not in h
    (SITE / "estate.html").write_text(h, encoding="utf-8")
    print({n: i[0] for n, i in infos.items()})


if __name__ == "__main__":
    sys.exit(main())
