import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""Motore e cambio: la spinta misurata è quella dei conti? Rapporti, coppia e regime massimo cambiano davvero l'accelerazione? L'automatico cambia dove deve,
senza tentennare? Freno motore, limitatore, velocità massima, salvataggi vecchi."""
import asyncio, json
from playwright.async_api import async_playwright
BASE = """()=>{ const S=__sim,c=S.car; window.__pronti=(o,kmh)=>{ S.setMode('piazzale'); Object.assign(S.P,S.DEF,{spinGuard:0},o); for(const k in S.input) S.input[k]=0; for(let n=0;n<480;n++) S.step(1/240); Object.assign(c,{x:0,y:0,h:0,vx:kmh/3.6,vy:0,r:0,delta:0}); };
 const molto={muF:6,muR:6,tc:0,loadSens:0,drive:'awd'};
 window.__acc=(o,m,kmh)=>{ __pronti({...molto,cambT:0,...o},kmh); S.tras.m=m; const r=S.giriA(c.vx,m); S.input.gas=1; const v0=c.vx; let n=0; S.step(1/240); S.step(1/240); const a=(c.vx-v0)*120, cambiata=S.tras.m!==m; return {a,cambiata,teo:(S.spintaA(Math.max(r,S.P.frizG),m)-14*v0-.42*v0*v0)/S.P.mass,giri:r}; };
 window.__lancio=(o,fino,sec)=>{ __pronti(o,0); S.input.gas=1; const su=[]; let m=1,t=0,t100=null,max=0; for(;t<sec;t+=1/240){ const n=S.tras.giri; S.step(1/240); c.x=c.y=0; if(S.tras.m!==m){ su.push([m,S.tras.m,Math.round(n),+t.toFixed(2),Math.round(c.vx*3.6)]); m=S.tras.m; } const v=c.vx*3.6; max=Math.max(max,v); if(t100==null&&v>=fino) t100=+t.toFixed(2); } return {t100,max:+max.toFixed(1),su}; }; }"""
ko = []
def ok(n, v, x=''):
    print('ok ' if v else 'NO ', n, x); v or ko.append(n)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1440, 'height': 900}); err = []; pg.on('pageerror', lambda e: err.append(str(e))); await pg.add_init_script('window.__freeze=true'); await pg.goto(PAGE); await pg.wait_for_function('()=>!!window.__sim'); await pg.evaluate(BASE); E = pg.evaluate
        for m, v in [(1, 25), (2, 50), (3, 70), (4, 90), (5, 115), (6, 150)]:
            r = await E("([m,v])=>__acc({},m,v)", [m, v]); ok(f"{m}ª a {v} km/h ({r['giri']:.0f} giri): {r['a']:.2f} m/s², dai conti {r['teo']:.2f}", abs(r['a']/r['teo']-1) < .05 and not r['cambiata'])
        a = await E("()=>__acc({},3,70)"); k = await E("()=>__acc({r3:1.92*1.2},3,70)"); k0 = a; print(f"   3ª accorciata del 20% a 70 km/h: da {k0['a']:.2f} a {k['a']:.2f} m/s²"); ok('marcia più corta = spinge di più', k['a'] > k0['a']*1.12 and not k['cambiata'])
        c = await E("()=>__acc({cMax:362},3,70)"); ok('coppia doppia = spinta doppia', 1.85 < (c['a']+.25)/(a['a']+.25) < 2.15, f"{a['a']:.2f} → {c['a']:.2f}")
        for nome, o in [('di serie', {}), ('rapporti corti (finale 5)', {'rFin': 5}), ('rapporti lunghi (finale 3)', {'rFin': 3}), ('3 marce', {'nM': 3}), ('regime massimo 9.000', {'rpmMax': 9000}), ('cambiata lenta 400 ms', {'cambT': .4}), ('300 kW', {'cMax': 494}), ('3ª più corta della 2ª', {'r3': 3.2})]:
            r = await E("o=>__lancio(o,100,150)", o); print(f"{nome}: 0–100 in {r['t100']} s, massima {r['max']} km/h, cambiate {[(x[0], x[1], x[2]) for x in r['su']]}"); ok('   sale una marcia alla volta, senza tentennare', all(y == x+1 for x, y, *_ in r['su']) and len(r['su']) <= o.get('nM', 6)-1)
            globals().setdefault('R', {})[nome] = r
        ok('cambiata lenta = 0–100 più lento', R['cambiata lenta 400 ms']['t100'] > R['di serie']['t100']+.2); ok('3 marce limitano la velocità massima', R['3 marce']['max'] < R['di serie']['max']-30)
        s = await E("()=>{Object.assign(__sim.P,__sim.DEF); __sim.setMode('piazzale'); return document.getElementById('camInfo').textContent}"); v = int(s.split('massima circa ')[1].split(' ')[0]); ok('velocità massima scritta nel pannello', abs(v-R['di serie']['max']) < 4, f"{v} scritta, {R['di serie']['max']} misurata")
        f = await E("""()=>{ const g=(o,m)=>{ __pronti({...o},100); __sim.tras.m=m; const v=__sim.car.vx; for(let i=0;i<12;i++) __sim.step(1/240); return (v-__sim.car.vx)/(12/240)/9.81; }; return [g({fMot:0},4),g({},5),g({},4),g({},3),__sim.tras.m]; }"""); print('   rallentamento a gas chiuso da 100 km/h (g): senza freno motore %.3f, in 5ª %.3f, 4ª %.3f, 3ª %.3f' % tuple(f[:4])); ok('freno motore: di più nelle marce basse', f[0] < f[1] < f[2] < f[3])
        l = await E("()=>{ __pronti({nM:3,r3:3,cambT:.05},0); __sim.input.gas=1; let a=[]; for(let i=0;i<240*15;i++){ __sim.step(1/240); __sim.car.x=__sim.car.y=0; if(i>240*13){ if(i%4===0) __sim.audioFrame(1/60); a.push(__sim.tras.giri);} } return [Math.min(...a),Math.max(...a),__sim.AE.lim]}"); ok('limitatore in ultima marcia', 7050 < l[0] and l[1] <= 7205 and l[2] == 1, l)
        n = await E("()=>{ const S=__sim; __pronti({},0); const v=S.car; S.input.gas=0; for(let i=0;i<480;i++) S.step(1/240); return [S.car.vx,S.car.vy]}"); ok('ferma resta ferma', abs(n[0]) < .01, n)
        r = await E("()=>{ const S=__sim; __pronti({},0); S.input.brake=1; for(let i=0;i<480;i++) S.step(1/240); S.audioFrame(1/60); const v=S.car.vx*3.6,g=S.stato.gear; S.input.brake=0; S.input.gas=1; for(let i=0;i<480;i++) S.step(1/240); return [v,g,S.car.vx*3.6] }"); ok('retromarcia e ripartenza in avanti', r[0] < -8 and r[1] == -1 and r[2] > 12, r)
        # salvataggi di prima: solo "power"
        await E("()=>{ const P={...__sim.DEF}; for(const k of ['cMax','cGiri','cBassi','cAlti','rpmMax','fMot','nM','r1','r2','r3','r4','r5','r6','r7','r8','rFin','rRuota','rend','cambT','frizG']) delete P[k]; P.power=220; P.springF=41000; localStorage.setItem('banco.ultimo.v1',JSON.stringify({P,ui:{}})); localStorage.setItem('banco.auto.v1',JSON.stringify([{name:'Vecchia',C:{car:'corta',wb:2.2,tr:1.5,mass:950,wf:.6,cgH:.5,power:150,drive:'fwd',awdF:.4}}])); }"); await pg.reload(); await pg.wait_for_function('()=>!!window.__sim')
        r = await E("()=>[__sim.motore().kW,__sim.P.springF,__sim.P.nM,'power' in __sim.P]"); ok('ultima sessione vecchia da 220 kW', abs(r[0]-220) < 2 and r[1] == 41000 and r[2] == 6 and not r[3], r)
        await E("()=>{document.querySelector('#sezT [data-apri=\"1\"]').click(); __sim.P.r2=3}"); await pg.click('#carList .ld'); r = await E("()=>[__sim.motore().kW,__sim.P.mass,__sim.P.r2]"); ok('auto salvata da 150 kW', abs(r[0]-150) < 2 and r[1] == 950 and r[2] == 2.68, r)
        ok('nessun errore', not err, err); print('RISULTATO:', f'DA SISTEMARE {ko}' if ko else 'A POSTO'); await b.close()
asyncio.run(main())
