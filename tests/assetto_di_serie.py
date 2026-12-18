import os, sys, json, urllib.request, urllib.error
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, ROOT_URL, GAME
"""Il pulsante «Salva come assetto di serie» (pannello, sezione Assetto di serie). Uso: .venv/bin/python tests/assetto_di_serie.py
Sulla Porchetta cambia barra dietro, camber davanti e frenata, salva, ricarica la pagina e controlla che il gioco usi il nuovo assetto di serie;
poi «Torna a quello originale». Controlla anche che il server rifiuti richieste sbagliate. Il file js/assetti_serie.js torna com'era in ogni caso."""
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
        stato = lambda: pg.evaluate("()=>({info:document.getElementById('serieInfo').textContent, salva:!document.getElementById('serieSalva').disabled, torna:!document.getElementById('serieTorna').disabled, msg:document.getElementById('serieMsg').textContent})")
        fab = lambda: pg.evaluate("async()=>{const m=await import('/js/parametri.js'); const f=m.fabbrica('porchetta'); return [f.arbR,f.camF,f.bias]}")
        await pg.goto(PAGE); await pg.wait_for_function('()=>!!window.__sim'); await pg.wait_for_timeout(600)
        await clic('#carS button[data-c="lunga"]'); s = await stato(); ok('Lunga: pulsanti spenti, spiega perché', not s['salva'] and not s['torna'] and 'non ha un assetto di serie' in s['info'])
        await clic('#carS button[data-c="porchetta"]'); s = await stato(); ok('Porchetta di serie: niente da salvare', not s['salva'] and 'originale' in s['info'])
        originale = await fab()
        await pg.evaluate("()=>{ for(const [k,v] of [['arbR',40000],['camF',-2.5],['bias',0.58]]){ const e=document.getElementById('s_'+k); e.value=v; e.dispatchEvent(new Event('input',{bubbles:true})); } }")
        s = await stato(); ok('dopo 3 modifiche il pannello le elenca', s['salva'] and 'cambiato 3 valori' in s['info'], s['info'][:120])
        await clic('#serieSalva'); await pg.wait_for_timeout(600); s = await stato(); ok('salvato', 'Salvato' in s['msg'] and s['torna'], s['msg'])
        ok('il file contiene la Porchetta', '"arbR": 40000' in open(FILE, encoding='utf-8').read())
        await pg.reload(); await pg.wait_for_function('()=>!!window.__sim'); await pg.wait_for_timeout(600)
        ok('dopo la ricarica è quello di serie', await fab() == [40000, -2.5, 0.58], await fab())
        await clic('#carS button[data-c="porchetta"]'); await clic('#serieTorna'); await pg.wait_for_timeout(600); s = await stato()
        ok('torna a quello originale', 'Rimesso' in s['msg'] and await fab() == originale and 'ASSETTI_SERIE = {};' in open(FILE, encoding='utf-8').read(), [s['msg'], await fab()])
        ok('nessun errore nella pagina', not err, err); await b.close()
    ok('server: senza intestazione del gioco → rifiutato', manda('{}', {}) == 403)
    ok('server: nome con codice → rifiutato', manda('{"a;x":{"quando":"x","valori":{}}}', {'X-Banco-Prova': '1'}) == 400)
    ok('server: testo al posto di un numero → rifiutato', manda('{"porchetta":{"quando":"2026","valori":{"arbR":"1};x"}}}', {'X-Banco-Prova': '1'}) == 400)
try: asyncio.run(main())
finally:
    open(FILE, 'w', encoding='utf-8').write(PRIMA)                       # il file torna com'era, anche se il test si rompe a metà
no = [n for n, c in esiti if not c]; print('RISULTATO:', 'A POSTO' if not no else f'DA GUARDARE {no}'); sys.exit(bool(no))
