import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""Foto di camber e convergenza: auto da dietro in 3D e dall'alto in 2D con i valori di serie ed esagerati, e il pannello. Da guardare."""
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader']); g = await b.new_page(viewport={'width': 1280, 'height': 800}, device_scale_factor=2); errs = []; g.on('pageerror', lambda e: errs.append(str(e)))
        await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); await g.wait_for_timeout(2500)
        for nome, par in [('serie', {}), ('estremo', {'camF': -6, 'camR': -4, 'convF': -2, 'convR': 2}), ('solo_convergenza', {'camF': 0, 'camR': 0, 'convF': -3, 'convR': 3})]:
            await g.evaluate("p=>{ const S=__sim; Object.assign(S.P,S.DEF,p); S.setMode('piazzale'); const c=S.car; c.vx=12*Math.cos(c.h); c.vy=12*Math.sin(c.h); window.__freeze=false; }", par)
            for vista in ('ibrida', '2d'):
                await g.evaluate("v=>{ __sim.setView(v); const z=document.getElementById('zoomS'); z.value=z.max; z.dispatchEvent(new Event('input')); }", vista); await g.wait_for_timeout(6000 if vista == 'ibrida' else 1200)
                await g.screenshot(path=os.path.join(OUT, f'camber_{nome}_{vista}.png'), clip={'x': 355, 'y': 440, 'width': 200, 'height': 190})
        await g.get_by_text('Apri tutte').click(); await g.evaluate("()=>document.getElementById('camOra').scrollIntoView({block:'end'})"); await g.wait_for_timeout(800)
        await g.screenshot(path=os.path.join(OUT, 'camber_pannello.png')); print('errori', errs, OUT); await b.close()
asyncio.run(main())
