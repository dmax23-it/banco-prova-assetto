import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, ROOT_URL, INDEX, OUT
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(PAGE); await pg.wait_for_timeout(500)
        await pg.evaluate("()=>{window.__freeze=true}")
        for clr in [0.25,0.15,0.10]:
            r=await pg.evaluate("""(clr)=>{ const S=__sim, RL=S.RL, N=S.N, V=S.VPROF; S.P.clr=S.P.travF=S.P.travR=clr; S.P.bsLF=S.P.bsLR=0.28*clr;   /* come fa il cursore */ S.setMode('pista');
              let idx=null, tFl=0, tBs=0, bumps=0, maxFl=0, dragE=0, nan=false, zone={};
              for(let n=0;n<240*80;n++){ const c=S.car, sp=Math.hypot(c.vx,c.vy);
                let bi=0,bd=1e9; const st=idx??0, w=idx==null?N:40;
                for(let k=-w;k<=w;k++){const i=((st+k)%N+N)%N; const d=(RL[i][0]-c.x)**2+(RL[i][1]-c.y)**2; if(d<bd){bd=d;bi=i;}} idx=bi;
                const la=(idx+Math.round(6+sp*0.6))%N; const vh=sp>2?Math.atan2(c.vy,c.vx):c.h;
                let err=Math.atan2(RL[la][1]-c.y,RL[la][0]-c.x)-vh; while(err>Math.PI)err-=2*Math.PI; while(err<-Math.PI)err+=2*Math.PI;
                let beta=vh-c.h; while(beta>Math.PI)beta-=2*Math.PI; while(beta<-Math.PI)beta+=2*Math.PI;
                const st2=Math.max(-1,Math.min(1,(err+beta)/(0.55/(1+sp/S.P.steerFade)))); const dv=V[(idx+3)%N]-sp;
                S.input.left=Math.max(0,st2); S.input.right=Math.max(0,-st2); S.input.gas=dv>0?Math.min(Math.abs(beta)>0.08?0.2:1,dv*0.5):0; S.input.brake=dv<-0.5?Math.min(1,-dv*0.4):0;
                S.step(1/240); const t=S.tel;
                if(t.floor>0){ tFl+=1/240; maxFl=Math.max(maxFl,t.floor); dragE+=0.45*t.floor*sp/240; const z=idx<140?'salto':(idx>560&&idx<680)?'dossi':'altro'; zone[z]=(zone[z]||0)+1/240; }
                if(t.bumpOn) tBs+=1/240; if(t.bumpIn>0.3) bumps++;
                if(!isFinite(c.x)||!isFinite(c.zb)) nan=true; }
              return {clr, giri:S.laps.map(l=>l.time.toFixed(1)+(l.valid?'':'x')), pianale_s:+tFl.toFixed(2), dove:Object.fromEntries(Object.entries(zone).map(([k,v])=>[k,+v.toFixed(2)])), forza_max_kg:Math.round(maxFl/9.81), energia_persa_kJ:+(dragE/1000).toFixed(1), tamponi_s:+tBs.toFixed(2), botte:bumps, nan}; }""", clr)
            print(r)
        print('ERR',errs); await b.close()
asyncio.run(main())
