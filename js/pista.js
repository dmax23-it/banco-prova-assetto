import { stato } from './stato.js';
import { PISTE } from './piste.js';

/* =====================================================================
   PISTA
   1) una linea centrale chiusa, da pochi punti di controllo smussati (Catmull-Rom)
   2) ricampionata a 1 punto ogni metro
   3) disegnata UNA volta in una mappa del terreno a 2 pixel per metro:
      ogni pixel dice su cosa poggia la ruota (asfalto, cordolo, erba, ghiaia, barriera)
   ===================================================================== */
export const ASPH=0, KERB=1, GRASS=2, GRAVEL=3, WALL=4, TERRA=5;
export const fuori=t=>t>=GRASS&&t!==TERRA;              // superfici che non sono pista: con quattro ruote qui il giro non vale
// grip relativo, resistenza al rotolamento per ruota (N per m/s), nome
export const TERR = [
  {mu:1.00, roll:0,   name:'asfalto'},
  {mu:0.85, roll:25,  name:'cordolo'},
  {mu:0.55, roll:70,  name:'erba'},
  {mu:0.50, roll:220, name:'ghiaia'},
  {mu:0.50, roll:0,   name:'barriera'},
  {mu:1.00, roll:6,   name:'terra battuta'},            // il suo grip è un cursore (P.teMu), come la forma della curva della gomma
];
export const HALF=9, KERBW=1.6, GRASSW=10;        // mezza larghezza asfalto (carreggiata di 18 m, stile GeneRally), cordolo, erba (m)

/* Qui sotto tutto è "let" e non "const": caricaPista() lo ricalcola quando si cambia pista.
   Chi ha importato questi nomi vede da solo il valore nuovo: negli import dei moduli il nome resta collegato all'originale. */
export let PISTA, CL, N, TAN, CURV, RL, RL_DS, RCURV, minX, minY, maxX, maxY, pathAll, pathKerb, pathGravel, pathTerra, MW, MH, TMAP;
export const inTerra=i=>!!PISTA.terra&&i>=PISTA.terra[0]&&i<=PISTA.terra[1];   // il metro i della linea centrale è in terra?

export const MPX=2;                                     // pixel per metro della mappa del terreno
const MARGIN=HALF+KERBW+GRASSW+15;                      // bordo attorno alla pista

function buildCenterline(ctrl){
  const n=ctrl.length, dense=[];
  for(let i=0;i<n;i++){
    const p0=ctrl[(i-1+n)%n],p1=ctrl[i],p2=ctrl[(i+1)%n],p3=ctrl[(i+2)%n];
    for(let k=0;k<30;k++){
      const t=k/30,t2=t*t,t3=t2*t;
      const f=(a,b,c,d)=>0.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);
      dense.push([f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])]);
    }
  }
  // ricampionamento a passo costante di 1 m
  const out=[[...dense[0]]]; let carry=0;
  for(let i=0;i<dense.length;i++){
    const a=dense[i], b=dense[(i+1)%dense.length];
    const seg=Math.hypot(b[0]-a[0],b[1]-a[1]); let d=1-carry;
    while(d<=seg){ out.push([a[0]+(b[0]-a[0])*d/seg, a[1]+(b[1]-a[1])*d/seg]); d+=1; }
    carry=seg-(d-1);
  }
  out.pop();
  return out;
}

/* =====================================================================
   TRAIETTORIA IDEALE (approssimata)
   Algoritmo K1999 di Rémi Coulom: ogni punto si sposta di lato finché la sua curvatura è la media di quella dei vicini.
   Risultato: curvatura che cambia in modo graduale = raggi più grandi possibile = esterno, corda, esterno.
   Il centro dell'auto resta entro ±RL_W dalla mezzeria: auto (~0,9 m per lato) più 0,9 m di margine per lato,
   cioè il 10% della larghezza lasciato libero. Chi è bravo può allargare ancora.
   ===================================================================== */
export const RL_W=HALF-0.9-0.9;
function racingLine(W){
  const off=new Float64Array(N), nx=TAN.map(t=>-t[1]), ny=TAN.map(t=>t[0]);
  const P=i=>{i=(i%N+N)%N;return [CL[i][0]+nx[i]*off[i],CL[i][1]+ny[i]*off[i]]};
  const men=(a,b,c)=>{const abx=b[0]-a[0],aby=b[1]-a[1],bcx=c[0]-b[0],bcy=c[1]-b[1],acx=c[0]-a[0],acy=c[1]-a[1];
    return 2*(abx*bcy-aby*bcx)/(Math.hypot(abx,aby)*Math.hypot(bcx,bcy)*Math.hypot(acx,acy))};
  // K1999 (R. Coulom): sposta ogni punto finché la sua curvatura è la media di quelle dei vicini, a passi via via più fini
  for(const s of [32,16,8,4,2,1]){
    for(let it=0;it<(s>2?60:30);it++){
      for(let i=0;i<N;i+=s){
        const pp=P(i-2*s),p=P(i-s),n=P(i+s),nn=P(i+2*s);
        const target=(men(P(i-2*s),P(i-s),P(i))+men(P(i),P(i+s),P(i+2*s)))/2;
        const o0=off[i]; const k0=men(p,P(i),n); off[i]=o0+1e-3; const k1=men(p,P(i),n); off[i]=o0;
        const dk=(k1-k0)/1e-3; if(Math.abs(dk)<1e-9) continue;
        let o=o0+0.8*(target-k0)/dk; off[i]=Math.max(-W,Math.min(W,o));
      }
      // interpola gli scostamenti dei punti intermedi
      if(s>1) for(let i=0;i<N;i+=s){const j=(i+s)%N; for(let k=1;k<s;k++){const q=(i+k)%N; if(q===j) break; off[q]=off[i]+(off[j]-off[i])*k/s;}}
    }
  }
  const px=[],py=[]; for(let i=0;i<N;i++){const q=P(i);px.push(q[0]);py.push(q[1]);} return {off,px,py};
}

export function caricaPista(id){
PISTA=PISTE[id]; CL=buildCenterline(PISTA.ctrl); N=CL.length;
TAN=CL.map((p,i)=>{const a=CL[(i-2+N)%N],b=CL[(i+2)%N],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[0]-a[0])/l,(b[1]-a[1])/l];});
// curvatura con segno (positiva = curva a sinistra)
CURV=TAN.map((t,i)=>{const a=TAN[(i-3+N)%N],b=TAN[(i+3)%N];return (a[0]*b[1]-a[1]*b[0])/6;});

RL=(()=>{const r=racingLine(RL_W); return r.px.map((x,i)=>[x,r.py[i]]);})();
RL_DS=RL.map((p,i)=>{const q=RL[(i+1)%N]; return Math.hypot(q[0]-p[0],q[1]-p[1]);});   // metri tra un punto e il successivo
RCURV=RL.map((p,i)=>{const a=RL[(i-3+N)%N], b=RL[(i+3)%N]; const ax=p[0]-a[0],ay=p[1]-a[1],bx=b[0]-p[0],by=b[1]-p[1];
  const la=Math.hypot(ax,ay), lb=Math.hypot(bx,by); return (ax*by-ay*bx)/(la*lb)/((la+lb)/2);});

minX=1e9; minY=1e9; maxX=-1e9; maxY=-1e9;
for(const [x,y] of CL){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
minX-=MARGIN;minY-=MARGIN;maxX+=MARGIN;maxY+=MARGIN;

// percorsi riusati sia per la mappa del terreno sia per il disegno a schermo
pathAll=new Path2D(); CL.forEach((p,i)=>i?pathAll.lineTo(p[0],p[1]):pathAll.moveTo(p[0],p[1])); pathAll.closePath();
pathKerb=new Path2D(); pathGravel=new Path2D();
pathTerra=new Path2D(); if(PISTA.terra) for(let i=PISTA.terra[0];i<=PISTA.terra[1];i++) i>PISTA.terra[0]?pathTerra.lineTo(CL[i][0],CL[i][1]):pathTerra.moveTo(CL[i][0],CL[i][1]);
{ // cordoli dove il raggio di curva è sotto i 90 m, ghiaia all'esterno sotto i 55 m
  const hot=CURV.map(k=>Math.abs(k)>1/90); const ext=hot.map((_,i)=>{for(let k=-6;k<=6;k++) if(hot[(i+k+N)%N]) return true; return false;});
  let on=false;
  for(let i=0;i<=N;i++){const j=i%N; if(ext[j]&&!inTerra(j-3)&&!inTerra(j+3)){ if(!on){pathKerb.moveTo(CL[j][0],CL[j][1]); on=true;} else pathKerb.lineTo(CL[j][0],CL[j][1]); } else on=false;}
  for(let i=0;i<N;i+=4){ const k=CURV[i]; if(Math.abs(k)<1/55) continue;
    const s=k>0?1:-1, nx=TAN[i][1]*s, ny=-TAN[i][0]*s, off=HALF+KERBW+6.5;   // resta dentro la barriera   // normale verso l'esterno
    const cx=CL[i][0]+nx*off, cy=CL[i][1]+ny*off; pathGravel.moveTo(cx+7,cy); pathGravel.arc(cx,cy,7,0,Math.PI*2); }
}
// mappa del terreno: colori "codice" disegnati su una tela nascosta, poi convertiti in un array di id
MW=Math.ceil((maxX-minX)*MPX); MH=Math.ceil((maxY-minY)*MPX);
TMAP=new Uint8Array(MW*MH).fill(WALL);
{
  const oc=document.createElement('canvas'); oc.width=MW; oc.height=MH; const o=oc.getContext('2d');
  o.setTransform(MPX,0,0,-MPX,-minX*MPX,maxY*MPX); o.lineJoin='round'; o.lineCap='round';
  o.strokeStyle='#00ff00'; o.lineWidth=2*(HALF+KERBW+GRASSW); o.stroke(pathAll);
  o.fillStyle='#ffff00'; o.fill(pathGravel);
  o.strokeStyle='#ff0000'; o.lineWidth=2*(HALF+KERBW); o.stroke(pathKerb);
  o.strokeStyle='#0000ff'; o.lineWidth=2*HALF; o.stroke(pathAll);
  const d=o.getImageData(0,0,MW,MH).data;
  for(let i=0;i<MW*MH;i++){
    const r=d[i*4],gg=d[i*4+1],b=d[i*4+2],a=d[i*4+3];
    if(a<100) continue;                      // vuoto = barriera
    if(b>r&&b>gg) TMAP[i]=ASPH; else if(r>110&&gg>110) TMAP[i]=GRAVEL; else if(r>gg) TMAP[i]=KERB; else TMAP[i]=GRASS;
  }
  if(PISTA.terra){                           // la terra si stende DOPO e solo dove c'era asfalto, su una tela pulita: nessun colore da distinguere
    o.globalCompositeOperation='copy'; o.lineCap='butt'; o.strokeStyle='#fff'; o.lineWidth=2*HALF+1; o.stroke(pathTerra);
    const q=o.getImageData(0,0,MW,MH).data; for(let i=0;i<MW*MH;i++) if(q[i*4+3]>127&&TMAP[i]===ASPH) TMAP[i]=TERRA;
  }
}
}
caricaPista(stato.pista);

export function terrainAt(x,y){
  if(stato.mode!=='pista') return ASPH;
  const ix=((x-minX)*MPX)|0, iy=((maxY-y)*MPX)|0;
  if(ix<0||iy<0||ix>=MW||iy>=MH) return WALL;
  return TMAP[iy*MW+ix];
}
// punto della linea centrale più vicino: ricerca locale (veloce), globale se ci si perde

export function nearestIdx(x,y,from,win){
  let best=from, bd=1e18;
  if(win>=N/2){ for(let i=0;i<N;i++){const dx=CL[i][0]-x,dy=CL[i][1]-y,d=dx*dx+dy*dy; if(d<bd){bd=d;best=i;}} }
  else for(let k=-win;k<=win;k++){const i=(from+k+N)%N,dx=CL[i][0]-x,dy=CL[i][1]-y,d=dx*dx+dy*dy; if(d<bd){bd=d;best=i;}}
  return [best,Math.sqrt(bd)];
}
