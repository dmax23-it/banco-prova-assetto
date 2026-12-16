"""Motori degli avversari: si sentono dal lato giusto, il Doppler è quello vero, niente clic, picchi sotto controllo, quanto costano.

Uso:  .venv/bin/python tests/audio_rivali.py [pista=originale] [secondi=40]      → tests/output/gara_audio.wav (stereo, tuo motore compreso) e rivali_audio.wav
"""
import os, sys, wave
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
import asyncio, numpy as np
from playwright.async_api import async_playwright
PISTA=sys.argv[1] if len(sys.argv)>1 else 'originale'; SEC=float(sys.argv[2]) if len(sys.argv)>2 else 40
male=[]
def dice(nome,ok,x=''): print('ok  ' if ok else 'NO  ',nome,x); ok or male.append(nome)
PRE="""async p=>{ window.__freeze=true; const S=__sim; if(S.pista!==p) S.cambiaPista(p); S.setView('2d'); if(!S.AU.ctx) S.audioToggle(true); await new Promise(r=>setTimeout(r,500));
  S.avviaGara({seme:3,giri:9,anchIo:{...S.PILOTI[6]}}); S.inviaAudio(); for(let i=0;i<80&&!S.AU.rivSerie;i++) await new Promise(r=>setTimeout(r,50));
  window.__pezzo=(B,riv)=>{ const a=new Float32Array(B), b=new Float32Array(B); riv.onaudioprocess({outputBuffer:{getChannelData:i=>i?b:a}}); return [a,b]; }; return !!S.AU.rivSerie; }"""
GARA="""sec=>{ const S=__sim, sr=S.AU.ctx.sampleRate, B=800, out={sr,io:[],sx:[],dx:[],ms:0,vicine:[],dist:[]};
  for(let k=0;k<sec*sr/B;k++){ for(let n=0;n<B/sr*240;n++) S.passoGara(1/240); S.audioFrame(B/sr); S.inviaAudio(); const io=new Float32Array(B); S.AU.node.onaudioprocess({outputBuffer:{getChannelData:()=>io}});
    const t=performance.now(), [a,b]=__pezzo(B,S.AU.riv); out.ms+=performance.now()-t; out.io.push(...io); out.sx.push(...a); out.dx.push(...b); out.vicine.push(S.AU.rivAuto.length); out.dist.push(Math.min(...S.gara.auto.slice(1).map(A=>Math.hypot(A.car.x-S.car.x,A.car.y-S.car.y)))); } return out; }"""
# prova a tavolino: tu fermo, un avversario ti passa a 4 m di lato da sinistra a destra, velocità v, giri fissi
PASSA="""v=>{ const S=__sim, sr=S.AU.ctx.sampleRate, B=800, A=S.gara.auto[1], o={sr,sx:[],dx:[]}; for(const [i,X] of S.gara.auto.entries()) if(i>1){ X.car.x=1e5; X.car.y=1e5; } Object.assign(S.car,{vx:0,vy:0});
  for(let k=0;k<4*sr/B;k++){ const t=k*B/sr-2; Object.assign(A.car,{x:S.car.x+v*t,y:S.car.y+4,vx:v,vy:0}); A.mot.tras.giri=5000; A.mot.tras.cambia=0; A.input.gas=1; S.inviaAudio(); const [a,b]=__pezzo(B,S.AU.riv); o.sx.push(...a); o.dx.push(...b); } return o; }"""
def clic(x):
    x=x*(0.225/max(1e-6,float(x.std()))); d2=np.abs(x[2:]-2*x[1:-1]+x[:-2]); rms=np.sqrt(np.convolve(d2**2,np.ones(256)/256,'same'))+1e-6; s=np.where((d2>8*rms)&(d2>.08))[0]; return int(len(s) and 1+np.sum(np.diff(s)>200))
def tono(x,y,sr):      # di quanto il suono x è più acuto di y: faccio scorrere i due spettri uno sull'altro (in scala logaritmica) finché combaciano. Una nota sola ingannerebbe: si aggancia un'armonica per l'altra
    lf=np.linspace(np.log(80),np.log(2500),24000); S=[]
    for z in (x,y): X=np.abs(np.fft.rfft(z*np.hanning(len(z)),1<<18)); q=np.log(1e-9+np.interp(np.exp(lf),np.fft.rfftfreq(1<<18,1/sr),X)); S.append(q-np.convolve(q,np.ones(1500)/1500,'same'))
    m=2500; c=[np.dot(S[0][m+k:-m+k or None],S[1][m:-m]) for k in range(-m+1,m)]; return float(np.exp((np.argmax(c)-m+1)*(lf[1]-lf[0])))
def salva(n,a,b,sr):
    with wave.open(os.path.join(OUT,n),'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(int(sr)); w.writeframes((np.clip(np.stack([a,b],1),-1,1)*32767).astype('<i2').tobytes())
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); g=await b.new_page(); errs=[]; g.on('pageerror',lambda e: errs.append(str(e)))
        await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); dice('campioni caricati',await g.evaluate(PRE,PISTA))
        r=await g.evaluate(GARA,SEC); sr=r['sr']; io,sx,dx=(np.array(r[k],dtype=np.float32) for k in ('io','sx','dx')); salva('gara_audio.wav',io+sx,io+dx,sr); salva('rivali_audio.wav',sx,dx,sr)
        e=lambda x: 20*np.log10(max(1e-6,float(np.sqrt(np.mean(x**2))))); B=800; D=np.repeat(r['dist'],B)[:len(io)]; R=np.sqrt((sx**2+dx**2)/2)
        for a,z in ((0,6),(6,12),(12,25),(25,50)):
            q=(D>=a)&(D<z)
            if q.sum()>sr/2: print(f'     la più vicina a {a}-{z} m ({q.sum()/sr:.0f} s): avversari {e(R[q])-e(io[q]):+.1f} dB rispetto al tuo motore')
        dice('niente clic',clic(sx)<=2 and clic(dx)<=2,(clic(sx),clic(dx),'il tuo da solo',clic(io))); dice('picco avversari sotto 0,35',max(abs(sx).max(),abs(dx).max())<=.35,round(float(max(abs(sx).max(),abs(dx).max())),3)); tot=max(abs(io+sx).max(),abs(io+dx).max()); dice('picco totale sotto 1',tot<1,round(float(tot),3))
        print(f"     costo: {r['ms']/(SEC*1000)*100:.2f}% di un core, auto sonore in media {np.mean(r['vicine']):.1f}")
        for v in (15,28):
            q=await g.evaluate(PASSA,v); a,c=np.array(q['sx']),np.array(q['dx']); n=int(sr*.5); r_=tono((a+c)[int(sr*.6):int(sr*.6)+n],(a+c)[int(sr*2.9):int(sr*2.9)+n],sr); vero=(1+v/343)/(1-v/343)
            dice(f'Doppler a {v*3.6:.0f} km/h',abs(r_/vero-1)<.02,f'prima/dopo {r_:.3f}, quello vero {vero:.3f}')
            h=lambda x,t: float(np.sqrt(np.mean(x[int(sr*t):int(sr*(t+.3))]**2))); dice('  arriva da sinistra, va via a destra',h(a,1)>1.5*h(c,1) and h(c,2.6)>1.5*h(a,2.6)); dice('  più forte quando è vicino',h(a+c,1.85)>2*h(a+c,.3))
        await g.evaluate("()=>{ __sim.AU.rivali=0; __sim.inviaAudio(); }"); dice('volume a zero: nessuna auto suona',await g.evaluate('()=>__sim.AU.rivAuto.length===0'))
        print('ERR',errs); print('RISULTATO:','A POSTO' if not male and not errs else male); await b.close()
asyncio.run(main())
