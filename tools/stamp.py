#!/usr/bin/env python3
"""Pone ?v=VERSION en los imports propios (no en vendor/) para que el navegador baje siempre la versión nueva."""
import re, sys, pathlib, time
root = pathlib.Path(__file__).resolve().parent.parent
ver = sys.argv[1] if len(sys.argv) > 1 else time.strftime('%Y%m%d%H%M')
spec = re.compile(r"""((?:from\s+|import\()\s*['"])(\./(?!vendor/)[\w\-/]+\.js)(?:\?v=[\w.]+)?(['"])""")
for f in (root / 'js').glob('*.js'):
    s = f.read_text(encoding='utf-8'); n = spec.sub(lambda m: f"{m.group(1)}{m.group(2)}?v={ver}{m.group(3)}", s)
    if n != s: f.write_text(n, encoding='utf-8')
idx = root / 'index.html'; s = idx.read_text(encoding='utf-8')
s = re.sub(r'(src="js/app\.js)(?:\?v=[\w.]+)?(")', rf'\1?v={ver}\2', s)
s = re.sub(r'(href="css/styles\.css)(?:\?v=[\w.]+)?(")', rf'\1?v={ver}\2', s)
idx.write_text(s, encoding='utf-8')
sw = root / 'sw.js'; s = sw.read_text(encoding='utf-8')
s = re.sub(r"const CACHE = '[^']+';", f"const CACHE = 'uno-way-{ver}';", s)
sw.write_text(s, encoding='utf-8')
(root / 'js' / 'version.js').write_text(f"export const VERSION = '{ver}';\n", encoding='utf-8')
print('versión', ver)
