import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""Freni: potenza e ripartizione decidono SE e QUALI ruote si bloccano; l'ABS lo impedisce. Integrale: la coppia va dove dice il cursore.
Frenate sul piazzale da 100 km/h, piena ripresa da fermo, ruote sterzate."""
import asyncio
from playwright.async_api import async_playwright
JS = """([o,i,kmh,sec])=>{ const S=__sim,c=S.car; S.setMode('piazzale'); Object.assign(S.P,S.DEF,o); if(o.power){ delete S.P.power; S.mettiPotenza(o.power); } for(const k in S.input) S.input[k]=0; for(let n=0;n<480;n++) S.step(1/240);
  Object.assign(c,{x:0,y:0,h:0,vx:kmh/3.6,vy:0,r:0,delta:0,phi:0,th:0,dphi:0,dth:0}); const R={ant:null,post:null,abs:0,gmax:0,beta:0,nan:false,fF:0,fR:0,metri:null};
  for(let n=0;n<sec*240;n++){ const t=n/240; for(const k in i) S.input[k]=i[k]*Math.min(1,t/0.3); S.step(1/240); const w=S.tel.out,v=Math.hypot(c.vx,c.vy);
    if(v>3){ if(R.ant==null&&Math.max(w[0].blocco,w[1].blocco)>.9) R.ant=+t.toFixed(2); if(R.post==null&&Math.max(w[2].blocco,w[3].blocco)>.9) R.post=+t.toFixed(2); R.beta=Math.max(R.beta,Math.abs(Math.atan2(c.vy,c.vx)-c.h)*57.3); }
    if(S.stato.simT-S.aidT.abs<.005) R.abs++; R.gmax=Math.max(R.gmax,-S.tel.ax/9.81); if(n===60){ R.fF=w[0].cx+w[1].cx; R.fR=w[2].cx+w[3].cx; } if(!isFinite(c.x+c.vx+c.r)) R.nan=true;
    if(R.metri==null&&v<.5&&kmh>5) R.metri=+Math.hypot(c.x,c.y).toFixed(1); if(t<=1) R.y1=+c.y.toFixed(2); if(R.metri!=null) break; } if(0){ R.y1=+c.y.toFixed(2); } for(const k in S.input) S.input[k]=0; R.abs=+(R.abs/240).toFixed(2); R.v=+(Math.hypot(c.vx,c.vy)*3.6).toFixed(0); return R; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); errs = []; ko = []; pg.on('pageerror', lambda e: errs.append(str(e))); await pg.add_init_script('window.__freeze=true'); await pg.goto(PAGE); await pg.wait_for_function('()=>!!window.__sim')
        def ok(n, v): print(('ok  ' if v else 'NO  ')+n); ko.append(n) if not v else None
        async def f(nome, o, i={'brake': 1}, kmh=100, sec=6):
            r = await pg.evaluate(JS, [o, i, kmh, sec]); print(f"{nome:46} {r['metri']} m  max {r['gmax']:.2f} g  blocco ant {r['ant']} post {r['post']}  ABS {r['abs']} s  traverso {r['beta']:.0f}°  a 1 s di lato {r['y1']} m"); ok('   nessun NaN', not r['nan']); return r
        for nome, st in [('Arcade', {}), ('Simulazione', {'muF': 1.10, 'muR': 1.10, 'loadSens': .15, 'tSlide': .7, 'tDrop': 12, 'steerFade': 12, 'wtScale': 1, 'spinGuard': 0})]:
            print('---', nome); D = {**st}
            s = await f('ABS, 1,2 g', D); s2 = await f('ABS, 2 g', {**D, 'brkP': 2}); n = await f('senza ABS, 0,8 g', {**D, 'abs': 0, 'brkP': .8}); m = await f('senza ABS, 1,2 g (di serie)', {**D, 'abs': 0})
            a = await f('senza ABS, 2 g, 80% davanti', {**D, 'abs': 0, 'brkP': 2, 'bias': .8}); d = await f('senza ABS, 1 g, 45% davanti', {**D, 'abs': 0, 'brkP': 1.0, 'bias': .45}, {'brake': 1, 'left': .08})
            ok('con ABS nessuna ruota bloccata, anche a 2 g', all(x['ant'] is None and x['post'] is None and x['abs'] > 1 for x in (s, s2))); ok('freni deboli: niente blocco', n['ant'] is None and n['post'] is None)
            ok('tanta frenata davanti: bloccano prima quelle davanti e l\'auto resta dritta', a['ant'] is not None and (a['post'] is None or a['ant'] <= a['post']) and a['beta'] < 5); ok('tanta frenata dietro: bloccano solo o prima quelle dietro', d['post'] is not None and (d['ant'] is None or d['post'] < d['ant'])); ok('e il retro parte', d['beta'] > 12)
            ok('l\'ABS si ferma prima della ruota bloccata', s2['metri'] < a['metri'])
            x = await f('sterzo a 2 g con ABS', {**D, 'brkP': 2, 'abs': 1, 'bias': .8}, {'brake': 1, 'left': .6}, 100, 2); y = await f('sterzo a 2 g senza ABS', {**D, 'brkP': 2, 'abs': 0, 'bias': .8}, {'brake': 1, 'left': .6}, 100, 2); ok('con le ruote davanti bloccate non si sterza', x['y1'] > 2*max(.01, y['y1']))
        print('--- Stima scritta nel pannello')
        for o in [{'abs': 0}, {'abs': 0, 'bias': .8, 'brkP': 2}, {'abs': 0, 'bias': .5}, {'abs': 0, 'surface': .7, 'brkP': .9}]:
            q = await pg.evaluate("async o=>{const m=await import('./js/parametri.js'); Object.assign(m.P,m.DEF,o); return m.bloccaggio()}", o); sogl = {}
            for k in range(8, 52):
                r = await pg.evaluate(JS, [{**o, 'brkP': k/20}, {'brake': 1}, 100, 1.2])
                for z in ('ant', 'post'):
                    if r[z] is not None: sogl.setdefault(z, k/20)
                if len(sogl): break
            vera = 'ant' if 'ant' in sogl else 'post'; st_ = 'ant' if q['ant'] <= q['post'] else 'post'; print(o, 'stima', {k: round(v, 2) if v else None for k, v in q.items()}, 'misura', sogl); ok('   stima entro 0,15 g e assale giusto', abs(min(v for v in q.values() if v)-min(sogl.values())) <= .15 and (vera == st_ or abs((q['ant'] or 9)-(q['post'] or 9)) < .1))
        print('--- Integrale')
        for q in [0, .3, .5, 1]:
            r = await pg.evaluate(JS, [{'drive': 'awd', 'awdF': q, 'tc': 0, 'power': 60}, {'gas': 1}, 40, 1]); v = r['fF']/(r['fF']+r['fR']); print(f'cursore {q:.0%} davanti → misurato {v:.0%}'); ok('   ripartizione giusta', abs(v-q) < .06)
        for dr, o in [('posteriore', {'drive': 'rwd'}), ('integrale 40/60', {'drive': 'awd', 'awdF': .4}), ('integrale 60/40', {'drive': 'awd', 'awdF': .6}), ('anteriore', {'drive': 'fwd'})]:
            r = await pg.evaluate(JS, [{**o, 'power': 300, 'tc': 0}, {'gas': 1}, 0, 3]); print(f"300 kW, 3 s da fermo, {dr}: {r['v']} km/h")
        print('ERR', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA SISTEMARE {ko}'); await b.close()
asyncio.run(main())
