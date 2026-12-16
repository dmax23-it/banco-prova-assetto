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
export let HALF=9; export const KERBW=1.6, GRASSW=10;   // mezza larghezza asfalto (18 m, stile GeneRally, se la pista non dice altro con "larga"), cordolo, erba (m)

/* Qui sotto tutto è "let" e non "const": caricaPista() lo ricalcola quando si cambia pista.
   Chi ha importato questi nomi vede da solo il valore nuovo: negli import dei moduli il nome resta collegato all'originale. */
export let PISTA, CL, N, TAN, CURV, RL, RL_DS, RCURV, minX, minY, maxX, maxY, pathAll, pathKerb, CORDOLI, pathGravel, pathTerra, MW, MH, TMAP;
export const inTerra=i=>!!PISTA.terra&&i>=PISTA.terra[0]&&i<=PISTA.terra[1];   // il metro i della linea centrale è in terra?

export const MPX=2;                                     // pixel per metro della mappa del terreno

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
export let RL_W=HALF-0.9-0.9;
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

/* =====================================================================
   PISTE A TRATTI: [metri, raggio, salita %, inclinazione °], uno dopo l'altro come li percorri.
   Le altre piste passano per dei punti e hanno colline; qui si scrive la strada, e quota e inclinazione sono sue. Tre passaggi:
   1) ogni valore viene "lisciato" su qualche decina di metri: una strada vera non passa di colpo da dritta a curva, né da salita a discesa.
      Per la quota è quello che decide quanto è secco uno scollino: raggio = metri di lisciatura / cambio di pendenza
   2) curvatura → direzione → posizione, sommando metro per metro; salita → quota allo stesso modo
   3) i pochi centimetri che mancano perché il giro si chiuda si spalmano su tutta la lunghezza
   ===================================================================== */
export let QUOTA=null, INCL=null;                       // quota (m) e inclinazione (tangente, + = più basso a sinistra) per ogni metro; null sulle piste a punti
const LISCIO={curva:25, quota:51, incl:45};             // metri (dispari)
function liscia(a,w){ const n=a.length, h=w>>1; for(let giro=0;giro<2;giro++){ const b=new Float64Array(n); let s=0; for(let j=-h;j<=h;j++) s+=a[(j+n)%n];
    for(let i=0;i<n;i++){ b[i]=s/w; s+=a[(i+h+1)%n]-a[(i-h+n)%n]; } a=b; } return a; }
function daTratti(tr){
  const L=tr.reduce((s,t)=>s+t[0],0), n=Math.round(L), ds=L/n;
  /* media del valore dentro ogni metro: i confini dei tratti non cadono su metri interi */
  const perMetro=f=>{ const a=new Float64Array(n); let s=0; for(const t of tr){ const e=s+t[0], v=f(t); for(let i=Math.floor(s/ds);i<n&&i*ds<e;i++) a[i]+=v*(Math.min(e,(i+1)*ds)-Math.max(s,i*ds))/ds; s=e; } return a; };
  const somma=a=>a.reduce((s,v)=>s+v,0);
  const k=liscia(perMetro(t=>t[1]?1/t[1]:0),LISCIO.curva), avanzo=(Math.sign(somma(k))*2*Math.PI/ds-somma(k))/n;
  const p=perMetro(t=>t[2]/100), q=liscia(p,LISCIO.quota), dq=somma(q)/n;
  const cl=[]; let x=0,y=0,h=0,z=0; QUOTA=new Float64Array(n);
  for(let i=0;i<n;i++){ cl.push([x,y]); QUOTA[i]=z; const kk=(k[i]+avanzo)*ds; x+=Math.cos(h+kk/2)*ds; y+=Math.sin(h+kk/2)*ds; h+=kk; z+=(q[i]-dq)*ds; }
  for(let i=0;i<n;i++){ cl[i][0]-=x*i/n; cl[i][1]-=y*i/n; }
  INCL=liscia(perMetro(t=>Math.tan(t[3]*Math.PI/180)),LISCIO.incl);
  return cl;
}
/* DOVE SONO SULLA STRADA: da un punto (x, y) ai metri percorsi s (con la virgola) e ai metri di lato.
   Una griglia larga dice subito qual è il metro più vicino; poi poche correzioni di Newton trovano il piede della perpendicolare sulla curva
   liscia che passa per i punti. Serve preciso: un millimetro di scalino nella quota, a 250 km/h, si sentirebbe come un sasso */
const CELLA=4; let CEL=null, CW=0, CH=0; export let CORRIDOIO=0;   // fin dove (metri di lato) vale: oltre è paesaggio
function grigliaVicini(){
  CW=Math.ceil((maxX-minX)/CELLA)+1; CH=Math.ceil((maxY-minY)/CELLA)+1; CEL=new Int32Array(CW*CH).fill(-1); const bd=new Float32Array(CW*CH).fill(1e9), R=Math.ceil((CORRIDOIO+CELLA)/CELLA);
  for(let i=0;i<N;i++){ const cx=Math.round((CL[i][0]-minX)/CELLA), cy=Math.round((CL[i][1]-minY)/CELLA);
    for(let b=Math.max(0,cy-R);b<=Math.min(CH-1,cy+R);b++) for(let a=Math.max(0,cx-R);a<=Math.min(CW-1,cx+R);a++){ const d=(minX+a*CELLA-CL[i][0])**2+(minY+b*CELLA-CL[i][1])**2, o=b*CW+a; if(d<bd[o]){ bd[o]=d; CEL[o]=i; } } }
}
const QUI={x:NaN,y:NaN,ok:false,s:0,lat:0};
export function sullaStrada(x,y){
  if(x===QUI.x&&y===QUI.y) return QUI; QUI.x=x; QUI.y=y; QUI.ok=false;     // quota e buche chiedono lo stesso punto una dopo l'altra
  const a=Math.round((x-minX)/CELLA), b=Math.round((y-minY)/CELLA); if(!(a>=0&&b>=0&&a<CW&&b<CH)) return QUI;
  const i0=CEL[b*CW+a]; if(i0<0) return QUI;
  let s=i0, dx=0, dy=0, tx=1, ty=0;
  for(let n=0;n<8;n++){ const i=Math.floor(s), t=s-i, A=CL[(i-1+N)%N], B=CL[(i+N)%N], C=CL[(i+1+N)%N], D=CL[(i+2+N)%N];
    const X=j=>B[j]+t*0.5*(C[j]-A[j]+t*(2*A[j]-5*B[j]+4*C[j]-D[j]+t*(3*(B[j]-C[j])+D[j]-A[j]))), V=j=>0.5*(C[j]-A[j])+t*(2*A[j]-5*B[j]+4*C[j]-D[j]+t*1.5*(3*(B[j]-C[j])+D[j]-A[j]));
    dx=x-X(0); dy=y-X(1); tx=V(0); ty=V(1); const l2=tx*tx+ty*ty, lat=(dy*tx-dx*ty)/Math.sqrt(l2), c=(dx*tx+dy*ty)/l2/Math.max(0.2,1-CURV[(i+N)%N]*lat);
    s+=Math.max(-6,Math.min(6,c)); if(Math.abs(c)<1e-7) break; }
  QUI.s=((s%N)+N)%N; QUI.lat=(dy*tx-dx*ty)/Math.hypot(tx,ty); QUI.ok=Math.abs(QUI.lat)<=CORRIDOIO; return QUI;
}
/* valore di una tabella "uno per metro" a metà tra un metro e l'altro, senza spigoli */
export function traMetri(a,s){ const i=Math.floor(s), t=s-i, A=a[(i-1+N)%N], B=a[i%N], C=a[(i+1)%N], D=a[(i+2)%N]; return B+t*0.5*(C-A+t*(2*A-5*B+4*C-D+t*(3*(B-C)+D-A))); }

export function caricaPista(id){
PISTA=PISTE[id]; HALF=(PISTA.larga||18)/2; RL_W=HALF-0.9-0.9; QUOTA=INCL=null; CL=PISTA.tratti?daTratti(PISTA.tratti):buildCenterline(PISTA.ctrl); N=CL.length;
const MARGIN=HALF+KERBW+GRASSW+15;                      // bordo attorno alla pista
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
CORRIDOIO=HALF+KERBW+GRASSW+12; QUI.x=NaN; if(QUOTA) grigliaVicini();

// percorsi riusati sia per la mappa del terreno sia per il disegno a schermo
pathAll=new Path2D(); CL.forEach((p,i)=>i?pathAll.lineTo(p[0],p[1]):pathAll.moveTo(p[0],p[1])); pathAll.closePath();
pathKerb=new Path2D(); pathGravel=new Path2D();
pathTerra=new Path2D(); if(PISTA.terra) for(let i=PISTA.terra[0];i<=PISTA.terra[1];i++) i>PISTA.terra[0]?pathTerra.lineTo(CL[i][0],CL[i][1]):pathTerra.moveTo(CL[i][0],CL[i][1]);
{ // cordoli dove il raggio di curva è sotto i 90 m, ghiaia all'esterno sotto i 55 m (su una pista più larga, in proporzione)
  const hot=CURV.map(k=>Math.abs(k)>1/(10*HALF)); const ext=hot.map((_,i)=>{for(let k=-6;k<=6;k++) if(hot[(i+k+N)%N]) return true; return false;});
  if(QUOTA) for(let i=0;i<N;i++) if(!ext[i]&&ext[(i+N-1)%N]){ let k=0; while(k<30&&!ext[(i+k)%N]) k++; if(k<30) for(let j=0;j<k;j++) ext[(i+j)%N]=true; }   // tra due curve attaccate il cordolo non si interrompe per pochi metri
  CORDOLI=ext;
  let on=false;
  for(let i=0;i<=N;i++){const j=i%N; if(ext[j]&&!inTerra(j-3)&&!inTerra(j+3)){ if(!on){pathKerb.moveTo(CL[j][0],CL[j][1]); on=true;} else pathKerb.lineTo(CL[j][0],CL[j][1]); } else on=false;}
  for(let i=0;i<N;i+=4){ const k=CURV[i]; if(Math.abs(k)<1/(55/9*HALF)) continue;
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
  o.lineCap=QUOTA?'butt':'round'; o.strokeStyle='#ff0000'; o.lineWidth=2*(HALF+KERBW); o.stroke(pathKerb); o.lineCap='round';   // su una pista larga la punta tonda allungherebbe il cordolo di 14 m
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
