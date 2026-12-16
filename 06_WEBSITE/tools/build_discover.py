#!/usr/bin/env python3
"""Build 06_WEBSITE/site/discover.html from the approved prototype in 08_HANDOFF/discover/.

Run from the project root:  python 06_WEBSITE/tools/build_discover.py
- appends ONLY the "Discover Privé" CSS block and the "Discover Privé" JS module to the shared site files
  (idempotent: an existing Discover block is replaced; Home, Estate Management and Financial Experience rules are not touched).
  NOTE: build_finance.py replaces everything from its marker to EOF, so run this script AFTER build_finance.py.
- derives optimized images (WebP + JPG, srcset). A real master in 04_ASSETS/masters/discover/ always wins; otherwise the
  temporary file from 08_HANDOFF/discover/media/ is used (derivatives in assets/img/placeholders/)
- rewrites the prototype HTML to production paths (text is not touched)
Originals are never modified. Re-run after real photos appear in 04_ASSETS/masters/discover/.
"""
import re, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
PROTO = ROOT / "08_HANDOFF" / "discover" / "discover.html"
TEMP_MEDIA = ROOT / "08_HANDOFF" / "discover" / "media"
SHARED = ROOT / "08_HANDOFF" / "_shared"
MASTERS = ROOT / "04_ASSETS" / "masters" / "discover"
SITE = ROOT / "06_WEBSITE" / "site"
IMG = SITE / "assets" / "img" / "discover"
PH_IMG = SITE / "assets" / "img" / "placeholders"
WIDTHS = [800, 1200, 1600, 2400]

# slot -> (sizes, eager). All photos are decorative (wrapper aria-hidden, alt empty).
SLOTS = {
    "disc-01-hero": ("100vw", True),
    "disc-02-owner": ("(min-width:900px) 44vw, 100vw", False),
    "disc-02-member": ("(min-width:900px) 44vw, 100vw", False),
    "disc-03-band": ("100vw", False),
    "disc-04-photo": ("(min-width:1024px) 40vw, 100vw", False),
}

CSS_TAG = "/* ===== Discover Privé"
JS_TAG = "/* Discover Privé"


def sync_block(path, src_path, tag):
    cur = path.read_bytes().decode("utf-8")
    src = src_path.read_text(encoding="utf-8")
    block = src[src.index(tag):].rstrip().replace("\r\n", "\n")
    head = cur[:cur.index(tag)].rstrip() if tag in cur else cur.rstrip()
    path.write_bytes((head + "\r\n\r\n" + block.replace("\n", "\r\n") + "\r\n").encode("utf-8"))


FIX_CSS = """
/* Discover production fix (QA 16.12.2026): on phones the photograph sits below the copy instead of behind it, so light text never lies on the bright building (contrast at 320px was 1.99:1 in the prototype layout). Desktop and tablet unchanged. */
@media (max-width: 767px) {
  .dis-hero { flex-direction: column; align-items: stretch; min-height: 0; }
  .dis-hero-in { padding-bottom: 8px; }
  .dis-photo { order: 2; position: relative; left: auto; right: auto; bottom: auto; top: auto; height: clamp(220px, 62vw, 380px); margin-top: 28px; }
  .dis-hero::after { background: none; }
}
"""


def append_fix(path):
    cur = path.read_bytes().decode("utf-8").rstrip()
    path.write_bytes((cur + "\r\n" + FIX_CSS.strip("\n").replace("\n", "\r\n") + "\r\n").encode("utf-8"))


def find_master(name):
    for ext in ("jpg", "jpeg", "png", "webp"):
        p = MASTERS / f"{name}.{ext}"
        if p.exists():
            return p
    return None


def derive(src, outdir, stem):
    outdir.mkdir(parents=True, exist_ok=True)
    im = Image.open(src).convert("RGB")
    if im.width > 2400:
        im = im.resize((2400, round(im.height * 2400 / im.width)), Image.LANCZOS)
    w0, h0 = im.size
    widths = sorted({w for w in WIDTHS if w < w0} | {w0})
    for w in widths:
        r = im if w == w0 else im.resize((w, round(h0 * w / w0)), Image.LANCZOS)
        r.save(outdir / f"{stem}-{w}.webp", "WEBP", quality=82, method=6)
        r.save(outdir / f"{stem}-{w}.jpg", "JPEG", quality=84, optimize=True, progressive=True)
    return widths, w0, h0


def picture(base, info, sizes, eager):
    widths, w0, h0 = info
    ss = lambda ext: ", ".join(f"{base}-{w}.{ext} {w}w" for w in widths)
    load = 'fetchpriority="high" decoding="async"' if eager else 'loading="lazy" decoding="async"'
    return (f'<picture><source type="image/webp" srcset="{ss("webp")}" sizes="{sizes}">'
            f'<img src="{base}-{widths[-1]}.jpg" srcset="{ss("jpg")}" sizes="{sizes}" '
            f'width="{w0}" height="{h0}" alt="" {load}></picture>')


def main():
    sync_block(SITE / "css" / "site.css", SHARED / "css" / "site.css", CSS_TAG)
    append_fix(SITE / "css" / "site.css")
    sync_block(SITE / "js" / "site.js", SHARED / "js" / "site.js", JS_TAG)

    found, temp, pics = [], {}, {}
    for name, (sizes, eager) in SLOTS.items():
        m = find_master(name)
        if m:
            pics[name] = picture(f"assets/img/discover/{name}", derive(m, IMG, name), sizes, eager)
            found.append(name)
        elif (TEMP_MEDIA / f"{name}.jpg").exists():
            pics[name] = picture(f"assets/img/placeholders/{name}", derive(TEMP_MEDIA / f"{name}.jpg", PH_IMG, name), sizes, eager)
            temp[name] = f"08_HANDOFF/discover/media/{name}.jpg"
        else:
            pics[name] = ""

    html = PROTO.read_text(encoding="utf-8")
    html = html.replace("../_shared/css/site.css", "css/site.css")
    html = html.replace('<script src="../_shared/js/calculator.js"></script>\n<script src="../_shared/js/site.js"></script>',
                        '<script src="js/site.js"></script>')
    lw0 = Image.open(SITE / "assets" / "logo.png").size
    lw, lw2 = round(lw0[0] * 64 / lw0[1]), round(lw0[0] * 80 / lw0[1])
    html = html.replace('<img src="../_shared/assets/logo.png" alt="Glonari Privé" width="165" height="64">',
                        f'<img src="assets/logo.png" alt="Glonari Privé" width="{lw}" height="64">')
    html = html.replace('<img src="../_shared/assets/logo.png" alt="Glonari Privé" width="206" height="80">',
                        f'<img src="assets/logo.png" alt="Glonari Privé" width="{lw2}" height="80">')
    html = html.replace('href="home.html"', 'href="index.html"')

    html, n = re.subn(r'<img src="media/([a-z0-9-]+)\.jpg" alt="" (?:loading="lazy" )?onerror="this\.remove\(\)">',
                      lambda m: pics.get(m.group(1), ""), html)
    assert n == len(SLOTS), f"expected {len(SLOTS)} photo slots, replaced {n}"
    html = html.replace('<meta name="robots"', '<link rel="icon" href="data:,">\n<meta name="robots"', 1)
    assert "../" not in html and "_shared" not in html, "unresolved prototype paths remain"
    (SITE / "discover.html").write_text(html, encoding="utf-8")
    print("masters found:", found)
    print("temporary placeholders:", temp)


if __name__ == "__main__":
    sys.exit(main())
