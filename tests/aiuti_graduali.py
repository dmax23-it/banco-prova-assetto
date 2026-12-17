import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, ROOT
"""Controllo trazione ed ESP livello per livello: quanto lasciano pattinare e derapare? Salendo di livello l'auto deve essere sempre più tenuta, senza salti.
Tutto il resto è di serie. Le manovre sono quelle del collaudo (tests/collaudo.js), quindi col pilota dai riflessi umani.
Uso: aiuti_graduali.py [tc|esc|vicini]"""
import asyncio
from playwright.async_api import async_playwright
LIV = [0, .05, .1, .15, .2, .3, .45, .6, 1]
MISURE = """()=>{ const C=__c,S=C.S,c=C.c;
 /* scivolamento delle ruote motrici (km/h in più dell'asfalto) a gas spalancato: massimo e valore medio tra 0,5 e 2 s */
 C.pattina=(st,kmh,q)=>{ C.prepara('piazzale',q); if(kmh){ C.lancia(kmh); for(let i=0;i<C.HZ;i++){ C.tieni(kmh,st); C.passo(); } } let mx=0,me=0,n=0,b=0,spia=0; const x0=c.x,y0=c.y; let t50=null;
  for(let i=0;i<3*C.HZ;i++){ C.comandi(st,1,0,0,true); C.passo(); const v=Math.max(...S.tel.out.map(o=>Math.abs(o.sc||0)))*3.6; mx=Math.max(mx,v); if(i>.5*C.HZ&&i<2*C.HZ){me+=v;n++;} b=Math.max(b,Math.abs(C.beta())); if(S.stato.simT-S.aidT.tc<.005) spia++; if(t50===null&&C.kmh()>50) t50=i/C.HZ; } C.zero();
  return {max:C.arr(mx,1),medio:C.arr(me/n,1),traverso:C.arr(b,1),spia:C.arr(spia/(3*C.HZ)*100,0),t50:C.arr(t50)}; }; }"""
async def main():
    cosa = sys.argv[1] if len(sys.argv) > 1 else 'tutto'; ko = []
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--mute-audio']); pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(PAGE); await pg.wait_for_function('()=>!!window.__sim'); await pg.evaluate('()=>{window.__freeze=true}')
        await pg.evaluate(open(os.path.join(ROOT, 'tests', 'collaudo.js')).read()); await pg.evaluate(MISURE); ev = pg.evaluate
        def ok(n, v): print(('ok  ' if v else 'NO  ')+n); ko.append(n) if not v else None
        if cosa in ('tutto', 'tc'):
            print('CONTROLLO TRAZIONE  (110 kW, poi 250 kW)'); R = {}
            for kw in (None, 250):
                for t in LIV:
                    q = json.dumps({'tc': t, **({'kW': kw} if kw else {})})
                    a = await ev(f'()=>__c.pattina(0,0,{q})'); c = await ev(f'()=>__c.pattina(.6,40,{q})'); d = await ev(f'()=>__c.driftMedio({q})'); R[kw, t] = (a, c, d)
                    print(f"{'250 kW' if kw else 'serie '} {t*100:4.0f}%  partenza: max {a['max']:5} medio {a['medio']:5} km/h, 0-50 in {a['t50']} s, spia {a['spia']}% | gas in curva: max {c['max']:5} medio {c['medio']:5} km/h, traverso {c['traverso']:5}°, spia {c['spia']}% | drift {d['secondi_tenuto']} s, testacoda {d['testacoda_su_9']}/9")
            for kw in (None, 250):
                for i, n in ((0, 'partenza'), (1, 'curva')):
                    v = [R[kw, t][i]['max'] for t in LIV]; ok(f'{kw or "serie"} {n}: più livello, meno pattinata {v}', all(y <= x+1 for x, y in zip(v, v[1:])))
                    ok(f'{kw or "serie"} {n}: al 5, 10 e 15% si sgomma, dal 45% no', min(v[1:4]) > 4 and max(v[6:]) < .5)
        if cosa in ('tutto', 'vicini'):
            print('TRAZIONE, LIVELLI VICINI  (km/h dopo 3 s di gas in curva; tremolio = inversioni della spinta al secondo)'); L = await ev(open(os.path.join(ROOT, 'tests', 'aiuti_livelli.js')).read())
            for dr, kw in dict.fromkeys((x['drive'], x['kW']) for x in L):
                g = [x for x in L if (x['drive'], x['kW']) == (dr, kw)]; n = f"{dr} {kw or 'serie'}"
                for k in ('curva60', 'curva40'): v = [x[k] for x in g]; ok(f'{n}, {k}: nessun livello esce più piano sia di spento sia del 60% {v}', min(v) >= min(v[0], v[-1])-5)
                for k in ('trav_asciutto', 'trav_bagnato'): v = [x[k] for x in g]; ok(f'{n}, {k}: dal 40% il retro non parte più che al 60% {v}', max(v[7:]) <= v[-1]+4)
                v = [max(x['trema_curva'][0], x['trema_via'][0]) for x in g]; ok(f'{n}: la spinta non trema {v}', max(v) <= 6)
        if cosa in ('tutto', 'esc'):
            print('ESP  (controllo trazione spento)'); E = []
            for e in LIV:
                q = json.dumps({'esc': e, 'tc': 0}); d = await ev(f'()=>__c.driftMedio({q})'); r = await ev(f'()=>__c.riprendi([60,80,100,120],{q})'); z = await ev(f"()=>__c.riprendi([80,100,120],{json.dumps({'esc': e, 'tc': 0, 'csAssist': 0, 'spinGuard': 0, 'surface': .7})})"); E.append((d, r, z))
                print(f"{e*100:4.0f}%  drift {d['secondi_tenuto']} s (da {d['peggiore']} a {d['migliore']}), traverso max {d['traverso_max_medio']}°, testacoda {d['testacoda_su_9']}/9 | via il gas in curva: parte {r['parte_su_100']}%, testacoda {r['testacoda_su_100']}% | bagnato senza altri aiuti: parte {z['parte_su_100']}%, testacoda {z['testacoda_su_100']}%")
            v = [x[0]['secondi_tenuto'] for x in E]; ok(f'più livello, meno drift {v}', all(y <= x+.5 for x, y in zip(v, v[1:]))); ok('al 5 e 10% il drift resta quasi come da spento', min(v[1:3]) > .8*v[0])
            w = [x[2]['testacoda_su_100'] for x in E]; ok(f'salendo, meno testacoda sul bagnato {w}', all(y <= x+4 for x, y in zip(w, w[1:])) and w[-1] < w[0])
        print('ERR', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA SISTEMARE {ko}'); await b.close()
asyncio.run(main())
