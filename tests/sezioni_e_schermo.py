import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""Sezioni del pannello con la freccia (aprire, chiudere, tutte, ricordate dopo la ricarica) e schermo intero (pulsante, tasto F, pannello che torna)."""
import asyncio
from playwright.async_api import async_playwright
ko = []
def ok(n, v, extra=''):
    if not v: ko.append(n)
    print('ok ' if v else 'NO ', n, extra)
APERTE = "()=>[...document.querySelectorAll('.sez')].filter(s=>!s.lastElementChild.hidden).map(s=>s.querySelector('button').textContent)"
SOLO = "()=>document.body.classList.contains('solo')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1440, 'height': 900}); err = []; pg.on('pageerror', lambda e: err.append(str(e)))
        foto = lambda n: pg.screenshot(path=os.path.join(OUT, f'sez_{n}.png')); ap = lambda: pg.evaluate(APERTE); tit = lambda t: pg.locator('.sez h2 button', has_text=t).first
        await pg.goto(PAGE); await pg.wait_for_function('()=>!!window.__sim'); await pg.wait_for_timeout(800)
        n = await pg.locator('.sez').count(); ok('tutti i titoli sono sezioni', n == await pg.locator('#panel h2').count() and n >= 14, n); ok('alla prima apertura solo Dove', await ap() == ['Dove']); await foto('1_chiuse')
        h = await pg.evaluate("()=>[panel.scrollHeight,panel.clientHeight]"); print('   altezza con sezioni chiuse', h)
        mac = lambda t: pg.locator('.macroT button', has_text=t).first
        ok('sei macro categorie, aperta solo Guida', await pg.locator('.macro').count() == 6 and await pg.evaluate("()=>[...document.querySelectorAll('.macroT button')].filter(b=>b.getAttribute('aria-expanded')==='true').map(b=>b.firstChild.textContent)") == ['Guida'])
        ok('i cursori da sviluppatore stanno in «Solo sviluppatore»', await pg.evaluate("()=>['s_muF','s_mass','s_cMax','s_lockT','s_wtScale','s_teMu','s_mRuota','luce_grana','sc_scoppiV'].every(id=>document.getElementById(id).closest('#mac_sviluppo'))"))
        ok('quelli del cliente restano fuori', await pg.evaluate("()=>['s_springF','s_clr','s_camF','s_bias','s_alaF','s_rFin','s_tc','audVol','zoomS'].every(id=>!document.getElementById(id).closest('#mac_sviluppo'))"))
        await mac('Assetto').click(); await pg.wait_for_timeout(150)
        await tit('Freni').click(); await pg.wait_for_timeout(250); ok('si apre Freni', 'Freni' in await ap()); ok('il contenuto si vede', await pg.locator('#s_brkP').is_visible()); await foto('2_freni')
        s0 = await pg.evaluate("()=>__sim.stato.pausa"); await pg.keyboard.press('Space'); ok('la barra spaziatrice non richiude la sezione', 'Freni' in await ap())
        await pg.evaluate("()=>{panel.scrollTop=s_bias.closest('.row').getBoundingClientRect().top-panel.getBoundingClientRect().top+panel.scrollTop-40}"); await pg.wait_for_timeout(200); y = await tit('Freni').bounding_box(); await foto('3_titolo_fermo')
        ok('il titolo aperto resta visibile scorrendo', y['y'] >= 60 and y['y'] < 900, y['y']); await tit('Freni').click(); await pg.wait_for_timeout(200); y = await tit('Freni').bounding_box(); ok('si richiude e il titolo resta sotto gli occhi', 'Freni' not in await ap() and 60 <= y['y'] < 900, y['y'])
        await tit('Gomme').click(); await pg.wait_for_timeout(300); ok('il grafico della gomma è disegnato', await pg.evaluate("()=>{const c=tyreCv; return c.clientWidth>200&&c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(v=>v>0)&&Math.abs(c.width/c.clientWidth-Math.min(2,devicePixelRatio))<.02}"))
        await pg.wait_for_timeout(900); await pg.reload(); await pg.wait_for_function('()=>!!window.__sim'); ok('dopo la ricarica restano come le ho lasciate', await ap() == ['Dove', 'Gomme'], await ap())
        await pg.click('[data-apri="1"]'); ok('apri tutte', len(await ap()) == n); await pg.wait_for_timeout(200); await foto('4_tutte'); print('   altezza con sezioni aperte', await pg.evaluate("()=>panel.scrollHeight")); await pg.click('[data-apri="0"]'); ok('chiudi tutte', not await ap())
        # ---- schermo intero
        await pg.click('#interoB'); await pg.wait_for_timeout(700); ok('schermo intero col pulsante, pannello chiuso', await pg.evaluate('()=>!!document.fullscreenElement') and await pg.evaluate(SOLO)); await foto('5_intero')
        r = await pg.evaluate("()=>{const r=stage.getBoundingClientRect(); return [r.width-innerWidth,r.height-innerHeight]}"); ok('la pista riempie lo schermo', max(map(abs, r)) < 1, r)
        await pg.click('#panX'); ok('la linguetta apre le regolazioni anche lì', not await pg.evaluate(SOLO)); await pg.click('#panX')
        await pg.keyboard.press('f'); await pg.wait_for_timeout(700); ok('F esce e il pannello torna', not await pg.evaluate('()=>!!document.fullscreenElement') and not await pg.evaluate(SOLO))
        await pg.click('#panX'); await pg.keyboard.press('f'); await pg.wait_for_timeout(500); await pg.keyboard.press('f'); await pg.wait_for_timeout(500); ok('se il pannello era chiuso, resta chiuso', await pg.evaluate(SOLO)); await pg.click('#panX')
        await mac('Assetto').click(); await tit('I miei assetti').click(); await pg.click('#myName'); await pg.keyboard.type('fuffa'); ok('F in un nome è una lettera', await pg.input_value('#myName') == 'fuffa' and not await pg.evaluate('()=>!!document.fullscreenElement'))
        for w, h in [(1000, 700), (760, 900)]:
            await pg.set_viewport_size({'width': w, 'height': h}); await pg.wait_for_timeout(400); await foto(f'6_{w}')
        for w, h in [(932, 382), (390, 760)]:
            c = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=True, is_mobile=True); t = await c.new_page(); t.on('pageerror', lambda e: err.append(str(e))); await t.goto(PAGE); await t.wait_for_function('()=>!!window.__sim'); await t.wait_for_timeout(500)
            if w > h: await t.tap('#panX')
            await t.locator('.macroT button', has_text='Assetto').tap(); await t.wait_for_timeout(150); await t.locator('.sez h2 button', has_text='Gomme').tap(); await t.wait_for_timeout(300); ok(f'telefono {w}: il dito apre la sezione', await t.locator('#tyres').is_visible()); await t.screenshot(path=os.path.join(OUT, f'sez_7_tel{w}.png')); await c.close()
        ok('nessun errore', not err, err); print('RISULTATO:', f'DA SISTEMARE {ko}' if ko else 'A POSTO'); await b.close()
asyncio.run(main())
