import { stato } from './stato.js';
import { P } from './parametri.js';
import { N, CL, TAN, CURV, RL, HALF, inTerra } from './pista.js';
import { car, input, idxDi } from './fisica.js';
import { profiloPer } from './assistenza.js';

/* =====================================================================
   PILOTI: chi guida le altre auto
   Non è una rete neurale: ogni decisione si può leggere (il pannello Gara mostra i punteggi dal vivo). Tre passaggi, come una persona:
   1) GUARDA  chi c'è intorno, con un ritardo (riflessi)
   2) DECIDE  10 volte al secondo dà un punteggio a ogni mossa possibile e sceglie la più alta. Il carattere cambia i punteggi
   3) GUIDA   trasforma la mossa in sterzo, gas e freno. Usa gli stessi comandi che hai tu e la stessa fisica: se esagera si gira davvero
   Nessun trucco: un pilota non riceve grip, potenza o spinte in più, e non ti aspetta se resti indietro.
   ===================================================================== */

/* CARATTERI, da 0 a 1, tutti sui cursori:
   velocita   quanto va vicino al limite della sua auto
   aggressivita  quanto poco spazio gli basta per attaccare, e quanto stacca tardi quando lo fa
   difesa     quanto chiude la porta a chi arriva da dietro
   precisione quanto poco sbaglia linea e punto di frenata
   riflessi   quanto presto si accorge di quello che fanno gli altri (da 0,35 a 0,08 secondi)
   freddezza  quanto poco sbaglia con qualcuno attaccato dietro */
export const TRATTI={velocita:'Velocità',aggressivita:'Aggressività',difesa:'Difesa',precisione:'Precisione',riflessi:'Riflessi',freddezza:'Sangue freddo'};
const ch=(nome,detto,col,acc,v,a,d,p,r,f)=>({nome,detto,col,acc,velocita:v,aggressivita:a,difesa:d,precisione:p,riflessi:r,freddezza:f});
export const PILOTI=[
  ch('Nina','la più veloce',            '#f26b21','#16171a',.95,.60,.50,.90,.90,.90),
  ch('Bruno','il bulldozer',            '#1f8f4d','#f4f2ec',.82,.98,.80,.50,.60,.60),
  ch('Olga','il muro',                  '#8a3fd1','#f4f2ec',.76,.30,1.0,.85,.80,.90),
  ch('Dario','testa calda',             '#e2412f','#16171a',.92,.85,.40,.45,.80,.20),
  ch('Iris','la ragioniera',            '#e9e6de','#2f6fe0',.84,.20,.30,1.0,.70,.95),
  ch('Tito','alla prima gara',          '#33b8c9','#16171a',.45,.35,.20,.35,.35,.30),
  ch('Vera','la completa',              '#ff6fae','#16171a',.88,.70,.70,.80,.85,.80),
];
export const DI_SERIE=PILOTI.map(p=>({...p}));
export const MOSSE={linea:'Traiettoria',scia:'Stare in scia',interno:'Attacco interno',esterno:'Attacco esterno',difesa:'Chiudere la porta',cedere:'Lasciare spazio'};

const serra=(x,a,b)=>Math.max(a,Math.min(b,x)), giro=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const distanza=(da,a)=>((a-da)%N+1.5*N)%N-N/2;      // metri di pista da "da" ad "a": positivo = davanti

/* DOVE È UN'AUTO sulla pista: s = metri lungo la linea centrale, lat = metri di lato (+ = sinistra) */
export function dove(A){ const i=idxDi(A), c=A.car, dx=c.x-CL[i][0], dy=c.y-CL[i][1], t=TAN[i]; return {i,s:i+dx*t[0]+dy*t[1],lat:dy*t[0]-dx*t[1]}; }

/* CORSIE. La velocità giusta dipende da dove passi: all'interno la curva è più stretta. Per ogni auto calcolo il limite metro per metro sulla traiettoria ideale
   e su cinque corsie parallele; quando il pilota è fuori dalla traiettoria usa quello della corsia in cui sta */
const CORSIE=5; let LATO=null, perPista=null, fatti=[];
export const margine=()=>HALF-1.25;                            // fin dove può stare il baricentro senza mettere le ruote fuori
function preparaPista(){ if(perPista===CL) return; perPista=CL; fatti=[]; LATO=RL.map((p,i)=>(p[1]-CL[i][1])*TAN[i][0]-(p[0]-CL[i][0])*TAN[i][1]); }
export function profiliAuto(){      // da chiamare con l'auto montata (conAuto): usa il suo P
  preparaPista(); const chiave=JSON.stringify(P); let f=fatti.find(q=>q.chiave===chiave); if(f) return f;
  f={chiave,linea:profiloPer(),corsie:[]}; const W=margine();
  for(let c=0;c<CORSIE;c++){ const L=-W+2*W*c/(CORSIE-1), K=new Float64Array(N), D=new Float64Array(N); for(let i=0;i<N;i++){ const q=Math.max(.25,1-CURV[i]*L); K[i]=CURV[i]/q; D[i]=q; } f.corsie.push(profiloPer(K,D)); }
  fatti.push(f); if(fatti.length>16) fatti.shift(); return f; }
function limite(prof,i,lat){ i=(i%N+N)%N; const v=prof.linea[i], d=Math.abs(lat-LATO[i]), w=Math.min(1,d/2.5); if(w<.05) return v;
  const W=margine(), x=serra((lat+W)/(2*W),0,1)*(CORSIE-1), a=Math.min(CORSIE-2,x|0), c=prof.corsie[a][i]+(prof.corsie[a+1][i]-prof.corsie[a][i])*(x-a); return v*(1-w)+Math.min(c,v*1.02)*w; }

let seme=12345; const caso=()=>{ seme=seme*16807%2147483647; return seme/2147483647; };      // casuale ma ripetibile: la stessa gara si può rifare uguale
export const semina=s=>{ seme=1+Math.abs(Math.round(s))%2147483646; };

/* la testa di un pilota: cosa ha in mente adesso */
export const nuovaTesta=ca=>({ca,mossa:'linea',da:-9,punti:{},m:0,L:0,lato:0,mira:0,T:caso()*.1,errore:1,curva:-1,onda:caso()*6,vic:[],chiusa:-1,libera:0,frenato:false,coda:0,prof:null});

/* 1) GUARDA. Ogni auto tiene una memoria di dov'era negli ultimi istanti: il pilota vede gli altri com'erano "ritardo" secondi fa e li porta avanti a occhio
   con la velocità che avevano. Se qualcuno frena di colpo, se ne accorge solo dopo i suoi riflessi */
const MEM=32;
export function ricorda(A,t){ const q=dove(A), c=A.car, tg=TAN[q.i], o={t,s:q.s,lat:q.lat,v:c.vx*tg[0]+c.vy*tg[1],vl:-c.vx*tg[1]+c.vy*tg[0]}; const M=A.mem||(A.mem=[]); M.push(o); if(M.length>MEM) M.shift(); A.ora=o; A.ora.i=q.i; }
function guarda(A,auto,t){ const T=A.testa, rit=.35-.27*T.ca.riflessi, io=A.ora; T.vic.length=0;
  for(const B of auto){ if(B===A||!B.mem||!B.mem.length) continue; let o=B.mem[0]; for(const q of B.mem) if(q.t<=t-rit) o=q; else break;
    const e=Math.min(.5,t-o.t), ds=distanza(io.s,o.s+o.v*e); if(Math.abs(ds)<90) T.vic.push({B,ds,lat:o.lat+o.vl*e*.5,v:o.v,lun:(A.S.av+A.S.die+B.S.av+B.S.die)/2,lar:A.S.lar+B.S.lar}); } }

/* la prossima curva in cui si dovrà frenare: fra quanti metri è il punto più lento, da che parte gira, a che velocità si fa */
function prossimaCurva(prof,i,sp){ let k=0; while(k<320&&prof.linea[(i+k)%N]>=sp*.93) k+=4; if(k>=320) return null; while(k<420&&prof.linea[(i+k+4)%N]<prof.linea[(i+k)%N]) k+=4;
  const j=(i+k)%N; let g=0; for(let q=-12;q<=12;q+=3) g+=CURV[(j+q+N)%N]; return {d:k,j,verso:Math.sign(g)||1,v:prof.linea[j]}; }

/* 2) DECIDE. Punti da 0 a 100 circa. Ogni riga dice perché una mossa piace di più o di meno */
function decidi(A,t,gara){
  const T=A.testa, ca=T.ca, io=A.ora, W=margine(), sp=Math.hypot(car.vx,car.vy), p={linea:50};
  let dav=null, die=null; for(const o of T.vic){ if(o.ds>0&&(!dav||o.ds<dav.ds)) dav=o; if(o.ds<=0&&(!die||o.ds>die.ds)) die=o; }
  const cu=prossimaCurva(T.prof,io.i,sp); T.cu=cu; T.dav=dav; T.die=die;
  /* sono più veloce di lui? In coda si va per forza alla sua velocità: conta quanto andrei a strada libera (T.libera, calcolata mentre guido).
     E la pazienza finisce: dopo qualche secondo bloccato dietro, un attacco vale di più */
  const chiude=dav?Math.max(io.v-dav.v,T.frenato?Math.min(5,T.libera-dav.v):-9):0; T.coda=T.frenato?Math.min(6,T.coda+.1):Math.max(0,T.coda-.04); const fame=T.coda/6*(10+22*ca.aggressivita);
  const vicino=dav&&dav.ds<9+sp*.55+Math.max(0,chiude-6)*1.6;      // in mezzo secondo gli sarei addosso
  T.corsia={};
  if(vicino){
    const sullaMia=Math.abs(dav.lat-LATO[io.i])<dav.lar+.6; if(sullaMia) p.linea-=30+3*serra(chiude,0,6);
    p.scia=42+14*(1-ca.aggressivita)-2.5*serra(chiude,0,8);
    /* ATTACCO: serve posto di fianco, serve essere più veloci (o staccare più tardi), e l'interno della prossima curva vale più dell'esterno */
    const posto=dav.lar+.75, sep=posto+.35*(1-ca.aggressivita)+serra(.09*(chiude-5),0,1.1), dopo=cu?serra(1-cu.d/160,0,1):0, int=cu?cu.verso:(dav.lat>0?-1:1);
    /* dove sarà fra poco, non dov'è: chi sta davanti seguirà più o meno la traiettoria, e quella attraversa tutta la pista */
    const qui=Math.round(io.i+dav.ds), futuro=serra(dav.lat+(LATO[((qui+Math.round(dav.v*.6))%N+N)%N]-LATO[(qui%N+N)%N])*.7,-W,W), attacco=T.mossa==='interno'||T.mossa==='esterno';
    for(const [nome,lato] of [['interno',int],['esterno',-int]]){ const L=futuro+lato*sep, fuori=Math.abs(L)-W; if(fuori>0.5) continue;      // non c'è posto
      let q=26+34*ca.aggressivita+fame+4.5*serra(chiude,-3,7)+(nome==='interno'?6+12*dopo:-4-16*dopo)-14*Math.max(0,fuori);
      if(cu&&dav.ds>dav.lun+1){ const tempo=(dav.ds+1)/Math.max(.5,chiude+1.5*ca.aggressivita+1), manca=cu.d/Math.max(8,sp); if(tempo>manca+1.2) q-=(26-12*ca.aggressivita); }      // la curva arriva prima che io sia di fianco
      if(inTerra(io.i)) q-=8; if(gara.t<6) q-=10;                                    // terra e primi metri: prudenza
      for(const o of T.vic) if(o!==dav&&Math.abs(o.lat-L)<o.lar+.3&&o.ds>-o.lun-2&&o.ds<dav.ds+12) q-=40;      // lì c'è già un altro
      if(attacco) q+=lato===T.lato?(t-T.da<1.5?22:12):-12;      // cominciato da una parte, si finisce da quella parte: "interno" ed "esterno" si scambiano a ogni curva, il lato no
      p[nome]=q; T.corsia[nome]=serra(L,-W,W); } }
  /* DIFESA: qualcuno arriva da dietro e fra poco si frena. Mi sposto verso l'interno prima di lui, una volta sola per curva: zigzagare non è difendersi */
  if(die&&cu&&-die.ds<die.lun+14&&-die.ds>die.lun&&die.v>io.v-1.5&&cu.d<190&&cu.d>25&&(T.chiusa!==cu.j||T.mossa==='difesa')){ p.difesa=22+50*ca.difesa+3*serra(die.v-io.v,-2,5); T.corsia.difesa=cu.verso*W*(.35+.4*ca.difesa); }
  /* LASCIARE SPAZIO: ho uno di fianco. Non gli chiudo addosso, resto nella mia metà */
  const fianco=T.vic.find(o=>Math.abs(o.ds)<o.lun+.8); T.fianco=fianco;
  if(fianco&&T.mossa!=='interno'&&T.mossa!=='esterno'){ p.cedere=72; const lato=Math.sign(io.lat-fianco.lat)||1; T.corsia.cedere=serra(fianco.lat+lato*Math.max(fianco.lar+.9,Math.abs(io.lat-fianco.lat)),-W,W); }
  /* chi ha cominciato una mossa la porta avanti: senza questo premio cambierebbe idea dieci volte al secondo */
  const dura=t-T.da; if(p[T.mossa]!=null&&T.mossa!=='interno'&&T.mossa!=='esterno') p[T.mossa]+=dura<1.5?22:8;
  for(const k in p) p[k]+=(caso()-.5)*6*(1-ca.precisione);
  let m='linea'; for(const k in p) if(p[k]>p[m]) m=k;
  if(m!==T.mossa){ if(m==='difesa'&&cu) T.chiusa=cu.j; const c=m==='interno'||m==='esterno', era=T.mossa==='interno'||T.mossa==='esterno', l=T.corsia[m]>(dav?dav.lat:0)?1:-1; if(!(c&&era&&l===T.lato)) T.da=t; if(c) T.lato=l; T.mossa=m; }
  T.punti=p;
  /* ERRORI. A ogni curva nuova tira un dado: chi è poco preciso, o ha qualcuno attaccato e poco sangue freddo, ogni tanto stacca tardi. Poi ci pensa la fisica */
  if(cu&&Math.abs(distanza(T.curva<0?cu.j+99:T.curva,cu.j))>30&&cu.d<140){ T.curva=cu.j; const pressione=die&&-die.ds<14?1:0, prob=.22*(1-ca.precisione)+.30*pressione*(1-ca.freddezza); T.errore=caso()<prob?1.13+.17*caso():1; if(T.errore>1) A.errori=(A.errori||0)+1; }
  if(T.errore>1&&distanza(T.curva,io.i)>6) T.errore=1;      // passata la curva, l'errore è finito
}

/* 3) GUIDA. Va chiamata con l'auto montata: scrive in input, come farebbe la tua tastiera */
export function guida(A,auto,t,dt,gara){
  const T=A.testa, ca=T.ca, io=A.ora, W=margine(), sp=Math.hypot(car.vx,car.vy), c=car;
  guarda(A,auto,t); if((T.T-=dt)<=0){ T.T+=.1; decidi(A,t,gara); }
  /* dalla mossa alla corsia. m = quanto seguo la mia corsia (1) invece della traiettoria (0). Ci si sposta di lato con calma: più in fretta le gomme non tengono */
  const L=T.corsia&&T.corsia[T.mossa], fuori=L!=null?1:0, passo=serra(.14*sp,.8,4)*dt;
  if(fuori){ if(T.m===0) T.L=io.lat; T.L+=serra(L-T.L,-passo,passo); T.m=Math.min(1,T.m+dt*2); } else T.m=Math.max(0,T.m-dt*(T.mossa==='scia'?1.2:.7));
  const avanti=6+sp*.6, j=(io.i+Math.round(avanti))%N;
  T.onda+=dt*.55; let mira=LATO[j]*(1-T.m)+T.L*T.m+Math.sin(T.onda)*.7*(1-ca.precisione);
  /* in curva si finisce sempre un po' più larghi della corsia scelta: chi guida se ne accorge e corregge */
  mira+=T.m*serra((LATO[io.i]*(1-T.m)+T.L*T.m-io.lat)*.7,-2.5,2.5);
  /* chi ho di fianco è un muro: qualunque cosa abbia deciso, non gli vado addosso */
  let stringe=0; for(const o of T.vic){ if(o.ds>o.lun+1.2+Math.max(0,io.v-o.v)*.5||o.ds<-o.lun-1) continue; const lato=io.lat>=o.lat?1:-1, posto=o.lar+.35+.35*(1-ca.aggressivita), lim=o.lat+lato*posto;
    if(Math.abs(io.lat-o.lat)<o.lar*.55&&o.ds>0) continue;      // ce l'ho davanti, non di fianco: lì si frena
    if((mira-lim)*lato<0){ mira=lim; } stringe=Math.max(stringe,(Math.abs(mira)-W-.5)); }
  mira=serra(mira,-W-.6,W+.6); T.mira=mira;
  const tx=CL[j][0]-TAN[j][1]*mira-c.x, ty=CL[j][1]+TAN[j][0]*mira-c.y, vh=sp>2?Math.atan2(c.vy,c.vx):c.h, err=giro(Math.atan2(ty,tx)-vh), beta=giro(vh-c.h);
  const st=serra((err+beta)/(.55/(1+sp/P.steerFade)),-1,1);
  /* velocità giusta qui, per questa corsia. Il carattere "velocità" la porta dall'86% al 103% del limite calcolato (il calcolo è prudente: misurato in prova, il giro migliore esce a +3%); la bravura generale la sposta per tutti */
  const attacca=T.mossa==='interno'||T.mossa==='esterno';
  let vt=limite(T.prof,io.i+3,io.lat)*(.86+.17*ca.velocita)*gara.bravura*T.errore*(attacca?1+.05*ca.aggressivita:1);
  if(stringe>0) vt*=1-Math.min(.3,stringe*.25);
  /* non tamponare: se ho qualcuno davanti nella mia corsia arrivo al massimo alla sua velocità, più quanto posso recuperare nei metri che restano */
  T.libera=vt; T.frenato=false; for(const o of T.vic){ const libero=o.ds-o.lun; if(o.ds<=0||libero>60||Math.abs(o.lat-io.lat)>o.lar+(T.mossa==='interno'||T.mossa==='esterno'?.05:.25)) continue;
    const tiene=.9+1.6*(1-ca.aggressivita), v=libero<tiene?o.v-1.5*(tiene-libero):Math.sqrt(o.v*Math.abs(o.v)+2*(inTerra(io.i)?3.2:5.5)*(libero-tiene)); if(v<vt){ vt=Math.max(o.v<3&&L!=null&&Math.abs(L-o.lat)>o.lar?2.5:0,v); T.frenato=true; } }      // davanti a un'auto ferma non ci si ferma in coda: la si aggira a passo d'uomo
  const dv=vt-sp; input.left=Math.max(0,st); input.right=Math.max(0,-st); input.hand=0;
  input.gas=dv>0?Math.min(Math.abs(beta)>.12?.25:1,dv*.5):0; input.brake=dv<-.5&&sp>1.5?Math.min(1,-dv*.4):0;
  if(Math.abs(err)>1.3&&sp>4){ input.gas=0; input.brake=.6; }      // girato: prima si ferma, poi riparte
  stato.staccata=!!(T.cu&&T.cu.d<sp*2.5);
}
