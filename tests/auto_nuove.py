"""Le sette auto speciali (Due Cavilli, Merenders, Catorcham, Porchetta Turbo, Generale Lì, Dieta Integrale, Orecchietta): prestazioni, tenuta di strada, giri, regole dell'assetto di fabbrica.

Uso:  .venv/bin/python tests/auto_nuove.py [auto,auto] [regole|misure]       (senza niente: tutto, circa 3 minuti)
Aiuti alla guida: quelli di serie, gli stessi per tutte (le auto non li toccano). Alla fine li stampa.
Le misure hanno un intervallo accettato largo: servono a scoprire un'auto snaturata da una modifica alla fisica, non a difendere il decimo.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, ROOT
import asyncio
from playwright.async_api import async_playwright
arg = sys.argv[1:]; COSA = [x for x in arg if x in ('regole', 'misure')] or ['regole', 'misure']
AUTO = next((x.split(',') for x in arg if x not in ('regole', 'misure')), ['cavilli', 'merenders', 'catorcham', 'porchetta', 'generale', 'dieta', 'orecchia'])
# [0-50 s, 0-100 s (None = non ci arriva), velocità massima km/h, frenata da 100 m, tenuta a 60 in g, testacoda accettati su 100 togliendo tutti gli aiuti]
ATTESI = {'cavilli': [(5.3, 7), (26, 34), (115, 127), (44, 51), (.82, 1.0), 5], 'merenders': [(2.6, 3.4), (9.2, 10.7), (181, 199), (43, 51), (.82, 1.0), 8], 'catorcham': [(1.2, 1.9), (2.7, 3.8), (242, 265), (25, 31), (1.38, 1.65), 12],
          'porchetta': [(1.7, 2.3), (4.5, 5.3), (257, 283), (30, 37), (1.25, 1.5), 12], 'generale': [(2.2, 3.2), (5.7, 7.2), (199, 221), (36, 43), (.95, 1.12), 25],
          'dieta': [(1.0, 1.5), (2.9, 3.7), (200, 216), (30, 36), (1.15, 1.35), 12], 'orecchia': [(1.2, 1.7), (2.6, 3.3), (298, 320), (21, 26), (1.55, 1.85), 12]}
MIS = """()=>{ const C=__c, o={}; o.a=C.accelera({},90); o.f=C.frena(100); o.t=C.tenuta(60); o.t1=C.tenuta(100); o.ril=C.rilascio(100,.2); o.r=C.riprendi([60,80,100]); o.n=C.riprendi([60,80,100],{tc:0,csAssist:0,spinGuard:0,frenoSb:0,sbVel:100,esc:0});
  o.s=C.passa('dossi',70,200,100); o.O=C.giro('originale',.85,120); o.D=C.giro('dossi',.9,150); o.P=C.giro('parabolica',.9,320); return o; }"""
# Orecchietta sulla Parabolica: a 300 all'ora il pilota simulato del collaudo muove il volante quattro volte troppo (la stessa correzione sposta l'auto molto di più) e comincia a serpeggiare da solo. Da sola l'auto si calma in 0,35 s (misura di Guido); la Lunga alla stessa velocità, meno pronta al volante, non serpeggia.
# Qui, solo per lei, sopra i 160 all'ora corregge in proporzione di meno, come fa una persona. Le altre auto restano misurate come sempre
MANO = """()=>{ const C=__c, S=__sim, an=a=>Math.atan2(Math.sin(a),Math.cos(a)); C.mira=(x,y,a=C.visto())=>{ const sp=Math.hypot(a.vx,a.vy), k=Math.min(1,45/Math.max(sp,1)), vh=sp>2?Math.atan2(a.vy,a.vx):a.h, w=(an(Math.atan2(y-a.y,x-a.x)-vh)*.5+an(vh-a.h)*(1-.8*S.P.csAssist))*k; return w/C.pieno(w,sp); }; }"""
LEGGI = "()=>({P:{...__sim.P},info:document.getElementById('carInfo').textContent,auto:[...document.querySelectorAll('#carS button.on')].map(b=>b.dataset.c),stile:[...document.querySelectorAll('#styleS button.on,[data-st].on')].map(b=>b.dataset.st)})"
CURS = "([k,v])=>{ const e=document.getElementById('s_'+k); e.value=v; e.dispatchEvent(new Event('input')); }"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []; ko = []
        def ok(n, v, d=''): print(('  ok  ' if v else '  NO  ')+n, d); ko.append(n) if not v else None
        async def apri():
            g = await (await b.new_context()).new_page(); g.on('pageerror', lambda e: errs.append(str(e))); await g.add_init_script('window.__freeze=true'); await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim')
            await g.evaluate("()=>__sim.setView('2d')"); return g
        async def scegli(g, a): await g.locator(f'#carS button[data-c="{a}"]').dispatch_event('click')
        if 'misure' in COSA:
            for a in AUTO:
                g = await apri(); await g.evaluate(open(os.path.join(ROOT, 'tests', 'collaudo.js')).read()); await scegli(g, a); await g.evaluate("()=>{ __c.par={...__sim.P}; }")
                if a == 'orecchia': await g.evaluate(MANO)
                m = await g.evaluate(MIS); A = ATTESI[a]; s = m['a']; dentro = lambda v, r: (v is None) if r is None else v is not None and r[0] <= v <= r[1]
                print(f"{a.upper()}: 0-50 {s['da_0_a_50']} s, 0-100 {s['da_0_a_100']} s, massima {s['vel_dopo_30s']} km/h, frenata 100-0 {m['f']['metri']} m, tenuta {m['t']['g_laterali']} g a 60 e {m['t1']['g_laterali']} g a 100, rollio {m['t']['rollio_max']}°")
                print(f"      via il gas a 100: muso dentro {m['ril']['chiude_la_curva']}%, +{m['ril']['traverso_in_piu']}°. Retro provocato: parte {m['r']['parte_su_100']}%, testacoda {m['r']['testacoda_su_100']}%; senza nessun aiuto {m['n']['parte_su_100']}% e {m['n']['testacoda_su_100']}%")
                print(f"      dosso a 100: {m['s']['altezza_volo']} m da terra, atterra a {m['s']['atterraggio']} m/s. Giri: "+', '.join(f"{n} {m[k]['miglior_giro']} s ({m[k]['giri_validi']}/{m[k]['giri_validi']+m[k]['giri_non_validi']})" for k, n in (('O', 'originale'), ('D', 'dossi'), ('P', 'parabolica'))))
                ok('prestazioni nel loro intervallo', all((dentro(s['da_0_a_50'], A[0]), dentro(s['da_0_a_100'], A[1]), dentro(s['vel_dopo_30s'], A[2]), dentro(m['f']['metri'], A[3]), dentro(m['t']['g_laterali'], A[4]))))
                ok('nessun testacoda con gli aiuti di serie', m['r']['testacoda_su_100'] == 0); ok('senza aiuti resta recuperabile', m['n']['testacoda_su_100'] <= A[5])
                ok('giri validi sulle tre piste', all(m[k]['giri_validi'] > 0 and m[k]['giri_non_validi'] == 0 for k in 'ODP')); await g.close()
        if 'regole' in COSA:
            print('REGOLE')
            g = await apri(); leggi = lambda: g.evaluate(LEGGI); serie = (await leggi())['P']; AK = await g.evaluate("async()=>(await import('/js/parametri.js')).CAR_KEYS")
            diff = lambda x, y, salta=(): sorted(k for k in x if x[k] != y[k] and k not in salta)
            await scegli(g, 'corta'); await g.evaluate(CURS, ['springF', 55000]); await g.evaluate(CURS, ['tGrip', 1.1]); mio = (await leggi())['P']
            await scegli(g, 'lunga'); r = await leggi(); ok('da vecchia a vecchia: cambia solo l\'auto, l\'assetto resta', not [k for k in diff(mio, r['P']) if k not in AK])
            aiuti = [k for k in ('tc', 'tcCurva', 'abs', 'esc', 'csAssist', 'spinGuard', 'spinAngle', 'steerFade', 'steerRate') if k in serie]
            for a in ATTESI:
                await scegli(g, a); r = await leggi(); ok(f'{a}: arriva col suo assetto di fabbrica, aiuti intatti', 'Assetto di fabbrica' in r['info'] and r['P']['springF'] != 55000 and not [k for k in aiuti if r['P'][k] != mio[k]] and r['auto'] == [a])
            await scegli(g, 'lunga'); r = await leggi(); ok('tornando a una vecchia ritrovo il mio assetto', not [k for k in diff(mio, r['P']) if k not in AK], [k for k in diff(mio, r['P']) if k not in AK])
            await scegli(g, 'porchetta'); await g.evaluate(CURS, ['springR', 60000]); r = await leggi(); ok('assetto toccato: il pannello lo dice', 'cambiato da te' in r['info'])
            await scegli(g, 'cavilli'); await scegli(g, 'porchetta'); r = await leggi(); ok('anche l\'assetto fatto su una speciale resta', r['P']['springR'] == 60000)
            await scegli(g, 'porchetta'); r = await leggi(); ok('ripremendo il modello torna di fabbrica', 'Assetto di fabbrica' in r['info'] and r['P']['springR'] == 54000)
            for st in await g.evaluate("()=>[...document.querySelectorAll('[data-st]')].map(b=>b.dataset.st)"):
                await g.locator(f'[data-st="{st}"]').dispatch_event('click'); r = await leggi(); ok(f'stile {st}: acceso, dietro {r["P"]["muR"]/r["P"]["muF"]:.2f} volte il grip davanti', r['stile'] == [st] and r['P']['muR'] > r['P']['muF']*1.1)
                await scegli(g, 'classica'); r = await leggi(); ok(f'   {st} resta anche sulla classica', r['stile'] == [st]); await scegli(g, 'porchetta')
            await scegli(g, 'merenders'); await g.evaluate(CURS, ['springF', 60000]); await g.wait_for_timeout(1000); prima = (await leggi())['P']; await g.reload(); await g.wait_for_function('()=>!!window.__sim'); dopo = await leggi()
            ok('ricaricando la pagina ritrovo tutto', not diff(prima, dopo['P']), diff(prima, dopo['P'])); await scegli(g, 'corta'); r = await leggi(); ok('   anche l\'assetto lasciato sulle vecchie', r['P']['springF'] == 55000)
            # auto salvate e assetti salvati
            await scegli(g, 'catorcham'); await g.evaluate("()=>{ document.querySelector('#carName').value='Catorcio mio'; document.querySelector('#carF button').click(); document.querySelector('#myName').value='Da siluro'; document.querySelector('#myF button').click(); }"); cat = (await leggi())['P']
            await scegli(g, 'classica'); await g.evaluate("()=>document.querySelector('#carList .ld').click()"); r = await leggi(); ok('auto salvata: torna con l\'assetto suo', not diff(cat, r['P']), diff(cat, r['P']))
            await scegli(g, 'generale'); await g.evaluate("()=>document.querySelector('#myList .ld').click()"); r = await leggi(); ok('assetto salvato su un\'altra auto: cambia l\'assetto, non l\'auto', r['P']['car'] == 'generale' and r['P']['springF'] == cat['springF'])
            TIENE = {'sterzoLim', 'frenoSb', 'sbVel', 'esc', 'tc', 'steerRate', 'abs', 'csAssist', 'steerFade', 'wtScale', 'spinGuard', 'spinAngle', 'loadSens', 'tGrip', 'tPeak', 'tSlide', 'tDrop', 'teMu', 'tePk', 'teSl', 'surface'}      # gomme e aiuti che i preset di assetto non toccano, da sempre
            await g.locator('[data-p="Di serie"]').dispatch_event('click'); r = await leggi(); d = diff(serie, r['P'], TIENE)
            ok('«Di serie» da una speciale: auto, molle e freni di serie, e le gomme che avevo sulle vecchie', not d and r['P']['tGrip'] == 1.1, d)
            # pulsanti leggibili anche sul telefono, cursori che contengono i valori delle auto, gare
            t = await (await b.new_context(viewport={'width': 667, 'height': 331}, has_touch=True, is_mobile=True)).new_page(); await t.goto(PAGE); await t.wait_for_function('()=>!!window.__sim'); await t.tap('#panX')
            largo = await t.evaluate("()=>[...document.querySelectorAll('#carS button')].filter(b=>b.scrollWidth>b.clientWidth+1||b.getBoundingClientRect().right>innerWidth).map(b=>b.textContent)"); ok('telefono: i nomi stanno nei pulsanti', not largo, largo)
            fuori = await g.evaluate("async()=>{ const m=await import('/js/parametri.js'), o=[]; for(const [k,C] of Object.entries(m.CARS)) for(const [q,v] of [...Object.entries({...C.set,...C.fabbrica}),['wb',C.L],['tr',C.T]]){ const e=document.getElementById('s_'+q); if(e&&(+e.value,v<+e.min||v>+e.max)) o.push(k+'.'+q+'='+v); } return o; }"); ok('ogni valore sta dentro il suo cursore', not fuori, fuori)
            GARA = """([car,auto])=>{ const S=__sim; document.querySelector(`#carS button[data-c="${car}"]`).click(); S.setMode('pista'); S.avviaGara({seme:1,giri:2,auto,anchIo:{...S.PILOTI[6],nome:'Vera'}}); const G=S.gara; let n=0,nan=false; while(n<240*400&&G.auto.some(A=>!A.fine)){ S.passoGara(1/240); n++; if(G.auto.some(A=>!isFinite(A.car.x+A.car.zb))){ nan=true; break; } }
              return {nan,arrivati:G.auto.filter(A=>A.fine).length,su:G.auto.length,secondi:Math.round(n/240),rimesse:G.auto.reduce((s,A)=>s+A.rimessa,0),modelli:[...new Set(G.auto.filter(A=>A.nome!=='Tu').map(A=>(A.P||S.P).car))].sort()}; }"""
            for car in ATTESI:
                x = await g.evaluate(GARA, [car, 'uguali']); ok(f'gara «uguali» con {car}: due giri, tutti al traguardo', not x['nan'] and x['arrivati'] == x['su'] and x['modelli'] == [car], x)
            x = await g.evaluate(GARA, ['generale', 'miste']); ok('gara «miste»: solo le tre auto di sempre', not x['nan'] and x['arrivati'] == x['su'] and set(x['modelli']) <= {'classica', 'corta', 'lunga'}, x)
            v = await g.evaluate("async()=>{ const m=await import('/js/salvataggi.js'); const r=m.pickP({mass:1000,wf:.5,cMax:200}), a=m.pickP({springF:30000}); return [r.aria,r.rotola,'aria' in a]; }"); ok('auto salvate prima di aria e rotolamento: valgono 0,42 e 14; gli assetti non li toccano', v == [.42, 14, False], v)
            print('aiuti di serie usati:', {k: serie[k] for k in aiuti})
        print('ERR', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA GUARDARE {ko}'); await b.close()
asyncio.run(main())
