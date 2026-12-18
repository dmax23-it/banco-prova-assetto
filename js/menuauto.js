import * as T from '../vendor/three.module.js';
import { stato, $ } from './stato.js';
import { P, CARS, carPreset, DT, g, cedimento } from './parametri.js';
import { nuovaAuto, conAuto, step } from './fisica.js';
import { costruisciAuto } from './carrozzeria.js';
import { CERCHI, cerchioDi } from './cerchi.js';
import { poseCar, zRuota, LUCE } from './vista3d.js';
import { cambiaAuto } from './salvataggi.js';

/* =====================================================================
   IL GARAGE: la schermata per scegliere l'auto (abbozzo A, con le bilance dell'abbozzo C)
   Si apre dal pannello Auto e copre tutto. Il banco intanto resta fermo dov'era (stato.menu, vedi main.js).
   NIENTE FISICA FINTA: l'auto del garage è un'auto in più, con i parametri che avresti scegliendola, e si muove con step() di fisica.js,
   come gli avversari (conAuto). Quindi rimbalzi, chili sulle ruote e inclinazioni sono quelli del gioco.
   Cosa la fisica di oggi NON fa, e quindi il garage non mostra:
   - un peso messo di lato: il baricentro sta sempre in mezzo (voce 43 della lista). I sacchi si appoggiano sulla linea di mezzo
   - l'auto che si abbassa quando la carichi: la fisica tiene l'altezza da terra uguale qualunque sia la massa. Cambiano i chili sulle ruote, non l'altezza
   ===================================================================== */

const SACCO=100, SACCHI=4, RIALZO=0.10;          // kg di un sacco, quanti ce ne sono, altezza del blocco sotto una ruota (m)
const AUTO=Object.keys(CARS), TRAZ={fwd:'anteriore',rwd:'posteriore',awd:'integrale'}, RUOTE=['ant. sx','ant. dx','post. sx','post. dx'];
const it=(v,n=0)=>v.toLocaleString('it-IT',{minimumFractionDigits:n,maximumFractionDigits:n});
let G=null;                                       // tutto il garage: lo monta la prima apertura

/* I PARAMETRI CHE AVRESTI scegliendo l'auto k dal pannello. Invece di ricopiare le regole di cambiaAuto (assetto di fabbrica, cassetti, modello di guida),
   la si chiama davvero e poi si rimette tutto com'era: così garage e pannello non possono dare risultati diversi.
   L'auto che stai già guidando resta com'è, col tuo assetto */
function anteprima(k){
  if(k===P.car) return {...P};
  const vecchi={...P}, assetti=JSON.parse(JSON.stringify(stato.assetti)), cerchio=stato.cerchio;
  try{ cambiaAuto(carPreset(k),true); return {...P}; }
  finally{ for(const q of Object.keys(P)) if(!(q in vecchi)) delete P[q]; Object.assign(P,vecchi); stato.assetti=assetti; stato.cerchio=cerchio; }
}

function monta(){
  const el=document.createElement('div'); el.id='garage'; el.hidden=true; el.setAttribute('role','dialog'); el.setAttribute('aria-label','Garage: scegli l\'auto');
  el.innerHTML=`<canvas id="gGl"></canvas>
  <div class="gBarra"><h2>Garage</h2><span>scegli l'auto, provala da ferma</span>
    <div class="gDx"><button type="button" id="gTorna">← Torna al banco</button><button type="button" id="gGuida" class="gPrimo">Guida questa</button></div></div>
  <section class="gPan gProve" aria-label="Prove sull'auto">
    <h3>Prove sull'auto</h3>
    <button type="button" id="gAlza">⇡ Alza e lascia</button>
    <label class="gRiga" for="gAlt"><span>da</span><input type="range" id="gAlt" min="0.05" max="0.8" step="0.05" value="0.4"><b id="gAltO">40 cm</b></label>
    <p class="gNota" id="gCaduta">Solleva l'auto con le ruote libere, poi la lascia cadere sulle sue molle.</p>
    <canvas id="gGraf" width="420" height="120" hidden aria-label="Quanto sale e scende la scocca nei secondi dopo l'atterraggio"></canvas>
    <h3>Ruota su un rialzo di ${RIALZO*100} cm</h3>
    <div class="gRialzi">${RUOTE.map((n,i)=>`<button type="button" data-r="${i}" aria-pressed="false">${n}</button>`).join('')}</div>
    <h3>Sacchi da ${SACCO} kg</h3>
    <div class="gVassoio" id="gVassoio"></div>
    <p class="gNota">Trascinali sull'auto, oppure toccali: vanno su tetto, bagagliaio e cofano. Un clic su un sacco posato lo toglie. Per ora si appoggiano sulla linea di mezzo: il peso di lato la fisica non lo conosce ancora (voce 43).</p>
    <button type="button" id="gVuota">Togli i sacchi</button>
  </section>
  <section class="gPan gScheda" aria-label="Scheda dell'auto">
    <h2 id="gNome"></h2><p id="gDetto"></p>
    <div id="gDati"></div>
    <h3>Bilance sotto le ruote</h3>
    <canvas id="gBil" width="560" height="300" aria-label="Chili su ogni ruota, visti dall'alto"></canvas>
    <div id="gTot"></div>
  </section>
  <button type="button" class="gFr" id="gPrima" aria-label="Auto precedente">‹</button><button type="button" class="gFr" id="gDopo" aria-label="Auto successiva">›</button>
  <div class="gFila" id="gFila">${AUTO.map(k=>`<button type="button" data-k="${k}"><i style="background:${CARS[k].col}"></i>${CARS[k].name}</button>`).join('')}</div>
  <p class="gScorri">Scorri in giù: prove, sacchi e bilance</p>
  <p class="gAiuto">Trascina per girare intorno · rotella o due dita per avvicinarti · ← → cambi auto · Esc torna al banco</p>`;
  document.body.appendChild(el);

  let R; try{ R=new T.WebGLRenderer({canvas:$('gGl'),antialias:true}); }catch(e){ R=null; }
  G={el,R,k:null,A:null,M:null,base:null,sacchi:[],rialzo:[0,0,0,0],alza:null,caduta:null,acc:0,prev:0,giro:{yaw:-0.62,pitch:0.32,dist:7.2,fermo:0},punti:new Map(),ripresa:null,scegli:null};
  if(R){
    R.setPixelRatio(Math.min(stato.dprMax,window.devicePixelRatio||1)); R.toneMapping=T.CustomToneMapping; R.shadowMap.enabled=true; R.shadowMap.type=T.PCFShadowMap;
    const S=new T.Scene(); S.background=new T.Color(0x141518);
    const C=new T.PerspectiveCamera(34,1,0.1,200);
    const tot=1.87*Math.PI, sole=new T.DirectionalLight(0xffffff,tot*0.7), cielo=new T.HemisphereLight(0xeaf3ff,0x2c2925,tot*0.3);
    sole.position.set(-5,9,4); sole.castShadow=true; Object.assign(sole.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:30}); sole.shadow.mapSize.set(2048,2048); sole.shadow.bias=-0.0004;
    S.add(sole,cielo);
    // pavimento scuro e pedana: dove l'auto appoggia è quota 0, come il piazzale della fisica
    const pav=new T.Mesh(new T.CircleGeometry(40,64),new T.MeshStandardMaterial({color:0x1d1f23,roughness:0.95})); pav.rotation.x=-Math.PI/2; pav.position.y=-0.07; pav.receiveShadow=true;
    const ped=new T.Mesh(new T.CylinderGeometry(4.2,4.3,0.07,72),new T.MeshStandardMaterial({color:0x2b2e34,roughness:0.8})); ped.position.y=-0.035; ped.receiveShadow=true;
    const anello=new T.Mesh(new T.RingGeometry(4.0,4.07,72),new T.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:0.35})); anello.rotation.x=-Math.PI/2; anello.position.y=0.002;
    S.add(pav,ped,anello);
    Object.assign(G,{S,C,sole,cielo});
  }
  // vassoio dei sacchi
  for(let i=0;i<SACCHI;i++){ const b=document.createElement('button'); b.type='button'; b.className='gSacco'; b.textContent=SACCO; b.setAttribute('aria-label','Sacco da '+SACCO+' kg: trascinalo sull\'auto'); $('gVassoio').appendChild(b); }

  $('gTorna').onclick=()=>chiudiMenuAuto();
  $('gGuida').onclick=()=>{ const k=G.k; chiudiMenuAuto(); if(G.scegli) G.scegli(k); };
  $('gPrima').onclick=()=>giraAuto(-1); $('gDopo').onclick=()=>giraAuto(1);
  $('gFila').onclick=e=>{ const b=e.target.closest('button'); if(b) mostra(b.dataset.k); };
  $('gAlza').onclick=()=>alza(+$('gAlt').value);
  $('gAlt').oninput=()=>{ $('gAltO').textContent=Math.round($('gAlt').value*100)+' cm'; };
  el.querySelector('.gRialzi').onclick=e=>{ const b=e.target.closest('button'); if(!b) return; const i=+b.dataset.r; G.rialzo[i]=G.rialzo[i]?0:RIALZO; b.setAttribute('aria-pressed',G.rialzo[i]>0); };
  $('gVuota').onclick=()=>{ while(G.sacchi.length) togliSacco(G.sacchi[0]); };
  $('gVassoio').addEventListener('pointerdown',prendiDalVassoio);
  const cv=$('gGl'); cv.addEventListener('pointerdown',giuSuTela); cv.addEventListener('pointermove',muoviSuTela); cv.addEventListener('pointerup',suSuTela); cv.addEventListener('pointercancel',suSuTela);
  cv.addEventListener('wheel',e=>{ e.preventDefault(); avvicina(Math.exp(e.deltaY*0.0012)); },{passive:false});
  addEventListener('keydown',tasti,{capture:true});
  new ResizeObserver(misura).observe(el);
}

/* ---- apertura e chiusura ---- */
export function apriMenuAuto(scegli){
  if(!G) monta(); G.scegli=scegli; G.el.hidden=false; stato.menu=true; document.body.classList.add('garageAperto');
  if(!G.R){ $('gNome').textContent='Il garage ha bisogno della grafica 3D, che su questo dispositivo non parte'; return; }
  G.k=null; mostra(P.car); misura(); G.prev=performance.now(); G.R.setAnimationLoop(fotogramma); $('gGuida').focus();
}
export function chiudiMenuAuto(){ if(!G||G.el.hidden) return; G.el.hidden=true; stato.menu=false; document.body.classList.remove('garageAperto'); if(G.R) G.R.setAnimationLoop(null); }

function tasti(e){
  if(!G||G.el.hidden) return;
  if(e.code==='Escape') chiudiMenuAuto(); else if(e.code==='ArrowLeft') giraAuto(-1); else if(e.code==='ArrowRight') giraAuto(1); else if(e.code==='Enter'&&e.target.tagName!=='BUTTON') $('gGuida').click();
  else if(e.code==='Tab'||e.code==='Space'||e.code==='Enter') return;      // la tastiera serve ancora a spostarsi tra i pulsanti del garage
  e.stopImmediatePropagation(); e.preventDefault();                       // gli altri tasti non arrivano al banco, che è fermo dietro
}
function giraAuto(d){ const i=AUTO.indexOf(G.k); mostra(AUTO[(i+d+AUTO.length)%AUTO.length]); }

/* ---- l'auto: parametri, fisica, carrozzeria ---- */
function mostra(k){
  if(k===G.k) return; G.k=k;
  while(G.sacchi.length) togliSacco(G.sacchi[0],true);
  G.rialzo=[0,0,0,0]; G.el.querySelectorAll('.gRialzi button').forEach(b=>b.setAttribute('aria-pressed','false')); G.alza=null; G.caduta=null; $('gCaduta').textContent='Solleva l\'auto con le ruote libere, poi la lascia cadere sulle sue molle.'; $('gGraf').hidden=true;
  const p=anteprima(k); G.base={mass:p.mass,wf:p.wf,cgH:p.cgH};
  G.A=nuovaAuto(p); Object.assign(G.A.car,{rialzo:[0,0,0,0],z:0,vz:0,ap:0,air:false});
  // la carrozzeria, come la monta la vista 3D (vista3d.js, buildCar): stesso disegno, stesse ruote, stesso cerchio
  if(G.M){ G.S.remove(G.M.g); G.M.g.traverse(x=>{ if(x.geometry) x.geometry.dispose(); }); G.M.mats.forEach(m=>m.dispose()); }
  const ws=+$('wheelS').value||2, Cd=CARS[k], cer=cerchioDi(k,stato.cerchio);
  const A=conAuto(G.A,()=>costruisciAuto({...Cd,L:p.wb,T:p.tr,wid:Cd.wid+(p.tr-Cd.T),cerchio:cer},false,ws,zRuota(ws),G.R));
  const gr=new T.Group(), tilt=new T.Group(); gr.add(tilt); tilt.add(A.body,...A.wheels.map(w=>w.hold));
  for(const m of A.riflettono) m.envMapIntensity=2*LUCE.riflessi*m.userData.riflesso;
  gr.traverse(o=>{ if(o.isMesh) o.castShadow=true; });
  const blocchi=[0,1,2,3].map(()=>{ const b=new T.Mesh(new T.BoxGeometry(1.1,1,0.75),new T.MeshStandardMaterial({color:0x9a7448,roughness:0.9})); b.castShadow=b.receiveShadow=true; b.visible=false; tilt.add(b); return b; });
  G.M={...A,g:gr,tilt,blocchi}; G.S.add(gr);
  G.R.toneMappingExposure=LUCE.luminosita;
  $('gNome').textContent=Cd.nome||Cd.name; $('gDetto').textContent=Cd.detto||'Una delle tre auto di base: passo, carreggiata e meccanica si cambiano dai cursori.';
  G.dati={cer:CERCHI[cer]?CERCHI[cer].nome:cer, p};
  G.el.querySelectorAll('#gFila button').forEach(b=>b.classList.toggle('on',b.dataset.k===k));
  $('gGuida').textContent=k===P.car?'Torna a guidarla':'Guida questa';
  vassoio(); scheda(); inquadra();
  G.acc=DT; disegna(0); bilance();      // un passo di fisica subito: senza, al primo disegno le ruote non hanno ancora una posizione
}

/* ---- i sacchi: massa che si aggiunge in un punto. Dove sta, decide quanta va davanti e quanto sale il baricentro ---- */
function pesoSacchi(){
  const B=G.base, L=G.A.P.wb; let m=B.mass, fronte=B.mass*B.wf, alto=B.mass*B.cgH;
  for(const s of G.sacchi){
    /* nel modello 3D l'asse davanti sta a L/2−0,05 dal centro della scocca e quello dietro a −L/2−0,05 (vista3d.js, poseCar): la parte che va davanti è
       la distanza dall'asse dietro divisa per il passo. Oltre l'asse dietro (nel bagagliaio) è negativa: il sacco alleggerisce il muso, come una leva */
    const quota=(s.x+L/2+0.05)/L, h=G.A.P.clr-conAuto(G.A,()=>cedimento()[0]*(quota)+cedimento()[1]*(1-quota))+(s.y+0.3);      // il fondo della scocca (−0,3 nel modello) sta all'altezza da terra
    m+=SACCO; fronte+=SACCO*quota; alto+=SACCO*h; }
  /* le molle cedono sotto il carico nuovo (cedimento() in parametri.js). La scocca però parte da dov'era: per la fisica è un po' sopra il nuovo riposo,
     così scende e oscilla sulle molle come quando appoggi davvero un peso, invece di sparire più in basso in un fotogramma */
  const c=G.A.car, [f0,r0]=conAuto(G.A,cedimento);
  Object.assign(G.A.P,{mass:m,wf:fronte/m,cgH:alto/m});
  const [f1,r1]=conAuto(G.A,cedimento), L2=G.A.P.wb; c.zb+=((f1-f0)+(r1-r0))/2; c.th-=((f1-f0)-(r1-r0))/L2;
  vassoio(); scheda();
}
const sacchetto=(()=>{ let geo=null, mat=null, lab=null; return ()=>{
  if(!geo){ geo=new T.BoxGeometry(0.5,0.22,0.38); mat=new T.MeshStandardMaterial({color:0xa88050,roughness:0.95});
    const c=document.createElement('canvas'); c.width=128; c.height=64; const x=c.getContext('2d'); x.fillStyle='#a88050'; x.fillRect(0,0,128,64); x.fillStyle='#2b1f10'; x.font='700 34px Inter,sans-serif'; x.textAlign='center'; x.fillText('100',64,46);
    const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; t.center.set(.5,.5); t.rotation=Math.PI; lab=new T.MeshStandardMaterial({map:t,roughness:0.95}); }
  const m=new T.Mesh(geo,[mat,mat,lab,mat,mat,mat]); m.castShadow=true; m.userData.sacco=true; return m; }; })();
function posaSacco(xLoc){
  /* si appoggia dove la scocca (o un altro sacco) è più alta sulla linea di mezzo: un raggio dall'alto verso il basso, nel sistema della scocca */
  const B=G.M.body, ray=new T.Raycaster(), da=B.localToWorld(new T.Vector3(xLoc,4,0)), giu=B.localToWorld(new T.Vector3(xLoc,3,0)).sub(da).normalize();
  ray.set(da,giu); const hit=ray.intersectObjects([B,...G.sacchi.map(s=>s.mesh)],true)[0]; if(!hit) return false;
  const q=B.worldToLocal(hit.point.clone()), mesh=sacchetto(); mesh.position.set(xLoc,q.y+0.11,0); mesh.rotation.y=(G.sacchi.length%3-1)*0.25; B.add(mesh);
  G.sacchi.push({x:xLoc,y:q.y+0.11,mesh}); pesoSacchi(); return true;
}
function togliSacco(s,zitto){ G.M.body.remove(s.mesh); G.sacchi.splice(G.sacchi.indexOf(s),1); if(!zitto) pesoSacchi(); }
function vassoio(){ [...$('gVassoio').children].forEach((b,i)=>{ b.hidden=i>=SACCHI-G.sacchi.length; }); $('gVuota').disabled=!G.sacchi.length; }

/* ---- prove: alza e lascia ---- */
function alza(h){ const c=G.A.car; G.alza={h,t:0}; G.caduta=null; c.air=true; c.vz=0; c.z=c.z||0; c.ap=0; c.airT=0; c.airH=0; c.zb=Math.max(c.zb,-0.05); $('gCaduta').textContent='Su…'; }
function passoGarage(){
  const c=G.A.car;
  for(let i=0;i<4;i++){ const d=G.rialzo[i]-c.rialzo[i]; c.rialzo[i]+=Math.sign(d)*Math.min(Math.abs(d),0.25*DT); }      // il blocco entra in 0,4 s: niente colpo finto
  if(G.alza){ const a=G.alza; a.t+=DT; c.air=true; c.vz=0; c.z=Math.min(a.h,c.z+0.9*DT); c.ap=0;            // la gru: sale a 0,9 m/s, poi tiene fermo mezzo secondo e molla
    if(c.z>=a.h&&(a.ferma=(a.ferma||0)+DT)>0.5){ G.alza=null; G.caduta={v:0,basso:9,t:0,quieto:0,fondo:false,traccia:[]}; $('gCaduta').textContent='Giù!'; } }
  const prima=c.air;
  step(DT);
  const k=G.caduta; if(k){
    if(prima&&!c.air) k.v=-G.A.tel.land||k.v;
    /* ferma = scocca quasi immobile per 0,3 s. La discesa si misura dal livello dove si ferma: con una ruota sul rialzo non è lo zero */
    if(!c.air){ k.t+=DT; k.basso=Math.min(k.basso,c.zb); k.fondo=k.fondo||G.A.tel.floorF>0||G.A.tel.floorR>0; if(Math.round(k.t/DT)%4===0) k.traccia.push(c.zb); k.quieto=Math.abs(c.dzb)<0.01&&Math.abs(c.dth)<0.02&&Math.abs(c.dphi)<0.02?k.quieto+DT:0;
      if(k.quieto>0.3||k.t>6){ $('gCaduta').textContent=`Atterra a ${it(k.v,1)} m/s, la scocca scende ${it((c.zb-k.basso)*100)} cm sotto il punto dove si ferma${k.fondo?' e tocca terra col fondo':''}, e si ferma in ${it(k.t-0.3,1)} s.`; grafico(k.traccia,c.zb); G.caduta=null; } } }
}
/* IL RIMBALZO DISEGNATO: scocca rispetto al punto dove si ferma, in cm, dal contatto all'arresto. Sotto la riga = più bassa (molle compresse) */
function grafico(L,fine){ const cv=$('gGraf'), x=cv.getContext('2d'), W=cv.width, H=cv.height, m=Math.max(0.01,...L.map(v=>Math.abs(v-fine))), sx=(W-50)/Math.max(1,L.length-1), sy=(H/2-12)/m;
  cv.hidden=false; x.clearRect(0,0,W,H); x.strokeStyle='#3a3e46'; x.lineWidth=1; x.beginPath(); x.moveTo(44,H/2); x.lineTo(W,H/2); x.stroke();
  x.fillStyle='#a3a29c'; x.font='18px Inter,sans-serif'; x.textAlign='right'; x.textBaseline='middle'; x.fillText('+'+it(m*100),40,12); x.fillText('0',40,H/2); x.fillText('−'+it(m*100),40,H-12);
  x.strokeStyle='#ffd23f'; x.lineWidth=3; x.beginPath(); L.forEach((v,i)=>x[i?'lineTo':'moveTo'](46+i*sx,H/2-(v-fine)*sy)); x.stroke();
}

/* ---- ogni fotogramma: fisica a passo fisso, poi disegno ---- */
function fotogramma(now){ const dt=Math.min(0.1,(now-G.prev)/1000); G.prev=now; G.acc+=dt; disegna(dt); }
function disegna(dt){
  const modo=stato.mode; stato.mode='piazzale';      // l'auto del garage sta in piano a quota zero, lontana dalla pista e dalle sue barriere
  try{ conAuto(G.A,()=>{ while(G.acc>=DT){ passoGarage(); G.acc-=DT; }
    const c=G.A.car, t=G.A.tel; if(!t.out) return;
    poseCar(G.M,c.x,c.y,c.h,c.phi,c.th,c.delta,t.a,t.b,+($('suspX')?$('suspX').value:3),true,c.air?[-.1,-.1,-.1,-.1]:c.rd,c.zb,c.air?c:null,t.out.map(o=>o.camber));
    G.M.blocchi.forEach((b,i)=>{ const h=c.rialzo[i], w=G.M.wheels[i].hold; b.visible=h>0.002; b.scale.y=h; b.position.set(w.position.x,h/2,w.position.z); }); });
  } finally { stato.mode=modo; }
  // telecamera: gira piano da sola finché non la tocchi
  const o=G.giro; if(!G.punti.size&&(o.fermo-=dt)<0) o.yaw+=dt*0.12;
  const T0=new T.Vector3(0,0.75+(G.A.car.air?G.A.car.z:0)*0.5,0);
  G.C.position.set(T0.x+o.dist*Math.cos(o.pitch)*Math.cos(o.yaw),T0.y+o.dist*Math.sin(o.pitch),T0.z+o.dist*Math.cos(o.pitch)*Math.sin(o.yaw)); G.C.lookAt(T0);
  G.R.render(G.S,G.C);
  if((G.tBil=(G.tBil||0)+dt)>0.08){ G.tBil=0; bilance(); }
}
function misura(){ if(!G||!G.R||G.el.hidden) return; const cv=$('gGl'), w=cv.clientWidth, h=cv.clientHeight; if(!w||!h) return; G.R.setSize(w,h,false); G.C.aspect=w/h; G.C.updateProjectionMatrix(); inquadra(); }
/* distanza a cui l'auto intera (ruote ingrandite comprese) sta nella larghezza dello schermo, con un po' d'aria: su un telefono in verticale serve stare più lontani */
function inquadra(){ if(!G.M||G.giro.mano) return; const cv=$('gGl'), w=cv.clientWidth||1, h=cv.clientHeight||1, libero=w>900?w-2*300:w;      /* sul Mac i due pannelli coprono i lati: conta solo lo spazio tra loro */
  const lungo=G.M.len+1.2, mezzo=Math.atan(Math.tan(G.C.fov*Math.PI/360)*libero/h); G.giro.dist=Math.max(6.5,Math.min(18,lungo*0.62/Math.tan(mezzo))); }

/* ---- scheda e bilance ---- */
function scheda(){
  const p=G.A.P, B=G.base, n=G.sacchi.length*SACCO, riga=(a,b)=>`<div class="gR"><span>${a}</span><b>${b}</b></div>`, pc=v=>it(v*100)+' %';
  $('gDati').innerHTML=riga('Massa',it(B.mass)+' kg'+(n?` <em>+ ${n}</em>`:''))+riga('Peso davanti',n?pc(B.wf)+' → '+pc(p.wf):pc(p.wf))+riga('Altezza del baricentro',n?it(B.cgH*100)+' → '+it(p.cgH*100)+' cm':it(p.cgH*100)+' cm')
    +riga('Trazione',TRAZ[p.drive]||p.drive)+riga('Coppia massima',it(p.cMax)+' N·m')+riga('Altezza da terra',conAuto(G.A,()=>{ const [f,r]=cedimento(); return Math.abs(f)+Math.abs(r)<0.001?it(p.clr*100)+' cm':`${it(p.clr*100)} → davanti ${it((p.clr-f)*100)}, dietro ${it((p.clr-r)*100)} cm`; }))+riga('Cerchio',G.dati.cer);
}
function bilance(){
  const cv=$('gBil'), x=cv.getContext('2d'), W=cv.width, H=cv.height, t=G.A.tel, p=G.A.P; if(!t.out) return;
  const c=G.A.car, kg=t.out.map(o=>o.Fz/g), L=p.wb, Tr=p.tr, s=Math.min((W-250)/(2*(L/2+Math.max(CARS[G.k].ovF,CARS[G.k].ovR))),(H-70)/(Tr+0.24)), cx=W/2, cy=H/2;
  const X=v=>cx+v*s, Y=v=>cy-v*s, colF=getComputedStyle(document.body).getPropertyValue('--front').trim()||'#3fd0ff', colR=getComputedStyle(document.body).getPropertyValue('--rear').trim()||'#ff4fa3';
  x.clearRect(0,0,W,H);
  // l'auto vista dall'alto, muso a destra: la sua sinistra è in alto
  const Cd=CARS[G.k], av=L/2+Cd.ovF+0.05, die=L/2+Cd.ovR-0.05, lx=Math.max(av,die), ly=Tr/2+0.12;      /* muso e coda veri del modello 3D (+0,05: il centro della scocca sta 5 cm davanti al centro del passo) */
  x.fillStyle=Cd.col; x.globalAlpha=0.85; x.beginPath(); x.roundRect(X(-die),Y(ly),(av+die)*s,2*ly*s,14); x.fill(); x.globalAlpha=1;
  x.fillStyle='#20242b'; x.beginPath(); x.roundRect(X(-0.55),Y(ly-0.16),1.25*s,(2*ly-0.32)*s,8); x.fill();
  const WP=[[L/2,Tr/2],[L/2,-Tr/2],[-L/2,Tr/2],[-L/2,-Tr/2]];
  x.font='700 26px Inter,sans-serif'; x.textBaseline='middle';
  WP.forEach(([a,b],i)=>{ x.fillStyle='#111'; x.fillRect(X(a)-22,Y(b)-9,44,18); x.fillStyle=i<2?colF:colR; x.textAlign=a>0?'left':'right';
    const vuota=kg[i]<0.5; const tx=a>0?X(lx)+10:X(-lx)-10; x.font='600 18px Inter,sans-serif'; x.fillText(RUOTE[i],tx,Y(b)-15); x.font='700 26px Inter,sans-serif'; x.fillText(vuota?'staccata':it(kg[i])+' kg',tx,Y(b)+12); });
  // sacchi e baricentro: il baricentro sta a (1−peso davanti)·passo dall'asse davanti, sempre sulla linea di mezzo
  for(const q of G.sacchi){ x.fillStyle='#a88050'; x.strokeStyle='#5b4122'; x.lineWidth=2; const sx=X(q.x+0.05), w=0.42*s; x.fillRect(sx-w/2,cy-w/2,w,w); x.strokeRect(sx-w/2,cy-w/2,w,w); }
  const gx=X(L/2-(1-p.wf)*L), r=11; x.strokeStyle='#ffd23f'; x.lineWidth=3; x.beginPath(); x.arc(gx,cy,r,0,7); x.moveTo(gx-r-5,cy); x.lineTo(gx+r+5,cy); x.moveTo(gx,cy-r-5); x.lineTo(gx,cy+r+5); x.stroke();
  const tot=kg.reduce((a,b)=>a+b,0), dav=kg[0]+kg[1];
  $('gTot').innerHTML=`<div class="gR"><span>Sulle bilance</span><b>${it(tot)} kg · davanti ${it(tot>1?dav/tot*100:0)} %</b></div>`
    +`<div class="gR"><span>Diagonali</span><b>${it(kg[0]+kg[3])} · ${it(kg[1]+kg[2])} kg</b></div>`
    +`<div class="gR"><span>Baricentro</span><b>${it((1-p.wf)*L*100)} cm dietro l'asse davanti, in mezzo</b></div>`
    +`<div class="gR"><span>Rollio · beccheggio</span><b>${it(Math.abs(c.phi)*57.3,1)}° · ${it(Math.abs(c.th)*57.3,1)}°${Math.abs(c.th)>0.0005?(c.th>0?' muso giù':' coda giù'):''}</b></div>`;
}

/* ---- mano: girare, avvicinarsi, trascinare i sacchi ---- */
function avvicina(f){ const o=G.giro; o.mano=true; o.dist=Math.max(3.2,Math.min(16,o.dist*f)); o.fermo=4; }
function raggio(e){ const r=$('gGl').getBoundingClientRect(), v=new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1), ray=new T.Raycaster(); ray.setFromCamera(v,G.C); return ray; }
function giuSuTela(e){
  const s=G.sacchi.find(q=>raggio(e).intersectObject(q.mesh).length);
  if(s&&G.punti.size===0){ togliSacco(s); return; }                   // un clic su un sacco lo rimette nel vassoio
  $('gGl').setPointerCapture(e.pointerId); G.punti.set(e.pointerId,{x:e.clientX,y:e.clientY}); G.giro.fermo=4;
}
function muoviSuTela(e){
  const q=G.punti.get(e.pointerId); if(!q) return;
  if(G.punti.size===2){ const [a,b]=[...G.punti.values()], prima=Math.hypot(a.x-b.x,a.y-b.y); q.x=e.clientX; q.y=e.clientY; const [c,d]=[...G.punti.values()]; avvicina(prima/Math.max(1,Math.hypot(c.x-d.x,c.y-d.y))); return; }
  const o=G.giro; o.yaw+=(e.clientX-q.x)*0.008; o.pitch=Math.max(0.06,Math.min(1.35,o.pitch+(e.clientY-q.y)*0.006)); o.fermo=4; q.x=e.clientX; q.y=e.clientY;
}
function suSuTela(e){ G.punti.delete(e.pointerId); }
function prendiDalVassoio(e){
  const b=e.target.closest('.gSacco'); if(!b) return; e.preventDefault();
  const om=b.cloneNode(true); om.className='gSacco gVola'; document.body.appendChild(om); const muovi=ev=>{ om.style.left=ev.clientX+'px'; om.style.top=ev.clientY+'px'; }; muovi(e);
  const fine=ev=>{ removeEventListener('pointermove',muovi); removeEventListener('pointerup',fine); removeEventListener('pointercancel',fine); om.remove();
    if(ev.type!=='pointerup') return;
    if(Math.hypot(ev.clientX-e.clientX,ev.clientY-e.clientY)<8){ const L=G.A.P.wb, posti=[-0.3,-(L/2+0.35),L/2+0.1]; posaSacco(posti[G.sacchi.length%3]); return; }      // un tocco: tetto, bagagliaio, cofano
    const hit=raggio(ev).intersectObjects([G.M.body,...G.sacchi.map(s=>s.mesh)],true)[0]; if(!hit) return;
    const q=G.M.body.worldToLocal(hit.point.clone()); posaSacco(Math.max(-(G.A.P.wb/2+0.9),Math.min(G.A.P.wb/2+0.9,q.x))); };
  addEventListener('pointermove',muovi); addEventListener('pointerup',fine); addEventListener('pointercancel',fine);
}

/* per i test (window.__sim.garage): stato dell'auto del garage e comandi senza mouse */
export const garageTest={
  get aperto(){ return !!G&&!G.el.hidden; }, get auto(){ return G&&G.k; }, get P(){ return G&&G.A&&{...G.A.P}; }, get car(){ return G&&G.A&&{...G.A.car}; },
  kg(){ return G.A.tel.out.map(o=>o.Fz/g); }, mostra:k=>mostra(k), alza:h=>alza(h), rialzo:(i,h=RIALZO)=>{ G.rialzo[i]=h; }, sacco:x=>posaSacco(x), vuota:()=>{ while(G.sacchi.length) togliSacco(G.sacchi[0]); },
  get caduta(){ return $('gCaduta').textContent; }, get giro(){ return G.giro; },
};
