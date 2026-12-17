#!/usr/bin/env python3
"""Build 06_WEBSITE/site/access.html from the prototype in 08_HANDOFF/access/ (text untouched, only paths rewritten).
Run from the project root:  python 06_WEBSITE/tools/build_access.py
- photos: masters in 04_ASSETS/masters/access/ (png/jpg) win over temporary files in 08_HANDOFF/access/media/; optimized JPG derivatives
- video + posters are copied as-is (masters copied into 04_ASSETS/masters/access/ if missing)
- checks the copy of ACCESS-01..03 against page-content.json (exit 1 on mismatch)
Originals are never modified."""
import re, sys, json, html, shutil
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parents[2]
PROTO = ROOT/"08_HANDOFF/access/access.html"; MEDIA = ROOT/"08_HANDOFF/access/media"; SITE = ROOT/"06_WEBSITE/site"
MAST = ROOT/"04_ASSETS/masters/access"; MAST.mkdir(parents=True, exist_ok=True)
out = SITE/"assets/img/access"; out.mkdir(parents=True, exist_ok=True)
for n in ("acc-01-door.mp4", "acc-01-door-poster.jpg", "acc-01-door-end.jpg"):
    if not (MAST/n).exists(): shutil.copy2(MEDIA/n, MAST/n)
    shutil.copy2(MAST/n, out/n)
for n in ("acc-02-room", "acc-03-team"):
    src = next((p for e in (".png", ".jpg", ".jpeg", ".webp") for p in [MAST/(n+e)] if p.exists()), MEDIA/(n+".jpg"))
    im = Image.open(src).convert("RGB")
    if im.width > 1400: im = im.resize((1400, round(im.height*1400/im.width)), Image.LANCZOS)
    im.save(out/(n+".jpg"), "JPEG", quality=82, optimize=True, progressive=True); print(n, "<-", src.name, im.size)
h = PROTO.read_text(encoding="utf-8")
h = h.replace("../_shared/css/site.css", "css/site.css").replace('<link rel="stylesheet"', '<link rel="icon" href="data:,">\n<link rel="stylesheet"', 1)
h = h.replace("../_shared/assets/logo.png", "assets/logo.png").replace("../_shared/js/site.js", "js/site.js")
h = h.replace('href="home.html"', 'href="index.html"').replace('src="media/', 'src="assets/img/access/').replace('poster="media/', 'poster="assets/img/access/')
assert "../" not in h and "home.html" not in h and "media/" not in h
(SITE/"access.html").write_text(h, encoding="utf-8", newline="\n")
# audit
J = next((ROOT/"01_CLIENT_SOURCE").glob("*/specification/page-content.json"))
d = json.loads(J.read_text(encoding="utf-8-sig"))
def find(o):
    if isinstance(o, dict):
        if o.get("id") == "access" or o.get("pageId") == "access": return o
        for v in o.values():
            r = find(v)
            if r: return r
    elif isinstance(o, list):
        for v in o:
            r = find(v)
            if r: return r
page = find(d)
txt = re.sub(r" ([.,?!])", r"\1", re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", h))))
bad = 0
def strings(o):
    if isinstance(o, str): yield o
    elif isinstance(o, dict):
        for k, v in o.items():
            if k in ("headline", "body", "cta", "ctaText", "text"): yield from strings(v)
            elif isinstance(v, (dict, list)): yield from strings(v)
    elif isinstance(o, list):
        for v in o: yield from strings(v)
for s in strings(page):
    for s2 in re.split(r"(?<=[.?!]) ", re.sub(r"\s+", " ", s).strip()):
        if len(s2) > 12 and s2 not in txt: print("MISSING", s2[:90]); bad += 1
print("sections", len(re.findall(r"data-section-id=", h)), "problems", bad)
sys.exit(1 if bad else 0)
