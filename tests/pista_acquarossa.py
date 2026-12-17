import os, sys, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE
"""La pista "Acqua Rossa". Da sola controlla la FORMA (nessuna guida): lunghezza, larghezza, quote, pezzi vicini, scalini, e quanto sono forti le frenate.
Con --guida aggiunge i punti critici a velocità costante e i giri LANCIATI con tre potenze (il primo giro, da quasi fermi, non conta).
Uso: .venv/bin/python tests/pista_acquarossa.py [--guida]"""
import asyncio
from playwright.async_api import async_playwright
QUI = os.path.dirname(os.path.abspath(__file__)); prendi = lambda file, nome: re.search(r'\n' + nome + r' = """(.*?)"""', open(os.path.join(QUI, file)).read(), re.S).group(1)
# larghezza di questa pista, e ogni fondo che è strada (non solo asfalto)
FORMA = prendi('pista_bacino.py', 'FORMA').replace('[-8.6,0,8.6]', '[.4-S.HALF,0,S.HALF-.4]').replace('===0) asf++', '!==undefined&&![1,2,3,4].includes(S.terrainAt(C[i][0]-T[i][1]*l,C[i][1]+T[i][0]*l))) asf++');
PASSA = prendi('pista_parabolica.py', 'JS')
GIRI = prendi('pista_dossi_e_terra.py', 'GIRI').replace('n<240*200', 'n<240*720&&S.laps.length<3'); assert 'laps.length<3' in GIRI
# dove la velocità limite scende di più: da quanto a quanto, in quanti metri
FRENATE = """()=>{ const S=__sim,V=S.VPROF,N=S.N,r=[]; for(let i=0;i<N;i++){ if(V[i]<=V[(i-1+N)%N]&&V[i]<V[(i+1)%N]){ let j=i; while(V[(j-1+N)%N]>=V[(j+N)%N]&&i-j<400) j--; const a=V[(j+N)%N]*3.6,b=V[i]*3.6; if(a-b>25) r.push(`metro ${(j+N)%N}→${i}: limite ${a.toFixed(0)}→${b.toFixed(0)} km/h in ${i-j} m`); } } return r; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []; ko = []
        async def pagina():                                        # ogni prova in un browser pulito: la pagina ricorda i cursori di quella prima
            c = await b.new_context(); g = await c.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); await g.add_init_script('window.__freeze=true')
            await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); await g.evaluate("()=>{__sim.setView('2d'); __sim.cambiaPista('acquarossa')}"); return g
        def ok(n, v): print(('ok  ' if v else 'NO  ')+n); ko.append(n) if not v else None
        g = await pagina(); f = await g.evaluate(FORMA)
        ok(f"giro di {f['N']} m, chiuso (ultimo metro a {f['chiude']:.2f} m, quota {f['quota']*100:.1f} cm)", 6985 < f['N'] < 7015 and f['chiude'] < 1.5 and f['quota'] < .15)
        ok(f"asfalto largo 12 m nel {f['asf']*100:.1f}% dei punti", f['asf'] > .995); ok(f"dislivello {f['disl']:.1f} m, salita massima {f['su']*100:.1f}%, discesa {-f['giu']*100:.1f}%", 95 < f['disl'] < 108)
        ok(f"due pezzi di pista mai più vicini di {f['vicini']:.1f} m da centro a centro (ne servono 37)", f['vicini'] > 37)
        ok(f"nessuno scalino dove può arrivare un'auto: al massimo {f['scalino']*100:.1f} cm in 10 cm", f['scalino'] < .08); print(f"     oltre la barriera {f['vista']} punti su {f['N']*69} con più di 15 cm di salto in 10 cm")
        print('--- FRENATE (dal limite di velocità)'); [print('    ', x) for x in await g.evaluate(FRENATE)]
        if '--guida' in sys.argv:
            await g.evaluate(PASSA); R = {}
            for nome, da, a, vv in (('COMPRESSIONE E RAMPA', 930, 1380, (120, 150, 180, 210)), ('DOPPIA SINISTRA', 3700, 4180, (110, 130, 150)), ('ULTIMA VELOCE', 6080, 6300, (150, 180, 210))):
                print('---', nome)
                for v in vv: R[nome, v] = await g.evaluate("a=>__passa(...a)", [da, a, v/3.6, 0, {'cMax': 1000, 'rFin': 2.6}]); print(f'{v:4} km/h', R[nome, v])
            ok('rampa a 150 km/h: si resta in strada', R['COMPRESSIONE E RAMPA', 150]['fuori'] < 6); ok('doppia sinistra a 130 km/h: si resta in strada', R['DOPPIA SINISTRA', 130]['fuori'] < 6)
            print('--- GIRI LANCIATI')
            for nome, par in (('di serie', {}), ('260 cv circa', {'cMax': 320}), ('800 cv circa', {'cMax': 1000, 'rFin': 2.6})):
                q = await pagina(); tutti = []
                for fr in (.9, .95, 1.0):
                    r = await q.evaluate(GIRI, ['acquarossa', fr, par]); l = r['giri'][::-1][1:]; tutti += [x[0] for x in l if x[1]]; print(f'{nome:14} ritmo {fr:.2f}', l, 'punta', r['vmax'], 'carico max', r['caricoMax'], 'voli', r['voli'])
                    if fr == .9: ok(f'{nome}: giri validi al 90%', len(l) > 0 and all(x[1] for x in l) and not r['nan'])
                print(f'{nome:14} MIGLIORE {min(tutti) if tutti else None}'); await q.context.close()
        print('ERRORI', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA SISTEMARE {ko}'); await b.close()
asyncio.run(main())
