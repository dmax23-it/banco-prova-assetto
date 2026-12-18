"""Foto del riavvolgimento per il controllo visivo: prima, durante la moviola (effetto videocassetta) e dopo (fermo, in attesa del tasto).
In gara, in 3D e in 2D, più il telefono dritto.

Uso:  .venv/bin/python tests/screenshot_riavvolgi.py      → tests/output/riavvolgi_*.png
Al posto tuo guida un pilota: la gara va avanti veloce senza grafica, poi si ferma il tempo e si scatta.
La moviola dura meno di un secondo: per fotografarla a metà si allunga la sua durata (solo qui) e la si tiene al 40%.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
import asyncio
from playwright.async_api import async_playwright
VIA = "(o)=>{ const S=__sim; S.avviaGara({seme:3,giri:3,avversari:5,anchIo:{...S.PILOTI[6]}}); const ore=240*(o.t+4.8); for(let n=0;n<ore;n++){ S.passoGara(1/240); S.fotografa(); } for(let k=0;k<90;k++) S.updateCam(1/30); }"
META = "()=>{ const S=__sim; S.avviaNastro(3); const N=S.stato.nastro; N.dur=1000; N.el=400; S.passoNastro(0); }"
FINE = "()=>{ const N=__sim.stato.nastro; if(N){ N.dur=0.001; } }"

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--use-angle=metal', '--enable-gpu', '--mute-audio']); errs = []
        async def apri(**k):
            c = await b.new_context(**k); g = await c.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); await g.add_init_script('window.__freeze=true')
            await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); await g.wait_for_timeout(1200); return g
        async def serie(g, nome, vista):
            await g.evaluate("(v)=>__sim.setView(v)", vista); await g.evaluate(VIA, {'t': 20}); await g.wait_for_timeout(900)
            await g.screenshot(path=f'{OUT}/riavvolgi_{nome}_prima.png')
            await g.evaluate(META); await g.wait_for_timeout(700); await g.screenshot(path=f'{OUT}/riavvolgi_{nome}_moviola.png')
            await g.evaluate(FINE); await g.wait_for_timeout(700); await g.screenshot(path=f'{OUT}/riavvolgi_{nome}_fermo.png')
            print(nome, await g.evaluate("()=>({nastro:!!__sim.stato.nastro, attesa:__sim.stato.attesa, scritta:document.getElementById('riavV').textContent})"))
            await g.evaluate("()=>{ __sim.stato.attesa=null; __sim.fermaGara(); }")
        g = await apri(viewport={'width': 1440, 'height': 900}, device_scale_factor=1.5)
        await serie(g, '3d', 'ibrida'); await serie(g, '2d', '2d')
        t = await apri(viewport={'width': 393, 'height': 852}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await serie(t, 'tel', 'ibrida')
        print('ERR', errs); await b.close()
asyncio.run(main())
