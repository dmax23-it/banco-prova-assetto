import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, ROOT_URL, INDEX, THREE, OUT
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(PAGE); await pg.wait_for_timeout(500)
        out=await pg.evaluate("""()=>{
          const S=window.__sim, CL=S.CL, TAN=S.TAN, N=S.N, res=[]; S.P.power=700;
          for(const kmh of [50,70,85,100,120,140,170]){
            S.setMode('pista'); const i=N-6, v=kmh/3.6, c=S.car;
            Object.assign(c,{x:CL[i][0],y:CL[i][1],h:Math.atan2(TAN[i][1],TAN[i][0]),vx:TAN[i][0]*v,vy:TAN[i][1]*v});
            let wasAir=false, j=null, maxG=0, minZb=0, maxTh=0, post=0;
            for(let n=0;n<240*4.5;n++){
              const sp=Math.hypot(c.vx,c.vy); // cruise control + tiene la mezzeria
              const hd=Math.atan2(c.vy,c.vx); let ix=0,bd=1e9; for(let k=0;k<160;k++){const q=(N-10+k)%N,d=(CL[q][0]-c.x)**2+(CL[q][1]-c.y)**2; if(d<bd){bd=d;ix=q;}}
              const la=(ix+12)%N; let err=Math.atan2(CL[la][1]-c.y,CL[la][0]-c.x)-c.h; while(err>Math.PI)err-=2*Math.PI; while(err<-Math.PI)err+=2*Math.PI;
              S.input.left=Math.max(0,Math.min(1,err*3)); S.input.right=Math.max(0,Math.min(1,-err*3));
              S.input.gas=sp<v?Math.min(1,(v-sp)*0.6):0; S.input.brake=0; S.input.hand=0;
              S.step(1/240);
              if(c.air&&!wasAir) j={to:+(sp*3.6).toFixed(0)};
              if(!c.air&&wasAir&&j&&!j.t){ Object.assign(j,{t:+c.airT.toFixed(2),h:+c.airH.toFixed(2),vland:+S.tel.land.toFixed(1),dist:null}); post=1; }
              if(post&&post<240*0.6){ post++; maxG=Math.max(maxG,(S.tel.FzF+S.tel.FzR)/(S.P.mass*9.81)); minZb=Math.min(minZb,c.zb); maxTh=Math.max(maxTh,Math.abs(c.th)); }
              wasAir=c.air;
            }
            res.push({kmh, ...(j||{}), peak_g:+maxG.toFixed(1), zb_cm:Math.round(minZb*100), pitch_deg:+(maxTh*57.3).toFixed(0), nan:!isFinite(c.x)});
          }
          return res;}""")
        for r in out: print(r)
        print('ERR',errs); await b.close()
asyncio.run(main())
