import os, sys, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE
"""La pista "Onda Costruita". Da sola controlla la FORMA (nessuna guida): lunghezza, larghezza, quote, i due rettilinei vicini che non si toccano, scalini.
Con --guida aggiunge giri completi con tre potenze e il curvone finale a velocità costante.
Uso: .venv/bin/python tests/pista_onda.py [--guida]"""
import asyncio
from playwright.async_api import async_playwright
QUI = os.path.dirname(os.path.abspath(__file__)); prendi = lambda file, nome: re.search(r'\n' + nome + r' = """(.*?)"""', open(os.path.join(QUI, file)).read(), re.S).group(1)
FORMA = prendi('pista_bacino.py', 'FORMA').replace('-8.6,0,8.6', '-5.6,0,5.6').replace('let vicini=1e9;', 'let vicini=1e9, muro=0, coppie=0;').replace('return {N,', """/* tra i due rettilinei vicini ci deve sempre essere una barriera: si cammina da un centro all'altro e si guarda se la si incontra */
  for(let i=0;i<N;i+=3) for(let j=i+150;j<N;j+=3){ if(N-j+i<150||Math.hypot(C[i][0]-C[j][0],C[i][1]-C[j][1])>45) continue; coppie++; let visto=false; for(let u=.02;u<1;u+=.01) if(S.terrainAt(C[i][0]+(C[j][0]-C[i][0])*u,C[i][1]+(C[j][1]-C[i][1])*u)===4) visto=true; if(visto) muro++; }
  return {muro,coppie,N,""")
PASSA = prendi('pista_parabolica.py', 'JS'); GIRI = prendi('pista_dossi_e_terra.py', 'GIRI')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); g = await b.new_page(); errs = []; ko = []; g.on('pageerror', lambda e: errs.append(str(e))); await g.add_init_script('window.__freeze=true')
        def ok(n, v): print(('ok  ' if v else 'NO  ')+n); ko.append(n) if not v else None
        await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); await g.evaluate("()=>{__sim.setView('2d'); __sim.cambiaPista('onda')}")
        f = await g.evaluate(FORMA)
        ok(f"giro di {f['N']} m, chiuso (ultimo metro a {f['chiude']:.2f} m, quota {f['quota']*100:.1f} cm)", 2085 < f['N'] < 2110 and f['chiude'] < 1.5 and f['quota'] < .15)
        ok(f"asfalto largo 12 m nel {f['asf']*100:.1f}% dei punti", f['asf'] > .995); ok(f"dislivello {f['disl']:.1f} m, salita massima {f['su']*100:.1f}%, discesa {-f['giu']*100:.1f}%", 4 < f['disl'] < 6)
        ok(f"due pezzi di pista mai più vicini di {f['vicini']:.1f} m da centro a centro; barriera in mezzo in {f['muro']} casi su {f['coppie']}", f['muro'] == f['coppie'] > 0)
        ok(f"nessuno scalino dove può arrivare un'auto: al massimo {f['scalino']*100:.1f} cm in 10 cm", f['scalino'] < .08); print(f"     oltre la barriera {f['vista']} punti su {f['N']*69} con più di 15 cm di salto in 10 cm")
        if '--guida' in sys.argv:
            await g.evaluate(PASSA); print('--- CURVONE FINALE a velocità costante, interno (-), centro, esterno (+)'); R = {}
            for v in (100, 110, 120):
                for l in (-3, 0, 3): R[v, l] = await g.evaluate("a=>__passa(...a)", [1725, 1995, v/3.6, l, {'cMax': 400}]); print(f'{v:4} km/h lato {l:3}', R[v, l])
            ok('a 100 km/h si tiene in tutte le corsie', all(R[100, l]['fuori'] < 7 for l in (-3, 0, 3)))
            print('--- GIRI')
            for nome, par in (('di serie', {}), ('260 cv circa', {'cMax': 320}), ('800 cv circa', {'cMax': 1000, 'rFin': 2.6})):
                r = await g.evaluate(GIRI, ['onda', .9, par]); print(f'{nome:14}', r); ok(f'{nome}: giri validi', len(r['giri']) > 0 and all(x[1] for x in r['giri']) and not r['nan'])
        print('ERRORI', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA SISTEMARE {ko}'); await b.close()
asyncio.run(main())
