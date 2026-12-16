import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""Salto col gas aperto: i giri devono schizzare al limitatore mentre le ruote sono in aria, scoppiettare ~13 volte al secondo (il ritmo balla apposta) e tornare giù all'atterraggio."""
import asyncio, wave, numpy as np
from playwright.async_api import async_playwright
JS = """([kmh,gas,drive])=>{ const S=__sim,c=S.car; S.P.drive=drive; S.setMode('pista'); const i=70,v=kmh/3.6; Object.assign(c,{x:S.CL[i][0],y:S.CL[i][1],h:Math.atan2(S.TAN[i][1],S.TAN[i][0])}); c.vx=S.TAN[i][0]*v; c.vy=S.TAN[i][1]*v;
  const x=[],g=[]; let volo=0,lim=0; for(let f=0;f<240;f++){ for(const k in S.input) S.input[k]=0; S.input.gas=gas; for(let s=0;s<4;s++) S.step(1/240); S.audioFrame(1/60);
    volo+=c.air?1/60:0; lim+=S.AE.lim/60; g.push([+(f/60).toFixed(2),Math.round(S.rpmTest()),c.air?1:0,S.AE.lim]); const u=new Float32Array(800); S.AU.node.onaudioprocess({outputBuffer:{getChannelData:()=>u}}); x.push(...u); } return {x,g,volo,lim}; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); pg = await b.new_page(); errs = []; ko = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script('window.__freeze=true'); await pg.goto(PAGE); await pg.wait_for_function('()=>!!window.__sim'); await pg.evaluate("()=>{__sim.cambiaPista('dossi'); __sim.audioToggle(true); __sim.rpmTest=()=>__sim.stato.rpm}"); await pg.wait_for_timeout(400)
        sr = await pg.evaluate('()=>{__sim.AU.node.disconnect(); return __sim.AU.ctx.sampleRate}')
        for kmh, gas, tr in [(80, 1, 'rwd'), (120, 1, 'rwd'), (120, 1, 'fwd'), (120, .5, 'rwd'), (120, 0, 'rwd')]:
            r = await pg.evaluate(JS, [kmh, gas, tr]); x = np.array(r['x']); lim = [g[0] for g in r['g'] if g[3]]; colpi = 0
            if lim:
                a = x[int(lim[0]*sr):int(lim[-1]*sr)+800]; e = np.sqrt(np.convolve(a**2, np.hanning(1600)/800, 'same'))[800:-800]   # finestra di 33 ms: ignora i singoli cilindri
                f = np.abs(np.fft.rfft((e-e.mean())*np.hanning(len(e)), 2**17)); q = np.fft.rfftfreq(2**17, 1/sr); m = (q > 5) & (q < 40); colpi = round(float(q[m][np.argmax(f[m])]), 1); prof = e.max()/max(1e-6, np.percentile(e, 10))
            print(f"{kmh} km/h gas {gas} {tr}: in volo {r['volo']:.2f} s, al limitatore {r['lim']:.2f} s, ritmo {colpi} colpi/s{f' (pieni/vuoti × {prof:.1f})' if lim else ''}, giri max {max(g[1] for g in r['g'])}, a fine prova {r['g'][-1][1]}, picco audio {abs(x).max():.2f}")
            if gas == 1 and (r['lim'] < .2 or not 10 < colpi < 16): ko.append((kmh, tr))
            if gas == 0 and r['lim']: ko.append('senza gas')
            if kmh == 120 and gas == 1 and tr == 'rwd':
                w = wave.open(os.path.join(OUT, 'limitatore.wav'), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(int(sr)); w.writeframes((np.clip(x, -1, 1)*32767).astype(np.int16).tobytes()); w.close()
        print('ERR', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA SISTEMARE {ko}'); await b.close()
asyncio.run(main())
