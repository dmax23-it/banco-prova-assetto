/* =====================================================================
   L'ORECCHIO: trasforma un suono in numeri e dice quanto due suoni sono distanti.
   Non confronta le onde punto per punto: due registrazioni dello stesso motore hanno onde diverse ma suonano uguali. Confronta quattro cose:
   1. bande     quanta energia c'è a ogni altezza, dal grave all'acuto (il timbro)
   2. armoniche quanto è forte ogni nota del motore: la prima è un ciclo intero, la numero "cilindri" è la nota degli scoppi (il carattere)
   3. fruscio   quanta energia c'è TRA una nota e l'altra: aria, vento, scoppi irregolari
   4. pulsazione quanto il volume va su e giù dentro un ciclo: è ciò che fa sentire gli scoppi staccati invece di un tono continuo
   Per 2, 3 e 4 il suono si rilegge "a passo di motore": tanti punti per ogni ciclo invece che per ogni secondo. Così le note stanno ferme anche se i giri salgono.
   ===================================================================== */
export const SR=48000;
const tw=new Map();
export function fft(re,im){ const n=re.length; if(!tw.has(n)){ const c=new Float64Array(n/2), s=new Float64Array(n/2), r=new Uint32Array(n), b=Math.log2(n); for(let i=0;i<n/2;i++){ c[i]=Math.cos(2*Math.PI*i/n); s[i]=-Math.sin(2*Math.PI*i/n); }
    for(let i=1;i<n;i++) r[i]=(r[i>>1]>>1)|((i&1)<<(b-1)); tw.set(n,[c,s,r]); } const [C,S,R]=tw.get(n);
  for(let i=0;i<n;i++){ const j=R[i]; if(j>i){ let t=re[i]; re[i]=re[j]; re[j]=t; t=im[i]; im[i]=im[j]; im[j]=t; } }
  for(let m=2;m<=n;m*=2){ const h=m/2, q=n/m; for(let k=0;k<h;k++){ const c=C[k*q], s=S[k*q]; for(let i=k;i<n;i+=m){ const j=i+h, x=re[j]*c-im[j]*s, y=re[j]*s+im[j]*c; re[j]=re[i]-x; im[j]=im[i]-y; re[i]+=x; im[i]+=y; } } } }
export function ifft(re,im){ fft(im,re); const n=re.length; for(let i=0;i<n;i++){ re[i]/=n; im[i]/=n; } }
const fin=new Map(); export const hann=n=>{ if(!fin.has(n)) fin.set(n,Float64Array.from({length:n},(_,i)=>0.5-0.5*Math.cos(2*Math.PI*i/n))); return fin.get(n); };

/* bande: un terzo d'ottava circa, 40 gradini da 40 Hz a 14 kHz */
export const NB=40, BF=Array.from({length:NB+1},(_,i)=>40*Math.pow(350,i/NB)), BC=BF.slice(0,NB).map((f,i)=>Math.sqrt(f*BF[i+1]));
/* l'orecchio sente poco i gravissimi: curva A, la stessa dei fonometri, dimezzata perché un motore si ascolta forte */
export const pesoA=f=>{ const q=f*f; return 0.5*(20*Math.log10(12194**2*q*q/((q+20.6**2)*Math.sqrt((q+107.7**2)*(q+737.9**2))*(q+12194**2)))+2); };
const PA=BC.map(pesoA);
export const dB=p=>10*Math.log10(p+1e-12);

/* rilegge x a M punti per ciclo. giri(t) in secondi dall'inizio di x; restituisce solo cicli interi */
export function aPasso(x,giri,M,da=0,a=x.length/SR){ const out=[]; let f=0, k=0; const n=Math.min(x.length-1,Math.floor(a*SR));
  for(let i=Math.floor(da*SR);i<n;i++){ const p=giri(i/SR)/120/SR*M; while(k<f+p){ const u=(k-f)/p; out.push(x[i]+(x[i+1]-x[i])*u); k++; } f+=p; }
  return Float64Array.from(out.slice(0,Math.floor(out.length/M)*M)); }
export const puntiCiclo=g=>{ let M=256; while(M*g/120<24000) M*=2; return M; };

export const C8=8;                                           // cicli per finestra: 8 bastano a separare una nota dalla successiva
export function analizza(x,giri,cil){                        // x = pezzo di suono, giri = funzione del tempo
  const N=4096, H=hann(N), bande=new Float64Array(NB), re=new Float64Array(N), im=new Float64Array(N); let q=0;
  for(let o=0;o+N<=x.length;o+=2048){ for(let i=0;i<N;i++){ re[i]=x[o+i]*H[i]; im[i]=0; } fft(re,im); q++;
    for(let b=0;b<NB;b++){ const u=BF[b]*N/SR, v=BF[b+1]*N/SR; let s=0; if(v-u<2){ const c=(u+v)/2, i=Math.floor(c), w=c-i; s=((re[i]**2+im[i]**2)*(1-w)+(re[i+1]**2+im[i+1]**2)*w)*(v-u); } else for(let i=Math.ceil(u);i<v;i++) s+=re[i]**2+im[i]**2; bande[b]+=s; } }
  for(let b=0;b<NB;b++) bande[b]/=q*N*N;
  const medi=giri(x.length/SR/2), M=puntiCiclo(medi), y=aPasso(x,giri,M), F=C8*M, G=hann(F), fc=medi/120, K=Math.min(96,Math.max(2*cil,Math.min(10*cil,Math.floor(6000/fc))));
  const arm=new Float64Array(K), fru=new Float64Array(NB), fn=new Float64Array(NB), R=new Float64Array(F), I=new Float64Array(F), pul=[0,1,2].map(()=>new Float64Array(24)); let w=0;
  for(let o=0;o+F<=y.length;o+=F/4){ for(let i=0;i<F;i++){ R[i]=y[o+i]*G[i]; I[i]=0; } fft(R,I); w++;
    for(let k=1;k<=K;k++){ const c=k*C8; let s=0; for(let j=c-1;j<=c+1;j++) s+=R[j]**2+I[j]**2; arm[k-1]+=s; }
    for(let k=1;(k+0.5)*fc<14000&&(k+1)*C8<F/2;k++){ const b=Math.floor(Math.log((k+0.5)*fc/40)/Math.log(350)*NB); if(b<0) continue; let s=0; for(let j=k*C8+3;j<=k*C8+5;j++) s+=R[j]**2+I[j]**2; fru[b]+=s; fn[b]+=1; }
    /* pulsazione (una finestra sì e una no: è il conto più lento): si tiene una fascia (bassi, medi, acuti), se ne prende il volume istante per istante e si guarda quanto oscilla a 1, 2, 3… volte per ciclo */
    const lim=[[0.3,500],[500,2000],[2000,9000]]; if(w&1) for(let z=0;z<3;z++){ const A=new Float64Array(F), B=new Float64Array(F); for(let j=Math.max(1,Math.ceil(lim[z][0]/fc*C8));j<Math.min(F/2,lim[z][1]/fc*C8);j++){ A[j]=2*R[j]; B[j]=2*I[j]; } ifft(A,B);
      for(let i=0;i<F;i++){ A[i]=Math.hypot(A[i],B[i]); B[i]=0; } fft(A,B); const c=Math.hypot(A[0],B[0])+1e-12; for(let k=1;k<=24;k++) pul[z][k-1]+=Math.hypot(A[k*C8],B[k*C8])/c; } }
  for(let k=0;k<K;k++) arm[k]/=w*F*F; for(let b=0;b<NB;b++) fru[b]=fn[b]?fru[b]/fn[b]/F/F:0; for(const p of pul) for(let k=0;k<24;k++) p[k]/=Math.ceil(w/2);
  return { bande, arm, fru, pul, giri:medi, K };
}

/* A e B = elenchi di analisi degli stessi momenti. gruppo[i] = file di provenienza: dentro un file il volume relativo conta, tra file diversi no (microfoni e distanze cambiano) */
export function distanza(A,B,gruppo,dettagli=false){
  const voti=[]; const n=A.length, off={};
  for(const g of new Set(gruppo)){ let s=0,w=0; for(let i=0;i<n;i++) if(gruppo[i]===g){ const L=A[i].bande.map((p,b)=>dB(p)+PA[b]), top=Math.max(...L); for(let b=0;b<NB;b++){ const u=Math.max(0,1-(top-L[b])/40); s+=u*(dB(A[i].bande[b])-dB(B[i].bande[b])); w+=u; } } off[g]=s/w; }
  let tot=0; for(let i=0;i<n;i++){ const a=A[i], b=B[i], o=off[gruppo[i]], fc=a.giri/120;
    const conf=(p,q,peso,gamma,taglio=30)=>{ let top=-200; for(let k=0;k<p.length;k++) top=Math.max(top,dB(p[k])+peso(k)); let s=0,w=0; const d=[]; for(let k=0;k<p.length;k++){ if(p[k]<=0){ d.push(0); continue; } const x=dB(p[k]), y=dB(q[k])+o, u=Math.max(0,Math.min(1,1-(top-Math.max(x,y)-peso(k))/gamma)), e=Math.max(-taglio,Math.min(taglio,x-y)); s+=u*Math.abs(e); w+=u; d.push(u>0?e:0); } return [s/(w||1),d]; };
    const [d1,D1]=conf(a.bande,b.bande,k=>PA[k],45), [d2,D2]=conf(a.arm,b.arm,k=>pesoA((k+1)*fc),40), [d3,D3]=conf(a.fru,b.fru,k=>PA[k],40);
    let d4=0; for(let z=0;z<3;z++) for(let k=0;k<24;k++) d4+=Math.abs(a.pul[z][k]-b.pul[z][k])/3; d4*=8;             // portata alla scala delle altre
    const v=0.35*d1+0.3*d2+0.2*d3+0.15*d4; tot+=v/n; voti.push({d1,d2,d3,d4,v,D1,D2,D3,off:o}); }
  return dettagli?{tot,voti}:tot;
}
