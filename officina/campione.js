/* =====================================================================
   CAMPIONE: un pezzetto di suono a giri e gas fissi che si può ripetere all'infinito senza che si senta la giunzione, e il file WAV.
   ===================================================================== */
import { creaVoce, creaScoppio } from './motore.js';
import { creaCatena } from './effetti.js';
export const SR=48000;

/* Due accorgimenti per la giunzione:
   1. il campione contiene un numero INTERO di cicli del motore (un ciclo = due giri = tutti i cilindri hanno scoppiato): la fine ricade nel punto dell'inizio;
   2. soffio e tremolio sono casuali e non si ripetono mai uguali: la coda in più sfuma dentro l'inizio.
   Tutti i campioni partono dallo stesso punto del ciclo: così nel gioco due campioni vicini si potranno mescolare a tempo. */
export async function creaCampione(r,giri,gas,secondi=1,grezzo=false){   // grezzo = non abbassare se supera 1: in una serie il volume si regola uguale per tutti i pezzi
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
  const scala=!grezzo&&picco>0.98?0.98/picco:1; if(scala<1) for(let i=0;i<L;i++) dati[i]*=scala;   // un file non può superare 1: meglio abbassare tutto che tagliare le creste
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

/* =====================================================================
   SERIE: tutti i campioni che servono al gioco per un motore, in UN file solo. Pezzi a giri crescenti, ognuno a gas chiuso e a gas aperto.
   ===================================================================== */
/* Gradini in proporzione (ognuno ~15% più del precedente), non ogni 500 giri: da 1000 a 1500 il suono andrebbe accelerato del 50%, da 11500 a 12000 del 4%.
   Così la deformazione massima è la stessa dappertutto: metà gradino, il 7% */
export const GIRI_SERIE=Array.from({length:20},(_,i)=>Math.round(900*Math.pow(12000/900,i/19)/10)*10);

/* il ciclo medio del campione, ridotto a 512 punti: serve a confrontare campioni con giri diversi */
const PT=512;
function cicloMedio(c){ const m=new Float32Array(PT), k=c.dati.length/c.cicli; for(let j=0;j<c.cicli;j++) for(let i=0;i<PT;i++) m[i]+=c.dati[Math.floor((j+i/PT)*k)]; return m; }
/* Nei tubi l'onda impiega un tempo fisso, quindi a giri diversi lo scoppio si sente in punti diversi del ciclo. Se il gioco mescolasse due campioni così, le onde si
   cancellerebbero a vicenda. Qui giro il campione (è un anello: si può) finché assomiglia il più possibile a quello di riferimento */
function allinea(c,rif){ const m=cicloMedio(c); let best=-Infinity, dove=0;
  for(let s=0;s<PT;s++){ let q=0; for(let i=0;i<PT;i++) q+=rif[i]*m[(i+s)%PT]; if(q>best){ best=q; dove=s; } }
  const L=c.dati.length, g=Math.round(dove/PT*L/c.cicli), d=new Float32Array(L); d.set(c.dati.subarray(g)); d.set(c.dati.subarray(0,g),L-g); c.dati=d; }

/* gli scoppi nello scarico, dal più forte al più debole. Ognuno alzato allo stesso picco: quanto forte suonarlo lo decide il gioco, qui conta il timbro */
export const FORZE=[1,0.9,0.8,0.7,0.6,0.5,0.4,0.3];
export async function creaScoppi(r){ const tutti=[];
  for(const f of FORZE){ const x=creaScoppio(SR,r,f), n=x.length, oc=new OfflineAudioContext(1,n,SR), b=oc.createBuffer(1,n,SR), s=oc.createBufferSource(), c=creaCatena(oc);
    b.copyToChannel(x,0); c.imposta(r,0.6,true); s.buffer=b; s.connect(c.ingresso); c.uscita.connect(oc.destination); s.start();
    const d=(await oc.startRendering()).getChannelData(0); let p=1e-6; for(const v of d) p=Math.max(p,Math.abs(v));
    for(let i=0;i<n;i++) d[i]*=0.9/p*Math.min(1,(n-i)/(0.08*SR)); tutti.push(d); }                       // coda sfumata: il file deve finire a zero, se no fa clic
  return tutti; }

export async function creaSerie(r,nome,secondi=1,avanza=()=>{}){
  const pezzi=[]; let rif=null, picco=0;
  for(const giri of GIRI_SERIE) for(const gas of [1,0]){                   // prima il gas aperto: è il riferimento per quello chiuso e per i giri dopo
    const c=await creaCampione(r,giri,gas,secondi,true); if(rif) allinea(c,rif); if(gas) rif=cicloMedio(c);
    picco=Math.max(picco,c.picco); pezzi.push(c); avanza(pezzi.length,GIRI_SERIE.length*2); }
  const scala=0.9/Math.max(1e-6,picco); let da=0;                          // un solo volume per tutti: le differenze tra giri e tra gas devono restare
  for(const c of pezzi) for(let i=0;i<c.dati.length;i++) c.dati[i]*=scala;
  const info={ versione:1, nome, cil:r.cil, ricetta:r, pezzi:pezzi.map(c=>{ const p={giri:+c.giri.toFixed(3),gas:c.gas,cicli:c.cicli,da,n:c.dati.length}; da+=p.n; return p; }) };
  const scoppi=(await creaScoppi(r)).map(d=>({dati:d})); info.scoppi=scoppi.map(c=>{ const p={da,n:c.dati.length}; da+=p.n; return p; });
  return { info, pezzi, file:scriviSerie(info,[...pezzi,...scoppi],da) };
}
/* WAV a 16 bit: si apre con qualunque programma (senti i giri salire a gradini). L'elenco dei pezzi sta in un blocco in più, "moto", che gli altri programmi saltano */
function scriviSerie(info,pezzi,n){
  let j=new TextEncoder().encode(JSON.stringify(info)); if(j.length&1){ const k=new Uint8Array(j.length+1); k.set(j); k[j.length]=32; j=k; }
  const v=new DataView(new ArrayBuffer(52+j.length+n*2)), t=(p,s)=>{ for(let i=0;i<4;i++) v.setUint8(p+i,s.charCodeAt(i)); }, u=(p,x)=>v.setUint32(p,x,true);
  t(0,'RIFF'); u(4,v.byteLength-8); t(8,'WAVE'); t(12,'fmt '); u(16,16); v.setUint16(20,1,true); v.setUint16(22,1,true); u(24,SR); u(28,SR*2); v.setUint16(32,2,true); v.setUint16(34,16,true);
  t(36,'moto'); u(40,j.length); new Uint8Array(v.buffer).set(j,44); let p=44+j.length; t(p,'data'); u(p+4,n*2); p+=8;
  for(const c of pezzi) for(const x of c.dati){ v.setInt16(p,Math.round(Math.max(-1,Math.min(1,x))*32767),true); p+=2; }
  return new Blob([v.buffer],{type:'audio/wav'});
}
