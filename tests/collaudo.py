import os, sys, json, re, argparse, asyncio, datetime, subprocess, hashlib
"""COLLAUDO: lo stesso giro di prove, sempre uguale, per confrontare una versione dell'auto con un'altra. I numeri li legge l'agente "collaudatore".
Uso (dalla cartella del progetto):
  .venv/bin/python tests/collaudo.py --nome ackermann          fa tutte le prove, salva collaudi/AAAA-MM-GG_OOMM_ackermann.json e confronta con l'ultimo salvato
  ... --contro collaudi/X.json    confronta con un collaudo preciso          ... --solo drift,frenate    solo alcuni gruppi (non salva)
  ... --par '{"ack":0}'           di serie tranne questi parametri            ... --extra prova.js        una manovra inventata al momento (non salva)
  ... --solo_confronto A.json B.json     confronta due collaudi già salvati, senza guidare
  ... --impostazioni     stampa solo tutte le impostazioni con cui si guiderebbe (anche insieme a --par), senza guidare
  BANCO_GIOCO=/altra/cartella ... prova un'altra copia del gioco
Ogni prova si fa 3 volte, con l'auto com'è, poi con 3 kg in più e 0,3% di grip in più davanti, poi con 3 kg in meno e 0,3% in più dietro: vale il risultato di mezzo, e ±N accanto è quanto ballano le tre. Al limite di aderenza
basta un soffio per cambiare tutto: una differenza più piccola di quel margine non vuol dire niente.
--extra: il file contiene una funzione, per esempio  ()=>__c.drift({kW:250},{kmh:80,ang:40})   Gli attrezzi __c sono in tests/collaudo.js"""
QUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, QUI)
from _comune import PAGE, ROOT, GAME
from playwright.async_api import async_playwright
VERSIONE = 2        # da alzare se cambia una manovra: i numeri prima e dopo non si possono più confrontare
P = 'parabolica'; D = 'dossi'; O = 'originale'
PROVE = [
 # gruppo, nome, chiamata
 ('giri', 'originale, ritmo 90%', f"__c.giro('{O}',.9,110)"), ('giri', 'originale, al limite', f"__c.giro('{O}',1,110)"), ('giri', 'originale, oltre il limite (110%)', f"__c.giro('{O}',1.1,110)"),
 ('giri', 'dossi e terra, ritmo 90%', f"__c.giro('{D}',.9,150)"), ('giri', 'parabolica, ritmo 90%', f"__c.giro('{P}',.9,300)"),
 ('frenate', '50 km/h', '__c.frena(50)'), ('frenate', '100 km/h', '__c.frena(100)'), ('frenate', '150 km/h', '__c.frena(150)'), ('frenate', '100 km/h senza ABS', '__c.frena(100,{abs:0})'),
 ('frenate', '80 km/h in curva', '__c.frena(80,{},.25)'), ('frenate', '80 km/h in curva senza ABS', '__c.frena(80,{abs:0},.25)'), ('frenate', '100 km/h sul bagnato (grip 70%)', '__c.frena(100,{surface:.7})'),
 ('accelerazioni', 'da fermo, di serie', '__c.accelera()'), ('accelerazioni', 'da fermo senza TC', '__c.accelera({tc:0})'), ('accelerazioni', 'da fermo 250 kW senza TC', '__c.accelera({tc:0,kW:250})'),
 ('accelerazioni', 'gas a fondo in curva, 40 km/h', '__c.gasInCurva(40,.6)'), ('accelerazioni', 'gas a fondo in curva, 40 km/h, senza aiuti', '__c.gasInCurva(40,.6,{tc:0,spinGuard:0,frenoSb:0,sbVel:100,csAssist:0})'), ('accelerazioni', 'gas a fondo in curva, 60 km/h, 250 kW senza TC', '__c.gasInCurva(60,.5,{tc:0,kW:250})'),
 ('sterzo', 'tenuta a 60 km/h', '__c.tenuta(60)'), ('sterzo', 'tenuta a 100 km/h', '__c.tenuta(100)'), ('sterzo', 'colpo di sterzo a 50 km/h', '__c.colpo(50,.4)'), ('sterzo', 'colpo di sterzo a 90 km/h', '__c.colpo(90,.3)'), ('sterzo', 'colpo di sterzo a 140 km/h', '__c.colpo(140,.15)'),
 ('sterzo', 'via il gas in curva a 80 km/h', '__c.rilascio(80,.2)'), ('sterzo', 'via il gas con sempre più volante, 80 km/h', '__c.scalino(80)'), ('sterzo', 'via il gas con sempre più volante, 80 km/h, senza aiuti', '__c.scalino(80,{csAssist:0,spinGuard:0,frenoSb:0,sbVel:100})'), ('sterzo', 'volante a fondo a 12 km/h', '__c.stretta()'), ('sterzo', 'slalom a 70 km/h', '__c.slalom(70)'),
 ('sterzo', 'scarto improvviso a 60 km/h', '__c.scarto(60)'), ('sterzo', 'scarto improvviso a 80 km/h', '__c.scarto(80)'), ('sterzo', 'scarto improvviso a 80 km/h, senza aiuti', '__c.scarto(80,{csAssist:0,spinGuard:0,frenoSb:0,sbVel:100})'),
 ('drift', 'di serie', '__c.driftMedio()'), ('drift', 'senza TC', '__c.driftMedio({tc:0})'), ('drift', 'senza TC, riflessi perfetti', '__c.driftMedio({tc:0},{perfetto:true})'),
 ('drift', '250 kW senza TC', '__c.driftMedio({tc:0,kW:250})'), ('drift', '250 kW senza nessun aiuto', '__c.driftMedio({tc:0,kW:250,csAssist:0,spinGuard:0,frenoSb:0,sbVel:100})'), ('drift', '250 kW senza nessun aiuto, riflessi perfetti', '__c.driftMedio({tc:0,kW:250,csAssist:0,spinGuard:0,frenoSb:0,sbVel:100},{perfetto:true})'),
 ('drift', 'sulla terra, 3 s, senza TC', f"(__sim.cambiaPista('{D}'),__c.driftMedio({{tc:0}},{{s:655,sec:3}}))"),
 ('controllo', 'riprenderla, aiuti di serie', '__c.riprendi()'), ('controllo', 'riprenderla senza nessun aiuto', '__c.riprendi(undefined,{tc:0,csAssist:0,spinGuard:0,frenoSb:0,sbVel:100,esc:0})'), ('controllo', 'giro al limite senza nessun aiuto', f"__c.giro('{O}',1,110,{{tc:0,csAssist:0,spinGuard:0,frenoSb:0,sbVel:100,esc:0}})"),
 ('asperita', 'dosso a 80 km/h', f"__c.passa('{D}',70,175,80)"), ('asperita', 'dosso a 120 km/h', f"__c.passa('{D}',70,200,120)"), ('asperita', 'cunette a 60 km/h', f"__c.passa('{D}',290,356,60)"), ('asperita', 'buche a 60 km/h', f"__c.passa('{D}',356,462,60)"), ('asperita', 'tre conche a 70 km/h', f"__c.passa('{D}',485,575,70)"),
 ('asperita', 'due crepe in fila a 160 km/h', f"__c.passa('{P}',2355,2400,160)"), ('asperita', 'conca di lato a 160 km/h', f"__c.passa('{P}',425,480,160,4.5)"), ('asperita', 'scollino a 180 km/h', f"__c.passa('{P}',840,1010,180)"), ('asperita', 'staccata sulla crepa da 150 km/h', f"__c.passa('{P}',1050,1160,150,0,{{}},1)"), ('asperita', 'parabolica a 180 km/h (250 kW)', f"__c.passa('{P}',3260,3880,180,0,{{kW:250}})"), ('asperita', 'parabolica a 190 km/h (250 kW)', f"__c.passa('{P}',3260,3880,190,0,{{kW:250}})"),
 ('asperita', 'molleggio dopo una spinta', '__c.molleggio()'),
 ('base', 'ferma in piano senza comandi', '__c.ferma()'), ('base', 'ferma in salita col freno a mano', f"__c.ferma('{P}',1230)"), ('base', 'via il gas a 100 km/h', '__c.coast(100)'),
]

def versione():
    f = lambda *a: subprocess.run(['git', '-C', GAME, *a], capture_output=True, text=True).stdout.strip()
    js = sorted(os.path.join(GAME, 'js', x) for x in os.listdir(os.path.join(GAME, 'js')) if x.endswith('.js'))
    return {'commit': f('rev-parse', '--short', 'HEAD') or None, 'modifiche_non_salvate': bool(f('status', '--porcelain', '--', 'js')), 'impronta_js': hashlib.sha1(b''.join(open(x, 'rb').read() for x in js)).hexdigest()[:10]}

def riassumi(tre):
    """valore di mezzo delle tre prove e quanto ballano; None (= non successo) e vero/falso: se non sono d'accordo il margine è 'incerto'"""
    r, mg = {}, {}
    for k in dict.fromkeys(k for x in tre for k in x):
        v = [x.get(k) for x in tre]
        if k.startswith('dove_'): r[k] = v[0]; continue        # un posto sulla pista, non una quantità
        if all(isinstance(x, (int, float)) and not isinstance(x, bool) for x in v): r[k] = sorted(v)[1]; mg[k] = round((max(v)-min(v))/2, 3)
        else: r[k] = max(v, key=lambda x: sum(type(x) == type(y) for y in v)) if None in v else v[0]; mg[k] = 0 if v[0] == v[1] == v[2] else 'incerto'
    return r, {k: x for k, x in mg.items() if x}

def ultimo(esclusa=None):
    c = os.path.join(ROOT, 'collaudi'); v = sorted(x for x in os.listdir(c) if re.match(r'\d{4}-.*\.json$', x)) if os.path.isdir(c) else []
    return os.path.join(c, v[-1]) if v else None

def confronta(prima, dopo):
    if prima['protocollo'] != dopo['protocollo']: print(f"\nATTENZIONE: protocollo {prima['protocollo']} contro {dopo['protocollo']}: le manovre sono cambiate, i numeri NON si confrontano"); return
    print(f"\n=== DIFFERENZE rispetto a {prima['nome']} ({prima['quando']}, commit {prima['versione']['commit']}). Elencate solo quelle oltre il margine delle due prove e oltre il 2%"); n = 0
    for k, v in dopo['parametri'].items():
        w = prima['parametri'].get(k, 'assente')
        if w != v: print(f'  parametro {k}: {w} → {v}')
    for k, r in dopo['prove'].items():
        q = prima['prove'].get(k)
        if not q: print(f'  {k}: prova nuova'); continue
        for m, v in r.items():
            w = q.get(m); ma, mb = (x.get('margini', {}).get(k, {}).get(m, 0) for x in (prima, dopo))
            if v == w or 'incerto' in (ma, mb) or m.startswith('dove_'): continue
            if isinstance(v, (int, float)) and isinstance(w, (int, float)) and not isinstance(v, bool):
                if abs(v-w) <= max(.02*max(abs(v), abs(w), .5), ma+mb): continue
                print(f'  {k} · {m}: {w} → {v}  ({v-w:+.2f})')
            else: print(f'  {k} · {m}: {w} → {v}')
            n += 1
    print(f'  {n} misure cambiate')

SCHEDA = """async par=>{ const m=await import('./js/parametri.js'); Object.assign(m.P,m.DEF,par); const viste=new Set(m.SL.map(s=>s[0])), g={};
  for(const [k,nome,,,,f,n] of m.SL){ const G=m.GROUPS[n]; (g[Array.isArray(G)?G[0]:(G&&G.nome)||G||n]??=[]).push([k,nome,String(f(m.P[k])),m.P[k]!==m.DEF[k]?String(f(m.DEF[k])):null]); }
  const N={abs:['ABS',{0:'spento',1:'classico',2:'priorità alla curva'}],drive:['Trazione',{rwd:'posteriore',fwd:'anteriore',awd:'integrale'}],surface:['Fondo: grip rispetto all\\'asfalto asciutto',{1:'100 % (asciutto)'}],car:['Auto',{}]}, d=(k,v)=>String(N[k]?.[1][v]??v);
  g['Pulsanti']=Object.keys(m.P).filter(k=>!viste.has(k)).map(k=>[k,N[k]?.[0]??k,d(k,m.P[k]),m.P[k]!==m.DEF[k]?d(k,m.DEF[k]):null]); return g; }"""

async def scheda(g, par):
    """tutte le impostazioni con cui si guida, lette dal gioco coi nomi dei cursori; <<< = diverso dal valore di serie. Poi le prove che cambiano qualcosa per conto loro"""
    print('=== IMPOSTAZIONI DEL COLLAUDO'+(f' (di serie tranne {par})' if par else ' (tutto di serie)'))
    kw = par.get('kW'); s = await g.evaluate(SCHEDA, {k: v for k, v in par.items() if k != 'kW'})
    if kw: print(f'potenza portata a {kw} kW')
    for gr, righe in s.items(): print(f'\n[{gr}]'); [print(f'  {n} ({k}): {v}'+(f'   <<< di serie {d}' if d else '')) for k, n, v, d in righe]
    print('\n[Prove che cambiano qualcosa, solo per sé]')
    for gr, n, js in PROVE:
        q = re.search(r'\{[^{}]*(?:tc|abs|kW|surface|csAssist)[^{}]*\}', js)
        if q: print(f'  {gr} · {n}: {q.group(0)}')
    print(flush=True)

async def main():
    a = argparse.ArgumentParser(); [a.add_argument('--'+x) for x in ('nome', 'contro', 'solo', 'par', 'extra')]; a.add_argument('--solo_confronto', nargs=2); a.add_argument('--impostazioni', action='store_true'); a = a.parse_args()
    if a.solo_confronto: confronta(*(json.load(open(x)) for x in a.solo_confronto)); return
    async with async_playwright() as p:
        b = await p.chromium.launch(); g = await b.new_page(); errs = []; g.on('pageerror', lambda e: errs.append(str(e))); await g.add_init_script('window.__freeze=true')
        par = json.loads(a.par or '{}'); guida = open(os.path.join(QUI, 'collaudo.js')).read()
        async def apri():      # pagina nuova per ogni prova: nessuna eredita qualcosa da quella prima, e una prova da sola dà gli stessi numeri che in fila
            await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); await g.evaluate("()=>__sim.setView('2d')"); await g.evaluate(guida); await g.evaluate('p=>{__c.par=p}', par)
        await apri()
        ign = await g.evaluate('p=>Object.keys(p).filter(k=>k!=="kW"&&!(k in __sim.P))', par)
        if ign: sys.exit(f'Parametri che non esistono: {ign}')
        await scheda(g, par)
        if a.impostazioni: await b.close(); return
        if a.extra: print(json.dumps(await g.evaluate(open(a.extra).read()), indent=1, ensure_ascii=False)); print('ERRORI', errs); await b.close(); return
        R = {}; M = {}; solo = a.solo.split(',') if a.solo else None; gr = None
        for gruppo, nome, js in PROVE:
            if solo and gruppo not in solo: continue
            if gruppo != gr: gr = gruppo; print(f'\n=== {gruppo.upper()}', flush=True)
            tre = []
            for dm, df, dr in ((0, 1, 1), (3, 1.003, 1), (-3, 1, 1.003)):
                await apri(); await g.evaluate('([d,f,r])=>{ const q={...__sim.DEF,...__c.par}; __c.par={...__c.par,mass:q.mass+d,muF:q.muF*f,muR:q.muR*r}; }', [dm, df, dr])
                try: tre.append(await g.evaluate('()=>'+js))
                except Exception as e: tre.append({'errore': str(e)[:200]}); errs.append(f'{nome}: {e}'[:200])
            r, mg = riassumi(tre); R[f'{gruppo} · {nome}'] = r; M[f'{gruppo} · {nome}'] = mg
            print(f'{nome:48}', '  '.join(f'{k} {v}'+(f' ±{mg[k]}' if mg.get(k) else '') for k, v in r.items()), flush=True)
        base = await g.evaluate('()=>({...__sim.DEF})'); await b.close()
    esito = {'nome': a.nome or 'senza nome', 'quando': datetime.datetime.now().strftime('%Y-%m-%d %H:%M'), 'protocollo': VERSIONE, 'versione': versione(), 'modificati': par, 'parametri': {**base, **par}, 'prove': R, 'margini': M, 'errori': errs}
    prima = a.contro or ultimo()
    if prima and os.path.exists(prima): confronta(json.load(open(prima)), esito)
    if a.nome and not solo:
        f = os.path.join(ROOT, 'collaudi', datetime.datetime.now().strftime('%Y-%m-%d_%H%M_')+re.sub(r'\W+', '-', a.nome)+'.json'); os.makedirs(os.path.dirname(f), exist_ok=True); json.dump(esito, open(f, 'w'), indent=1, ensure_ascii=False); print('\nSALVATO', os.path.relpath(f, ROOT))
    print('ERRORI', errs)
asyncio.run(main())
