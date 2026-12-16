import os, sys, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE
"""La pista "Parabolica": larghezza, rettilineo da 1 km, scollino che alleggerisce l'auto, parabolica inclinata, crepe e buche sulle sospensioni, giri completi.
Uso: .venv/bin/python tests/pista_parabolica.py"""
import asyncio
from playwright.async_api import async_playwright
GIRI = re.search(r'GIRI = """(.*?)"""', open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pista_dossi_e_terra.py')).read(), re.S).group(1)
FORMA = """()=>{ const S=__sim, N=S.N, T=S.TAN; let dr=0,mx=0; for(let i=0;i<2*N;i++){ const a=T[i%N],b=T[(i+1)%N]; if(Math.abs(a[0]*b[1]-a[1]*b[0])<2e-4) dr++; else dr=0; mx=Math.max(mx,dr); }
  const asf=l=>{ let n=0; for(let i=0;i<N;i+=5) if(S.terrainAt(S.CL[i][0]-T[i][1]*l,S.CL[i][1]+T[i][0]*l)===0) n++; return n/Math.ceil(N/5); };
  let i=0; const inc=j=>{ const p=S.CL[j],t=T[j]; return Math.abs(S.Hm(p[0]-t[1]*5,p[1]+t[0]*5)-S.Hm(p[0]+t[1]*5,p[1]-t[0]*5)); }; for(let j=0;j<N;j++) if(inc(j)>inc(i)+1e-3) i=j; S.INI=3000; while(inc(S.INI)<.3) S.INI++; const p=S.CL[i],t=T[i],h=l=>S.Hm(p[0]-t[1]*l,p[1]+t[0]*l), H=S.CL.map(p=>S.Hm(p[0],p[1]));
  return {N,dritta:mx,largo:asf(11.6)>.99&&asf(-11.6)>.99,gradi:Math.atan((h(12)-h(-12))/24)*57.3,alta:h(13.6)-h(-13.6),dislivello:Math.max(...H)-Math.min(...H),chiude:Math.hypot(S.CL[N-1][0]-S.CL[0][0],S.CL[N-1][1]-S.CL[0][1])}; }"""
JS = """()=>{ const S=__sim, giro=a=>Math.atan2(Math.sin(a),Math.cos(a)); window.__serie={...S.P};
 window.__passa=(s0,s1,v,lat=0,par={})=>{ Object.assign(S.P,__serie,par); S.setMode('pista'); const c=S.car,t=S.TAN[s0],p=S.CL[s0]; c.x=p[0]-t[1]*lat; c.y=p[1]+t[0]*lat; c.h=Math.atan2(t[1],t[0]); c.vx=t[0]*v; c.vy=t[1]*v; c.rdOK=false;
   let i=s0,air=0,alt=0,lo=9,hi=0,salto=0,prima=null,ruota=9,max=0,fuori=0,beta=0,vmin=99; for(let n=0;n<240*40&&i<s1;n++){
     let bd=1e9; for(let k=Math.max(0,i-5);k<Math.min(S.N,i+15);k++){ const d=(S.CL[k][0]-c.x)**2+(S.CL[k][1]-c.y)**2; if(d<bd){bd=d;i=k;} }
     const sp=Math.hypot(c.vx,c.vy), la=(i+Math.round(5+sp*.4))%S.N, tx=S.CL[la][0]-S.TAN[la][1]*lat, ty=S.CL[la][1]+S.TAN[la][0]*lat, vh=Math.atan2(c.vy,c.vx), e=giro(Math.atan2(ty-c.y,tx-c.x)-vh)+giro(vh-c.h), st=Math.max(-1,Math.min(1,e/(0.55/(1+sp/S.P.steerFade)))), I=S.input;
     I.left=Math.max(0,st); I.right=Math.max(0,-st); I.gas=sp<v?Math.min(1,(v-sp)*2):0; I.brake=sp>v+1?.3:0; S.step(1/240); const t=S.tel;
     if(c.air){ air+=1/240; alt=Math.max(alt,c.z-S.Hm(c.x,c.y)); } if(n>60){ lo=Math.min(lo,t.lf); hi=Math.max(hi,t.lf); if(prima!==null&&!c.air) salto=Math.max(salto,Math.abs(t.lf-prima)); prima=c.air?null:t.lf; for(const o of t.out){ ruota=Math.min(ruota,o.Fz/(S.P.mass*9.81/4)); max=Math.max(max,o.Fz/(S.P.mass*9.81/4)); } }
     fuori=Math.max(fuori,Math.sqrt(bd)); beta=Math.max(beta,Math.abs(giro(vh-c.h))*57.3); vmin=Math.min(vmin,sp); }
   for(const k in S.input) S.input[k]=0; Object.assign(S.P,__serie); return {pesoMin:+lo.toFixed(2),pesoMax:+hi.toFixed(2),scattoPeso:+salto.toFixed(3),volo:+air.toFixed(2),alt:+alt.toFixed(2),ruotaMin:+ruota.toFixed(2),ruotaMax:+max.toFixed(2),fuori:+fuori.toFixed(1),deriva:+beta.toFixed(0),kmhMin:Math.round(vmin*3.6),s:i}; }; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); g = await b.new_page(); errs = []; ko = []; g.on('pageerror', lambda e: errs.append(str(e))); await g.add_init_script('window.__freeze=true')
        def ok(n, v): print(('ok  ' if v else 'NO  ')+n); ko.append(n) if not v else None
        await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); await g.evaluate("()=>{__sim.setView('2d'); __sim.cambiaPista('parabolica')}"); await g.evaluate(JS)
        f = await g.evaluate(FORMA); ok(f"giro di {f['N']} m, chiuso; larga 24 m", f['largo'] and f['chiude'] < 1.5); ok(f"tratto più lungo tutto dritto: {f['dritta']} m", f['dritta'] >= 1000)
        ok(f"parabolica: {abs(f['gradi']):.0f}°, bordo esterno {abs(f['alta']):.1f} m sopra quello interno; dislivello del giro {f['dislivello']:.1f} m", abs(f['gradi']) > 26)
        passa = lambda *a: g.evaluate("a=>__passa(...a)", list(a)); R = {}
        pot = {'cMax': 1100, 'rFin': 2.4}
        print('--- SCOLLINO (peso 1 = fermo)')
        for v in (150, 180, 210, 240, 270, 290): R[v] = await passa(840, 1010, v/3.6, 0, pot); print(f'{v:4} km/h', R[v])
        ok('a 180 km/h l\'auto si alleggerisce di oltre un terzo', R[180]['pesoMin'] < .67); ok('a 270 km/h quasi non pesa più', R[270]['pesoMin'] < .25); ok('fin lì resta a terra', R[240]['volo'] == 0)
        print('--- PARABOLICA, a velocità costante: corsia interna, centro, esterna')
        for v in (160, 200, 230, 250):
            for l in (-7, 0, 7): r = R[v, l] = await passa(await g.evaluate('()=>__sim.INI-110'), await g.evaluate('()=>__sim.N-40'), v/3.6, l, pot); print(f'{v:4} km/h lato {l:3}', r)
        ok('a 230 km/h si tiene in tutte le corsie', all(R[230, l]['fuori'] < 11.5 and R[230, l]['kmhMin'] > 210 for l in (-7, 0, 7))); ok('quota liscia: il peso non fa scatti', all(R[200, l]['scattoPeso'] < .08 for l in (-7, 0, 7)))
        print('--- CREPE, BUCHE E AVVALLAMENTI (carico di una ruota, 1 = fermo)')
        for n, a in {'liscio': (150, 300, 45), 'crepa sul rettilineo': (300, 360, 45), 'due crepe in fila': (2355, 2400, 45), 'avvallamento e buche': (2400, 2455, 40), 'conca di lato': (425, 480, 45), 'avvallamento lungo': (2800, 2855, 50)}.items():
            r = R[n] = await passa(*a, 4.5 if n == 'conca di lato' else -3 if 'rett' in n else 0); print(f'{n:22}', r)
        ok('le crepe si sentono: la ruota passa da scarica a carica', R['due crepe in fila']['ruotaMin'] < .35 and R['due crepe in fila']['ruotaMax'] > R['liscio']['ruotaMax']+.6)
        print('--- GIRI')
        for n, par in (('di serie', {}), ('circa 260 cavalli', {'cMax': 300, 'rFin': 3.4}), ('circa 800 cavalli, integrale', {'cMax': 900, 'rFin': 2.6, 'drive': 'awd'})):
            r = await g.evaluate(GIRI, ['parabolica', .9, par]); print(f'{n:30}', r); ok(f'{n}: giri validi', len(r['giri']) > 0 and all(x[1] for x in r['giri']) and not r['nan'])
        print('ERRORI', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA SISTEMARE {ko}'); await b.close()
asyncio.run(main())
