#!/usr/bin/env python3
"""Build 06_WEBSITE/site/estate-management.html from the approved prototype in 08_HANDOFF/estate-management/.

Run from the project root:  python 06_WEBSITE/tools/build_estate.py
- appends ONLY the "Estate Management" CSS block and the "Film sections" JS block to the shared site files (once; idempotent)
- derives optimized images (WebP + JPG, srcset) from 04_ASSETS/masters/estate-management/ when the files exist
- rewrites the prototype HTML to production paths (text is not touched)
- a slot without a master file stays a neutral empty block (no <img>, no <video>, so no 404s)
Originals are never modified. Re-run after the photos/video are added.
"""
import re, shutil, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
PROTO = ROOT / "08_HANDOFF" / "estate-management" / "estate-management.html"
SHARED = ROOT / "08_HANDOFF" / "_shared"
MASTERS = ROOT / "04_ASSETS" / "masters" / "estate-management"
SITE = ROOT / "06_WEBSITE" / "site"
IMG = SITE / "assets" / "img" / "estate-management"
VID = SITE / "assets" / "video" / "estate-management"
WIDTHS = [800, 1200, 1600, 2400]

# slot -> (alt, sizes). Empty alt = decorative (wrapper keeps aria-hidden).
SLOTS = {
    "em-02-gia":   ("Gia, the Glonari Intelligent Agent.", "(min-width:900px) 26vw, 62vw"),
    "em-03-photo": ("Private estate office with a desk, a tablet and organized folders.", "(min-width:1024px) 34vw, 90vw"),
    "em-04-scene": ("", "100vw"),
    "em-05-team":  ("", "100vw"),
    "em-07-band":  ("Wide view of a coastal residence at sunset.", "100vw"),
}

MARK_CSS = "/* ===== Estate Management"
MARK_JS = "/* Film sections"


def append_shared():
    css_p, js_p = SITE / "css" / "site.css", SITE / "js" / "site.js"
    css = css_p.read_bytes().decode("utf-8")
    if MARK_CSS not in css:
        src = (SHARED / "css" / "site.css").read_text(encoding="utf-8")
        block = src[src.index(MARK_CSS):].rstrip() + "\n"
        # noise texture only on empty placeholders; real photographs (and all Home photos) stay untouched
        block = block.replace(".ph::after {", ".ph:not(:has(img))::after {", 1)
        css = css.rstrip() + "\r\n\r\n" + block.replace("\r\n", "\n").replace("\n", "\r\n")
        css_p.write_bytes(css.encode("utf-8"))
    js = js_p.read_bytes().decode("utf-8")
    if MARK_JS not in js:
        src = (SHARED / "js" / "site.js").read_text(encoding="utf-8")
        block = src[src.index(MARK_JS):].rstrip() + "\n"
        js = js.rstrip() + "\r\n\r\n" + block.replace("\r\n", "\n").replace("\n", "\r\n")
        js_p.write_bytes(js.encode("utf-8"))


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


def picture(name, info, alt, sizes):
    widths, w0, h0 = info
    ss = lambda ext: ", ".join(f"assets/img/estate-management/{name}-{w}.{ext} {w}w" for w in widths)
    return (f'<picture><source type="image/webp" srcset="{ss("webp")}" sizes="{sizes}">'
            f'<img src="assets/img/estate-management/{name}-{widths[-1]}.jpg" srcset="{ss("jpg")}" sizes="{sizes}" '
            f'width="{w0}" height="{h0}" alt="{alt}" loading="lazy" decoding="async"></picture>')


def restructure_em02(html):
    """EM-02 editorial layout (user template, 16.12.2026): tall photo left, heading right, paragraph further right/lower.
    Headline and body markup are taken verbatim from the prototype; the blurred background and window chrome are dropped."""
    m = re.search(r'<section id="em-02".*?</section>', html, re.S)
    sec = m.group(0)
    h2 = re.search(r'<h2 data-src="headline">.*?</h2>', sec, re.S).group(0)
    p = re.search(r'<p data-src="body">.*?</p>', sec, re.S).group(0)
    img = '<img src="../../04_ASSETS/masters/estate-management/em-02-gia.jpg" alt="" loading="lazy" onerror="this.remove()">'
    new = ('<section id="em-02" data-section-id="ESTATE-MANAGEMENT-02" class="chapter gia-win">\n'
           '<div class="container gia-edit">\n'
           f'<div class="gia-photo"><div class="ph r35" data-media="em-02-gia" aria-hidden="true">{img}</div></div>\n'
           f'{h2}\n{p}\n</div>\n</section>')
    return html.replace(sec, new)


def main():
    for d in (IMG, VID):
        d.mkdir(parents=True, exist_ok=True)
    append_shared()
    found, missing = [], []

    infos = {n: make_responsive(n) for n in SLOTS}
    for n, i in infos.items():
        (found if i else missing).append(n)

    mp4, poster_src = MASTERS / "em-01-hero-loop.mp4", MASTERS / "em-01-hero-poster.jpg"
    has_video = mp4.exists()
    if has_video:
        shutil.copy2(mp4, VID / "em-01-hero-loop.mp4"); found.append("em-01-hero-loop")
    else:
        missing.append("em-01-hero-loop")
    has_poster = poster_src.exists()
    if has_poster:
        Image.open(poster_src).convert("RGB").save(IMG / "em-01-hero-poster.jpg", quality=85, optimize=True, progressive=True)
        found.append("em-01-hero-poster")
    else:
        missing.append("em-01-hero-poster")

    html = PROTO.read_text(encoding="utf-8")
    html = restructure_em02(html)
    html = html.replace("../_shared/css/site.css", "css/site.css").replace("../_shared/js/site.js", "js/site.js")
    lw0 = Image.open(SITE / "assets" / "logo.png").size
    lw, lw2 = round(lw0[0] * 64 / lw0[1]), round(lw0[0] * 80 / lw0[1])
    html = html.replace('<img src="../_shared/assets/logo.png" alt="Glonari Privé" width="165" height="64">',
                        f'<img src="assets/logo.png" alt="Glonari Privé" width="{lw}" height="64">')
    html = html.replace('<img src="../_shared/assets/logo.png" alt="Glonari Privé" width="206" height="80">',
                        f'<img src="assets/logo.png" alt="Glonari Privé" width="{lw2}" height="80">')
    html = html.replace('href="home.html"', 'href="index.html"')

    poster = ' poster="assets/img/estate-management/em-01-hero-poster.jpg"' if has_poster else ""
    vid = (f'<video autoplay muted loop playsinline preload="metadata"{poster}>'
           '<source src="assets/video/estate-management/em-01-hero-loop.mp4" type="video/mp4"></video>') if has_video else ""
    html = re.sub(r'<video [^>]*>.*?</video>', vid, html, count=1, flags=re.S)

    def repl(m):
        name = m.group(1)
        info = infos.get(name)
        if not info:
            return ""
        alt, sizes = SLOTS[name]
        return picture(name, info, alt, sizes)
    html = re.sub(r'<img src="\.\./\.\./04_ASSETS/masters/estate-management/([a-z0-9-]+)\.(?:jpg|jpeg|png)" alt="" loading="lazy" onerror="this\.remove\(\)">', repl, html)
    for name, (alt, _) in SLOTS.items():
        if alt and infos.get(name):
            html = html.replace(f'data-media="{name}" aria-hidden="true"', f'data-media="{name}"')

    html = html.replace('<meta name="robots"', '<link rel="icon" href="data:,">\n<meta name="robots"', 1)
    assert "../" not in html, "unresolved prototype paths remain"
    (SITE / "estate-management.html").write_text(html, encoding="utf-8")
    print("found:", found)
    print("missing:", missing)


if __name__ == "__main__":
    sys.exit(main())
