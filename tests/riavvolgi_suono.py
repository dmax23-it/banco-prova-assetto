"""Il suono della moviola (js/audio.js, suonoNastro): si sente mentre il nastro gira, la corsa invece tace; dopo, silenzio fino alla ripartenza.

Uso:  .venv/bin/python tests/riavvolgi_suono.py
Misura il picco all'uscita (dopo il cursore Volume) ogni 25 ms con l'analizzatore del gioco (AU.an).
Criteri: prima della moviola c'è il motore; durante, la corsa è a 0 e il nastro si sente (picco > 0,02);
mezzo secondo dopo la fine tutto muto; col cursore «Suono del nastro» a 0 la moviola è muta (dopo i primi 150 ms, in cui il motore sfuma); ripartendo torna il motore.
Il passaggio fra un pezzo e l'altro è morbido per costruzione (setTargetAtTime); i clic del gioco li misura tests/audio_clic.py.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE
import asyncio, json
from playwright.async_api import async_playwright

PROVA = """async(secondo)=>{
  const S=__sim, a=S.AU.an, x=new Float32Array(a.fftSize), dorme=ms=>new Promise(f=>setTimeout(f,ms));
  const picco=()=>{ a.getFloatTimeDomainData(x); let m=0; for(const v of x) m=Math.max(m,Math.abs(v)); return m; };
  const tasto=c=>document.body.dispatchEvent(new KeyboardEvent('keydown',{code:c,bubbles:true,cancelable:true}));
  const r={}; if(secondo) S.RIAVV.suono=0;
  S.kb.gas=1; await dorme(4000); r.prima=+picco().toFixed(3);
  tasto('KeyQ'); const curva=[]; let gioco=1;
  for(let i=0;i<40;i++){ await dorme(25); curva.push(+picco().toFixed(3)); gioco=Math.min(gioco,S.AU.gioco.gain.value); if(!S.stato.nastro&&i>4) break; }
  r.durante_max=Math.max(...curva); r.corsa_durante=+gioco.toFixed(3); r.curva=curva;
  await dorme(900); r.dopo=+picco().toFixed(3); r.contesto=S.AU.ctx.state;
  tasto('KeyX'); await dorme(1200); r.ripartito=+picco().toFixed(3);
  S.kb.gas=0; S.RIAVV.suono=1; return r; }"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--autoplay-policy=no-user-gesture-required', '--mute-audio'])
        errs = []; out = []
        for muto in (False, True):
            pg = await b.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(PAGE); await pg.wait_for_function('()=>!!window.__sim'); await pg.evaluate("()=>{__sim.setView('2d'); __sim.setMode('piazzale');}")
            await pg.evaluate("()=>__sim.audioToggle(true)"); await pg.wait_for_timeout(500)
            r = await pg.evaluate(PROVA, muto); out.append(r); print('muto' if muto else 'suono', json.dumps(r)); await pg.close()
        await b.close()
    s, m = out
    ok = (s['prima'] > 0.01 and s['corsa_durante'] < 0.01 and s['durante_max'] > 0.02 and s['dopo'] < 0.002 and s['ripartito'] > 0.01 and
          max(m['curva'][6:]) < 0.005 and m['ripartito'] > 0.01 and not errs)
    print('errori:', errs); print('A POSTO' if ok else 'PROBLEMA'); sys.exit(0 if ok else 1)
asyncio.run(main())
