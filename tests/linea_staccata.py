import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""La linea sulla pista deve accendersi solo prima delle staccate (con anticipo), restare fino a centro curva e spegnersi. Pilota automatico, due piste."""
import asyncio
from playwright.async_api import async_playwright
JS = """([pista,sec])=>{ const S=__sim; S.cambiaPista(pista); const c=S.car,RL=S.RL,N=S.N,V=S.VPROF; let idx=null,acc=0,on=false,ev=[],e=null;
  for(let n=0;n<240*sec;n++){ const sp=Math.hypot(c.vx,c.vy); let bi=0,bd=1e9; const s0=idx??0,w=idx==null?N:40; for(let k=-w;k<=w;k++){const i=((s0+k)%N+N)%N,d=(RL[i][0]-c.x)**2+(RL[i][1]-c.y)**2; if(d<bd){bd=d;bi=i;}} idx=bi;
    const la=(idx+Math.round(6+sp*.6))%N,vh=sp>2?Math.atan2(c.vy,c.vx):c.h,W=a=>Math.atan2(Math.sin(a),Math.cos(a)),err=W(Math.atan2(RL[la][1]-c.y,RL[la][0]-c.x)-vh),be=W(vh-c.h),st=Math.max(-1,Math.min(1,(err+be)/(.55/(1+sp/S.P.steerFade)))),dv=V[(idx+3)%N]*.97-sp;
    S.input.left=Math.max(0,st); S.input.right=Math.max(0,-st); S.input.gas=dv>0?Math.min(Math.abs(be)>.08?.2:1,dv*.5):0; S.input.brake=dv<-.5?Math.min(1,-dv*.4):0; S.step(1/240);
    if(n%4) continue; S.aggiornaLinea(Math.hypot(c.vx,c.vy),S.trackIdx,1/60,true); const t=n/240; if(t<5) continue; const vis=S.linea.a>.5; if(vis) acc++;
    if(vis&&!on){ e={m:S.trackIdx,t,freno:null,kmh:Math.round(sp*3.6)}; ev.push(e); } if(on&&!vis&&e) e.dura=+(t-e.t).toFixed(1); if(vis&&e&&e.freno==null&&S.input.brake>.2) e.freno=+(t-e.t).toFixed(2); on=vis; }
  for(const k in S.input) S.input[k]=0; return {quota:acc/((sec-5)*60),ev:ev.slice(0,14),giri:S.laps.map(l=>+l.time.toFixed(1))}; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); errs = []; ko = []; pg.on('pageerror', lambda e: errs.append(str(e))); await pg.add_init_script('window.__freeze=true'); await pg.goto(PAGE); await pg.wait_for_function('()=>!!window.__sim')
        for pista in ['originale', 'dossi', 'parabolica', 'bacino', 'onda', 'toscana', 'alzate', 'torture', 'scala', 'vetro', 'guadi', 'serpente', 'dune', 'acquarossa']:
            r = await pg.evaluate(JS, [pista, 95]); print(f"{pista}: linea visibile {r['quota']*100:.0f}% del tempo, giri {r['giri']}")
            for e in r['ev']: print(f"   metro {e['m']:4} a {e['kmh']:3} km/h, freno dopo {e['freno']} s, accesa {e.get('dura')} s")
            if not .1 < r['quota'] < .85: ko.append(pista)
        print('ERR', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA SISTEMARE {ko}'); await b.close()
asyncio.run(main())
