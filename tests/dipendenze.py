"""Il verso delle dipendenze tra i moduli: si importa solo da chi sta PIÙ IN BASSO, mai all'indietro.

Uso:  python3 tests/dipendenze.py      (non serve il browser)

Perché: se la fisica non sa nulla di audio e grafica, puoi cambiare audio e grafica senza romperla.
Chi sta sotto e deve avvisare chi sta sopra usa i "ganci" di stato.js.
Controlla anche che window.__freeze e window.__sim (le porte dei test) esistano ancora in main.js.
"""
import os, re, sys
JS = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'js')
ORDINE = ['stato', 'assetti_serie', 'parametri', 'motore', 'piste', 'pista', 'terreno', 'cronometro', 'fisica', 'assistenza', 'urti', 'piloti', 'gara', 'riavvolgi', 'sintesi', 'campioni', 'audio', 'vista2d', 'cerchi', 'forme', 'carrozzeria', 'suolo', 'bordi', 'alberi', 'vista3d', 'salvataggi', 'menuauto', 'interfaccia', 'garaui', 'contagiri', 'prestazioni', 'schermo', 'registratore', 'main']
errori = []
trovati = {f[:-3] for f in os.listdir(JS) if f.endswith('.js')}
if trovati != set(ORDINE): errori.append(f'moduli non elencati in ORDINE, o mancanti: {sorted(trovati ^ set(ORDINE))}')
for m in ORDINE:
    if m not in trovati: continue
    testo = open(os.path.join(JS, m + '.js'), encoding='utf-8').read()
    da = re.findall(r"from\s+'\./(\w+)\.js'", testo) + re.findall(r"import\s*\(?\s*'\./(\w+)\.js'", testo)
    for d in da:
        if d not in ORDINE or ORDINE.index(d) >= ORDINE.index(m): errori.append(f"import all'indietro: {m} → {d}")
    print(f'{m:12} importa', ', '.join(da) or 'niente')
principale = open(os.path.join(JS, 'main.js'), encoding='utf-8').read()
for porta in ['if(window.__freeze) acc=0', 'window.__sim=']:
    if porta not in principale: errori.append(f'manca in main.js: {porta}')
print('ERRORI:' if errori else "A POSTO: nessun import all'indietro", *errori, sep='\n  ' if errori else ' '); sys.exit(bool(errori))
