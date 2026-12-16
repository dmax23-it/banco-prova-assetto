import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE
"""Le ruote motrici hanno una velocità propria: pattinano, i giri salgono davvero, il limitatore le ferma, poi riprendono presa. Differenziale e volano contano."""
import asyncio
from playwright.async_api import async_playwright
JS = """([o,i,kmh,sec])=>{ const S=__sim,c=S.car; Object.assign(S.P,S.DEF,o); S.setMode('piazzale'); Object.assign(c,{x:0,y:0,h:0,vx:kmh/3.6}); const q=[]; let finito=true,giriMax=0,sc=0,presa=null,kW=0,limite=0,su=null,prima=false;
  for(let n=0;n<sec*240;n++){ for(const k in S.input) S.input[k]=typeof i[k]==='number'?i[k]:0; if(i.mollaA&&n>i.mollaA*240) S.input.gas=0; S.step(1/240); if(n%4===3) S.audioFrame(1/60);
    const v=Math.hypot(c.vx,c.vy)*3.6, m=Math.max(...S.tras.sc)*3.6; if(!isFinite(v+m)) finito=false; giriMax=Math.max(giriMax,S.tras.giri); sc=Math.max(sc,m); if(m>2) prima=true; if(prima&&presa===null&&S.tras.sc.every(x=>x===0)) presa=[n/240,v]; kW=Math.max(kW,...S.tel.out.map(w=>w.kW)); if(S.tras.giri>S.P.rpmMax-60){ limite+=1/240; su??=n/240; } }
  const r={finito,giriMax,sc,presa,kW,limite,su,v:Math.hypot(c.vx,c.vy)*3.6,rpm:S.stato.rpm,ruote:[...S.tras.sc].map(x=>x*3.6),gira:S.tel.out.map(w=>w.gira*3.6)}; for(const k in S.input) S.input[k]=0; return r; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); g = await b.new_page(); errs = []; ko = []; g.on('pageerror', lambda e: errs.append(str(e))); await g.add_init_script('window.__freeze=true'); await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim')
        def ok(n, v): print(('ok  ' if v else 'NO  ')+n); ko.append(n) if not v else None
        async def f(nome, o={}, i={'gas': 1}, kmh=0, sec=4):
            r = await g.evaluate(JS, [o, i, kmh, sec]); print(f"{nome}: ruote fino a +{r['sc']:.0f} km/h sull'asfalto, giri max {r['giriMax']:.0f}, al limitatore {r['limite']:.2f} s, presa {'a %.0f km/h dopo %.2f s' % (r['presa'][1], r['presa'][0]) if r['presa'] else '–'}, calore {r['kW']:.0f} kW, alla fine {r['v']:.0f} km/h"); ok('   numeri sani e mai fuori giri', r['finito'] and r['giriMax'] < 7300); return r
        N = {'tc': 0, 'muR': 1.1, 'tGrip': 1}                        # grip fisso: qui si prova la meccanica della pattinata, non le gomme di serie
        a = await f('partenza col controllo trazione'); ok('   non pattina', a['sc'] == 0)
        s = await f('partenza senza', N); ok('   pattina, arriva al limitatore e poi riprende presa', s['sc'] > 15 and s['limite'] > .3 and s['presa'])
        e = await f('asfalto scivoloso', {**N, 'surface': .4}); ok('   meno aderenza: pattina più a lungo e va più piano', e['limite'] > s['limite'] and e['v'] < s['v'])
        m = await f('molla il gas dopo 1 s', N, {'gas': 1, 'mollaA': 1}); ok('   chiudendo il gas riprende presa in meno di mezzo secondo', m['presa'] and m['presa'][0] < 1.5)
        v = await f('volano pesante', {**N, 'jMot': .4}); ok('   il motore sale di giri più lentamente', v['su'] is None or v['su'] > s['su'])
        t = await f('300 kW', {**N, 'cMax': 494}); i = await f('300 kW integrale', {**N, 'cMax': 494, 'drive': 'awd'}); ok('   integrale: pattina meno e parte più forte', i['limite'] < t['limite'] and i['v'] > t['v']*1.2)
        C = {**N, 'esc': 0, 'spinGuard': 0}; G = {'gas': 1, 'left': .5}
        d0 = await f('in curva, differenziale aperto', {**C, 'diffL': 0}, G, 45, .6); d1 = await f('in curva, bloccato', {**C, 'diffL': 1}, G, 45, .6); print('   ruote dietro (interna, esterna):', [round(x) for x in d0['ruote'][2:]], 'contro', [round(x) for x in d1['ruote'][2:]])
        ok('   aperto: pattina solo l\'interna; bloccato: girano insieme', d0['ruote'][2] > 15 and d0['ruote'][3] < 1 and abs(d1['ruote'][2]-d1['ruote'][3]) < 3)
        z = await f('testacoda a gas aperto', C, {'gas': 1, 'left': 1}, 60, 4)
        h = await f('freno a mano', {}, {'hand': 1}, 60, .5); ok('   dietro ferme, davanti girano', h['gira'][2] == h['gira'][3] == 0 and h['gira'][0] > 20)
        print('ERR', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA SISTEMARE {ko}'); await b.close()
asyncio.run(main())
