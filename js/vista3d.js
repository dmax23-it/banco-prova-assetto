import * as T from '../vendor/three.module.js';      // Three.js r187, copia locale: il 3D funziona anche senza internet
import { stato, G3, $, ganci } from './stato.js';
import { P, CAR, chiaveForma, D2R, cedimento } from './parametri.js';
import { PISTA, WALL, HALF, KERBW, GRASSW, CL, N, TAN, RL, minX, minY, maxX, maxY, MPX, MW, MH, TMAP, FONDI, CASE } from './pista.js';
import { HmR, HbR, Hm, Hall } from './terreno.js';
import { lap } from './cronometro.js';
import { car, tel, skids, input, angoloRuota, TUA, conAuto } from './fisica.js';
import { gara, GARA, inGara } from './gara.js';
import { speedState, linea } from './assistenza.js';
import { costruisciAuto } from './carrozzeria.js';
import { cerchioDi } from './cerchi.js';
import { SUOLO, vestiSuolo } from './suolo.js';
import { stendiBordi, postiGomme } from './bordi.js';
import { aZone, piantaBosco, casa } from './alberi.js';
import { cones, cam, tile, speck, makePAT, AMB, BOARDS, CARTELLO, drawTrack, SPARKS, PUFF, MAXPUFF, aspetto, batuffolo, zoomV, showG, showA, neroSegno, PIAZZ, dipingiPiazzola, targhetta, scalaNomi} from './vista2d.js';

/* =====================================================================
   VISTA 3D (Three.js)
   La fisica non cambia: qui si DISEGNA soltanto quello che la fisica ha calcolato.
   Coordinate: fisica (x verso est, y verso nord) → Three.js (X = x, Z = −y, Y = in alto)
   ===================================================================== */

const tmapAt=(x,y)=>{const ix=((x-minX)*MPX)|0, iy=((maxY-y)*MPX)|0; return (ix<0||iy<0||ix>=MW||iy>=MH)?WALL:TMAP[iy*MW+ix];};
const SOLE=new T.Vector3(-80,160,60), SX=new T.Vector3(0,1,0).cross(SOLE).normalize(), SU=SOLE.clone().cross(SX).normalize();      // da dove arriva il sole, e i due assi della mappa delle ombre
const PASSO_GOMME=1.25;      // m tra una gomma e l'altra della barriera (larghe 1 m). Erano ogni 2 m, ma sotto c'era una striscia dipinta: da sole devono leggersi come un muro
const CODA=4;      // punti per ogni scintilla 3D
function rnd(seed){ return ()=>{ seed=(seed*16807)%2147483647; return (seed-1)/2147483646; }; }   // casuale ma ripetibile

/* LUCE E OMBRE, regolabili dal pannello (sezione Vista).
   - luminosita: quanto è aperto il "diaframma". La curva finale (tone mapping) comprime i toni chiari come una pellicola: si può dare più sole senza bruciare i bianchi
   - contrasto: quanta luce arriva dal sole e quanta dal cielo. Il totale resta uguale: più sole = ombre più scure e volumi più leggibili
   - calore: sole giallo e ombre azzurre. All'ombra arriva solo la luce del cielo, per questo nella realtà le ombre sono fredde
   - contatto: macchie scure sfumate sotto auto, alberi e gomme. Dove due cose si toccano la luce non entra: senza, gli oggetti sembrano galleggiare
   - riflessi: quanto vernice, vetri e cerchi dell'auto rispecchiano il cielo (carrozzeria.js). A 0 l'auto è opaca
   - grana, macchie, gommata: il suolo (suolo.js). Granelli fini, chiazze larghe, e la striscia scura di gomma sulla traiettoria
   - latifoglie, varieta: gli alberi (alberi.js). Quanti non sono pini, e quanto sono diversi uno dall'altro */
export const LUCE={luminosita:1.06, contrasto:0.72, calore:0.3, contatto:0.5, riflessi:0.5, grana:0.5, macchie:0.5, gommata:0.5, latifoglie:0.25, varieta:0.5};
/* CURVA DEI TONI. Lo schermo arriva a 1, la luce al sole anche a 1,5: senza curva i chiari si tagliano e diventano macchie piatte. Fino a 0,7 non tocco nulla,
   sopra comprimo in modo morbido, in parte un colore primario alla volta (da solo fa virare la sabbia al verde) e in parte tutti insieme (da solo fa virare il giallo all'arancio). Le curve già pronte di Three.js qui andavano male: Neutral chiudeva gli scuri
   (asfalto quasi nero), ACES sbiadiva il giallo dell'auto */
T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',
  'vec3 CustomToneMapping( vec3 color ) { color*=toneMappingExposure; float m=max(color.r,max(color.g,color.b)); vec3 c=mix(color,1.-.09/max(color-.4,.001),step(.7,color)); return m>.7?mix(color*(1.-.09/(m-.4))/m,c,.6):c; }');
export function luceUI3D(){
  if(!G3.ok) return; const tot=1.87*Math.PI, k=LUCE.calore;
  G3.R.toneMappingExposure=LUCE.luminosita;
  G3.sun.intensity=tot*LUCE.contrasto; G3.sun.color.set(0xffffff).lerp(new T.Color(0xffd9a0),k);
  G3.cielo.intensity=tot*(1-LUCE.contrasto); G3.cielo.color.set(0xeaf3ff).lerp(new T.Color(0xa8ccff),k);
  for(const m of G3.contatti){ m.material.opacity=LUCE.contatto*m.userData.forza; m.visible=LUCE.contatto>0; }
  for(const k of ['grana','macchie','gommata']) SUOLO[k].value=LUCE[k];
  G3.bosco.vesti(LUCE.latifoglie,LUCE.varieta);
  for(const M of [G3.carM,...G3.rivali.map(r=>r.M)]) for(const m of M.riflettono) m.envMapIntensity=2*LUCE.riflessi*m.userData.riflesso;
}
export function init3D(){                  // una volta sola: accende la scheda video, poi monta la scena
  if(G3.tried) return G3.ok; G3.tried=true;
  let R; try{ R=new T.WebGLRenderer({canvas:document.getElementById('gl'),antialias:true}); }catch(e){ return false; }
  R.setPixelRatio(Math.min(stato.dprMax,window.devicePixelRatio||1)); R.toneMapping=T.CustomToneMapping; R.shadowMap.enabled=true; R.shadowMap.type=T.PCFShadowMap;   // bordi d'ombra sfumati
  montaScena(R); return true;
}
/* Cambio pista: butto la scena vecchia e ne monto una nuova. La memoria della scheda video non si libera da sola:
   forme, materiali e texture vanno restituiti uno per uno con dispose(). */
export function ricostruisci3D(){
  if(!G3.ok) return;
  G3.S.traverse(o=>{ if(o.geometry) o.geometry.dispose(); for(const m of [].concat(o.material||[])){ if(m.map) m.map.dispose(); if(m.uniforms&&m.uniforms.map) m.uniforms.map.value.dispose(); /* il fumo tiene la sua immagine nello shader */ m.dispose(); } if(o.isInstancedMesh||o.isLight) o.dispose(); });
  montaScena(G3.R); size3D();
}
/* IMMAGINE DEL SUOLO CON LE SUE COPIE RIMPICCIOLITE (metà, un quarto, un ottavo...). Da lontano la scheda video legge quelle, così più punti finiscono già mescolati in uno solo.
   L'immagine piena, che si vede da vicino, è senza cordoli e righe: ci sono le forme di bordi.js. La copia a metà la dipingo io, coi bordi, e da quella la scheda video ricava le più piccole.
   Le fa lei e non una tela perché mescola in proporzione alla luce: su una tela il bianco di una riga sottile diventerebbe grigio scuro. dipingi(tela, scala x, scala y, bordi) */
function immagineSuolo(R,c,dipingi){
  const m=document.createElement('canvas'); m.width=c.width>>1; m.height=c.height>>1;
  dipingi(c.getContext('2d'),1,1,false); dipingi(m.getContext('2d'),m.width/c.width,m.height/c.height,true);
  const tex=new T.CanvasTexture(c); tex.colorSpace=T.SRGBColorSpace; tex.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());
  tex.onUpdate=()=>{ const g=R.getContext(), t=g.TEXTURE_2D; tex.onUpdate=null;      // qui l'immagine piena è appena stata copiata ed è ancora quella "in mano" alla scheda video
    g.texSubImage2D(t,1,0,0,g.RGBA,g.UNSIGNED_BYTE,m); g.texParameteri(t,g.TEXTURE_BASE_LEVEL,1); g.generateMipmap(t); g.texParameteri(t,g.TEXTURE_BASE_LEVEL,0);
    c.width=c.height=m.width=m.height=1; };      // le tele non servono più
  return tex;
}
/* TERRENO A PIASTRELLE, per le piste lunghe (PISTA.ppm = pixel per metro). Una pista di un chilometro e mezzo su una sola immagine sarebbe o sfocata o
   troppo grande per la scheda video di un telefono. Divisa in quadrati: ognuno ha la sua immagine, e quelli fuori inquadratura non si disegnano nemmeno */
function terrenoAPiastrelle(S,R,bw,bh){
  const G=new T.Group(), M=PISTA.maglia, LATO=160, BORDO=4, ppm=PISTA.ppm, px=Math.ceil(bw/M), py=Math.ceil(bh/M), dx=bw/px, dy=bh/py, W=px+1, H=py+1, z=new Float32Array(W*H); let minH=1e9;
  for(let j=0;j<H;j++) for(let i=0;i<W;i++){ const x=minX+i*dx, y=minY+j*dy, h=HmR(x,y)+HbR(x,y); z[j*W+i]=h; minH=Math.min(minH,h); }
  const Z=(i,j)=>z[Math.max(0,Math.min(H-1,j))*W+Math.max(0,Math.min(W-1,i))], passo=Math.round(LATO/M), LUCE=2.2; let P3=null;   // LUCE: la luce vede le pendenze 2,2 volte più ripide. Dall'alto 5 gradi veri non si distinguerebbero. La forma resta quella vera
  for(let j0=0;j0<py;j0+=passo) for(let i0=0;i0<px;i0+=passo){
    const i1=Math.min(px,i0+passo), j1=Math.min(py,j0+passo), n=i1-i0+1, m=j1-j0+1, x0=minX+i0*dx, y0=minY+j0*dy, lx=(i1-i0)*dx, ly=(j1-j0)*dy;
    const c=document.createElement('canvas'); c.width=Math.ceil(lx*ppm)+2*BORDO; c.height=Math.ceil(ly*ppm)+2*BORDO; const cw=c.width, ch=c.height;   // 4 pixel di bordo in più: da lontano le giunture non si vedono
    const tex=immagineSuolo(R,c,(t,fx,fy,bordi)=>{ const metri=k=>k.setTransform(ppm*fx,0,0,-ppm*fy,(BORDO-x0*ppm)*fx,(BORDO+(y0+ly)*ppm)*fy);
    if(!P3){ P3=makePAT(t); P3.gravel=tile(128,6,(x,n)=>{x.fillStyle=AMB().ghiaia3[0];x.fillRect(0,0,n,n); speck(x,1400,n,AMB().ghiaia3.slice(1),1);},t); P3.out=tile(256,16,(x,n)=>{x.fillStyle=AMB().fuori3[0];x.fillRect(0,0,n,n); speck(x,6000,n,AMB().fuori3.slice(1),1);},t); }
    metri(t); t.fillStyle=P3.out; t.fillRect(x0-2,y0-2,lx+4,ly+4); drawTrack(t,P3,metri,false,[x0+lx/2,y0+ly/2,Math.max(lx,ly)/2+40],bordi); });
    const pos=new Float32Array(n*m*3), nor=new Float32Array(n*m*3), uv=new Float32Array(n*m*2), ix=new Uint32Array((n-1)*(m-1)*6); let q=0;
    for(let b=0;b<m;b++) for(let a=0;a<n;a++){ const o=b*n+a, i=i0+a, j=j0+b, gx=LUCE*(Z(i+1,j)-Z(i-1,j))/(2*dx), gy=LUCE*(Z(i,j+1)-Z(i,j-1))/(2*dy), l=Math.hypot(gx,gy,1);
      pos.set([x0+a*dx,Z(i,j),-(y0+b*dy)],3*o); nor.set([-gx/l,1/l,gy/l],3*o); uv.set([(BORDO+a*dx*ppm)/cw,1-(BORDO+(ly-b*dy)*ppm)/ch],2*o);
      if(a<n-1&&b<m-1){ ix.set([o,o+1,o+n, o+1,o+n+1,o+n],q); q+=6; } }
    const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(pos,3)); g.setAttribute('normal',new T.BufferAttribute(nor,3)); g.setAttribute('uv',new T.BufferAttribute(uv,2)); g.setIndex(new T.BufferAttribute(ix,1));
    const me=new T.Mesh(g,new T.MeshLambertMaterial({map:tex})); me.receiveShadow=true; G.add(me); }
  /* la maglia, per chi ci deve stendere sopra qualcosa (bordi.js) */
  const maglia={x0:minX,y0:minY,dx,dy,W,H,z,verso:-1,normale:(i,j)=>[-LUCE*(Z(i+1,j)-Z(i-1,j))/(2*dx),1,LUCE*(Z(i,j+1)-Z(i,j-1))/(2*dy)]};
  S.add(G); return [G,minH,maglia];
}
function montaScena(R){
  /* COLORI. I codici come 0x2f6fd0 sono "sRGB": numeri pensati per l'occhio, non proporzionali alla luce. I conti della luce
     vogliono numeri "lineari" (doppio = doppia luce). Three.js converte da solo i codici esadecimali; resta da dirgli:
     - quali texture contengono colori da convertire (SRGBColorSpace). */
  const LC=h=>new T.Color(h);
  const S=new T.Scene(); S.background=LC(0x58abe2);
  const C=new T.PerspectiveCamera(32,1,1,4000);
  /* LUCI, in unità fisiche: una superficie opaca sparge la luce in tutte le direzioni e verso l'occhio ne torna 1/π.
     Per avere luminosità 0,75 serve quindi intensità 0,75·π. Intensità e tinte le mette luceUI3D() dai cursori */
  const cielo=new T.HemisphereLight(0xffffff,LC(AMB().riflesso),1); S.add(cielo);          // cielo e riflesso dell'erba
  const sun=new T.DirectionalLight(0xffffff,1); sun.castShadow=true; sun.shadow.mapSize.set(stato.ombre,stato.ombre);
  S.add(sun); S.add(sun.target);

  // ---- il plastico: la pista viene dipinta (stesso disegno della vista 2D) su una texture
  // tela quadrata, 2048×2048 o più (PISTA.tela: potenza di 2: la scheda video può farne le versioni ridotte e da lontano non "sfarfalla")
  const bw=maxX-minX, bh=maxY-minY, cx=(minX+maxX)/2, cy=(minY+maxY)/2, TS=PISTA.tela, PX=TS/Math.max(bw,bh);
  let minH=0, ground, maglia;
  if(PISTA.ppm){ [ground,minH,maglia]=terrenoAPiastrelle(S,R,bw,bh); } else {
  const tc=document.createElement('canvas'); tc.width=TS; tc.height=TS;
  const t2=tc.getContext('2d'), P3=makePAT(t2);
  P3.gravel=tile(128,6,(x,n)=>{x.fillStyle=AMB().ghiaia3[0];x.fillRect(0,0,n,n); speck(x,1400,n,AMB().ghiaia3.slice(1),1);},t2);
  P3.out=tile(256,16,(x,n)=>{x.fillStyle=AMB().fuori3[0];x.fillRect(0,0,n,n); speck(x,6000,n,AMB().fuori3.slice(1),1);},t2);
  const tex=immagineSuolo(R,tc,(t,fx,fy,bordi)=>{ const metri=k=>k.setTransform(PX*fx,0,0,-PX*fy,-minX*PX*fx,maxY*PX*fy); metri(t); t.fillStyle=P3.out; t.fillRect(minX,minY,bw,bh); drawTrack(t,P3,metri,false,null,bordi); });
  tex.repeat.set(bw*PX/TS,bh*PX/TS); tex.offset.set(0,1-bh*PX/TS);   // uso solo la parte di tela con la pista
  // terreno: una griglia di punti ogni ~1 m (PISTA.maglia), sollevata all'altezza del suolo (colline + asperità)
  const gg=new T.PlaneGeometry(bw,bh,Math.round(bw/PISTA.maglia),Math.round(bh/PISTA.maglia)), gpa=gg.attributes.position;
  for(let k=0;k<gpa.count;k++){ const h=HmR(cx+gpa.getX(k),cy+gpa.getY(k))+HbR(cx+gpa.getX(k),cy+gpa.getY(k)); gpa.setZ(k,h); minH=Math.min(minH,h); }
  gg.computeVertexNormals();
  { const W=gg.parameters.widthSegments+1, H=gg.parameters.heightSegments+1, z=new Float32Array(W*H), gn=gg.attributes.normal, k=(i,j)=>(H-1-j)*W+i;      // la griglia di Three.js comincia da nord, la maglia da sud
    for(let j=0;j<H;j++) for(let i=0;i<W;i++) z[j*W+i]=gpa.getZ(k(i,j)); maglia={x0:minX,y0:minY,dx:bw/(W-1),dy:bh/(H-1),W,H,z,verso:1,normale:(i,j)=>[gn.getX(k(i,j)),gn.getZ(k(i,j)),-gn.getY(k(i,j))]}; }
  ground=new T.Mesh(gg,new T.MeshLambertMaterial({map:tex}));
  ground.rotation.x=-Math.PI/2; ground.position.set(cx,0,-cy); ground.receiveShadow=true; S.add(ground); }
  // base del plastico (i bordi chiari che si vedono in GeneRally)
  const baseTop=minH-0.6, baseMat=new T.MeshLambertMaterial({color:LC(0xe9e1cf),side:T.DoubleSide});
  const base=new T.Mesh(new T.BoxGeometry(bw,3.4,bh),baseMat);
  base.position.set(cx,baseTop-1.7,-cy); S.add(base);
  // "gonna" del plastico: pareti dal bordo del terreno fino alla base, così non si vede il vuoto sotto le colline
  { const v=[], ix=[]; const edge=(x0,y0,x1,y1)=>{ const n=60, st=v.length/3;
      for(let k=0;k<=n;k++){ const x=x0+(x1-x0)*k/n, y=y0+(y1-y0)*k/n; v.push(x,HmR(x,y)+HbR(x,y),-y, x,baseTop,-y); }
      for(let k=0;k<n;k++){ const a=st+2*k; ix.push(a,a+1,a+2, a+1,a+3,a+2); } };
    edge(minX,minY,maxX,minY); edge(maxX,minY,maxX,maxY); edge(maxX,maxY,minX,maxY); edge(minX,maxY,minX,minY);
    const sg=new T.BufferGeometry(); sg.setAttribute('position',new T.Float32BufferAttribute(v,3)); sg.setIndex(ix); sg.computeVertexNormals();
    S.add(new T.Mesh(sg,baseMat)); G3.skirt=sg; }   // bordo chiaro del plastico, 0,6 m sotto il terreno: niente sfarfallio   // la base sta 0,6 m sotto il terreno: niente sfarfallio tra le due superfici

  /* ---- segni a terra: ogni tratto è un nastrino di 4 vertici appoggiato al terreno, con il suo nero (trasparenza per vertice).
     Prima erano dipinti su una texture da 3 pixel per metro: una gomma era mezzo pixel, quindi grigia e sfocata.
     Il posto è fisso per SEGN tratti: finiti quelli si riscrivono i più vecchi. Alla scheda video va solo il pezzo nuovo */
  const SEGN=12000, sgG=new T.BufferGeometry(), sgP=new T.BufferAttribute(new Float32Array(SEGN*12),3), sgC=new T.BufferAttribute(new Float32Array(SEGN*16),4), sgI=new Uint32Array(SEGN*6);
  for(let k=0;k<SEGN;k++) sgI.set([4*k,4*k+1,4*k+2, 4*k+1,4*k+3,4*k+2],6*k);
  sgG.setAttribute('position',sgP); sgG.setAttribute('color',sgC); sgG.setIndex(new T.BufferAttribute(sgI,1)); sgG.setDrawRange(0,0);
  const segni=new T.Mesh(sgG,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));
  segni.frustumCulled=false; S.add(segni);

  // ---- linea della velocità: un nastro sopra la linea centrale, colorato vertice per vertice
  const NR=131, rib=new T.BufferGeometry(), rp=new Float32Array(NR*2*3), rc=new Float32Array(NR*2*3), ri=[];
  for(let k=0;k<NR-1;k++){const a=2*k; ri.push(a,a+1,a+2, a+1,a+3,a+2);}
  rib.setAttribute('position',new T.BufferAttribute(rp,3)); rib.setAttribute('color',new T.BufferAttribute(rc,3)); rib.setIndex(ri);
  const ribbon=new T.Mesh(rib,new T.MeshBasicMaterial({toneMapped:false,vertexColors:true,transparent:true,opacity:0.5,depthWrite:false,side:T.DoubleSide}));
  ribbon.frustumCulled=false; S.add(ribbon);

  // ---- barriera di gomme: pile di gomme dove l'erba finisce
  const tyres=postiGomme(HALF+KERBW+GRASSW+0.7,PASSO_GOMME,(x,y)=>tmapAt(x,y)===WALL);
  const m4=new T.Matrix4(), col=new T.Color();
  const ty=aZone(new T.CylinderGeometry(0.5,0.5,0.9,10),new T.MeshLambertMaterial({color:0xffffff}),tyres,(t,m,c)=>{ m.makeTranslation(t[0],HmR(t[0],t[1])+0.45,-t[1]); c.set(t[2]?0xe8e4dc:0x1b1b1e); });

  // ---- alberi fuori pista (posizioni casuali ma sempre uguali)
  /* BORDO LARGO (PISTA.bordo): gli alberi della mappa normale restano dove erano, stessi dadi e stesso riquadro; la fascia in più ne riceve altri, coi suoi dadi,
     una volta e mezzo più fitti, perché lontano dalla pista e allo zoom minimo la sabbia vuota sembra un buco */
  const e=(PISTA.bordo||15)-15, trees=[];
  const pianta=(seme,quanti,x0,y0,x1,y1,fuori)=>{ const r2=rnd(seme), w=x1-x0, h=y1-y0;
  for(let k=0,n=0;k<9000*Math.max(1,quanti/PISTA.alberi) && n<quanti;k++){
    const x=x0+r2()*w, y=y0+r2()*h; if(tmapAt(x,y)!==WALL) continue;
    if(fuori&&x>minX+e&&x<maxX-e&&y>minY+e&&y<maxY-e) continue;      // nella fascia nuova soltanto
    let ok=true; for(const [dx,dy] of [[4,0],[-4,0],[0,4],[0,-4]]) if(tmapAt(x+dx,y+dy)!==WALL) ok=false;
    if(!ok) continue; const s=1.0+r2()*1.1, c=r2(), q=8, dx=x-CL[q][0], dy=y-CL[q][1], lungo=dx*TAN[q][0]+dy*TAN[q][1], lato=Math.abs(dy*TAN[q][0]-dx*TAN[q][1])-HALF-KERBW-GRASSW;
    /* niente alberi dentro la tribuna (accanto al traguardo), con la chioma nel vuoto oltre il bordo, o uno dentro l'altro */
    if(Math.abs(lungo)<17&&lato>0&&lato<19||Math.min(x-x0,x1-x,y-y0,y1-y)<2.3*s||trees.some(t=>Math.hypot(t[0]-x,t[1]-y)<1.5*(t[2]+s))) continue;
    if(FONDI.some(f=>f.asse&&f.asse.some(p=>Math.hypot(p[0]-x,p[1]-y)<p[2]/2+2.3*s))||CASE.some(p=>Math.hypot(p[0]-x,p[1]-y)<p[3]/2+2.6*s)) continue;      // niente alberi nel fiume o dentro le case
    trees.push([x,y,s,c]); n++;
  } };
  pianta(42,PISTA.alberi,minX+e,minY+e,maxX-e,maxY-e,false);
  if(e>0){ const den=PISTA.alberi/((bw-2*e)*(bh-2*e)), fascia=bw*bh-(bw-2*e)*(bh-2*e); pianta(43,Math.round(1.5*den*fascia),minX,minY,maxX,maxY,true); }
  const bosco=piantaBosco(trees,PISTA.ambiente), q=new T.Quaternion(), sv=new T.Vector3(), pv=new T.Vector3();

  // ---- tutto l'arredo della pista sta in un gruppo, così sul piazzale si nasconde con un interruttore
  const decor=new T.Group(), bordi=stendiBordi(maglia); decor.add(ty,bosco,bordi); S.add(decor);
  if(CASE.length){ const giro=new T.Euler(), borgo=aZone(casa(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),CASE,([x,y,g,w,d,h,t],m,c)=>{ m.compose(pv.set(x,HmR(x,y),-y),q.setFromEuler(giro.set(0,g,0)),sv.set(w,h,d)); c.setRGB(.88+.16*t,.86+.12*((t*7)%1),.80+.16*((t*13)%1)); }); decor.add(borgo); }      // sempre a zone, anche nel plastico: sono poche
  /* ombre di contatto: un disco sfumato per oggetto, steso sul terreno (inclinato come lui). Tutti insieme sono un solo ordine di disegno per tipo */
  const mc=document.createElement('canvas'); mc.width=mc.height=64; { const x=mc.getContext('2d'), rg=x.createRadialGradient(32,32,3,32,32,32); rg.addColorStop(0,'rgba(0,0,0,1)'); rg.addColorStop(0.5,'rgba(0,0,0,.55)'); rg.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=rg; x.fillRect(0,0,64,64); }
  const contatti=[], piano=new T.PlaneGeometry(1,1); piano.rotateX(-Math.PI/2);
  const sfumata=new T.CanvasTexture(mc), macchia=()=>new T.MeshBasicMaterial({map:sfumata,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6});
  const stendi=(lista,raggio,forza)=>{ const I=new T.InstancedMesh(piano,macchia(),lista.length), su=new T.Vector3(0,1,0), no=new T.Vector3(), qc=new T.Quaternion();
    lista.forEach(([x,y,s],k)=>{ s=Math.min(s,(Math.min(x-minX,maxX-x,y-minY,maxY-y)+0.3)/raggio);      // sul bordo della mappa la macchia si stringe, se no finisce nel vuoto
      const gx=(HmR(x+1,y)-HmR(x-1,y))/2, gy=(HmR(x,y+1)-HmR(x,y-1))/2; qc.setFromUnitVectors(su,no.set(-gx,1,gy).normalize()); I.setMatrixAt(k,m4.compose(pv.set(x,HmR(x,y)+0.06,-y),qc,sv.set(2*raggio*s,1,2*raggio*s))); });
    I.renderOrder=1; I.userData.forza=forza; contatti.push(I); decor.add(I); };
  stendi(tyres.map(t=>[t[0],t[1],1]),1.05,1); stendi(trees,2.4,0.7);
  // ---- tribuna accanto al traguardo, sul lato esterno: gradoni con pubblico, tettoia corta sui posti in alto
  { const i=8, side=tmapAt(CL[i][0]-TAN[i][1]*30,CL[i][1]+TAN[i][0]*30)===WALL?1:-1;
    const nx=-TAN[i][1]*side, ny=TAN[i][0]*side, o=HALF+KERBW+GRASSW+4;
    const g=new T.Group(); g.position.set(CL[i][0]+nx*o,HmR(CL[i][0]+nx*o,CL[i][1]+ny*o),-(CL[i][1]+ny*o)); g.rotation.y=Math.atan2(TAN[i][1],TAN[i][0]);
    const away=-side;                                   // +Z locale è la destra della pista: i gradoni salgono verso l'esterno
    const blue=new T.MeshLambertMaterial({color:LC(0x2f6fd0)}), step=new T.MeshLambertMaterial({color:LC(0xd9d3c6)});
    const LEN=26, ROWS=6;
    for(let r=0;r<ROWS;r++){ const st=new T.Mesh(new T.BoxGeometry(LEN,0.8*(r+1),1.6),r%2?step:blue); st.position.set(0,0.4*(r+1),away*(0.8+r*1.6)); st.castShadow=st.receiveShadow=true; g.add(st); }
    const back=new T.Mesh(new T.BoxGeometry(LEN,6.5,0.4),blue); back.position.set(0,3.25,away*(ROWS*1.6+0.2)); g.add(back);
    const roof=new T.Mesh(new T.BoxGeometry(LEN+1,0.3,4.2),blue); roof.position.set(0,7.2,away*(ROWS*1.6-1.6)); roof.castShadow=true; g.add(roof);
    for(const px of [-LEN/2+0.5,0,LEN/2-0.5]){ const post=new T.Mesh(new T.BoxGeometry(0.3,7.2,0.3),blue); post.position.set(px,3.6,away*(ROWS*1.6-3.5)); g.add(post); }
    // pubblico: piccoli cubetti colorati sui gradoni
    const r3=rnd(11), NP=ROWS*40, crowd=new T.InstancedMesh(new T.BoxGeometry(0.45,0.7,0.45),new T.MeshLambertMaterial({color:0xffffff}),NP);
    const PAL=[0xd8322b,0xffd23f,0x3fd0ff,0xffffff,0x2f6fd0,0xff4fa3,0x6be38b,0x222222];
    for(let k=0;k<NP;k++){ const r=k%ROWS; m4.makeTranslation(-LEN/2+0.6+r3()*(LEN-1.2),0.8*(r+1)+0.35,away*(0.8+r*1.6)+(r3()-0.5)*0.6); crowd.setMatrixAt(k,m4); crowd.setColorAt(k,col.set(PAL[(r3()*PAL.length)|0])); }
    g.add(crowd); decor.add(g); }

  // ---- cartelli di frenata (sempre rivolti verso la telecamera)
  for(const b of BOARDS){
    /* disegnato a risoluzione doppia (Q=2): ingrandito, il cartello resta nitido. Grandezza in vista2d.js (CARTELLO) */
    const Q=2, c=document.createElement('canvas'); const LG=b.giallo?Math.max(220,b.t.length*22+36):128; c.width=LG*Q; c.height=72*Q; const x=c.getContext('2d'); x.scale(Q,Q);
    const scrivi=()=>{ x.fillStyle=b.giallo?'#ffd23f':'#f4f1ea'; x.fillRect(0,0,LG,72); x.strokeStyle=b.giallo?'#111':'#d8322b'; x.lineWidth=8; x.strokeRect(4,4,LG-8,64);
    x.fillStyle='#111'; x.font='700 44px Barlow Condensed, sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(b.t,LG/2,39); }; scrivi();
    const tx=new T.CanvasTexture(c); tx.colorSpace=T.SRGBColorSpace;
    document.fonts.load('700 44px "Barlow Condensed"').then(()=>{ scrivi(); tx.needsUpdate=true; }).catch(()=>{});   // il carattere arriva da internet dopo l'avvio: quando c'è, si riscrive
    const K=CARTELLO, alto=1.9*K, fuori=(K-1)*2.2;                                    // più grande: più alto da terra e un po' più lontano dalla pista, per non coprirla
    const px=b.x+(b.ox||0)*fuori, py=b.y+(b.oy||0)*fuori;
    const sp=new T.Sprite(new T.SpriteMaterial({map:tx,toneMapped:false})); sp.scale.set(3.4*LG/128*K,alto,1); sp.position.set(px,HmR(px,py)+0.7+alto/2,-py); decor.add(sp);
  }

  // ---- piazzale: fondo d'asfalto scuro con griglia ogni 5 m, skidpad e coni (come la vista 2D)
  const plaza=new T.Group(); S.add(plaza);
  { const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d');
    x.fillStyle='#2b2d31'; x.fillRect(0,0,128,128); speck(x,1500,128,['#26282c','#313338','#2e3035'],1);
    x.strokeStyle='rgba(255,255,255,.10)'; x.lineWidth=2; x.strokeRect(0,0,128,128);
    const gt=new T.CanvasTexture(c); gt.colorSpace=T.SRGBColorSpace; gt.wrapS=gt.wrapT=T.RepeatWrapping; gt.repeat.set(120,120); gt.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());
    const pg=new T.Mesh(new T.PlaneGeometry(600,600),new T.MeshLambertMaterial({map:gt})); pg.rotation.x=-Math.PI/2; pg.position.y=-0.01; pg.receiveShadow=true; plaza.add(pg); pg.userData.senzaGomma=true;
    const suoli=[pg]; ground.traverse(o=>{ if(o.isMesh) suoli.push(o); }); vestiSuolo(suoli);
    const ring=new T.Mesh(new T.RingGeometry(19.8,20.2,96),new T.MeshBasicMaterial({color:LC(0xdddddd)})); ring.rotation.x=-Math.PI/2; ring.position.set(0,0.01,-40); plaza.add(ring);
    const coneG=new T.ConeGeometry(0.35,0.75,12), coneM=new T.MeshLambertMaterial({color:LC(0xff7a1a)});
    for(const [x0,y0] of cones){ const cn=new T.Mesh(coneG,coneM); cn.position.set(x0,0.375,-y0); cn.castShadow=true; plaza.add(cn); } }

  // ---- segnaposto sopra l'auto, solo nel plastico intero (lì l'auto è di pochi pixel)
  const mk=document.createElement('canvas'); mk.width=mk.height=64; { const x=mk.getContext('2d'); x.fillStyle='#ffd23f'; x.strokeStyle='#111'; x.lineWidth=5; x.beginPath(); x.moveTo(32,60); x.lineTo(8,16); x.lineTo(56,16); x.closePath(); x.fill(); x.stroke(); }
  const mkt=new T.CanvasTexture(mk); mkt.colorSpace=T.SRGBColorSpace;
  const marker=new T.Sprite(new T.SpriteMaterial({toneMapped:false,map:mkt,depthTest:false})); marker.renderOrder=11; S.add(marker);
  // in volo la macchia di contatto resta a terra, dritta sotto l'auto: si allarga e sbiadisce con l'altezza. Insieme all'ombra vera del sole, che si stacca, fa capire quanto è in alto
  const blob=new T.Mesh(piano,macchia()); blob.renderOrder=2; blob.visible=false; S.add(blob); G3.blob=blob;
  /* fumo delle gomme: un punto per nuvoletta, con dimensione, opacità e tono propri. Serve un piccolo programma per la scheda video (shader)
     perché i punti normali di Three.js hanno tutti la stessa misura. Non scrive la profondità: le nuvolette si sovrappongono senza tagliarsi */
  { const fg=new T.BufferGeometry(); fg.setAttribute('position',new T.BufferAttribute(new Float32Array(MAXPUFF*3),3)); fg.setAttribute('dati',new T.BufferAttribute(new Float32Array(MAXPUFF*3),3)); fg.setDrawRange(0,0);
    const fm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{map:{value:new T.CanvasTexture(batuffolo)},scala:{value:1}},
      vertexShader:'attribute vec3 dati; uniform float scala; varying vec2 v; void main(){ v=dati.yz; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=dati.x*scala/-p.z; }',
      fragmentShader:'uniform sampler2D map; varying vec2 v; void main(){ float a=texture2D(map,gl_PointCoord).a*v.x; if(a<.004) discard; gl_FragColor=vec4(v.y,v.y,v.y*1.01,a); }'});
    const fp=new T.Points(fg,fm); fp.frustumCulled=false; fp.renderOrder=7; S.add(fp); G3.fumo=fp; }
  // scintille: punti arancio luminosi (non prendono luce né ombra). Ognuna è una fila di 4 punti: testa chiara e coda che sfuma
  { const pg=new T.BufferGeometry(); pg.setAttribute('position',new T.BufferAttribute(new Float32Array(160*CODA*3),3)); pg.setDrawRange(0,0);
    pg.setAttribute('color',new T.BufferAttribute(new Float32Array(160*CODA*3),3));          // colore per scintilla: si spegne con la vita
    const sc=document.createElement('canvas'); sc.width=sc.height=32; const sx=sc.getContext('2d'), rg=sx.createRadialGradient(16,16,0,16,16,16);
    rg.addColorStop(0,'#fff'); rg.addColorStop(0.35,'rgba(255,255,255,.7)'); rg.addColorStop(1,'rgba(255,255,255,0)'); sx.fillStyle=rg; sx.fillRect(0,0,32,32);   // puntino tondo sfumato
    const pm=new T.PointsMaterial({toneMapped:false,map:new T.CanvasTexture(sc),vertexColors:true,size:1.0,sizeAttenuation:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
    const pts=new T.Points(pg,pm); pts.frustumCulled=false; pts.renderOrder=8; S.add(pts); G3.sparks=pts; }

  // ---- l'auto: la forma sta in carrozzeria.js. Qui si monta nella scena: ruote (non sospese) e scocca (sospesa) separate, così si vede l'escursione
  function buildCar(C,ghost){
    const ws=+$('wheelS').value||2, A=costruisciAuto({...C,cerchio:cerchioDi(P.car,stato.cerchio)},ghost,ws,zRuota(ws),R), g=new T.Group(), tilt=new T.Group(); g.add(tilt); tilt.add(A.body,...A.wheels.map(w=>w.hold));   // tilt: l'auto si inclina con la pendenza del terreno
    let sotto=null; if(!ghost){ sotto=new T.Mesh(piano,macchia()); sotto.scale.set(A.len+1.1,1,C.wid+1.5); sotto.position.set(A.ox,0.1,0); sotto.renderOrder=3; sotto.userData.forza=1.5; A.mats.push(sotto.material); tilt.add(sotto); }
    return {...A,g,tilt,sotto,roll:0};
  }
  G3.buildCar=buildCar; G3.rivali=[]; G3.griglia=null; G3.garaN=-1;      // avversari: li monta rivali3D() quando serve
  const carM=buildCar(CAR(),false), ghostM=buildCar(CAR(),true);
  S.add(carM.g,ghostM.g); G3.carId=chiaveForma();
  G3.rebuildCars=key=>{ for(const k of ['carM','ghostM']){ const o=G3[k]; S.remove(o.g); o.g.traverse(x=>{ if(x.geometry) x.geometry.dispose(); }); o.mats.forEach(m=>m.dispose()); }
    G3.carM=buildCar(CAR(),false); G3.ghostM=buildCar(CAR(),true); S.add(G3.carM.g,G3.ghostM.g); G3.carId=key; G3.contatti[0]=G3.carM.sotto; luceUI3D(); };
  Object.assign(G3,{ok:true,T,R,S,C,sun,carM,ghostM,ribbon,decor,plaza,marker,rp,rc,segni,SEGN,sgN:0,skDrawn:0,skVia:stato.skVia,cx,cy,bw,bh,ground,base,cielo,bosco,bordi,ppmSuolo:PISTA.ppm||PX,barriere:ty,contatti:[carM.sotto,...contatti]}); luceUI3D();
}

export const zRuota=ws=>Math.max(stato.T/2,0.81+0.13*Math.min(ws,2.5));      // ruote ingrandite: le sposto in fuori, se no entrerebbero nella scocca
/* la posa serve anche al garage (menuauto.js): stessa auto, stessa fisica, stessa esagerazione delle sospensioni */
export function poseCar(M,x,y,h,phi,th,delta,a,b,ex,showWheels,rd=[0,0,0,0],zb=0,air=null,cambers=null){
  const g=M.g; g.position.set(x,air?air.z:Hm(x,y),-y); g.rotation.y=h;
  // inclinazione col terreno: beccheggio lungo il muso, rollio lungo il fianco destro
  const gx=(Hm(x+1,y)-Hm(x-1,y))/2, gy=(Hm(x,y+1)-Hm(x,y-1))/2, ch=Math.cos(h), sh=Math.sin(h);
  if(air) M.tilt.rotation.set(0,0,air.ap);                     // in volo: l'assetto che ha preso sul labbro
  else M.tilt.rotation.set(-Math.atan(gx*sh-gy*ch),0,Math.atan(gx*ch+gy*sh));
  // carrozzeria: rollio attorno all'asse lungo, beccheggio attorno a quello trasversale (esagerati di "ex")
  const ws=+($('wheelS')?$('wheelS').value:2), wr=0.32*ws, wz=zRuota(ws);
  /* carrozzeria: la parte che SEGUE il suolo resta vera, si esagera solo il movimento della scocca RISPETTO alle ruote
     (così le ruote non affondano nell'asfalto e non restano sospese) */
  const rF=(rd[0]+rd[1])/2, rR=(rd[2]+rd[3])/2, rAvg=(rF+rR)/2;
  const rr=((rd[1]-rd[0])+(rd[3]-rd[2]))/(2*stato.T), pr=(rF-rR)/stato.L;          // rollio e beccheggio imposti dal suolo
  /* il cedimento sotto carico è vero, non si esagera: la scocca scende della media dei due assali e si inclina verso quello più schiacciato */
  const [cF,cR]=cedimento(), cMed=(cF+cR)/2, cPend=(cF-cR)/stato.L;
  M.body.position.set((a-b)/2+0.05,0.68+wr-0.32+(P.clr-0.25)-cMed+rAvg+Math.max(-0.35,Math.min(0.5,(zb-rAvg)*ex)),0);   // esagerato, ma senza far entrare la scocca nell'asfalto
  M.body.rotation.set(-rr+(phi+rr)*ex,0,-(-pr+(th+pr)*ex)-cPend,'XYZ');
  const wp=[[a,-stato.T/2],[a,stato.T/2],[-b,-stato.T/2],[-b,stato.T/2]];   // nel modello 3D +Z locale = destra dell'auto
  M.wheels.forEach((w,i)=>{
    w.hold.position.set(wp[i][0],wr+rd[i],Math.sign(wp[i][1])*wz);   // la ruota segue il suolo vero: sale sui dossi, scende nelle buche
    /* convergenza (attorno alla verticale) e camber (attorno all'asse lungo), esagerati come il rollio: quelli veri sono pochi gradi. tetto a 25 gradi */
    const sx=i%2?-1:1, conv=-sx*(i<2?P.convF:P.convR)*D2R, cam=sx*-(cambers?cambers[i]:(i<2?P.camF:P.camR))*D2R, esag=v=>Math.max(-0.44,Math.min(0.44,v*ex));
    w.hold.rotation.set(esag(cam),(i<2?angoloRuota(delta,-wp[i][1]):0)+esag(conv),0,'YXZ'); w.hold.visible=showWheels;
    w.spin.scale.set(ws,ws,Math.min(ws,2.5)); });   // il cilindro della ruota ha l'asse lungo Z: X e Y = raggio, Z = larghezza
  /* i parafanghi sono attaccati alla scocca. Se la scocca scende (o rolla) tanto da toccare la gomma, il parafango si ferma lì: coi movimenti esagerati la ruota lo bucherebbe */
  const B=M.body, cr=Math.cos(B.rotation.x), sr=Math.sin(B.rotation.x), cb=Math.cos(B.rotation.z), sb=Math.sin(B.rotation.z);
  M.parafanghi.forEach((p,i)=>{ const z=Math.sign(wp[i][1])*wz, ySc=B.position.y+p.position.x*sb*cr+M.yr*cb*cr-z*sr; p.position.y=M.yr+Math.max(0,wr+rd[i]-ySc-M.gioco); });
}

const wheelRot=[0,0,0,0];

function aggiungiSegni(G){
  const P3=G.segni.geometry.attributes.position, C4=G.segni.geometry.attributes.color; P3.clearUpdateRanges(); C4.clearUpdateRanges();
  for(;G.skDrawn<skids.length;G.skDrawn++){
    const [x0,y0,x1,y1,s,,era]=skids[G.skDrawn], k=G.sgN++%G.SEGN, L=Math.hypot(x1-x0,y1-y0)||1, w=0.10+0.05*s, nx=-(y1-y0)/L*w, ny=(x1-x0)/L*w, a=[neroSegno(era),neroSegno(era),neroSegno(s),neroSegno(s)];   // sfuma dall'inizio alla fine del tratto
    [[x0+nx,y0+ny],[x0-nx,y0-ny],[x1+nx,y1+ny],[x1-nx,y1-ny]].forEach(([x,y],j)=>{ P3.setXYZ(4*k+j,x,Hall(x,y)+0.04,-y); C4.setXYZW(4*k+j,0.004,0.004,0.005,a[j]); });
    P3.addUpdateRange(12*k,12); C4.addUpdateRange(16*k,16); }
  P3.needsUpdate=C4.needsUpdate=true; G.segni.geometry.setDrawRange(0,6*Math.min(G.sgN,G.SEGN));
}
/* AVVERSARI. Stessa carrozzeria e stessa posa della tua auto, con il loro colore. Per ognuno si "monta" la sua auto (conAuto), così ruote, rollio e altezza vengono dai SUOI numeri.
   Chi è fuori inquadratura non si disegna */
function nomeSopra(A){ const c=document.createElement('canvas'); c.width=256; c.height=64; const x=c.getContext('2d'), scrivi=()=>{ x.clearRect(0,0,256,64); targhetta(x,A,128,32); }; scrivi();
  const tx=new T.CanvasTexture(c); tx.colorSpace=T.SRGBColorSpace; document.fonts.load('700 40px "Barlow Condensed"').then(()=>{ scrivi(); tx.needsUpdate=true; }).catch(()=>{});
  const s=new T.Sprite(new T.SpriteMaterial({map:tx,toneMapped:false,depthTest:false})); s.renderOrder=10; return s; }
/* nel plastico le auto sono vicinissime e i nomi si coprirebbero: lì basta un bollino del loro colore */
function bollino(col){ const c=document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d'); x.fillStyle=col; x.strokeStyle='#111'; x.lineWidth=9; x.beginPath(); x.arc(32,32,25,0,7); x.fill(); x.stroke(); const tx=new T.CanvasTexture(c); tx.colorSpace=T.SRGBColorSpace; const s=new T.Sprite(new T.SpriteMaterial({map:tx,toneMapped:false,depthTest:false})); s.renderOrder=9; return s; }
/* PIAZZOLE: un pezzetto di griglia per ognuna, coi punti appoggiati al terreno ogni mezzo metro (segue le pendenze), e una sola immagine con tutti i numeri: un ordine di disegno in tutto.
   Come i segni delle gomme: 4 cm sopra l'asfalto, davanti a lui nella profondità (polygonOffset) e senza scriverla. renderOrder -1: segni e ombre di contatto ci passano sopra */
function dipingiGriglia(G){
  const L=PIAZZ.dietro+PIAZZ.avanti, W=2*PIAZZ.lato, q=gara.piazzole, a=12, b=8, px=48, cw=Math.ceil(L*px), ch=Math.ceil(W*px), pos=[], uv=[], ix=[], c=document.createElement('canvas'); c.width=cw; c.height=ch*q.length; const x=c.getContext('2d');
  q.forEach((p,k)=>{ const co=Math.cos(p.h), se=Math.sin(p.h), o=pos.length/3;
    for(let j=0;j<=b;j++) for(let i=0;i<=a;i++){ const u=p.av+PIAZZ.stacco-PIAZZ.dietro+L*i/a, v=W*j/b-PIAZZ.lato, X=p.x+co*u-se*v, Y=p.y+se*u+co*v; pos.push(X,Hall(X,Y)+.04,-Y); uv.push(i/a,1-(k+1-j/b)/q.length);
      if(i<a&&j<b){ const n=o+j*(a+1)+i; ix.push(n,n+1,n+a+1, n+1,n+a+2,n+a+1); } } });
  /* il fondo è bianco quasi trasparente e non vuoto: il vuoto vale nero, e da lontano la scheda video mescolerebbe quel nero nei bordi della vernice */
  const scrivi=()=>{ x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,c.width,c.height); x.fillStyle='rgba(255,255,255,.01)'; x.fillRect(0,0,c.width,c.height); q.forEach((p,k)=>{ x.setTransform(px,0,0,-px,PIAZZ.dietro*px,(k+.5)*ch); dipingiPiazzola(x,k+1,p.h); }); }; scrivi();
  const tx=new T.CanvasTexture(c); tx.colorSpace=T.SRGBColorSpace; tx.anisotropy=Math.min(8,G.R.capabilities.getMaxAnisotropy()); document.fonts.load('700 112px "Barlow Condensed"').then(()=>{ scrivi(); tx.needsUpdate=true; }).catch(()=>{});
  const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new T.Float32BufferAttribute(uv,2)); g.setIndex(ix); g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshLambertMaterial({map:tx,transparent:true,opacity:.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4})); m.receiveShadow=true; m.renderOrder=-1; G.S.add(m); G.griglia=m; }
function togliGriglia(G){ const m=G.griglia; if(!m) return; G.S.remove(m); m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); G.griglia=null; }
function togliRivali(G){ for(const r of G.rivali){ G.S.remove(r.M.g,r.nome,r.punto); r.M.g.traverse(x=>{ if(x.geometry&&x!==r.M.sotto) x.geometry.dispose(); }); r.M.mats.forEach(m=>m.dispose()); for(const s of [r.nome,r.punto]){ s.material.map.dispose(); s.material.dispose(); } G.contatti=G.contatti.filter(m=>m!==r.M.sotto); } G.rivali=[]; }
function rivali3D(G,dt,ex,raggio,plast){
  const ws=+$('wheelS').value||2;
  if(G.garaN!==gara.id||G.rivali.some(r=>r.M.ws!==ws||r.M.cerchio!==cerchioDi(r.A.P.car,stato.cerchio))){ togliRivali(G); if(G.garaN!==gara.id){ togliGriglia(G); if(inGara()) dipingiGriglia(G); } G.garaN=gara.id; if(inGara()) for(const A of gara.auto) if(A!==TUA) conAuto(A,()=>{ const M=G.buildCar({...CAR(),col:A.col,acc:A.acc},false), nome=nomeSopra(A), punto=bollino(A.col); G.S.add(M.g,nome,punto); G.contatti.push(M.sotto); G.rivali.push({A,M,nome,punto,rot:[0,0,0,0]}); }); luceUI3D(); }
  for(const {A,M,nome,punto,rot} of G.rivali){ const c=A.car, t=A.tel, si=!!t.out&&(plast||Math.hypot(c.x-cam.x,c.y-cam.y)<raggio); M.g.visible=si; nome.visible=si&&GARA.nomi&&!plast; punto.visible=si&&plast; if(!si) continue;
    conAuto(A,()=>poseCar(M,c.x,c.y,c.h,c.phi,c.th,c.delta,t.a,t.b,ex,true,c.air?[-.1,-.1,-.1,-.1]:c.rd,c.zb,c.air?c:null,t.out.map(o=>o.camber)));
    const R=.32*ws; M.wheels.forEach((w,i)=>{ rot[i]-=t.out[i].gira*dt/R; w.spin.rotation.z=rot[i]; }); M.sotto.visible=LUCE.contatto>0&&!c.air; M.stop.color.set(A.input.brake>.05?0xff2a1c:0x8f120d);
    const k=256*scalaNomi()/(G.ppm3||10); nome.scale.set(k,k/4,1); nome.position.set(c.x,(c.air?c.z:Hm(c.x,c.y))+2.5+k*.24,-c.y-1.7*Math.abs(Math.sin(c.h)));      // se l'auto punta in su o in giù sullo schermo è più alta: la targhetta sale di mezza auto, se no copre il muso
    if(plast){ const q=15/(G.ppm3||10); punto.scale.set(q,q,1); punto.position.set(c.x,Hm(c.x,c.y)+2,-c.y); } }
}
export function draw3D(dt){
  const G=G3, t=tel; if(!t.out) return;
  const a=t.a, b=t.b, ex=+($('suspX')?$('suspX').value:3);
  if(G.carM.ws!==(+$('wheelS').value||2)||G.carM.cerchio!==cerchioDi(P.car,stato.cerchio)) G.rebuildCars(G.carId);      // i parafanghi sono fatti sulla misura della ruota. Prima della posa, se no per un fotogramma l'auto nuova sta al centro del mondo
  poseCar(G.carM,car.x,car.y,car.h,car.phi,car.th,car.delta,a,b,ex,true,car.air?[-0.1,-0.1,-0.1,-0.1]:car.rd,car.zb,car.air?car:null,t.out.map(o=>o.camber));
  { const R=0.32*(+$('wheelS').value||1); G.carM.wheels.forEach((w,i)=>{ wheelRot[i]-=t.out[i].gira*dt/R; w.spin.rotation.z=wheelRot[i]; }); }   // ogni ruota gira alla sua velocità: ferma se bloccata, più svelta se pattina
  G.carM.sotto.visible=LUCE.contatto>0&&!car.air;      // in volo ci pensa l'ombra a macchia staccata dall'auto
  G.carM.stop.color.set(input.brake>0?0xff2a1c:0x8f120d);      // luci di stop
  // fantasma
  const gv=stato.mode==='pista' && showG.checked && stato.best && lap.active && !stato.gara;
  G.ghostM.g.visible=!!gv;
  if(gv){ const gt=(stato.simT-lap.t0)/0.05, i=Math.floor(gt), gh=stato.best.ghost;
    if(i+1<gh.length){ const f=gt-i,p0=gh[i],p1=gh[i+1]; poseCar(G.ghostM,p0[0]+(p1[0]-p0[0])*f,p0[1]+(p1[1]-p0[1])*f,p0[2]+(p1[2]-p0[2])*f,0,0,0,a,b,1,true); } else G.ghostM.g.visible=false; }
  // il plastico c'è solo in pista
  G.ground.visible=G.base.visible=G.decor.visible=stato.mode==='pista'; G.plaza.visible=stato.mode!=='pista';
  G.S.background.set(stato.mode==='pista'?0x58abe2:0x030303);
  // nastro della velocità
  const on=stato.mode==='pista' && showA.checked && linea.a>0; G.ribbon.visible=on;
  if(on){ const sp=Math.hypot(car.vx,car.vy), cols=[[0.02,1,0.14],[1,0.79,0],[1,0.02,0.01]];   // verde, giallo, rosso già in spazio lineare
    G.ribbon.material.opacity=0.5*linea.a; G.ribbon.geometry.setDrawRange(0,6*Math.min(130,Math.ceil(linea.fine/2)));   // 6 vertici per ogni tratto di 2 m
    for(let k=0;k<131;k++){ const i=(stato.trackIdx+k*2)%N, n=TAN[i], w=0.55, st=speedState(sp,i,k*2), c=cols[st];
      const L=RL[i], x1=L[0]-n[1]*w, y1=L[1]+n[0]*w, x2=L[0]+n[1]*w, y2=L[1]-n[0]*w;
      G.rp.set([x1,Hall(x1,y1)+0.1,-y1, x2,Hall(x2,y2)+0.1,-y2],k*6);
      G.rc.set([c[0],c[1],c[2],c[0],c[1],c[2]],k*6); }
    G.ribbon.geometry.attributes.position.needsUpdate=true; G.ribbon.geometry.attributes.color.needsUpdate=true; }
  // segni a terra: aggiungo solo i tratti nuovi
  if(stato.skVia>G.skVia) G.skDrawn=Math.max(0,G.skDrawn-(stato.skVia-G.skVia)); G.skVia=stato.skVia;   // i più vecchi escono dall'elenco, qui restano finché c'è posto
  if(skids.length<G.skDrawn){ G.skDrawn=0; G.sgN=0; }                                                    // elenco svuotato (riparti, cambio pista): via tutto
  if(skids.length>G.skDrawn) aggiungiSegni(G); else if(!G.sgN) G.segni.geometry.setDrawRange(0,0);
  // telecamera: stessa inclinazione di GeneRally (~55°), orientata sempre a nord
  const EL=55*Math.PI/180, vf=Math.tan(G.C.fov*Math.PI/360); let tx,ty,D,sx0,sy0;
  const plast=stato.view==='plastico' && stato.mode==='pista'; G.bosco.intero(plast); G.barriere.intero(plast);
  if(plast){
    // zona libera: a destra della telemetria se lo schermo è orizzontale, tra telemetria e tasti se è verticale
    const tl=stato.HUD[0]||{l:0,t:0,r:0,b:0}, land=stato.W>stato.H*1.05;
    const L0=land?tl.r+16:12, R0=stato.W-12, T0=land?12:stato.freeT+8, B0=(stato.freeB||stato.H)-12, aw=R0-L0, ah=B0-T0;
    sx0=(L0+R0)/2; sy0=(T0+B0)/2;
    D=Math.max(G.bh*0.6/vf*(stato.H/ah), G.bw*(G.bw>G.bh*1.5?0.63:0.55)/(vf*G.C.aspect)*(stato.W/aw));
    tx=G.cx; ty=G.cy-G.bh*0.04;
  } else { tx=cam.x; ty=cam.y; D=(stato.H>stato.W*1.2?100:85)/zoomV(); sx0=stato.VCX; sy0=stato.VCY; }
  // sposto il punto guardato perché il bersaglio finisca al centro della zona libera, non al centro dello schermo
  const ppm3=stato.H/(2*D*vf); G.ppm3=ppm3;
  /* pista intera e così piccola che la scheda video legge già le copie rimpicciolite del suolo, coi bordi dipinti: le forme di bordi.js si spezzerebbero, via. 1,3 = il lato vicino del plastico è più grande del centro */
  G.bordi.visible=!(plast&&ppm3*G.R.getPixelRatio()*1.3<G.ppmSuolo/2);  G.ppm3y=ppm3*Math.sin(EL);
  const lx=tx-(sx0-stato.W/2)/ppm3, ly=ty+(sy0-stato.H/2)/G.ppm3y;
  const hy=plast?0:Hm(lx,ly);
  rivali3D(G,dt,ex,Math.hypot(D*vf*G.C.aspect,D*vf/Math.sin(EL))+Math.hypot(lx-tx,ly-ty)+8,plast);
  G.C.position.set(lx,hy+D*Math.sin(EL),-ly+D*Math.cos(EL)); G.C.lookAt(lx,hy,-ly);
  const nr=Math.max(1,D*0.25); if(Math.abs(G.C.near-nr)>0.5){ G.C.near=nr; G.C.far=D*4+600; G.C.updateProjectionMatrix(); }   // precisione di profondità adatta alla distanza
  // segnaposto sopra l'auto nel plastico
  if(G.fumo){ const A=G.fumo.geometry.attributes, n=PUFF.length;
    for(let i=0;i<n;i++){ const p=PUFF[i], [r,a]=aspetto(p); A.position.setXYZ(i,p[0],p[2]+r*0.4,-p[1]); A.dati.setXYZ(i,2*r,a,p[10]); }
    G.fumo.material.uniforms.scala.value=G.R.domElement.height/(2*vf);                  // da metri a pixel, alla distanza di ogni nuvoletta
    G.fumo.geometry.setDrawRange(0,n); if(n) A.position.needsUpdate=A.dati.needsUpdate=true; }
  if(G.sparks){ const arr=G.sparks.geometry.attributes.position.array, n=Math.min(160,SPARKS.length);
    const col=G.sparks.geometry.attributes.color.array;
    for(let i=0;i<n;i++){ const p=SPARKS[i], vita=Math.min(1,p[6]/0.25);
      for(let q=0;q<CODA;q++){ const h=(i*CODA+q)*3, t=q*0.022, k=vita*(1-q/CODA);       // q-esimo punto: dov'era la scintilla t secondi fa
        arr[h]=p[0]-p[3]*t; arr[h+1]=p[2]+0.05-p[5]*t*0.5; arr[h+2]=-(p[1]-p[4]*t);
        col[h]=1*k; col[h+1]=(0.42+0.35*k)*k; col[h+2]=0.1*k*k; } }                      // giovane: giallo chiaro; vecchia e coda: arancio che si spegne
    G.sparks.geometry.setDrawRange(0,n*CODA); G.sparks.geometry.attributes.position.needsUpdate=true; G.sparks.geometry.attributes.color.needsUpdate=true; }
  { const hA=car.air?car.z-Hm(car.x,car.y):0, B=G.blob, C1=G.carM.sotto.scale; B.visible=!!car.air&&LUCE.contatto>0;
    if(B.visible){ const k=1+Math.max(0,hA)*0.3; B.position.set(car.x,Hm(car.x,car.y)+0.1,-car.y); B.rotation.y=car.h; B.scale.set(C1.x*k,1,C1.z*k); B.material.opacity=1.5*LUCE.contatto/(1+Math.max(0,hA)*0.7); } }
  G.marker.visible=plast; if(plast){ G.marker.position.set(car.x,Hm(car.x,car.y)+7,-car.y); const ms=D*0.03; G.marker.scale.set(ms,ms,1); }
  /* il sole segue la zona inquadrata. La mappa delle ombre ha un numero fisso di punti: più stretta è la zona, più l'ombra è nitida.
     Prima copriva sempre 180 m e si confrontava con un margine (normalBias) di 75 cm: si mangiava l'ombra dell'auto, alta poco più di un metro */
  const hw=D*vf*G.C.aspect, hh=D*vf/Math.sin(EL), sr=plast?Math.max(G.bw,G.bh)*0.65:Math.min(260,10*Math.ceil((Math.hypot(hw,hh)+8)/10)), sc=G.sun.shadow.camera, punto=2*sr/stato.ombre;
  if(sc.right!==sr||G.sunO!==stato.ombre){ G.sunO=stato.ombre; sc.left=-sr; sc.right=sr; sc.top=sr; sc.bottom=-sr; sc.far=plast?1200:600; sc.updateProjectionMatrix();
    G.sun.shadow.normalBias=plast?sr/120:0.7*punto; G.sun.shadow.bias=-0.0008; }   // margine di poco più di un punto: evita le righe d'ombra sul terreno ("shadow acne")
  /* la zona si sposta a scatti di un punto della mappa, se no i bordi delle ombre friggono mentre la telecamera scorre.
     SX e SU sono i due assi della mappa, perpendicolari ai raggi del sole */
  const cs=G.sunT||(G.sunT=new T.Vector3()); cs.set(lx,hy,-ly); const u=cs.dot(SX), v=cs.dot(SU); cs.addScaledVector(SX,Math.round(u/punto)*punto-u).addScaledVector(SU,Math.round(v/punto)*punto-v);
  G.sun.target.position.copy(cs); G.sun.position.copy(cs).add(SOLE);
  G.R.render(G.S,G.C);
}
/* cambia la nitidezza delle ombre: la mappa vecchia va restituita, Three.js ne crea una della misura nuova */
export function ombreQualita(){ if(!G3.ok) return; const o=G3.sun.shadow; if(o.mapSize.x===stato.ombre) return; o.mapSize.set(stato.ombre,stato.ombre); if(o.map){ o.map.dispose(); o.map=null; } }
function size3D(){ if(!G3.ok) return; G3.R.setPixelRatio(Math.min(stato.dprMax,window.devicePixelRatio||1)); G3.R.setSize(stato.W,stato.H,false); G3.C.aspect=stato.W/stato.H; G3.C.updateProjectionMatrix(); }
ganci.ridimensiona=size3D;
