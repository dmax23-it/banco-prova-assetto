import os, sys, json, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import ROOT, ROOT_URL
"""L'imitatore calcola gli effetti fuori dal browser: qui si confronta, campione per campione, con quello che fa davvero Chrome.
Uso: .venv/bin/python tests/imita_effetti.py"""
import asyncio
import numpy as np
from playwright.async_api import async_playwright
JS = """async ()=>{ const {PRONTE,CURSORI}=await import('/officina/ricette.js'), {creaCatena}=await import('/officina/effetti.js'), {creaVoce}=await import('/officina/motore.js');
  let z=7; Math.random=()=>{ z=(z*16807)%2147483647; return z/2147483647; };
  const prove=Object.entries(PRONTE).map(([n,r])=>[n,r]); for(let i=0;i<8;i++){ const r={}; for(const s of CURSORI) for(const [k,,a,b,p] of s[2]) r[k]=Math.round((a+(b-a)*Math.random())/p)*p; r.vol=-6; prove.push(['a caso '+i,r]); }
  const out=[]; for(const [nome,r] of prove) for(const gas of [1,0.2]){ const n=48000, oc=new OfflineAudioContext(1,n,48000), b=oc.createBuffer(1,n,48000), s=oc.createBufferSource(); creaVoce(48000)(b.getChannelData(0),r,3500,gas);
    const dentro=Array.from(b.getChannelData(0)), c=creaCatena(oc); c.imposta(r,gas,true); s.buffer=b; s.connect(c.ingresso); c.uscita.connect(oc.destination); s.start(); out.push({nome,r,gas,dentro,fuori:Array.from((await oc.startRendering()).getChannelData(0))}); }
  return out; }"""
NODE = """import './imita/browser.js'; import { creaCatena } from './officina/effetti.js'; import fs from 'fs';
  const P=JSON.parse(fs.readFileSync(process.argv[1],'utf8')), R=[]; for(const p of P){ const oc=new OfflineAudioContext(1,48000,48000), b=oc.createBuffer(1,48000), s=oc.createBufferSource(); b.copyToChannel(p.dentro); const c=creaCatena(oc); c.imposta(p.r,p.gas,true); s.buffer=b; s.connect(c.ingresso); c.uscita.connect(oc.destination); R.push(Array.from((await oc.startRendering()).getChannelData(0))); }
  process.stdout.write(JSON.stringify(R));"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); await pg.goto(ROOT_URL + 'officina/'); casi = await pg.evaluate(JS); await b.close()
    f = os.path.join(ROOT, 'tests', 'output', 'imita_effetti.json'); json.dump(casi, open(f, 'w'))
    miei = json.loads(subprocess.run(['node', '--input-type=module', '-e', NODE, f], cwd=ROOT, capture_output=True, text=True, check=True).stdout); os.remove(f); male = []
    H = np.hanning(8192)
    for c, m in zip(casi, miei):
        x, y = np.array(c['fuori'])[16000:], np.array(m)[16000:]
        best = max(range(-600, 601), key=lambda d: float((x[700:-700] * np.roll(y, d)[700:-700]).sum())); z = np.roll(y, best)
        err = 10 * np.log10(((x - z)[700:-700] ** 2).mean() / (x[700:-700] ** 2).mean() + 1e-12)
        S = lambda v: np.array([10 * np.log10(sum((abs(np.fft.rfft(v[k:k + 8192] * H)) ** 2)[int(a / 5.86):int(b_ / 5.86)].sum() for k in range(0, 22000, 4096)) + 1e-9) for a, b_ in [(40, 160), (160, 640), (640, 2500), (2500, 9000)]])
        d = S(x) - S(y); ok = abs(d).max() < 1 and err < -20; male += [] if ok else [c['nome']]
        print('ok ' if ok else 'NO ', f"{c['nome']:20s} gas {c['gas']:.1f}  errore {err:6.1f} dB  ritardo {best:3d}  bande", d.round(2))
    print('RISULTATO:', 'DA SISTEMARE ' + str(male) if male else 'A POSTO')
asyncio.run(main())
