"""Foto della gara per il controllo visivo: griglia (3D, 2D, altre piste), via, gruppo, vista 2D, plastico, risultato, pannello, telefono dritto e sdraiato.
In più controlla che sul telefono i riquadri della gara non finiscano sopra gli altri.

Uso:  .venv/bin/python tests/screenshot_gara.py      → tests/output/gara_*.png
Al posto tuo guida un pilota: la gara va avanti veloce senza grafica, poi si ferma il tempo e si scatta.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
import asyncio
from playwright.async_api import async_playwright
VIA="(o)=>{ const S=__sim; S.avviaGara({seme:o.seme||3,giri:o.giri||3,...o.scelte,anchIo:{...S.PILOTI[6]}}); const ore=240*(o.t+4.8); for(let n=0;n<ore;n++) S.passoGara(1/240); for(let k=0;k<90;k++) S.updateCam(1/30); }"
URTI="()=>{ const q=['#tel','#mapBox','#barra','#panX','#giri','#telT','[data-chiudi=tel]','[data-chiudi=mappa]','#garaH','#semaforo','#garaF'].map(s=>[s,document.querySelector(s).getBoundingClientRect()]).filter(x=>x[1].width), o=[]; for(const [s,a] of q) if(s.startsWith('#gara')||s==='#semaforo') for(const [t,b] of q) if(s!==t&&a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1) o.push(s+' × '+t); const r=document.getElementById('garaH').getBoundingClientRect(), st=document.getElementById('stage').getBoundingClientRect(); return {sopra:o,classifica:[r.left-st.left,r.top-st.top,r.width,r.height].map(Math.round),liberoDa:Math.round(__sim.stato.freeT)}; }"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chromium',args=['--use-angle=metal','--enable-gpu','--mute-audio']); errs=[]
        async def apri(**k):
            c=await b.new_context(**k); g=await c.new_page(); g.on('pageerror',lambda e: errs.append(str(e))); await g.add_init_script('window.__freeze=true')
            await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); await g.wait_for_timeout(1200); return g
        async def foto(g,nome,o,pista='originale',vista='ibrida'):
            await g.evaluate("([p,v])=>{ if(__sim.pista!==p) __sim.cambiaPista(p); __sim.setView(v); }",[pista,vista]); await g.evaluate(VIA,o); await g.wait_for_timeout(900)
            for _ in range(2): await g.evaluate("()=>{for(let k=0;k<60;k++) __sim.updateCam(1/30)}"); await g.wait_for_timeout(250)
            await g.screenshot(path=f'{OUT}/gara_{nome}.png')
        g=await apri(viewport={'width':1440,'height':900},device_scale_factor=1.5)
        tutti={'avversari':7,'parto':4}; await foto(g,'griglia',{'t':-1.6,'scelte':tutti}); await foto(g,'griglia_2d',{'t':-1.6,'scelte':tutti},vista='2d'); await foto(g,'griglia_dossi',{'t':-1.6,'scelte':tutti},'dossi'); await foto(g,'griglia_parabolica',{'t':-1.6,'scelte':tutti},'parabolica'); await foto(g,'griglia_plastico',{'t':-1.6,'scelte':tutti},vista='plastico'); await foto(g,'via',{'t':3}); await foto(g,'gruppo',{'t':27}); await foto(g,'dossi',{'t':20},'dossi'); await foto(g,'2d',{'t':14},'originale','2d'); await foto(g,'2d_gruppo',{'t':4,'scelte':tutti},'originale','2d'); await foto(g,'plastico',{'t':14},'originale','plastico')
        await foto(g,'fine',{'t':135})
        await g.evaluate("()=>{ __sim.setView('ibrida'); document.getElementById('panel').scrollTop=0; for(const b of document.querySelectorAll('#panel h2 button')) if(b.textContent==='Gara'&&b.getAttribute('aria-expanded')!=='true') b.click(); if(document.body.classList.contains('solo')) document.getElementById('panX').click(); }")
        await foto(g,'pannello',{'t':30}); await g.evaluate("()=>document.getElementById('pilS').scrollIntoView()"); await g.wait_for_timeout(300); await g.screenshot(path=f'{OUT}/gara_pannello2.png')
        for nome,vp in [('tel',{'width':393,'height':852}),('tel_max',{'width':430,'height':932}),('tel_orizz',{'width':852,'height':393})]:
            t=await apri(viewport=vp,device_scale_factor=2,has_touch=True,is_mobile=True); await foto(t,nome,{'t':27}); print(nome,await t.evaluate(URTI))
            await foto(t,nome+'_griglia',{'t':-1.6}); print(nome,'griglia',await t.evaluate(URTI)); await foto(t,nome+'_fine',{'t':135}); print(nome,'fine',await t.evaluate(URTI))
        print('ERR',errs); await b.close()
asyncio.run(main())
