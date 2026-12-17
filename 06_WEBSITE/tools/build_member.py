#!/usr/bin/env python3
"""Build 06_WEBSITE/site/member.html from the approved prototype in 08_HANDOFF/member/.

Run from the project root:  python 06_WEBSITE/tools/build_member.py
- appends ONLY the "Members v0.2" CSS block to site.css (idempotent: an existing Members block is replaced to EOF,
  so run this script AFTER build_owner.py / build_finance.py / build_discover.py / build_home.py / build_estate.py)
- applies small, idempotent edits to site.js (header transparent over .mem-hero; staged reveals also for data-page="member"
  with replay; [data-gia-ask] buttons open Gia with the chosen question). Rules of other pages are not touched.
- derives optimized images (WebP + JPG, srcset). A real master in 04_ASSETS/masters/member/ always wins; otherwise the
  temporary file from 08_HANDOFF/member/media/ is used (derivatives in assets/img/placeholders/)
- copies the hero video to assets/video/member/ (master wins) and derives the poster
- rewrites the prototype HTML to production paths (text is not touched)
Originals are never modified.
"""
import re, shutil, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
PROTO = ROOT / "08_HANDOFF" / "member" / "member.html"
TEMP_MEDIA = ROOT / "08_HANDOFF" / "member" / "media"
SHARED = ROOT / "08_HANDOFF" / "_shared"
MASTERS = ROOT / "04_ASSETS" / "masters" / "member"
SITE = ROOT / "06_WEBSITE" / "site"
IMG = SITE / "assets" / "img" / "member"
PH_IMG = SITE / "assets" / "img" / "placeholders"
VID = SITE / "assets" / "video" / "member"
WIDTHS = [800, 1200, 1600, 2400]

# slot -> (sizes, eager)
S = "(min-width:900px) 34vw, 100vw"
SLOTS = {
    "mem-01-hero-poster": ("100vw", True),
    **{f"mem-02-home-{i}": ("(min-width:900px) 26vw, 60vw", False) for i in range(1, 7)},
    "mem-03-band": ("100vw", False),
    "mem-04-photo": (S, False),
    "mem-05-gia": (S, False),
    "mem-06-a": ("(min-width:900px) 30vw, 100vw", False),
    "mem-06-b": ("(min-width:900px) 30vw, 100vw", False),
    "mem-06-c": ("(min-width:900px) 30vw, 100vw", False),
    "mem-07-arrival": ("(min-width:900px) 58vw, 100vw", False),
    "mem-07-service": (S, False),
    "mem-08-photo": (S, False),
    "mem-11-photo": (S, False),
    "mem-12-band": ("100vw", False),
    "mem-13-closing": ("100vw", False),
}
CSS_TAG = "/* ===== Members v0.2"
JS_EDITS = [
    ("document.querySelector('.hero, .own-hero')", "document.querySelector('.hero, .own-hero, .mem-hero')"),
    ("['discover', 'home', 'owner'].indexOf(document.body.getAttribute('data-page'))", "['discover', 'home', 'owner', 'member'].indexOf(document.body.getAttribute('data-page'))"),
    ("var replay = document.body.getAttribute('data-page') === 'owner';", "var replay = ['owner', 'member'].indexOf(document.body.getAttribute('data-page')) > -1;"),
    ("/* Property Owners only: every staged reveal", "/* Property Owners and Members: every staged reveal"),
]
ASK_ANCHOR = "    panel.querySelectorAll('[data-q]').forEach(function (b) {"
ASK_NEW = """    /* Members: buttons in the page copy open Gia with the chosen question (opens on request only) */
    document.querySelectorAll('[data-gia-ask]').forEach(function (b) {
      b.addEventListener('click', function () {
        setOpen(true);
        var me = document.createElement('p'); me.className = 'gia-msg me'; me.textContent = b.textContent;
        var re = document.createElement('p'); re.className = 'gia-msg'; re.textContent = panel.getAttribute('data-status');
        chat.append(me, re);
      });
    });
"""


FIX_CSS = """
/* Members production fix (QA 17.12.2026, contrast on the video and photograph): the light copy of the first screen reached the bright part of the picture at 768-1439px and the closing paragraph lay on a light part at 320px; darker scrims, nothing else changes. */
@media (min-width: 768px) and (max-width: 1279px) {
  .mem-hero::after { background: linear-gradient(90deg, rgba(10,16,23,.9) 0%, rgba(10,16,23,.88) 78%, rgba(10,16,23,.6) 100%), linear-gradient(0deg, rgba(10,16,23,.5) 0%, rgba(10,16,23,0) 34%); }
}
@media (min-width: 1280px) {
  .mem-hero::after { background: linear-gradient(90deg, rgba(10,16,23,.9) 0%, rgba(10,16,23,.88) 50%, rgba(10,16,23,.62) 70%, rgba(10,16,23,.12) 100%), linear-gradient(0deg, rgba(10,16,23,.5) 0%, rgba(10,16,23,0) 34%); }
}
.mem-close::before { background: linear-gradient(90deg, rgba(10,16,23,.92), rgba(10,16,23,.72) 60%, rgba(10,16,23,.6)); }
@media (max-width: 767px) { .mem-close::before { background: rgba(10,16,23,.8); } }
"""


def sync_css():
    path = SITE / "css" / "site.css"
    cur = path.read_bytes().decode("utf-8")
    src = (SHARED / "css" / "site.css").read_text(encoding="utf-8")
    block = src[src.index(CSS_TAG):].rstrip().replace("\r\n", "\n")
    head = cur[:cur.index(CSS_TAG)].rstrip() if CSS_TAG in cur else cur.rstrip()
    path.write_bytes((head + "\r\n\r\n" + block.replace("\n", "\r\n") + "\r\n\r\n" + FIX_CSS.strip("\n").replace("\n", "\r\n") + "\r\n").encode("utf-8"))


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
    if "data-gia-ask" not in s:
        assert s.count(ASK_ANCHOR) == 1, "gia-ask anchor not found"
        s = s.replace(ASK_ANCHOR, ASK_NEW + ASK_ANCHOR)
    path.write_bytes((s.replace("\n", "\r\n") if crlf else s).encode("utf-8"))


def find_master(name, exts=("jpg", "jpeg", "png", "webp")):
    for ext in exts:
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


def picture(base, info, sizes, eager, alt=""):
    widths, w0, h0 = info
    ss = lambda ext: ", ".join(f"{base}-{w}.{ext} {w}w" for w in widths)
    load = 'fetchpriority="high" decoding="async"' if eager else 'loading="lazy" decoding="async"'
    return (f'<picture><source type="image/webp" srcset="{ss("webp")}" sizes="{sizes}">'
            f'<img src="{base}-{widths[-1]}.jpg" srcset="{ss("jpg")}" sizes="{sizes}" '
            f'width="{w0}" height="{h0}" alt="{alt}" {load}></picture>')


def main():
    sync_css()
    patch_js()

    found, temp, pics, infos = [], {}, {}, {}
    for name, (sizes, eager) in SLOTS.items():
        m = find_master(name)
        if m:
            infos[name] = (f"assets/img/member/{name}", derive(m, IMG, name)); found.append(name)
        elif (TEMP_MEDIA / f"{name}.jpg").exists():
            infos[name] = (f"assets/img/placeholders/{name}", derive(TEMP_MEDIA / f"{name}.jpg", PH_IMG, name))
            temp[name] = f"08_HANDOFF/member/media/{name}.jpg"
        else:
            infos[name] = None
        pics[name] = picture(infos[name][0], infos[name][1], sizes, eager) if infos[name] else ""

    # hero video: master wins, else temporary
    vmaster = find_master("mem-01-hero-loop", ("mp4",))
    vsrc = vmaster or (TEMP_MEDIA / "mem-01-hero-loop.mp4")
    has_video = vsrc.exists()
    if has_video:
        VID.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(vsrc, VID / "mem-01-hero-loop.mp4")
        if vmaster:
            found.append("mem-01-hero-loop")
        else:
            temp["mem-01-hero-loop"] = "08_HANDOFF/member/media/mem-01-hero-loop.mp4"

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

    # hero: poster image + video (poster = derived JPG 1920 wide)
    hero_old = re.search(r'<div class="mem-hero-media" aria-hidden="true">.*?</div>\n', html, re.S).group(0)
    if infos["mem-01-hero-poster"]:
        base, (widths, w0, h0) = infos["mem-01-hero-poster"]
        poster = f"{base}-{widths[-1]}.jpg"
        pimg = (f'<picture class="mem-poster-pic"><source type="image/webp" srcset="' + ", ".join(f"{base}-{w}.webp {w}w" for w in widths) + '" sizes="100vw">'
                f'<img class="mem-poster" src="{poster}" srcset="' + ", ".join(f"{base}-{w}.jpg {w}w" for w in widths) + f'" sizes="100vw" width="{w0}" height="{h0}" alt="" fetchpriority="high" decoding="async"></picture>')
    else:
        poster, pimg = "", ""
    vid = (f'<video autoplay muted loop playsinline preload="auto" poster="{poster}" onerror="this.remove()">'
           f'<source src="assets/video/member/mem-01-hero-loop.mp4" type="video/mp4"></video>') if has_video else ""
    html = html.replace(hero_old, f'<div class="mem-hero-media" aria-hidden="true">{pimg}{vid}</div>\n')

    # all other photographs
    def sub(m):
        name = m.group(1)
        assert name in SLOTS, name
        alt = m.group(2)
        sizes, eager = SLOTS[name]
        return picture(infos[name][0], infos[name][1], sizes, False, alt) if infos[name] else ""
    html, n = re.subn(r'<img src="media/([a-z0-9-]+)\.jpg" alt="([^"]*)"(?: loading="lazy")? onerror="this\.remove\(\)">', sub, html)
    assert n == len(SLOTS) - 1, f"expected {len(SLOTS) - 1} photo slots, replaced {n}"
    html = html.replace('<meta name="robots"', '<link rel="icon" href="data:,">\n<meta name="robots"', 1)
    assert "../" not in html and "_shared" not in html and "media/" not in html.replace("assets/", ""), "unresolved prototype paths remain"
    (SITE / "member.html").write_text(html, encoding="utf-8")
    print("masters found:", found)
    print("temporary placeholders:", temp)


if __name__ == "__main__":
    sys.exit(main())
