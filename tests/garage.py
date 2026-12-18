"""Il garage (menuauto.js): apertura, auto di anteprima uguale al pannello, bilance, sacchi, alza e lascia, ruota sul rialzo, banco intatto.

Uso:  .venv/bin/python tests/garage.py

Cosa controlla, coi numeri della fisica:
- aperto il garage, il banco si ferma (il tempo della simulazione non avanza) e alla chiusura il tuo assetto è identico al bit;
- l'auto del garage ha gli stessi parametri che avresti scegliendola dal pannello;
- a riposo le bilance sommano la massa dell'auto e la quota davanti è il «peso davanti»; un sacco aggiunge 100 kg e sposta la quota dalla parte giusta;
- lasciata cadere da 40 cm atterra a circa 2,8 m/s (radice di 2·g·h) e si ferma;
- una ruota sul rialzo carica la diagonale sua e scarica l'altra.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE
import asyncio, json
from playwright.async_api import async_playwright

ATTESA = "ms=>new Promise(r=>setTimeout(r,ms))"

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs, ko = [], []
        def ok(n, v, d=''): print(('  ok  ' if v else '  NO  ')+n, '' if v else d); ko.append(n) if not v else None
        g = await (await b.new_context(viewport={'width': 1440, 'height': 900})).new_page(); g.on('pageerror', lambda e: errs.append(str(e)))
        await g.goto(PAGE); await g.wait_for_timeout(1500)
        aspetta = lambda ms: g.evaluate(f"({ATTESA})({ms})")
        stato = "()=>JSON.stringify({P:__sim.P,assetti:__sim.stato.assetti,cerchio:__sim.stato.cerchio})"
        prima = await g.evaluate(stato); t0 = await g.evaluate("__sim.simT")

        print('APERTURA')
        await g.locator('#garageB').click(); await aspetta(600)
        ok('si apre dal pulsante Garage', await g.evaluate("__sim.garage.aperto && !document.getElementById('garage').hidden"))
        ok('parte sull\'auto che guidi', await g.evaluate("__sim.garage.auto===__sim.P.car"))
        t1 = await g.evaluate("__sim.simT"); await aspetta(500); t2 = await g.evaluate("__sim.simT")
        ok('il banco è fermo mentre il garage è aperto', t2 == t1, f'{t1} → {t2}')

        print('AUTO PER AUTO: bilance a riposo')
        auto = await g.evaluate("async()=>Object.keys((await import('/js/parametri.js')).CARS)")
        for k in auto:
            await g.evaluate(f"__sim.garage.mostra('{k}')"); await aspetta(700)
            P, kg = await g.evaluate("[__sim.garage.P,__sim.garage.kg()]")
            tot, dav = sum(kg), kg[0]+kg[1]
            ok(f'{k}: bilance {tot:.0f} kg su {P["mass"]:.0f}, davanti {dav/tot*100:.1f}% su {P["wf"]*100:.1f}%', abs(tot-P['mass']) < 0.005*P['mass'] and abs(dav/tot-P['wf']) < 0.005)
        await g.keyboard.press('ArrowRight'); await aspetta(300)
        ok('freccia a destra: auto successiva', await g.evaluate(f"__sim.garage.auto==='{auto[0]}'"))
        await g.keyboard.press('Escape'); await aspetta(200)
        ok('Esc chiude il garage', not await g.evaluate("__sim.garage.aperto"))
        ok('chiuso senza scegliere: assetto, cassetti e cerchio identici', await g.evaluate(stato) == prima)
        await aspetta(400); ok('chiuso: il banco riparte', await g.evaluate("__sim.simT") > t2)

        print('ANTEPRIMA = PANNELLO')
        for k in [a for a in auto if a != json.loads(prima)['P']['car']][:3]:
            await g.locator('#garageB').click(); await g.evaluate(f"__sim.garage.mostra('{k}')"); vista = await g.evaluate("__sim.garage.P")
            await g.locator('#gGuida').click(); await aspetta(200); dopo = await g.evaluate("__sim.P")
            diff = [q for q in vista if q in dopo and vista[q] != dopo[q]]
            ok(f'{k}: «Guida questa» dà i parametri mostrati nel garage', not diff and dopo['car'] == k, diff[:6])
        await g.locator('#garageB').click(); prima2 = await g.evaluate(stato); await g.locator('#gGuida').click(); await aspetta(200)
        ok('«Torna a guidarla» sulla tua auto non tocca l\'assetto', await g.evaluate(stato) == prima2)

        print('SACCHI')
        await g.locator('#garageB').click(); await g.evaluate("__sim.garage.mostra('classica')"); await aspetta(600)
        P0, kg0 = await g.evaluate("[__sim.garage.P,__sim.garage.kg()]")
        await g.evaluate("__sim.garage.sacco(0)"); await aspetta(1500)
        P1, kg1 = await g.evaluate("[__sim.garage.P,__sim.garage.kg()]")
        ok(f'un sacco in mezzo: {sum(kg1):.0f} kg sulle bilance, massa {P1["mass"]:.0f}', abs(P1['mass']-P0['mass']-100) < 1e-9 and abs(sum(kg1)-P1['mass']) < 0.005*P1['mass'])
        ok(f'il baricentro sale: {P0["cgH"]*100:.1f} → {P1["cgH"]*100:.1f} cm', P1['cgH'] > P0['cgH'])
        await g.evaluate("__sim.garage.vuota(); __sim.garage.sacco(-2.0)"); await aspetta(1500)
        P2, kg2 = await g.evaluate("[__sim.garage.P,__sim.garage.kg()]")
        ok(f'un sacco nel bagagliaio, oltre l\'asse dietro: davanti {P0["wf"]*100:.1f} → {P2["wf"]*100:.1f}% e {kg0[0]+kg0[1]:.0f} → {kg2[0]+kg2[1]:.0f} kg', P2['wf'] < P0['wf'] and kg2[0]+kg2[1] < kg0[0]+kg0[1])
        await g.evaluate("__sim.garage.vuota()"); await aspetta(300)
        ok('tolti i sacchi: parametri di prima', await g.evaluate("__sim.garage.P") == P0)
        # l'auto cede sotto il carico: 4 sacchi in mezzo, le molle si schiacciano di peso in più / (2 × rigidezza) per assale
        await g.evaluate("__sim.garage.sacco(-0.3); __sim.garage.sacco(-0.3); __sim.garage.sacco(-0.3); __sim.garage.sacco(-0.3)")
        z0 = await g.evaluate("__sim.garage.car.zb"); await aspetta(2500)
        P4, z1 = await g.evaluate("[__sim.garage.P, __sim.garage.car.zb]")
        cF = (P4['mass']*P4['wf']-P0['mass']*P0['wf'])*9.81/(2*P4['springF']); cR = (P4['mass']*(1-P4['wf'])-P0['mass']*(1-P0['wf']))*9.81/(2*P4['springR'])
        testo = await g.inner_text('#gDati')
        ok(f'con 4 sacchi cede {cF*100:.1f} cm davanti e {cR*100:.1f} dietro, e la scheda lo dice', 0.01 < cF < 0.06 and 0.01 < cR < 0.06 and f"davanti {round((P4['clr']-cF)*100)}" in testo, testo[-80:])
        ok(f'la scocca parte da dov\'era e scende piano: {z0*1000:.0f} mm sopra il nuovo riposo, poi {z1*1000:.1f}', z0 > 0.01 and abs(z1) < 0.003)
        await g.evaluate("__sim.garage.vuota()"); await aspetta(300)

        print('ALZA E LASCIA')
        await g.evaluate("__sim.garage.alza(0.4)"); await aspetta(400)
        c = await g.evaluate("__sim.garage.car"); ok(f'sale con le ruote libere (a {c["z"]*100:.0f} cm)', c['air'] and c['z'] > 0.2)
        for _ in range(40):
            await aspetta(250); testo = await g.evaluate("__sim.garage.caduta")
            if testo.startswith('Atterra'): break
        print('    ', testo)
        import re; m = re.search(r'a ([0-9,]+) m/s', testo); v = float(m.group(1).replace(',', '.')) if m else 0
        ok(f'atterra a {v} m/s, atteso {math.sqrt(2*9.81*0.4):.2f}', abs(v-math.sqrt(2*9.81*0.4)) < 0.15)
        ok('e si ferma', testo.startswith('Atterra') and 'si ferma in' in testo)

        print('RUOTA SUL RIALZO')
        await g.evaluate("__sim.garage.rialzo(0)"); await aspetta(2500)
        kg3 = await g.evaluate("__sim.garage.kg()")
        ok(f'ant. sx sul blocco: diagonale sua {kg3[0]+kg3[3]:.0f} kg, l\'altra {kg3[1]+kg3[2]:.0f}', kg3[0]+kg3[3] > kg3[1]+kg3[2]+20 and abs(sum(kg3)-P0['mass']) < 0.005*P0['mass'])
        await g.evaluate("__sim.garage.rialzo(0,0)"); await aspetta(2500)
        kg4 = await g.evaluate("__sim.garage.kg()"); ok('tolto il blocco: torna come prima', all(abs(a-b) < 1 for a, b in zip(kg4, kg0)), (kg4, kg0))
        await g.keyboard.press('Escape')

        print('ERRORI', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA GUARDARE: {ko}')
        await b.close(); sys.exit(bool(ko or errs))

asyncio.run(main())
