import { stato } from './stato.js';
import { CL, TAN } from './pista.js';

/* =====================================================================
   TERRENO: altezza del suolo in metri
   - colline e avvallamenti lisci (Hm): somme di "campane" (gaussiane)
   - asperità (Hb): onde di 4,4–6,8 m, fino a circa ±10 cm, solo nel tratto ondulato in fondo al rettilineo basso
   Sul piazzale è tutto piatto.
   ===================================================================== */
const HILLS=[ // [x, y, altezza m, ampiezza m]
  [138,84, 6.0,30],   // collina sul curvone a destra: salita, cresta, discesa
  [72,103, 3.0,20],   // dosso nelle esse
  [56,-44,-3.0,34],   // avvallamento sul rettilineo basso
];
/* SALTO sul rettilineo di partenza, subito dopo il traguardo (s = metri di linea centrale dall'arrivo):
   - da 10 a 24 m: rampa che si fa sempre più ripida, fino al labbro (0,8 m, pendenza 11 %)
   - dal labbro: discesa lunga 60 m fino a −2,8 m (zona di atterraggio), poi risalita in 40 m, già dentro la curva
   Nessuna forma va bene a tutte le velocità: più vai forte, più lontano atterri. Questa è disegnata per atterrare
   morbido fino a ~100 km/h (2–4 m/s di velocità verticale); a 120 è duro, a 140 durissimo (atterri sulla risalita). */
export const JMP={H:0.8,L0:10,Lr:14,dip:3.6,Ld:60,Lu:40,S1:130,WIN:14,WOUT:26};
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
let JBOX=null;
function HjR(x,y){
  if(!JBOX){ let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; for(let i=0;i<=JMP.S1;i++){x0=Math.min(x0,CL[i][0]);x1=Math.max(x1,CL[i][0]);y0=Math.min(y0,CL[i][1]);y1=Math.max(y1,CL[i][1]);}
    JBOX=[x0-JMP.WOUT,x1+JMP.WOUT,y0-JMP.WOUT,y1+JMP.WOUT]; }
  if(x<JBOX[0]||x>JBOX[1]||y<JBOX[2]||y>JBOX[3]) return 0;
  let bj=0,bd=1e18; for(let i=0;i<=JMP.S1;i++){const dx=x-CL[i][0],dy=y-CL[i][1],d=dx*dx+dy*dy; if(d<bd){bd=d;bj=i;}}
  const t=(x-CL[bj][0])*TAN[bj][0]+(y-CL[bj][1])*TAN[bj][1], lat=Math.abs(-(x-CL[bj][0])*TAN[bj][1]+(y-CL[bj][1])*TAN[bj][0]);
  const m=1-smooth(JMP.WIN,JMP.WOUT,lat); if(m<=0) return 0;
  return m*jumpProf(Math.max(0,bj+t));
}
const BUMP_A=[98,-41], BUMP_B=[30,-48], BUMP_W=12, BUMP_H=0.07;
export function HmR(x,y){ let h=HjR(x,y); for(const [cx,cy,a,s] of HILLS){ const d2=(x-cx)**2+(y-cy)**2; h+=a*Math.exp(-d2/(2*s*s)); } return h; }
const smooth=(e0,e1,v)=>{ const t=Math.max(0,Math.min(1,(v-e0)/(e1-e0))); return t*t*(3-2*t); };
export function HbR(x,y){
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
