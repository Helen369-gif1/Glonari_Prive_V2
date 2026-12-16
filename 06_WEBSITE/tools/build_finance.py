#!/usr/bin/env python3
"""Build 06_WEBSITE/site/finance.html from the approved prototype in 08_HANDOFF/finance/.

Run from the project root:  python 06_WEBSITE/tools/build_finance.py
- appends ONLY the "Financial Experience" CSS blocks and the "Financial Experience" JS block to the shared site files
  (once; idempotent; Home and Estate Management rules are not touched)
- copies the customer's developer/calculator.js byte-for-byte to site/js/calculator.js
- derives optimized images (WebP + JPG, srcset). A real master in 04_ASSETS/masters/finance/ always wins; otherwise the
  temporary file from 08_HANDOFF/finance/media/ is used (derivatives in assets/img/placeholders/, alt "Temporary placeholder image")
- rewrites the prototype HTML to production paths (text is not touched)
Originals are never modified. Re-run after real photos appear in 04_ASSETS/masters/finance/.
"""
import re, shutil, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
PROTO = ROOT / "08_HANDOFF" / "finance" / "finance.html"
TEMP_MEDIA = ROOT / "08_HANDOFF" / "finance" / "media"
SHARED = ROOT / "08_HANDOFF" / "_shared"
MASTERS = ROOT / "04_ASSETS" / "masters" / "finance"
CLIENT_CALC = ROOT / "01_CLIENT_SOURCE" / "Glonari_Prive_Website_Package V2" / "developer" / "calculator.js"
SITE = ROOT / "06_WEBSITE" / "site"
IMG = SITE / "assets" / "img" / "finance"
PH_IMG = SITE / "assets" / "img" / "placeholders"
WIDTHS = [800, 1200, 1600, 2400]
PH_ALT = ""  # decorative: wrapper is aria-hidden, alt stays empty

# slot -> (alt for a real photo, sizes, eager). All three photos are decorative: wrappers keep aria-hidden.
SLOTS = {
    "fin-01-image": ("", "(min-width:900px) 28vw, 100vw", True),
}

MARK_CSS = "/* ===== Financial Experience"   # v0.1/v0.2 blocks are replaced by the v0.3 block (finance-only rules)
MARK_JS = "/* Financial Experience"


GROUPING_JS = r"""/* Financial Experience: thousands separators in dollar fields (US format). Display only; the calculator receives plain numbers. */
(function () {
  var form = document.getElementById('calc-form');
  if (!form) return;
  var els = [].slice.call(form.querySelectorAll('input[data-group]'));
  function group(raw) {
    var s = raw.replace(/[^0-9.]/g, ''), i = s.indexOf('.');
    var ip = i < 0 ? s : s.slice(0, i), fp = i < 0 ? '' : '.' + s.slice(i + 1).replace(/\./g, '');
    ip = ip.replace(/^0+(?=\d)/, '');
    return ip.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + fp;
  }
  function reformat(el) {
    var before = el.value, pos = el.selectionStart == null ? before.length : el.selectionStart;
    var keep = before.slice(0, pos).replace(/[^0-9.]/g, '').length, out = group(before);
    if (out === before) return;
    el.value = out;
    var n = 0, p = 0;
    while (p < out.length && n < keep) { if (/[0-9.]/.test(out.charAt(p))) n++; p++; }
    try { el.setSelectionRange(p, p); } catch (e) {}
  }
  form.addEventListener('input', function (e) { if (e.target.hasAttribute && e.target.hasAttribute('data-group')) reformat(e.target); }, true);
  els.forEach(function (el) { el.addEventListener('blur', function () { el.value = group(el.value); }); el.value = group(el.value); });
})();"""


def patch(block):
    """Only deviation from the prototype JS: never print negative zero ("-$0") for tiny negative rounding residues."""
    old = "var fmt = function (n) { return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }); };"
    new = "var fmt = function (n) { return (Math.round(n) || 0).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }); };"
    old2 = "var fmt2 = function (n) { return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }); };"
    new2 = "var fmt2 = function (n) { return (Math.round(n * 100) / 100 || 0).toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }); };"
    assert old in block and old2 in block, "prototype fmt changed, review patch()"
    block = block.replace(old, new).replace(old2, new2)
    # decision 16.12.2026: US number format in dollar fields; the calculator reads values with thousands separators removed
    for a, b in [
        ("var v = Number(el.value);", "var v = Number(String(el.value).replace(/,/g, ''));"),
        ("function F(n) { return form.elements[n].value; }", "function F(n) { return String(form.elements[n].value).replace(/,/g, ''); }"),
        ("<small>Starting Home fee per month</small><strong>' + fmt(z.initialFee)", "<small>Starting Home fee per month</small><strong>' + fmt2(z.initialFee)"),
        ("<strong>' + fmt(z.owner.monthlyCost) + '</strong>", "<strong>' + fmt2(z.owner.monthlyCost) + '</strong>"),
    ]:
        assert a in block, "prototype changed, review patch(): " + a
        block = block.replace(a, b)
    return block + "\n" + GROUPING_JS


def sync_block(path, marker, src_path, tag):
    """Replace everything from the first `marker` to EOF with the v0.3 block of the shared prototype file
    (Financial Experience is the last block in both files; Home and Estate Management rules stay untouched)."""
    cur = path.read_bytes().decode("utf-8")
    src = src_path.read_text(encoding="utf-8")
    block = src[src.index(tag):].rstrip().replace("\r\n", "\n")
    head = cur[:cur.index(marker)].rstrip() if marker in cur else cur.rstrip()
    if path.suffix == ".js":
        block = patch(block)
    path.write_bytes((head + "\r\n\r\n" + block.replace("\n", "\r\n") + "\r\n").encode("utf-8"))


def append_shared():
    sync_block(SITE / "css" / "site.css", MARK_CSS, SHARED / "css" / "site.css", "/* ===== Financial Experience v0.3")
    sync_block(SITE / "js" / "site.js", MARK_JS, SHARED / "js" / "site.js", "/* Financial Experience v0.3")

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


def picture(base, info, alt, sizes, eager):
    widths, w0, h0 = info
    ss = lambda ext: ", ".join(f"{base}-{w}.{ext} {w}w" for w in widths)
    load = 'fetchpriority="high" decoding="async"' if eager else 'loading="lazy" decoding="async"'
    return (f'<picture><source type="image/webp" srcset="{ss("webp")}" sizes="{sizes}">'
            f'<img src="{base}-{widths[-1]}.jpg" srcset="{ss("jpg")}" sizes="{sizes}" '
            f'width="{w0}" height="{h0}" alt="{alt}" {load}></picture>')


def main():
    SITE.joinpath("js").mkdir(parents=True, exist_ok=True)
    append_shared()
    # customer's calculator, byte-for-byte
    shutil.copyfile(CLIENT_CALC, SITE / "js" / "calculator.js")

    found, temp = [], {}
    pics = {}
    for name, (alt, sizes, eager) in SLOTS.items():
        m = find_master(name)
        if m:
            info = derive(m, IMG, name)
            pics[name] = picture(f"assets/img/finance/{name}", info, alt, sizes, eager)
            found.append(name)
        elif (TEMP_MEDIA / f"{name}.jpg").exists():
            info = derive(TEMP_MEDIA / f"{name}.jpg", PH_IMG, name)
            pics[name] = picture(f"assets/img/placeholders/{name}", info, PH_ALT, sizes, eager)
            temp[name] = f"08_HANDOFF/finance/media/{name}.jpg"
        else:
            pics[name] = ""

    html = PROTO.read_text(encoding="utf-8")
    html = html.replace("../_shared/css/site.css", "css/site.css")
    html = html.replace('<script src="../_shared/js/calculator.js"></script>\n<script src="../_shared/js/site.js"></script>',
                        '<script src="js/calculator.js"></script>\n<script src="js/site.js"></script>')
    lw0 = Image.open(SITE / "assets" / "logo.png").size
    lw, lw2 = round(lw0[0] * 64 / lw0[1]), round(lw0[0] * 80 / lw0[1])
    html = html.replace('<img src="../_shared/assets/logo.png" alt="Glonari Privé" width="165" height="64">',
                        f'<img src="assets/logo.png" alt="Glonari Privé" width="{lw}" height="64">')
    html = html.replace('<img src="../_shared/assets/logo.png" alt="Glonari Privé" width="206" height="80">',
                        f'<img src="assets/logo.png" alt="Glonari Privé" width="{lw2}" height="80">')
    html = html.replace('href="home.html"', 'href="index.html"')

    def money(m):
        return (f'<input type="text" inputmode="decimal" autocomplete="off" data-group name="{m.group(1)}" '
                f'value="{int(m.group(2)):,}" required>')
    html, nm = re.subn(r'<input type="number" inputmode="decimal" name="(value|personal|down|minHolding|entry)" value="(\d+)" step="\d+" required>', money, html)
    assert nm == 5, f"expected 5 dollar fields, got {nm}"

    def repl(m):
        return pics.get(m.group(1), "")
    html, n = re.subn(r'<img src="media/([a-z0-9-]+)\.jpg" alt="" (?:loading="lazy" )?onerror="this\.remove\(\)">', repl, html)
    assert n == len(SLOTS), f"expected {len(SLOTS)} photo slots, replaced {n}"

    html = html.replace('<meta name="robots"', '<link rel="icon" href="data:,">\n<meta name="robots"', 1)
    assert "../" not in html and "_shared" not in html, "unresolved prototype paths remain"
    (SITE / "finance.html").write_text(html, encoding="utf-8")
    print("masters found:", found)
    print("temporary placeholders:", temp)


if __name__ == "__main__":
    sys.exit(main())
