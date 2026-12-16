/* Gli urti rispettano la fisica? Non serve il browser:  node tests/urti.mjs
   Nell'urto la quantità di moto (massa × velocità) e quella di rotazione totali devono restare uguali, e l'energia non può crescere. */
import { urta, URTO } from '../js/urti.js';
let male=0; const ok=(c,t)=>{ console.log(c?'ok  ':'NO  ',t); if(!c) male++; };
const S=(m,av=2.2,die=2.1,lar=.8)=>({m,I:m*1.1*1.7,av,die,lar}), C=(x,y,h,vx,vy,r=0)=>({x,y,h,vx,vy,r,z:0});
const tot=(a,A,b,B)=>({px:A.m*a.vx+B.m*b.vx,py:A.m*a.vy+B.m*b.vy,L:A.I*a.r+B.I*b.r+A.m*(a.x*a.vy-a.y*a.vx)+B.m*(b.x*b.vy-b.y*b.vx),E:.5*(A.m*(a.vx**2+a.vy**2)+A.I*a.r**2+B.m*(b.vx**2+b.vy**2)+B.I*b.r**2)});
let s=7; const r=(a,b)=>{ s=s*16807%2147483647; return a+(b-a)*s/2147483647; };
let n=0, dp=0, dL=0, dE=-1e9; for(let k=0;k<200000;k++){ const A=S(r(600,1800)),B=S(r(600,1800)), a=C(0,0,r(0,6.3),r(-30,30),r(-30,30),r(-2,2)), b=C(r(-4,4),r(-4,4),r(0,6.3),r(-30,30),r(-30,30),r(-2,2)); URTO.rimbalzo=r(0,1); URTO.attrito=r(0,1);
  const p=tot(a,A,b,B), xa=[a.x,a.y,b.x,b.y]; if(!urta(a,A,b,B)) continue; [a.x,a.y,b.x,b.y]=xa; const q=tot(a,A,b,B); n++; dp=Math.max(dp,Math.abs(q.px-p.px),Math.abs(q.py-p.py)); dL=Math.max(dL,Math.abs(q.L-p.L)/(1+Math.abs(p.L))); dE=Math.max(dE,(q.E-p.E)/p.E); }
ok(n>20000&&dp<1e-6,`quantità di moto conservata in ${n} urti a caso (errore max ${dp.toExponential(1)} kg·m/s)`); ok(dL<1e-6,`rotazione conservata (errore relativo max ${dL.toExponential(1)})`); ok(dE<1e-9,`energia mai creata (variazione max ${(dE*100).toFixed(3)} %)`);
URTO.rimbalzo=.2; URTO.attrito=.3;
{ const A=S(1100),B=S(1100), a=C(0,0,0,20,0), b=C(4.29,0,0,10,0); urta(a,A,b,B); ok(Math.abs(a.vx-14)<.01&&Math.abs(b.vx-16)<.01,`tamponamento a pari massa: 72 e 36 km/h → ${(a.vx*3.6).toFixed(0)} e ${(b.vx*3.6).toFixed(0)} km/h`); ok(Math.abs(b.r)<1e-9,'tamponamento centrato: nessuna rotazione'); }
{ const A=S(1800),B=S(900), a=C(0,0,0,20,0), b=C(4.29,0,0,10,0); urta(a,A,b,B); ok(b.vx-10>1.9*(20-a.vx),`contro un'auto che pesa la metà: chi tampona perde ${((20-a.vx)*3.6).toFixed(0)} km/h, l'altra ne prende ${((b.vx-10)*3.6).toFixed(0)}`); }
{ const A=S(1100),B=S(1100), a=C(-3.4,-1.5,0,30,2.5), b=C(0,0,0,28,0); urta(a,A,b,B); ok(b.r<-.1,`tocco sul fianco posteriore destro: l'altra ruota col muso verso chi la tocca (${(b.r*57.3).toFixed(0)}°/s)`); }
{ const A=S(1100),B=S(1100), a=C(0,0,0,20,0), b=C(4,1.7,0,10,0); ok(!urta(a,A,b,B),'affiancate senza toccarsi: nessun urto'); b.y=1.5; b.z=1.5; ok(!urta(a,A,b,B),'una vola sopra l\'altra: nessun urto'); }
console.log('RISULTATO:',male?male+' problemi':'A POSTO'); process.exit(male?1:0);
