import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""Quanto costa disegnare la vista 3D: millisecondi a fotogramma (processore + scheda video, senza fisica né audio), ordini di disegno e triangoli.
Da solo su tre piste nelle tre qualità, poi in gara con 7 avversari. Schermo pieno del MacBook Air M2 e formato telefono.
Uso: .venv/bin/python tests/costo_3d.py     — con BANCO_GIOCO=<cartella> misura un'altra versione.
Il formato telefono è calcolato dal Mac: serve a confrontare prima e dopo, non dice quanto va un iPhone. Mentre gira non usare altro: i tempi ballano"""
import asyncio
from playwright.async_api import async_playwright
from screenshot_luce import METTI, COSTO
GARA = """()=>{ const S=__sim; if(S.pista!=='originale') S.cambiaPista('originale'); S.setView('ibrida'); S.avviaGara({seme:3,giri:3,avversari:7,anchIo:{...S.PILOTI[6]}}); for(let n=0;n<240*6.8;n++) S.passoGara(1/240); for(let k=0;k<90;k++) S.updateCam(1/30); }"""
CONTA = "()=>{ const G=__sim.G3,i=G.R.info; G.R.render(G.S,G.C); return [i.render.calls,i.render.triangles,G.R.domElement.width+'x'+G.R.domElement.height,G.rivali.length]; }"
SCHERMI = (('Mac', dict(viewport={'width': 1470, 'height': 956}, device_scale_factor=2)), ('telefono', dict(viewport={'width': 932, 'height': 430}, device_scale_factor=3, has_touch=True, is_mobile=True)))
LIMITE = 6      # ms sul Mac, in gara con 7 avversari a qualità alta (.claude/agents/motore-3d.md)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio']); errs = []; gara = 0
        print(f"{'schermo':10}{'situazione':14}{'qualità':9}{'ms':>6}{'ordini':>8}{'triangoli':>11}  punti")
        for nome, o in SCHERMI:
            c = await b.new_context(**o); g = await c.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); await g.add_init_script('window.__freeze=true'); await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); await g.wait_for_timeout(600)
            if await g.evaluate("()=>!document.body.classList.contains('solo')"): await g.click('#panX')      # col pannello aperto la vista è più stretta
            for caso in ('originale', 'parabolica', 'dossi', 'gara'):
                for q in ('alta', 'media', 'leggera'):
                    await g.evaluate('q=>__sim.scegliQualita(q)', q)
                    if caso != 'gara': await g.evaluate(METTI, [caso, .5, 'ibrida', 0])
                    elif q == 'alta': await g.evaluate(GARA)
                    await g.wait_for_timeout(600); ms = await g.evaluate(COSTO); n, t, punti, riv = await g.evaluate(CONTA)
                    if caso == 'gara' and riv != 7: errs.append(f'avversari {riv}, attesi 7')
                    if caso == 'gara' and q == 'alta' and nome == 'Mac': gara = ms
                    print(f"{nome:10}{'gara, 7 avv.' if caso == 'gara' else caso:14}{q:9}{ms:6.2f}{n:8}{t:11}  {punti}", flush=True)
            await c.close()
        print('ERR', errs); print('RISULTATO:', 'DA SISTEMARE' if errs or gara > LIMITE else 'A POSTO', f'(gara sul Mac {gara} ms, limite {LIMITE})'); await b.close()
asyncio.run(main())
