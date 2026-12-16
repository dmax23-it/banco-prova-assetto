/* Apre le registrazioni, trova i giri e ne ritaglia i pezzi su cui lavorare: alcuni per CERCARE, altri per il CONTROLLO.
   I pezzi di controllo la ricerca non li vede mai: se il suono trovato somiglia anche a quelli, ha capito il motore e non imparato a memoria un pezzetto */
import { execFileSync } from 'node:child_process';
import { SR, analizza } from './misura.js';
import { trovaGiri, leggiGiri, affina } from './giri.js';
export function leggiAudio(file,da=0,a=null){
  let b; try{ b=execFileSync('ffmpeg',['-v','error','-ss',String(da),...(a?['-t',String(a-da)]:[]),'-i',file,'-map','0:a:0','-ac','1','-ar',String(SR),'-af','highpass=f=25','-f','f32le','-'],{maxBuffer:1<<30}); }
  catch(e){ throw new Error(`Non riesco ad aprire «${file}»: ${String(e.stderr||e.message).trim().split('\n')[0]}`); }
  const x=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)); let s=0; for(const v of x) s+=v*v; const k=0.12/Math.sqrt(s/x.length||1); for(let i=0;i<x.length;i++) x[i]*=k; return x; }
export const TAB=0.005, dallaTabella=t=>s=>{ const u=Math.max(0,Math.min(t.length-1,s/TAB)), i=Math.min(t.length-2,u|0); return t[i]+(t[i+1]-t[i])*(u-i); };
const tabella=(g,sec)=>Float64Array.from({length:Math.ceil(sec/TAB)+2},(_,i)=>g(i*TAB));
export function prepara(reg,cil,gruppo){                     // reg = {file, giri:{min,max,capi}, gas (0…1 o null), da, a}
  const x=leggiAudio(reg.file,reg.da||0,reg.a), T=x.length/SR; if(T<0.8) throw new Error(`«${reg.file}» dura solo ${T.toFixed(1)} s: ne serve almeno 1, meglio 4.`);
  const capi=reg.giri.capi?.map((c,i,l)=>({g:c.g,t:c.t??T*i/(l.length-1)})), tr=trovaGiri(x,cil,reg.giri.min,reg.giri.max,capi), g=leggiGiri(tr), v=tr.valori, sale=Math.max(...v)/Math.min(...v)>1.12;
  const lung=t=>Math.min(T,Math.max(0.6,11*120/g(t))), pezzi=[], nMax=sale?9:4; let dist=lung(T/2); const n=Math.max(1,Math.min(nMax,Math.floor(T/dist)));
  for(let i=0;i<n;i++){ const c=T*(i+0.5)/n, L=lung(c), da=Math.max(0,Math.min(T-L,c-L/2)), s=x.slice(Math.round(da*SR),Math.round((da+L)*SR)), q=affina(s,t=>g(t+da),cil);
    pezzi.push({x:s,sec:s.length/SR,tab:tabella(q.giri,L),gas:reg.gas,gruppo,da,controllo:n>1&&(sale?i%3===1:i%2===1),A:analizza(s,q.giri,cil)}); }
  return { x, T, giri:g, tab:tabella(g,T), sale, pezzi, sicuro:tr.sicuro, reg }; }
