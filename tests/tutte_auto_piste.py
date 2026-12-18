"""TUTTE LE AUTO SU TUTTE LE PISTE: tempi e reazioni, con il pilota simulato del collaudo (tests/collaudo.js, 0,15 s di ritardo, mani graduali).

Uso:  .venv/bin/python tests/tutte_auto_piste.py [modello="Versione 3"] [ritmo=0.9] [auto=a,b,...] [piste=x,y,...] [uscita=collaudi/nome]
      senza niente: le 10 auto sulle 14 piste, modello «Versione 3», 90% della velocità consigliata. Bastano pochi minuti.

Per ogni auto, una volta, sul piazzale: 0-100, velocità massima, frenata da 100, tenuta a 60 e 100 km/h, e «riprenderla» (via il gas in curva
tra 60 e 100 km/h: in quante prove su 100 parte il retro e in quante si gira), con gli aiuti di serie e senza nessun aiuto.
Per ogni auto e pista: il giro pulito di Guido (C.giro) per circa tre giri: giro migliore, giri validi, secondi fuori pista, colpi al muro,
traverso massimo, correzioni di volante al minuto, quota di tempo col controllo trazione, secondi in volo.

Le auto partono come le sceglie il giocatore (pulsante dell'auto, assetto di fabbrica), poi si sceglie il modello di guida dal suo menu:
quindi gli aiuti sono quelli che il modello lascia, uguali per tutte. Il fondo è asciutto. Niente casualità: stessa versione, stessi numeri.
"""
import os, sys, json, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, ROOT
import asyncio
from playwright.async_api import async_playwright

opz = dict(a.split('=', 1) for a in sys.argv[1:] if '=' in a)
MODELLO = opz.get('modello', 'Versione 3')
RITMO = float(opz.get('ritmo', 0.9))
AUTO = opz.get('auto', 'classica,corta,lunga,cavilli,merenders,catorcham,porchetta,generale,dieta,orecchia').split(',')
PISTE = opz.get('piste', 'originale,dossi,parabolica,bacino,onda,toscana,alzate,torture,scala,vetro,guadi,serpente,dune,acquarossa').split(',')
USCITA = opz.get('uscita', os.path.join('collaudi', time.strftime('%Y-%m-%d_%H%M') + '_tutte-auto-piste'))

# l'Orecchietta oltre i 160 km/h: lo stesso aggiustamento del pilota usato in tests/auto_nuove.py, altrimenti serpeggia per colpa del pilota e non dell'auto
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'auto_nuove.py')).read()
MANO = _src.split('MANO = """', 1)[1].split('"""', 1)[0]

PER_AUTO = """()=>{ const C=__c, senza={tc:0,csAssist:0,spinGuard:0,frenoSb:0,sbVel:100,esc:0}, a=C.accelera({},60), f=C.frena(100), t=C.tenuta(60), t1=C.tenuta(100);
  return {zero_cento:a.da_0_a_100, vmax_60s:a.vel_dopo_30s, frenata_100:f.metri, tenuta_60:t.g_laterali, tenuta_100:t1.g_laterali,
          riprendi_serie:C.riprendi([60,80,100]), riprendi_senza_aiuti:C.riprendi([60,80,100],senza)}; }"""

# secondi di guida per ogni pista: circa tre giri a 28 m/s di media, mai meno di 90 s né più di 420
# Spia sul giro: quando il gioco annulla un giro (quattro ruote fuori da asfalto e cordoli) annota dove, a che velocità, di quanto e da che parte della curva.
# Serve a distinguere un'auto che esce sbandando da un pilota simulato che taglia la curva all'interno.
SPIA = """()=>{ const C=__c,S=__sim, p0=C._passo0||C.passo; C._passo0=p0; let v=true; C._ev=[];
  C.passo=(...a)=>{ const r=p0(...a), ok=S.lap.valid; if(v&&!ok&&C._ev.length<20){ const i=S.trackIdx,c=S.CL[i],t=S.TAN[i],lat=-(S.car.x-c[0])*t[1]+(S.car.y-c[1])*t[0],
      rl=-(S.RL[i][0]-c[0])*t[1]+(S.RL[i][1]-c[1])*t[0], t2=S.TAN[(i+15)%S.N], cur=Math.sign(t[0]*t2[1]-t[1]*t2[0]);
      C._ev.push({metro:i,kmh:Math.round(C.kmh()),traverso:Math.round(Math.abs(C.beta())),oltre_bordo:+(Math.abs(lat)-S.HALF).toFixed(2),oltre_traiettoria:+(Math.abs(lat)-Math.abs(rl)).toFixed(2),lato:Math.sign(lat)===cur?'interno':'esterno'}); }
    v=ok; return r; }; }"""

DURATA = """(pista)=>{ const S=__sim; if(S.pista!==pista) S.cambiaPista(pista); const CL=S.CL; let L=0; for(let i=0;i<CL.length;i++){ const a=CL[i], b=CL[(i+1)%CL.length]; L+=Math.hypot(b[0]-a[0],b[1]-a[1]); }
  return {metri:Math.round(L), sec:Math.max(90,Math.min(420,Math.round(3*L/28)))}; }"""


async def main():
    tutto = {'modello': MODELLO, 'ritmo': RITMO, 'quando': time.strftime('%Y-%m-%d %H:%M'), 'auto': {}, 'impostazioni': None}
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        for a in AUTO:
            g = await (await b.new_context()).new_page(); g.on('pageerror', lambda e: errs.append(str(e)))
            await g.add_init_script('window.__freeze=true'); await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim')
            await g.evaluate("()=>__sim.setView('2d')")
            await g.evaluate(open(os.path.join(ROOT, 'tests', 'collaudo.js')).read())
            await g.locator(f'#carS button[data-c="{a}"]').dispatch_event('click')
            await g.locator(f'#guidaM [data-g="{MODELLO}"]').dispatch_event('click')
            await g.evaluate("()=>{ __c.par={...__sim.P, surface:1}; }")
            if a == 'orecchia': await g.evaluate(MANO)
            if tutto['impostazioni'] is None:
                tutto['impostazioni'] = await g.evaluate("()=>{ const P=__sim.P; return {tc:P.tc,tcCurva:P.tcCurva,esc:P.esc,abs:P.abs,csAssist:P.csAssist,spinGuard:P.spinGuard,spinAngle:P.spinAngle,frenoSb:P.frenoSb,sbVel:P.sbVel,sterzoLim:P.sterzoLim,steerRate:P.steerRate,steerFade:P.steerFade,ruoteV:P.ruoteV,ammEst:P.ammEst,surface:P.surface}; }")
            t0 = time.time(); r = {'nome': await g.evaluate(f"()=>__sim.P.car"), 'piazzale': await g.evaluate(PER_AUTO), 'piste': {}}
            print(f'{a}: piazzale {time.time()-t0:.0f} s', flush=True)
            for pi in PISTE:
                t0 = time.time(); d = await g.evaluate(DURATA, pi)
                try:
                    await g.evaluate(SPIA)
                    x = await g.evaluate(f"()=>{{ const x=__c.giro('{pi}',{RITMO},{d['sec']}); x.tutti_i_giri=__sim.laps.map(l=>[+l.time.toFixed(2),l.valid]); x.annullati=__c._ev; return x; }}")
                except Exception as e:
                    x = {'errore': str(e)[:200]}
                x['metri_pista'] = d['metri']; x['secondi_guidati'] = d['sec']; r['piste'][pi] = x
                nv = [t for t, ok in x.get('tutti_i_giri', []) if not ok]; an = x.get('annullati') or [{}]
                print(f'  {a:10s} {pi:11s} {x.get("miglior_giro")} s  non validi {len(nv)} (migliore {min(nv) if nv else "-"} s, metro {an[0].get("metro","-")} {an[0].get("lato","")})  validi {x.get("giri_validi")}  fuori {x.get("secondi_fuori")} s  muro {x.get("colpi_muro")}  traverso {x.get("traverso_max")}°  ({time.time()-t0:.0f} s)', flush=True)
            tutto['auto'][a] = r
            await g.context.close()
            json.dump(tutto, open(USCITA + '.json', 'w'), ensure_ascii=False, indent=1)   # salva dopo ogni auto: se si ferma, il lavoro fatto resta
        tutto['errori'] = errs; await b.close()
    json.dump(tutto, open(USCITA + '.json', 'w'), ensure_ascii=False, indent=1)
    print('ERRORI', errs); print('scritto', USCITA + '.json')

asyncio.run(main())
