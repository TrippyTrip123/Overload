"""Builds the installable, offline home screen app from the same source as the Claude version.
Usage: python3 build_standalone.py <proto dir> <standalone assets dir> <output dir>"""
import sys,shutil,hashlib,json,re
from pathlib import Path
src,assets,out=map(Path,sys.argv[1:4]); out.mkdir(parents=True,exist_ok=True)
html=(src/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="https://fonts[^>]+>','''<meta name="theme-color" content="#dd2760">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="BK System"><meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-192.png">
<link rel="stylesheet" href="fonts.css">''',html)
html=re.sub(r'<meta name="claude:search"[^>]+>\n','',html)
html=html.replace('<script src="brand.js">','<script src="standalone.js"></script><script src="brand.js">')
assert 'fonts.css' in html and 'standalone.js' in html and 'googleapis' not in html
(out/'index.html').write_text(html)
for f in ('brand.js','library.js','engine.js','app.js'):shutil.copy(src/f,out/f)
for f in assets.iterdir():
    if f.name!='sw.js':shutil.copy(f,out/f.name)
files=sorted(p.name for p in out.iterdir() if p.name not in('sw.js','.nojekyll','LICENSE-fonts.txt'))
h=hashlib.sha256()
for f in files:h.update((out/f).read_bytes())
(out/'sw.js').write_text((assets/'sw.js').read_text().replace('__VERSION__',h.hexdigest()[:12]).replace('__FILES__',json.dumps(['./']+files)))
(out/'.nojekyll').write_text('')
print(len(files),'files, version',h.hexdigest()[:12])
