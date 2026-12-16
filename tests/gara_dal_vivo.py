"""La gara nel gioco vero (ciclo acceso, tasti premuti): G, semaforo, R, cambio pista, piazzale, fine, memoria, millisecondi per quadro.

Uso:  .venv/bin/python tests/gara_dal_vivo.py
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE
import asyncio
from playwright.async_api import async_playwright
male=[]
def dice(nome,ok,x=''): print('ok  ' if ok else 'NO  ',nome,x); ok or male.append(nome)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chromium',args=['--use-angle=metal','--enable-gpu','--mute-audio']); errs=[]
        c=await b.new_context(viewport={'width':1440,'height':900},device_scale_factor=2); g=await c.new_page(); g.on('pageerror',lambda e: errs.append(str(e)))
        await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); await g.wait_for_timeout(800); E=g.evaluate
        mem=lambda: E("()=>{ const i=__sim.G3.R.info.memory; return [i.geometries,i.textures]; }")
        async def quadri(): return await E("()=>new Promise(r=>{ const t=[]; let u=performance.now(); const f=n=>{ t.push(n-u); u=n; t.length<150?requestAnimationFrame(f):r({fps:+(1000/(t.slice(5).reduce((a,b)=>a+b)/(t.length-5))).toFixed(1),peggio:+Math.max(...t.slice(5)).toFixed(1)}); }; requestAnimationFrame(f); })")
        m0=await mem(); print('da soli',await quadri())
        x0=await E("()=>[__sim.car.x,__sim.car.y]"); await g.keyboard.press('g'); await g.keyboard.down('ArrowUp'); await g.wait_for_timeout(2500)
        r=await E("()=>({f:__sim.gara.fase,v:__sim.gara.auto.map(A=>Math.hypot(A.car.vx,A.car.vy)),n:__sim.gara.auto.length})"); dice('semaforo: tutti fermi col gas premuto',r['f']=='luci' and r['n']==6 and max(r['v'])<.3,r['f'])
        await g.wait_for_timeout(4300); r=await E("()=>({f:__sim.gara.fase,v:Math.min(...__sim.gara.auto.map(A=>Math.hypot(A.car.vx,A.car.vy)))})"); dice('via: partono tutti',r['f']=='corsa' and r['v']>4,r); print('in gara',await quadri())
        await g.wait_for_timeout(6000); await g.keyboard.press('r'); await g.wait_for_timeout(200); r=await E("()=>({f:__sim.gara.fase,lat:__sim.TUA?0:0,rim:__sim.gara.auto[0].rimessa,pr:__sim.gara.auto[0].prog})"); dice('R in gara rimette in pista e non chiude la gara',r['f']=='corsa' and r['rim']==1,r)
        m1=await mem(); 
        for _ in range(5): await g.keyboard.press('g'); await g.wait_for_timeout(350)
        m2=await mem(); dice('memoria ferma dopo 5 ripartenze',m2[0]<=m1[0]+1 and m2[1]<=m1[1]+1,(m0,m1,m2))
        await E("()=>__sim.cambiaPista('dossi')"); await g.wait_for_timeout(500); r=await E("()=>[__sim.gara.fase,document.getElementById('garaH').hidden,__sim.G3.rivali.length]"); dice('cambiare pista chiude la gara',r==['no',True,0],r)
        await g.keyboard.press('g'); await g.wait_for_timeout(5600); await E("()=>__sim.setMode('piazzale')"); await g.wait_for_timeout(400); r=await E("()=>[__sim.gara.fase,__sim.G3.rivali.length]"); dice('piazzale chiude la gara',r==['no',0],r)
        await g.keyboard.press('g'); await g.wait_for_timeout(600); r=await E("()=>[__sim.gara.fase,__sim.stato?.mode]"); dice('G dal piazzale torna in pista',r[0]=='luci',r)
        await g.keyboard.press('Escape'); await g.wait_for_timeout(300); t=await E("()=>__sim.gara.t"); await g.wait_for_timeout(700); t2=await E("()=>__sim.gara.t"); dice('la pausa ferma anche la gara',t==t2,(t,t2)); await g.keyboard.press('Escape')
        await E("()=>__sim.setMode('piazzale')"); await g.wait_for_timeout(300); await E("()=>{ __sim.setMode('pista'); __sim.cambiaPista('originale'); }"); await g.wait_for_timeout(600); m3=await mem(); dice('finita la gara la memoria torna com era',m3[0]<=m0[0]+1 and m3[1]<=m0[1]+1,(m0,m3))
        await E("()=>__sim.avviaGara({seme:2,giri:1,anchIo:{...__sim.PILOTI[6]}})"); await E("()=>{ for(let n=0;n<240*60&&__sim.gara.fase!=='fine';n++) __sim.passoGara(1/240); }"); await g.wait_for_timeout(400)
        r=await E("()=>[__sim.gara.fase,document.getElementById('garaF').innerText.replaceAll('\\n',' | ')]"); dice('riquadro del risultato',r[0]=='fine',r[1]); await g.click('#garaF [data-r="0"]'); await g.wait_for_timeout(200); dice('torna alle prove',await E("()=>__sim.gara.fase==='no'&&document.getElementById('garaF').hidden"))
        print('ERR',errs); print('RISULTATO:','A POSTO' if not male and not errs else male); await b.close()
asyncio.run(main())
