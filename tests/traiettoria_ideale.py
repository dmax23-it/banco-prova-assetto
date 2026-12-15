import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, ROOT_URL, INDEX, THREE, OUT
import asyncio, sys
from playwright.async_api import async_playwright
FR=float(sys.argv[1]) if len(sys.argv)>1 else 1.0
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(PAGE); await pg.wait_for_timeout(500)
        r=await pg.evaluate("""(FR)=>{
          const S=window.__sim, CL=S.CL, RL=S.RL, N=S.N, V=S.VPROF;
          let idx=null, maxOff=0, maxOver=0, worstLat=0; const offs=[];
          for(let n=0;n<240*140;n++){
            const c=S.car, sp=Math.hypot(c.vx,c.vy);
            let bi=0,bd=1e9; const st=idx??0, w=idx==null?N:40;
            for(let k=-w;k<=w;k++){const i=((st+k)%N+N)%N; const d=(RL[i][0]-c.x)**2+(RL[i][1]-c.y)**2; if(d<bd){bd=d;bi=i;}} idx=bi;
            maxOff=Math.max(maxOff,Math.sqrt(bd));
            const la=(idx+Math.round(6+sp*0.6))%N, tx=RL[la][0]-c.x, ty=RL[la][1]-c.y;
            const vh=sp>2?Math.atan2(c.vy,c.vx):c.h; let err=Math.atan2(ty,tx)-vh; while(err>Math.PI)err-=2*Math.PI; while(err<-Math.PI)err+=2*Math.PI;
            let beta=vh-c.h; while(beta>Math.PI)beta-=2*Math.PI; while(beta<-Math.PI)beta+=2*Math.PI;
            const maxd=0.55/(1+sp/S.P.steerFade); const st2=Math.max(-1,Math.min(1,(err+beta)/maxd));
            const vt=V[(idx+3)%N]*FR;
            S.kb.left=Math.max(0,st2); S.kb.right=Math.max(0,-st2); const dv=vt-sp; S.kb.gas=dv>0?Math.min(Math.abs(beta)>0.08?0.2:1,dv*0.5):0; S.kb.brake=dv<-0.5?Math.min(1,-dv*0.4):0;
            for(const k in S.input) S.input[k]=S.kb[k];
            S.step(1/240);
            // distanza del centro auto dalla mezzeria
            let ci=0,cd=1e9; for(let k=-30;k<=30;k++){const i=((idx+k)%N+N)%N; const d=(CL[i][0]-c.x)**2+(CL[i][1]-c.y)**2; if(d<cd){cd=d;ci=i;}}
            if(S.laps.length>=1) offs.push(Math.sqrt(cd));
          }
          for(const k in S.kb) S.kb[k]=0;
          const kmh=[...V].map(v=>v*3.6);
          return {laps:S.laps.map(l=>[l.time.toFixed(1),l.valid]), maxDevFromLine:maxOff.toFixed(1), maxFromCenter:Math.max(...offs).toFixed(1), vmin:Math.min(...kmh).toFixed(0), RL_W:S.RL_W};
        }""", FR)
        print(FR, r); print('ERR',errs); await b.close()
asyncio.run(main())
