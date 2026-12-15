import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, ROOT_URL, INDEX, THREE, OUT
import asyncio
from playwright.async_api import async_playwright
THREE=open(THREE,'rb').read()
HTML=open(INDEX,'rb').read()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        ctx=await b.new_context(viewport={'width':1280,'height':800})
        await ctx.route('**/three.min.js', lambda r: r.fulfill(body=THREE, content_type='application/javascript'))
        await ctx.route('https://banco.test/**', lambda r: r.fulfill(body=HTML, content_type='text/html') if r.request.url.endswith('/') else r.abort())
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('https://banco.test/'); await pg.wait_for_timeout(2500)
        run="""([kmh,tAir,land])=>{ window.__freeze=true; const S=__sim, CL=S.CL,TAN=S.TAN,N=S.N,c=S.car; S.setMode('pista'); S.P.power=400; S.P.clr=0.10; S.SPARKS.length=0;
          const i=N-30, v=kmh/3.6; Object.assign(c,{x:CL[i][0],y:CL[i][1],h:Math.atan2(TAN[i][1],TAN[i][0]),vx:TAN[i][0]*v,vy:TAN[i][1]*v});
          let was=false, landed=-1;
          for(let n=0;n<240*6;n++){ const sp=Math.hypot(c.vx,c.vy);
            let ix=0,bd=1e9; for(let k=0;k<N;k++){const d=(CL[k][0]-c.x)**2+(CL[k][1]-c.y)**2; if(d<bd){bd=d;ix=k;}}
            const la=(ix+12)%N; let e=Math.atan2(CL[la][1]-c.y,CL[la][0]-c.x)-c.h; while(e>Math.PI)e-=2*Math.PI; while(e<-Math.PI)e+=2*Math.PI;
            S.input.left=Math.max(0,Math.min(1,e*3)); S.input.right=Math.max(0,Math.min(1,-e*3)); S.input.gas=sp<v?1:0;
            S.step(1/240); if(n%4===0){ S.updateCam(4/240); S.updateSparks(4/240); }
            if(!land && c.air && c.airT>=tAir) break;
            if(land && was && !c.air && c.airT>0.2) landed=n; if(land && landed>=0 && S.SPARKS.length>9) break; if(land && landed>=0 && n-landed>=120) break; was=c.air; }
          for(const k in S.input) S.input[k]=0;
          return [S.SPARKS.length, Math.hypot(c.vx,c.vy)*3.6|0, c.air, +(c.air?c.z-0:0).toFixed(2), +c.airH.toFixed(2), +c.zb.toFixed(2)]; }"""
        for view in ['ibrida','2d']:
            await pg.evaluate(f"()=>__sim.setView('{view}')")
            for name,args in [('atterra',[115,0,True])]:
                st=await pg.evaluate(run,args); await pg.wait_for_timeout(350)
                await pg.screenshot(path=os.path.join(OUT,f's_{view}_{name}.png')); print(view,name,st)
        await pg.evaluate("()=>{window.__freeze=false}")
        print('ERR',errs); await b.close()
asyncio.run(main())
