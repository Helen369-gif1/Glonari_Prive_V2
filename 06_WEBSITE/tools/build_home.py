#!/usr/bin/env python3
"""Build 06_WEBSITE/site (Home) from the approved prototype in 08_HANDOFF/.

Run from the project root:  python 06_WEBSITE/tools/build_home.py
- derives optimized images (WebP + JPG, srcset) from 04_ASSETS/masters/home/
- crops the transparent logo to its visible content
- rewrites the prototype HTML to production paths (text is not touched)
Originals are never modified.
"""
import re, shutil, subprocess, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
PROTO = ROOT / "08_HANDOFF" / "home" / "home.html"
SHARED = ROOT / "08_HANDOFF" / "_shared"
MASTERS = ROOT / "04_ASSETS" / "masters" / "home"
LOGO_SRC = ROOT / "04_ASSETS" / "logos" / "glonari-prive-logo.png"
SITE = ROOT / "06_WEBSITE" / "site"
IMG = SITE / "assets" / "img" / "home"
VID = SITE / "assets" / "video" / "home"
WIDTHS = [800, 1200, 1600, 2400]

# slot -> (alt, sizes). Empty alt = decorative.
SLOTS = {
    "home-02-owner":     ("Entrance and facade of a private limestone residence, with an olive-lined drive.", "(min-width:1024px) 58vw, 50vw"),
    "home-02-member":    ("Bright living room opening through glass to a terrace and the sea.", "(min-width:1024px) 58vw, 50vw"),
    "home-04-property":  ("Terrace of a whitewashed seaside villa with a pool and a view of the sea.", "(min-width:900px) 50vw, 100vw"),
    "home-05-lifestyle": ("Breakfast table on a seaside terrace.", "(min-width:1024px) 45vw, 100vw"),
    "home-08-band":      ("Calm study with a wide window view of the sea.", "(min-width:1240px) 1240px, 90vw"),
    "home-09-gia-scene": ("Gia in a bright residence interior.", "100vw"),
    "home-10-coastal":   ("Coastal residence of stone and glass above the sea at sunset, with an infinity pool.", "(min-width:768px) 600px, 80vw"),
    "home-10-urban":     ("City residence with arched glass doors on a tree-lined street.", "(min-width:768px) 400px, 80vw"),
    "home-10-waterfront": ("Waterfront estate with a private dock.", "(min-width:768px) 360px, 80vw"),
    "home-10-retreat":   ("Mountain retreat of stone and timber with a heated pool among snowy pines.", "(min-width:768px) 640px, 80vw"),
    "home-12-closing":   ("", "100vw"),
}


def find_master(name):
    for ext in ("jpg", "jpeg", "png", "webp"):
        p = MASTERS / f"{name}.{ext}"
        if p.exists():
            return p
    return None


def make_responsive(name):
    src = find_master(name)
    if not src:
        return None
    im = Image.open(src).convert("RGB")
    w0, h0 = im.size
    widths = sorted({w for w in WIDTHS if w < w0} | {w0})
    for w in widths:
        h = round(h0 * w / w0)
        r = im if w == w0 else im.resize((w, h), Image.LANCZOS)
        r.save(IMG / f"{name}-{w}.webp", "WEBP", quality=82, method=6)
        r.save(IMG / f"{name}-{w}.jpg", "JPEG", quality=85, optimize=True, progressive=True)
    return widths, w0, h0


def picture(name, info, alt, sizes, lazy=True):
    widths, w0, h0 = info
    ss = lambda ext: ", ".join(f"assets/img/home/{name}-{w}.{ext} {w}w" for w in widths)
    return (f'<picture><source type="image/webp" srcset="{ss("webp")}" sizes="{sizes}">'
            f'<img src="assets/img/home/{name}-{widths[-1]}.jpg" srcset="{ss("jpg")}" sizes="{sizes}" '
            f'width="{w0}" height="{h0}" alt="{alt}"{" loading=\"lazy\" decoding=\"async\"" if lazy else ""}></picture>')


def build_logo():
    im = Image.open(LOGO_SRC).convert("RGBA")
    box = im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
    l, t, r, b = box
    pad = 8
    im = im.crop((max(0, l - pad), max(0, t - pad), min(im.width, r + pad), min(im.height, b + pad)))
    # derivative sized for 64/80px display at up to ~4x density; no recolouring
    h = 320
    im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
    im.save(SITE / "assets" / "logo.png", optimize=True)
    return im.size


def main():
    for d in (IMG, VID, SITE / "css", SITE / "js"):
        d.mkdir(parents=True, exist_ok=True)
    report = {"found": [], "missing": []}

    infos = {}
    for name in SLOTS:
        info = make_responsive(name)
        infos[name] = info
        (report["found"] if info else report["missing"]).append(name)

    # video + poster
    mp4 = MASTERS / "home-01-hero-loop.mp4"
    poster_src = MASTERS / "home-01-hero-poster.jpg"
    if mp4.exists():
        shutil.copy2(mp4, VID / "home-01-hero-loop.mp4")
        report["found"].append("home-01-hero-loop")
    else:
        report["missing"].append("home-01-hero-loop")
    if poster_src.exists():
        Image.open(poster_src).convert("RGB").save(IMG / "home-01-hero-poster.jpg", quality=85, optimize=True, progressive=True)
        report["found"].append("home-01-hero-poster")
    elif mp4.exists():  # derived from the first frame of the supplied video
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(mp4), "-frames:v", "1", "-q:v", "3",
                        str(IMG / "home-01-hero-poster.jpg")], check=True)
        report["missing"].append("home-01-hero-poster (создан из 1-го кадра видео)")
    else:
        report["missing"].append("home-01-hero-poster")

    mob = MASTERS / "home-01-hero-mobile.jpg"
    if mob.exists():
        shutil.copy2(mob, IMG / "home-01-hero-mobile.jpg")
        report["found"].append("home-01-hero-mobile")

    logo_size = build_logo()

    # css / js: shared files, unchanged
    shutil.copy2(SHARED / "css" / "site.css", SITE / "css" / "site.css")
    js = (SHARED / "js" / "site.js").read_text(encoding="utf-8")
    js += """
/* Hero video: with prefers-reduced-motion show the poster only */
(function () {
  var v = document.querySelector('.hero-media video');
  if (v && window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) {
    v.removeAttribute('autoplay'); v.pause(); v.preload = 'none';
  }
  /* Mobile poster (max-width 767px): the video itself is unchanged */
  if (v && v.dataset.posterMobile && window.matchMedia && matchMedia('(max-width: 767px)').matches) {
    v.poster = v.dataset.posterMobile;
  }
})();
"""
    (SITE / "js" / "site.js").write_text(js, encoding="utf-8")

    # html
    html = PROTO.read_text(encoding="utf-8")
    html = html.replace("../_shared/css/site.css", "css/site.css").replace("../_shared/js/site.js", "js/site.js")
    lw = round(logo_size[0] * 64 / logo_size[1]); lw2 = round(logo_size[0] * 80 / logo_size[1])
    html = html.replace('<img src="../_shared/assets/logo.png" alt="Glonari Privé" width="165" height="64">',
                        f'<img src="assets/logo.png" alt="Glonari Privé" width="{lw}" height="64">')
    html = html.replace('<img src="../_shared/assets/logo.png" alt="Glonari Privé" width="206" height="80">',
                        f'<img src="assets/logo.png" alt="Glonari Privé" width="{lw2}" height="80">')
    html = html.replace('href="home.html"', 'href="index.html"')

    # hero video
    html = re.sub(r'<video [^>]*>.*?</video>',
                  '<video autoplay muted loop playsinline preload="metadata" poster="assets/img/home/home-01-hero-poster.jpg" data-poster-mobile="assets/img/home/home-01-hero-mobile.jpg" '
                  'onerror="this.remove()"><source src="assets/video/home/home-01-hero-loop.mp4" type="video/mp4"></video>',
                  html, count=1, flags=re.S)

    # photos
    def repl(m):
        name = m.group(1)
        info = infos.get(name)
        if not info:
            return ""  # keep empty placeholder block
        alt, sizes = SLOTS[name]
        return picture(name, info, alt, sizes)
    html = re.sub(r'<img src="\.\./\.\./04_ASSETS/masters/home/([a-z0-9-]+)\.(?:jpg|jpeg|png)" alt="" loading="lazy" onerror="this\.remove\(\)">',
                  repl, html)
    # photos with a real alt are content: drop aria-hidden on their wrappers
    for name, (alt, _) in SLOTS.items():
        if alt and infos.get(name):
            html = html.replace(f'data-media="{name}" aria-hidden="true"', f'data-media="{name}"')

    html = html.replace('<meta name="robots"', '<link rel="icon" href="data:,">\n<meta name="robots"', 1)
    assert "../" not in html, "unresolved prototype paths remain"
    (SITE / "index.html").write_text(html, encoding="utf-8")
    print("found:", report["found"])
    print("missing:", report["missing"])


if __name__ == "__main__":
    sys.exit(main())

