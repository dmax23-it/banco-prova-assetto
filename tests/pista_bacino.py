import os, sys, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE
"""La pista "Bacino Arido". Da sola controlla la FORMA (nessuna guida): lunghezza, larghezza, dislivello, discesa dell'Apribottiglie, pezzi che non si toccano, scalini nel terreno.
Con --guida aggiunge le prove: colle a velocità crescenti, Apribottiglie in tre corsie e giri completi con tre potenze.
Uso: .venv/bin/python tests/pista_bacino.py [--guida]"""
import asyncio
from playwright.async_api import async_playwright
QUI = os.path.dirname(os.path.abspath(__file__))
PASSA = re.search(r'\nJS = """(.*?)"""', open(os.path.join(QUI, 'pista_parabolica.py')).read(), re.S).group(1)      # __passa(da, a, velocità, lato, parametri): la stessa della Parabolica
GIRI = re.search(r'GIRI = """(.*?)"""', open(os.path.join(QUI, 'pista_dossi_e_terra.py')).read(), re.S).group(1)
FORMA = """()=>{ const S=__sim, N=S.N, C=S.CL, T=S.TAN, alt=(i,l=0)=>S.Hm(C[i][0]-T[i][1]*l,C[i][1]+T[i][0]*l), H=C.map((_,i)=>alt(i));
  let giu=0,dove=0,su=0; for(let i=0;i<N;i++){ const p=(H[(i+3)%N]-H[(i-3+N)%N])/6; if(p<giu){giu=p;dove=i;} su=Math.max(su,p); }
  let asf=0,n=0; for(let i=0;i<N;i+=5) for(const l of [-8.6,0,8.6]){ n++; if(S.terrainAt(C[i][0]-T[i][1]*l,C[i][1]+T[i][0]*l)===0) asf++; }
  let vicini=1e9; for(let i=0;i<N;i+=2) for(let j=i+150;j<N;j+=2) if(N-j+i>=150) vicini=Math.min(vicini,Math.hypot(C[i][0]-C[j][0],C[i][1]-C[j][1]));
  let scalino=0, vista=0; for(let i=0;i<N;i++) for(let l=-34;l<=34;l+=1){ const x=C[i][0]-T[i][1]*l,y=C[i][1]+T[i][0]*l; const a=S.Hm(x,y), d=Math.max(Math.abs(S.Hm(x+.1,y)-a),Math.abs(S.Hm(x,y+.1)-a)); if(S.terrainAt(x,y)===4){ if(d>.15) vista++; } /* 4 = oltre la barriera: si vede ma non ci si arriva */ else scalino=Math.max(scalino,d); }
  return {N,asf:asf/n,disl:Math.max(...H)-Math.min(...H),cima:H.indexOf(Math.max(...H)),giu,dove,su,vicini,scalino,vista,chiude:Math.hypot(C[N-1][0]-C[0][0],C[N-1][1]-C[0][1]),quota:Math.abs(H[N-1]-H[0])}; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); g = await b.new_page(); errs = []; ko = []; g.on('pageerror', lambda e: errs.append(str(e))); await g.add_init_script('window.__freeze=true')
        def ok(n, v): print(('ok  ' if v else 'NO  ')+n); ko.append(n) if not v else None
        await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); await g.evaluate("()=>{__sim.setView('2d'); __sim.cambiaPista('bacino')}")
        f = await g.evaluate(FORMA)
        ok(f"giro di {f['N']} m, chiuso (ultimo metro a {f['chiude']:.2f} m, quota {f['quota']*100:.1f} cm)", 3560 < f['N'] < 3610 and f['chiude'] < 1.5 and f['quota'] < .15)
        ok(f"asfalto largo 18 m nel {f['asf']*100:.1f}% dei punti", f['asf'] > .995); ok(f"dislivello {f['disl']:.1f} m, cima al metro {f['cima']}", 54 < f['disl'] < 56.5)
        ok(f"discesa massima {-f['giu']*100:.1f}% al metro {f['dove']} (Apribottiglie), salita massima {f['su']*100:.1f}%", .165 < -f['giu'] < .19 and 2570 < f['dove'] < 2640)
        ok(f"due pezzi di pista mai più vicini di {f['vicini']:.0f} m da centro a centro", f['vicini'] > 2*(9+1.6+10)); ok(f"nessuno scalino dove può arrivare un'auto (ghiaia compresa): in 10 cm la quota cambia al massimo di {f['scalino']*100:.1f} cm", f['scalino'] < .08)
        # resta un metro quadro dietro la barriera interna dell'Apribottiglie: è il centro della curva, dove tutte le sue quote si incontrano. Non si raggiunge e quasi non si vede
        ok(f"oltre la barriera niente spigoli: {f['vista']} punti su {f['N']*69} con più di 15 cm di salto in 10 cm", f['vista'] < 80)
        if '--guida' in sys.argv:
            await g.evaluate(PASSA); passa = lambda *a: g.evaluate("a=>__passa(...a)", list(a)); pot = {'cMax': 1100, 'rFin': 2.4}
            print('--- COLLE CIECO a velocità costante (peso 1 = fermo)'); C = {}
            for v in (120, 140, 160, 180, 200, 220): C[v] = await passa(200, 400, v/3.6, 0, pot); print(f'{v:4} km/h', C[v])
            ok('a 160 km/h resta a terra', C[160]['volo'] == 0)
            print('--- APRIBOTTIGLIE: corsia interna alla prima curva, centro, esterna'); A = {}
            for v in (45, 60, 70):
                for l in (5, 0, -5): A[v, l] = await passa(2500, 2640, v/3.6, l); print(f'{v:4} km/h lato {l:3}', A[v, l])
            ok('a 60 km/h si passa in tutte le corsie', all(A[60, l]['fuori'] < 9 for l in (5, 0, -5)))
            print('--- GIRI')
            for nome, par in (('di serie', {}), ('260 cv circa', {'cMax': 320}), ('800 cv circa', {'cMax': 1000, 'rFin': 2.6})):
                r = await g.evaluate(GIRI, ['bacino', .9, par]); print(f'{nome:14}', r); ok(f'{nome}: giri validi', len(r['giri']) > 0 and all(x[1] for x in r['giri']) and not r['nan'])
        print('ERRORI', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA SISTEMARE {ko}'); await b.close()
asyncio.run(main())
