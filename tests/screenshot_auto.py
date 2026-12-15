import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, ROOT_URL, INDEX, THREE, OUT
import asyncio
from playwright.async_api import async_playwright
THREE=open(THREE,'rb').read()
HTML=open(INDEX,'rb').read()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        ctx=await b.new_context(viewport={'width':1280,'height':800})
        await ctx.route('**/three.min.js', lambda r: r.fulfill(body=THREE, content_type='application/javascript'))
        await ctx.route('https://banco.test/**', lambda r: r.fulfill(body=HTML, content_type='text/html') if r.request.url.endswith('/') else r.abort())
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('https://banco.test/'); await pg.wait_for_timeout(2500)
        for view in ['ibrida','2d']:
            await pg.evaluate(f"()=>{{__sim.setView('{view}'); document.getElementById('zoomS').value=2; document.getElementById('zoomS').dispatchEvent(new Event('input'));}}")
            for car in ['classica','corta','lunga']:
                await pg.click(f'#carS button[data-c="{car}"]')
                await pg.evaluate("""()=>{const S=__sim; S.setMode('piazzale'); S.car.h=0.6; S.car.vx=0; S.car.vy=0; S.kb.left=1; window.__freeze=false;}""")
                await pg.wait_for_timeout(700)
                await pg.evaluate("()=>{__sim.kb.left=0; window.__freeze=true}")
                await pg.wait_for_timeout(300)
                await pg.screenshot(path=os.path.join(OUT,f'c_{view}_{car}.png'), clip={'x':200,'y':150,'width':560,'height':450})
        print('ERR',errs); await b.close()
asyncio.run(main())
