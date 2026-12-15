/* =====================================================================
   CAMPIONE: un pezzetto di suono a giri e gas fissi che si può ripetere all'infinito senza che si senta la giunzione, e il file WAV.
   ===================================================================== */
import { creaVoce } from './motore.js';
import { creaCatena } from './effetti.js';
export const SR=48000;

/* Due accorgimenti per la giunzione:
   1. il campione contiene un numero INTERO di cicli del motore (un ciclo = due giri = tutti i cilindri hanno scoppiato): la fine ricade nel punto dell'inizio;
   2. soffio e tremolio sono casuali e non si ripetono mai uguali: la coda in più sfuma dentro l'inizio.
   Tutti i campioni partono dallo stesso punto del ciclo: così nel gioco due campioni vicini si potranno mescolare a tempo. */
export async function creaCampione(r,giri,gas,secondi=1){
  const cicli=Math.max(1,Math.round(secondi*giri/120)), L=Math.round(cicli*120*SR/giri), veri=cicli*120*SR/L;
  const ciclo=L/cicli, W=Math.round(Math.ceil(1.5*SR/ciclo)*ciclo), X=Math.min(Math.round(0.15*SR),L>>1);   // W: un secondo e mezzo buttato via, finché tubi ed effetti sono a regime
  const n=W+L+X, oc=new OfflineAudioContext(1,n,SR), b=oc.createBuffer(1,n,SR), s=oc.createBufferSource();
  creaVoce(SR)(b.getChannelData(0),r,veri,gas);
  const c=creaCatena(oc); c.imposta(r,gas,true); s.buffer=b; s.connect(c.ingresso); c.uscita.connect(oc.destination); s.start();
  const x=(await oc.startRendering()).getChannelData(0), dati=new Float32Array(L);
  /* somiglianza tra inizio e coda: 1 = uguali, 0 = niente in comune. Due suoni diversi mescolati a metà perdono volume (fino al 30%): a ogni giro
     il campione pulserebbe. Dalla somiglianza si ricava di quanto rialzare la sfumatura */
  let ab=0, aa=0, bb=0; for(let i=0;i<X;i++){ const p=x[W+i], q=x[W+L+i]; ab+=p*q; aa+=p*p; bb+=q*q; } const so=Math.max(0,ab/Math.sqrt(aa*bb||1));
  for(let i=0;i<L;i++){ const a=i<X?i/X:1, b=1-a; dati[i]=b>0?(x[W+i]*a+x[W+L+i]*b)/Math.sqrt(a*a+b*b+2*a*b*so):x[W+i]; }
  let picco=0; for(const v of dati) picco=Math.max(picco,Math.abs(v));
  const scala=picco>0.98?0.98/picco:1; if(scala<1) for(let i=0;i<L;i++) dati[i]*=scala;   // un file non può superare 1: meglio abbassare tutto che tagliare le creste
  return { dati, cicli, giri:veri, gas, picco, scala };
}

/* WAV mono a 24 bit: più margine del 16 per chi ci lavora sopra in un altro programma. Il blocco "smpl" dice ai campionatori dove ripetere */
export function scriviWav(dati){
  const n=dati.length, byte=n*3, pari=byte+(byte&1), v=new DataView(new ArrayBuffer(44+pari+68));
  const t=(p,s)=>{ for(let i=0;i<4;i++) v.setUint8(p+i,s.charCodeAt(i)); }, u=(p,x)=>v.setUint32(p,x,true);
  t(0,'RIFF'); u(4,v.byteLength-8); t(8,'WAVE'); t(12,'fmt '); u(16,16); v.setUint16(20,1,true); v.setUint16(22,1,true); u(24,SR); u(28,SR*3); v.setUint16(32,3,true); v.setUint16(34,24,true);
  t(36,'data'); u(40,byte);
  for(let i=0;i<n;i++){ const x=Math.round(Math.max(-1,Math.min(1,dati[i]))*8388607), p=44+i*3; v.setUint8(p,x&255); v.setUint8(p+1,x>>8&255); v.setUint8(p+2,x>>16&255); }
  const q=44+pari; t(q,'smpl'); u(q+4,60); u(q+16,Math.round(1e9/SR)); u(q+20,60); u(q+36,1); u(q+52,0); u(q+56,n-1);
  return new Blob([v.buffer],{type:'audio/wav'});
}
