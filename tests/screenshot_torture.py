import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""Foto della pista "Sala Torture" nei punti che contano, in 3D, in 2D e dall'alto. Uso: .venv/bin/python tests/screenshot_torture.py"""
import asyncio
from playwright.async_api import async_playwright
PUNTI = {'partenza': 3, 'rampa': 300, 'picchiata': 400, 'conche': 800, 'terra': 900, 'cunette': 1040, 'rotta': 1290, 'pende_fuori': 1450, 'compressione': 1690, 'slalom': 1830, 'cieca': 2040, 'stringe': 2200, 'crepe': 2350, 'parab_ingresso': 2540, 'parabolica': 2780}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 1440, 'height': 900}); errs = []; pg.on('response', lambda r: print('manca', r.url) if r.status == 404 else None)
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); await pg.goto(PAGE); await pg.wait_for_function('()=>!!window.__sim'); await pg.wait_for_timeout(800)
        await pg.click('#pistaS button[data-k="torture"]'); await pg.wait_for_timeout(1200); await pg.screenshot(path=os.path.join(OUT, 'torture_pannello.png')); await pg.click('#panX'); await pg.evaluate('()=>{window.__freeze=true}')
        for vista in ['ibrida', '2d']:
            await pg.evaluate('v=>__sim.setView(v)', vista)
            for n, s in PUNTI.items():
                if vista == '2d' and n not in ('rampa', 'cunette', 'rotta', 'parabolica'): continue
                await pg.evaluate("""s=>{const S=__sim,c=S.car,p=S.CL[s],t=S.TAN[s]; S.setMode('pista'); c.x=p[0];c.y=p[1];c.h=Math.atan2(t[1],t[0]);c.vx=t[0]*8;c.vy=t[1]*8;c.rdOK=false; for(let i=0;i<30;i++) S.step(1/240); for(let i=0;i<200;i++) S.updateCam(.05);}""", s)
                await pg.wait_for_timeout(500); await pg.screenshot(path=os.path.join(OUT, f'torture_{vista}_{n}.png'))
        await pg.evaluate("()=>__sim.setView('plastico')"); await pg.wait_for_timeout(800); await pg.screenshot(path=os.path.join(OUT, 'torture_plastico.png'))
        print('memoria video', await pg.evaluate("()=>{const i=__sim.G3.R.info; return [i.memory.geometries,i.memory.textures,i.render.triangles,i.render.calls]}")); print('ERR', errs); await b.close()
asyncio.run(main())
