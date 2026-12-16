import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT, ROOT
"""Motore a campioni: intonazione giusta a tutti i giri (anche a metà tra due campioni), volume senza buchi passando da uno all'altro, niente clic,
stesso volume del motore fisico, file sbagliati rifiutati con una frase, pannello. Salva tests/output/campioni_*.wav da ascoltare."""
import asyncio, wave, numpy as np
from playwright.async_api import async_playwright
SR = 48000
# suona solo il motore, a comando: giri e gas seguono le liste g e a (un valore ogni 128 campioni)
JS = """([eng,g,a,cambi])=>{ const S=__sim, A=S.AE, x=[], b=new Float32Array(128); A.engine=eng; for(const k of ['shift','sl','slCupo','lim','wind','roll','kerbRate','wall','bump','hit','scrape']) A[k]=0;
  g.forEach((v,i)=>{ A.rpm=v; A.gas=a[i]; for(const [t,f,w] of cambi||[]) if(t===i) f==='engine'?A.engine=w:f==='serie'?S.AU.serie=window.__serie[w]:A[f]=w; S.AU.node.onaudioprocess({outputBuffer:{getChannelData:()=>b}}); x.push(...b); }); return x; }"""
def rms(x, n=4800): return np.sqrt(np.array([(x[i:i+n]**2).mean() for i in range(0, len(x)-n, n)]))
def clic(x):
    """quante volte una spigolosità (differenza seconda) supera 10 volte il suo intorno di 10 ms: un clic è un punto isolato. Uno scoppio secco al minimo, da solo, arriva a 8,7"""
    d = np.abs(np.diff(x, 2)); w = 480; m = np.sqrt(np.convolve(d**2, np.ones(w)/w, 'same'))+1e-5; s = np.where((d > 10*m) & (d > .01))[0]; return 0 if not len(s) else 1+int((np.diff(s) > 200).sum())
def salva(n, x):
    w = wave.open(os.path.join(OUT, n), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x*1.4, -1, 1)*32767).astype(np.int16).tobytes()); w.close()


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); g = await b.new_page(viewport={'width': 1440, 'height': 1000}); ko = []; errs = []; presi = []
        g.on('pageerror', lambda e: errs.append(str(e))); g.on('request', lambda q: presi.append(q.url))
        def ok(n, v): print(('ok  ' if v else 'NO  ')+n); ko.append(n) if not v else None
        await g.add_init_script('window.__freeze=true'); await g.goto(PAGE); await g.wait_for_function('window.__sim'); await g.evaluate("__sim.audioToggle(true)"); await g.wait_for_timeout(500)
        ok('chi non sceglie i campioni non li scarica', not any('serie_' in u for u in presi))
        nomi = await g.evaluate("""async()=>{ const {SERIE,leggiSerie}=await import('./js/campioni.js'); window.__serie={}; for(const [k] of SERIE) __serie[k]=leggiSerie(await (await fetch('snd/serie_'+k+'.wav')).arrayBuffer()); __sim.AU.node.disconnect(); return SERIE.map(s=>s[0]); }""")
        async def suona(eng, giri, gas, cambi=()): return np.array(await g.evaluate(JS, [eng, [float(v) for v in giri], [float(v) for v in np.broadcast_to(gas, len(giri))], list(cambi)]))
        sec = lambda s: int(s*SR/128)
        fis = np.mean([rms((await suona('phys', [r]*sec(1.5), 1))[SR//2:]).mean() for r in (3000, 4500, 6000, 7500)])
        for n in nomi:
            await g.evaluate('n=>{__sim.AU.serie=__serie[n]}', n); await suona('camp', [3000]*sec(.4), 1)
            G = await g.evaluate('n=>__serie[n].giri', n); so = await g.evaluate('n=>[__serie[n].aperto,__serie[n].chiuso].map(l=>l.slice(0,-1).map(p=>p.so)).concat([__serie[n].tra])', n)
            # intonazione: quanta energia cade sui multipli del ciclo (giri/120). Su un pezzo, a metà tra due, sotto il primo, sopra l'ultimo
            pegs = []
            for r in (850, G[5], (G[5]*G[6])**.5, (G[12]*G[13])**.5, 12600):
                x = (await suona('camp', [r]*sec(2.5), 1))[-2*SR:]; f = np.abs(np.fft.rfft(x*np.hanning(len(x))))**2; h = np.arange(len(f))/2/(r/120); pegs.append(f[np.abs(h-np.round(h))*(r/120) < 2][1:].sum()/f[4:].sum())
            puri = await g.evaluate("""n=>{ const S=__serie[n]; return [5,6,12,13].map(i=>{ const p=S.aperto[i], k=p.n/p.cicli, m=new Float64Array(1000); let e=0; for(let t=0;t<p.n;t++){ const v=S.dati[p.da+t]; e+=v*v; } for(let j=0;j<p.cicli;j++) for(let q=0;q<1000;q++) m[q]+=S.dati[p.da+Math.floor((j+q/1000)*k)]/p.cicli; return m.reduce((s,v)=>s+v*v,0)/1000/(e/p.n); }); }""", n)   # la parte che si ripete uguale a ogni ciclo: è il massimo che si può chiedere
            vol = np.mean([rms((await suona('camp', [r]*sec(1), 1))[SR//3:]).mean() for r in (3000, 4500, 6000, 7500)])
            ok(f'{n}: energia sulle note del motore a metà tra due campioni {pegs[2]*100:.0f}% e {pegs[3]*100:.0f}% (nei campioni stessi {min(puri[:2])*100:.0f}% e {min(puri[2:])*100:.0f}%), sotto e sopra la serie {pegs[0]*100:.0f}% e {pegs[4]*100:.0f}%; volume {vol/fis:.2f} volte il fisico; somiglianza minima tra giri {min(so[0]):.2f}/{min(so[1]):.2f}, tra gas {min(so[2]):.2f}', pegs[2] > min(puri[:2])-.1 and pegs[3] > min(puri[2:])-.1 and .8 < vol/fis < 1.25)
            # salita lenta: il volume deve stare tra quelli dei due campioni vicini
            R = 900*(12000/900)**np.linspace(0, 1, sec(10)); dev = []; sale = 0; cl = 0; pic = 0
            for a in (1, 0):
                x = await suona('camp', R, a); e = rms(x, 2400); i = np.arange(len(e))*2400+1200; F = np.array(await g.evaluate('([n,a])=>__serie[n][a?"aperto":"chiuso"].map(p=>p.forza*__serie[n].vol)', [n, a]))*.13
                att = np.interp(R[np.minimum(i//128, len(R)-1)], G, F); dev += list(20*np.log10(e/att))[40:]   # i primi 2 s no: al minimo un ciclo dura più della finestra di misura, li guardo sotto a giri fermi
                for r in (900, 1000, 1200): dev.append(20*np.log10(rms((await suona('camp', [r]*sec(2.5), a))[SR//2:], 2*SR-4800)[0]/np.interp(r, G, F)))
                if a: sale = np.abs(dev).max()   # a gas chiuso e giri alti ci sono anche gli scoppiettii, che il gioco aggiunge apposta: lì il massimo non dice niente
                cl += clic(x); pic = max(pic, np.abs(x).max()); salva(f'campioni_{n}_gas{a}.wav', x)
            dev = np.array(dev); ok(f'{n}: salendo da 900 a 12000 il volume si scosta dal previsto di {np.abs(dev).mean():.1f} dB in media, a gas aperto al massimo {sale:.1f}; clic {cl}; picco {pic:.2f}', np.abs(dev).mean() < 1.2 and sale < 4 and cl == 0 and pic < .7)
            x = await suona('camp', [5000]*sec(4), .5-.5*np.cos(np.arange(sec(4))*128/SR*2*np.pi)); ok(f'{n}: gas aperto e chiuso ogni secondo: clic {clic(x)}', clic(x) == 0)
        y = x.copy(); y[SR:] += .03; ok(f'controprova: un gradino piccolo (3% del massimo) viene riconosciuto ({clic(y)})', clic(y) > 0)
        c = [[sec(1), 'lim', 1], [sec(2), 'lim', 0], [sec(2.5), 'shift', .15], [sec(2.65), 'shift', 0], [sec(3), 'serie', 'gioco']]; x = await suona('camp', [7200]*sec(4), 1, c); salva('campioni_eventi.wav', x)
        e = rms(x[SR:2*SR], 480); q = np.abs(np.fft.rfft((e-e.mean())*np.hanning(len(e)), 4096)); fr = np.fft.rfftfreq(4096, .01); m = (fr > 5) & (fr < 40); ritmo = fr[m][np.argmax(q[m])]
        ok(f'limitatore: {ritmo:.0f} colpi al secondo; cambiata: volume a {rms(x[int(2.57*SR):int(2.65*SR)], 1920).min()/rms(x[int(2.3*SR):int(2.5*SR)]).mean():.2f}; cambio di serie senza clic ({clic(x[int(2.9*SR):])})', 11 < ritmo < 15 and clic(x[int(2.9*SR):]) == 0)
        t = await g.evaluate("""()=>{ const S=__sim, b=new Float32Array(2048), q=eng=>{ S.AE.engine=eng; S.AE.rpm=5000; S.AE.gas=1; const f=()=>S.AU.node.onaudioprocess({outputBuffer:{getChannelData:()=>b}}); for(let i=0;i<60;i++) f(); const t=performance.now(); for(let i=0;i<200;i++) f(); return (performance.now()-t)/200/(2048/48000*1000)*100; }; return [q('phys'),q('camp')]; }""")
        ok(f'lavoro del processore per l\'audio: fisico {t[0]:.1f}% di un core, a campioni {t[1]:.1f}%', t[1] < t[0])
        # file sbagliati: frase chiara, il gioco continua con quello di prima
        for nome, fatto in (('testo', 'new Uint8Array(100)'), ('troncato', "new Uint8Array((await (await fetch('snd/serie_sei.wav')).arrayBuffer()).slice(0,90000))"), ('un WAV normale', "new Uint8Array(await (await fetch('snd/engine_0.wav')).arrayBuffer())")):
            m = await g.evaluate("async()=>{ const {apriSerie,AU}=await import('./js/audio.js'), prima=AU.serie; await apriSerie(new File([%s],'prova.wav')); return [AU.campNota,AU.serie===prima]; }" % fatto); ok(f'{nome}: «{m[0]}»', m[0].startswith('Non posso') and m[1])
        # pannello, con il filo dell'audio vero
        g2 = await b.new_page(viewport={'width': 1440, 'height': 1000}); g2.on('pageerror', lambda e: errs.append(str(e))); await g2.goto(PAGE); await g2.wait_for_function('window.__sim'); await g2.evaluate("document.querySelector('#sezT [data-apri=\"1\"]').click()")
        await g2.click('#engS [data-e=camp]'); await g2.wait_for_function("document.querySelector('#engNote').textContent.startsWith('Suona')", timeout=8000); await g2.evaluate("__sim.audioToggle(true)"); await g2.wait_for_timeout(900)
        liv = "()=>{ const a=__sim.AU.an, x=new Float32Array(2048); a.getFloatTimeDomainData(x); return Math.max(...x.map(Math.abs)); }"
        v = await g2.evaluate(liv); ok(f'nel gioco, sul filo dell\'audio, si sente (livello {v:.3f})', v > .004 and await g2.evaluate('__sim.AU.filo===true'))
        await g2.click('#serieS [data-s=sei]'); await g2.wait_for_function("document.querySelector('#engNote').textContent.includes('Sei in linea')"); await g2.evaluate("document.querySelector('#engS').scrollIntoView({block:'start'})"); await g2.wait_for_timeout(900); await g2.screenshot(path=os.path.join(OUT, 'campioni_pannello.png'))
        await g2.reload(); await g2.wait_for_function("window.__sim&&document.querySelector('#engNote').textContent.includes('Sei in linea')", timeout=8000); ok('la scelta resta dopo la ricarica', True)
        await g2.set_input_files('#serieF', os.path.join(ROOT, 'snd', 'serie_gioco.wav')); await g2.wait_for_function("document.querySelector('#engNote').textContent.includes('Come nel gioco')"); ok('carica un file dal computer', await g2.evaluate("document.querySelector('#serieS [data-s=mio]').classList.contains('on')"))
        await g2.route('**/snd/serie_quattro.wav', lambda r: r.abort()); await g2.click('#serieS [data-s=quattro]'); await g2.wait_for_function("document.querySelector('#engNote').textContent.startsWith('Non riesco')"); print('   senza rete:', await g2.inner_text('#engNote'))
        print('ERR', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA SISTEMARE {ko}'); await b.close()
asyncio.run(main())
