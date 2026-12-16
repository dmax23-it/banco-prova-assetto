"""Crea le serie di campioni che il gioco offre già pronte (snd/serie_*.wav), usando l'officina del suono.

Uso:  .venv/bin/python strumenti/crea_serie.py            tutte
      .venv/bin/python strumenti/crea_serie.py quattro    solo quella
L'elenco di SUONI deve andare d'accordo con SERIE in js/campioni.js. Il caso (soffio, tremolio) cambia ogni volta: due serie rifatte non sono uguali al bit.
"""
import asyncio, base64, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'tests'))
from _comune import ROOT, ROOT_URL
from playwright.async_api import async_playwright
SUONI = {'gioco': 'Come nel gioco', 'quattro': 'Quattro grintoso', 'sei': 'Sei in linea'}
JS = """async n=>{ const o=__officina, s=await o.creaSerie(o.PRONTE[n],n), r=new FileReader(); return new Promise(f=>{ r.onload=()=>f(r.result.split(',')[1]); r.readAsDataURL(s.file); }); }"""


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); g = await b.new_page(); await g.goto(ROOT_URL+'officina/'); await g.wait_for_function('window.__officina')
        for k in sys.argv[1:] or SUONI:
            d = base64.b64decode(await g.evaluate(JS, SUONI[k])); open(os.path.join(ROOT, 'snd', f'serie_{k}.wav'), 'wb').write(d); print(f'snd/serie_{k}.wav  {SUONI[k]}  {len(d)/1e6:.1f} MB')
        await b.close()
asyncio.run(main())
