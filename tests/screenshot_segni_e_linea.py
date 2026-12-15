import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""Foto per il controllo visivo: segni a terra (curva dolce, curva al limite, inchiodata, freno a mano) in 3D e 2D, linea spenta/accesa, pannello tamponi."""
import asyncio
from playwright.async_api import async_playwright
MAN = """([s0,kmh,i,o,sec])=>{ const S=__sim,c=S.car; S.setMode('pista'); Object.assign(S.P,{abs:1},o); S.skids.length=0; const t=S.TAN[s0],p=S.CL[s0],v=kmh/3.6; Object.assign(c,{x:p[0],y:p[1],h:Math.atan2(t[1],t[0]),vx:t[0]*v,vy:t[1]*v,r:0,delta:0,rdOK:false}); S.stato.prevW=null; for(const k in S.input) S.input[k]=0;
  for(let f=0;f<sec*60;f++){ for(const k in i) S.input[k]=i[k]; for(let n=0;n<4;n++) S.step(1/240); S.addSkids(); if(Math.hypot(c.vx,c.vy)<1) break; } for(const k in S.input) S.input[k]=0; for(let n=0;n<40;n++) S.updateCam(.05); return S.skids.length; }"""
LIN = """([s0,kmh])=>{ const S=__sim,c=S.car; S.setMode('pista'); S.skids.length=0; const t=S.TAN[s0],p=S.CL[s0],v=kmh/3.6; Object.assign(c,{x:p[0],y:p[1],h:Math.atan2(t[1],t[0]),vx:t[0]*v,vy:t[1]*v,r:0,delta:0,rdOK:false}); S.step(1/240); for(let n=0;n<60;n++){ S.aggiornaLinea(v,S.trackIdx,.05,true); S.updateCam(.05); } return [S.linea.a,S.linea.fine,S.trackIdx]; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio']); pg = await b.new_page(viewport={'width': 1440, 'height': 860}, device_scale_factor=1.5); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script('window.__freeze=true'); await pg.goto(PAGE); await pg.wait_for_function('()=>!!window.__sim'); await pg.evaluate("()=>document.querySelector('#sezT [data-apri=\"1\"]').click()"); await pg.evaluate("()=>{__sim.cambiaPista('dossi'); document.body.classList.add('solo'); dispatchEvent(new Event('resize'))}"); await pg.wait_for_timeout(800)
        for vista in ['ibrida', '2d']:
            await pg.evaluate('v=>__sim.setView(v)', vista)
            for nome, a in [('curva_dolce', [180, 70, {'left': .13, 'gas': .25}, {}, 1.6]), ('curva_limite', [180, 75, {'left': .19, 'gas': .3}, {}, 1.5]), ('inchiodata_abs', [90+60, 100, {'brake': 1}, {}, 3]), ('inchiodata_senza_abs', [90+60, 100, {'brake': 1}, {'abs': 0}, 3]), ('freno_a_mano', [150, 80, {'hand': 1, 'left': .6}, {}, 2]), ('conche', [490, 90, {'brake': .95}, {'abs': 0}, 2.5]), ('terra', [650, 60, {'hand': 1, 'left': .4}, {}, 2])]:
                await pg.evaluate('()=>{__sim.skids.length=0}'); await pg.wait_for_timeout(120); n = await pg.evaluate(MAN, a); await pg.wait_for_timeout(900); await pg.screenshot(path=os.path.join(OUT, f'segni_{nome}_{vista}.png')); print(nome, vista, n)
            for nome, a in [('lontano', [120, 70]), ('vicino', [205, 125])]:
                r = await pg.evaluate(LIN, a); await pg.wait_for_timeout(900); await pg.screenshot(path=os.path.join(OUT, f'linea_{nome}_{vista}.png')); print('linea', nome, vista, r)
        await pg.evaluate("()=>{document.body.classList.remove('solo'); dispatchEvent(new Event('resize')); document.getElementById('s_travF').closest('.row').scrollIntoView({block:'center'})}"); await pg.wait_for_timeout(600); await pg.screenshot(path=os.path.join(OUT, 'pannello_tamponi.png'))
        await pg.evaluate("()=>document.getElementById('showL').scrollIntoView({block:'center'})"); await pg.wait_for_timeout(300); await pg.screenshot(path=os.path.join(OUT, 'pannello_linea.png'))
        print('ERR', errs); await b.close()
asyncio.run(main())
