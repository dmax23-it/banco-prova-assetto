/* =====================================================================
   CONTAGIRI A ORECCHIO: trova i giri in ogni istante della registrazione. Gli serve sapere i cilindri e più o meno dove cercare.
   Un motore è un pettine di note a distanza regolare: si prova ogni numero di giri e vince quello i cui denti cadono sulle note vere.
   Poi si sceglie il percorso più liscio (i giri non saltano), così un istante confuso non rovina tutto.
   ===================================================================== */
import { SR, fft, hann, aPasso, puntiCiclo } from './misura.js';
/* capi = [{t,g},…] giri a certi istanti, se chi registra li sa (minimo due: inizio e fine): tolgono di mezzo l'errore tipico, scambiare un motore per un altro che gira alla metà o ai tre quarti */
export function trovaGiri(x,cil,min,max,capi=null){
  const largo=max/min>1.5, W=largo?6144:12288, N=32768, hop=1200, H=hann(W), passo=0.002, nG=Math.max(2,Math.ceil(Math.log(max/min)/passo)+1), G=Array.from({length:nG},(_,i)=>min*Math.exp(i*passo)), T=Math.max(1,Math.floor((x.length-W)/hop)+1), voti=[];
  const L=new Float32Array(6000), S=new Float64Array(6001), re=new Float64Array(N), im=new Float64Array(N);
  for(let t=0;t<T;t++){ re.fill(0); im.fill(0); for(let i=0;i<W;i++) re[i]=(x[t*hop+i]||0)*H[i]; fft(re,im); for(let i=0;i<6000;i++) L[i]=10*Math.log10(re[i]**2+im[i]**2+1e-9);
    for(let i=0;i<6000;i++) S[i+1]=S[i]+L[i]; const at=f=>{ const b=f*N/SR; if(b>5900) return 0; const i=b|0, v=L[i]+(L[i+1]-L[i])*(b-i), r=Math.max(20,b*0.15)|0, a=Math.max(0,i-r), z=Math.min(6000,i+r); return Math.max(-12,Math.min(20,v-(S[z]-S[a])/(z-a))); };
    const v=new Float32Array(nG); for(let g=0;g<nG;g++){ const f=G[g]/120; let s=0; for(let k=1;k<=10;k++) s+=(at(k*cil*f)-0.35*at((k-0.5)*cil*f)-0.2*at((k-0.25)*cil*f))/Math.sqrt(k); for(let k=1;k<=4*cil;k++) s+=0.8*(at(k*f)-at((k-0.5)*f))/cil; v[g]=s; } voti.push(v); }
  /* percorso migliore: salire di 1 gradino (0,2%) ogni 25 ms costa poco, di più costa sempre di più. Massimo 6% ogni 25 ms */
  const mx=largo?30:4; const lega=(v,c)=>{ for(let g=0;g<nG;g++) v[g]-=400*Math.max(0,Math.abs(Math.log(G[g]/c.g))-0.08); }; if(capi) for(const c of capi) lega(voti[Math.max(0,Math.min(T-1,Math.round((c.t*SR-W/2)/hop)))],c);
  /* in mezzo: una salita vera può essere più rapida all'inizio o alla fine, ma non si allontana più di tanto dalla linea dritta, e non torna indietro */
  const primo=capi?.[0], ultimo=capi?.at(-1), crescono=capi&&capi.every((c,i)=>!i||c.g>capi[i-1].g), calano=capi&&capi.every((c,i)=>!i||c.g<capi[i-1].g);
  const verso=crescono?1:calano?-1:0, att=verso?Math.log(ultimo.g/primo.g)/T/passo:0, gioco=capi&&capi.length>2?0.2:0.3;
  if(capi) for(let t=0;t<T;t++){ const s=(t*hop+W/2)/SR; let i=0; while(i<capi.length-2&&s>capi[i+1].t) i++; const A=capi[i], B=capi[i+1], u=Math.max(0,Math.min(1,(s-A.t)/(B.t-A.t||1))), c=Math.log(A.g+(B.g-A.g)*u); for(let g=0;g<nG;g++) voti[t][g]-=200*Math.max(0,Math.abs(Math.log(G[g])-c)-gioco); }
  const cost=verso?0.8:largo?0.15:1.5; let p=voti[0].slice(); const da=[]; for(let t=1;t<T;t++){ const q=new Float32Array(nG), d=new Int16Array(nG); for(let g=0;g<nG;g++){ let b=-1e9,w=g; for(let j=Math.max(0,g-mx);j<=Math.min(nG-1,g+mx);j++){ if(verso&&(g-j)*verso<-1) continue; const c=p[j]-cost*Math.abs(g-j-att); if(c>b){ b=c; w=j; } } q[g]=b+voti[t][g]; d[g]=w; } da.push(d); p=q; }
  let g=p.indexOf(Math.max(...p)); const tr=new Float64Array(T); let sicuro=0; for(let t=T-1;t>=0;t--){ tr[t]=G[g]; sicuro+=voti[t][g]/T; if(t>0) g=da[t-1][g]; }
  const R=largo?2:6, li=tr.map((_,i)=>{ let s=0,n=0; for(let j=Math.max(0,i-R);j<=Math.min(T-1,i+R);j++){ s+=tr[j]; n++; } return s/n; });
  return { valori:li, hop:hop/SR, inizio:W/2/SR, sicuro };
}
export const leggiGiri=tr=>t=>{ const u=Math.max(0,Math.min(tr.valori.length-1,(t-tr.inizio)/tr.hop)), i=Math.min(tr.valori.length-2,Math.floor(u)); return tr.valori.length<2?tr.valori[0]:tr.valori[i]+(tr.valori[i+1]-tr.valori[i])*(u-i); };
/* ritocco fine su un pezzo: si prova a spostare e inclinare la curva dei giri finché le note sono più nitide possibile rispetto al fruscio che hanno in mezzo */
export function affina(x,giri,cil){ const D=x.length/SR, M=puntiCiclo(giri(D/2));
  const voto=(s,p)=>{ const y=aPasso(x,t=>giri(t)*(1+s+p*(t/D-0.5)),M), c=Math.floor(y.length/M), n=c*M; let N=1; while(N<n) N*=2; N*=2; const R=new Float64Array(N), I=new Float64Array(N), H=hann(n); for(let i=0;i<n;i++) R[i]=y[i]*H[i]; fft(R,I);
    const P=o=>{ const j=Math.round(o*N/M); return 10*Math.log10(R[j-1]**2+I[j-1]**2+R[j]**2+I[j]**2+R[j+1]**2+I[j+1]**2+1e-9); }; let v=0; for(let k=1;k<=6*cil&&k<M/3;k++) v+=Math.max(0,P(k)-(P(k-0.5)+P(k-0.35)+P(k+0.35)+P(k+0.5))/4)*(k%cil?0.5:1.5); return v; };
  let s=0,p=0,b=voto(0,0); for(let u=-0.012;u<=0.0121;u+=0.001){ const v=voto(u,0); if(v>b){ b=v; s=u; } }
  for(const e of [0.002,0.0008,0.0003]) for(let r=0;r<6;r++){ let q=0; for(const [ds,dp] of [[e,0],[-e,0],[0,3*e],[0,-3*e]]){ const v=voto(s+ds,p+dp); if(v>b+1e-6){ b=v; s+=ds; p+=dp; q=1; } } if(!q) break; }
  return { giri:t=>giri(t)*(1+s+p*(t/D-0.5)), scarto:s }; }
