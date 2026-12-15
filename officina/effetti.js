/* =====================================================================
   EFFETTI: il suono del motore passa in fila da equalizzatore → risonanza → grinta → taglio degli acuti → compressore → volume.
   La stessa catena serve per l'ascolto e per l'esportazione: quello che senti è quello che finisce nel file.
   L'eco manca apposta: dentro un campione cambierebbe tono insieme ai giri. Va aggiunta nel gioco.
   ===================================================================== */
const GRINTA=8;                                    // la curva copre segnali fino a ±8
/* curva che schiaccia le creste: aggiunge armoniche, come un amplificatore tirato. Il piccolo scarto la rende asimmetrica: più calda */
const curva=(()=>{ const n=16385, c=new Float32Array(n), s=0.2; for(let i=0;i<n;i++) c[i]=Math.tanh((i/(n-1)*2-1)*GRINTA+s)-Math.tanh(s); return c; })();

export function creaCatena(ctx){
  const filtro=(type,f,q)=>{ const b=ctx.createBiquadFilter(); b.type=type; b.frequency.value=f; if(q) b.Q.value=q; return b; };
  const bassi=filtro('lowshelf',140), medi=filtro('peaking',900,0.7), alti=filtro('highshelf',3500), ris=filtro('peaking',300,3),
        pre=ctx.createGain(), sh=ctx.createWaveShaper(), post=ctx.createGain(), zero=filtro('highpass',20), taglio=filtro('lowpass',8000,0.7),
        comp=ctx.createDynamicsCompressor(), vol=ctx.createGain();
  sh.curve=curva; sh.oversample='4x';              // a 4 volte la frequenza: le armoniche nuove non si ripiegano in fischi
  comp.attack.value=0.005; comp.release.value=0.12; comp.knee.value=12;
  const fila=[bassi,medi,alti,ris,pre,sh,post,zero,taglio,comp,vol];
  fila.reduce((a,b)=>(a.connect(b),b));
  return { ingresso:bassi, uscita:vol,
    /* subito=true per l'esportazione: i valori sono già quelli finali al primo campione */
    imposta(r,gas,subito){
      const m=(p,v)=>subito?p.setValueAtTime(v,0):p.setTargetAtTime(v,ctx.currentTime,0.03);
      m(bassi.gain,r.bassi); m(medi.gain,r.medi); m(alti.gain,r.alti);
      m(ris.frequency,r.risF); m(ris.gain,r.risG); m(ris.Q,r.risQ);
      const k=0.1*Math.pow(80,r.grinta/100);       // da 0,1 (in pratica una retta: non tocca nulla) a 8
      m(pre.gain,k/GRINTA); m(post.gain,0.4/Math.tanh(0.4*k));   // compensa il volume: la grinta cambia il timbro, non solo quanto è forte
      m(taglio.frequency,r.taglio*(1-r.chiudi/100*(1-gas)));      // senza gas il suono si chiude
      const c=r.comp/100; m(comp.threshold,-30*c); m(comp.ratio,1+5*c);
      m(vol.gain,Math.pow(10,r.vol/20));
    } };
}
