"""I cerchi: scelta, salvataggi, avversari e fantasma, «solo estetica», costo in pezzi e triangoli, difetti del disegno.

Uso:  .venv/bin/python tests/cerchi.py [<cartella versione vecchia>]      (con la cartella: mette accanto i triangoli di prima)

Il disegno si controlla coi conti, oltre che con le foto: si guarda ogni cerchio di fronte su una griglia di punti e si cerca
- un punto da cui si vede attraverso (una faccia sparita perché girata dalla parte sbagliata);
- due facce rivolte in fuori, di colore diverso e quasi alla stessa altezza (in movimento sfarfallerebbero);
- un punto che sporge oltre la pancia della gomma (toccherebbe il parafango).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, servi
import asyncio, json
from playwright.async_api import async_playwright
PEZZI = "()=>{ const M=__sim.G3.carM, n=g=>(g.index?g.index.count:g.attributes.position.count)/3, r=M.wheels.map(w=>w.spin.children.map(m=>n(m.geometry))); let p=0,t=0; M.g.traverse(o=>{ if(o.isMesh){ p++; t+=n(o.geometry); } }); return {ruote:r,pezzi:p,triangoli:t}; }"
DISEGNO = """async()=>{ const c=await import('/js/cerchi.js'), o={};
  for(const k in c.CERCHI) for(const lato of [1,-1]){ const {opaco,lucido}=__forma(k,lato), F=[]; let sporge=0, largo=0;
    for(const q of [opaco,lucido]){ const p=q.attributes.position.array, col=q.attributes.color.array; for(let i=0;i<p.length;i+=9){ const t=[0,3,6].map(j=>[p[i+j],p[i+j+1],p[i+j+2]*lato]); for(const v of t){ if(!v.every(isFinite)) sporge=99; sporge=Math.max(sporge,Math.abs(v[2])); largo=Math.max(largo,Math.hypot(v[0],v[1])); }
      const [a,b,d]=lato>0?t:[t[0],t[2],t[1]], A=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]); const N=Math.hypot(A,(b[1]-a[1])*(d[2]-a[2])-(b[2]-a[2])*(d[1]-a[1]),(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2])); if(A>1e-9) F.push([a,b,d,A,col[i]+','+col[i+1]+','+col[i+2],A/N>.9]); } }
    let buchi=0, vicine=0; const dove=[]; for(let x=-.2;x<=.2;x+=.0031) for(let y=-.2;y<=.2;y+=.0031){ if(Math.hypot(x,y)>.197) continue; const z=[];
      for(const [a,b,d,A,col,piana] of F){ const u=((b[0]-x)*(d[1]-y)-(b[1]-y)*(d[0]-x))/A, v=((d[0]-x)*(a[1]-y)-(d[1]-y)*(a[0]-x))/A, w=1-u-v; if(u>=0&&v>=0&&w>=0) z.push([u*a[2]+v*b[2]+w*d[2],col,piana]); }
      z.sort((p,q)=>q[0]-p[0]); if(!z.length) buchi++; else if(z[1]&&z[0][2]&&z[1][2]&&z[0][1]!==z[1][1]&&z[0][0]-z[1][0]<.0014){ vicine++; if(dove.length<3) dove.push([x.toFixed(3),y.toFixed(3),(z[0][0]-z[1][0]).toFixed(4)]); } }
    o[k+(lato>0?' destra':' sinistra')]={buchi,vicine,dove,sporge,largo}; } return o; }"""
FORMA = "async()=>{ const c=await import('/js/cerchi.js'), m=await import('/js/carrozzeria.js'), T=__sim.G3.T; window.__forma=(k,lato)=>{ const opaco=new m.Pezzo(), lucido=new m.Pezzo(); c.disegnaCerchio(k,lato,{opaco,lucido,tinta:h=>new T.Color(h)}); return {opaco:opaco.forma(),lucido:lucido.forma()}; }; }"
STATO = "()=>({P:JSON.stringify(__sim.P),n:__sim.stato.setupN,auto:__sim.P.car,modello:[...document.querySelectorAll('#carS .on')].map(b=>b.dataset.c),on:[...document.querySelectorAll('#cerS .on')].map(b=>b.dataset.k),monta:__sim.G3.carM.cerchio,fantasma:__sim.G3.ghostM.cerchio,info:document.querySelector('#carInfo').textContent,scritta:document.querySelector('#cerInfo').textContent,mia:[...document.querySelectorAll('#carList .ld.on')].map(b=>b.textContent)})"


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs, ko = [], []
        def ok(n, v, d=''): print(('  ok  ' if v else '  NO  ')+n, '' if v else d); ko.append(n) if not v else None
        async def apri(ctx=None, url=PAGE):
            g = await (ctx or await b.new_context(viewport={'width': 1200, 'height': 900})).new_page(); g.on('pageerror', lambda e: errs.append(str(e))); await g.add_init_script('window.__freeze=true'); await g.goto(url); await g.wait_for_function('()=>!!window.__sim&&__sim.G3.ok'); return g
        async def clic(g, sel): await g.locator(sel).first.dispatch_event('click'); await g.evaluate("async()=>{ for(let i=0;i<3;i++) await new Promise(r=>requestAnimationFrame(r)); }")
        auto = lambda g, a: clic(g, f'#carS [data-c="{a}"]'); cer = lambda g, k: clic(g, f'#cerS [data-k="{k}"]'); st = lambda g: g.evaluate(STATO)
        ctx = await b.new_context(viewport={'width': 1200, 'height': 900}); g = await apri(ctx); await g.evaluate("()=>{ __sim.scegliQualita('leggera'); __sim.step(1/240); }")      # un passo di fisica: senza, la vista 3D non ha ancora niente da disegnare
        await g.evaluate(FORMA)
        CAT, SERIE, AUTO, NOMI = await g.evaluate("async()=>{ const c=await import('/js/cerchi.js'), p=await import('/js/parametri.js'); return [Object.keys(c.CERCHI),c.DI_SERIE,Object.keys(p.CARS),Object.values(c.CERCHI).map(x=>x.nome)]; }")

        print('CATALOGO'); ok('almeno dieci classici più le cinque razze e quelli delle auto', len([k for k in CAT if k not in SERIE.values()])+len({'otto', 'stella'} & set(CAT)) >= 10 and 'razze5' in CAT)
        ok('ogni auto ha il suo, Dieta Integrale e Orecchietta comprese, e sta nel catalogo', set(AUTO) | {'dieta', 'orecchia'} <= set(SERIE) and set(SERIE.values()) <= set(CAT), SERIE); ok('nomi tutti diversi', len(set(NOMI)) == len(NOMI))

        print('COSTO: pezzi per ruota e triangoli dei cerchi (gomma esclusa)'); prima = None; await auto(g, 'classica')
        if len(sys.argv) > 1:
            v = await apri(url=servi(os.path.abspath(sys.argv[1]))+'index.html'); prima = await v.evaluate(PEZZI); await v.close(); print(f"  prima: {len(prima['ruote'][0])} pezzi per ruota, {sum(prima['ruote'][0][1:]):.0f} triangoli; Classica intera {prima['pezzi']} pezzi, {prima['triangoli']:.0f} triangoli")
        mass = 0
        for k in CAT:
            await cer(g, k); r = await g.evaluate(PEZZI); n = sum(r['ruote'][0][1:]); mass = max(mass, n); print(f"  {k:12} {n:4.0f} triangoli a ruota, Classica intera {r['triangoli']:.0f}"); ok(f'{k}: tre pezzi per ruota', all(len(x) == 3 for x in r['ruote']) and (not prima or r['pezzi'] == prima['pezzi']), r)
        ok('nessun cerchio oltre i 728 triangoli di prima', mass <= 728, mass)

        print('DISEGNO'); D = await g.evaluate(DISEGNO)
        for k, d in D.items(): 
            if d['buchi'] or d['vicine'] or d['sporge'] > .1301 or d['largo'] > .2165: ok(f'{k}', False, d)
        ok('nessun buco, nessuna coppia di facce che sfarfalla, niente oltre la gomma, su tutti e due i lati', not any(x.startswith(tuple(CAT)) and (' destra' in x or ' sinistra' in x) for x in ko))
        ok('la ruota sinistra è la destra allo specchio', await g.evaluate("k=>k.every(q=>{ const a=__forma(q,1).opaco.attributes.position.array, b=__forma(q,-1).opaco.attributes.position.array, f=(v,s)=>{ const l=[]; for(let i=0;i<v.length;i+=3) l.push([v[i],v[i+1],v[i+2]*s].map(n=>(Math.round(n*1e5)/1e5+0)).join()); return l.sort().join(';'); }; return f(a,1)===f(b,-1); })", CAT))
        await cer(g, 'stella')
        ok('sull\'auto: la destra guarda a destra e la sinistra a sinistra', await g.evaluate("()=>__sim.G3.carM.wheels.every((w,i)=>{ const z=w.spin.children[2].geometry.attributes.position.array; let n=0; for(let j=2;j<z.length;j+=3) n+=z[j]; return Math.sign(n)===(i%2?1:-1); })"))

        print('SCELTA'); await auto(g, 'porchetta'); s0 = await st(g); ok('un\'auto nuova arriva col suo', s0['on'] == ['serie'] and s0['monta'] == SERIE['porchetta'] == s0['fantasma'], s0)
        await cer(g, 'rete'); s = await st(g)
        ok('il cerchio si monta, il fantasma lo porta, il pulsante è acceso', s['monta'] == s['fantasma'] == 'rete' and s['on'] == ['rete'], s)
        ok('solo estetica: nessun parametro cambiato', s['P'] == s0['P']); ok('stesso numero di assetto, modello acceso, assetto ancora di fabbrica', s['n'] == s0['n'] and s['modello'] == ['porchetta'] and 'Assetto di fabbrica' in s['info'], s)
        fis = "()=>{ const S=__sim,r=Math.random; let x=1; Math.random=()=>(x=x*16807%2147483647)/2147483647; S.setMode('piazzale'); Object.assign(S.car,{vx:20,vy:0,r:0}); for(let i=0;i<1500;i++){ S.input.gas=.6; S.input.left=.3; S.step(1/240); } Math.random=r; S.input.gas=S.input.left=0; return JSON.stringify([S.car,S.tel.vx]); }"
        a1 = await g.evaluate(fis); await cer(g, 'piatto'); ok('stessa manovra con due cerchi: numeri identici', a1 == await g.evaluate(fis))
        ok('il pannello dice che è solo estetica', 'Solo estetica' in await g.evaluate("()=>document.querySelector('#groups').textContent"))
        for a in AUTO:
            await auto(g, a); s = await st(g)
            if s['on'] != ['serie'] or s['monta'] != SERIE[a]: ok(f'{a}: cambiando modello torna il suo', False, s)
            await cer(g, 'fili'); s = await st(g)
            if s['monta'] != 'fili' or s['modello'] != [a]: ok(f'{a}: accetta un altro cerchio', False, s)
        ok('tutte le auto: arrivano col loro, ne accettano un altro, il modello resta acceso', not [x for x in ko if 'torna il suo' in x or 'accetta' in x])
        await cer(g, 'serie'); s = await st(g); ok('«Di serie» rimette il suo', s['on'] == ['serie'] and s['monta'] == SERIE[AUTO[-1]], s)
        await g.evaluate("()=>{ const e=document.getElementById('s_wb'); e.value=2.6; e.dispatchEvent(new Event('input')); }"); await cer(g, 'sei'); await g.evaluate("()=>{ const e=document.getElementById('wheelS'); e.value=3; e.dispatchEvent(new Event('input')); }"); await g.wait_for_timeout(150); s = await st(g); ok('regge passo e misura della ruota cambiati', s['monta'] == 'sei', s)

        print('SALVATAGGI'); await auto(g, 'generale'); await cer(g, 'ventola'); await g.evaluate("()=>{ document.querySelector('#carName').value='Con ventola'; document.querySelector('#carF button').click(); }"); s = await st(g); ok('auto salvata, accesa nell\'elenco', s['mia'] == ['Con ventola'])
        await cer(g, 'tre'); s = await st(g); ok('cambiando cerchio non è più quella salvata', s['mia'] == [] and s['modello'] == ['generale'], s)
        await auto(g, 'corta'); await clic(g, '#carList .ld'); s = await st(g); ok('«Le mie auto» riporta il suo cerchio', s['auto'] == 'generale' and s['monta'] == 'ventola' and s['on'] == ['ventola'], s)
        await g.evaluate("()=>document.querySelector('#myCopy').click()"); testo = await g.evaluate("()=>document.querySelector('#myTxt').value"); ok('l\'esportazione lo contiene', json.loads(testo)['auto'][0]['C'].get('cerchio') == 'ventola')
        await g.wait_for_timeout(900); await g.reload(); await g.wait_for_function('()=>!!window.__sim&&__sim.G3.ok'); s = await st(g); ok('ricaricando la pagina resta', s['monta'] == 'ventola' and s['on'] == ['ventola'], s)
        await g.evaluate("t=>{ const v=JSON.parse(t); v.auto[0].name='Importata'; v.auto.push({name:'Rotta',C:{...v.auto[0].C,cerchio:'constructor'}},{name:'Vecchia',C:{...v.auto[0].C,cerchio:undefined}}); document.querySelector('#myTxt').value=JSON.stringify(v); document.querySelector('#myImp').click(); }", testo)
        for n, vuole in (('Importata', 'ventola'), ('Rotta', SERIE['generale']), ('Vecchia', SERIE['generale'])):
            await auto(g, 'corta'); await g.evaluate("n=>[...document.querySelectorAll('#carList .ld')].find(b=>b.textContent===n).click()", n); await g.wait_for_timeout(120); s = await st(g); ok(f'auto «{n}» importata: cerchio {vuole}', s['monta'] == vuole and s['auto'] == 'generale', s)
        for nome, val in (('vecchio, senza cerchi', None), ('con un cerchio sconosciuto', {'auto': 'generale', 'cerchio': 'boh'}), ('rovinato', 7), ('di un\'altra auto', {'auto': 'corta', 'cerchio': 'rete'})):
            c2 = await b.new_context(viewport={'width': 1200, 'height': 900}); u = json.loads(await g.evaluate("()=>localStorage.getItem('banco.ultimo.v1')")); u['P']['car'] = 'generale'; u.pop('cerchio', None)
            if val is not None: u['cerchio'] = val
            await c2.add_init_script(f"if(!localStorage.getItem('banco.ultimo.v1')) localStorage.setItem('banco.ultimo.v1',{json.dumps(json.dumps(u))})"); q = await apri(c2); s = await st(q); ok(f'salvataggio {nome}: parte con quello di serie', s['auto'] == 'generale' and s['monta'] == SERIE['generale'] and s['on'] == ['serie'], s); await c2.close()

        print('GARA'); GARA = "async([auto,n])=>{ const S=__sim; S.setMode('pista'); S.setView('ibrida'); S.avviaGara({seme:1,giri:1,auto,avversari:n}); for(let i=0;i<5;i++) await new Promise(r=>requestAnimationFrame(r)); return S.G3.rivali.map(r=>[r.A.P.car,r.M.cerchio]); }"
        R = "async()=>{ for(let i=0;i<5;i++) await new Promise(r=>requestAnimationFrame(r)); return __sim.G3.rivali.map(r=>[r.A.P.car,r.M.cerchio]); }"
        await auto(g, 'porchetta'); r = await g.evaluate(GARA, ['uguali', 7]); ok('auto uguali, di serie', len(r) == 7 and all(x == ['porchetta', SERIE['porchetta']] for x in r), r)
        await cer(g, 'gettoni'); r = await g.evaluate(R); ok('cambio cerchio in gara: lo prendono anche quelli con la mia auto', all(x[1] == 'gettoni' for x in r), r)
        r = await g.evaluate(GARA, ['miste', 5]); ok('auto miste: ognuno il suo', len(r) == 5 and all(x[1] == SERIE[x[0]] for x in r), r); await g.evaluate("()=>__sim.fermaGara()")
        print('ERR', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA GUARDARE {ko}'); await b.close(); sys.exit(bool(ko or errs))
asyncio.run(main())
