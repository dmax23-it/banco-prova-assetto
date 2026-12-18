"""Foto del garage (menuauto.js) per il controllo visivo: Mac, telefono in verticale e in orizzontale.

Uso:  .venv/bin/python tests/screenshot_garage.py      → tests/output/garage_*.png
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
import asyncio
from playwright.async_api import async_playwright

async def foto(b, nome, w, h, passi, mobile=False):
    ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if mobile else 1, is_mobile=mobile, has_touch=mobile)
    g = await ctx.new_page(); errs = []; g.on('pageerror', lambda e: errs.append(str(e)))
    await g.goto(PAGE); await g.wait_for_timeout(1500)
    await g.evaluate("()=>{ document.getElementById('garageB').click(); }"); await g.wait_for_timeout(800)
    for p in passi: await g.evaluate(p[0]); await g.wait_for_timeout(p[1])
    await g.evaluate("()=>{ const o=__sim.garage.giro; o.fermo=99; }")      # telecamera ferma per la foto
    await g.screenshot(path=os.path.join(OUT, f'garage_{nome}.png')); print(nome, 'errori', errs); await ctx.close()

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        await foto(b, 'mac_classica', 1440, 900, [])
        await foto(b, 'mac_sacchi_rialzo', 1440, 900, [("__sim.garage.sacco(0.2); __sim.garage.sacco(-1.9); __sim.garage.rialzo(1)", 7000)])
        await foto(b, 'mac_merenders_vicino', 1440, 900, [("__sim.garage.mostra('merenders'); Object.assign(__sim.garage.giro,{yaw:0.9,pitch:0.18,dist:5.5})", 900)])
        await foto(b, 'mac_alzata', 1440, 900, [("__sim.garage.mostra('catorcham'); __sim.garage.alza(0.6)", 1000)])
        await foto(b, 'mac_caduta_finita', 1440, 900, [("__sim.garage.mostra('cavilli'); __sim.garage.alza(0.4)", 6500)])
        await foto(b, 'telefono_verticale', 390, 844, [("__sim.garage.sacco(0)", 1200)], True)
        await foto(b, 'telefono_orizzontale', 844, 390, [], True)
        # il pulsante sul banco
        ctx = await b.new_context(viewport={'width': 1440, 'height': 900}); g = await ctx.new_page(); await g.goto(PAGE); await g.wait_for_timeout(1500)
        await g.screenshot(path=os.path.join(OUT, 'garage_pulsante_banco.png')); await ctx.close()
        await b.close()

asyncio.run(main())
