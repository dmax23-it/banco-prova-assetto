import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""Luce e ombre della vista 3D: foto in sei situazioni e costo di un fotogramma (processore + scheda video, la fisica non c'entra).
Uso: .venv/bin/python tests/screenshot_luce.py [prefisso]   — con BANCO_GIOCO=<cartella> fotografa un'altra versione.
Il formato telefono è calcolato dal Mac: serve a confrontare prima e dopo, non dice quanto va un iPhone"""
import asyncio
from playwright.async_api import async_playwright
PRE = sys.argv[1] if len(sys.argv) > 1 else 'luce'
METTI = """([pista,frac,vista,auto])=>{ const S=__sim,c=S.car; if(pista==='piazzale') S.setMode('piazzale'); else { if(S.pista!==pista) S.cambiaPista(pista); S.setMode('pista'); } S.setView(vista); const j=Math.round(S.N*frac)%S.N,t=S.TAN[j];
  if(pista==='piazzale') Object.assign(c,{x:0,y:0,h:0.6,vx:12,vy:8,r:0}); else Object.assign(c,{x:S.CL[j][0],y:S.CL[j][1],h:Math.atan2(t[1],t[0]),vx:t[0]*18,vy:t[1]*18,r:0}); c.delta=0.1; c.rdOK=false; for(let k=0;k<90;k++) S.step(1/240); for(let k=0;k<300;k++) S.updateCam(1/60); }"""
# disegno 150 volte e poi leggo un pixel: la scheda video è obbligata a finire, quindi il tempo è quello vero
COSTO = """()=>{ const G=__sim.G3,R=G.R,g=R.getContext(),px=new Uint8Array(4),giro=()=>R.render(G.S,G.C),fin=()=>g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px); for(let i=0;i<20;i++) giro(); fin(); const v=[]; for(let k=0;k<5;k++){ const t=performance.now(); for(let i=0;i<150;i++) giro(); fin(); v.push((performance.now()-t)/150); } v.sort((a,b)=>a-b); return +v[2].toFixed(2); }"""
CASI = [('originale', .5, 'ibrida'), ('originale', .02, 'ibrida'), ('parabolica', .8, 'ibrida'), ('dossi', .3, 'ibrida'), ('originale', .2, 'plastico'), ('piazzale', 0, 'ibrida')]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio']); errs = []
        for tel in (False, True):
            c = await b.new_context(**(dict(viewport={'width': 932, 'height': 430}, device_scale_factor=3, has_touch=True, is_mobile=True) if tel else dict(viewport={'width': 1440, 'height': 900}, device_scale_factor=2)))
            g = await c.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); await g.add_init_script('window.__freeze=true'); await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); await g.wait_for_timeout(600)
            if await g.evaluate("()=>!document.body.classList.contains('solo')"): await g.click('#panX')
            for pista, f, vista in (CASI[:1]+CASI[2:3] if tel else CASI):
                await g.evaluate(METTI, [pista, f, vista, 0]); await g.wait_for_timeout(700); n = f"{pista}_{int(f*100)}_{vista}{'_tel' if tel else ''}"
                await g.screenshot(path=os.path.join(OUT, f'{PRE}_{n}.png')); print(f'{n:34} {await g.evaluate(COSTO)} ms a fotogramma')
            await c.close()
        print('ERR', errs); await b.close()
if __name__ == '__main__': asyncio.run(main())      # costo_3d.py ne prende in prestito la messa in scena
