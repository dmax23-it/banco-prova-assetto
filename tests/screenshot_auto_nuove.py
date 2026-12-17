"""Foto delle auto speciali: da dietro nella visuale di gioco, tre quarti davanti, dall'alto, in 2D; il gruppo con le vecchie; una gara «uguali» coi colori degli avversari.
Uso: .venv/bin/python tests/screenshot_auto_nuove.py      → tests/output/auto_nuove_*.png      Stampa anche quanti pezzi e triangoli costa ogni auto."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
import asyncio, base64, io
from PIL import Image
from playwright.async_api import async_playwright
TUTTE = ['classica', 'corta', 'lunga', 'cavilli', 'merenders', 'catorcham', 'porchetta', 'generale', 'dieta', 'orecchia']
METTI = """([h,modo,vista])=>{ const S=__sim,c=S.car; S.setMode(modo); S.setView(vista); const z=document.querySelector('#zoomS'); z.value=z.max; z.dispatchEvent(new Event('input'));
  if(modo==='piazzale') Object.assign(c,{x:0,y:0,h}); else { let i=0; S.TAN.forEach((t,k)=>{ if(t[1]>S.TAN[i][1]) i=k; }); Object.assign(c,{x:S.CL[i][0],y:S.CL[i][1],h:Math.atan2(S.TAN[i][1],S.TAN[i][0])}); } Object.assign(c,{vx:Math.cos(c.h)*3,vy:Math.sin(c.h)*3,r:0,delta:0}); c.rdOK=false; for(let k=0;k<60;k++) S.step(1/240); for(let k=0;k<400;k++) S.updateCam(1/60); }"""
VICINO = """d=>{ const G=__sim.G3,q=G.carM.g.position,n=Math.hypot(...d),f=G.C.fov; G.C.fov=4.8; G.C.updateProjectionMatrix(); G.C.position.set(q.x+d[0]/n*70,q.y+.6+d[1]/n*70,q.z+d[2]/n*70); G.C.lookAt(q.x,q.y+.6,q.z); G.C.updateMatrixWorld();
                  G.R.render(G.S,G.C); const r=G.R.domElement.toDataURL(); G.C.fov=f; G.C.updateProjectionMatrix(); return r; }"""
DOVE = "async()=>{ await new Promise(r=>setTimeout(r,350)); const G=__sim.G3,v=G.carM.g.position.clone(); v.y+=0.8; v.project(G.C); const r=document.querySelector('#gl').getBoundingClientRect(); return [r.x+(v.x+1)/2*r.width,r.y+(1-v.y)/2*r.height]; }"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio']); errs = []; T = os.path.join(OUT, '_t.png')
        g = await (await b.new_context(viewport={'width': 1440, 'height': 900}, device_scale_factor=3)).new_page(); g.on('pageerror', lambda e: errs.append(str(e)))
        await g.add_init_script('window.__freeze=true'); await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); await g.wait_for_timeout(500)
        if await g.evaluate("()=>!document.body.classList.contains('solo')"): await g.click('#panX')
        async def foto(x, y, w, h, dim):
            await g.wait_for_timeout(350); await g.screenshot(path=T, clip={'x': max(0, x-w/2), 'y': max(0, y-h/2), 'width': w, 'height': h}); return Image.open(T).convert('RGB').resize(dim)
        gruppo = Image.new('RGB', (4*600, 3*500))
        for n, a in enumerate(TUTTE):
            await g.evaluate("c=>document.querySelector(`#carS button[data-c=\"${c}\"]`).click()", a)
            await g.evaluate(METTI, [-1.0, 'piazzale', 'ibrida']); gruppo.paste(await foto(*await g.evaluate(DOVE), 230, 192, (600, 500)), (n%4*600, n//4*500))
            print(a, 'pezzi e triangoli:', await g.evaluate("()=>{ let p=0,t=0; __sim.G3.carM.g.traverse(o=>{ if(o.isMesh){ p++; const q=o.geometry; t+=(q.index?q.index.count:q.attributes.position.count)/3; } }); return [p,t]; }"))
            if n < 3: continue
            M = Image.new('RGB', (1600, 1200))
            await g.evaluate(METTI, [0, 'pista', 'ibrida']); x, y = await g.evaluate(DOVE); M.paste(await foto(x, y, 400, 300, (800, 600)), (0, 0))
            await g.evaluate(METTI, [-1.0, 'piazzale', 'ibrida']); M.paste(await foto(*await g.evaluate(DOVE), 240, 180, (800, 600)), (800, 0))
            await g.evaluate(METTI, [1.57, 'piazzale', 'ibrida']); await g.wait_for_timeout(350)      # dall'alto a piombo: il gioco non lo fa mai, sposto io la telecamera
            # disegno e copia nello stesso istante, se no il ciclo del gioco rimette la sua telecamera
            u = await g.evaluate("()=>{ const G=__sim.G3, q=G.carM.g.position; G.C.position.set(q.x,q.y+26,q.z+.01); G.C.lookAt(q.x,q.y,q.z); G.C.updateMatrixWorld(); G.R.render(G.S,G.C); return G.R.domElement.toDataURL('image/png'); }")
            im = Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'); W, H = im.size; l = H*.44; M.paste(im.crop((int(W/2-l*2/3), int(H/2-l/2), int(W/2+l*2/3), int(H/2+l/2))).resize((800, 600)), (0, 600))
            await g.evaluate(METTI, [1.57, 'piazzale', '2d']); await g.evaluate("()=>{ Object.assign(__sim.car,{vx:0,vy:0}); window.__freeze=false; }"); await g.wait_for_timeout(1500); await g.evaluate("()=>{ window.__freeze=true; }")
            q = await g.evaluate("()=>{ const c=[...document.querySelectorAll('canvas')].sort((a,b)=>b.getBoundingClientRect().width-a.getBoundingClientRect().width)[0].getBoundingClientRect(); return [c.x+c.width/2,c.y+c.height/2]; }"); M.paste(await foto(*q, 260, 195, (800, 600)), (800, 600))
            M.save(os.path.join(OUT, f'auto_nuove_{a}.png'))
        # le ali che si muovono: a zero, di fabbrica, al massimo del cursore
        A = Image.new('RGB', (3*700, 2*440))
        for n, a in enumerate(['dieta', 'orecchia']):
            for k, v in enumerate([0, None, 3]):
                await g.evaluate("([c,v])=>{ const b=document.querySelector(`#carS button[data-c=\"${c}\"]`); b.click(); b.click(); if(v!==null) for(const q of ['alaF','alaR']){ const e=document.getElementById('s_'+q); e.value=v; e.dispatchEvent(new Event('input')); } }", [a, v]); await g.evaluate(METTI, [0, 'piazzale', 'ibrida']); await g.wait_for_timeout(400)
                u = await g.evaluate(VICINO, (.9, .75, 1.3)); im = Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'); W, H = im.size; w = min(W, H*1.2); h = w*440/700
                A.paste(im.crop((int(W/2-w/2), int(H/2-h/2), int(W/2+w/2), int(H/2+h/2))).resize((700, 440)), (k*700, n*440))
            await g.evaluate("c=>document.querySelector(`#carS button[data-c=\"${c}\"]`).click()", a)
        A.save(os.path.join(OUT, 'auto_nuove_ali.png'))
        # i due fianchi e il retro da vicino, per cercare vetri bucati e numeri a rovescio. Telecamera lontana e zoom stretto: vicina, il gioco taglierebbe via l'auto
        F = Image.new('RGB', (3*700, len(TUTTE[3:])*440))
        for n, a in enumerate(TUTTE[3:]):
            await g.evaluate("c=>document.querySelector(`#carS button[data-c=\"${c}\"]`).click()", a); await g.evaluate(METTI, [0, 'piazzale', 'ibrida']); await g.wait_for_timeout(400)
            for k, d in enumerate([(0, .6, 1.6), (0, .6, -1.6), (-1.2, 1.1, 1)]):
                u = await g.evaluate(VICINO, d)
                im = Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'); W, H = im.size; w = min(W, H*1.2); h = w*440/700
                F.paste(im.crop((int(W/2-w/2), int(H/2-h/2), int(W/2+w/2), int(H/2+h/2))).resize((700, 440)), (k*700, n*440))
        F.save(os.path.join(OUT, 'auto_nuove_fianchi.png'))
        gruppo.save(os.path.join(OUT, 'auto_nuove_gruppo.png'))
        G = Image.new('RGB', (1500, 2640))      # la griglia di partenza con altre uguali alla tua: i colori degli avversari devono stare bene su ogni forma
        for k, a in enumerate(TUTTE[3:]):
            await g.evaluate("c=>document.querySelector(`#carS button[data-c=\"${c}\"]`).click()", a)
            await g.evaluate("()=>{ const S=__sim; S.setView('ibrida'); S.setMode('pista'); S.avviaGara({seme:1,giri:1,auto:'uguali'}); for(let i=0;i<240*6;i++) S.passoGara(1/240); for(let i=0;i<400;i++) S.updateCam(1/60); }"); await g.evaluate("()=>{window.__freeze=false}"); await g.wait_for_timeout(500); await g.evaluate("()=>{window.__freeze=true}")
            x, y = await g.evaluate(DOVE); G.paste(await foto(x, y, 750, 660, (750, 660)), (k%2*750, k//2*660))
        G.save(os.path.join(OUT, 'auto_nuove_gara.png')); os.remove(T); print('ERR', errs); await b.close()
asyncio.run(main())
