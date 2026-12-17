"""Foto delle auto nuove sulle piste nuove, in 3D e in 2D, dell'elenco di piste e auto sul Mac e sul telefono. Serve a vedere se i due lavori stanno bene insieme.
Uso: .venv/bin/python tests/screenshot_unione.py      → tests/output/unione_*.png"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
import asyncio
from playwright.async_api import async_playwright
COPPIE = [('serpente', 'generale', 620), ('vetro', 'cavilli', 300), ('guadi', 'merenders', 935), ('dune', 'porchetta', 3730), ('acquarossa', 'catorcham', 1100), ('toscana', 'porchetta', 1900), ('torture', 'merenders', 900)]
METTI = """s=>{const S=__sim,c=S.car,p=S.CL[s],t=S.TAN[s]; S.setMode('pista'); c.x=p[0];c.y=p[1];c.h=Math.atan2(t[1],t[0]);c.vx=t[0]*12;c.vy=t[1]*12;c.rdOK=false; for(let i=0;i<30;i++) S.step(1/240); for(let i=0;i<200;i++) S.updateCam(.05);}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio']); errs = []
        for nome, dim, tel in (('mac', (1440, 900), False), ('telefono', (844, 390), True)):
            g = await (await b.new_context(viewport={'width': dim[0], 'height': dim[1]}, has_touch=tel, is_mobile=tel, device_scale_factor=2 if tel else 1)).new_page(); g.on('pageerror', lambda e: errs.append(str(e)))
            await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); await g.wait_for_timeout(700)
            if not await g.evaluate("()=>document.getElementById('pistaS').getBoundingClientRect().width>0"): await g.evaluate("()=>document.getElementById('panX')?.click()")
            for dove in ('pistaS', 'carS'):
                await g.evaluate("()=>document.querySelector('#sezT button[data-apri=\"1\"]').click()"); await g.evaluate("d=>document.getElementById(d).scrollIntoView({block:'center'})", dove); await g.wait_for_timeout(300); await g.screenshot(path=os.path.join(OUT, f'unione_{nome}_{dove}.png'))
            if tel: await g.close(); continue
            await g.click('#panX'); await g.evaluate('()=>{window.__freeze=true}')
            for pista, auto, s in COPPIE:
                await g.evaluate("([p,a])=>{ __sim.cambiaPista(p); document.querySelector(`#carS button[data-c=\"${a}\"]`).click(); }", [pista, auto]); await g.wait_for_timeout(500)
                for vista in ('ibrida', '2d'):
                    await g.evaluate('v=>__sim.setView(v)', vista); await g.evaluate(METTI, s); await g.wait_for_timeout(500); await g.screenshot(path=os.path.join(OUT, f'unione_{pista}_{auto}_{vista}.png'))
        print('ERR', errs); await b.close()
asyncio.run(main())
