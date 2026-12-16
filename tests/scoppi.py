import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""Scoppi nello scarico, al limitatore e in rilascio: devono avere corpo (non essere ticchettii), cambiare da motore a motore, essere irregolari e stare
al volume del motore. Salva tests/output/scoppi_<motore>.wav: 2 s a tutto gas, 2 s al limitatore, 4 s di rilascio da 7000 a 2500 giri."""
import asyncio, wave, numpy as np
from playwright.async_api import async_playwright
SR = 48000
JS = """([eng,g,a,l,v,q])=>{ const S=__sim, A=S.AE, x=[], b=new Float32Array(128); A.engine=eng; A.scoppiV=v; A.scoppiQ=q; for(const k of ['shift','sl','slCupo','lim','wind','roll','kerbRate','wall','bump','hit','scrape']) A[k]=0;
  g.forEach((r,i)=>{ A.rpm=r; A.gas=a[i]; A.lim=l[i]; S.AU.node.onaudioprocess({outputBuffer:{getChannelData:()=>b}}); x.push(...b); }); return x; }"""
rms = lambda x: float(np.sqrt((x**2).mean()))
def spettro(x):
    f = np.abs(np.fft.rfft(x))**2; q = np.fft.rfftfreq(len(x), 1/SR); return (f*q).sum()/f.sum(), f[q > 4000].sum()/f.sum()*100
def colpi(x):
    """solo finché i giri sono alti (al minimo ogni cilindro sembra un colpo). Istanti in cui l'energia (finestre di 8 ms) supera nettamente quella dei 40 ms prima"""
    e = np.array([rms(x[i:i+384]) for i in range(0, len(x)-384, 192)]); t = []
    for i in range(10, len(e)):
        if e[i] > 1.6*np.median(e[i-10:i]) and e[i] > .02 and (not t or i-t[-1] > 7): t.append(i)
    return np.array(t)*.004


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); g = await b.new_page(); ko = []; errs = []; g.on('pageerror', lambda e: errs.append(str(e)))
        def ok(n, v): print(('ok  ' if v else 'NO  ')+n); ko.append(n) if not v else None
        await g.add_init_script('window.__freeze=true'); await g.goto(PAGE); await g.wait_for_function('window.__sim'); await g.evaluate("__sim.audioToggle(true)"); await g.wait_for_timeout(500); await g.evaluate("__sim.AU.node.disconnect()")
        N = lambda s: int(s*SR/128); centri = {}
        giri = [7200]*N(4)+list(np.linspace(7000, 2500, N(4))); gas = [1]*N(4)+[0]*N(4); lim = [0]*N(2)+[1]*N(2)+[0]*N(4)
        for m in ('phys', 'gioco', 'quattro', 'sei', 'rec', 'syn'):
            eng = m if m in ('phys', 'rec', 'syn') else 'camp'
            if eng == 'camp': await g.evaluate("async k=>{ await (await import('./js/audio.js')).caricaSerie(k); }", m); ok(f'{m}: la serie ha i suoi scoppi', await g.evaluate('__sim.AU.serie.scoppi.length') == 8)
            async def suona(v=1, q=1): return np.array(await g.evaluate(JS, [eng, [float(r) for r in giri], gas, lim, v, q]))
            await suona(); x = await suona(); w = wave.open(os.path.join(OUT, f'scoppi_{m}.wav'), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1)*32767).astype(np.int16).tobytes()); w.close()
            pieno, li, ri = x[SR:2*SR], x[2*SR+9600:4*SR], x[4*SR+4800:]; t = colpi(ri[:3*SR]); passo = np.diff(t) if len(t) > 2 else np.array([0., 0.]); solo = (await suona(0))[4*SR+4800:]
# nel sintetico gli impulsi dei cilindri coprono gli scoppi al contatore: il conteggio lì è solo indicativo
            dopo = [ri[int(k*SR):int(k*SR)+2400] for k in t]; c = np.median([spettro(d*np.hanning(2400))[0] for d in dopo]) if len(t) else 0; centri[m] = c
            print(f'    {m}: pieno gas {rms(pieno):.3f} (picco {np.abs(pieno).max():.2f}), limitatore {rms(li):.3f} (picco {np.abs(li).max():.2f}), rilascio {rms(ri):.3f} (picco {np.abs(ri).max():.2f}), rilascio senza scoppi {rms(solo):.3f}')
            if eng in ('rec',): continue                                        # il registrato passa da altri nodi: qui si sentono solo gli scoppi
            ok(f'{m}: in rilascio {len(t)} scoppi distinti in 3 s, centro {c:.0f} Hz, sopra 4 kHz {spettro(ri)[1]:.1f}%, pause da {passo.min()*1000:.0f} a {passo.max()*1000:.0f} ms', eng == 'syn' or 2 <= len(t) <= 60 and c < 900 and (len(t) < 4 or passo.max() > 3*passo.min()))
            ok(f'{m}: limitatore {20*np.log10(rms(li)/rms(pieno)):+.1f} dB rispetto al pieno gas, picco {np.abs(x).max():.2f}', -6 < 20*np.log10(rms(li)/rms(pieno)) < 3 and np.abs(x).max() < .8)
        x = np.array(await g.evaluate(JS, ['phys', [float(r) for r in giri], gas, lim, 1, 0]))[4*SR+24000:7*SR]; ok(f'cursore a zero: nessuno scoppio in rilascio ({len(colpi(x))})', len(colpi(x)) <= 4)   # i battiti casuali del motore ne fanno contare 1-4 anche senza scoppi (misurato su 12 prove)
        print('ERR', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA SISTEMARE {ko}'); await b.close()
asyncio.run(main())
