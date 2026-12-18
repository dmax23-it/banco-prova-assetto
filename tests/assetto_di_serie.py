import os, sys, json, urllib.request, urllib.error
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, ROOT_URL, GAME, OUT
"""La sezione «Di serie» del pannello: assetto di serie di un'auto speciale, stile di guida di serie e cronologia. Uso: .venv/bin/python tests/assetto_di_serie.py
Porchetta: cambia tre valori, salva (versione 1), cambia ancora, salva (2), ricarica la pagina, controlla, rimette di serie la 1 (3), torna all'originale (4).
Stile: sceglie «Retro progressivo», salva, controlla che valga per tutte le auto (grip dietro con le gomme di ognuna), torna all'originale.
Controlla anche che il server rifiuti richieste sbagliate. Il file js/assetti_serie.js torna com'era in ogni caso."""
import asyncio
from playwright.async_api import async_playwright
FILE = os.path.join(GAME, 'js', 'assetti_serie.js'); PRIMA = open(FILE, encoding='utf-8').read(); esiti = []
def ok(nome, cond, extra=''): esiti.append((nome, bool(cond))); print(('  ok  ' if cond else '  NO  ') + nome, extra)
def manda(corpo, intest):
    try: return urllib.request.urlopen(urllib.request.Request(ROOT_URL + 'serie', data=corpo.encode(), headers=intest, method='POST')).status
    except urllib.error.HTTPError as e: return e.code
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium'); pg = await b.new_page(viewport={'width': 1440, 'height': 900}); err = []
        pg.on('pageerror', lambda e: err.append(str(e))); pg.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
        clic = lambda s: pg.evaluate("s=>document.querySelector(s).click()", s)
        invia = lambda t: pg.evaluate("t=>document.getElementById(t+'F').requestSubmit()", t)
        metti = lambda kv: pg.evaluate("kv=>{ for(const [k,v] of kv){ const e=document.getElementById('s_'+k); e.value=v; e.dispatchEvent(new Event('input',{bubbles:true})); } }", kv)
        st = lambda t: pg.evaluate("t=>({info:document.getElementById(t+'Info').textContent, salva:!document.getElementById(t+'Salva').disabled, torna:!document.getElementById(t+'Torna').disabled, msg:document.getElementById(t+'Msg').textContent, storia:[...document.querySelectorAll('#'+t+'Storia li')].map(l=>l.textContent)})", t)
        fab = lambda: pg.evaluate("async()=>{const m=await import('/js/parametri.js'); const f=m.fabbrica('porchetta'); return [f.arbR,f.camF,f.bias]}")
        apri = lambda: pg.wait_for_function('()=>!!window.__sim')
        await pg.goto(PAGE); await apri(); await pg.wait_for_timeout(600)
        # ---- assetto di serie della Porchetta
        await clic('#carS button[data-c="lunga"]'); s = await st('asset'); ok('Lunga: pulsanti spenti, spiega perché', not s['salva'] and not s['torna'] and 'non ha un assetto di serie' in s['info'])
        await clic('#carS button[data-c="porchetta"]'); s = await st('asset'); ok('Porchetta: niente da salvare, cronologia vuota', not s['salva'] and 'Nessun salvataggio' in s['storia'][0])
        originale = await fab()
        await metti([['arbR', 40000], ['camF', -2.5], ['bias', 0.58]]); s = await st('asset'); ok('3 modifiche elencate', s['salva'] and '3 valori' in s['info'], s['info'][:110])
        await pg.evaluate("()=>{document.getElementById('assetNota').value='prima prova'}"); await invia('asset'); await pg.wait_for_timeout(600); s = await st('asset'); ok('versione 1 salvata con la nota', 'versione 1' in s['msg'] and '«prima prova»' in s['storia'][0], s['msg'])
        await metti([['arbF', 30000]]); await invia('asset'); await pg.wait_for_timeout(600); s = await st('asset')
        ok('versione 2: la cronologia dice cosa è cambiato', len(s['storia']) == 2 and 'Barra antirollio ant' in s['storia'][0] and '→' in s['storia'][0], s['storia'][0][:160])
        await pg.reload(); await apri(); await pg.wait_for_timeout(600)
        ok('dopo la ricarica vale la versione 2', await fab() == [40000, -2.5, 0.58] and await pg.evaluate("async()=>(await import('/js/parametri.js')).fabbrica('porchetta').arbF") == 30000)
        await clic('#carS button[data-c="porchetta"]'); await clic('#assetStoria button[data-riprendi="1"]'); await pg.wait_for_timeout(600); s = await st('asset')
        ok('rimessa di serie la versione 1 (diventa la 3)', 'ripresa la versione 1' in s['storia'][0] and await pg.evaluate("async()=>(await import('/js/parametri.js')).fabbrica('porchetta').arbF") == 40000, s['msg'])
        await clic('#assetStoria button[data-carica="2"]'); await pg.wait_for_timeout(300)
        ok('«Carica sull\'auto» mette la 2 sui cursori senza cambiare quella di serie', await pg.evaluate("()=>[__sim.P.arbF, document.getElementById('s_arbF').value]") == [30000, '30000'] and await pg.evaluate("async()=>(await import('/js/parametri.js')).fabbrica('porchetta').arbF") == 40000)
        await clic('#assetTorna'); await pg.wait_for_timeout(600); s = await st('asset'); ok('torna all\'originale (versione 4)', await fab() == originale and 'tornato all\'originale' in s['storia'][0] and len(s['storia']) == 4, s['msg'])
        # ---- stile di guida di serie
        s = await st('stile'); ok('stile: originale = Versione 3', 'Versione 3' in s['info'] and not s['salva'], s['info'][:90])
        await pg.evaluate("()=>document.querySelector('#guidaM button[data-g=\"Retro progressivo\"]').click()"); await pg.wait_for_timeout(300)
        s = await st('stile'); ok('dopo «Retro progressivo» un valore cambiato', s['salva'] and '1 valore' in s['info'], s['info'][:120])
        await invia('stile'); await pg.wait_for_timeout(600); s = await st('stile'); ok('stile salvato, versione 1', 'versione 1' in s['msg'], s['msg'])
        await pg.reload(); await apri(); await pg.wait_for_timeout(600)
        r = await pg.evaluate("async()=>{const m=await import('/js/parametri.js'); return [m.DEF.sbVel, Object.keys(m.GUIDE)[0], m.GUIDE['Versione 3'].sbVel, m.CARS.porchetta.larghe]}")
        ok('di serie: sbVel 15, «Stile di serie» in cima, «Versione 3» non toccata', r[:3] == [15, 'Stile di serie', 100], r)
        await pg.evaluate("()=>localStorage.clear()"); await pg.reload(); await apri(); await pg.wait_for_timeout(600)
        ok('gioco nuovo (browser pulito): parte dallo stile di serie', await pg.evaluate("()=>[__sim.P.sbVel, document.getElementById('guidaN').textContent]") == [15, 'Stile di serie'])
        await clic('#carS button[data-c="porchetta"]'); await pg.wait_for_timeout(300); await pg.evaluate("()=>document.querySelector('#guidaM button[data-g=\"Stile di serie\"]').click()")
        mu = await pg.evaluate("()=>[__sim.P.muR, __sim.P.muF]"); ok('Porchetta con lo stile di serie: grip dietro con le sue gomme larghe', abs(mu[0] - round(1.21 * r[3], 4)) < 1e-6, mu)
        s = await st('stile'); ok('per la Porchetta lo stile risulta uguale a quello di serie', not s['salva'], s['info'][:120])
        await pg.screenshot(path=os.path.join(OUT, 'di_serie_pannello.png'))
        await clic('#stileTorna'); await pg.wait_for_timeout(600)
        ok('stile: torna all\'originale', await pg.evaluate("async()=>{const m=await import('/js/parametri.js'); return [m.DEF.sbVel, 'Stile di serie' in m.GUIDE]}") == [100, False])
        testo = open(FILE, encoding='utf-8').read(); ok('nel file: 6 voci di cronologia, nessuno di serie', testo.count('"chi"') == 6 and 'ASSETTI_SERIE = {};' in testo and 'STILE_SERIE = null;' in testo)
        ok('nessun errore nella pagina', not err, err); await b.close()
    ok('server: senza intestazione del gioco → rifiutato', manda('{}', {}) == 403)
    vuoto = {'assetti': {}, 'stile': None, 'cronologia': []}
    ok('server: nome con codice → rifiutato', manda(json.dumps({**vuoto, 'assetti': {'a;x': {'quando': 'x', 'valori': {}}}}), {'X-Banco-Prova': '1'}) == 400)
    ok('server: testo al posto di un numero → rifiutato', manda(json.dumps({**vuoto, 'stile': {'quando': '2026', 'valori': {'muF': '1};x'}}}), {'X-Banco-Prova': '1'}) == 400)
    ok('server: nota con a capo → rifiutata', manda(json.dumps({**vuoto, 'cronologia': [{'chi': 'stile', 'versione': 1, 'quando': '2026', 'cosa': 'salvato', 'nota': 'a\n*/x'}]}), {'X-Banco-Prova': '1'}) == 400)
try: asyncio.run(main())
finally:
    open(FILE, 'w', encoding='utf-8').write(PRIMA)                       # il file torna com'era, anche se il test si rompe a metà
no = [n for n, c in esiti if not c]; print('RISULTATO:', 'A POSTO' if not no else f'DA GUARDARE {no}'); sys.exit(bool(no))
