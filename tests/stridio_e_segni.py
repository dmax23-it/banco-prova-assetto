import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""Stridio e segni a terra devono crescere insieme allo slittamento: curva dolce → limite → traverso, frenata leggera → inchiodata, freno a mano.
Per ogni manovra: slittamento massimo, volume e altezza dello stridio (motore spento), nero dei segni. Salva una foto 2D e una 3D delle tracce."""
import asyncio, numpy as np
from playwright.async_api import async_playwright
JS = """([o,i,kmh,sec])=>{ const S=__sim, c=S.car; S.setMode('piazzale'); Object.assign(S.P,{abs:1,tc:0.3},o); S.skids.length=0;
  Object.assign(c,{x:0,y:0,h:0,vx:kmh/3.6,vy:0,r:0,delta:0}); S.stato.prevW=null; for(const k in S.input) S.input[k]=0; S.AE.engine='none'; S.AE.scoppiV=0; const x=[]; let q=0,cu=0,n=0,sl=0;
  for(let f=0;f<sec*60;f++){ const t=f/60; for(const k in i) S.input[k]=i[k]*Math.min(1,t/0.25); if(i.hand) S.input.hand=1;
    for(let s=0;s<4;s++) S.step(1/240); S.addSkids(); S.audioFrame(1/60); S.AE.engine='none'; S.AE.roll=S.AE.kerbRate=0; if(Math.hypot(c.vx,c.vy)<4) break;
    sl=Math.max(sl,...S.tel.out.map(w=>w.slit)); if(t>0.4){ q+=S.AE.sl; cu+=S.AE.slCupo; n++; }
    const u=new Float32Array(800); S.AU.node.onaudioprocess({outputBuffer:{getChannelData:()=>u}}); if(t>0.4) x.push(...u); }
  const k=S.skids.map(s=>s[4]); for(const j in S.input) S.input[j]=0; return {sl,q:q/n,cu:cu/n,x,nero:k.length?k.reduce((a,b)=>a+b)/k.length:0,tratti:k.length}; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script('window.__freeze=true'); await pg.goto(PAGE); await pg.wait_for_function('()=>!!window.__sim'); await pg.evaluate('()=>__sim.audioToggle(true)'); await pg.wait_for_timeout(400)
        sr = await pg.evaluate('()=>{__sim.AU.node.disconnect(); return __sim.AU.ctx.sampleRate}'); V = {}
        for nome, o, i, kmh in [('curva dolce 25%', {}, {'left': .25, 'gas': .3}, 70), ('curva 45%', {}, {'left': .45, 'gas': .3}, 70), ('curva 70%', {}, {'left': .7, 'gas': .3}, 70), ('curva 100%', {}, {'left': 1, 'gas': .3}, 70),
                                ('freno 40%', {}, {'brake': .4}, 100), ('freno 70%', {}, {'brake': .7}, 100), ('inchiodata con ABS', {}, {'brake': 1}, 100), ('inchiodata senza ABS', {'abs': 0}, {'brake': 1}, 100), ('freno a mano', {}, {'hand': 1, 'left': .5}, 80)]:
            r = await pg.evaluate(JS, [o, i, kmh, 1.6]); x = np.array(r['x']); rms = float(x.std()) if len(x) else 0
            f = np.abs(np.fft.rfft(x*np.hanning(len(x)))) if rms else [0]; q = np.fft.rfftfreq(len(x), 1/sr) if rms else [0]; m = (q > 350) & (q < 1300) if rms else None
            hz = int(q[m][np.argmax(f[m])]) if rms > 1e-4 else 0; V[nome] = (max(0, rms-.015), r['nero'])   # sotto 0,015 sono solo gli scoppiettii del motore in rilascio
            print(f"{nome:22} slittamento {r['sl']:.2f}  stridio {r['q']:.2f}  volume {rms:.4f}  nota {hz:4} Hz  cupo {r['cu']:.2f}  nero {r['nero']:.2f}  ({r['tratti']} tratti)")
        def cresce(n, j): v = [V[a][j] for a in n]; return all(b >= a*0.9-1e-3 for a, b in zip(v, v[1:])) and v[-1] > v[0]
        C = ['curva dolce 25%', 'curva 45%', 'curva 70%', 'curva 100%']; F = ['freno 40%', 'freno 70%', 'inchiodata con ABS', 'inchiodata senza ABS']
        ko = [a for a, v in [('volume in curva', cresce(C, 0)), ('nero in curva', cresce(C, 1)), ('volume in frenata', cresce(F, 0)), ('nero in frenata', cresce(F, 1)), ('freno a mano più nero della curva', V['freno a mano'][1] > V['curva 70%'][1])] if not v]
        print('ERR', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA SISTEMARE {ko}'); await b.close()
asyncio.run(main())
