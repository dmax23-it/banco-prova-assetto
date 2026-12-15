import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, ROOT_URL, INDEX, THREE, OUT
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page()
        await pg.goto(PAGE); await pg.wait_for_timeout(500)
        await pg.evaluate("()=>{window.__freeze=true}")
        for car in ['classica','corta','lunga']:
            await pg.click(f'#carS button[data-c="{car}"]')
            r=await pg.evaluate("""()=>{ const S=__sim, c=S.car, out={};
              for(const [kmh,st] of [[60,0.08],[100,0.06]]){
                S.setMode('piazzale'); Object.assign(c,{h:0,vx:kmh/3.6,vy:0,x:-200,y:-200,r:0});
                const rr=[], ay=[]; let peakT=0, pk=0;
                for(let n=0;n<240*1.5;n++){ const sp=Math.hypot(c.vx,c.vy); S.input.gas=sp<kmh/3.6?0.25:0; S.input.left=st; S.input.right=0; S.input.brake=0; S.step(1/240);
                  rr.push(c.r); ay.push(S.tel.ay); if(Math.abs(c.r)>pk){pk=Math.abs(c.r); peakT=n/240;} }
                const fin=Math.abs(rr[rr.length-1]); let t63=0; for(let i=0;i<rr.length;i++) if(Math.abs(rr[i])>=0.63*fin){t63=i/240;break;}
                out[kmh]={t63:+t63.toFixed(2), picco_vs_finale:+(pk/fin).toFixed(2), imbardata_finale:+(fin*57.3).toFixed(1), lat_g:+(Math.abs(ay[ay.length-1])/9.81).toFixed(2), deriva:+(Math.atan2(-c.vx*Math.sin(c.h)+c.vy*Math.cos(c.h), c.vx*Math.cos(c.h)+c.vy*Math.sin(c.h))*57.3).toFixed(1)};
              }
              // piazzale: grip massimo in tondo, sterzo pieno a 50 km/h
              Object.assign(c,{h:0,vx:14,vy:0,x:-200,y:-200,r:0}); let mx=0;
              for(let n=0;n<240*4;n++){ const sp=Math.hypot(c.vx,c.vy); S.input.gas=sp<14?0.5:0; S.input.left=1; S.step(1/240); if(n>480) mx=Math.max(mx,Math.abs(S.tel.ay)/9.81); }
              out.tondo_max_g=+mx.toFixed(3);
              for(const k in S.input) S.input[k]=0; return out; }""")
            print(car, r)
        await b.close()
asyncio.run(main())
