"""Foto dei cerchi, per il controllo visivo.

Uso:  .venv/bin/python tests/screenshot_cerchi.py [catalogo|auto|gioco|misure|pannello ...]      (senza niente: tutto)      → tests/output/cerchi_*.png
  catalogo   un primo piano per ogni cerchio, montato su un'auto (quella che lo porta di serie, o la Classica)
  auto       ogni auto col suo cerchio di serie, di fianco e di tre quarti
  gioco      tutte le auto alla distanza e con la telecamera del gioco
  misure     sinistra e destra della girante; ruota piccola, normale e grande; ruota sterzata e auto coricata
  pannello   la parte del pannello, su Mac e su telefono
Le auto le legge da CARS: con BANCO_GIOCO=<altra copia> fotografa anche quelle che qui non ci sono.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
import asyncio, base64, io
from PIL import Image, ImageDraw, ImageFont
from playwright.async_api import async_playwright
COSA = sys.argv[1:] or ['catalogo', 'auto', 'gioco', 'misure', 'pannello']
try: F = ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc', 26)
except OSError: F = ImageFont.load_default()
METTI = """([h,modo])=>{ const S=__sim,c=S.car; S.setMode(modo); S.setView('ibrida'); const z=document.querySelector('#zoomS'); z.value=1; z.dispatchEvent(new Event('input'));
  if(modo==='piazzale') Object.assign(c,{x:0,y:0,h}); else { let i=0; S.TAN.forEach((t,k)=>{ if(t[0]>S.TAN[i][0]) i=k; });      /* dove la pista va di traverso sullo schermo: lì le ruote si vedono */
    Object.assign(c,{x:S.CL[i][0],y:S.CL[i][1],h:Math.atan2(S.TAN[i][1],S.TAN[i][0])}); }
  Object.assign(c,{vx:Math.cos(c.h)*3,vy:Math.sin(c.h)*3,r:0,delta:0}); c.rdOK=false; for(let k=0;k<60;k++) S.step(1/240); for(let k=0;k<400;k++) S.updateCam(1/60); }"""
# foto col teleobiettivo: telecamera lontana e zoom stretto, così non taglia l'auto e non deforma. ruota = numero della ruota da guardare, o null per tutta l'auto
TELE = """([d,ruota,campo])=>{ const G=__sim.G3, q=G.carM.g.position.clone(); q.y+=.8; if(ruota!=null) G.carM.wheels[ruota].hold.getWorldPosition(q); const n=Math.hypot(...d), f=G.C.fov; G.C.fov=campo; G.C.updateProjectionMatrix();
  G.C.position.set(q.x+d[0]/n*70,q.y+d[1]/n*70,q.z+d[2]/n*70); G.C.lookAt(q.x,q.y,q.z); G.C.updateMatrixWorld(); G.R.render(G.S,G.C); const r=G.R.domElement.toDataURL(); G.C.fov=f; G.C.updateProjectionMatrix(); return r; }"""


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio']); errs = []
        g = await (await b.new_context(viewport={'width': 1200, 'height': 900}, device_scale_factor=2)).new_page(); g.on('pageerror', lambda e: errs.append(str(e)))
        await g.add_init_script('window.__freeze=true'); await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); await g.wait_for_timeout(500)
        if await g.evaluate("()=>!document.body.classList.contains('solo')"): await g.click('#panX')
        AUTO, CAT, SERIE = await g.evaluate("async()=>{ const m=await import('/js/parametri.js'), c=await import('/js/cerchi.js'); return [Object.entries(m.CARS).map(([k,v])=>[k,v.name]),Object.entries(c.CERCHI).map(([k,v])=>[k,v.nome]),c.DI_SERIE]; }")
        NOME = dict(CAT); chi = {v: k for k, v in SERIE.items()}
        async def auto(a): await g.evaluate("c=>document.querySelector(`#carS button[data-c=\"${c}\"]`).click()", a)
        async def cerchio(k): await g.evaluate("k=>document.querySelector(`#cerS button[data-k=\"${k}\"]`).click()", k)
        async def ruote(v): await g.evaluate("v=>{ const e=document.querySelector('#wheelS'); e.value=v; e.dispatchEvent(new Event('input')); }", v); await g.wait_for_timeout(200)
        async def tele(d, ruota, campo, w, h):
            await g.wait_for_timeout(250); u = await g.evaluate(TELE, [d, ruota, campo]); im = Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'); W, H = im.size; k = min(W/w, H/h)
            return im.crop((int(W/2-w*k/2), int(H/2-h*k/2), int(W/2+w*k/2), int(H/2+h*k/2))).resize((w, h), Image.LANCZOS)
        def scritta(im, t): d = ImageDraw.Draw(im); d.rectangle((0, 0, d.textlength(t, font=F)+16, 36), fill='#111'); d.text((8, 4), t, fill='#ffd23f', font=F); return im
        def tavola(L, col): w, h = L[0].size; M = Image.new('RGB', (w*col, h*((len(L)+col-1)//col)), '#222'); [M.paste(t, (i%col*w, i//col*h)) for i, t in enumerate(L)]; return M
        async def salva(im, n): im.save(os.path.join(OUT, f'cerchi_{n}.png')); print('foto', os.path.join(OUT, f'cerchi_{n}.png'))
        presenti = [a for a, _ in AUTO]
        if 'catalogo' in COSA:
            L = []
            for k, n in CAT:
                a = chi.get(k) if chi.get(k) in presenti else 'classica'
                await auto(a); await g.evaluate(METTI, [0, 'piazzale']); await cerchio(k); L.append(scritta(await tele([.35, .35, 1], 1, 1.35, 480, 480), n))
            await salva(tavola(L, 5), 'catalogo')
        if 'auto' in COSA:
            L = []
            for a, n in AUTO:
                await auto(a); await g.evaluate(METTI, [0, 'piazzale']); L.append(scritta(await tele([0, .25, 1], None, 4.6, 760, 420), f'{n}: {NOME[SERIE[a]]}')); L.append(await tele([-1.1, .95, 1], None, 5, 760, 420))
            await salva(tavola(L, 4), 'auto')
        if 'gioco' in COSA:
            L = []
            for a, _ in AUTO:
                await auto(a); await g.evaluate(METTI, [0, 'pista']); await g.wait_for_timeout(400); await g.screenshot(path=os.path.join(OUT, '_c.png')); im = Image.open(os.path.join(OUT, '_c.png')).convert('RGB')
                if a == 'classica': await salva(im, 'gioco_intera')
                x, y = await g.evaluate("()=>{ const G=__sim.G3,v=G.carM.g.position.clone(); v.y+=.8; v.project(G.C); const r=document.querySelector('#gl').getBoundingClientRect(); return [(r.x+(v.x+1)/2*r.width)*2,(r.y+(1-v.y)/2*r.height)*2]; }"); L.append(im.crop((int(x-240), int(y-240), int(x+240), int(y+240))))
            await salva(tavola(L, 4), 'gioco'); os.remove(os.path.join(OUT, '_c.png'))
        if 'misure' in COSA:
            L = []; await auto('classica'); await g.evaluate(METTI, [0, 'piazzale']); await cerchio('ventola')
            L.append(scritta(await tele([.1, .2, 1], 1, 1.35, 480, 480), 'destra')); L.append(scritta(await tele([.1, .2, -1], 0, 1.35, 480, 480), 'sinistra: specchiata'))
            for v in (1, 2, 3.5):
                await ruote(v)
                for k in ('piatto', 'colapasta'): await cerchio(k); L.append(scritta(await tele([.35, .6, 1], 1, 1.1*max(1, v*.75), 480, 480), f'ruota {v}x'))
            await ruote(2)
            for k in ('piatto', 'stella', 'gettoni', 'rete'):      # sterzo tutto da una parte, auto coricata
                await cerchio(k); await g.evaluate("()=>{ const c=__sim.car; c.delta=.5; c.phi=.06; }"); L.append(scritta(await tele([.5, .9, 1], 1, 1.6, 480, 480), 'sterzata')); await g.evaluate("()=>{ const c=__sim.car; c.delta=0; c.phi=0; }")
            await cerchio('serie'); await auto('catorcham'); await g.evaluate(METTI, [0, 'piazzale']); L.append(scritta(await tele([.5, .5, 1], 0, 2, 480, 480), 'ruota opposta, da dentro'))
            await salva(tavola(L, 5), 'misure')
        if 'pannello' in COSA:
            for nome, opz in (('mac', dict(viewport={'width': 1280, 'height': 1000}, device_scale_factor=2)), ('telefono', dict(viewport={'width': 667, 'height': 375}, device_scale_factor=2, has_touch=True, is_mobile=True))):
                q = await (await b.new_context(**opz)).new_page(); q.on('pageerror', lambda e: errs.append(str(e))); await q.goto(PAGE); await q.wait_for_function('()=>!!window.__sim'); await q.wait_for_timeout(400)
                if await q.evaluate("()=>document.body.classList.contains('solo')"): await q.evaluate("()=>document.querySelector('#panX').click()")
                await q.evaluate("()=>document.querySelector('#sezT [data-apri=\"1\"]').click()"); await q.evaluate("()=>document.querySelector('#carS [data-c=\"porchetta\"]').click()"); await q.evaluate("()=>document.querySelector('#cerS [data-k=\"rete\"]').click()")
                await q.evaluate("()=>document.querySelector('#carS').scrollIntoView()"); await q.wait_for_timeout(700); await q.screenshot(path=os.path.join(OUT, f'cerchi_pannello_{nome}.png')); print('foto', os.path.join(OUT, f'cerchi_pannello_{nome}.png'))
                if nome == 'telefono':      # lo schermo è basso: scorro l'elenco e metto gli scatti uno sotto l'altro
                    L = []
                    for k in ('serie', 'ciccione', 'stella', 'fili', 'piatto'):
                        await q.evaluate("k=>document.querySelector(`#cerS [data-k=\"${k}\"]`).scrollIntoView({block:'start'})", k); await q.wait_for_timeout(200); L.append(Image.open(io.BytesIO(await q.screenshot())).convert('RGB'))
                    await salva(tavola(L, 2), 'pannello_telefono_elenco')
        print('ERR', errs); await b.close()
asyncio.run(main())
