import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""Tamponi di fine corsa: curva della forza, effetto di corsa, lunghezza e rigidezza su un atterraggio uguale per tutti, cursori e assetti vecchi."""
import asyncio
from playwright.async_api import async_playwright
CADE = """([v,par])=>{ const S=__sim,c=S.car; const prima={...S.P}; Object.assign(S.P,par); S.setMode('piazzale'); Object.assign(c,{x:0,y:0,h:0,vx:15,vy:0,r:0,zb:0,dzb:-v,th:0,dth:0,phi:0,dphi:0,air:false}); for(const k in S.input) S.input[k]=0;
  /* la scocca scende a v m/s con le ruote a terra: è ciò che succede un istante dopo l'atterraggio */
  let g=0,zm=0,tF=0,s=0,hit=S.EV.hitT,bt=0,su=0,nan=false; for(let n=0;n<240*2;n++){ S.step(1/240); const t=S.tel; g=Math.max(g,(t.FzF+t.FzR+(t.floor||0))/(S.P.mass*9.81)); zm=Math.max(zm,-c.zb); tF=Math.max(tF,t.tampF,t.tampR); s=Math.max(s,t.schF,t.schR); if(t.bumpOn) bt+=1/240; su=Math.max(su,c.zb); if(!isFinite(c.zb)) nan=true; }
  const pan=S.EV.hitT!==hit; Object.assign(S.P,prima); return {g,zm,tF,s,pan,bt,su,nan}; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); errs = []; ko = []; pg.on('pageerror', lambda e: errs.append(str(e))); await pg.add_init_script('window.__freeze=true'); await pg.goto(PAGE); await pg.wait_for_function('()=>!!window.__sim')
        def ok(n, v): print(('ok  ' if v else 'NO  ')+n); ko.append(n) if not v else None
        t = await pg.evaluate("async()=>{const m=await import('./js/parametri.js'); return [0,10,20,35,50,70,75,80].map(x=>[x,m.tampone(x/1000,.07,90000)/9.81]);}"); print('forza di un tampone di serie (mm → kg):', ', '.join(f'{x}→{k:.0f}' for x, k in t)); ok('la forza sale sempre', all(a[1] < b_[1] for a, b_ in zip(t, t[1:])))
        R = {}
        for n, par in [('di serie', {}), ('lungo e morbido', {'bsLF': .12, 'bsLR': .12, 'bsKF': 40000, 'bsKR': 40000}), ('corto e duro', {'bsLF': .02, 'bsLR': .02, 'bsKF': 300000, 'bsKR': 300000}), ('corsa corta 120 mm', {'travF': .12, 'travR': .12}), ('solo davanti corta', {'travF': .12})]:
            for v in [2, 3, 4]:
                r = R[n, v] = await pg.evaluate(CADE, [v, par]); print(f"{n:20} impatto {v} m/s: scende {r['zm']*100:4.1f} cm, tampone al {r['s']*100:3.0f}% ({r['tF']/9.81:5.0f} kg), carico max {r['g']:4.1f} g, pancia {'TOCCA' if r['pan'] else 'no'}, rimbalzo {r['su']*100:.1f} cm"); ok('  niente NaN', not r['nan']) if r['nan'] else None
        ok('corsa più corta = l\'auto scende meno', R['corsa corta 120 mm', 3]['zm'] < R['di serie', 3]['zm']); ok('corsa più corta = tampone toccato più a lungo', R['corsa corta 120 mm', 3]['bt'] > R['di serie', 3]['bt'])
        # il cursore dell'altezza trascina corsa e tamponi, e si vedono muovere
        d = await pg.evaluate("()=>{const $=i=>document.getElementById(i),s=$('s_clr'); s.value=.15; s.dispatchEvent(new Event('input')); const a=[__sim.P.travF,__sim.P.bsLF,+$('s_travF').value,$('o_travF').textContent]; s.value=.25; s.dispatchEvent(new Event('input')); return [a,[__sim.P.travF,__sim.P.bsLF]];}"); print(d); ok('altezza 25→15 cm: corsa 250→150 mm, e ritorno esatto', abs(d[0][0]-.15) < 1e-6 and abs(d[0][2]-.15) < .003 and abs(d[1][0]-.25) < 1e-6)
        v = await pg.evaluate("async()=>{const m=await import('./js/salvataggi.js'); return m.pickP({clr:.15,springF:40000,springR:30000});}"); print('assetto vecchio a 15 cm →', v); ok('assetto vecchio: tampone al 72% dell\'altezza, come prima', abs(v['travF']-v['bsLF']-.72*.15) < 1e-6 and v['bsKF'] == 120000)
        print('ERR', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA SISTEMARE {ko}'); await b.close()
asyncio.run(main())
