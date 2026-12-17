import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, ROOT_URL, INDEX, OUT
import asyncio, sys, numpy as np, wave
from playwright.async_api import async_playwright
FILE=sys.argv[1] if len(sys.argv)>1 else 'index.html'; PIPE=int(sys.argv[2]) if len(sys.argv)>2 else 128; MUTE=sys.argv[3] if len(sys.argv)>3 else ''; CLR=float(sys.argv[4]) if len(sys.argv)>4 else 0.25   # altezza da terra (m): 0.10 = tanti colpi sotto l'auto
PISTA=os.environ.get('BANCO_PISTA','')       # un'altra pista, per sentire i fondi: BANCO_PISTA=guadi (acqua, terra, pavé) con BANCO_SECONDI=80 fa quasi un giro
SECONDI=int(os.environ.get('BANCO_SECONDI','25'))
MOTORE=os.environ.get('BANCO_MOTORE','phys')     # phys = motore fisico; gioco, quattro, sei = motore a campioni con quella serie
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(ROOT_URL+FILE); await pg.wait_for_timeout(600)
        data=await pg.evaluate("""async ([PIPE,MUTE,CLR,MOTORE,PISTA,SECONDI])=>{ window.__freeze=true; const S=__sim; if(PISTA) S.cambiaPista(PISTA); S.P.clr=S.P.travF=S.P.travR=CLR; S.P.bsLF=S.P.bsLR=0.28*CLR; S.AE.pipe=PIPE; S.AE.engine=MOTORE==='phys'?'phys':'camp'; S.AE.cyl=4;
          if(!S.AU.ctx){ S.audioToggle(true); await new Promise(r=>setTimeout(r,300)); }
          if(MOTORE!=='phys') await (await import('./js/audio.js')).caricaSerie(MOTORE);
          for(let k=0;k<100&&!S.AU.node;k++) await new Promise(r=>setTimeout(r,100));      /* dopo un cambio pista l'audio parte più tardi */
          const node=S.AU.node, sr=S.AU.ctx.sampleRate, BL=2048, out=[];
          const RL=S.RL,N=S.N,V=S.VPROF; let idx=null;
          for(let blk=0; blk<Math.round(SECONDI*sr/BL); blk++){
            const steps=Math.round(BL/sr*240);
            for(let n=0;n<steps;n++){ const c=S.car, sp=Math.hypot(c.vx,c.vy);
              let bi=0,bd=1e9; const st=idx??0, w=idx==null?N:40;
              for(let k=-w;k<=w;k++){const i=((st+k)%N+N)%N; const d=(RL[i][0]-c.x)**2+(RL[i][1]-c.y)**2; if(d<bd){bd=d;bi=i;}} idx=bi;
              const la=(idx+Math.round(6+sp*0.6))%N; const vh=sp>2?Math.atan2(c.vy,c.vx):c.h;
              let err=Math.atan2(RL[la][1]-c.y,RL[la][0]-c.x)-vh; while(err>Math.PI)err-=2*Math.PI; while(err<-Math.PI)err+=2*Math.PI;
              let beta=vh-c.h; while(beta>Math.PI)beta-=2*Math.PI; while(beta<-Math.PI)beta+=2*Math.PI;
              const st2=Math.max(-1,Math.min(1,(err+beta)/(0.55/(1+sp/S.P.steerFade)))); const dv=V[(idx+3)%N]-sp;
              S.input.left=Math.max(0,st2); S.input.right=Math.max(0,-st2); S.input.gas=dv>0?Math.min(Math.abs(beta)>0.08?0.2:1,dv*0.5):0; S.input.brake=dv<-0.5?Math.min(1,-dv*0.4):0;
              S.step(1/240); }
            S.audioFrame(BL/sr); for(const k of MUTE.split(',').filter(Boolean)){ if(k==='engine') S.AE.engine='none'; else S.AE[k]=0; }
            if(S.gear!==window.__g){ (window.__gt=window.__gt||[]).push([blk*BL/sr,S.gear]); window.__g=S.gear; }
            const buf=new Float32Array(BL); node.onaudioprocess({outputBuffer:{getChannelData:()=>buf}}); for(const v of buf) out.push(v); for(const o of S.tel.out) if(o.Fz>1) (window.__fondi=window.__fondi||{})[o.terr]=1;
          }
          return {sr, x:out, gt:window.__gt||[], fondi:Object.keys(window.__fondi)};
        }""", [PIPE,MUTE,CLR,MOTORE,PISTA,SECONDI])
        x=np.array(data['x'],dtype=np.float32); sr=data['sr']
        with wave.open(os.path.join(OUT,f'render_{PIPE}.wav'),'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(int(sr)); w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes())
        picco=float(np.abs(x).max()); oltre=float((np.abs(x)>0.8).mean()*100)
        x=x*(0.225/max(1e-6,float(x.std())))      # stesso volume medio del mix di dicembre 2026: la soglia dei clic non dipende dal volume
        d2=np.abs(x[2:]-2*x[1:-1]+x[:-2]); win=256
        rms=np.sqrt(np.convolve(d2**2,np.ones(win)/win,'same'))+1e-6
        spikes=np.where((d2>8*rms)&(d2>0.08))[0]
        # raggruppa
        ev=[]; 
        for s in spikes:
            if not ev or s-ev[-1]>200: ev.append(s)
        atb=sum(1 for s in ev if min(s%2048,2048-s%2048)<4)
        print(FILE,MUTE or 'tutto','pipe',PIPE,'sr',sr,'durata',round(len(x)/sr,1),'s  picco',round(picco,3),'oltre 0,8:',round(oltre,3),'%','clic',len(ev),'di cui al confine dei blocchi',atb, 'tempi', [round(s/sr,2) for s in ev[:15]])
        print('fondi toccati',data['fondi']); print('cambi',[(round(t,2),g) for t,g in data['gt']][:40]); np.save(os.path.join(OUT,os.path.join(OUT,'clicks.npy')),np.array(ev)); print('ERR',errs); await b.close()
asyncio.run(main())
