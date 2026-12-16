/* =====================================================================
   LA RICERCA: prova ed errore, ma con memoria. Si chiama CMA-ES.
   Si tirano tante ricette vicino a un punto, si guarda quali suonano meglio, si sposta il punto da quella parte e si impara anche IN CHE DIREZIONE conviene
   muoversi (es. "se allungo lo scarico devo anche abbassare i bassi"). Si parte da più punti diversi, perché ci sono tante buone soluzioni finte.
   ===================================================================== */
import { Worker } from 'node:worker_threads';
import os from 'node:os';
import { CURSORI, PRONTE, sana } from '../officina/ricette.js';
import { caso, semina } from './browser.js';
/* non si cercano: i cilindri (li sai tu), il volume (si pareggia alla fine) e gli scoppi in scarico, che in un suono regolare non ci sono */
export const FISSI=['cil','vol','botD','botA','botC'];
const LOG=['scoppio','aspir','coll','estr','tubo','marm','risF','risQ','taglio'], RAD=['vAsp','vBlo','vSca','soffio','irreg'];
export const LIBERI=CURSORI.flatMap(s=>s[2]).filter(c=>!FISSI.includes(c[0])).map(([k,nome,min,max,passo,u])=>({k,nome,min,max,passo,u}));
/* ogni cursore diventa un numero da 0 a 1. Le lunghezze e le frequenze in proporzione: da 10 a 20 cm cambia quanto da 100 a 200 */
const su=(c,u)=>LOG.includes(c.k)?c.min*Math.pow(c.max/c.min,u):RAD.includes(c.k)?c.min+(c.max-c.min)*u*u:c.min+(c.max-c.min)*u;
const giu=(c,v)=>LOG.includes(c.k)?Math.log(v/c.min)/Math.log(c.max/c.min):RAD.includes(c.k)?Math.sqrt((v-c.min)/(c.max-c.min)):(v-c.min)/(c.max-c.min);
const dentro=u=>{ u=Math.abs(u)%2; return u>1?2-u:u; };       // chi esce dal bordo rimbalza

export class Squadra{                                         // i provatori
  constructor(pezzi,quanti){ this.n=quanti||Math.max(1,os.cpus().length-1); this.coda=new Map(); this.id=0; this.prove=0; this.l=Array.from({length:this.n},()=>{ const w=new Worker(new URL('./lavoratore.js',import.meta.url),{workerData:{pezzi}}); w.on('message',m=>{ const f=this.coda.get(m.id); this.coda.delete(m.id); w.occ--; if(m.errore&&!this.detto){ this.detto=1; console.error('prova fallita:',m.errore); } f(m.d); }); w.on('error',e=>{ console.error(e); process.exit(1); }); w.occ=0; return w; }); }
  prova(r,gas,quali,seme=1){ this.prove++; return new Promise(ok=>{ const id=this.id++; this.coda.set(id,ok); const w=this.l.reduce((a,b)=>b.occ<a.occ?b:a); w.occ++; w.postMessage({id,r,gas,quali,seme}); }); }
  chiudi(){ for(const w of this.l) w.terminate(); } }

/* matrice simmetrica → direzioni e ampiezze (metodo di Jacobi) */
function assi(C){ const n=C.length, A=C.map(r=>Float64Array.from(r)), V=A.map((_,i)=>Float64Array.from({length:n},(_,j)=>+(i===j)));
  for(let g=0;g<30;g++){ let o=0; for(let p=0;p<n;p++) for(let q=p+1;q<n;q++) o+=A[p][q]**2; if(o<1e-18) break;
    for(let p=0;p<n;p++) for(let q=p+1;q<n;q++){ if(Math.abs(A[p][q])<1e-15) continue; const th=(A[q][q]-A[p][p])/(2*A[p][q]), t=(th>=0?1:-1)/(Math.abs(th)+Math.sqrt(th*th+1)), c=1/Math.sqrt(t*t+1), s=t*c;
      for(let k=0;k<n;k++){ const a=A[k][p], b=A[k][q]; A[k][p]=c*a-s*b; A[k][q]=s*a+c*b; } for(let k=0;k<n;k++){ const a=A[p][k], b=A[q][k]; A[p][k]=c*a-s*b; A[q][k]=s*a+c*b; } for(let k=0;k<n;k++){ const a=V[k][p], b=V[k][q]; V[k][p]=c*a-s*b; V[k][q]=s*a+c*b; } } }
  return [V,A.map((r,i)=>Math.sqrt(Math.max(1e-14,r[i])))]; }
const gauss=()=>Math.sqrt(-2*Math.log(caso()+1e-300))*Math.cos(2*Math.PI*caso());
export class CMA{
  constructor(x0,sigma,lam){ const n=this.n=x0.length; this.m=Float64Array.from(x0); this.s=sigma; this.lam=lam||4+Math.floor(3*Math.log(n)); const mu=this.mu=this.lam>>1, w=Array.from({length:mu},(_,i)=>Math.log(mu+0.5)-Math.log(i+1)), S=w.reduce((a,b)=>a+b); this.w=w.map(v=>v/S); const me=this.me=1/this.w.reduce((a,b)=>a+b*b,0);
    this.cc=(4+me/n)/(n+4+2*me/n); this.cs=(me+2)/(n+me+5); this.c1=2/((n+1.3)**2+me); this.cmu=Math.min(1-this.c1,2*(me-2+1/me)/((n+2)**2+me)); this.ds=1+2*Math.max(0,Math.sqrt((me-1)/(n+1))-1)+this.cs; this.E=Math.sqrt(n)*(1-1/(4*n)+1/(21*n*n));
    this.pc=new Float64Array(n); this.ps=new Float64Array(n); this.C=Array.from({length:n},(_,i)=>Float64Array.from({length:n},(_,j)=>+(i===j))); [this.B,this.D]=assi(this.C); this.g=0; this.best={f:Infinity,x:Array.from(x0)}; }
  chiedi(){ this.pop=Array.from({length:this.lam},()=>{ const z=Array.from({length:this.n},gauss), y=new Float64Array(this.n); for(let i=0;i<this.n;i++) for(let j=0;j<this.n;j++) y[i]+=this.B[i][j]*this.D[j]*z[j]; return { y, x:Array.from(y,(v,i)=>this.m[i]+this.s*v) }; }); return this.pop.map(p=>p.x.map(dentro)); }
  rispondi(f){ const n=this.n, o=this.pop.map((p,i)=>({...p,f:f[i]})).sort((a,b)=>a.f-b.f); if(o[0].f<this.best.f) this.best={f:o[0].f,x:o[0].x.map(dentro)};
    const yw=new Float64Array(n); for(let k=0;k<this.mu;k++) for(let i=0;i<n;i++) yw[i]+=this.w[k]*o[k].y[i]; for(let i=0;i<n;i++) this.m[i]+=this.s*yw[i];
    const t=new Float64Array(n), z=new Float64Array(n); for(let j=0;j<n;j++){ for(let i=0;i<n;i++) t[j]+=this.B[i][j]*yw[i]; t[j]/=this.D[j]; } for(let i=0;i<n;i++) for(let j=0;j<n;j++) z[i]+=this.B[i][j]*t[j];
    let q=0; for(let i=0;i<n;i++){ this.ps[i]=(1-this.cs)*this.ps[i]+Math.sqrt(this.cs*(2-this.cs)*this.me)*z[i]; q+=this.ps[i]**2; } q=Math.sqrt(q); this.g++; const h=q/Math.sqrt(1-Math.pow(1-this.cs,2*this.g))/this.E<1.4+2/(n+1)?1:0;
    for(let i=0;i<n;i++) this.pc[i]=(1-this.cc)*this.pc[i]+h*Math.sqrt(this.cc*(2-this.cc)*this.me)*yw[i];
    for(let i=0;i<n;i++) for(let j=0;j<=i;j++){ let r=0; for(let k=0;k<this.mu;k++) r+=this.w[k]*o[k].y[i]*o[k].y[j]; this.C[i][j]=this.C[j][i]=(1-this.c1-this.cmu)*this.C[i][j]+this.c1*(this.pc[i]*this.pc[j]+(1-h)*this.cc*(2-this.cc)*this.C[i][j])+this.cmu*r; }
    this.s=Math.min(0.6,this.s*Math.exp(this.cs/this.ds*(q/this.E-1))); if(this.g%2===0) [this.B,this.D]=assi(this.C); } }

export async function cerca({pezzi,cil,nFile,minuti,seme=1,dico=()=>{},squadra}){
  semina(seme*7919); const cerco=pezzi.map((p,i)=>i).filter(i=>!pezzi[i].controllo), gasIgnoto=[...new Set(pezzi.filter(p=>p.gas==null).map(p=>p.gruppo))];
  /* a gas tutto aperto il cursore "Chiusura senza gas" non fa niente: cercarlo sarebbe tempo perso */
  const L=LIBERI.filter(c=>c.k!=='chiudi'||gasIgnoto.length||pezzi.some(p=>p.gas<0.99)), n=L.length;
  const ricetta=u=>{ const r={...PRONTE['Come nel gioco'],cil,vol:-6}; L.forEach((c,i)=>r[c.k]=su(c,u[i])); const gas=Array(nFile).fill(1); gasIgnoto.forEach((g,i)=>gas[g]=u[n+i]); return {r,gas}; };
  const voto=u=>{ const {r,gas}=ricetta(u); return squadra.prova(r,gas,cerco); };
  const t0=Date.now(), tot=minuti*60000, parte=()=>(Date.now()-t0)/tot, storia=[]; let meglio={f:Infinity}; const segna=(f,x,fase)=>{ if(f<meglio.f) meglio={f,x}; storia.push([+((Date.now()-t0)/1000).toFixed(1),squadra.prove,+meglio.f.toFixed(3)]); dico({parte:Math.min(1,parte()),prove:squadra.prove,f:meglio.f,fase}); };
  /* 1. sguardo largo: i suoni pronti e una manciata di ricette a caso */
  const pronti=Object.entries(PRONTE).map(([nome,r])=>({nome,x:[...L.map(c=>Math.max(0,Math.min(1,giu(c,r[c.k])))),...gasIgnoto.map(()=>0.6)]})); let noti=[]; const fp=await Promise.all(pronti.map(p=>voto(p.x))); pronti.forEach((p,i)=>noti.push({f:fp[i],x:p.x,nome:p.nome})); const partenza=[...noti].sort((a,b)=>a.f-b.f)[0]; segna(partenza.f,partenza.x,'sguardo largo');
  while(parte()<0.1){ const X=Array.from({length:squadra.n*3},()=>{ const b=pronti[Math.floor(caso()*pronti.length)].x, k=caso()<0.5; return b.map(v=>k?caso():dentro(v+0.3*gauss())); }), F=await Promise.all(X.map(voto)); X.forEach((x,i)=>noti.push({f:F[i],x})); const b=F.indexOf(Math.min(...F)); segna(F[b],X[b],'sguardo largo'); }
  /* 2. quattro squadre partono dai punti migliori, purché lontani tra loro; strada facendo si elimina chi resta indietro */
  noti.sort((a,b)=>a.f-b.f); const scelti=[]; for(const c of noti){ if(scelti.every(s=>Math.sqrt(s.x.reduce((a,v,i)=>a+(v-c.x[i])**2,0)/n)>0.15)) scelti.push(c); if(scelti.length===4) break; }
  let isole=scelti.map(c=>new CMA(c.x,0.18,Math.max(14,squadra.n*2)));
  while(parte()<0.85){ const X=isole.map(c=>c.chiedi()), F=await Promise.all(X.map(x=>Promise.all(x.map(voto)))); isole.forEach((c,i)=>c.rispondi(F[i])); const b=isole.reduce((a,c)=>c.best.f<a.best.f?c:a); segna(b.best.f,b.best.x,isole.length+(isole.length>1?' squadre':' squadra'));
    const tieni=parte()>0.55?1:parte()>0.35?2:4; if(isole.length>tieni) isole=isole.sort((a,c)=>a.best.f-c.best.f).slice(0,tieni); }
  /* 3. ultimo giro di fino attorno al migliore */
  const fine=new CMA(meglio.x,0.05,squadra.n*2); while(parte()<1){ const X=fine.chiedi(); fine.rispondi(await Promise.all(X.map(voto))); segna(fine.best.f,fine.best.x,'di fino'); }
  /* 4. quanto conta ogni cursore: lo sposto del 10% di corsa, su e giù. Se il voto non cambia, la registrazione non dice niente su quel cursore */
  const conta={}; await Promise.all(L.map(async(c,i)=>{ const q=await Promise.all([-0.1,0.1].map(d=>{ const x=[...meglio.x]; x[i]=x[i]+d<0||x[i]+d>1?x[i]-d:x[i]+d; return voto(x); })); conta[c.k]=Math.max(0,(q[0]+q[1])/2-meglio.f); }));
  const {r,gas}=ricetta(meglio.x); for(const c of L) r[c.k]=+(Math.round(r[c.k]/c.passo)*c.passo).toFixed(3);
  return { r:sana(r), gas, f:meglio.f, partenza:{nome:partenza.nome,f:partenza.f,...ricetta(partenza.x)}, conta, storia, prove:squadra.prove, cercati:L.map(c=>c.k) }; }
