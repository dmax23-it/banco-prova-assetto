import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE
"""Ackermann: la ruota interna sterza più dell'esterna. Sul piazzale piatto:
- piano e stretto (10 km/h, sterzo a fondo): a 100% le due ruote davanti devono avere la stessa deriva, quindi strisciare il meno possibile
- colpo di sterzo a 30, 60 e 90 km/h: quanto gira l'auto dopo 0,05 s, 0,15 s e 1 s
- tenuta massima di lato a 60 km/h. Destra e sinistra devono essere uguali
Uso: .venv/bin/python tests/ackermann.py"""
import asyncio
from playwright.async_api import async_playwright
JS = """par=>{ const S=__sim, I=S.input, c=S.car, o={}; window.__freeze=true; S.setView('2d');
  const via=(v,q={})=>{ Object.assign(S.P,S.DEF,{csAssist:0,spinGuard:0},par,q); S.setMode('piazzale'); for(const k in I) I[k]=0; c.vx=v*Math.cos(c.h); c.vy=v*Math.sin(c.h); for(let i=0;i<60;i++) S.step(1/240); };
  const tieni=v=>{ I.gas=Math.max(0,Math.min(1,(v-Math.hypot(c.vx,c.vy))*0.6)); };
  via(2.8); I.left=1; let d=[0,0], kW=0; for(let i=0;i<240*4;i++){ tieni(2.8); S.step(1/240); if(i>480){ d[0]+=S.tel.out[0].alpha*57.3/480; d[1]+=S.tel.out[1].alpha*57.3/480; } } o.deriva=d;
  o.scatto={}; for(const [v,st] of [[8.3,.5],[16.7,.3],[25,.15],[25,.5]]){ via(v); I.left=st; const r=[]; for(let i=1;i<=240;i++){ S.step(1/240); if(i===12||i===36||i===240) r.push(c.r*57.3); } o.scatto[Math.round(v*3.6)+' km/h, sterzo '+st*100+'%']=r; }
  for(const l of ['left','right']){ via(16.7); let m=0, best=0; for(let i=0;i<240*14;i++){ I[l]=i/(240*14); tieni(16.7); S.step(1/240); m=m*.98+Math.abs(S.tel.ay)/9.81*.02; if(i>240&&Math.abs(Math.atan2(S.tel.vy,S.tel.vx))<.25) best=Math.max(best,m); } o[l]=best; }
  return o; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); g = await b.new_page(); errs = []; g.on('pageerror', lambda e: errs.append(str(e)))
        await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); R = {}
        for a in (-0.5, 0, 0.3, 0.6, 1, 1.5):
            r = R[a] = await g.evaluate(JS, {'ack': a}); print(f"Ackermann {a*100:4.0f}%  tenuta {r['left']:.3f} g   a 10 km/h deriva interna {r['deriva'][0]:+.1f}° esterna {r['deriva'][1]:+.1f}°")
            for k, v in r['scatto'].items(): print(f"      {k:26s} gira a 0,05 s {v[0]:5.1f}  0,15 s {v[1]:5.1f}  1 s {v[2]:5.1f} °/s")
        male = []; diff = lambda a: abs(R[a]['deriva'][0]-R[a]['deriva'][1])
        def ok(n, v): print('ok ' if v else 'NO ', n); male.append(n) if not v else None
        ok('destra uguale a sinistra', all(abs(r['left']-r['right']) < .01 for r in R.values())); ok('a 100% le ruote davanti strisciano uguale a passo d\'uomo', diff(1) < .6 and diff(1) < diff(.6) < diff(0))
        ok('nessun errore in pagina', not errs); print('RISULTATO:', 'DA SISTEMARE ' + str(male) if male else 'A POSTO'); await b.close()
asyncio.run(main())
