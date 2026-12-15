import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, ROOT_URL, INDEX, OUT
import asyncio, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':1280,'height':900}); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(PAGE); await pg.wait_for_timeout(600); await pg.evaluate("()=>document.querySelector('#sezT [data-apri=\"1\"]').click()")
        out={}
        await pg.click('#carS button[data-c="corta"]')
        out['corta']=await pg.evaluate("()=>({wb:__sim.P.wb,tr:__sim.P.tr,mass:__sim.P.mass,power:Math.round(__sim.motore().kW),drive:__sim.P.drive,info:document.getElementById('carInfo').textContent,pw:document.getElementById('o_cMax').textContent})")
        # tocca un cursore dell'auto: il bottone del modello si spegne, passo cambia
        await pg.evaluate("()=>{const e=document.getElementById('s_wb'); e.value=2.3; e.dispatchEvent(new Event('input'))}")
        out['dopo_passo']=await pg.evaluate("()=>({wb:__sim.P.wb,on:[...document.querySelectorAll('#carS button.on')].map(b=>b.dataset.c)})")
        await pg.fill('#carName','Corta lunga'); await pg.click('#carF button')
        # assetto: cambio molle, salvo assetto
        await pg.evaluate("()=>{const e=document.getElementById('s_springF'); e.value=55000; e.dispatchEvent(new Event('input'))}")
        await pg.fill('#myName','Molle dure'); await pg.click('#myF button')
        # passo alla lunga, poi carico l'assetto: l'auto non deve cambiare
        await pg.click('#carS button[data-c="lunga"]')
        await pg.click('#myList .ld')
        out['lunga+assetto']=await pg.evaluate("()=>({car:__sim.P.car,wb:__sim.P.wb,mass:__sim.P.mass,springF:__sim.P.springF})")
        # ricarico l'auto salvata: l'assetto non deve cambiare
        await pg.evaluate("()=>{const e=document.getElementById('s_springF'); e.value=20000; e.dispatchEvent(new Event('input'))}")
        await pg.click('#carList .ld')
        out['auto_salvata']=await pg.evaluate("()=>({car:__sim.P.car,wb:__sim.P.wb,mass:__sim.P.mass,springF:__sim.P.springF,on:[...document.querySelectorAll('#carList .ld.on')].map(b=>b.textContent)})")
        # ricarica pagina: tutto ricordato
        await pg.wait_for_timeout(900); await pg.reload(); await pg.wait_for_timeout(600)
        out['dopo_reload']=await pg.evaluate("()=>({car:__sim.P.car,wb:__sim.P.wb,springF:__sim.P.springF,auto:[...document.querySelectorAll('#carList .ld')].map(b=>b.textContent),assetti:[...document.querySelectorAll('#myList .ld')].map(b=>b.textContent)})")
        # export/import
        await pg.evaluate("()=>document.getElementById('myTxt').closest('details').open=true")
        await pg.click('#myCopy'); t=await pg.input_value('#myTxt'); out['export_keys']=list(json.loads(t).keys())
        el=await pg.query_selector('#carS'); await el.scroll_into_view_if_needed(); await pg.wait_for_timeout(200)
        box=await el.bounding_box()
        await pg.screenshot(path=os.path.join(OUT,'panel_auto.png'),clip={'x':box['x']-20,'y':box['y']-90,'width':380,'height':820})
        for k,v in out.items(): print(k,v)
        print('ERR',errs); await b.close()
asyncio.run(main())
