import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE
"""Passare da una pista all'altra: col mouse, tempi separati, scelta ricordata, memoria della scheda video che non cresce, fluidità."""
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 1440, 'height': 900}, device_scale_factor=2); pg = await ctx.new_page(); errs = []; ko = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        def ok(n, v): print(('ok  ' if v else 'NO  ') + n); ko.append(n) if not v else None
        await pg.goto(PAGE); await pg.wait_for_function('()=>!!window.__sim'); E = pg.evaluate
        vai = lambda k: pg.click(f'#pistaS button[data-k="{k}"]')
        ok('si parte dalla originale', await E("()=>__sim.pista==='originale'"))
        await E("()=>{__sim.laps.push({n:1,time:36,valid:true,setup:1})}"); await vai('dossi'); await pg.wait_for_timeout(300)
        ok('di là, elenco giri vuoto', await E("()=>__sim.laps.length===0&&__sim.best===null&&document.querySelector('#laps .empty')!==null"))
        ok('auto sulla pista nuova', await E("()=>{const S=__sim; return S.pista==='dossi'&&S.N>1000&&S.VPROF.length===S.N&&S.terrainAt(S.car.x,S.car.y)===0;}"))
        await E("()=>{__sim.laps.push({n:1,time:44,valid:true,setup:1})}"); await vai('originale'); ok('tornando, i tempi di prima ci sono', await E("()=>__sim.laps.length===1&&__sim.laps[0].time===36"))
        for m in ['piazzale', 'pista']: await pg.click(f'#mode button[data-m="{m}"]')
        mem = lambda: E("()=>{const i=__sim.G3.R.info.memory; return [i.geometries,i.textures];}")
        await vai('dossi'); await pg.wait_for_timeout(400); m1 = await mem()
        for _ in range(8): await vai('originale'); await pg.wait_for_timeout(150); await vai('dossi'); await pg.wait_for_timeout(150)
        await pg.wait_for_timeout(400); m2 = await mem(); ok(f'memoria video stabile dopo 16 cambi {m1} → {m2}', m1 == m2)
        ms = await E("""async()=>{const r=[]; for(const k of ['originale','dossi','parabolica','bacino','onda','toscana','alzate', 'torture', 'scala', 'vetro', 'guadi', 'serpente', 'dune', 'acquarossa']){const t=performance.now(); __sim.cambiaPista(k); __sim.G3.R.getContext().finish(); r.push(Math.round(performance.now()-t));} return r;}"""); print('     millisecondi per cambiare', ms)
        for k in ['originale', 'dossi', 'parabolica', 'bacino', 'onda', 'toscana', 'alzate', 'torture', 'scala', 'vetro', 'guadi', 'serpente', 'dune', 'acquarossa']:
            for v in ['ibrida', '2d']:
                await E("([k,v])=>{__sim.cambiaPista(k); __sim.setView(v);}", [k, v]); await pg.keyboard.down('w'); await pg.wait_for_timeout(800)
                f = await E("()=>new Promise(r=>{let n=0,t0=0,w=0,p=0; const q=t=>{ if(!t0){t0=p=t;} else {w=Math.max(w,t-p);p=t;n++;} t-t0<2500?requestAnimationFrame(q):r([Math.round(n/(t-t0)*1000),Math.round(w)]); }; requestAnimationFrame(q); })"); await pg.keyboard.up('w')
                ok(f'{k} {v}: {f[0]} immagini al secondo, la più lenta {f[1]} ms', f[0] > 55)
        await E("()=>__sim.setView('ibrida')"); await vai('dossi'); await pg.wait_for_timeout(900); await pg.reload(); await pg.wait_for_function('()=>!!window.__sim'); ok('dopo la ricarica resta la pista scelta', await E("()=>__sim.pista==='dossi'&&__sim.N>1000"))
        print('ERRORI', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA SISTEMARE {ko}'); await b.close()
asyncio.run(main())
