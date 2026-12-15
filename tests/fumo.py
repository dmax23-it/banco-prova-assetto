import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""Fumo delle gomme: esce quando strisciano davvero (bloccate, pattinano, traverso), non con ABS, controllo trazione o curva pulita. Misura kW e nuvolette, foto 3D e 2D, tempo di disegno."""
import asyncio
from playwright.async_api import async_playwright
JS = """([o,i,kmh,sec,vista])=>{ const S=__sim,c=S.car; S.setView(vista); S.setMode('pista'); Object.assign(S.P,S.DEF,o); if(o.power){ delete S.P.power; S.mettiPotenza(o.power); } for(const k in S.input) S.input[k]=0; const j=kmh?570:20; Object.assign(c,{x:S.CL[j][0],y:S.CL[j][1],h:Math.atan2(S.TAN[j][1],S.TAN[j][0]),r:0,delta:0,phi:0,th:0}); c.vx=S.TAN[j][0]*kmh/3.6; c.vy=S.TAN[j][1]*kmh/3.6; S.PUFF.length=0; S.skids.length=0; S.stato.prevW=null; let kw=0,mx=0,tot=0;
  for(let f=0;f<sec*60;f++){ for(const k in i) S.input[k]=i[k]; for(let n=0;n<4;n++) S.step(1/240); S.addSkids(); S.updateFumo(1/60); S.updateCam(1/60); S.audioFrame(1/60); kw=Math.max(kw,...S.tel.out.map(w=>w.kW)); mx=Math.max(mx,S.PUFF.length); } for(const k in i) S.input[k]=0; return {kw,mx,v:Math.hypot(c.vx,c.vy)*3.6}; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--use-angle=metal', '--enable-gpu', '--mute-audio']); pg = await b.new_page(viewport={'width': 1440, 'height': 860}); errs = []; ko = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and '404' not in m.text else None); await pg.add_init_script('window.__freeze=true'); await pg.goto(PAGE); await pg.wait_for_function('()=>!!window.__sim'); await pg.evaluate("()=>{document.body.classList.add('solo'); dispatchEvent(new Event('resize'))}")
        def ok(n, v): print(('ok  ' if v else 'NO  ')+n); ko.append(n) if not v else None
        PROVE = [('curva pulita', {}, {'left': .12, 'gas': .3}, 70, 1, 0), ('inchiodata con ABS', {}, {'brake': 1}, 110, 1.2, 0), ('partenza con TC', {'power': 300, 'tc': .3}, {'gas': 1}, 0, 1.5, 0), ('inchiodata senza ABS', {'abs': 0, 'brkP': 2}, {'brake': 1}, 110, 1.2, 1), ('pattinata da fermo', {'power': 300, 'tc': 0}, {'gas': 1}, 0, 1.5, 1), ('freno a mano', {}, {'hand': 1, 'left': .4}, 90, 1.1, 1), ('inchiodata dietro', {'abs': 0, 'brkP': 1, 'bias': .45}, {'brake': 1}, 110, 1.2, 1)]
        for nome, o, i, kmh, sec, deve in PROVE:
            for vista in (['ibrida', '2d'] if deve else ['ibrida']):
                r = await pg.evaluate(JS, [o, i, kmh, sec, vista]); await pg.wait_for_timeout(350)
                if deve: await pg.screenshot(path=os.path.join(OUT, f"fumo_{nome.replace(' ', '_')}_{vista}.png"))
            print(f"{nome:24} {r['kw']:5.1f} kW  nuvolette {r['mx']}"); ok('   '+('fuma' if deve else 'niente fumo'), r['mx'] > 15 if deve else r['mx'] == 0)
        r = await pg.evaluate(JS, [{'power': 300, 'tc': 0, 'drive': 'awd'}, {'gas': 1, 'left': 1}, 0, 6, 'ibrida']); await pg.evaluate("()=>{__sim.tel.out.forEach(w=>w.kW=0); for(let i=0;i<500;i++) __sim.updateFumo(1/60)}"); n = await pg.evaluate('()=>__sim.PUFF.length'); print('massimo', r['mx'], 'dopo 8 s', n); ok('mai oltre 600 e poi sparisce', r['mx'] <= 600 and n == 0)
        # costo: 600 nuvolette grandi (il massimo) contro nessuna, gioco in tempo reale
        for vista in ('ibrida', '2d'):
            q = await pg.evaluate("""async v=>{ __sim.setView(v); __sim.setMode('pista'); const c=__sim.car,R=[]; for(const n of [0,600]){ window.__freeze=true; await new Promise(r=>setTimeout(r,150)); __sim.PUFF.length=0; for(let i=0;i<n;i++) __sim.PUFF.push([c.x+(i%20)-10,c.y+(i/20|0)-8,1,0,0,0,5,60,1,2.2,.9]);
              let k=0,t0=performance.now(); window.__freeze=false; await new Promise(r=>{ const f=()=>{ k++; performance.now()-t0<2000?requestAnimationFrame(f):r(); }; requestAnimationFrame(f); }); R.push(Math.round(k/2)); window.__freeze=true; await new Promise(r=>setTimeout(r,150)); } return R; }""", vista)
            print(f'{vista}: fotogrammi al secondo senza fumo {q[0]}, col massimo {q[1]}'); ok('   resta fluido', q[1] >= .9*q[0])
        print('ERR', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA SISTEMARE {ko}'); await b.close()
asyncio.run(main())
