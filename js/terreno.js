import { stato } from './stato.js';
import { PISTA, CL, N, TAN, HALF, QUOTA, INCL, CORRIDOIO, sullaStrada, traMetri, minX, minY, maxX, maxY } from './pista.js';

/* =====================================================================
   TERRENO: altezza del suolo in metri
   - colline e avvallamenti lisci (Hm): somme di "campane" (gaussiane)
   - asperità (Hb): onde di 4,4–6,8 m, fino a circa ±10 cm, solo nel tratto ondulato in fondo al rettilineo basso
   Sul piazzale è tutto piatto.
   ===================================================================== */
export let JMP=null; let JBOX=null, DOSSI=[], BUCHE=[];                        // JMP = la rampa di questa pista, se c'è
export function caricaTerreno(){ JMP=PISTA.rampa||null; JBOX=null; R_IN=HALF+0.5; R_OUT=HALF+9; PAES=null; if(QUOTA){ DOSSI=BUCHE=[]; paesaggio(); return; }
  DOSSI=(PISTA.rilievi||[]).filter(r=>r.tipo==='dosso').map(riquadro); BUCHE=(PISTA.rilievi||[]).filter(r=>r.tipo!=='dosso').map(riquadro); }
/* RILIEVI IN COORDINATE DI PISTA: s = metri lungo la linea centrale, lat = metri di lato. Così un dosso resta
   perpendicolare alla strada anche in curva. Prima guardo se il punto cade nel riquadro del rilievo (costa niente),
   e solo allora cerco il metro di pista più vicino. */
let R_IN=9.5, R_OUT=18;                                     // pieni su tutto l'asfalto, sfumano a zero sull'erba
function riquadro(r){
  const s0=r.s, s1=Math.ceil(r.fine||r.s+(r.lungo||r.su+r.giu)), q=CL.slice(s0,s1+1), X=q.map(p=>p[0]), Y=q.map(p=>p[1]);
  return {...r,s0,s1,x0:Math.min(...X)-R_OUT,x1:Math.max(...X)+R_OUT,y0:Math.min(...Y)-R_OUT,y1:Math.max(...Y)+R_OUT};
}
function rilievo(r,x,y){
  if(x<r.x0||x>r.x1||y<r.y0||y>r.y1) return 0;
  let j=r.s0, bd=1e18; for(let i=r.s0;i<=r.s1;i++){ const dx=x-CL[i][0],dy=y-CL[i][1],d=dx*dx+dy*dy; if(d<bd){bd=d;j=i;} }
  const dx=x-CL[j][0], dy=y-CL[j][1], s=j+dx*TAN[j][0]+dy*TAN[j][1], lat=-dx*TAN[j][1]+dy*TAN[j][0];
  return forma(r,s,lat);
}
/* la forma di un rilievo, già in coordinate di pista */
function forma(r,s,lat){
  const m=1-smooth(R_IN,R_OUT,Math.abs(lat)), u=s-r.s0, T=s=>(1-Math.cos(2*Math.PI*s))/2;       // T: campana liscia, 0 → 1 → 0
  if(m<=0||u<=0||s>=r.s1) return 0;
  if(r.tipo==='dosso') return m*r.h*(u<r.su?(1-Math.cos(Math.PI*u/r.su))/2:(1+Math.cos(Math.PI*Math.min(1,(u-r.su)/r.giu)))/2);
  if(r.tipo==='cunette') return m*r.h*(2*T(u/r.passo)-1)*smooth(0,4,u)*(1-smooth(r.s1-r.s0-4,r.s1-r.s0,u));
  if(r.tipo==='avvallamento') return -m*r.p*T(Math.min(1,u/r.lungo));
  /* CREPA: una lastra d'asfalto rialzata. Spigolo che sale in 25 cm e si riabbassa piano in un metro e mezzo: la ruota prende il colpo secco
     in salita e quasi niente in discesa. Se fosse solo una fessura stretta, a 200 km/h la fisica (un passo ogni 23 cm) potrebbe scavalcarla */
  if(r.tipo==='crepa'){ const d=s-crepaS(r,lat); if(d<=0||d>=1.75||lat<r.da-0.3||lat>r.a+0.3) return 0;
    return r.h*smooth(r.da-0.3,r.da+0.3,lat)*(1-smooth(r.a-0.3,r.a+0.3,lat))*(d<0.25?smooth(0,0.25,d):1-smooth(0.25,1.75,d)); }
  let h=0; for(const [bs,bl,ra,p] of r.lista)   // buche strette e conche larghe: stessa forma, misure diverse
  { const q=((s-bs)**2+(lat-bl)**2)/(ra*ra); if(q<1) h-=p*(1-q)*(1-q); } return m*h;   // buche: conche tonde
}
function smooth(e0,e1,v){ const t=Math.max(0,Math.min(1,(v-e0)/(e1-e0))); return t*t*(3-2*t); }
/* a che metro passa una crepa, a seconda di dove sei di lato: "storta" = quanti metri avanza da un bordo all'altro (così le ruote la prendono una alla volta) */
export const crepaS=(r,lat)=>r.s+1+(r.storta||0)*(lat-r.da)/(r.a-r.da)+0.22*Math.sin(lat*1.9+r.s)+0.12*Math.sin(lat*4.7+2*r.s);
const ingombro=r=>r.tipo==='crepa'?[r.s-Math.abs(r.storta||0)-1,r.s+Math.abs(r.storta||0)+4]:r.lista?[Math.min(...r.lista.map(b=>b[0]-b[2]))-1,Math.max(...r.lista.map(b=>b[0]+b[2]))+1]:[r.s,Math.ceil(r.fine||r.s+(r.lungo||r.su+r.giu))];

/* TERRENO DELLE PISTE A TRATTI
   Dentro il "corridoio" (asfalto, cordoli, erba, barriera) la quota è quella della strada più l'inclinazione di lato. L'inclinazione finisce con il cordolo:
   oltre, l'erba si spiana in 8 m, come il terrapieno di una parabolica vera.
   Fuori dal corridoio non ci va nessuno, ma si vede: una griglia larga si appoggia alle quote della strada come un telo teso (ogni punto = media dei vicini) */
let PAES=null, PW=0, PH=0, VICINI=[]; const PCEL=6;
const spianato=lat=>{ const b=HALF+1.6, a=Math.abs(lat), u=Math.min(1,Math.max(0,(a-b)/8)); return Math.sign(lat)*(Math.min(a,b)+8*(u-u*u*u+u*u*u*u/2)); };
const quotaStrada=q=>traMetri(QUOTA,q.s)-traMetri(INCL,q.s)*spianato(q.lat);
/* la campagna ai lati sta alla quota della strada e segue solo un poco l'inclinazione: dietro la barriera di una parabolica scende (o sale) una scarpata di una decina di metri */
const campagna=q=>traMetri(QUOTA,q.s)+Math.max(-1.2,Math.min(1.2,quotaStrada(q)-traMetri(QUOTA,q.s)));
function paesaggio(){
  VICINI=Array.from({length:Math.ceil(N/10)+1},()=>[]);                        // per ogni 10 m di pista, i rilievi che la toccano
  for(const r of PISTA.rilievi||[]){ const [a,b]=ingombro(r), o={...r,s0:a,s1:b}; if(r.tipo!=='crepa'&&!r.lista) o.s0=r.s; for(let k=Math.max(0,Math.floor(a/10));k<=Math.min(VICINI.length-1,Math.floor(b/10));k++) VICINI[k].push(o); }
  PW=Math.ceil((maxX-minX)/PCEL)+2; PH=Math.ceil((maxY-minY)/PCEL)+2; const h=new Float32Array(PW*PH), fisso=new Uint8Array(PW*PH); let m=0; for(const q of QUOTA) m+=q/N;
  for(let j=0;j<PH;j++) for(let i=0;i<PW;i++){ const q=sullaStrada(minX+i*PCEL,minY+j*PCEL), o=j*PW+i; if(q.ok){ h[o]=campagna(q); fisso[o]=1; } else h[o]=m; }
  for(let giro=0;giro<260;giro++) for(let j=0;j<PH;j++) for(let i=0;i<PW;i++){ const o=j*PW+i; if(fisso[o]) continue;
    const v=(h[i?o-1:o+1]+h[i<PW-1?o+1:o-1]+h[j?o-PW:o+PW]+h[j<PH-1?o+PW:o-PW])/4; h[o]+=1.85*(v-h[o]); }
  PAES=h;
}
function quotaTratti(x,y){
  const q=sullaStrada(x,y), bordo=CORRIDOIO-10.5; if(q.ok&&Math.abs(q.lat)<bordo) return quotaStrada(q);
  const a=Math.max(0,Math.min(PW-1.001,(x-minX)/PCEL)), b=Math.max(0,Math.min(PH-1.001,(y-minY)/PCEL)), i=Math.floor(a), j=Math.floor(b), u=a-i, v=b-j, o=j*PW+i;
  const p=(PAES[o]*(1-u)+PAES[o+1]*u)*(1-v)+(PAES[o+PW]*(1-u)+PAES[o+PW+1]*u)*v;
  if(!q.ok) return p; const a1=Math.abs(q.lat), w=smooth(bordo,CORRIDOIO-1,a1), lontano=smooth(CORRIDOIO-1,CORRIDOIO,a1); return quotaStrada(q)*(1-w)+w*(campagna(q)*(1-lontano)+p*lontano);
}
function bucheTratti(x,y){ const q=sullaStrada(x,y); if(!q.ok) return 0; let h=0; for(const r of VICINI[Math.floor(q.s/10)]) if(q.s>r.s0&&q.s<r.s1) h+=forma(r,q.s,q.lat); return h; }
caricaTerreno();
function jumpProf(s){
  const {H,L0,Lr,dip,Ld,Lu}=JMP, lip=L0+Lr;
  if(s<L0) return 0;
  if(s<lip) return H*((s-L0)/Lr)**2;
  let t=s-lip; const top=H;                 // labbro netto: la discesa parte piatta e poi si fa ripida, senza un secondo spigolo
  if(t<Ld) return top-dip*(1-Math.cos(Math.PI*t/Ld))/2;
  t-=Ld; const bot=top-dip;
  if(t<Lu) return bot-bot*(1-Math.cos(Math.PI*t/Lu))/2;
  return 0;
}
function HjR(x,y){
  if(!JMP) return 0;
  if(!JBOX){ let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; for(let i=0;i<=JMP.S1;i++){x0=Math.min(x0,CL[i][0]);x1=Math.max(x1,CL[i][0]);y0=Math.min(y0,CL[i][1]);y1=Math.max(y1,CL[i][1]);}
    JBOX=[x0-JMP.WOUT,x1+JMP.WOUT,y0-JMP.WOUT,y1+JMP.WOUT]; }
  if(x<JBOX[0]||x>JBOX[1]||y<JBOX[2]||y>JBOX[3]) return 0;
  let bj=0,bd=1e18; for(let i=0;i<=JMP.S1;i++){const dx=x-CL[i][0],dy=y-CL[i][1],d=dx*dx+dy*dy; if(d<bd){bd=d;bj=i;}}
  const t=(x-CL[bj][0])*TAN[bj][0]+(y-CL[bj][1])*TAN[bj][1], lat=Math.abs(-(x-CL[bj][0])*TAN[bj][1]+(y-CL[bj][1])*TAN[bj][0]);
  const m=1-smooth(JMP.WIN,JMP.WOUT,lat); if(m<=0) return 0;
  return m*jumpProf(Math.max(0,bj+t));
}
export function HmR(x,y){ if(PAES) return quotaTratti(x,y); let h=HjR(x,y); for(const r of DOSSI) h+=rilievo(r,x,y); for(const [cx,cy,a,s] of PISTA.colline){ const d2=(x-cx)**2+(y-cy)**2; h+=a*Math.exp(-d2/(2*s*s)); } return h; }
export function HbR(x,y){
  if(PAES) return bucheTratti(x,y);
  let h=0; for(const r of BUCHE) h+=rilievo(r,x,y);
  const O=PISTA.onde; if(!O) return h;
  const BUMP_A=O.a, BUMP_B=O.b, BUMP_W=O.larghezza, BUMP_H=O.h;
  const ax=BUMP_B[0]-BUMP_A[0], ay=BUMP_B[1]-BUMP_A[1], l2=ax*ax+ay*ay;
  const t=Math.max(0,Math.min(1,((x-BUMP_A[0])*ax+(y-BUMP_A[1])*ay)/l2));
  const d=Math.hypot(x-(BUMP_A[0]+ax*t),y-(BUMP_A[1]+ay*t));
  const m=(1-smooth(BUMP_W-3,BUMP_W,d))*smooth(0,0.1,t)*(1-smooth(0.9,1,t)); if(m<=0) return 0;
  const P2=2*Math.PI;
  // onda principale di traverso al rettilineo (tôle ondulée), più un'onda obliqua che rende diversi i due lati (rollio)
  const L2=Math.sqrt(l2), ux=ax/L2, uy=ay/L2, sAl=(x-BUMP_A[0])*ux+(y-BUMP_A[1])*uy, sAc=-(x-BUMP_A[0])*uy+(y-BUMP_A[1])*ux;
  return m*BUMP_H*(0.75*Math.sin(P2*sAl/5.5)+0.4*Math.sin(P2*(sAl*0.6+sAc*0.8)/6.3+1.1));
}
export const Hm=(x,y)=>stato.mode==='pista'?HmR(x,y):0, Hb=(x,y)=>stato.mode==='pista'?HbR(x,y):0, Hall=(x,y)=>Hm(x,y)+Hb(x,y);
