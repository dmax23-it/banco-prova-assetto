import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, ROOT_URL, INDEX, OUT
import asyncio, sys
from playwright.async_api import async_playwright
PW=float(sys.argv[1]); FR=float(sys.argv[2]) if len(sys.argv)>2 else 1.0
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(PAGE); await pg.wait_for_timeout(500)
        r=await pg.evaluate("""([PW,FR])=>{
          const S=window.__sim, RL=S.RL, N=S.N, V=S.VPROF; S.mettiPotenza(PW);
          let idx=null, nan=false, wasAir=false, toV=0; const jumps=[]; let maxFz=0;
          for(let n=0;n<240*130;n++){
            const c=S.car, sp=Math.hypot(c.vx,c.vy);
            let bi=0,bd=1e9; const st=idx??0, w=idx==null?N:40;
            for(let k=-w;k<=w;k++){const i=((st+k)%N+N)%N; const d=(RL[i][0]-c.x)**2+(RL[i][1]-c.y)**2; if(d<bd){bd=d;bi=i;}} idx=bi;
            const la=(idx+Math.round(6+sp*0.6))%N, tx=RL[la][0]-c.x, ty=RL[la][1]-c.y;
            const vh=sp>2?Math.atan2(c.vy,c.vx):c.h; let err=Math.atan2(ty,tx)-vh; while(err>Math.PI)err-=2*Math.PI; while(err<-Math.PI)err+=2*Math.PI;
            let beta=vh-c.h; while(beta>Math.PI)beta-=2*Math.PI; while(beta<-Math.PI)beta+=2*Math.PI;
            const maxd=S.sterzoPieno?Math.max(.02,S.sterzoPieno(err+beta)):0.55/(1+sp/S.P.steerFade); const st2=Math.max(-1,Math.min(1,(err+beta)/maxd));
            const vt=V[(idx+3)%N]*FR;
            S.kb.left=Math.max(0,st2); S.kb.right=Math.max(0,-st2); const dv=vt-sp; S.kb.gas=dv>0?Math.min(Math.abs(beta)>0.08?0.2:1,dv*0.5):0; S.kb.brake=dv<-0.5?Math.min(1,-dv*0.4):0;
            for(const k in S.input) S.input[k]=S.kb[k];
            S.step(1/240);
            if(c.air && !wasAir) toV=sp*3.6;
            if(!c.air && wasAir) jumps.push({kmh:Math.round(toV),t:+c.airT.toFixed(2),h:+c.airH.toFixed(2),land:+S.tel.land.toFixed(2),idx});
            if(!c.air && jumps.length && n%1==0) maxFz=Math.max(maxFz,S.tel.FzF+S.tel.FzR);
            wasAir=c.air;
            if(!isFinite(c.x)||!isFinite(c.zb)||!isFinite(c.z)) nan=true;
          }
          for(const k in S.kb) S.kb[k]=0;
          return {nan, laps:S.laps.map(l=>[l.time.toFixed(1),l.valid]), jumps, maxLoad_g:(maxFz/(S.P.mass*9.81)).toFixed(1)};
        }""",[PW,FR])
        print(PW, r); print('ERR',errs); await b.close()
asyncio.run(main())
