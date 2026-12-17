import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""Foto della pista "Tre Alzate" nei punti che contano, in 3D, in 2D e dall'alto. Uso: .venv/bin/python tests/screenshot_alzate.py"""
import asyncio
from playwright.async_api import async_playwright
PUNTI = {'partenza': 3, 'sbarra': 250, 'discesa': 370, 'buca': 478, 'critico': 665, 'tornante_largo': 820, 'panca': 930, 'fermo': 1560, 'gomiti1': 1820, 'gomiti2': 1920, 'picchiata': 2090, 'stacco': 2370, 'tirata': 2480, 'ginocchia': 2580, 'blocco': 2750}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 1440, 'height': 900}); errs = []; pg.on('response', lambda r: print('manca', r.url) if r.status == 404 else None)
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); await pg.goto(PAGE); await pg.wait_for_function('()=>!!window.__sim'); await pg.wait_for_timeout(800)
        await pg.click('#pistaS button[data-k="alzate"]'); await pg.wait_for_timeout(1200); await pg.screenshot(path=os.path.join(OUT, 'alzate_pannello.png')); await pg.click('#panX'); await pg.evaluate('()=>{window.__freeze=true}')
        for vista in ['ibrida', '2d']:
            await pg.evaluate('v=>__sim.setView(v)', vista)
            for n, s in PUNTI.items():
                if vista == '2d' and n not in ('partenza', 'buca', 'stacco'): continue
                await pg.evaluate("""s=>{const S=__sim,c=S.car,p=S.CL[s],t=S.TAN[s]; S.setMode('pista'); c.x=p[0];c.y=p[1];c.h=Math.atan2(t[1],t[0]);c.vx=t[0]*8;c.vy=t[1]*8;c.rdOK=false; for(let i=0;i<30;i++) S.step(1/240); for(let i=0;i<200;i++) S.updateCam(.05);}""", s)
                await pg.wait_for_timeout(500); await pg.screenshot(path=os.path.join(OUT, f'alzate_{vista}_{n}.png'))
        await pg.evaluate("()=>__sim.setView('plastico')"); await pg.wait_for_timeout(800); await pg.screenshot(path=os.path.join(OUT, 'alzate_plastico.png'))
        print('memoria video', await pg.evaluate("()=>{const i=__sim.G3.R.info; return [i.memory.geometries,i.memory.textures,i.render.triangles,i.render.calls]}")); print('ERR', errs); await b.close()
asyncio.run(main())
