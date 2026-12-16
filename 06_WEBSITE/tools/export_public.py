#!/usr/bin/env python3
"""Export the PUBLIC copy of 06_WEBSITE/site/ without the Controlled Financial Experience (decision 16.12.2026).

Usage (from the project root):  python 06_WEBSITE/tools/export_public.py <empty-or-new-output-folder>

- Copies site/ to the output folder, leaving out everything listed in CONTROLLED (page, calculator, finance images).
- Then scans the output and FAILS (exit 1, nothing should be published) if any trace of the calculator remains:
  PriveCalc, calculator.js, the finance page JS block, finance image names.
- Links to finance.html on other pages are reported (they would be dead links in the public copy); they are NOT removed silently.
- The output folder must not be inside the repository's tracked tree; point it outside the project or into an ignored folder.
This is a safeguard for the local stage only. Real access control (role + case grant, server side) is a later stage (CLAUDE.md rule 7).
"""
import re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SITE = ROOT / "06_WEBSITE" / "site"
CONTROLLED = ["finance.html", "js/calculator.js"]
CONTROLLED_GLOBS = ["assets/img/placeholders/fin-*", "assets/img/finance"]
FORBIDDEN = [r"PriveCalc", r"calculator\.js", r"Financial Experience v0\.3", r"calc-form", r"fin-0\d-", r"data-section-id=\"FINANCE-"]
# the Financial Experience block is the last part of site.js / site.css and is cut out of the public copy
CUT_MARKERS = {"js/site.js": "/* Financial Experience", "css/site.css": "/* ===== Financial Experience"}
# blocks that follow the Financial Experience block (Discover Privé, 16.12.2026) are public and are kept
KEEP_MARKERS = {"js/site.js": "/* Discover Privé", "css/site.css": "/* ===== Discover Privé"}


def main():
    if len(sys.argv) != 2:
        print(__doc__); return 2
    out = Path(sys.argv[1]).resolve()
    if out == SITE or SITE in out.parents or out == ROOT:
        print("Refusing: choose a folder outside 06_WEBSITE/site and not the project root"); return 2
    if out.exists() and any(out.iterdir()):
        print("Refusing: output folder is not empty"); return 2
    shutil.copytree(SITE, out)
    for rel in CONTROLLED:
        (out / rel).unlink(missing_ok=True)
    for g in CONTROLLED_GLOBS:
        for p in out.glob(g):
            shutil.rmtree(p) if p.is_dir() else p.unlink()
    for rel, marker in CUT_MARKERS.items():
        f = out / rel
        t = f.read_bytes().decode("utf-8")
        if marker in t:
            head = t[:t.index(marker)].rstrip()
            keep = KEEP_MARKERS[rel]
            tail = t[t.index(keep):].rstrip() if keep in t and t.index(keep) > t.index(marker) else ""
            f.write_bytes((head + ("\r\n\r\n" + tail if tail else "")).encode("utf-8") + b"\r\n")
    bad = []
    for f in out.rglob("*"):
        if f.is_file() and f.suffix in (".html", ".js", ".css", ".json", ".txt", ".md"):
            t = f.read_text(encoding="utf-8", errors="ignore")
            for pat in FORBIDDEN:
                if re.search(pat, t):
                    bad.append(f"{f.relative_to(out)}: {pat}")
        elif f.is_file() and f.name.startswith("fin-"):
            bad.append(f"{f.relative_to(out)}: finance asset")
    dead = sorted({str(f.relative_to(out)) for f in out.rglob("*.html") if "finance.html" in f.read_text(encoding="utf-8", errors="ignore")})
    print(f"exported to {out}")
    if dead:
        print("NOTE: these pages link to finance.html (dead link in the public copy):", ", ".join(dead))
    if bad:
        print("FAIL: Controlled traces remain:"); [print("  ", b) for b in bad]; return 1
    print("OK: no calculator, finance page or finance assets in the public copy")
    return 0


if __name__ == "__main__":
    sys.exit(main())
