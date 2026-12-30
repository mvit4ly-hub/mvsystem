#!/usr/bin/env python3
"""Mette nel sito l'ultima versione di MVSystem OS e rinnova i numeri di versione dei file.
Uso: python3 strumenti/aggiorna.py [cartella di mvsystem-os]   (se manca: ../mvsystem-os)"""
import hashlib, re, shutil, subprocess, sys
from pathlib import Path
sito = Path(__file__).resolve().parent.parent
os_ = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else sito.parent / 'mvsystem-os'
if not (os_ / 'js/sistema.js').exists(): sys.exit(f'Non trovo MVSystem OS in {os_}')
shutil.rmtree(sito / 'os', ignore_errors=True); (sito / 'os').mkdir()
for n in ('js', 'img', 'fonts', 'mani', 'telefono'): shutil.copytree(os_ / n, sito / 'os' / n)
shutil.copy(os_ / 'style.css', sito / 'os/style.css')
# MV Studio si carica a pezzi: ogni pezzo prende lo stesso numero, cosi' non si mescolano versioni diverse
st = sito / 'os/js/studio'; num = hashlib.sha1(b''.join(p.read_bytes() for p in sorted(st.glob('*.*')))).hexdigest()[:8]
for p in st.glob('*.js'): p.write_text(re.sub(r"from '\./(\w+)\.js'", rf"from './\1.js?v={num}'", p.read_text()))
p = sito / 'os/js/studio.js'; p.write_text(p.read_text().replace("V = src.match(/\\?.*$/)?.[0] || ''", f"V = '?v={num}'"))
sha = subprocess.run(['git', '-C', str(os_), 'rev-parse', '--short', 'HEAD'], capture_output=True, text=True).stdout.strip()
(sito / 'os/LEGGIMI.txt').write_text(f'Copia di mvsystem-os, versione {sha or "sconosciuta"}. Non modificare qui: si cambia in mvsystem-os e poi si lancia strumenti/aggiorna.py\n')
# l'elenco degli script del sistema arriva dal suo index.html
elenco = re.search(r'<!-- sistema -->(.*?)<!-- /sistema -->', (os_ / 'index.html').read_text(), re.S).group(1)
elenco = re.sub(r'src="(js/[\w.-]+\.js)[^"]*"', r'src="os/\1"', elenco)
h = (sito / 'index.html').read_text()
h, n = re.subn(r'(<!-- sistema -->(?:<!--.*?-->)?).*?(<!-- /sistema -->)', lambda m: m[1] + elenco + m[2], h, flags=re.S)
if n != 1: sys.exit('Non trovo i segni <!-- sistema --> in index.html')
# numero di versione, cosi' i browser non usano copie vecchie
versione = lambda m: f'{m[1]}{m[2]}?v={hashlib.sha1((sito / m[2]).read_bytes()).hexdigest()[:8]}"'
h = re.sub(r'((?:src|href)=")((?:os|sito)/[\w./-]+\.(?:js|css))(?:\?v=\w+)?"', versione, h)
(sito / 'index.html').write_text(h)
# os/index.html: il sistema da solo, all'indirizzo /os
s = (os_ / 'index.html').read_text().replace('<link rel="stylesheet"', "<script>window.MV_SITO = '../'; // dove sta il sito, per gli sfondi presi da li'</script>\n<link rel=\"stylesheet\"", 1)
s = re.sub(r'((?:src|href)=")((?:js/)?[\w.-]+\.(?:js|css))"', lambda m: f'{m[1]}{m[2]}?v={hashlib.sha1((sito / "os" / m[2]).read_bytes()).hexdigest()[:8]}"', s)
(sito / 'os/index.html').write_text(s); print('Sistema', sha or '?', '-', h.count('?v='), 'file con versione')
