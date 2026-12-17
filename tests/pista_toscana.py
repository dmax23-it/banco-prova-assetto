import os, sys, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE
"""La pista "Il Muggito". Da sola controlla la FORMA (nessuna guida): lunghezza, larghezza, quote, pezzi vicini, scalini.
Con --guida aggiunge giri completi con tre potenze e il curvone finale a velocità costante.
Uso: .venv/bin/python tests/pista_toscana.py [--guida]"""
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
        await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); await g.evaluate("()=>{__sim.setView('2d'); __sim.cambiaPista('toscana')}")
        f = await g.evaluate(FORMA)
        ok(f"giro di {f['N']} m, chiuso (ultimo metro a {f['chiude']:.2f} m, quota {f['quota']*100:.1f} cm)", 5225 < f['N'] < 5255 and f['chiude'] < 1.5 and f['quota'] < .15)
        ok(f"asfalto largo 12 m nel {f['asf']*100:.1f}% dei punti", f['asf'] > .995); ok(f"dislivello {f['disl']:.1f} m, salita massima {f['su']*100:.1f}%, discesa {-f['giu']*100:.1f}%", 41 < f['disl'] < 44)
        ok(f"due pezzi di pista mai più vicini di {f['vicini']:.1f} m da centro a centro; barriera in mezzo in {f['muro']} casi su {f['coppie']}", f['vicini'] > 57 and f['muro'] == f['coppie'])
        ok(f"nessuno scalino dove può arrivare un'auto: al massimo {f['scalino']*100:.1f} cm in 10 cm", f['scalino'] < .08); print(f"     oltre la barriera {f['vista']} punti su {f['N']*69} con più di 15 cm di salto in 10 cm")
        if '--guida' in sys.argv:
            await g.evaluate(PASSA); print('--- SCOLLINAMENTO sul rettilineo'); R = {}
            for v in (150, 200, 250): R[v] = await g.evaluate("a=>__passa(...a)", [150, 520, v/3.6, 0, {'cMax': 1000, 'rFin': 2.6}]); print(f'{v:4} km/h', R[v])
            ok('fino a 200 km/h le ruote restano a terra', all(R[v]['volo'] == 0 for v in (150, 200)))
            print('--- ARRABBIATA 1 e 2, velocità costante')
            for v in (90, 100, 110): R[v] = await g.evaluate("a=>__passa(...a)", [2290, 2780, v/3.6, 0, {'cMax': 600}]); print(f'{v:4} km/h', R[v])
            ok('a 90 km/h si resta sulla strada', R[90]['fuori'] < 6)
            print('--- GIRI')
            for nome, par in (('di serie', {}), ('260 cv circa', {'cMax': 320}), ('800 cv circa', {'cMax': 1000, 'rFin': 2.6})):
                r = await g.evaluate(GIRI, ['toscana', .9, par]); print(f'{nome:14}', r); ok(f'{nome}: giri validi', len(r['giri']) > 0 and all(x[1] for x in r['giri']) and not r['nan'])
        print('ERRORI', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA SISTEMARE {ko}'); await b.close()
asyncio.run(main())
