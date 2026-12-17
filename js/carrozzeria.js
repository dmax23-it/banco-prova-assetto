import * as T from '../vendor/three.module.js';
import { FORME, attrezzi } from './forme.js';
import { disegnaCerchio } from './cerchi.js';

/* =====================================================================
   LA CARROZZERIA (modello 3D delle auto)
   Classica, Corta e Lunga si costruiscono qui, dai numeri di CARS. Le auto speciali hanno il loro disegno in forme.js e usano gli stessi pezzi, vernici, ruote e parafanghi.
   Nessun file da scaricare: l'auto si costruisce con i numeri di CARS e con passo e carreggiata dei cursori.
   Tutto è fatto di "prismi": una fila di sagome uguali per numero di punti, unite una all'altra come le ordinate di una nave.
   Le facce dello stesso materiale finiscono in un pezzo solo: alla scheda video costa il NUMERO di pezzi, molto più del numero di triangoli.
   Assi del modello: X = avanti, Y = in alto, Z = destra dell'auto
   ===================================================================== */

const LC=h=>new T.Color(h), NERO=0x16171a;

/* IL CIELO FINTO. Vernice e vetri sembrano lucidi solo se hanno qualcosa da riflettere. Riflettere la pista vera vorrebbe dire ridisegnarla a ogni fotogramma:
   qui fotografo UNA volta una cupola azzurra, la sfoco in più livelli (PMREM) e tutte le auto riflettono quella. Niente sole nella cupola: le facce sono piatte,
   quindi un punto molto chiaro riempie di colpo tutta la faccia e sembra un adesivo bianco. Il lampo del sole lo fa già la luce della scena, più morbido */
/* una cupola per ogni disegnatore (WebGLRenderer): un'immagine preparata da uno non si può usare nell'altro. Il garage (menuauto.js) ha il suo */
const cieli=new WeakMap();
function cieloFinto(R){
  if(cieli.has(R)) return cieli.get(R); let cielo;
  const s=new T.Scene(), g=new T.SphereGeometry(50,24,16), p=g.attributes.position, c=[], alto=LC(0x3f8fe0), orizzonte=LC(0xa9bdd2), erba=LC(0x4d5a30), k=new T.Color();
  for(let i=0;i<p.count;i++){ const y=p.getY(i)/50; if(y>0) k.copy(orizzonte).lerp(alto,Math.sqrt(y)); else k.copy(erba).multiplyScalar(1+0.5*y); c.push(k.r,k.g,k.b); }
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  const cup=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,toneMapped:false})); s.add(cup);
  const pm=new T.PMREMGenerator(R); cielo=pm.fromScene(s,0.02).texture; pm.dispose(); g.dispose(); cup.material.dispose();
  cieli.set(R,cielo); return cielo;
}

/* raccoglie triangoli e colori; ogni faccia ha la sua luce (facce piatte: lo stile low poly del gioco) */
export class Pezzo{
  constructor(){ this.p=[]; this.c=[]; }
  /* "dentro" è un punto interno al solido: serve a girare la faccia verso l'esterno, perché il retro non viene disegnato */
  tri(a,b,d,dentro,col){
    const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]], n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    if(Math.hypot(...n)<1e-7) return; if(n[0]*(a[0]-dentro[0])+n[1]*(a[1]-dentro[1])+n[2]*(a[2]-dentro[2])<0) [b,d]=[d,b];
    this.p.push(...a,...b,...d); for(let i=0;i<3;i++) this.c.push(col.r,col.g,col.b); }
  prisma(sez,colore){
    const col=LC(colore), med=l=>l.reduce((m,q)=>[m[0]+q[0]/l.length,m[1]+q[1]/l.length,m[2]+q[2]/l.length],[0,0,0]), n=sez[0].length;
    for(let k=0;k+1<sez.length;k++){ const A=sez[k], B=sez[k+1], m=med([...A,...B]); for(let i=0;i<n;i++){ const j=(i+1)%n; this.tri(A[i],A[j],B[j],m,col); this.tri(A[i],B[j],B[i],m,col); } }
    const tutti=med(sez.flat()); for(const s of [sez[0],sez[sez.length-1]]){ const m=med(s); for(let i=0;i<n;i++) this.tri(m,s[i],s[(i+1)%n],tutti,col); }
    return this; }
  /* scatola: centro, misure, e quanto si stringe in alto (1 = dritta) */
  scatola(x,y,z,l,h,w,colore,sl=1,sw=1){ const r=(Y,a,b)=>[[x-l/2*a,Y,z-w/2*b],[x+l/2*a,Y,z-w/2*b],[x+l/2*a,Y,z+w/2*b],[x-l/2*a,Y,z+w/2*b]]; return this.prisma([r(y-h/2,1,1),r(y+h/2,sl,sw)],colore); }
  forma(){ const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(this.p,3)); g.setAttribute('color',new T.Float32BufferAttribute(this.c,3)); g.computeVertexNormals(); return g; }
}

/* C = auto (CAR()), ghost = fantasma bianco, ws = cursore "Dimensione ruote", zr = distanza della ruota dalla mezzeria.
   Restituisce la scocca (body), i quattro parafanghi e le quattro ruote, staccati perché si muovono in modo diverso */
export function costruisciAuto(C,ghost,ws,zr,R){
  const body=new T.Group(), mats=[], riflettono=[], hx=s=>parseInt(s.slice(1),16), env=ghost?null:cieloFinto(R);
  const std=(ruv,met,forza,o={})=>{ const m=new T.MeshStandardMaterial({vertexColors:true,roughness:ruv,metalness:met,envMap:env,...o}); m.userData.riflesso=forza; mats.push(m); riflettono.push(m); return m; };
  const bianco=ghost?new T.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:0.5}):null, velo=ghost?new T.MeshBasicMaterial({colorWrite:false}):null; if(ghost) mats.push(bianco,velo);
  const VERNICE=bianco||std(0.52,0,0.42), OPACO=bianco||std(0.85,0,0.5), VETRO=bianco||std(0.5,0.2,2.2), METALLO=bianco||std(0.3,0.75,1.3);
  const FARI=bianco||new T.MeshBasicMaterial({vertexColors:true}), STOP=bianco||new T.MeshBasicMaterial({vertexColors:true}); if(!ghost) mats.push(FARI,STOP);
  /* il fantasma si disegna in due passate: prima solo la profondità, poi il colore. Così si vede il guscio esterno e non tutti i pezzi interni sovrapposti */
  const posa=(dove,pz,mat,ombra)=>{ const g=pz.isBufferGeometry?pz:pz.forma(), m=new T.Mesh(g,mat); m.castShadow=ombra&&!ghost; if(ghost){ const v=new T.Mesh(g,velo); v.renderOrder=4; m.renderOrder=5; dove.add(v); } dove.add(m); return m; };

  const len=C.L+C.ovF+C.ovR, ox=(C.ovF-C.ovR)/2, x0=ox-len/2, x1=ox+len/2, y0=-0.3, H=C.sh, yt=y0+H, W=C.wid/2, COL=hx(C.col), ACC=hx(C.acc), TETTO=hx(C.roof);
  const ver=new Pezzo(), opa=new Pezzo(), vet=new Pezzo(), far=new Pezzo(), sto=new Pezzo();

  const forma=FORME[C.style];
  if(forma) forma({C,x0,x1,ox,y0,yt,W,H,COL,ACC,TETTO,ver,opa,vet,far,sto,tinta:LC,attr:attrezzi({vet,tinta:LC})});
  else {
  // ---- scocca: otto ordinate dal muso alla coda. [x, larghezza, fondo, sommità], le ultime tre in frazione
  const cod=C.style==='bonnet', vF=C.cabX+C.cabL/2+(C.style==='twin'?0.15:0.05), vR=cod?x0+0.16:C.cabX-C.cabL/2-(C.style==='twin'?0.5:0.12);        // dove il parabrezza e il lunotto toccano la scocca
  const ORD=[[x1,.80,.24,.66],[x1-.10,.91,.10,.80],[x1-.5,1,0,.92],[vF,1,0,1],[(vF+vR)/2,1,0,1],[x0+.42,1,0,1],[x0+.10,.93,.10,.97],[x0,.84,.26,.84]];
  const sezione=([x,w,b,t])=>{ const l=W*w, B=y0+b*H, A=y0+t*H, h=A-B, s=.13; return [[x,B,-l*.9],[x,B+h*.25,-l],[x,A-h*.3,-l],[x,A,-l+s],[x,A,l-s],[x,A-h*.3,l],[x,B+h*.25,l],[x,B,l*.9]]; };
  ver.prisma(ORD.map(sezione),COL);
  const alt=x=>{ x=Math.max(x0,Math.min(x1,x)); for(let k=0;k+1<ORD.length;k++){ const [a,,,s]=ORD[k],[b,,,t]=ORD[k+1]; if(x<=a&&x>=b) return y0+H*(s+(t-s)*(a-x)/(a-b)); } return yt; };
  /* strisce: nastri sottili appoggiati sulla scocca, seguono le stesse ordinate */
  const striscia=(da,a,z,l,pz=ver,col=ACC,su=.012)=>{ const xs=[da,...ORD.map(o=>o[0]).filter(x=>x<da-.01&&x>a+.01),a]; pz.prisma(xs.map(x=>[[x,alt(x)-.02,z-l],[x,alt(x)+su,z-l],[x,alt(x)+su,z+l],[x,alt(x)-.02,z+l]]),col); };

  // ---- abitacolo: montanti e tetto di lamiera, vetri appoggiati sopra, rientrati dai bordi
  const tF=vF-(C.style==='twin'?.62:cod?.36:.55), tR=cod?vR+.2:vR+(C.style==='twin'?.85:.5), yc=yt-.02, ya=yt+C.cabH, wb=C.cabW/2+.07, wa=C.cabW/2*.80;
  const base=[[vR,yc,-wb],[vF,yc,-wb],[vF,yc,wb],[vR,yc,wb]], cima=[[tR,ya,-wa],[tF,ya,-wa],[tF,ya,wa],[tR,ya,wa]];
  ver.prisma([base,cima],COL);
  ver.prisma([cima.map(([x,y,z])=>[x,y-.01,z]),cima.map(([x,y,z])=>[x+(x>(tF+tR)/2?-.07:.07),y+.055,z*.88])],TETTO);
  const mez=[(vF+vR)/2,(yc+ya)/2,0];
  for(let i=0;i<4;i++){ const j=(i+1)%4, A=base[i],B=base[j],D=cima[j],E=cima[i], at=(u,v)=>[0,1,2].map(k=>(A[k]*(1-u)+B[k]*u)*(1-v)+(E[k]*(1-u)+D[k]*u)*v);
    const fian=i%2===0, pez=fian?[[.07,.5],[.55,.94]]:[[.07,.93]];                     // fiancate: due finestrini col montante in mezzo
    for(const [a,b] of pez){ const q=[at(a,.16),at(b,.16),at(b,.93),at(a,.93)], c=at((a+b)/2,.5), f=.012/Math.hypot(...c.map((v,k)=>v-mez[k])), su=q.map(p=>p.map((v,k)=>v+(c[k]-mez[k])*f*(k===1?.3:1))); const dentro=c.map((v,k)=>v-(c[k]-mez[k])*.2); vet.tri(su[0],su[1],su[2],dentro,LC(0x10161e)); vet.tri(su[0],su[2],su[3],dentro,LC(0x10161e)); } }

  // ---- particolari
  if(C.style==='stripe'){ striscia(x1-.02,vF+.02,0,.13); striscia(vR-.02,x0+.02,0,.13); }
  if(C.style==='twin') for(const z of [-.19,.19]){ striscia(x1-.02,vF+.02,z,.07); striscia(vR-.02,x0+.02,z,.07); ver.prisma([tF-.07,tR+.07].map(x=>[[x,ya+.04,z-.07],[x,ya+.067,z-.07],[x,ya+.067,z+.07],[x,ya+.04,z+.07]]),ACC); }
  if(cod) for(const z of [-.2,.2]) striscia(x1-.02,vF+.02,z,.07);
  for(const z of [-1,1]){
    far.scatola(x1-.035,y0+H*.50,z*(W*.80-.17),.09,H*.2,.26,0xfff6d8); sto.scatola(x0+.035,y0+H*.62,z*(W*.84-.22),.09,H*.17,.34,0xffffff);
    striscia(x1+.005,x1-.24,z*(W*.80-.17),.13,far,0xfff6d8,.016); striscia(x0+.13,x0-.005,z*(W*.84-.24),.17,sto,0xffffff,.022);      // fari e stop risalgono sul piano: la telecamera guarda dall'alto
    ver.scatola(vF-.18,yt+.1,z*(wb+.13),.12,.1,.2,COL,.8,.8); opa.scatola(ox,y0+.06,z*(W-.03),C.L*.5,.12,.1,NERO); }
  striscia(x0+.2,x0-.003,0,W*.84-.04,opa,NERO,.016);      // fascia nera sulla coda: muso e coda si distinguono anche da lontano, e gli stop si staccano dal rosso
  opa.scatola(x1-.02,y0+H*.30,0,.1,H*.16,W*.95,NERO); opa.scatola(x0+.02,y0+H*.32,0,.1,H*.16,W*1.1,NERO);      // presa d'aria e fascia dietro
  if(C.style==='twin'){ const xa=x0+.2; ver.scatola(xa,yt+.36,0,.42,.05,W*1.9,COL,.85,1); for(const z of [-.5,.5]) opa.scatola(xa,yt+.16,z,.16,.38,.05,NERO,.7,1); for(const z of [-1,1]) opa.scatola(xa,yt+.36,z*W*.95,.46,.18,.04,NERO); }
  }
  posa(body,ver,VERNICE,true); posa(body,opa,OPACO,true); posa(body,vet,VETRO,false); posa(body,far,FARI,false); posa(body,sto,STOP,false);

  /* ---- parafanghi: un arco attorno a ogni ruota. Le ruote del gioco sono più grandi del vero (cursore "Dimensione ruote"), quindi l'arco segue la LORO misura.
     Coprono la parte interna della ruota: quella esterna resta visibile, perché da lì si leggono sterzo, sospensioni e bloccaggi */
  const rr=.32*ws, lr=.13*Math.min(ws,2.5), RI=rr+.045+.03*ws, yr=-.36, mezzo=C.L/2-.07;
  /* C.archi = [davanti, dietro], per le auto speciali: fuori = quanto sporge in più, alto = spessore, stretto = copre solo la gomma (da bicicletta),
     quadro = spigoloso, gonna = quanta ruota copre di fianco (parte del raggio), col = colore suo, basso = quanto l'arco scende (radianti dall'orizzontale) */
  const parafanghi=[];
  for(let k=0;k<4;k++){ const ar=C.archi&&C.archi[k<2?0:1]||{}, lato=k%2?1:-1, RE=RI+(ar.alto||.06), ze=zr+lr*(k<2?-.1:.3)+(ar.fuori||0), /* davanti più stretti, per leggere lo sterzo */ zi=ar.stretto?zr-lr*.95:Math.min(zr-lr-(k<2?.10+.28*Math.min(rr,.7):.14),W-.12), /* davanti l'arco è più profondo: sterzando la gomma entra verso la scocca */ pz=new Pezzo(), lim=Math.acos(Math.min(.97,mezzo/RE)), a0=Math.max(lim,ar.basso||.22), NA=9, TINTA=ar.col?hx(ar.col):COL, qu=ar.quadro?(c,s)=>Math.min(ar.quadro,1/Math.max(Math.abs(c),Math.abs(s))):()=>1;
    const sez=[]; for(let i=0;i<=NA;i++){ const t=a0+(Math.PI-2*a0)*i/NA, c=Math.cos(t), s=Math.sin(t), e=qu(c,s), P=(r,z)=>[c*r*e,s*r*e,lato*z]; sez.push([P(RI,zi),P(RE,zi),P(RE,ze-.09),P(RE-.045,ze),P(RI,ze)]); }
    pz.prisma(sez,TINTA);
    if(ar.gonna){ const g=[]; for(let i=0;i<=NA;i++){ const t=a0+(Math.PI-2*a0)*i/NA, c=Math.cos(t), s=Math.sin(t), gi=RI*(1-ar.gonna*s*s); g.push([[c*gi,s*gi,lato*(ze-.05)],[c*RI,s*RI,lato*(ze-.05)],[c*RI,s*RI,lato*ze],[c*gi,s*gi,lato*ze]]); } pz.prisma(g,TINTA); }
    /* parete interna: chiude l'arco verso la scocca, se no da sopra si vede attraverso */
    const par=q=>{ const l=[]; for(let i=0;i<=NA;i++){ const t=a0+(Math.PI-2*a0)*i/NA; l.push([Math.cos(t)*(RI+.02),Math.sin(t)*(RI+.02),lato*q]); } return l; }; if(!ar.stretto) pz.prisma([par(zi),par(zi+.04)],TINTA);
    const g=new T.Group(); posa(g,pz,VERNICE,true); g.position.set((k<2?1:-1)*C.L/2-.05,yr,0); body.add(g); parafanghi.push(g); }

  // ---- ruote: gomma con la spalla smussata, cerchio da catalogo (C.cerchio). Misure a ruota 1×: le ingrandisce poi il cursore
  const gom=new T.LatheGeometry([[.20,-.10],[.28,-.13],[.32,-.095],[.32,.095],[.28,.13],[.20,.10]].map(p=>new T.Vector2(...p)),20); gom.rotateX(Math.PI/2); { const n=gom.attributes.position.count, c=new Float32Array(3*n), k=LC(NERO); for(let i=0;i<n;i++) c.set([k.r,k.g,k.b],3*i); gom.setAttribute('color',new T.BufferAttribute(c,3)); }
  /* il cerchio: due pezzi (lucido e opaco) per lato, il sinistro è il destro allo specchio. Il disegno sta in cerchi.js */
  const cer=[-1,1].map(lato=>{ const opaco=new Pezzo(), lucido=new Pezzo(); disegnaCerchio(C.cerchio,lato,{opaco,lucido,tinta:LC}); return {opaco:opaco.forma(),lucido:lucido.forma()}; }), wheels=[];
  for(let k=0;k<4;k++){ const hold=new T.Group(), spin=new T.Group(), tyre=posa(spin,gom,OPACO,true), q=cer[k%2]; posa(spin,q.opaco,OPACO,false); posa(spin,q.lucido,METALLO,false); hold.add(spin); wheels.push({hold,spin,tyre}); }
  return {body,wheels,parafanghi,yr,gioco:RI-rr-.02,mats,riflettono,stop:ghost?null:STOP,len,ox,ws,cerchio:C.cerchio};
}

/* FIGURINA del cerchio per il pannello: gli stessi triangoli della ruota vera, disegnati in 2D su un riquadro. Così figurina e auto non possono essere diverse.
   Si disegnano dal più lontano al più vicino (metodo del pittore); la luce è un conto a spanne: una faccia è chiara se guarda in alto a sinistra */
export function iconaCerchio(cv,chiave){ const x=cv.getContext('2d'), W=cv.width, S=W/2/.232, opaco=new Pezzo(), lucido=new Pezzo(), L=[]; disegnaCerchio(chiave,1,{opaco,lucido,tinta:LC});
  x.clearRect(0,0,W,W); x.fillStyle='#101114'; x.beginPath(); x.arc(W/2,W/2,W/2-1,0,7); x.fill(); const c=new T.Color();
  for(const {p,c:k} of [opaco,lucido]) for(let i=0;i<p.length;i+=9){ const u=[p[i+3]-p[i],p[i+4]-p[i+1],p[i+5]-p[i+2]], v=[p[i+6]-p[i],p[i+7]-p[i+1],p[i+8]-p[i+2]], n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]], m=Math.hypot(...n); if(n[2]/m<.05) continue;
    c.setRGB(k[i],k[i+1],k[i+2]).multiplyScalar(Math.max(.15,(.62*n[2]-.45*n[0]+.6*n[1])/m*1.5)); L.push([p[i+2]+p[i+5]+p[i+8],'#'+c.getHexString(),p,i]); }
  L.sort((a,b)=>a[0]-b[0]); x.lineWidth=.7; for(const [,col,p,i] of L){ x.fillStyle=x.strokeStyle=col; x.beginPath(); for(let j=0;j<9;j+=3) x[j?'lineTo':'moveTo'](W/2+p[i+j]*S,W/2-p[i+j+1]*S); x.closePath(); x.fill(); x.stroke(); } }
