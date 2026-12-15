import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, ROOT_URL, INDEX, THREE, OUT
import asyncio, sys
from playwright.async_api import async_playwright
async def run(pg, car):
    await pg.click(f'#carS button[data-c="{car}"]')
    return await pg.evaluate("""()=>{
      const S=window.__sim, RL=S.RL, N=S.N, V=S.VPROF; S.setMode('pista');
      let idx=null; const sl=[]; let jumps=0;
      for(let n=0;n<240*110;n++){
        const c=S.car, sp=Math.hypot(c.vx,c.vy);
        let bi=0,bd=1e9; const st=idx??0, w=idx==null?N:40;
        for(let k=-w;k<=w;k++){const i=((st+k)%N+N)%N; const d=(RL[i][0]-c.x)**2+(RL[i][1]-c.y)**2; if(d<bd){bd=d;bi=i;}} idx=bi;
        const la=(idx+Math.round(6+sp*0.6))%N, tx=RL[la][0]-c.x, ty=RL[la][1]-c.y;
        const vh=sp>2?Math.atan2(c.vy,c.vx):c.h; let err=Math.atan2(ty,tx)-vh; while(err>Math.PI)err-=2*Math.PI; while(err<-Math.PI)err+=2*Math.PI;
        let beta=vh-c.h; while(beta>Math.PI)beta-=2*Math.PI; while(beta<-Math.PI)beta+=2*Math.PI;
        const maxd=0.55/(1+sp/S.P.steerFade); const st2=Math.max(-1,Math.min(1,(err+beta)/maxd));
        const vt=V[(idx+3)%N];
        S.kb.left=Math.max(0,st2); S.kb.right=Math.max(0,-st2); const dv=vt-sp; S.kb.gas=dv>0?Math.min(Math.abs(beta)>0.08?0.2:1,dv*0.5):0; S.kb.brake=dv<-0.5?Math.min(1,-dv*0.4):0;
        for(const k in S.input) S.input[k]=S.kb[k];
        S.step(1/240);
        if(n%24===0){ const t=S.tel, spd=Math.hypot(t.vx,t.vy); let mu=0; for(const o of t.out) if(o.terr<=3) mu=Math.max(mu,o.use);
          const old=Math.max(0,(mu-0.88)/0.12)*Math.min(1,spd/8);
          let w=0,nm=0; const pk=S.P.tPeak*Math.PI/180; for(const o of t.out){ if(o.terr>3) continue; const x=Math.abs(o.alpha)/pk; let lv=Math.max(0,Math.min(1,(x-0.7)/1.8)); lv=lv*lv*(3-2*lv); if(o.spin) lv=Math.max(lv,0.75); nm+=lv*o.Fz; w+=o.Fz; }
          sl.push([Math.min(1,old), (w>0?Math.min(1,1.5*nm/w):0)*Math.min(1,spd/8)]); }
      }
      for(const k in S.kb) S.kb[k]=0;
      const hist=j=>{const h=[0,0,0,0,0]; for(const v of sl) h[Math.min(4,Math.floor(v[j]*5))]++; return h;};
      const jmp=j=>{let m=0,c=0; for(let i=1;i<sl.length;i++){const d=Math.abs(sl[i][j]-sl[i-1][j]); m=Math.max(m,d); if(d>0.5)c++;} return [+m.toFixed(2),c];};
      const h={vecchio:hist(0),nuovo:hist(1)}, jump={vecchio:jmp(0),nuovo:jmp(1)};
      // step di sterzo a 80 km/h sul piazzale: tempo per arrivare al 63% della velocità di imbardata finale
      S.setMode('piazzale'); const c=S.car; c.h=0; c.vx=80/3.6; c.vy=0; c.x=-60; c.y=0;
      const rr=[]; for(let n=0;n<240*2.5;n++){ S.input.gas=0.35; S.input.left=n>24?0.5:0; S.input.right=0; S.input.brake=0; S.step(1/240); rr.push(c.r); }
      const rEnd=rr[rr.length-1]; let t63=0; for(let i=0;i<rr.length;i++) if(Math.abs(rr[i])>=0.63*Math.abs(rEnd)){t63=(i-24)/240;break;}
      const over=Math.max(...rr.map(Math.abs))/Math.abs(rEnd);
      for(const k in S.input) S.input[k]=0; S.setMode('pista');
      return {laps:S.laps.map(l=>l.time.toFixed(1)+(l.valid?'':'x')), slHist:h, salti_oltre_meta_in_100ms:jump, yaw_t63_s:+t63.toFixed(2), yaw_overshoot:+over.toFixed(2), yawRateFinal:+(rEnd*57.3).toFixed(1)};
    }""")
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); 
        for f,cars in [('index.html',['classica','corta','lunga'])]:
            for car in cars:
                pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
                await pg.goto(ROOT_URL+f); await pg.wait_for_timeout(500)
                await pg.evaluate("()=>{window.__freeze=true}")
                if f=='index_v20.html':
                    await pg.evaluate("()=>{document.body.insertAdjacentHTML('beforeend','<div id=\"carS\"><button data-c=\"classica\">x</button></div>')}")
                r=await run(pg,car); print(f,car,r,errs); await pg.close()
        await b.close()
asyncio.run(main())
