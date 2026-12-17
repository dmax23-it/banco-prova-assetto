import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""Spie ABS, ESP e TC: si accendono solo quando l'aiuto lavora davvero, lampeggiano al ritmo giusto, il riquadro non cambia misura. Poi le foto, su PC e telefono.
Le spie restano come le vede chi gioca: gioco acceso, tempo reale."""
import asyncio
from playwright.async_api import async_playwright
METTI = "o=>{ const S=__sim,c=S.car; __freeze=false; S.setMode('piazzale'); Object.assign(S.P,S.DEF,o.p); for(const k in S.kb) S.kb[k]=0; Object.assign(c,{x:0,y:0,h:0,vx:o.v/3.6,vy:0,r:0}); Object.assign(S.kb,o.k); }"
LEGGI = """async()=>{ const ids=['absL','espL','traL'], q=['abs','esc','tc'], n=[0,0,0], lav=[0,0,0], bug=[0,0,0], lampi=[0,0,0], pr=[0,0,0], l=new Set(); const t0=performance.now();
 while(performance.now()-t0<1000){ await new Promise(requestAnimationFrame); ids.forEach((id,i)=>{ const on=document.getElementById(id).classList.contains('on')?1:0, w=__sim.stato.simT-__sim.aidT[q[i]]<.13; n[i]+=on; lav[i]+=w; if(on&&!w) bug[i]++; if(on&&!pr[i]) lampi[i]++; pr[i]=on; }); l.add(Math.round(document.getElementById('giri').getBoundingClientRect().width)); }
 return {accese:n,lavoro:lav,bug,lampi,largo:[...l],misure:ids.map(i=>{const r=document.getElementById(i).getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)].join('x')})}; }"""
CASI = [('dritto', {'p': {}, 'v': 60, 'k': {'gas': .2}}, []), ('frenata', {'p': {}, 'v': 130, 'k': {'brake': 1}}, [0]), ('trazione', {'p': {}, 'v': 30, 'k': {'gas': 1, 'left': .7}}, [2]), ('esp', {'p': {'esc': 1, 'tc': 0}, 'v': 80, 'k': {'left': 1, 'gas': .5}}, [1])]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--use-angle=metal', '--enable-gpu', '--mute-audio']); ko = []
        def ok(n, v): print(('ok  ' if v else 'NO  ')+n); ko.append(n) if not v else None
        for nome, w, h, t in [('pc', 1440, 860, False), ('stretto', 1000, 700, False), ('tel', 852, 345, True), ('verticale', 390, 760, True)]:
            ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=t, is_mobile=t); pg = await ctx.new_page(); pg.on('pageerror', lambda e: ko.append(str(e))); await pg.goto(PAGE); await pg.wait_for_function('()=>!!window.__sim'); await pg.wait_for_timeout(500)
            for c, o, attese in CASI:
                await pg.evaluate(METTI, o); await pg.wait_for_timeout(300); r = await pg.evaluate(LEGGI); print(nome, c, r)
                ok(f'{nome}, {c}: accese solo quelle che lavorano', all((r['accese'][i] > 0) == (i in attese) for i in range(3)) and not sum(r['bug']) and len(r['largo']) == 1 and len(set(r['misure'])) == 1)
                if c == 'frenata' and nome == 'pc': ok('lampeggia 7-9 volte al secondo', 6 <= r['lampi'][0] <= 9)
                await pg.evaluate(METTI, o); await pg.wait_for_timeout(300)
                if attese: await pg.wait_for_function("i=>document.getElementById(i).classList.contains('on')&&(__sim.P.absHz=0,window.__freeze=true)", arg=['absL', 'espL', 'traL'][attese[0]])
                await pg.evaluate('()=>{window.__freeze=true}'); await pg.screenshot(path=os.path.join(OUT, f'spie_{nome}_{c}.png'))
            await ctx.close()
        print('RISULTATO:', 'A POSTO' if not ko else f'DA SISTEMARE {ko}'); await b.close()
asyncio.run(main())
