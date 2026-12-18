/* =====================================================================
   LE FORME DELLE SETTE AUTO SPECIALI
   Qui c'è solo il disegno: quali sagome, dove, di che colore. Gli attrezzi (pezzi, vernici, ruote, parafanghi) stanno in carrozzeria.js, che li passa a ogni forma.
   Due attrezzi fanno quasi tutto:
   - guscio: una fila di sagome dal muso alla coda, come le ordinate di una nave. [x, mezza larghezza, fondo, sommità]
   - volta: l'abitacolo, stessa idea ma più stretto in alto. [x, base, tetto, mezza larghezza in basso, mezza larghezza in alto]
     I vetri sono toppe appoggiate sulla volta: "sopra" = parabrezza, tetto, lunotto; "fianco" = finestrini
   Assi: X = avanti (0 = centro tra gli assi), Y = in alto, Z = destra dell'auto. Misure in metri. Le ruote disegnate sono grandi il doppio del vero,
   quindi le proporzioni sono "da giocattolo": i tratti che fanno riconoscere l'auto sono esagerati apposta.
   x1 = punta del muso, x0 = fine della coda: seguono passo e sbalzi, così la forma regge anche muovendo il cursore del passo
   ===================================================================== */
import { CARS } from './parametri.js';
const NERO=0x16171a, VETRO=0x10161e, FARO=0xfff6d8, BIANCO=0xffffff, GRIGIO=0x8f949b;
/* numeri e stelle sono bianchi; se l'auto è già chiara (Iris, in gara) prendono il colore d'accento del pilota, come le strisce delle altre */
const luce=c=>((c>>16)*.3+(c>>8&255)*.59+(c&255)*.11)/255, segno=(col,acc)=>luce(col)>.72?(luce(acc)<.6?acc:NERO):0xf6f4ee;
/* LIVREA. sua = i colori di serie: è la tua auto. Gli avversari hanno i loro; chi ha una tinta vicina a quella di serie (simile) si veste a rovescio, con le superfici grandi nel colore d'accento: in gara non deve sembrare la tua */
const livrea=C=>{ const D=CARS[C.style], n=s=>parseInt(s.slice(1),16), a=n(C.col), b=n(D.col), sua=C.col===D.col&&C.acc===D.acc; return {sua,simile:!sua&&Math.hypot((a>>16)-(b>>16),(a>>8&255)-(b>>8&255),(a&255)-(b&255))<110}; };
/* seconda tinta: crema o nero, quella che stacca di più sia dalla vernice sia dall'accento */
const stacca=(col,acc)=>{ const q=t=>Math.min(Math.abs(luce(t)-luce(col)),Math.abs(luce(t)-luce(acc))); return q(0xf6f4ee)>=q(NERO)?0xf6f4ee:NERO; };
const due=fn=>{ for(const z of [-1,1]) fn(z); };

/* ala: una tavola tesa da un fianco all'altro, l = mezza larghezza. Ruota attorno al bordo davanti: ang = quanto si alza quello dietro (radianti), così l'aria la schiaccia in giù */
const asse=(pz,x,y,l,corda,sp,ang,c)=>{ const k=Math.cos(ang), q=Math.sin(ang), P=(a,h,z)=>[x-a*k-h*q,y+a*q-h*k,z]; pz.prisma([-l,l].map(z=>[P(0,0,z),P(corda*.5,-sp*.5,z),P(corda,0,z),P(corda*.5,sp,z)]),c); };

/* labbro sotto il bordo d'uscita dell'ala: alto h, cresce col carico. Da dietro un'ala più inclinata si vede di taglio e sembrerebbe più sottile: così invece si legge che spinge di più */
const labbro=(pz,x,y,l,ang,h,c)=>{ const k=Math.cos(ang), q=Math.sin(ang), P=(a,v,z)=>[x-a*k-v*q,y+a*q-v*k,z]; pz.prisma([-l,l].map(z=>[P(-.02,0,z),P(.022,-.012,z),P(.022,h,z),P(-.004,h,z)]),c); };

/* attrezzi legati ai pezzi di QUESTA auto */
export function attrezzi(k){ const {vet}=k;
  const guscio=(pz,ord,col,s=.13)=>{ pz.prisma(ord.map(([x,l,B,A])=>{ const h=A-B, q=Math.min(s,l*.4); return [[x,B,-l*.9],[x,B+h*.25,-l],[x,A-h*.3,-l],[x,A,-l+q],[x,A,l-q],[x,A-h*.3,l],[x,B+h*.25,l],[x,B,l*.9]]; }),col);
    const alt=x=>{ for(let i=0;i+1<ord.length;i++){ const a=ord[i],b=ord[i+1]; if(x<=a[0]&&x>=b[0]) return a[3]+(b[3]-a[3])*(a[0]-x)/(a[0]-b[0]); } return x>ord[0][0]?ord[0][3]:ord[ord.length-1][3]; };
    /* nastro sul cofano o sulla coda: da, a (da davanti a dietro), centro z, mezza larghezza */
    const nastro=(p,da,a,z,l,c,su=.014)=>p.prisma([da,...ord.map(o=>o[0]).filter(x=>x<da-.01&&x>a+.01),a].map(x=>[[x,alt(x)-.03,z-l],[x,alt(x)+su,z-l],[x,alt(x)+su,z+l],[x,alt(x)-.03,z+l]]),c);
    return {alt,nastro}; };
  const volta=(pz,sez,col)=>{ const smu=([,b,t])=>Math.min(.06,(t-b)*.4);
    pz.prisma(sez.map(s=>{ const [x,b,t,wb,wt]=s, c=smu(s); return [[x,b,-wb],[x,t-c,-wt],[x,t,-wt+c*1.5],[x,t,wt-c*1.5],[x,t-c,wt],[x,b,wb]]; }),col);
    const in_=x=>{ for(let i=0;i+1<sez.length;i++){ const a=sez[i],b=sez[i+1]; if(x<=a[0]+1e-9&&x>=b[0]-1e-9){ const u=(a[0]-x)/(a[0]-b[0]); return a.map((v,j)=>v+(b[j]-v)*u); } } return sez[0]; };
    const xs=(da,a)=>[da,...sez.map(s=>s[0]).filter(x=>x<da-.01&&x>a+.01),a];
    /* toppa sul tetto: un nastro solo, staccato dalla lamiera di su lungo la perpendicolare. Dove la pendenza cambia uso la perpendicolare di mezzo (come l'angolo di una cornice):
       a tratti separati le punte si accavallerebbero a un millimetro l'una dall'altra, e in movimento sfarfallano */
    const sopra=(p,da,a,f,c,su=.014,z0=0)=>{ const S=xs(da,a).map(in_), N=S.slice(1).map((B,i)=>{ const A=S[i], dx=A[0]-B[0], dy=A[2]-B[2], n=Math.hypot(dx,dy); return [-dy/n,dx/n]; });
      p.prisma(S.map((s,i)=>{ const u=N[Math.max(0,i-1)], v=N[Math.min(N.length-1,i)], k=su/(1+u[0]*v[0]+u[1]*v[1]), nx=(u[0]+v[0])*k, ny=(u[1]+v[1])*k, q=(s[4]-smu(s)*1.5)*f;
        return [[s[0]-nx,s[2]-ny,z0-q],[s[0]+nx,s[2]+ny,z0-q],[s[0]+nx,s[2]+ny,z0+q],[s[0]-nx,s[2]-ny,z0+q]]; }),c); };
    /* intero = un vetro solo, teso tra i due capi e un po' più in fuori: dove il tetto scende la fiancata è svirgolata e spunterebbe a schegge */
    const fianco=(da,a,v0,v1,intero=false)=>{ const c=VETRO, p=vet, su=intero?.035:.013, L=intero?[da,a]:xs(da,a), at=(s,v)=>{ const t=s[2]-smu(s); return [s[1]+(t-s[1])*v,s[3]+(s[4]-s[3])*v]; };
      due(z=>{ for(let i=0;i+1<L.length;i++){ const P=(x,v)=>{ const [y,w]=at(in_(x),v); return [x,y+.004,z*(w+su)]; }, q=[P(L[i],v0),P(L[i+1],v0),P(L[i+1],v1),P(L[i],v1)], d=[q[0][0],q[0][1],0]; p.tri(q[0],q[1],q[2],d,k.tinta(c)); p.tri(q[0],q[2],q[3],d,k.tinta(c)); } }); };
    return {sopra,fianco,in_}; };
  /* disco con l'asse lungo X (fari tondi, ruota di scorta) */
  const disco=(pz,x,y,z,r,l,c,n=10,r2=r)=>pz.prisma([[x-l/2,r],[x+l/2,r2]].map(([X,q])=>Array.from({length:n},(_,i)=>{ const t=(i+.5)/n*2*Math.PI; return [X,y+Math.sin(t)*q,z+Math.cos(t)*q]; })),c);
  /* faro tondo rivolto in avanti e un po' in su: dalla telecamera alta un faro verticale si vede di taglio e sembra una scheggia. da, a = spessore lungo il suo asse */
  const faro=(pz,x,y,z,r,da,a,c,r2=r,su=.68,av=.73)=>pz.prisma([[da,r],[a,r2]].map(([h,q])=>Array.from({length:12},(_,i)=>{ const t=-(i+.5)/12*2*Math.PI, s=Math.sin(t)*q; return [x-s*su+h*av,y+s*av+h*su,z+Math.cos(t)*q]; })),c);
  return {guscio,volta,disco,faro}; }

export const FORME={

/* DUE CAVILLI. Si riconosce da: cofano stretto a ogiva, parafanghi gonfi staccati, faroni tondi appesi fuori, tettuccio di tela ad arco unico fino alla coda */
cavilli(k){ const {ver,opa,vet,far,sto,x0,x1,COL,TETTO,attr}=k, {guscio,volta,faro}=attr, cr=x1-1.18;      // cr = dove finisce il cofano
  guscio(ver,[[cr+.12,.62,-.30,.40],[cr-.2,.72,-.30,.42],[x0+.30,.72,-.30,.42],[x0+.06,.66,-.26,.38],[x0,.60,-.20,.28]],COL);      // scatola sotto i finestrini
  const c=guscio(ver,[[x1,.22,-.16,.10],[x1-.10,.31,-.22,.24],[x1-.45,.40,-.26,.36],[cr+.02,.56,-.28,.47]],COL,.16);                 // cofano
  for(const z of [-.2,-.07,.07,.2]) c.nastro(opa,x1-.42,cr+.16,z,.016,0x5d7f86,.02);                                     // nervature
  opa.scatola(x1+.005,-.02,0,.05,.22,.40,NERO,1,.8); for(const y of [-.06,.02]) far.scatola(x1+.035,y,0,.02,.025,.34,0xc9ccd2);
  opa.scatola(x1+.03,-.22,0,.10,.10,1.25,GRIGIO);                                                                        // paraurti a tubo
  due(z=>{ faro(ver,x1-.33,.45,z*.50,.13,-.20,.02,COL,.20); faro(far,x1-.33,.45,z*.50,.17,.0,.05,FARO,.15); opa.scatola(x1-.45,.30,z*.30,.06,.06,.5,NERO); });
  const v=volta(ver,[[cr+.10,.40,.44,.68,.62],[cr-.16,.40,1.00,.69,.55],[cr-.50,.40,1.14,.69,.54],[cr-.85,.40,1.19,.69,.54],[cr-1.15,.40,1.16,.69,.54],[cr-1.65,.40,1.00,.69,.54],[x0+.30,.40,.76,.69,.54],[x0+.04,.36,.42,.66,.56]],COL);
  v.sopra(vet,cr+.06,cr-.13,.92,VETRO); v.fianco(cr-.10,cr-.72,.18,.86); v.fianco(cr-.80,cr-1.36,.18,.86); v.fianco(cr-1.44,cr-1.98,.22,.82,true);
  v.sopra(ver,cr-.20,x0+.62,1.12,TETTO,.035); for(let i=0;i<6;i++){ const x=cr-.26-i*.28; if(x>x0+.70) v.sopra(opa,x,x-.05,1.20,0xa89a76,.07); }      // tela e centine
  v.sopra(vet,x0+.54,x0+.30,.8,VETRO); v.sopra(opa,x0+.22,x0+.08,.9,NERO,.016);
  due(z=>{ sto.scatola(x0-.01,.24,z*.50,.12,.30,.18,BIANCO); ver.scatola(cr-.02,.60,z*.74,.07,.10,.26,COL); });
  opa.scatola(x0-.02,-.18,0,.10,.10,1.2,GRIGIO); opa.scatola(k.ox,-.28,0,1.5,.08,1.36,NERO); },

/* MERENDERS. Una scatola: spigoli vivi, parabrezza dritto, frecce appoggiate sui parafanghi, ruota di scorta sul portellone */
merenders(k){ const {ver,opa,vet,far,sto,x0,x1,yt,W,COL,attr}=k, {guscio,volta,disco}=attr, cr=x1-1.12, coda=x0+.12;
  guscio(ver,[[x1,W*.98,-.14,yt-.008],[x1-.04,W,-.26,yt],[cr,W,-.28,yt+.02],[coda,W,-.28,yt+.02]],COL,.05);
  ver.prisma([x1-.08,cr+.04].map(x=>[[x,yt-.01,-.46],[x,yt+.055,-.42],[x,yt+.055,.42],[x,yt-.01,.46]]),COL);              // gobba piatta sul cofano
  due(z=>opa.scatola((x1+cr)/2,yt+.012,z*.50,.86,.014,.02,NERO));
  opa.scatola(x1+.005,yt-.30,0,.05,.34,W*1.86,NERO); for(const y of [-.40,-.30,-.20]) ver.scatola(x1+.035,yt+y,0,.02,.035,.62,0xb8bdc4);
  due(z=>{ disco(far,x1+.022,yt-.30,z*.56,.135,.036,FARO,12);      /* dentro la mascherina: se sporgono sopra, di profilo resta una scheggia bianca */ ver.scatola(x1-.22,yt+.04,z*(W-.12),.36,.09,.19,COL,.85,.85); far.scatola(x1-.20,yt+.115,z*(W-.12),.24,.08,.14,0xff9418,.75,.75); });      // fari tondi e frecce: il suo tratto più famoso
  opa.scatola(x1+.06,-.20,0,.18,.20,W*2.06,NERO); opa.scatola(coda-.06,-.20,0,.16,.18,W*2.04,NERO);
  due(z=>{ opa.scatola(-.05,yt-.30,z*(W+.005),k.C.L-1.37,.07,.03,NERO);      /* finisce sotto il bordo dei parafanghi, se no rispunta nel vano ruota */ opa.scatola(k.ox,-.30,z*(W+.04),k.C.L*.52,.06,.22,NERO); });
  const v=volta(ver,[[cr+.06,yt,yt+.05,W-.05,W-.07],[cr-.10,yt,yt+.72,W-.04,W-.11],[cr-.16,yt,yt+.76,W-.04,W-.11],[coda+.10,yt,yt+.76,W-.04,W-.11],[coda,yt,yt+.72,W-.04,W-.12]],COL);      // tetto dello stesso colore: di due colori sembra un'altra fuoristrada, inglese
  v.sopra(vet,cr+.04,cr-.08,.95,VETRO,.018); v.fianco(cr-.22,cr-.86,.16,.88); v.fianco(cr-.96,cr-1.62,.16,.88); v.fianco(cr-1.72,coda+.14,.16,.88);
  due(z=>{ opa.scatola((cr+coda)/2-.05,yt+.80,z*(W-.20),(cr-coda)*.80,.04,.04,NERO); vet.scatola(coda-.006,yt+.46,z*.44,.02,.40,.30,VETRO); });      // portapacchi; lunotti ai lati della scorta
  disco(opa,coda-.14,yt+.10,.06,.44,.22,NERO,14); disco(ver,coda-.27,yt+.10,.06,.34,.06,0xb8bdc4,14,.36); disco(ver,coda-.31,yt+.10,.06,.16,.04,COL,10,.2);
  due(z=>{ sto.scatola(coda-.05,yt+.07,z*(W-.13),.12,.28,.17,BIANCO);      /* sopra i parafanghi, se no le ruote giganti li coprono */ ver.scatola(cr-.06,yt+.22,z*(W+.14),.08,.22,.18,NERO); }); },

/* CATORCHAM. Un siluro con le ruote fuori: niente tetto, fari su stecche, parafanghi da bicicletta davanti, roll-bar, chi guida è all'aria */
catorcham(k){ const {ver,opa,vet,far,sto,x0,x1,COL,ACC,attr}=k, {guscio,disco,faro}=attr, pa=-.02, se=-.78;      // pa = parabrezza, se = schienali
  const c=guscio(ver,[[x1,.20,-.20,-.02],[x1-.06,.27,-.25,.06],[x1-.30,.33,-.28,.14],[x1-.95,.42,-.30,.25],[pa+.12,.52,-.30,.33],[pa-.05,.55,-.30,.33]],COL,.15);
  guscio(ver,[[pa-.03,.55,-.30,.12],[se+.02,.58,-.30,.12]],NERO,.05); due(z=>ver.scatola((pa+se)/2,.02,z*.565,pa-se+.06,.62,.10,COL));      // abitacolo scavato e fiancate
  guscio(ver,[[se+.04,.58,-.30,.34],[x0+.10,.56,-.26,.34],[x0,.52,-.18,.28]],COL,.10);
  c.nastro(ver,x1-.02,pa+.14,0,.11,ACC,.016); ver.prisma([se+.02,x0+.04].map(x=>[[x,.30,-.11],[x,.355,-.11],[x,.355,.11],[x,.30,.11]]),ACC);
  guscio(opa,[[x1+.015,.14,-.15,-.05],[x1-.03,.17,-.17,-.02]],NERO,.05);                                                      // bocca
  for(let i=0;i<4;i++) c.nastro(opa,x1-1.0-i*.09,x1-1.045-i*.09,.28,.07,NERO,.018);                                        // feritoie
  due(z=>{ opa.scatola(x1-.62,.14,z*.44,.05,.05,.36,NERO); faro(ver,x1-.58,.30,z*.50,.10,-.18,.02,COL,.165); faro(far,x1-.58,.30,z*.50,.14,.0,.05,FARO,.125);
    for(const dx of [.16,-.16]) opa.prisma([[[k.C.L/2+dx,-.16,z*.30],[k.C.L/2+dx,-.11,z*.30],[k.C.L/2+dx+.06,-.11,z*.30],[k.C.L/2+dx+.06,-.16,z*.30]],[[k.C.L/2-.08,-.30,z*.85],[k.C.L/2-.08,-.25,z*.85],[k.C.L/2-.02,-.25,z*.85],[k.C.L/2-.02,-.30,z*.85]]],NERO); });      // triangoli delle sospensioni
  opa.scatola(x1-1.25,-.06,.56,1.05,.09,.10,GRIGIO); opa.scatola(-.28,-.16,.62,.95,.11,.12,GRIGIO);                        // scarico lungo il fianco
  vet.prisma([[[pa+.03,.33,-.48],[pa+.05,.33,-.48],[pa+.05,.33,.48],[pa+.03,.33,.48]],[[pa-.12,.62,-.43],[pa-.10,.62,-.43],[pa-.10,.62,.43],[pa-.12,.62,.43]]],0x5f7f95); opa.scatola(pa-.11,.64,0,.05,.05,.94,0xd5d9de);
  due(z=>opa.prisma([[pa+.04,.32,.48],[pa-.11,.64,.44]].map(([x,y,l])=>[[x-.03,y,z*l-.025],[x+.03,y,z*l-.025],[x+.03,y,z*l+.025],[x-.03,y,z*l+.025]]),0xd5d9de));      // cornice chiara: è lei che fa vedere il parabrezza
  due(z=>{ opa.scatola(se+.13,.26,z*.26,.14,.44,.38,0x2a2c31,.8,.9); opa.scatola(se-.06,.50,z*.46,.06,.42,.06,GRIGIO); }); opa.scatola(se-.06,.72,0,.06,.06,.98,GRIGIO);      // sedili e roll-bar
  opa.scatola(se+.30,.30,-.26,.26,.26,.34,0x2b3d66,.8,.8); disco(ver,se+.26,.56,-.26,.13,.10,ACC,10,.155); disco(ver,se+.35,.56,-.26,.155,.08,ACC,10,.13); vet.scatola(se+.395,.57,-.26,.02,.07,.19,VETRO);      // pilota: tuta e casco
  opa.scatola(pa-.20,.32,-.26,.03,.18,.20,NERO);                                                                           // volante
  opa.scatola(x0-.01,.02,0,.06,.24,.80,NERO); due(z=>{ sto.scatola(x0-.02,.19,z*.44,.12,.28,.18,BIANCO); }); },

/* PORCHETTA TURBO. Fari tondi in cima ai parafanghi, cofano basso, tetto che scende in un arco solo fino al paraurti, fianchi larghi dietro, alettone a vassoio */
porchetta(k){ const {ver,opa,vet,far,sto,x0,x1,W,COL,ACC,attr}=k, {guscio,volta,faro}=attr, cr=x1-1.28;
  /* muso: il cofano parte da dietro il paraurti e sale basso fino al parabrezza, più basso dei parafanghi. Quasi dritto: con una piega a metà, di fianco faceva il gomito */
  const c=guscio(ver,[[x1-.08,W*.93,-.28,-.02],[x1-.45,W*.96,-.30,.10],[cr,W*.97,-.30,.28],[cr-1.0,W*.98,-.30,.32],[x0+.75,W*1.04,-.30,.32],[x0+.30,W*.98,-.28,.22],[x0+.05,W*.88,-.24,.08],[x0,W*.80,-.16,.0]],COL,.16);
  /* faro tondo QUASI DRITTO: 13° all'indietro. inc = quanto arretra la faccia per ogni metro che sale */
  const inc=Math.tan(13*Math.PI/180), fy=.175, fx=y=>x1-.20-(y-fy)*inc;
  due(z=>{ const zf=z*W*.75;
    /* dorsi dei parafanghi, dal faro al parabrezza. In sezione sono una gobba tonda a sette punti: dentro nascono dal cofano (che resta incavato in mezzo),
       in cima due smussi per lato, fuori scendono sulla spalla della fiancata alla stessa quota della scocca dietro, così la linea di cintura prosegue senza gradino.
       Davanti la sezione è grande quanto la cornice del faro; dietro si abbassa e si stringe fino a morire alla base del montante del parabrezza.
       [x, quota della cresta, centro della cresta, mezza larghezza della cresta, piede dentro, lato fuori]; davanti x segue la faccia inclinata del faro */
    const dorso=([x,yc,zc,w,zi,zo,ys])=>{ const X=y=>x==null?fx(y):x, yh=y=>c.alt(X(y))-.03, q=[[zi,yh(.1)],[zi+.035,yc-.075],[zc-w*.5,yc],[zc+w*.5,yc],[zo-.025,Math.max(yc-.075,ys+.01)],[zo,ys],[zo,-.1]];
      return q.map(([Z,y])=>[X(y),y,z*Z]); };
    /* ys = quota della spalla di fuori: sopra il muso sta alta, se no il passaruota (che cresce con le ruote) buca il dorso e di tre quarti lascia una fessura;
       verso il parabrezza scende alla spalla della scocca. L'ultima sezione sta tutta sotto la scocca.
       Il piede di dentro resta largo fino al parabrezza: più stretto, la parete del passaruota lontano spuntava sopra il cofano e da fianco si vedeva un triangolino.
       Cresta, centro e larghezza cambiano senza strappi da una sezione all'altra: una cresta più alta in mezzo piegava le facce e da fianco restava un triangolino in ombra */
    ver.prisma([[null,.33,.625,.15,.47,.785,.21],[x1-.32,.345,.635,.15,.46,.80,.23],[x1-.72,.352,.66,.135,.49,.81,.23],[cr+.10,.335,.69,.10,.52,.81,.17],[cr-.04,.29,.72,.08,.58,.81,.14],[cr-.20,.18,.75,.03,.70,.80,.10]].map(dorso),COL);
    /* il faro appoggiato su quella faccia, senza sporgere: cornice nera e vetro a cupola bassa (di fianco si vede la gobbetta, non una lineetta) */
    const su=Math.sin(13*Math.PI/180), av=Math.cos(13*Math.PI/180); faro(opa,fx(fy),fy,zf,.152,-.012,.016,NERO,.152,su,av); faro(far,fx(fy),fy,zf,.140,-.006,.030,FARO,.10,su,av);      // occhioni: la cornice copre quasi tutta la punta, la cupola sporge 3 cm
    /* paraurti: i fanali stanno nella fascia nera, arancione fuori e chiaro dentro; sotto, le prese d'aria */
    far.scatola(x1-.008,-.105,z*.58,.05,.07,.15,0xffa02a); far.scatola(x1-.008,-.105,z*.43,.05,.07,.14,0xe9ecef);
    for(const y of [-.20,-.235]) opa.scatola(x1-.02,y,z*.45,.04,.016,.34,NERO);
    opa.scatola(x1-.22,-.105,z*.797,.16,.04,.02,NERO); });      // la fascia nera sul fianco del paraurti, a filo: più in fuori, da dietro si vedrebbe come un trattino
  /* paraurti pieno, largo quanto i parafanghi: fronte dritta, angoli smussati in tre facce. La parte alta pende all'indietro e prende luce come il cofano */
  const pu=[[-.80,x1-.14],[-.76,x1-.04],[-.66,x1],[.66,x1],[.76,x1-.04],[.80,x1-.14]];
  ver.prisma(pu.map(([z,f])=>[[x1-.30,-.28,z],[f-.02,-.28,z],[f,-.20,z],[f,-.09,z],[f-.05,.02,z],[x1-.30,.05,z]]),COL);      // arriva fin sotto la punta del parafango: di fianco niente gradino
  /* fascia di gomma nera a tutta larghezza, alla quota dei fanali: segue gli stessi smussi */
  opa.prisma(pu.map(([z,f])=>[z*1.015,f+.012]).map(([z,x])=>[[x-.03,-.125,z],[x,-.125,z],[x,-.085,z],[x-.03,-.085,z]]),NERO);
  opa.scatola(x1-.09,-.285,0,.16,.04,W*1.90,NERO);                                                                         // labbro sotto il paraurti
  /* parabrezza DRITTO: sale di .49 m in .29 m, circa 59° sull'orizzontale (prima 43°). Il tetto parte piatto e poi scende nell'arco unico fino alla coda */
  const v=volta(ver,[[cr+.10,.24,.28,.66,.58],[cr-.19,.30,.77,.68,.492],[cr-.80,.30,.82,.68,.47],[cr-1.20,.30,.74,.68,.506],[cr-1.75,.30,.49,.68,.62],[x0+.40,.20,.22,.62,.46]],COL);
  v.sopra(vet,cr+.06,cr-.16,.94,VETRO); v.fianco(cr-.24,cr-1.02,.18,.90); v.fianco(cr-1.10,cr-1.50,.30,.86);      /* dal parabrezza alla coda la fiancata è un piano solo (stessa pendenza in ogni sagoma), così i vetri ci stanno sopra puliti */ v.sopra(vet,cr-1.16,cr-1.70,.86,VETRO);
  const xa=x0+.44;                                                                                                        // alettone: vassoio largo col bordo di gomma nera
  ver.prisma([[xa+.36,.36,.56,.30],[xa+.06,.44,.66,.30],[xa-.28,.48,.70,.40]].map(([x,y,l,g])=>[[x,y-.14,-l*.8],[x,y,-l],[x,y,l],[x,y-.14,l*.8]]),COL);
  opa.prisma([[xa+.10,.44,.75],[xa-.30,.50,.80],[xa-.38,.55,.78]].map(([x,y,l])=>[[x,y-.05,-l],[x,y+.012,-l],[x,y+.012,l],[x,y-.05,l]]),NERO); ver.prisma([[xa+.02,.465,.62],[xa-.22,.50,.66]].map(([x,y,l])=>[[x,y-.03,-l],[x,y+.018,-l],[x,y+.018,l],[x,y-.03,l]]),COL);
  for(let i=0;i<3;i++) opa.scatola(xa-.03-i*.075,.505+i*.011,0,.03,.07,.9,NERO);                                             // griglia del motore
  sto.scatola(x0+.03,.04,0,.12,.15,W*1.62,BIANCO); opa.scatola(x0+.0,-.17,0,.10,.13,W*1.6,NERO); due(z=>opa.scatola(x0-.04,-.24,z*.42,.12,.08,.14,GRIGIO));
  due(z=>ver.scatola(cr-.12,.40,z*.78,.11,.10,.18,COL,.8,.8)); },      // specchietti, sulla porta subito dietro il montante

/* GENERALE LÌ. Cofano e coda lunghissimi e piatti, muso tutto nero coi fari nascosti, montanti che scendono sulla coda, numero sulle porte e una stella da generale sul tetto */
generale(k){ const {ver,opa,vet,far,sto,x0,x1,W,COL,attr}=k, {guscio,volta}=attr, cr=x1-1.78;
  const SEGNO=segno(COL,k.ACC), c=guscio(ver,[[x1,W*.95,-.12,.20],[x1-.06,W*.98,-.24,.23],[x1-.9,W,-.28,.27],[cr,W*.97,-.28,.28],[cr-1.0,W*.95,-.28,.26],[x0+1.25,W*1.02,-.28,.33],[x0+.45,W*1.0,-.28,.32],[x0+.05,W*.96,-.20,.29],[x0,W*.94,-.12,.27]],COL,.09);
  opa.scatola(x1+.01,.05,0,.06,.22,W*1.78,NERO); ver.scatola(x1+.03,.05,0,.05,.20,.05,GRIGIO); due(z=>{ far.scatola(x1+.05,.06,z*W*.62,.10,.15,.34,FARO); });
  opa.scatola(x1+.07,-.17,0,.12,.11,W*1.96,0xc9ccd2); due(z=>opa.scatola(x1+.13,-.02,z*.34,.07,.42,.07,NERO)); opa.scatola(x1+.14,.10,0,.06,.06,.74,NERO); opa.scatola(x1+.14,-.10,0,.06,.06,.74,NERO);      // paraurti e barra spingi-pecore
  due(z=>{ c.nastro(opa,x1-.75,cr+.42,z*.14,.065,NERO,.025); });                                                             // prese d'aria, vicine al centro: più in fuori finiscono sotto i parafanghi
  const v=volta(ver,[[cr+.05,.26,.30,W-.16,W-.24],[cr-.50,.26,.76,W-.15,W-.31],[cr-.62,.26,.79,W-.15,W-.31],[cr-1.28,.27,.79,W-.15,W-.31],[cr-1.42,.28,.75,W-.15,W-.30],[cr-2.15,.30,.34,W-.12,W-.22]],COL);
  v.sopra(vet,cr-.01,cr-.47,.95,VETRO); v.fianco(cr-.40,cr-1.22,.20,.90); v.sopra(vet,cr-1.44,cr-1.98,.66,VETRO,.02);      // lunotto stretto tra i due montanti inclinati
  /* stella a cinque punte */
  { const xs=cr-.95, P=(r,i)=>{ const t=i*Math.PI/5; return [xs+Math.cos(t)*r,0,Math.sin(t)*r]; }, st=y=>Array.from({length:10},(_,i)=>{ const p=P(i%2?.115:.29,i); return [p[0],y,p[2]]; }); ver.prisma([st(.77),st(.815)],SEGNO); }
  /* numero sulle porte: 10, fatto di bacchette. z = lato; su un fianco si legge da sinistra a destra andando verso il muso, sull'altro al contrario */
  due(z=>{ const zp=z*(W+.02), q=(a,y,l,h)=>ver.scatola(cr-.74+z*a,y,zp,l,h,.03,CIFRA); ver.scatola(cr-.74,.06,z*(W+.005),.96,.50,.03,SEGNO); const CIFRA=SEGNO===0xf6f4ee?NERO:0xf6f4ee;
    q(-.24,.06,.11,.40); q(.04,.06,.10,.40); q(.28,.06,.10,.40); q(.16,.215,.34,.09); q(.16,-.095,.34,.09); });
  opa.scatola(x0-.005,.09,0,.06,.24,W*1.84,NERO); due(z=>{ for(const a of [.34,.66]) sto.scatola(x0-.05,.12,z*W*a,.10,.17,.24,BIANCO); }); c.nastro(opa,x0+.22,x0+.01,0,W*.86,NERO,.012);
  opa.scatola(x0-.05,-.15,0,.12,.11,W*1.92,0xc9ccd2); due(z=>{ opa.scatola(k.ox,-.29,z*(W-.08),1.5,.07,.10,NERO); ver.scatola(cr+.02,.40,z*(W-.05),.10,.09,.18,0xc9ccd2); ver.scatola(cr+.02,.31,z*(W-.12),.05,.16,.05,0xc9ccd2);      /* specchietto e braccetto */ opa.scatola(x0-.02,-.28,z*.40,.20,.07,.09,GRIGIO); }); },

/* DIETA INTEGRALE. Scatola spigolosa a due volumi, quattro fari tondi, gobba e griglie sul cofano, parafanghi gonfi, aletta in cima al lunotto.
   Le fasce corrono su cofano, tetto e fiancata: sono loro a farla riconoscere dall'alto. L'aletta segue il cursore «Carico ala posteriore», la lama sotto il muso quello anteriore */
dieta(k){ const {ver,opa,vet,far,sto,x0,x1,yt,W,COL,ACC,C,attr}=k, {guscio,volta,faro}=attr, cr=x1-1.06, tet=yt+C.cabH, {sua,simile}=livrea(C), DUE=stacca(COL,ACC),
    ROSSO=sua?0xd8232a:simile?DUE:ACC, BLU=sua?0x14296b:simile?ACC:DUE, AZZ=sua?0x58b4e6:ACC, FONDO=simile?ACC:COL, PARA=sua?0xd8232a:ACC;      // FONDO = cofano, tetto e ala
  const FASCE=!sua?[[-.295,.093,BLU],[0,.202,ROSSO],[.295,.093,BLU]]:[[-.295,.085,BLU],[-.168,.034,AZZ],[0,.122,ROSSO],[.168,.034,AZZ],[.295,.085,BLU]];      // dal centro: [z, mezza larghezza, colore]
  const c=guscio(ver,[[x1,W*.93,-.14,yt-.17],[x1-.06,W*.98,-.26,yt-.10],[cr,W,-.28,yt],[x0+.12,W,-.28,yt+.02],[x0,W*.95,-.20,yt-.03]],COL,.05);
  const g0=x1-.20, g1=cr+.16, gob=x=>c.alt(x)+.065;      // la gobba del cofano
  ver.prisma([g0,g0-.16,g1].map((x,i)=>[[x,c.alt(x)-.03,-.50],[x,c.alt(x)+(i?.065:.01),-.46],[x,c.alt(x)+(i?.065:.01),.46],[x,c.alt(x)-.03,.50]]),FONDO);
  /* le fasce si fermano 2 cm prima dei capi della gobba: con le facce di testa sullo stesso piano sfarfallano */
  for(const [z,l,t] of FASCE) ver.prisma([g0-.02,g0-.16,g1+.02].map((x,i)=>{ const y=c.alt(x)+(i?.065:.01+.055*.02/.16); return [[x,y-.02,z-l],[x,y+.014,z-l],[x,y+.014,z+l],[x,y-.02,z+l]]; }),t);
  due(z=>{ for(let i=0;i<3;i++){ const a=x1-.44-i*.12, b=a-.065; opa.prisma([a,b].map(x=>[[x,gob(x)-.02,z*.44-.052],[x,gob(x)+.012,z*.44-.052],[x,gob(x)+.012,z*.44+.052],[x,gob(x)-.02,z*.44+.052]]),NERO); } });      // sfoghi ai lati delle fasce, dove i parafanghi non li coprono
  opa.scatola(x1+.005,yt-.27,0,.06,.24,W*1.84,NERO);                                                                      // mascherina
  due(z=>{ faro(far,x1+.058,yt-.275,z*.635,.135,-.02,.035,FARO,.125,.42,.908); faro(far,x1+.052,yt-.275,z*.355,.115,-.02,.035,FARO,.105,.42,.908); });      // i quattro fari, dentro la mascherina e appena rivolti in su
  ver.scatola(x1+.02,-.17,0,.16,.20,W*2.0,COL,.8,1); opa.scatola(x1+.095,-.16,0,.03,.12,W*1.05,NERO); opa.scatola(x1+.05+C.alaF*.033,-.28,0,.14+C.alaF*.067,.04,W*1.96,NERO);
  const v=volta(ver,[[cr+.05,yt,yt+.04,W-.05,W-.12],[cr-.46,yt,tet-.05,W-.05,W-.19],[cr-.58,yt,tet,W-.05,W-.20],[x0+.50,yt,tet,W-.05,W-.20],[x0+.38,yt,tet-.05,W-.05,W-.19],[x0+.04,yt,yt+.08,W-.07,W-.12]],COL);
  v.sopra(vet,cr+.02,cr-.43,.96,VETRO,.018); v.fianco(cr-.50,cr-1.20,.14,.88); v.fianco(cr-1.30,x0+.68,.14,.88); v.sopra(vet,x0+.36,x0+.10,.90,VETRO,.018);
  if(simile) v.sopra(ver,cr-.59,x0+.51,1.1,FONDO,.008);
  const lt=W-.20-.09; for(const [z,l,t] of FASCE) v.sopra(ver,cr-.60,x0+.52,l/lt,t,.016,z);                                  // le stesse fasce sul tetto
  ver.scatola(cr-.80,tet+.05,0,.24,.07,.30,COL,.7,.9); opa.scatola(cr-.685,tet+.045,0,.02,.05,.24,NERO);                  // presa d'aria sul tetto
  { const a=.10+C.alaR*.17, l=W-.14, xa=x0+.50, ya=tet+.10; asse(ver,xa,ya,l,.40,.035,a,FONDO); labbro(ver,xa-.40*Math.cos(a),ya+.40*Math.sin(a),l-.004,a,.035+C.alaR*.035,sua?ROSSO:simile?COL:ACC); due(z=>opa.scatola(xa-.10,tet+.035,z*(W-.30),.14,.12,.04,NERO)); }      // aletta: usa tutta la corsa del cursore
  due(z=>{ const zf=z*(W+.008); for(const [y,h,t] of [[.01,.20,BLU],[.15,.08,AZZ],[.225,.07,ROSSO]]) ver.scatola(-.085,y,zf,C.L-1.37,h,.03,t);      // fasce sulla fiancata
    opa.scatola(k.ox,-.27,z*(W+.01),C.L-1.35,.08,.06,NERO); opa.scatola(cr-.10,yt+.10,z*(W+.06),.12,.11,.20,NERO,.8,.8);
    sto.scatola(x0-.005,yt-.10,z*(W-.20),.12,.17,.30,BIANCO); ver.scatola(-C.L/2-.80,-.40,z*(W+.16),.035,.30,.34,PARA); ver.scatola(C.L/2-.80,-.44,z*(W+.16),.035,.22,.30,PARA); });      // paraspruzzi
  c.nastro(opa,x0+.09,x0+.005,0,W*.84,NERO,.014); opa.scatola(x0-.005,yt-.12,0,.06,.20,W*1.0,NERO); opa.scatola(x0-.03,-.19,0,.14,.18,W*1.96,NERO); opa.scatola(x0-.10,-.27,.42,.14,.09,.11,GRIGIO); },

/* ORECCHIETTA. Bassa e piatta: abitacolo a goccia stretto in mezzo, quattro parafanghi staccati, pinna dorsale e un'ala larga quanto l'auto.
   L'inclinazione dell'ala e la lama davanti seguono i due cursori del carico: la regolazione si vede */
orecchia(k){ const {ver,opa,vet,far,sto,x0,x1,C,attr}=k, rov=livrea(C).simile, COL=rov?k.ACC:k.COL, ACC=rov?k.COL:k.ACC, {guscio,volta,disco}=attr, F=-.50, B=1.12, ra=C.L/2, sb=ra-.74;      // F = fondo, B = mezza larghezza, sb = dove finisce il vano delle ruote
  guscio(opa,[[x1-.02,B,F,F+.05],[x1-.3,B,F,F+.07],[-ra-.5,B,F,F+.07],[x0+.06,B*.9,F+.04,F+.10]],NERO,.02);                // pianale
  { const l=.10+C.alaF*.13; opa.scatola(x1+l/2-.04,F+.03,0,l+.06,.045,B*2.02,NERO); opa.scatola(x1+l-.02,F+.058,0,.035,.016,B*1.96,ACC); }      // lama davanti: più carico, più sporge
  const c=guscio(ver,[[x1,.26,F+.06,-.26],[x1-.12,.36,F+.05,-.16],[x1-.60,.50,F+.05,-.02],[sb+.05,.66,F+.05,.10],[sb-.35,.68,F+.05,.15],[-sb,.68,F+.05,.18],[-ra-.35,.60,F+.10,.12],[x0+.10,.52,F+.16,.0]],COL,.14);      // corpo centrale
  c.nastro(ver,x1-.03,sb+.12,0,.10,ACC,.016);
  due(z=>{ /* muso dei parafanghi: scende davanti alla ruota fino alla lama */
    ver.prisma([[x1-.02,-.36,.40,1.08],[x1-.14,-.20,.46,1.14],[x1-.42,.06,.62,1.20]].map(([x,y,a,b])=>[[x,F+.06,z*a],[x,y,z*(a+.04)],[x,y,z*(b-.05)],[x,F+.06,z*b]]),COL);
    far.prisma([[x1-.05,-.295,.74,1.05],[x1-.36,.035,.90,1.12]].map(([x,y,a,b])=>[[x,y-.04,z*a],[x+.015,y+.014,z*a],[x+.015,y+.014,z*b],[x,y-.04,z*b]]),FARO);
    { const a=.08+C.alaF*.22, q=.26; opa.prisma([1.08,1.26].map(l=>[[x1-.08,-.31,z*l],[x1-.08,-.29,z*l],[x1-.08-q*Math.cos(a),-.29+q*Math.sin(a),z*l],[x1-.08-q*Math.cos(a),-.31+q*Math.sin(a),z*l]]),NERO); }      // baffo
   
    /* fiancate: presa d'aria davanti, poi una spalla piatta fino alla ruota dietro */
    ver.prisma([[sb-.02,-.02,.62,1.0],[sb-.30,.12,.60,1.13],[0,.17,.60,1.16],[-sb+.02,.20,.60,1.15]].map(([x,y,a,b])=>[[x,F+.05,z*a],[x,y,z*a],[x,y,z*(b-.08)],[x,y-.10,z*b],[x,F+.05,z*b]]),COL);
    opa.scatola(sb,-.20,z*.78,.05,.28,.28,NERO); ver.scatola(-.05,-.40,z*1.165,C.L-1.75,.05,.03,ACC);
    for(let i=0;i<3;i++) opa.scatola(-.18-i*.14,.185+i*.006,z*.80,.07,.02,.26,NERO);
    /* specchi tondi: le orecchie */ opa.scatola(sb-.22,.30,z*.56,.04,.04,.26,NERO); disco(ver,sb-.20,.36,z*.70,.115,.10,ACC,10,.08); });
  const v=volta(ver,[[sb+.30,.02,.08,.44,.36],[sb-.35,.10,.56,.50,.31],[sb-.62,.12,.64,.50,.29],[-.20,.12,.64,.48,.27],[-.85,.12,.50,.44,.20],[-ra-.05,.10,.28,.36,.14],[x0+.30,.02,.08,.28,.10]],COL);
  v.sopra(vet,sb+.24,sb-.56,1.12,VETRO,.018); v.fianco(sb-.36,-.12,.30,.92); v.sopra(ver,sb-.66,-.30,.30,ACC,.018);
  opa.scatola(-.28,.70,0,.30,.12,.26,NERO,.8,.8); ver.prisma([[-.34,.60,.80],[-.62,.52,.92],[x0+.60,.10,.90],[x0+.28,.05,.48]].map(([x,a,b])=>[[x,a-.1,-.022],[x,b,-.018],[x,b,.018],[x,a-.1,.022]]),ACC);      // presa d'aria e pinna
  for(let i=0;i<4;i++) due(z=>opa.scatola(-.95-i*.16,.185-i*.012,z*.50,.09,.02,.24,NERO));                                  // sfoghi del motore
  { const a=.05+C.alaR*.13, b=a+.38, xa=x0+.50, ya=.80, f=xa-.42*Math.cos(a), h=ya+.42*Math.sin(a), q=.17;             // ala: piano grande e flap, che insieme girano col cursore
    asse(opa,xa,ya,B+.03,.42,.045,a,0x24262c); asse(ver,f+.03,h+.045,B+.03,q,.025,b,ACC); labbro(ver,f+.03-q*Math.cos(b),h+.045+q*Math.sin(b),B+.026,b,.03+C.alaR*.03,ACC);
    due(z=>{ /* paratie: dietro salgono fin sopra il flap, anche al massimo del cursore */ ver.prisma([B+.03,B+.06].map(l=>[[xa+.07,.66,z*l],[xa+.07,.90,z*l],[xa-.24,1.10,z*l],[xa-.36,1.20,z*l],[xa-.66,1.20,z*l],[xa-.66,.66,z*l]]),COL);
      sto.scatola(xa-.68,ya+.10,z*(B+.045),.05,.32,.06,BIANCO); opa.prisma([[-ra-.10,.10],[xa-.10,ya+.02]].map(([x,y])=>[[x-.10,y,z*.26-.02],[x+.10,y,z*.26-.02],[x+.10,y,z*.26+.02],[x-.10,y,z*.26+.02]]),NERO); }); }
  due(z=>{ ver.prisma([[-ra-.40,.20,.66,1.20],[x0+.12,.06,.62,1.18],[x0+.02,-.06,.62,1.14]].map(([x,y,a,b])=>[[x,F+.14,z*a],[x,y,z*a],[x,y,z*(b-.05)],[x,F+.14,z*b]]),COL); sto.scatola(x0+.01,-.02,z*.90,.10,.14,.40,BIANCO); });      // coda dei parafanghi e stop
  opa.scatola(x0+.05,-.24,0,.10,.30,1.16,NERO); for(const z of [-.6,-.3,0,.3,.6]) opa.scatola(x0+.10,F+.11,z,.34,.20,.025,GRIGIO); },
};
