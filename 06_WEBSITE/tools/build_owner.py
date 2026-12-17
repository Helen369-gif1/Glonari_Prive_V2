#!/usr/bin/env python3
"""Build 06_WEBSITE/site/owner.html from the approved prototype in 08_HANDOFF/owner/.

Run from the project root:  python 06_WEBSITE/tools/build_owner.py
- appends ONLY the "Property Owners v0.1" CSS block to site.css (idempotent: an existing Owners block is replaced to EOF,
  so run this script AFTER build_finance.py / build_discover.py / build_home.py / build_estate.py, which also rewrite to EOF)
- applies three small, idempotent edits to site.js (header transparent over .own-hero; staged reveals also for data-page="owner";
  .rv elements get the "in" class). Rules of other pages are not touched.
- derives optimized images (WebP + JPG, srcset). A real master in 04_ASSETS/masters/owner/ always wins; otherwise the
  temporary file from 08_HANDOFF/owner/media/ is used (derivatives in assets/img/placeholders/)
- rewrites the prototype HTML to production paths (text is not touched)
Originals are never modified.
"""
import re, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
PROTO = ROOT / "08_HANDOFF" / "owner" / "owner.html"
TEMP_MEDIA = ROOT / "08_HANDOFF" / "owner" / "media"
SHARED = ROOT / "08_HANDOFF" / "_shared"
MASTERS = ROOT / "04_ASSETS" / "masters" / "owner"
SITE = ROOT / "06_WEBSITE" / "site"
IMG = SITE / "assets" / "img" / "owner"
PH_IMG = SITE / "assets" / "img" / "placeholders"
WIDTHS = [800, 1200, 1600, 2400]

# slot -> (sizes, eager). All photos are decorative (wrapper aria-hidden, alt empty).
SLOTS = {
    "own-01-hero": ("(min-width:900px) 46vw, 100vw", True),
    "own-05-band": ("100vw", False),
    "own-06-photo": ("(min-width:900px) 34vw, 100vw", False),
    "own-08-photo": ("190px", False),
    "own-09-closing": ("100vw", False),
}
CSS_TAG = "/* ===== Property Owners v0.1"
JS_EDITS = [
    ("document.querySelector('.hero')", "document.querySelector('.hero, .own-hero')"),
    ("['discover', 'home'].indexOf(document.body.getAttribute('data-page'))", "['discover', 'home', 'owner'].indexOf(document.body.getAttribute('data-page'))"),
    ("q('.steps3 li, .cyc-r').forEach(function (e) { e.classList.add('in'); })", "q('.steps3 li, .cyc-r, .rv').forEach(function (e) { e.classList.add('in'); })"),
    ("q('.bw, .steps3 li, .cyc-r').forEach(function (e) { io.observe(e); });", "q('.bw, .steps3 li, .cyc-r, .rv').forEach(function (e) { io.observe(e); });"),
]


FIX_CSS = """
/* Owners production fix (QA 17.12.2026): between 720 and 899px the hero photograph came before the copy and lay under the header; text now comes first, as on phones. Desktop and phones unchanged. */
@media (min-width: 720px) and (max-width: 899px) {
  .own-hero { display: flex; flex-direction: column; align-items: stretch; }
  .own-hero-in { order: 1; padding-top: calc(var(--header-h) + 24px); }
  .own-hero-photo { order: 2; margin-top: 32px; }
}
/* Owners production fix (QA 17.12.2026, contrast on photographs): the one-line H1 reaches the photograph at 900-1279px and the closing paragraph lay on a light part of the photograph (3.9-4.4:1); darker scrims, nothing else changes. */
@media (min-width: 900px) and (max-width: 1279px) {
  .own-hero::after { background: linear-gradient(90deg, #0a1017 0%, #0a1017 60%, rgba(10,16,23,.55) 78%, rgba(10,16,23,0) 100%); }
}
.own-close::before { background: linear-gradient(90deg, rgba(10,16,23,.92), rgba(10,16,23,.78) 60%, rgba(10,16,23,.68)); }
"""


def sync_css():
    path = SITE / "css" / "site.css"
    cur = path.read_bytes().decode("utf-8")
    src = (SHARED / "css" / "site.css").read_text(encoding="utf-8")
    block = src[src.index(CSS_TAG):].rstrip().replace("\r\n", "\n")
    head = cur[:cur.index(CSS_TAG)].rstrip() if CSS_TAG in cur else cur.rstrip()
    path.write_bytes((head + "\r\n\r\n" + block.replace("\n", "\r\n") + "\r\n\r\n" + FIX_CSS.strip("\n").replace("\n", "\r\n") + "\r\n").encode("utf-8"))


REPLAY_OLD = "    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add(en.target.classList.contains('bw') ? 'color' : 'in'); io.unobserve(en.target); } }); }, { threshold: .3 });"
REPLAY_NEW = """    /* Property Owners only: every staged reveal replays each time its block comes back into view (reset happens while the block is fully off screen). Other pages keep play-once. */
    var replay = document.body.getAttribute('data-page') === 'owner';
    var stateCls = function (e) { return e.classList.contains('bw') ? 'color' : 'in'; };
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add(stateCls(en.target)); if (!replay) io.unobserve(en.target); } }); }, { threshold: .3 });"""
OBS = "    q('.bw, .steps3 li, .cyc-r, .rv').forEach(function (e) { io.observe(e); });"
OBS_NEW = OBS + """
    if (replay) {
      var out = new IntersectionObserver(function (es) { es.forEach(function (en) { if (!en.isIntersecting) en.target.classList.remove(stateCls(en.target)); }); }, { threshold: 0 });
      q('.bw, .cyc-r, .rv').forEach(function (e) { out.observe(e); });
    }"""


def patch_js():
    path = SITE / "js" / "site.js"
    raw = path.read_bytes().decode("utf-8")
    crlf = "\r\n" in raw
    s = raw.replace("\r\n", "\n")
    for old, new in JS_EDITS:
        if new in s:
            continue
        assert s.count(old) == 1, f"JS anchor not found exactly once: {old}"
        s = s.replace(old, new)
    if "var replay =" not in s:
        assert s.count(REPLAY_OLD) == 1 and s.count(OBS) == 1, "replay anchors not found"
        s = s.replace(REPLAY_OLD, REPLAY_NEW).replace(OBS, OBS_NEW)
    path.write_bytes((s.replace("\n", "\r\n") if crlf else s).encode("utf-8"))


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
    sync_css()
    patch_js()

    found, temp, pics = [], {}, {}
    for name, (sizes, eager) in SLOTS.items():
        m = find_master(name)
        if m:
            pics[name] = picture(f"assets/img/owner/{name}", derive(m, IMG, name), sizes, eager)
            found.append(name)
        elif (TEMP_MEDIA / f"{name}.jpg").exists():
            pics[name] = picture(f"assets/img/placeholders/{name}", derive(TEMP_MEDIA / f"{name}.jpg", PH_IMG, name), sizes, eager)
            temp[name] = f"08_HANDOFF/owner/media/{name}.jpg"
        else:
            pics[name] = ""

    html = PROTO.read_text(encoding="utf-8")
    html = html.replace("../_shared/css/site.css", "css/site.css")
    html = html.replace('<script src="../_shared/js/site.js"></script>', '<script src="js/site.js"></script>')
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
    (SITE / "owner.html").write_text(html, encoding="utf-8")
    print("masters found:", found)
    print("temporary placeholders:", temp)


if __name__ == "__main__":
    sys.exit(main())
