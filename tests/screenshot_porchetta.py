"""Foto della Porchetta Turbo per il prima e dopo: cinque inquadrature (tre quarti davanti, davanti, fianco, tre quarti dietro, dall'alto)
con le ruote a 1×, 1,5× e 2× (cursore «Dimensione ruote (3D)»). Piazzale, auto ferma, sterzo dritto, niente cruscotto: si fotografa la tela 3D da sola.
Uso: .venv/bin/python tests/screenshot_porchetta.py <prefisso> [cartella]      → <cartella>/<prefisso>_<inquadratura>_<1x|1.5x|2x>.png
     con BANCO_GIOCO=<copia> fotografa un'altra versione (es. quella di prima). Stampa anche pezzi e triangoli dell'auto e l'angolo del parabrezza.
     Con CERCHIO=<chiave> monta un cerchio del catalogo. Con AUTO=<chiave> fotografa un'altra auto (controllo che le altre non siano cambiate)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
import asyncio, base64, io
from PIL import Image
from playwright.async_api import async_playwright
PRE = sys.argv[1] if len(sys.argv) > 1 else 'porchetta'
DIR = sys.argv[2] if len(sys.argv) > 2 else OUT
AUTO = os.environ.get('AUTO', 'porchetta')
CERCHIO = os.environ.get('CERCHIO')      # CERCHIO=<chiave>: monta un altro cerchio (es. tazzina); senza, quello di serie
os.makedirs(DIR, exist_ok=True)
RUOTE = tuple(r for r in (('1x', 1), ('1.5x', 1.5), ('2x', 2)) if r[0] in os.environ.get('RUOTE', '1x,1.5x,2x').split(','))      # RUOTE=1.5x: solo quella misura
# direzione da cui guarda la telecamera, nel sistema della scena: X = avanti dell'auto (h=0), Y = su, Z = fianco destro
VISTE = (('tre_quarti_davanti', (1.25, .62, 1.0)), ('davanti', (1, .16, 0)), ('fianco', (0, .08, 1)), ('tre_quarti_dietro', (-1.2, .75, 1.0)), ('alto', None))
# VISTE=raccordi: due primi piani del muso (parafango, faro, parabrezza). [direzione, campo in gradi, quanto avanti guardare in metri]
if os.environ.get('VISTE') == 'ruota': VISTE = (('ruota_tre_quarti', (1.0, .35, 1.25), 1.15, 1.12, 1.0),)      # la ruota destra davanti, da vicino; [.., avanti, di lato]
if os.environ.get('VISTE') == 'raccordi': VISTE = (('muso_tre_quarti_alto', (1.0, 1.05, .85), 2.7, .9), ('muso_fianco', (0, .10, 1), 2.5, .95))
METTI = """ws=>{ const S=__sim,c=S.car; S.setMode('piazzale'); S.setView('ibrida'); const w=document.querySelector('#wheelS'); w.value=ws; w.dispatchEvent(new Event('input'));
  Object.assign(c,{x:0,y:0,h:0,vx:0,vy:0,r:0,delta:0}); c.rdOK=false; for(let k=0;k<240;k++) S.step(1/240); Object.assign(c,{vx:0,vy:0,r:0,delta:0}); S.G3.rebuildCars(S.G3.carId); for(let k=0;k<60;k++) S.step(1/240); for(let k=0;k<200;k++) S.updateCam(1/60); }"""
# telecamera lontana e obiettivo stretto: quasi una proiezione da disegno tecnico, le proporzioni non si deformano
FOTO = """([d,campo,av,az])=>{ const G=__sim.G3,q=G.carM.g.position.clone(),f=G.C.fov,up=G.C.up.clone(); q.x+=av; q.z+=az||0; G.C.fov=campo; G.C.updateProjectionMatrix();
  G.S.traverse(o=>{ if(o.isMesh&&o.geometry.type==='ConeGeometry') o.visible=false; });      /* via i coni del piazzale: di fianco finivano davanti all'auto */
  if(d){ const n=Math.hypot(...d); G.C.position.set(q.x+d[0]/n*80,q.y+.35+d[1]/n*80,q.z+d[2]/n*80); G.C.lookAt(q.x,q.y+.35,q.z); }
  else { G.C.up.set(1,0,0); G.C.position.set(q.x,q.y+80,q.z); G.C.lookAt(q.x,q.y,q.z); }
  G.C.updateMatrixWorld(); G.R.render(G.S,G.C); const r=G.R.domElement.toDataURL('image/png'); G.C.fov=f; G.C.up.copy(up); G.C.updateProjectionMatrix(); return r; }"""
CONTA = "()=>{ let p=0,t=0; __sim.G3.carM.g.traverse(o=>{ if(o.isMesh&&o.visible){ p++; const q=o.geometry; t+=(q.index?q.index.count:q.attributes.position.count)/3; } }); return [p,t]; }"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio']); errs = []
        g = await (await b.new_context(viewport={'width': 1440, 'height': 900}, device_scale_factor=2)).new_page(); g.on('pageerror', lambda e: errs.append(str(e)))
        await g.add_init_script('window.__freeze=true'); await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); await g.wait_for_timeout(500)
        if await g.evaluate("()=>!document.body.classList.contains('solo')"): await g.click('#panX')
        await g.evaluate("c=>document.querySelector(`#carS button[data-c=\"${c}\"]`).click()", AUTO)
        if CERCHIO: await g.locator(f'#cerS [data-k="{CERCHIO}"]').first.dispatch_event('click')
        await g.evaluate("()=>__sim.scegliQualita('alta')")
        for nr, ws in RUOTE:
            await g.evaluate(METTI, ws); await g.wait_for_timeout(300)
            if nr == RUOTE[-1][0]: print(AUTO, f'pezzi e triangoli (ruote {nr}):', await g.evaluate(CONTA))
            for nv, d, *pp in VISTE:
                campo, av, az = (list(pp)+[0])[:3] if pp else (4.2, 0, 0)
                u = await g.evaluate(FOTO, [d, campo, av, az]); im = Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'); W, H = im.size
                h = H*(.95 if nv == 'alto' else .80); w = min(W, h*1.5); h = w/1.5      # stessa cornice 3:2 per tutte; dall'alto un po' più largo, se no a 2x l'auto tocca i bordi
                im.crop((int(W/2-w/2), int(H/2-h/2), int(W/2+w/2), int(H/2+h/2))).resize((1500, 1000), Image.LANCZOS).save(os.path.join(DIR, f'{PRE}_{nv}_{nr}.png'))
        print('ERR', errs); await b.close()
asyncio.run(main())
