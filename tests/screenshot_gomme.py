import os, sys, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""Fumo e segni neri: parabolica a 250 km/h con l'auto che tiene (devono mancare), freno a mano e ruote bloccate (devono esserci), più i cursori nel pannello.
Uso: .venv/bin/python tests/screenshot_gomme.py [prefisso]   — con BANCO_GIOCO=<cartella> fotografa un'altra versione"""
import asyncio
from playwright.async_api import async_playwright
PRE = sys.argv[1] if len(sys.argv) > 1 else 'gomme'
SRC = re.search(r'\nJS = """(.*?)"""', open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pista_parabolica.py')).read(), re.S).group(1)
SRC = SRC.replace("S.step(1/240); const t=S.tel;", "S.step(1/240); if(n%4===3){ S.addSkids(); S.updateFumo(1/60); S.updateCam(1/60); } const t=S.tel;").replace("for(const k in S.input) S.input[k]=0; Object", "Object")
FERMA = """([i,kmh,sec,o])=>{ const S=__sim,c=S.car; Object.assign(S.P,S.DEF,o); S.setMode('pista'); S.skids.length=0; S.PUFF.length=0; S.stato.prevW=null; const j=400,t=S.TAN[j]; Object.assign(c,{x:S.CL[j][0],y:S.CL[j][1],h:Math.atan2(t[1],t[0]),vx:t[0]*kmh/3.6,vy:t[1]*kmh/3.6,r:0,delta:0,rdOK:false}); for(const k in S.input) S.input[k]=i[k]||0; for(let n=0;n<sec*240;n++){ S.step(1/240); if(n%4===3){ S.addSkids(); S.updateFumo(1/60); S.updateCam(1/60); } } for(const k in S.input) S.input[k]=0; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist']); g = await b.new_page(viewport={'width': 1440, 'height': 900}); errs = []; g.on('pageerror', lambda e: errs.append(str(e)))
        await g.add_init_script('window.__freeze=true'); await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); await g.wait_for_timeout(600); foto = lambda n: g.screenshot(path=os.path.join(OUT, f'{PRE}_{n}.png'))
        await g.evaluate("()=>document.querySelector('[data-apri]').click()"); q = await g.query_selector('#segni_q') or await g.query_selector('#fumo_soglia'); await q.evaluate("e=>e.scrollIntoView({block:'center'})") if await q.is_visible() else None; await foto('pannello'); await g.click('#panX'); await g.evaluate("()=>{ __sim.setView('ibrida'); __sim.cambiaPista('parabolica'); }"); await g.evaluate(SRC)
        await g.evaluate("()=>{ __sim.skids.length=0; __passa(3300,3640,250/3.6,0,{cMax:1100,rFin:2.4,muR:1.21,tGrip:1.25}); }"); await g.wait_for_timeout(500); await foto('parabolica_250')
        await g.evaluate(FERMA, [{'hand': 1, 'left': .6}, 100, 1.3, {}]); await g.wait_for_timeout(500); await foto('freno_a_mano')
        await g.evaluate(FERMA, [{'brake': 1}, 130, 1.5, {'abs': 0, 'brkP': 2}]); await g.wait_for_timeout(500); await foto('ruote_bloccate')
        print('ERR', errs); await b.close()
asyncio.run(main())
