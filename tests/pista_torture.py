import os, sys, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE
"""La pista "Sala Torture". Da sola controlla la FORMA (nessuna guida): lunghezza, larghezza, quote, pezzi vicini, scalini, e quanto sono forti le frenate.
Con --guida aggiunge ogni ostacolo a velocità costante (salto, terra, strada rotta, compressione, slalom, crepe, parabolica) e i giri LANCIATI con tre potenze (il primo giro, da quasi fermi, non conta).
Uso: .venv/bin/python tests/pista_torture.py [--guida]"""
import asyncio
from playwright.async_api import async_playwright
QUI = os.path.dirname(os.path.abspath(__file__)); prendi = lambda file, nome: re.search(r'\n' + nome + r' = """(.*?)"""', open(os.path.join(QUI, file)).read(), re.S).group(1)
FORMA = prendi('pista_bacino.py', 'FORMA'); PASSA = prendi('pista_parabolica.py', 'JS')
GIRI = prendi('pista_dossi_e_terra.py', 'GIRI').replace('n<240*200', 'n<240*400&&S.laps.length<3'); assert 'laps.length<3' in GIRI
# dove la velocità limite scende di più: da quanto a quanto, in quanti metri
FRENATE = """()=>{ const S=__sim,V=S.VPROF,N=S.N,r=[]; for(let i=0;i<N;i++){ if(V[i]<=V[(i-1+N)%N]&&V[i]<V[(i+1)%N]){ let j=i; while(V[(j-1+N)%N]>=V[(j+N)%N]&&i-j<400) j--; const a=V[(j+N)%N]*3.6,b=V[i]*3.6; if(a-b>25) r.push(`metro ${(j+N)%N}→${i}: limite ${a.toFixed(0)}→${b.toFixed(0)} km/h in ${i-j} m`); } } return r; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []; ko = []
        async def pagina():                                        # ogni prova in un browser pulito: la pagina ricorda i cursori di quella prima
            c = await b.new_context(); g = await c.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); await g.add_init_script('window.__freeze=true')
            await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); await g.evaluate("()=>{__sim.setView('2d'); __sim.cambiaPista('torture')}"); return g
        def ok(n, v): print(('ok  ' if v else 'NO  ')+n); ko.append(n) if not v else None
        g = await pagina(); f = await g.evaluate(FORMA)
        ok(f"giro di {f['N']} m, chiuso (ultimo metro a {f['chiude']:.2f} m, quota {f['quota']*100:.1f} cm)", 3240 < f['N'] < 3270 and f['chiude'] < 1.5 and f['quota'] < .15)
        ok(f"asfalto nell'{f['asf']*100:.1f}% dei punti: il resto è terra battuta (365 m su 3254)", .87 < f['asf'] < .90); ok(f"dislivello {f['disl']:.1f} m, salita massima {f['su']*100:.1f}%, discesa {-f['giu']*100:.1f}%", 28 < f['disl'] < 36)
        ok(f"due pezzi di pista mai più vicini di {f['vicini']:.1f} m da centro a centro (ne servono 49)", f['vicini'] > 49)
        ok(f"nessuno scalino dove può arrivare un'auto: al massimo {f['scalino']*100:.1f} cm in 10 cm", f['scalino'] < .08); print(f"     oltre la barriera {f['vista']} punti su {f['N']*69} con più di 15 cm di salto in 10 cm")
        print('--- FRENATE (dal limite di velocità)'); [print('    ', x) for x in await g.evaluate(FRENATE)]
        if '--guida' in sys.argv:
            await g.evaluate(PASSA); R = {}
            for nome, da, a, vv in (('SALTO', 60, 695, (100, 120, 140, 160, 180)), ('CONCHE E TERRA', 780, 1193, (45, 60)), ('STRADA ROTTA', 1208, 1402, (60, 100)), ('COMPRESSIONE', 1516, 1741, (60, 90)), ('SLALOM', 1736, 1989, (60, 80)),
                                    ('CIECA E STRINGE', 1979, 2286, (50, 70)), ('CREPE', 2286, 2426, (80, 140)), ('PARABOLICA', 2426, 3144, (140, 180, 220))):
                print('---', nome)
                for v in vv: R[nome, v] = await g.evaluate("a=>__passa(...a)", [da, a, v/3.6, 0, {'cMax': 1100, 'rFin': 2.4}]); print(f'{v:4} km/h', R[nome, v])
            ok('salto: a 100 km/h le ruote restano a terra, a 160 si vola', R['SALTO', 100]['volo'] == 0 and R['SALTO', 160]['volo'] > 1); ok('dopo il volo a 180 si atterra dritti', R['SALTO', 180]['deriva'] < 5 and R['SALTO', 180]['fuori'] < 3)
            ok('tutti gli ostacoli si passano senza uscire', all(r['fuori'] < 8 for r in R.values())); ok('crepe e strada rotta staccano le ruote da terra', R['CREPE', 80]['ruotaMin'] == 0 and R['STRADA ROTTA', 60]['ruotaMin'] == 0)
            print('--- GIRI LANCIATI')
            for nome, par in (('di serie', {}), ('260 cv circa', {'cMax': 320}), ('800 cv circa', {'cMax': 1000, 'rFin': 2.6})):
                q = await pagina(); tutti = []
                for fr in (.9, .95, 1.0):
                    r = await q.evaluate(GIRI, ['torture', fr, par]); l = r['giri'][::-1][1:]; tutti += [x[0] for x in l if x[1]]; print(f'{nome:14} ritmo {fr:.2f}', l, 'punta', r['vmax'], 'carico max', r['caricoMax'], 'voli', r['voli'])
                    if fr == .9: ok(f'{nome}: giri validi al 90%', len(l) > 0 and all(x[1] for x in l) and not r['nan'])
                print(f'{nome:14} MIGLIORE {min(tutti) if tutti else None}'); await q.context.close()
        print('ERRORI', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA SISTEMARE {ko}'); await b.close()
asyncio.run(main())
