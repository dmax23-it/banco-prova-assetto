import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE
"""Quanto costa la simulazione: microsecondi per passo di fisica (1 auto, in pista e sul piazzale)
e millisecondi per blocco audio (2048 campioni ≈ 46 ms). Riferimento misurato nel cloud (2 core, lento):
pista 16,6 µs/passo, piazzale 6,8 µs/passo, audio motore fisico 2,2 ms/blocco (4,7% di un core)."""
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); pg=await b.new_page()
        await pg.goto(PAGE); await pg.wait_for_timeout(500)
        r=await pg.evaluate("""async ()=>{ window.__freeze=true; const S=__sim, out={};
          for(const mode of ['piazzale','pista']){
            S.setMode(mode); const c=S.car; c.vx=25; S.input.gas=0.6; S.input.left=0.2;
            for(let i=0;i<2000;i++) S.step(1/240);
            const N=240*20, t0=performance.now();
            for(let i=0;i<N;i++){ if(mode==='pista' && i%240===0){ S.setMode('pista'); c.vx=25; } S.step(1/240); }
            const us=(performance.now()-t0)*1000/N; out['fisica_'+mode]={us_per_passo:+us.toFixed(1), ms_al_secondo_8_auto:+(us*240*8/1000).toFixed(1)};
          }
          for(const k in S.input) S.input[k]=0;
          S.audioToggle(true); await new Promise(r=>setTimeout(r,300));
          const sr=S.AU.ctx.sampleRate;
          for(const eng of ['phys','syn']){ S.AE.engine=eng; S.AE.rpm=5000; S.AE.gas=1;
            const buf=new Float32Array(2048), ev={outputBuffer:{getChannelData:()=>buf}};
            for(let i=0;i<20;i++) S.AU.node.onaudioprocess(ev);
            const t0=performance.now(); for(let i=0;i<100;i++) S.AU.node.onaudioprocess(ev);
            const ms=(performance.now()-t0)/100; out['audio_'+eng]={ms_per_blocco:+ms.toFixed(2), percento_core:+(ms/(2048/sr*1000)*100).toFixed(1)}; }
          return out; }""")
        for k,v in r.items(): print(k,v)
        await b.close()
asyncio.run(main())
