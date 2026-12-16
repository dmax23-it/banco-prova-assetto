import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""Le tre auto da vicino nella vista 3D: davanti, dietro, di lato e in curva con lo sterzo girato, più ruote piccole e grandi.
Uso: .venv/bin/python tests/screenshot_auto3d.py [prefisso]   — con BANCO_GIOCO=<cartella> fotografa un'altra versione"""
import asyncio
from PIL import Image
from playwright.async_api import async_playwright
PRE = sys.argv[1] if len(sys.argv) > 1 else 'auto3d'
# [nome, angolo dell'auto, sterzo, cursori]
CASI = [('davanti', -1.0, 0, {}), ('dietro', 2.2, 0, {}), ('lato', 0.1, 0, {}), ('curva', -2.2, 1, {}), ('ruote1', -1.0, 0, {'wheelS': 1}), ('ruote3', -1.0, 0, {'wheelS': 3.5})]
METTI = """([h,st,cur])=>{ const S=__sim,c=S.car; document.querySelector('#wheelS').value=cur.wheelS||2; S.setMode('piazzale'); S.setView('ibrida'); const z=document.querySelector('#zoomS'); z.value=z.max; z.dispatchEvent(new Event('input'));
  Object.assign(c,{x:0,y:0,h,vx:Math.cos(h)*(st?14:3),vy:Math.sin(h)*(st?14:3),r:0,delta:0}); c.rdOK=false; S.kb.left=st; for(let k=0;k<(st?150:60);k++) S.step(1/240); S.kb.left=0; for(let k=0;k<400;k++) S.updateCam(1/60); }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio']); errs = []
        g = await (await b.new_context(viewport={'width': 1440, 'height': 900}, device_scale_factor=2)).new_page(); g.on('pageerror', lambda e: errs.append(str(e)))
        await g.add_init_script('window.__freeze=true'); await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); await g.wait_for_timeout(600)
        if await g.evaluate("()=>!document.body.classList.contains('solo')"): await g.click('#panX')
        M = Image.new('RGB', (600*len(CASI), 480*3))
        for r, auto in enumerate(['classica', 'corta', 'lunga']):
            await g.evaluate("c=>document.querySelector(`#carS button[data-c=\"${c}\"]`).click()", auto)
            for k, (nome, h, st, cur) in enumerate(CASI):
                await g.evaluate(METTI, [h, st, cur]); await g.wait_for_timeout(350)
                x, y = await g.evaluate("()=>{ const G=__sim.G3,v=G.carM.g.position.clone(); v.y+=0.8; v.project(G.C); const r=document.querySelector('#gl').getBoundingClientRect(); return [r.x+(v.x+1)/2*r.width,r.y+(1-v.y)/2*r.height]; }")
                f = os.path.join(OUT, '_t.png'); await g.screenshot(path=f, clip={'x': max(0, x-100), 'y': max(0, y-80), 'width': 200, 'height': 160}); M.paste(Image.open(f).convert('RGB').resize((600, 480)), (k*600, r*480))
        M.save(os.path.join(OUT, PRE+'.png')); os.remove(f)
        print('disegni per fotogramma', await g.evaluate("()=>{ const G=__sim.G3; G.R.render(G.S,G.C); return [G.R.info.render.calls,G.R.info.render.triangles]; }")); print('ERR', errs); await b.close()
asyncio.run(main())
