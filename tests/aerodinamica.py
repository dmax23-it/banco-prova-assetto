"""Le ali: il carico arriva alle gomme giuste e nella misura giusta? Cosa danno e cosa costano?

Uso:  .venv/bin/python tests/aerodinamica.py
Auto: Lunga, modello «Versione 3», aiuti di serie, asciutto. Cambiano solo le ali (e molle e pesi dove è scritto).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, ROOT
import asyncio
from playwright.async_api import async_playwright
# dritti a velocità tenuta ferma: carico sugli assali meno quello che c'è senza ali, confrontato con ala·v²
CARICO = """([par,kmh])=>{ const S=__sim, P=S.P, era={...P}; Object.assign(P,par); S.setMode('piazzale'); const c=S.car, v=kmh/3.6, g=9.81;
  const corri=()=>{ for(const k in S.input) S.input[k]=0; Object.assign(c,{x:0,y:0,h:0,vx:v,vy:0,r:0,phi:0,dphi:0,th:0,dth:0,delta:0,zb:0,dzb:0,air:false}); let F=0,R=0,z=0,n=0;
    for(let i=0;i<240*4;i++){ c.x=c.y=0; c.vx=v; c.vy=0; c.h=0; c.r=0; S.step(1/240); if(i>=480){ F+=S.tel.FzF; R+=S.tel.FzR; z+=c.zb; n++; } } return [F/n,R/n,z/n,S.tel.ax]; };
  const con=corri(), f=P.alaF, r=P.alaR, e=P.aeroE; P.alaF=P.alaR=0; P.aria+=(f+r)/e; const senza=corri(); Object.assign(P,era);      /* stessa frenata dell'aria, senza carico: resta solo l'effetto delle ali */
  return {F:con[0]-senza[0],R:con[1]-senza[1],attF:f*v*v,attR:r*v*v,mm:(senza[2]-con[2])*1000,attMm:(f+r)*v*v*(1/(2*(par.springF||P.springF)+2*(par.springR||P.springR))+(P.ruoteV?1/(4*P.kPneu):0))*1000}; }"""
FERMA = """([vx,vy])=>{ const S=__sim, P=S.P, era={...P}; P.alaF=P.alaR=2; S.setMode('piazzale'); const c=S.car; Object.assign(c,{x:0,y:0,h:0,vx,vy,r:0,phi:0,dphi:0,th:0,dth:0,delta:0,zb:0,dzb:0}); let q=0; for(let i=0;i<960;i++){ c.vx=vx; c.vy=vy; c.r=0; c.h=0; S.step(1/240); if(i>=480) q+=(S.tel.FzF+S.tel.FzR)/(P.mass*9.81)/480; }      /* media di due secondi: a ogni istante le ruote ballano */ Object.assign(P,era); return q; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []; ko = []
        def ok(n, v, d=''): print(('  ok  ' if v else '  NO  ')+n, d); ko.append(n) if not v else None
        async def apri(ctx=None):
            g = await (ctx or await b.new_context()).new_page(); g.on('pageerror', lambda e: errs.append(str(e))); await g.add_init_script('window.__freeze=true'); await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim')
            await g.evaluate("()=>__sim.setView('2d')"); return g
        g = await apri()
        print('CARICO SUGLI ASSALI (a velocità ferma)')
        for nome, par in (('molle uguali', {}), ('molle 60/40, peso 45% davanti', {'springF': 60000, 'springR': 40000, 'wf': .45}), ('molle 40/80, trasferimenti al 50%', {'springF': 40000, 'springR': 80000, 'wtScale': .5})):
            for kmh in (100, 200):
                r = await g.evaluate(CARICO, [{'alaF': .8, 'alaR': 1.0, **par}, kmh])
                ok(f'{nome}, {kmh} km/h', abs(r['F']/r['attF']-1) < .02 and abs(r['R']/r['attR']-1) < .02 and abs(r['mm']-r['attMm']) < .5, f"davanti {r['F']/9.81:.0f} kg (atteso {r['attF']/9.81:.0f}), dietro {r['R']/9.81:.0f} (atteso {r['attR']/9.81:.0f}), auto più bassa di {r['mm']:.1f} mm (atteso {r['attMm']:.1f})")
        for n, v in (('in retromarcia a 18 km/h', [-5, 0]), ('tutta di traverso a 100 km/h', [0, 28])):
            q = await g.evaluate(FERMA, v); ok(f'{n}: nessun carico', abs(q-1) < .01, f'{q:.3f} volte il peso')
        print('COSA DANNO E COSA COSTANO')
        M = {}
        for nome, par in (('senza', {}), ('con', {'alaF': .8, 'alaR': 1.0, 'brkP': 2.5}), ('senza, stessi freni', {'brkP': 2.5})):
            q = await apri(); await q.evaluate(open(os.path.join(ROOT, 'tests', 'collaudo.js')).read()); await q.locator('#carS button[data-c="lunga"]').dispatch_event('click')
            m = M[nome] = await q.evaluate("(x)=>{ const C=__c, S=__sim; Object.assign(S.P,x); C.par={...S.P}; return {t60:C.tenuta(60).g_laterali,t150:C.tenuta(150).g_laterali,f100:C.frena(100).metri,f200:C.frena(200).metri,max:C.accelera({},90).vel_dopo_30s,giro:C.giro('parabolica',.9,320)}; }", par)
            print(f"  {nome}: tenuta {m['t60']} g a 60, {m['t150']} a 150; frenata {m['f100']} m da 100, {m['f200']} da 200; dopo 30 s {m['max']} km/h; Parabolica {m['giro']['miglior_giro']} s, validi {m['giro']['giri_validi']}, no {m['giro']['giri_non_validi']}"); await q.close()
        A, S = M['con'], M['senza, stessi freni']
        ok('piano cambia poco, forte molto', A['t60'] < S['t60']*1.12 and A['t150'] > S['t150']*1.12); ok('frena prima da 200', A['f200'] < S['f200']*.95); ok('in rettilineo va più piano', A['max'] < S['max']); ok('giri validi sulla Parabolica', A['giro']['giri_validi'] > 0 and A['giro']['giri_non_validi'] == 0)
        print('PANNELLO E SALVATAGGI')
        t = await g.evaluate("()=>{ const e=document.getElementById('s_alaR'); e.value=1; e.dispatchEvent(new Event('input')); return [__sim.P.alaR,document.getElementById('aeroInfo').textContent]; }"); ok('il cursore muove il valore e il testo', t[0] == 1 and 'a 200' in t[1], t[1])
        v = await g.evaluate("async()=>{ const m=await import('/js/salvataggi.js'); const r=m.pickP({springF:30000,mass:1000}); return [r.alaF,r.alaR,r.aeroE]; }"); ok('assetti e auto salvati prima delle ali: nessun carico', v == [0, 0, 4], v)
        c = await b.new_context(); q = await apri(c)
        for a, k, val in (('lunga', 'springF', 55000), ('porchetta', 'springR', 61000), ('classica', 'alaR', .5)):
            await q.locator(f'#carS button[data-c="{a}"]').dispatch_event('click'); await q.evaluate("([k,v])=>{ const e=document.getElementById('s_'+k); e.value=v; e.dispatchEvent(new Event('input')); }", [k, val])
        await q.wait_for_timeout(1000)
        await q.evaluate("()=>{ const K='banco.ultimo.v1', v=JSON.parse(localStorage.getItem(K)); for(const s of [v.P,...Object.values(v.assettiAuto)]){ delete s.alaF; delete s.alaR; delete s.aeroE; } window.__vecchio=JSON.stringify(v); }"); vecchio = await q.evaluate('()=>window.__vecchio')
        c2 = await b.new_context(); await c2.add_init_script(f"if(!localStorage.getItem('banco.ultimo.v1')) localStorage.setItem('banco.ultimo.v1',{vecchio!r});"); q = await apri(c2); await q.locator('#carS button[data-c="porchetta"]').dispatch_event('click')
        v = await q.evaluate('()=>[__sim.P.springR,__sim.P.alaR]'); ok('gli assetti lasciati sulle auto prima delle ali non si perdono', v == [61000, 0], v)
        print('ERR', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA GUARDARE {ko}'); await b.close()
asyncio.run(main())
