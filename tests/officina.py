"""Officina del suono (officina/): il motore non esplode, i campioni si ripetono senza giunzione, il WAV è valido, la pagina funziona
e non usa file del gioco. Fa anche le foto in tests/output/officina_*.png e un wav per ogni suono pronto."""
import asyncio, base64, io, os, wave
import numpy as np
from playwright.async_api import async_playwright
from _comune import ROOT_URL, OUT

URL = ROOT_URL + 'officina/index.html'
# valori dei cursori a caso (ripetibili) anche agli estremi: il picco deve restare un numero ragionevole
ESTREMI = """()=>{ const {CURSORI,sana,creaVoce}=__officina, l=CURSORI.flatMap(s=>s[2]); let s=7; const c=()=>(s=(s*16807)%2147483647)/2147483647; let max=0, rotti=[];
  for(let n=0;n<150;n++){ const r=sana(Object.fromEntries(l.map(([k,,a,b,p])=>{ const q=c(), v=q<.25?a:q>.75?b:a+c()*(b-a); return [k,Math.round(v/p)*p]; }))), x=new Float32Array(72000);
    creaVoce(48000)(x,r,700+c()*11300,c()); let p=0; for(const v of x) p=Math.max(p,Number.isFinite(v)?Math.abs(v):1e9); max=Math.max(max,p); if(p>20) rotti.push(r); }
  return {max,rotti:rotti.slice(0,3),n:rotti.length}; }"""
# tubo che cambia lunghezza mentre suona: salto più grande fra due campioni, confrontato col suono fermo
TUBI = """()=>{ const {creaVoce,PRONTE}=__officina, B=PRONTE['Come nel gioco'], f=cambia=>{ const v=creaVoce(48000), x=new Float32Array(96000); for(let i=0;i<96000;i+=128) v(x.subarray(i,i+128),cambia&&i>48000?{...B,tubo:100+Math.floor((i-48000)/480),cil:i>80000?6:4}:B,3000,1);
  let m=0; for(let i=40000;i<95999;i++) m=Math.max(m,Math.abs(x[i+1]-2*x[i]+x[i-1])); return m; }; return [f(false),f(true)]; }"""
CAMP = """async([n,g,gas,sec])=>{ const o=__officina, c=await o.creaCampione(o.PRONTE[n],g,gas,sec), b=new Uint8Array(await o.scriviWav(c.dati).arrayBuffer()); let s=''; for(let i=0;i<b.length;i+=8192) s+=String.fromCharCode(...b.subarray(i,i+8192)); return {wav:btoa(s),cicli:c.cicli,giri:c.giri,picco:c.picco}; }"""

# un campione solo oscilla per conto suo (il V8 dell'8%): se la giunzione abbassa il volume lo dice solo la media di tanti
RESPIRO = """async([n,g,gas])=>{ const o=__officina, A=[],B=[]; for(let t=0;t<24;t++){ const c=await o.creaCampione(o.PRONTE[n],g,gas,1), k=c.dati.length/c.cicli, m=Math.max(1,Math.round(7200/k)), W=Math.round(m*k), e=[]; for(let s=0;s+W<=c.dati.length;s+=W){ let q=0; for(let i=s;i<s+W;i++) q+=c.dati[i]**2; e.push(Math.sqrt(q/W)); } const M=e.reduce((a,b)=>a+b)/e.length; e.forEach((v,i)=>(i?B:A).push(v/M)); }
 const f=a=>{ const m=a.reduce((x,y)=>x+y)/a.length; return [m.toFixed(3),Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/a.length).toFixed(3)]; }; return {inizio:f(A),resto:f(B)}; }"""


def leggi(b):
    w = wave.open(io.BytesIO(b)); raw = np.frombuffer(w.readframes(w.getnframes()), np.uint8).reshape(-1, 3).astype(np.int32)
    x = raw[:, 0] | raw[:, 1] << 8 | raw[:, 2] << 16; return np.where(x >= 1 << 23, x-(1 << 24), x)/(1 << 23), w.getframerate(), w.getsampwidth()


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); g = await b.new_page(viewport={'width': 1440, 'height': 1000}); ko = []; errs = []; chiesti = []
        g.on('pageerror', lambda e: errs.append(str(e))); g.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); g.on('request', lambda q: chiesti.append(q.url))
        def ok(n, v): print(('ok  ' if v else 'NO  ')+n); ko.append(n) if not v else None
        await g.goto(URL); await g.wait_for_function('window.__officina')
        e = await g.evaluate(ESTREMI); ok(f"150 motori a caso, anche agli estremi: picco massimo {e['max']:.2f}", e['n'] == 0)
        if e['n']: print(e)
        t = await g.evaluate(TUBI); ok(f'cambiare un tubo mentre suona non fa clic: {t[1]:.3f} contro {t[0]:.3f} a suono fermo', t[1] < t[0]*1.6)
        # motore regolare: la nota più forte sotto i 450 Hz deve stare su un multiplo degli scoppi; quello del gioco, sfalsato, no
        nota = await g.evaluate("""async()=>{ const o=__officina, f=async s=>{ const c=await o.creaCampione({...o.PRONTE['Come nel gioco'],sfasa:s,irreg:0,soffio:0},3000,1,2), e=[]; for(let h=1;h<=18;h++){ let a=0,b=0; c.dati.forEach((v,i)=>{ a+=v*Math.cos(2*Math.PI*h*c.cicli*i/c.dati.length); b+=v*Math.sin(2*Math.PI*h*c.cicli*i/c.dati.length); }); e.push(a*a+b*b); } const t=e.reduce((x,y)=>x+y); return (e[3]+e[7]+e[11]+e[15])/t; }; return [await f(0),await f(12.5)]; }""")
        ok(f'energia sui multipli degli scoppi: regolare {nota[0]*100:.0f}%, come nel gioco {nota[1]*100:.0f}%', nota[0] > .95 and nota[1] < .7)
        rotta = 0
        for n in await g.evaluate('Object.keys(__officina.PRONTE)'):
            for giri, gas in ((900, 0), (3000, .5), (3000, 1), (7000, 1), (12000, 0), (12000, 1)):
                c = await g.evaluate(CAMP, [n, giri, gas, 1]); x, sr, by = leggi(base64.b64decode(c['wav']))
                y = np.concatenate([x, x]); L = len(x); d = np.abs(np.diff(y, 2)); k = L/c['cicli']; fin = lambda d, q: d[int(q)-60:int(q)+60].max()
                giunta = fin(d, L); resto = max(fin(d, i*k) for i in range(1, c['cicli']))       # stesso scoppio negli altri cicli: la giunzione cade sempre lì
                z = np.concatenate([x[:-int(k/3)]]*2); rotta = max(rotta, fin(np.abs(np.diff(z, 2)), len(z)//2)/resto)
                k = int(round(k)); r = np.array([np.sqrt((y[i:i+k]**2).mean()) for i in range(0, L-k+1, k)]); buco = r[:max(1, int(.15*sr/k))].mean()/r.mean()
                ok(f"{n} {giri} giri gas {gas}: {L/sr:.2f} s, {c['cicli']} cicli, picco {c['picco']:.2f}, giunzione {giunta/resto:.2f} del normale, volume all'inizio {buco:.2f}", giunta < resto*2.5 and .7 < buco < 1.3 and sr == 48000 and by == 3 and abs(c['giri']/giri-1) < .001 and c['picco'] < 1.3)
                if gas == 1 and giri == 3000: open(os.path.join(OUT, 'officina_'+n.replace(' ', '_')+'.wav'), 'wb').write(base64.b64decode(c['wav']))
        for n in ('V8 borbottone', 'Sei in linea'):
            v = await g.evaluate(RESPIRO, [n, 3000, .5]); ok(f"{n}: media di 24 campioni, volume alla giunzione {v['inizio'][0]} (oscilla di suo di {v['resto'][1]})", abs(float(v['inizio'][0])-1) < .06)
        ok(f'controprova: un campione tagliato male si riconosce ({rotta:.1f} volte il normale)', rotta > 2)
        st = lambda: g.evaluate('__officina.stato')
        await g.screenshot(path=os.path.join(OUT, 'officina_spenta.png'))
        await g.click('#vai'); await g.wait_for_timeout(900); s = await st(); ok(f"si accende e si sente (livello {s['livello']:.2f})", s['cosa'] == 'motore' and s['livello'] > .02)
        await g.select_option('#scelta', 'p:V8 borbottone'); await g.wait_for_timeout(900); s = await st(); ok('il suono pronto muove i cursori', s['r']['cil'] == 8 and await g.input_value('#c_cil') == '8')
        await g.screenshot(path=os.path.join(OUT, 'officina_accesa.png'))
        await g.click('#tira'); await g.wait_for_timeout(5800); s = await st(); ok(f"accelerata: arriva a {s['giri']:.0f} giri a tutto gas", s['giri'] > 11000 and s['gas'] == 1); await g.wait_for_timeout(5200); s = await st(); ok('e torna al minimo', abs(s['giri']-900) < 30 and s['gas'] == 0)
        await g.click('#crea'); await g.wait_for_function('!document.getElementById("ciclo").disabled'); await g.click('#ciclo'); await g.wait_for_timeout(800); s = await st(); ok('il campione suona in ciclo', s['cosa'] == 'ciclo' and s['livello'] > .01)
        async with g.expect_download() as d: await g.click('#scarica')
        print('   file:', (await d.value).suggested_filename); await g.screenshot(path=os.path.join(OUT, 'officina_campione.png'))
        sc = await g.evaluate("async()=>{ const o=__officina,R=[]; for(const n of Object.keys(o.PRONTE)) for(const d of await o.creaScoppi(o.PRONTE[n])){ let p=0; for(const v of d) p=Math.max(p,Math.abs(v)); R.push([p,Math.abs(d[d.length-1])]); } return R; }"); ok(f'scoppi nello scarico: {len(sc)}, tutti allo stesso picco e finiti a zero', len(sc) == 40 and all(.85 < p < .92 and f < .002 for p, f in sc))
        await g.click('#scoppi'); await g.wait_for_timeout(700); ok('«Senti gli scoppi» suona', (await st())['livello'] > .02)
        await g.click('#serie'); await g.wait_for_function("document.querySelector('#serM').textContent.startsWith('Pronta')", timeout=90000); print('  ', await g.inner_text('#serM'))
        async with g.expect_download() as d: await g.click('#serieG')
        q = open(await (await d.value).path(), 'rb').read(); ok(f'serie per il gioco: {(await d.value).suggested_filename}, {len(q)/1e6:.1f} MB', q[:4] == b'RIFF' and b'moto' in q[:60] and len(q) > 3e6)
        await g.evaluate("document.querySelector('aside').scrollTo(0,99999)"); ok('scorrendo gli effetti, giri e grafici restano visibili', await g.evaluate("document.querySelector('#giri').getBoundingClientRect().top>0")); await g.screenshot(path=os.path.join(OUT, 'officina_effetti.png')); await g.evaluate("document.querySelector('aside').scrollTo(0,0)")
        await g.fill('#giri', '7000'); await g.wait_for_timeout(200); s = await st(); ok('toccare i giri durante il ciclo torna al motore dal vivo', s['cosa'] == 'motore' and await g.inner_text('#nGiri') == '7000')
        await g.fill('#giri', '12000'); await g.wait_for_timeout(900); s = await st(); ok(f"dal vivo arriva a 12000 giri (livello {s['livello']:.2f})", s['giri'] == 12000 and await g.inner_text('#nGiri') == '12000' and .02 < s['livello'] < 1); await g.screenshot(path=os.path.join(OUT, 'officina_12000.png'))
        await g.click('#ciclo'); await g.wait_for_timeout(200); ok('nel ciclo i numeri sono quelli del campione', await g.inner_text('#nGiri') == '900')
        await g.fill('#c_grinta', '80'); ok('avvisa che il campione non è più aggiornato', 'crealo di nuovo' in await g.inner_text('#esito'))
        await g.fill('#nome', 'Prova'); await g.click('#salva'); await g.reload(); await g.wait_for_function('window.__officina'); await g.select_option('#scelta', 'm:Prova'); s = await st(); ok('il suono salvato resta dopo la ricarica', s['r']['grinta'] == 80 and s['r']['cil'] == 8)
        g.on('dialog', lambda q: asyncio.ensure_future(q.accept())); await g.click('#togli'); ok('e si elimina', await g.evaluate('localStorage.getItem("officina-suono-1")') == '{}')
        await g.set_viewport_size({'width': 390, 'height': 844}); await g.reload(); await g.wait_for_timeout(900); ok('sul telefono non sborda', await g.evaluate('document.documentElement.scrollWidth<=innerWidth')); await g.screenshot(path=os.path.join(OUT, 'officina_telefono.png'), full_page=True)
        fuori = [q for q in chiesti if q.startswith(ROOT_URL) and '/officina/' not in q]; ok('non usa file del gioco', not fuori); print(fuori or '')
        await g.click('#vai'); await g.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true); document.querySelector('#c_grinta').scrollIntoView({block:'center'})"); await g.wait_for_timeout(700)
        ok('sul telefono Spegni e livello restano in vista', await g.evaluate("document.querySelector('#vai').getBoundingClientRect().top>=0")); await g.screenshot(path=os.path.join(OUT, 'officina_telefono_effetti.png'))
        await g.set_viewport_size({'width': 1280, 'height': 720}); await g.wait_for_timeout(700); ok('a 1280x720 si vede l\'esportazione', await g.evaluate("document.querySelector('#scarica').getBoundingClientRect().bottom<=innerHeight")); await g.screenshot(path=os.path.join(OUT, 'officina_720.png'))
        print('ERR', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA SISTEMARE {ko}'); await b.close()
asyncio.run(main())
