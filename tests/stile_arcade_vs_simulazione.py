import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, ROOT_URL, INDEX, THREE, OUT
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(PAGE); await pg.wait_for_timeout(500)
        r=await pg.evaluate("""()=>{const S=window.__sim; S.setMode('piazzale'); const DEF={...S.P}; const out=[];
          const run=(cfg,scn)=>{ Object.assign(S.P,DEF,cfg); Object.assign(S.car,{x:0,y:0,h:0,vx:(scn==='A'?100:70)/3.6,vy:0,r:0,phi:0,dphi:0,th:0,dth:0,delta:0});
            for(const k in S.input)S.input[k]=0; let maxb=0,spun=false,latS=0,n=0,aF=0,aR=0;
            for(let i=0;i<240*5;i++){
              if(scn==='A'){ S.input.left=1; S.input.gas=0.3; }
              else { S.input.left=i<240*1.2?1:0.25; S.input.gas=i<240*1.2?1:0.6; S.input.hand=(i>120&&i<170)?1:0; }
              S.step(1/240); const beta=Math.atan2(S.tel.vy,Math.abs(S.tel.vx)); maxb=Math.max(maxb,Math.abs(beta)); if(Math.abs(beta)>1.5||S.tel.vx<0) spun=true;
              if(i>240){latS+=Math.abs(S.tel.ay)/9.81;n++; aF+=Math.abs(S.tel.out[0].alpha); aR+=Math.abs(S.tel.out[2].alpha);} }
            return {maxBetaDeg:(maxb*57.3).toFixed(0), spun, avgLatG:(latS/n).toFixed(2), frontSlip:(aF/n*57.3).toFixed(1), rearSlip:(aR/n*57.3).toFixed(1), endKmh:(Math.hypot(S.car.vx,S.car.vy)*3.6).toFixed(0)}; };
          for(const scn of ['A','B']) for(const [name,cfg] of [['sim',{muF:1.10,muR:1.10,loadSens:0.15,tSlide:0.70,tDrop:12,steerFade:12,wtScale:1,spinGuard:0,csAssist:0}],['arcade',{csAssist:0.6}],['arcade senza assist',{csAssist:0}]])
            out.push([scn,name,JSON.stringify(run(cfg,scn))]);
          return out;}""")
        for x in r: print(*x)
        print('ERR',errs); await b.close()
asyncio.run(main())
