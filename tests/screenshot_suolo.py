import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""Il suolo della vista 3D (grana, macchie, striscia gommata): da vicino, in frenata, su terra, cursori a zero e al massimo, pannello.
Uso: .venv/bin/python tests/screenshot_suolo.py   — mosaico in tests/output/suolo_casi.png"""
import asyncio
from PIL import Image
from playwright.async_api import async_playwright
METTI = re.search(r'METTI = """(.*?)"""', open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'screenshot_luce.py'), encoding='utf-8').read(), re.S).group(1)
# [pista, punto del giro, zoom, valore dei tre cursori o None]
CASI = [('originale', .5, 2, None), ('originale', .3, 1, None), ('parabolica', .45, 1, None), ('dossi', .48, 1, None), ('dossi', .48, 2, None), ('originale', .3, 1, 0), ('originale', .3, 1, 1)]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio']); errs = []; M = []
        g = await (await b.new_context(viewport={'width': 1440, 'height': 900}, device_scale_factor=2)).new_page(); g.on('pageerror', lambda e: errs.append(str(e))); g.on('console', lambda m: errs.append(m.text) if 'WebGL' in m.text or 'Shader' in m.text else None)
        await g.add_init_script('window.__freeze=true'); await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); await g.wait_for_timeout(600)
        async def foto():
            await g.wait_for_timeout(700); f = os.path.join(OUT, '_s.png'); await g.screenshot(path=f); M.append(Image.open(f).convert('RGB').resize((1152, 720))); os.remove(f)
        if await g.evaluate("()=>!document.body.classList.contains('solo')"): await g.click('#panX')
        for pista, q, zoom, v in CASI:
            await g.evaluate("([z,v])=>{ const m=(i,x)=>{ const e=document.querySelector(i); e.value=x; e.dispatchEvent(new Event('input')); }; m('#zoomS',z); for(const k of ['grana','macchie','gommata']) m('#luce_'+k,v??.5); }", [zoom, v])
            await g.evaluate(METTI, [pista, q, 'ibrida', 0]); await foto()
        await g.evaluate("()=>{ document.querySelector('#panX').click(); document.querySelector('[data-apri]').click(); document.querySelector('#luce_grana').scrollIntoView({block:'center'}); }"); await foto()
        T = Image.new('RGB', (2304, 720*4))
        for i, x in enumerate(M): T.paste(x, (i % 2*1152, i//2*720))
        T.save(os.path.join(OUT, 'suolo_casi.png')); print('ERR', errs); await b.close()
asyncio.run(main())
