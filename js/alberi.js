import * as T from '../vendor/three.module.js';
import { HmR } from './terreno.js';

/* =====================================================================
   ALBERI DELLA VISTA 3D, E OGGETTI RIPETUTI DIVISI IN ZONE
   Tre forme sole (pino, latifoglia tonda, latifoglia a mazzi), ognuna ripetuta centinaia di volte con misura, giro, pendenza e tinta diverse:
   la scheda video riceve la forma una volta e un elenco di posti dove copiarla ("istanze").
   ===================================================================== */

/* LATO DELLE ZONE, in metri. La scheda video scarta da sola ciò che è fuori schermo, ma solo dopo averne calcolato ogni punto. Se invece gli oggetti sono divisi
   in quadrati, ogni quadrato ha una sfera che lo racchiude: se la sfera è fuori inquadratura non parte nemmeno l'ordine di disegno. Zone piccole scartano meglio
   ma moltiplicano gli ordini, che costano al processore. Misurato da 40 a 160 m: sul Mac il
   tempo totale cambia poco, ma a 40 il processore lavora il doppio e a 160 si ricomincia a ridisegnare roba fuori schermo. 120 è la via di mezzo */
const ZONA=120;

function rnd(seme){ return ()=>{ seme=(seme*16807)%2147483647; return (seme-1)/2147483646; }; }      // casuale ma ripetibile: lo stesso albero è uguale a ogni avvio

/* lista = oggetti con x e y (metri di pista) ai posti 0 e 1; posa(oggetto, matrice, colore) scrive dove e come va disegnato. Restituisce un gruppo con un pezzo per zona,
   più uno con tutto: nel plastico si vede l'intera pista, non c'è niente da scartare e decine di zone sarebbero solo ordini in più. intero(true/false) sceglie quale si disegna.
   Le ombre usano le stesse zone ma guardate dal sole (lo fa Three.js): un albero appena fuori schermo con l'ombra dentro resta nella mappa delle ombre */
export function aZone(forma,materiale,lista,posa){
  const zone=new Map(), m=new T.Matrix4(), c=new T.Color(), G=new T.Group();
  for(const o of lista){ const k=Math.floor(o[0]/ZONA)+'|'+Math.floor(o[1]/ZONA); if(!zone.has(k)) zone.set(k,[]); zone.get(k).push(o); }
  for(const z of [...zone.values(),lista]){ const I=new T.InstancedMesh(forma,materiale,z.length); z.forEach((o,i)=>{ posa(o,m,c); I.setMatrixAt(i,m); I.setColorAt(i,c); });
    I.castShadow=true; I.computeBoundingSphere(); G.add(I); }      // la sfera tiene conto di tutte le copie, cime comprese
  G.intero=si=>G.children.forEach((I,k)=>{ I.visible=si===(k===zone.size); }); G.intero(false);
  return G;
}

/* ---- le forme. Misure in metri per un albero di grandezza 1 (in pista vanno da 1 a 2,1). Il colore sta nei vertici, così tronco e chioma sono un pezzo solo.
   Mancano le facce di sotto: la telecamera e il sole guardano sempre dall'alto, nessuno dei due le vede */
class Forma{
  constructor(){ this.p=[]; this.c=[]; }
  tri(a,b,d,ca,cb=ca,cd=ca){ this.p.push(...a,...b,...d); for(const k of [ca,cb,cd]) this.c.push(k.r,k.g,k.b); }
  tronco(alto,largo){ const n=5, q=(i,y,r)=>[r*Math.cos(i*2*Math.PI/n),y,r*Math.sin(i*2*Math.PI/n)], col=new T.Color(0x7a5536);      // parte sotto terra: sui pendii non resta sospeso
    for(let i=0;i<n;i++){ const a=q(i,-.6,largo*1.25), b=q(i+1,-.6,largo*1.25), d=q(i+1,alto,largo), e=q(i,alto,largo); this.tri(a,d,b,col); this.tri(a,e,d,col); } return this; }
  fine(){ const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(this.p,3)); g.setAttribute('color',new T.Float32BufferAttribute(this.c,3)); g.computeVertexNormals(); return g; }      // punti non condivisi: facce piatte
}
/* pino: tre gonne sovrapposte con l'orlo a punte. Ogni gonna è scura in alto, dove sta sotto a quella di sopra, e chiara sull'orlo: è l'ombra tra i rami, senza calcolarla */
function pino(){
  const f=new Forma().tronco(2,.34), r=rnd(5);
  [[1.45,4.9,2.45,7,0x0c2a14,0x387a35],[3.4,6.3,1.9,6,0x103218,0x41873b],[5.2,7.7,1.25,5,0x2f6e30,0x58a044]].forEach(([y0,y1,R,punte,su,giu],k)=>{
    const n=2*punte, orlo=[...Array(n)].map((_,i)=>{ const a=(i+k*.7)*2*Math.PI/n, q=R*(i%2?.74:1)*(.92+.14*r()); return [q*Math.cos(a),y0+(i%2?.38:0)+.25*r(),q*Math.sin(a)]; }), A=new T.Color(su), B=new T.Color(giu), C=B.clone().multiplyScalar(.7);
    for(let i=0;i<n;i++){ const j=(i+1)%n; f.tri([0,y1,0],orlo[j],orlo[i],A,j%2?C:B,i%2?C:B); } });
  return f.fine();
}
/* latifoglia: una o più palle di 80 facce ammaccate. palle = [x, y, z, raggio, schiacciamento] */
function latifoglia(palle,seme){
  const f=new Forma().tronco(2.4,.3), r=rnd(seme), giu=new T.Color(0x2f5f22), su=new T.Color(0x6da53c);
  for(const [x,y,z,R,k] of palle){ const g=new T.IcosahedronGeometry(1,R>1.6?1:0), P=g.attributes.position, gira=r()*6, v=new T.Vector3(), bozzi=new Map();
    const punto=i=>{ v.fromBufferAttribute(P,i); const q=v.toArray().map(t=>Math.round(t*100)).join(); if(!bozzi.has(q)) bozzi.set(q,.86+.26*r()); const b=R*bozzi.get(q); v.applyAxisAngle(new T.Vector3(.3,1,.2).normalize(),gira); return [x+v.x*b,y+v.y*b*k,z+v.z*b]; };
    for(let i=0;i<P.count;i+=3){ const t=[punto(i),punto(i+1),punto(i+2)]; if((t[0][1]+t[1][1]+t[2][1])/3<y-.62*R*k) continue;
      const tono=.9+.2*r(), col=t.map(p=>giu.clone().lerp(su,Math.max(0,Math.min(1,(p[1]-2)/4.6))).multiplyScalar(tono)); f.tri(...t,...col); }
    g.dispose(); }
  return f.fine();
}
const FORME=[pino, ()=>latifoglia([[0,4.3,0,2.35,.98]],3), ()=>latifoglia([[-.35,4,.2,1.95,.9],[1.15,3.6,-.7,1.35,.9],[.25,5.5,-.25,1.45,.9],[-.7,3.5,-1.2,1.2,.9]],9)];

/* IL BOSCO: alberi = [x, y, grandezza]. I dadi di ogni albero si tirano una volta: coi cursori un albero cambia aspetto, mai posto.
   vesti(latifoglie, varieta) rifà i pezzi e restituisce alla scheda video quelli vecchi. La varietà toglie altezza e non ne aggiunge: nessun albero copre più pista di prima */
export function piantaBosco(alberi){
  const r=rnd(77), dadi=alberi.map(([x,y,s])=>[x,y,s,r(),r(),r(),r(),r(),r()]), G=new T.Group(); let ora='', tutto=false;
  const mat=new T.MeshLambertMaterial({vertexColors:true,shadowSide:T.FrontSide}), p=new T.Vector3(), q=new T.Quaternion(), e=new T.Euler(), k=new T.Vector3();      // ombra fatta con le facce verso il sole: le forme sotto sono aperte
  G.vesti=(latifoglie,varieta)=>{ if(ora===(ora=latifoglie+'|'+varieta)) return;
    for(const z of [...G.children]){ G.remove(z); for(const I of z.children){ I.geometry.dispose(); I.dispose(); } }
    const specie=[[],[],[]]; for(const d of dadi) specie[d[3]>=latifoglie?0:d[3]*997%1<.45?1:2].push(d);
    specie.forEach((lista,n)=>{ if(lista.length) G.add(aZone(FORME[n](),mat,lista,([x,y,s,,a,b,c,d,h],m,col)=>{
      const V=varieta, largo=s*(1-.3*V*c), alto=s*(1-.45*V*b); e.set((d-.5)*.16*V,a*2*Math.PI,(h-.5)*.16*V);
      m.compose(p.set(x,HmR(x,y),-y),q.setFromEuler(e),k.set(largo,alto,largo));
      const luce=1+V*.5*(h-.5); col.setRGB(luce*(1+V*(n?1.1:.7)*(d-.4)),luce,luce*(1-V*.5*(d-.5))); })); }); G.intero(tutto); };      // da verde freddo a verde giallo, da scuro a chiaro
  G.intero=si=>{ tutto=si; for(const z of G.children) z.intero(si); };
  return G;
}
