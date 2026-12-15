import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""Foto: spia ABS accesa e spenta, frenata con ruote bloccate (segni neri), ABS spento, pannello Freni, Trazione integrale e Vibrazione."""
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--use-angle=metal', '--enable-gpu', '--mute-audio'])
        for nome, w, h, tc in [('pc', 1440, 860, False), ('tel', 852, 345, True)]:
            ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1.5, has_touch=tc, is_mobile=tc); pg = await ctx.new_page(); pg.on('pageerror', lambda e: print('ERR', e)); await pg.goto(PAGE); await pg.wait_for_function('()=>!!window.__sim'); await pg.evaluate("()=>document.querySelector('#sezT [data-apri=\"1\"]').click()")
            for n, o in [('abs', {}), ('bloccate', {'abs': 0, 'brkP': 2, 'bias': .8})]:
                await pg.evaluate("o=>{const S=__sim; __freeze=false; S.setMode('pista'); Object.assign(S.P,S.DEF,o); const c=S.car,i=150; Object.assign(c,{x:S.CL[i][0],y:S.CL[i][1],h:Math.atan2(S.TAN[i][1],S.TAN[i][0])}); c.vx=S.TAN[i][0]*36; c.vy=S.TAN[i][1]*36; S.kb.brake=1; }", o)
                await pg.wait_for_timeout(700)
                if n == 'abs':
                    for acc in (True, False): await pg.wait_for_function("a=>document.getElementById('absL').classList.contains('on')===a", arg=acc); await pg.evaluate('()=>{window.__freeze=true}'); await pg.screenshot(path=os.path.join(OUT, f'freni_{nome}_abs_{"accesa" if acc else "spenta"}.png')); await pg.evaluate('()=>{window.__freeze=false}') if False else None; break
                else: await pg.evaluate('()=>{window.__freeze=true}'); await pg.wait_for_timeout(100); await pg.screenshot(path=os.path.join(OUT, f'freni_{nome}_{n}.png'))
                await pg.evaluate("()=>{__sim.kb.brake=0}"); await pg.reload(); await pg.wait_for_function('()=>!!window.__sim'); await pg.evaluate("()=>document.querySelector('#sezT [data-apri=\"1\"]').click()")
            if not tc:
                await pg.click('#drv button[data-d="awd"]')
                for id, n in [('s_awdF', 'trazione'), ('s_lockG', 'freni'), ('vib_abs', 'vibrazione')]: await pg.evaluate("i=>document.getElementById(i).scrollIntoView({block:'center'})", id); await pg.wait_for_timeout(200); await pg.screenshot(path=os.path.join(OUT, f'freni_pannello_{n}.png'), clip={'x': 1060, 'y': 0, 'width': 380, 'height': 860})
            await ctx.close()
        await b.close()
asyncio.run(main())
