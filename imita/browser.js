/* =====================================================================
   FINTO BROWSER: i pezzi audio di Chrome che servono a officina/effetti.js e officina/campione.js, rifatti qui per girare senza browser.
   Così l'imitatore usa GLI STESSI file dell'officina, non una copia: cambi un effetto là e cambia anche qui.
   Filtri: formule della specifica Web Audio. Compressore: lo stesso calcolo di Chromium (DynamicsCompressor).
   Quanto è uguale a Chrome lo misura tests/imita_effetti.py
   ===================================================================== */
class Param{ constructor(v){ this.value=v; } setValueAtTime(v){ this.value=v; } setTargetAtTime(v){ this.value=v; } }
class Nodo{ connect(n){ if(n) n.da=this; return n; } }
const dB=x=>x>0?20*Math.log10(x):-1000, lin=d=>Math.pow(10,d/20);

class Guadagno extends Nodo{ constructor(){ super(); this.gain=new Param(1); } fai(x){ const g=this.gain.value; if(g!==1) for(let i=0;i<x.length;i++) x[i]*=g; return x; } }

class Filtro extends Nodo{
  constructor(sr){ super(); this.sr=sr; this.type='lowpass'; this.frequency=new Param(350); this.Q=new Param(1); this.gain=new Param(0); }
  fai(x){
    const G=this.gain.value, t=this.type; if((t==='peaking'||t==='lowshelf'||t==='highshelf')&&G===0) return x;
    const w=2*Math.PI*Math.min(this.frequency.value,this.sr/2)/this.sr, c=Math.cos(w), s=Math.sin(w), A=Math.pow(10,G/40), Q=this.Q.value; let b0,b1,b2,a0,a1,a2;
    if(t==='lowpass'||t==='highpass'){ const al=s/(2*lin(Q)), k=t==='lowpass'?1-c:1+c; b0=b2=k/2; b1=t==='lowpass'?k:-k; a0=1+al; a1=-2*c; a2=1-al; }   // in questi due Q è in dB: lo dice la specifica
    else if(t==='peaking'){ const al=s/(2*Q); b0=1+al*A; b1=a1=-2*c; b2=1-al*A; a0=1+al/A; a2=1-al/A; }
    else { const q=s*Math.SQRT2*Math.sqrt(A), z=t==='lowshelf'?1:-1;
      b0=A*((A+1)-z*(A-1)*c+q); b1=2*z*A*((A-1)-z*(A+1)*c); b2=A*((A+1)-z*(A-1)*c-q); a0=(A+1)+z*(A-1)*c+q; a1=-2*z*((A-1)+z*(A+1)*c); a2=(A+1)+z*(A-1)*c-q; }
    b0/=a0; b1/=a0; b2/=a0; a1/=a0; a2/=a0; let p=0,q=0;
    for(let i=0;i<x.length;i++){ const v=x[i], y=b0*v+p; p=b1*v-a1*y+q; q=b2*v-a2*y; x[i]=y; }
    return x; } }

/* passa-basso a metà banda per raddoppiare e dimezzare la frequenza: i coefficienti pari sono zero, quindi costa poco */
const MB=(()=>{ const N=15, h=[]; for(let k=1;k<=N;k+=2) h.push(Math.sin(Math.PI*k/2)/(Math.PI*k)*(0.54+0.46*Math.cos(Math.PI*k/(N+1)))*2); return h; })();
class Forma extends Nodo{ constructor(){ super(); this.curve=null; this.oversample='none'; }
  fai(x){ const c=this.curve, m=(c.length-1)/2, M=c.length-1, f=v=>{ const p=(v+1)*m; if(p<=0) return c[0]; if(p>=M) return c[M]; const i=p|0; return c[i]+(c[i+1]-c[i])*(p-i); };
    const n=x.length, e=new Float32Array(n), o=new Float32Array(n), K=MB.length;                         // al doppio della frequenza: Chrome va a 4 volte, ma su queste curve morbide la differenza non si misura
    for(let i=0;i<n;i++){ let s=0; for(let k=0;k<K;k++) s+=MB[k]*((i-k>=0?x[i-k]:0)+(i+1+k<n?x[i+1+k]:0)); e[i]=f(x[i]); o[i]=f(s); }
    for(let i=0;i<n;i++){ let s=e[i]; for(let k=0;k<K;k++) s+=MB[k]*((i-1-k>=0?o[i-1-k]:0)+(i+k<n?o[i+k]:0)); x[i]=s/2; }
    return x; } }

class Compressore extends Nodo{
  constructor(sr){ super(); this.sr=sr; this.threshold=new Param(-24); this.knee=new Param(30); this.ratio=new Param(12); this.attack=new Param(0.003); this.release=new Param(0.25); }
  fai(x){
    const sr=this.sr, T=this.threshold.value, KN=this.knee.value, sl=1/this.ratio.value, lt=lin(T), kt=lin(T+KN);
    const curva=(v,k)=>v<lt?v:lt+(1-Math.exp(-k*(v-lt)))/k, pend=(v,k)=>v<lt?1:(dB(curva(v*1.001,k))-dB(curva(v,k)))/(dB(v*1.001)-dB(v));
    let a=0.1,b=10000,k=5; for(let i=0;i<15;i++){ if(pend(kt,k)<sl) b=k; else a=k; k=Math.sqrt(a*b); }
    const yk=dB(curva(kt,k)), sat=v=>v<kt?curva(v,k):lin(yk+sl*(dB(v)-T-KN)), master=Math.pow(1/sat(1),0.6);
    const aF=Math.max(0.001,this.attack.value)*sr, R=this.release.value*sr, sF=0.0025*sr, y1=R*0.09,y2=R*0.16,y3=R*0.42,y4=R*0.98;
    const kA=y1, kB=-1.5788320352845888*y1+2.3305837032074286*y2-0.9141194204840429*y3+0.1623677525612032*y4, kC=0.5334142869106424*y1-1.272736789213631*y2+0.9258856042207512*y3-0.18656310191776226*y4,
          kD=0.08783463138207234*y1-0.1694162967925622*y2+0.08588057951595272*y3-0.00429891410546283*y4, kE=-0.042416883008123074*y1+0.1115693827987602*y2-0.09764676325265872*y3+0.028494263462021576*y4;
    const D=Math.round(0.006*sr), n=x.length, y=new Float32Array(n); let det=0, g=1, maxA=-1, rate=1, des=0;    // D: Chrome ritarda il suono di 6 ms, così il volume scende PRIMA del colpo
    for(let i=0;i<n;i++){
      if(i%32===0){ des=Math.asin(Math.min(1,det))/(Math.PI/2); let d=des>0?dB(g/des):-1;
        if(des>g){ maxA=-1; const q=0.25*(Math.max(-12,Math.min(0,d))+12); rate=lin(5/(kA+q*(kB+q*(kC+q*(kD+q*kE))))); }
        else { if(maxA===-1||maxA<d) maxA=d; rate=1-Math.pow(0.25/Math.max(0.5,maxA),1/aF); } }
      const v=Math.abs(x[i]), at=v<=0.0001?1:sat(v)/v, r=at>det?lin(Math.max(2,-dB(at))/sF)-1:1; det=Math.min(1,det+(at-det)*r);
      g=rate<1?g+(des-g)*rate:Math.min(1,g*rate);
      y[i]=(i>=D?x[i-D]:0)*master*Math.sin(Math.PI/2*g); }
    return y; } }

class Sorgente extends Nodo{ start(){} fai(){ return Float32Array.from(this.buffer.getChannelData(0)); } }
export class OfflineAudioContext{
  constructor(_,n,sr){ this.n=n; this.sampleRate=sr; this.currentTime=0; this.destination=new Nodo(); }
  createBuffer(_,n){ const d=new Float32Array(n); return { getChannelData:()=>d, copyToChannel:x=>d.set(x) }; }
  createBufferSource(){ return new Sorgente(); } createGain(){ return new Guadagno(); } createBiquadFilter(){ return new Filtro(this.sampleRate); }
  createWaveShaper(){ return new Forma(); } createDynamicsCompressor(){ return new Compressore(this.sampleRate); }
  async startRendering(){ const f=[]; for(let n=this.destination.da;n;n=n.da) f.unshift(n); let x; for(const n of f) x=n.fai(x); return { getChannelData:()=>x }; }
}
globalThis.OfflineAudioContext=OfflineAudioContext;

/* caso RIPETIBILE: con lo stesso seme esce sempre lo stesso fruscio. Se no due prove identiche darebbero voti diversi e la ricerca inseguirebbe la fortuna */
let seme=1; export const semina=s=>{ seme=s>>>0||1; };
export const caso=()=>{ seme=(seme+0x6D2B79F5)|0; let t=Math.imul(seme^seme>>>15,1|seme); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
Math.random=caso;
