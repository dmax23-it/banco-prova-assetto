import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE
"""La pista "Dossi e terra" fa quello per cui è nata?  Uso: .venv/bin/python tests/pista_dossi_e_terra.py
1) dosso: l'auto passa a velocità fissa; da 80 km/h deve volare   2) conche e buche: fondocorsa e pianale a tre altezze da terra
3) terra battuta: quanto grip, e quanto è facile tenere l'auto di traverso rispetto all'asfalto   4) giri completi col pilota automatico"""
import asyncio
from playwright.async_api import async_playwright
JS = """()=>{ const S=__sim, giro=a=>Math.atan2(Math.sin(a),Math.cos(a)); S.cambiaPista('dossi'); window.__serie={...S.P};
 /* passa da s0 a s1 seguendo la linea centrale spostata di lat, tenendo la velocità v (m/s) */
 window.__passa=(s0,s1,v,par,lat=0)=>{ Object.assign(S.P,__serie,par||{}); if(par&&par.clr&&!par.travF){ S.P.travF=S.P.travR=par.clr; S.P.bsLF=S.P.bsLR=.28*par.clr; } S.setMode('pista'); const c=S.car,t=S.TAN[s0],p=S.CL[s0]; c.x=p[0]-t[1]*lat; c.y=p[1]+t[0]*lat; c.h=Math.atan2(t[1],t[0]); c.vx=t[0]*v; c.vy=t[1]*v; c.rdOK=false;
   let i=s0,air=0,h=0,land=0,bump=0,hit=0,zmin=0,phi=0,loads=[],nan=false,ht=S.EV.hitT; for(let n=0;n<240*25&&i<s1;n++){
     let bd=1e9; for(let k=Math.max(0,i-5);k<Math.min(S.N,i+15);k++){ const d=(S.CL[k][0]-c.x)**2+(S.CL[k][1]-c.y)**2; if(d<bd){bd=d;i=k;} }
     const sp=Math.hypot(c.vx,c.vy), la=(i+Math.round(5+sp*.4))%S.N, tx=S.CL[la][0]-S.TAN[la][1]*lat, ty=S.CL[la][1]+S.TAN[la][0]*lat, vh=Math.atan2(c.vy,c.vx), e=giro(Math.atan2(ty-c.y,tx-c.x)-vh)+giro(vh-c.h);
     const st=Math.max(-1,Math.min(1,e/(0.55/(1+sp/S.P.steerFade)))), I=S.input; I.left=Math.max(0,st); I.right=Math.max(0,-st); I.gas=sp<v?Math.min(1,(v-sp)*2):0; I.brake=sp>v+1?.3:0;
     S.EV.bump=0; S.step(1/240); if(c.air){air+=1/240; h=Math.max(h,c.z-S.Hm(c.x,c.y));} land=Math.min(land,S.tel.land); bump=Math.max(bump,S.EV.bump); if(S.EV.hitT!==ht){ht=S.EV.hitT;hit=Math.max(hit,S.EV.hit);} zmin=Math.max(zmin,-c.zb); phi=Math.max(phi,Math.abs(c.phi)*57.3); loads.push((S.tel.FzF+S.tel.FzR)/(S.P.mass*9.81)); if(!isFinite(c.x+c.zb)) nan=true; }
   const m=loads.reduce((a,b)=>a+b,0)/loads.length, sd=Math.sqrt(loads.reduce((a,b)=>a+(b-m)**2,0)/loads.length); Object.assign(S.P,__serie); for(const k in S.input) S.input[k]=0; S.EV.bump=0;
   const L=(v,s)=>s.filter(x=>v>x).length; return {volo:+air.toFixed(2),alt:+h.toFixed(2),atterra:+land.toFixed(1),fondocorsa:L(bump,[0,1,2,3.5,6]),sottoscocca:L(hit,[0,1.5,4]),rollio:+phi.toFixed(1),varCarico:+(sd*100).toFixed(0),kmh:Math.round(Math.hypot(c.vx,c.vy)*3.6),s:i,nan}; }; }"""
GIRI = """([pista,fr,par])=>{ const S=__sim,giro=a=>Math.atan2(Math.sin(a),Math.cos(a)); S.cambiaPista(pista); Object.assign(S.P,par); S.setMode('pista'); S.laps.length=0; const c=S.car,I=S.input; let nan=false,mx=0,vm=0,voli=[],w=false,terra=0;
 for(let n=0;n<240*200;n++){ if(n%4===0){ const sp=Math.hypot(c.vx,c.vy); let bi=0,bd=1e18; for(let i=0;i<S.N;i++){const d=(S.RL[i][0]-c.x)**2+(S.RL[i][1]-c.y)**2; if(d<bd){bd=d;bi=i;}} const la=(bi+Math.round(6+sp*.6))%S.N, vh=sp>2?Math.atan2(c.vy,c.vx):c.h, be=giro(vh-c.h), st=Math.max(-1,Math.min(1,(giro(Math.atan2(S.RL[la][1]-c.y,S.RL[la][0]-c.x)-vh)+be)/(0.55/(1+sp/S.P.steerFade)))), dv=S.VPROF[(bi+3)%S.N]*fr-sp; I.left=Math.max(0,st); I.right=Math.max(0,-st); I.gas=dv>0?Math.min(Math.abs(be)>.08?.2:1,dv*.5):0; I.brake=dv<-.5?Math.min(1,-dv*.4):0; vm=Math.max(vm,sp); }
  S.step(1/240); if(c.air&&!w) voli.push(S.trackIdx+'m '+Math.round(Math.hypot(c.vx,c.vy)*3.6)); w=c.air; if(S.tel.out.some(o=>o.terr===5)) terra++; mx=Math.max(mx,(S.tel.FzF+S.tel.FzR)/(S.P.mass*9.81)); if(!isFinite(c.x+c.zb)) nan=true; }
 for(const k in I) I[k]=0; return {giri:S.laps.map(l=>[+l.time.toFixed(1),l.valid]),nan,caricoMax:+mx.toFixed(1),vmax:Math.round(vm*3.6),voli:voli.slice(0,8),secTerra:Math.round(terra/240)}; }"""
TERRA = """()=>{ const S=__sim; const prova=(s0,terra)=>{ /* stessa perdita di aderenza su terra e asfalto: auto lanciata di traverso, controsterzo fermo a metà, gas a metà. Quanto ci mette a girarsi oltre 60°? */
   const r=[]; for(const gradi of [10,20,30,40]){ S.setMode('pista'); const c=S.car,t=S.TAN[s0],p=S.CL[s0],a=Math.atan2(t[1],t[0]),v=16; c.x=p[0];c.y=p[1]; c.h=a+gradi*Math.PI/180; c.vx=t[0]*v;c.vy=t[1]*v; c.rdOK=false; let mxb=0,sec=0; const I=S.input;
     for(let n=0;n<240*1.5;n++){ const vh=Math.atan2(c.vy,c.vx),b=Math.atan2(Math.sin(c.h-vh),Math.cos(c.h-vh)); I.right=Math.max(0,Math.min(1,b*2)); I.left=Math.max(0,Math.min(1,-b*2)); I.gas=.6; S.step(1/240); mxb=Math.max(mxb,Math.abs(b)*57.3); if(Math.abs(b)*57.3>10) sec+=1/240; }
     r.push(gradi+'° → max '+mxb.toFixed(0)+'°, di traverso '+sec.toFixed(2)+' s'); } for(const k in S.input) S.input[k]=0; return r; };
 const curva=s0=>{ /* accelerazione laterale massima: sterzo pieno a 50 km/h */ S.setMode('pista'); const c=S.car,t=S.TAN[s0],p=S.CL[s0]; c.x=p[0];c.y=p[1];c.h=Math.atan2(t[1],t[0]);c.vx=t[0]*14;c.vy=t[1]*14;c.rdOK=false; let m=0; S.input.left=1; for(let n=0;n<200;n++){S.step(1/240); m=Math.max(m,Math.abs(S.tel.ay)/9.81);} S.input.left=0; return +m.toFixed(2); };
 return {traversoTerra:prova(655),traversoAsfalto:prova(20),gTerra:curva(655),gAsfalto:curva(20)}; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); await pg.add_init_script('window.__freeze=true')
        await pg.goto(PAGE); await pg.wait_for_function('()=>!!window.__sim'); await pg.evaluate("()=>__sim.setView('2d')"); await pg.evaluate(JS)
        passa = lambda *a: pg.evaluate("a=>__passa(...a)", list(a))
        print('--- DOSSO'); [print(f'{v:4} km/h', await passa(70, 215, v/3.6, {})) for v in [60, 70, 80, 90, 100, 120, 140]]
        print('--- CONCHE'); [print(f'{v:4} km/h  altezza {int(c*100)} cm', await passa(482, 585, v/3.6, {'clr': c})) for v in [60, 80, 100] for c in [.25, .15, .10]]
        print('--- CUNETTE E BUCHE a 75 km/h, linea interna')
        for n, par in [('di serie', {}), ('molle morbide', {'springF': 15000, 'springR': 15000}), ('molle dure', {'springF': 70000, 'springR': 70000}), ('ammort. scarichi', {'dampF': 800, 'dampR': 800}), ('ammort. duri', {'dampF': 8000, 'dampR': 8000}), ('bassa 10 cm', {'clr': .10})]: print(f'{n:17}', 'cunette', await passa(290, 356, 75/3.6, par, 5), '\n' + ' '*18 + 'buche  ', await passa(350, 470, 75/3.6, par, 5))
        print('--- TERRA'); [print(k, v) for k, v in (await pg.evaluate(TERRA)).items()]
        print('--- GIRI'); [print(f'ritmo {fr}', await pg.evaluate(GIRI, ['dossi', fr, {}])) for fr in [.85, .95, 1.0]]
        print('ERRORI', errs); await b.close()
asyncio.run(main())
