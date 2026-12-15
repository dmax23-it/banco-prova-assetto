import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""Foto delle sezioni Motore e Cambio: di serie, motore diverso, rapporti sbagliati, in movimento, telefono."""
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'])
        for nome, w, h, tc in [('pc', 1440, 1500, False), ('tel', 390, 844, True), ('orizz', 932, 382, True)]:
            c = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=tc, is_mobile=tc); g = await c.new_page(); g.on('pageerror', lambda e: print('ERR', e)); await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim')
            async def foto(n, o={}, sez=('motore', 'cambio')):
                await g.evaluate("([o,s])=>{ Object.assign(__sim.P,__sim.DEF,o); __sim.stato.sez=[]; document.querySelector('#sezT [data-apri=\"0\"]').click(); document.querySelectorAll('.sez h2 button').forEach(b=>{ if(s.includes(b.textContent.toLowerCase())) b.click(); }); __sim.setMode('pista'); const e=document.getElementById(s[0]==='cambio'?'camCv':'motCv'); e.closest('.sez').scrollIntoView({block:'start'}); }", [o, list(sez)]); await g.wait_for_timeout(500); await g.screenshot(path=os.path.join(OUT, f'cambio_{nome}_{n}.png'))
            if tc and w > h: await g.evaluate("()=>document.getElementById('panX').click()")
            if tc: await foto('motore', {}, ('motore',)); await foto('cambio', {}, ('cambio',)); continue
            await foto('serie'); await foto('altro', dict(cMax=600, cGiri=2200, cAlti=.45, rpmMax=5000, nM=8, rFin=3)); await foto('alto', dict(cMax=240, cGiri=8500, cBassi=.4, cAlti=.9, rpmMax=11000, nM=4)); await foto('sbagliato', dict(r3=3.2))
            await foto('marcia'); await g.evaluate("()=>{__sim.kb.gas=1}"); await g.wait_for_timeout(3300); await g.screenshot(path=os.path.join(OUT, 'cambio_pc_marcia.png')); await c.close()
        await b.close()
asyncio.run(main())
