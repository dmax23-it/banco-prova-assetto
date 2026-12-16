import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE
"""Camber e convergenza: cosa cambia davvero muovendo i cursori, sul piazzale piatto.
- dritto: l'auto non deve tirare da una parte; quanto frena la convergenza a 100 km/h in folle; spazio di frenata da 100 km/h
- curva: massima accelerazione laterale (gira sempre più stretto a 60 km/h), destra uguale a sinistra
- equilibrio: differenza di deriva davanti-dietro vicino al limite (+ = sottosterzo)
Uso: .venv/bin/python tests/camber_convergenza.py"""
import asyncio
from playwright.async_api import async_playwright
JS = """()=>{ const S=__sim, I=S.input; window.__freeze=true; S.setView('2d');
  const via=v=>{ S.setMode('piazzale'); for(const k in I) I[k]=0; S.car.vx=v*Math.cos(S.car.h); S.car.vy=v*Math.sin(S.car.h); };
  const vel=()=>Math.hypot(S.car.vx,S.car.vy);
  window.__misura=par=>{ Object.assign(S.P,S.DEF,{csAssist:0,spinGuard:0,fMot:0},par); const o={};
    via(27.78); const h0=S.car.h, x0=S.car.x, y0=S.car.y; for(let i=0;i<480;i++) S.step(1/240);
    o.decel=(27.78-vel())/2; const dx=S.car.x-x0, dy=S.car.y-y0; o.storto=Math.abs(-dx*Math.sin(h0)+dy*Math.cos(h0));
    via(27.78); for(let i=0;i<48;i++) S.step(1/240); const a=[S.car.x,S.car.y], v0=vel(); I.brake=1; let n=0; while(vel()>0.5&&n++<3000) S.step(1/240); o.frenata=Math.hypot(S.car.x-a[0],S.car.y-a[1])*27.78**2/v0**2; I.brake=0;
    for(const lato of ['left','right']){ via(16.7); let best=0, bil=0;
      for(let i=0;i<240*14;i++){ I[lato]=i/(240*14); const sp=vel(); I.gas=Math.max(0,Math.min(1,(16.7-sp)*0.6)); S.step(1/240); const t=S.tel, d=k=>(Math.abs(t.out[k].alpha)+Math.abs(t.out[k+1].alpha))/2*57.3;
        o._s=(o._s||0)*0.98+Math.abs(t.ay)/9.81*0.02; if(i>240&&o._s>best&&Math.abs(Math.atan2(t.vy,t.vx))<0.25){ best=o._s; bil=d(0)-d(2); o.camber=t.out.map(w=>+w.camber.toFixed(1)); } }
      o[lato]=best; o['bil_'+lato]=bil; o._s=0; }
    delete o._s; return o; }; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); g = await b.new_page(); errs = []; g.on('pageerror', lambda e: errs.append(str(e)))
        await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); await g.evaluate(JS)
        zero = dict(camF=0, camR=0, convF=0, convR=0); R = {}
        prove = [('come prima (gomma che non sente il camber)', {**zero, 'camS': 0}), ('di serie', {}), ('camber 0', zero)]
        prove += [(f'camber ant. {c:+.1f}', {'camF': c}) for c in (-6, -4.5, -3, 0, 3)] + [(f'camber post. {c:+.1f}', {'camR': c}) for c in (-4.5, -3, 0, 3)]
        prove += [(f'recupero {r:.1f}', {'recF': r, 'recR': r}) for r in (0, 1)] + [(f'conv. ant. {c:+.1f}', {'convF': c}) for c in (-3, -1, 1, 3)] + [(f'conv. post. {c:+.1f}', {'convR': c}) for c in (-3, -1, 1, 3)]
        print(f"{'':44s} lat sx   lat dx   equil.  frenata  rallenta  storto  camber in curva a destra")
        for n, par in prove:
            r = R[n] = await g.evaluate('p=>__misura(p)', par)
            print(f"{n:44s} {r['left']:.3f}g  {r['right']:.3f}g  {r['bil_right']:+5.2f}°  {r['frenata']:5.1f} m  {r['decel']:.2f} m/s² {r['storto']*100:5.1f} cm  {r['camber']}")
        s = R['di serie']; male = []
        def ok(n, v): print('ok ' if v else 'NO ', n); male.append(n) if not v else None
        ok('destra uguale a sinistra', all(abs(r['left']-r['right']) < 0.02 for r in R.values()))
        ok('sul dritto non tira da una parte', all(r['storto'] < 0.05 for r in R.values()))
        ok('la convergenza frena, tanto di più quanto è grande', R['conv. ant. +3.0']['decel'] > R['conv. ant. +1.0']['decel'] > s['decel'])
        ok('camber esagerato allunga la frenata', R['camber ant. -6.0']['frenata'] > s['frenata'] + 0.5)
        ok('camber negativo dietro: più sottosterzo che positivo', R['camber post. -3.0']['bil_right'] > R['camber post. +3.0']['bil_right'])
        ok('nessun errore in pagina', not errs)
        print('RISULTATO:', 'DA SISTEMARE ' + str(male) if male else 'A POSTO'); await b.close()
asyncio.run(main())
