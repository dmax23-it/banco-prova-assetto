import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, ROOT_URL, INDEX, THREE, OUT
import asyncio, json, sys
from playwright.async_api import async_playwright
CFGS=json.loads(sys.argv[1])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page()
        await pg.goto(PAGE); await pg.wait_for_timeout(500)
        for cfg in CFGS:
          out=await pg.evaluate("""(cfg)=>{
            const S=window.__sim, CL=S.CL, TAN=S.TAN, N=S.N, res=[]; S.P.power=700; Object.assign(S.JMP,cfg);
            for(const kmh of [70,85,100,120,140,170]){
              S.setMode('pista'); const i=N-6, v=kmh/3.6, c=S.car;
              Object.assign(c,{x:CL[i][0],y:CL[i][1],h:Math.atan2(TAN[i][1],TAN[i][0]),vx:TAN[i][0]*v,vy:TAN[i][1]*v});
              let was=false; const js=[];
              for(let n=0;n<240*4;n++){ const sp=Math.hypot(c.vx,c.vy);
                let ix=0,bd=1e9; for(let k=0;k<160;k++){const q=(N-10+k)%N,d=(CL[q][0]-c.x)**2+(CL[q][1]-c.y)**2; if(d<bd){bd=d;ix=q;}}
                const la=(ix+12)%N; let err=Math.atan2(CL[la][1]-c.y,CL[la][0]-c.x)-c.h; while(err>Math.PI)err-=2*Math.PI; while(err<-Math.PI)err+=2*Math.PI;
                S.input.left=Math.max(0,Math.min(1,err*3)); S.input.right=Math.max(0,Math.min(1,-err*3));
                S.input.gas=sp<v?Math.min(1,(v-sp)*0.6):0; S.step(1/240);
                if(!c.air&&was&&c.airT>0.05) js.push(`${c.airT.toFixed(2)}s/${c.airH.toFixed(1)}m@${S.trackIdx}:${S.tel.land.toFixed(1)}`);
                was=c.air; }
              res.push(kmh+': '+js.join(' | ')); }
            return res;}""",cfg)
          print(cfg); [print('   ',r) for r in out]
        await b.close()
asyncio.run(main())
