import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""Qualità grafica e audio su filo a parte: il suono esce davvero, la qualità automatica scende quando serve, si ferma se non serve, la scelta resta salvata."""
import asyncio
from playwright.async_api import async_playwright
no = 0
def ok(n, v, extra=''):
    global no; no += not v; print('ok ' if v else 'NO ', n, extra)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=no-user-gesture-required']); err = []
        async def apri(tel):
            c = await b.new_context(**(dict(viewport={'width': 932, 'height': 382}, device_scale_factor=3, has_touch=True, is_mobile=True) if tel else dict(viewport={'width': 1440, 'height': 900}, device_scale_factor=2)))
            g = await c.new_page(); g.on('pageerror', lambda e: err.append(str(e))); await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); return g
        for tel, att in ((False, 'alta'), (True, 'media')):
            g = await apri(tel); ok(f"parte {att} su {'telefono' if tel else 'computer'}", await g.evaluate('()=>__sim.qual.ora') == att, await g.evaluate("()=>[gl.width,gl.height]"))
            if not tel: await g.mouse.click(700, 450)
            else: await g.touchscreen.tap(460, 200)
            await g.wait_for_timeout(1200)
            v = await g.evaluate("""async()=>{const S=__sim,A=S.AU,a=new Float32Array(A.an.fftSize); S.kb.gas=1; let m=0; for(let i=0;i<40;i++){ A.an.getFloatTimeDomainData(a); m=Math.max(m,...a.map(Math.abs)); await new Promise(r=>setTimeout(r,50)); } S.kb.gas=0; return {filo:!!A.filo,stato:A.ctx.state,picco:m}}""")
            ok('audio su filo a parte e si sente', v['filo'] and v['picco'] > 0.02, v)
            e = await g.evaluate("""async()=>{const S=__sim; S.AE.hit=3; await new Promise(r=>setTimeout(r,200)); return S.AE.hit}"""); ok('il colpo parte una volta sola', e == 0)
        # fotogrammi finti: controllaQualita riceve solo l'orologio, quindi posso fingere un telefono lento
        prova = """fps=>{ const S=__sim; window.__q=S.qual; S.scegliQualita('auto'); S.stato.pausa=false; let t=1e6; const visti=[]; for(let s=0;s<30;s++){ const f=fps[S.qual.ora]; for(let i=0;i<f;i++){ t+=1000/f; S.controllaQualita(t); } if(visti.at(-1)!==S.qual.ora) visti.push(S.qual.ora); } return {visti,fermo:S.qual.fermo}; }"""
        for nome, f, att, fermo in (('telefono veloce', dict(alta=60, media=60, leggera=60), ['media'], False), ('telefono lento', dict(alta=25, media=38, leggera=58), ['media', 'leggera'], False), ('bloccato a 30 dal risparmio energetico', dict(alta=30, media=30, leggera=30), ['media', 'leggera', 'media'], True)):
            r = await g.evaluate(prova, f); ok(nome, r['visti'] == att and r['fermo'] == fermo, r)
        await g.evaluate("()=>document.querySelector('#qualS [data-q=leggera]').click()"); await g.wait_for_timeout(1500); await g.reload(); await g.wait_for_function('()=>!!window.__sim'); ok('la scelta resta dopo la ricarica', await g.evaluate("()=>__sim.qual.scelta+__sim.qual.ora") == 'leggeraleggera')
        for q in ('alta', 'media', 'leggera'):
            await g.evaluate("q=>{__sim.scegliQualita(q); document.getElementById('tel').hidden=false}", q); await g.wait_for_timeout(900); await g.screenshot(path=os.path.join(OUT, f'qualita_{q}.png'))
        ok('nessun errore', not err, err); print('RISULTATO:', 'DA SISTEMARE' if no else 'A POSTO'); await b.close()
asyncio.run(main())
