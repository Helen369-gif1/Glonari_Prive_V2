#!/usr/bin/env python3
"""Build 06_WEBSITE/site/guide.html from the prototype in 08_HANDOFF/guide/ (text untouched, only paths rewritten).
Run from the project root:  python 06_WEBSITE/tools/build_guide.py
- image: master in 04_ASSETS/masters/guide/ wins over the temporary file in 08_HANDOFF/guide/media/; optimized JPG derivative
- checks all 28 Q&A texts and metadata against developer/general-guide.json (exit 1 on mismatch)
Originals are never modified."""
import re, sys, json, html
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parents[2]
PROTO = ROOT/"08_HANDOFF/guide/guide.html"; SITE = ROOT/"06_WEBSITE/site"
MASTER = ROOT/"04_ASSETS/masters/guide/gui-03-closing.png"; TEMP = ROOT/"08_HANDOFF/guide/media/gui-03-closing.jpg"
JSON = next((ROOT/"01_CLIENT_SOURCE").glob("*/developer/general-guide.json"))
out = SITE/"assets/img/guide"; out.mkdir(parents=True, exist_ok=True)
im = Image.open(MASTER if MASTER.exists() else TEMP).convert("RGB")
if im.width > 1200: im = im.resize((1200, round(im.height*1200/im.width)), Image.LANCZOS)
im.save(out/"gui-03-closing.jpg", "JPEG", quality=82, optimize=True, progressive=True)
h = PROTO.read_text(encoding="utf-8")
h = h.replace("../_shared/css/site.css", "css/site.css").replace('<link rel="stylesheet"', '<link rel="icon" href="data:,">\n<link rel="stylesheet"', 1)
h = h.replace("../_shared/assets/logo.png", "assets/logo.png").replace("../_shared/js/site.js", "js/site.js")
h = h.replace('href="home.html"', 'href="index.html"').replace("media/gui-03-closing.jpg", "assets/img/guide/gui-03-closing.jpg")
assert "../" not in h and "home.html" not in h
(SITE/"guide.html").write_text(h, encoding="utf-8", newline="\n")
# audit
recs = json.loads(JSON.read_text(encoding="utf-8-sig"))["records"]
bad = 0; h = html.unescape(h)
for r in recs:
    for key in ("question", "answer"):
        if html.escape(r[key], quote=False) not in h and r[key] not in h: print("MISSING", r["id"], key); bad += 1
    meta = f'{r["topic"]} · {r["id"]} · v{r["version"]} · 11 Dec 2026'
    if meta not in h: print("META?", r["id"], meta); bad += 1
print("records", len(recs), "problems", bad, "sections", len(re.findall(r"data-section-id=", h)))
sys.exit(1 if bad else 0)
