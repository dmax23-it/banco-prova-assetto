"""REGISTRATORE e SELETTORE: un controller finto guida dal vivo, registra, cambia modello, segna; poi si controlla ciò che è finito su disco.
Uso: .venv/bin/python tests/registratore.py        Lascia la registrazione di prova in registrazioni/ solo con --tieni"""
import asyncio, csv, json, os, shutil, subprocess, sys, urllib.request, urllib.error
from _comune import PAGE, ROOT_URL, GAME, OUT
from playwright.async_api import async_playwright
bene = True
def ok(n, v, x=''):
    global bene; bene &= bool(v); print(('ok    ' if v else 'MALE  ')+n, x)
PILOTA = """()=>{ const b=Array.from({length:17},()=>({pressed:false,value:0})); window.__b=b; window.__ax=[0,0]; window.__gp=[{id:'finto',connected:true,axes:window.__ax,buttons:b}];
 window.__iv=setInterval(()=>{ const S=__sim,RL=S.RL,N=S.N,c=S.car,sp=Math.hypot(c.vx,c.vy); let i=0,bd=1e18; for(let k=0;k<N;k++){const d=(RL[k][0]-c.x)**2+(RL[k][1]-c.y)**2;if(d<bd){bd=d;i=k;}}
  const la=(i+Math.round(6+sp*.6))%N,W=a=>Math.atan2(Math.sin(a),Math.cos(a)),vh=sp>2?Math.atan2(c.vy,c.vx):c.h,e=W(Math.atan2(RL[la][1]-c.y,RL[la][0]-c.x)-vh)+W(vh-c.h),u=Math.max(-1,Math.min(1,e/Math.max(.03,S.sterzoPieno(e)))),dv=S.VPROF[(i+3)%N]*.9-sp;
  __ax[0]=-Math.sign(u)*(Math.abs(u)**(1/1.6)*.9+.1); b[7].value=dv>0?Math.min(1,dv*.5):0; b[6].value=dv<-.5?Math.min(1,-dv*.4):0; },16); }"""
async def premi(g, n): await g.evaluate('n=>{__b[n].pressed=true}', n); await g.wait_for_timeout(120); await g.evaluate('n=>{__b[n].pressed=false}', n); await g.wait_for_timeout(120)
FPS = "s=>new Promise(f=>{ const v=[]; let p=performance.now(); const z=n=>{ v.push(n-p); p=n; n<t+s*1000?requestAnimationFrame(z):f({fps:v.length/s,lenti:v.filter(x=>x>34).length}); }, t=p; requestAnimationFrame(z); })"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist']); g = await b.new_page(viewport={'width': 1440, 'height': 900}); errs = []; g.on('pageerror', lambda e: errs.append(str(e)))
        await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); await g.wait_for_timeout(1500)
        nomi = await g.evaluate("()=>[...document.querySelectorAll('#guidaM button')].map(b=>b.dataset.g)"); att = "()=>document.getElementById('guidaN').textContent"
        ok('si parte dalla Versione 3', await g.evaluate(att) == 'Versione 3')
        await g.click('#guidaB'); await g.wait_for_timeout(200); await g.screenshot(path=os.path.join(OUT, 'selettore.png')); visti = []
        for n in nomi:
            if await g.locator('#guidaM').is_hidden(): await g.click('#guidaB')
            await g.click(f'#guidaM [data-g="{n}"]'); visti.append(await g.evaluate(att))
        ok('ogni modello si accende', visti == nomi, nomi)
        for c in ('catorcham', 'lunga', 'porchetta', 'classica'): 
            await g.locator(f'#carS button[data-c="{c}"]').dispatch_event('click'); ok(f'cambio auto ({c}): il modello resta', await g.evaluate(att) == nomi[-1], await g.evaluate('()=>[__sim.P.muR,__sim.P.esc]'))
        await g.evaluate("()=>{const e=document.getElementById('s_frenoSb'); e.value=.3; e.dispatchEvent(new Event('input'));}"); ok('cursore toccato: «a mano»', await g.evaluate(att) == 'a mano')
        await g.keyboard.press('c'); ok('tasto C dal «a mano»: il primo', await g.evaluate(att) == nomi[0])
        await g.click('#guidaB'); await g.click('#guidaM [data-g="Pulita"]')
        await g.evaluate(PILOTA); await g.wait_for_timeout(3000); f0 = await g.evaluate(FPS, 6)
        await premi(g, 8); f1 = await g.evaluate(FPS, 6); await g.screenshot(path=os.path.join(OUT, 'registra.png'))
        await premi(g, 2); await premi(g, 15); ok('nessuna gara partita per sbaglio', not await g.evaluate('()=>__sim.inGara()')); ok('croce destra: modello dopo', await g.evaluate(att) == 'Pulita e aiuti'); f2 = await g.evaluate(FPS, 6); await g.keyboard.press('n'); await g.wait_for_timeout(2500)
        nome = await g.evaluate('()=>__sim.registra().nome'); await premi(g, 8); await g.wait_for_function("()=>document.getElementById('recT').textContent==='Registra'", timeout=15000)
        print('   fluidità (immagini/s, fotogrammi oltre 34 ms in 6 s): senza', f0, ' registrando', f1, f2); ok('registrare non rallenta (entro il 5%)', f1['fps'] > .95*f0['fps'] and f2['fps'] > .95*f0['fps'])
        D = os.path.join(GAME, 'registrazioni', nome); F = os.listdir(D); ok('i quattro file ci sono', {'guida.csv', 'eventi.jsonl', 'scheda.json'} <= set(F) and any(x.startswith('video') for x in F), [(x, os.path.getsize(os.path.join(D, x))//1024) for x in F])
        R = list(csv.reader(open(os.path.join(D, 'guida.csv')))); H = R[0]; ok('righe tutte intere e senza valori rotti', all(len(r) == len(H) for r in R) and not any(x in ('NaN', 'undefined', 'Infinity', '') for r in R for x in r), (len(R), len(H)))
        ts = [float(r[0]) for r in R[1:]]; ok('una riga ogni 1/60 s, nessun buco', max(abs(y-x-1/60) for x, y in zip(ts, ts[1:])) < .002)
        lev = H.index('levetta'); ok('levetta e gas registrati', len({r[lev] for r in R[1:]}) > 30 and any(float(r[H.index('grilletto_gas')]) > .5 for r in R[1:]))
        E = [json.loads(x) for x in open(os.path.join(D, 'eventi.jsonl'))]; ok('eventi: 2 segni, modello cambiato, fine', sum(e['tipo'] == 'segno' for e in E) == 2 and any('guida' in e.get('cambiate', {}) for e in E) and E[-1]['tipo'] == 'fine', [e['tipo'] for e in E])
        for x in ([], ['--segno', '1']):
            r = subprocess.run([sys.executable, os.path.join(GAME, 'strumenti', 'leggi_guida.py'), D, *x], capture_output=True, text=True); print('\n'.join('   | '+l for l in (r.stdout+r.stderr[-600:]).splitlines()[:34])); ok('lettura '+' '.join(x), r.returncode == 0 and 'NON riusciti' not in r.stdout)
        for x in os.listdir(D):
            if x.startswith('segno'): shutil.copy(os.path.join(D, x), OUT)
        # sicurezza: senza intestazione, con nomi strani o da un altro indirizzo non si scrive
        def posta(via, h): 
            try: return urllib.request.urlopen(urllib.request.Request(ROOT_URL+via, data=b'x', headers=h, method='POST')).status
            except urllib.error.HTTPError as e: return e.code
        H1 = {'X-Banco-Prova': '1'}; ok('richieste estranee rifiutate', [posta('registra/2026-01-01_000000/guida.csv', {}), posta('registra/../avvia.py', H1), posta('registra/2026-01-01_000000/x.py', H1), posta('registra/2026-01-01_000000/guida.csv', {**H1, 'Host': 'altro.it'})] == [403]*4)
        if '--tieni' not in sys.argv: shutil.rmtree(D)
        # telefono in piedi: niente sovrapposizioni tra le due barre
        m = await b.new_page(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True); await m.goto(PAGE); await m.wait_for_function('()=>!!window.__sim'); await m.wait_for_timeout(1500); await m.screenshot(path=os.path.join(OUT, 'selettore_telefono.png'))
        ok('nessun errore nella pagina', not errs, errs); await b.close()
asyncio.run(main()); print('RISULTATO:', 'A POSTO' if bene else 'DA RIVEDERE'); sys.exit(not bene)
