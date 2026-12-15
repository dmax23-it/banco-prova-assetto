import { stato, $, ganci } from './stato.js';
import { P, g, D2R, URTI, livello } from './parametri.js';
import { KERB, GRASS, GRAVEL, TERRA } from './pista.js';
import { tel, input, EV, aidT } from './fisica.js';
import { linea } from './assistenza.js';
import { MIX, creaSintesi } from './sintesi.js';

/* =====================================================================
   MARCE VIRTUALI (solo per suono e telemetria: la fisica usa la curva di potenza)
   ===================================================================== */
const GTOP=[12,20,28,37,47,62];            // velocità (m/s) a 7000 giri in ogni marcia

/* RUOTE LIBERE: quando le ruote motrici non toccano (salto, dosso preso forte) il motore non deve più spingere l'auto,
   deve solo far girare sé stesso e le ruote: col gas aperto sale in un quarto di secondo e sbatte sul LIMITATORE.
   Il limitatore è la centralina che toglie la scintilla oltre i giri massimi: il motore cala un attimo, la scintilla torna,
   risale, la ritoglie... 13 volte al secondo. La benzina non bruciata scoppia nello scarico: pa pa pa pa. */
export const GMAX=7200, SALITA=14000, DISCESA=3500;          // giri massimi; giri al secondo guadagnati a vuoto col gas, persi senza
/* MARCIA GIUSTA per fare una curva a v m/s: la più bassa che resta sotto 6200 giri. Così a centro curva il motore è già
   su di giri e hai ancora margine per riaprire il gas prima di cambiare (a 6800). Una marcia più alta = uscita fiacca */
const SCALA=6200;
export const marciaPer=v=>{ let m=GTOP.length; while(m>1 && v/GTOP[m-2]*7000<SCALA) m--; return m; };
let vuoto=0;                                          // da quanto tempo le ruote motrici sono scariche
export function updateGear(dt){
  const motrici=tel.out?tel.out.filter((o,i)=>P.drive==='fwd'?i<2:P.drive==='rwd'?i>1:true):[];
  vuoto=motrici.length&&motrici.every(o=>o.Fz<1)?vuoto+dt:0;
  if(vuoto>0.03){                                     // 3 centesimi: un sobbalzo da cordolo non basta
    stato.rpm=input.gas>0.05?Math.min(GMAX,stato.rpm+SALITA*input.gas*dt):Math.max(1200,stato.rpm-DISCESA*dt);
    AE.lim=input.gas>0.05&&stato.rpm>=GMAX?1:0; return; }   // in volo non si cambia marcia
  AE.lim=0;
  const v=Math.abs(tel.vx||0), rear=tel.out?Math.max(...tel.out.map(o=>o.spin?1:0)):0;
  if((tel.vx||0)<-0.5){ stato.gear=-1; }
  else { if(stato.gear<1) stato.gear=1;
    if(stato.gear<GTOP.length && v/GTOP[stato.gear-1]*7000>6800){ stato.gear++; AE.shift=0.13; }   // cambiata: gas tagliato per un attimo
    /* in frenata, o a gas chiuso prima di una curva, scala presto, come farebbe un pilota, e arriva in curva nella marcia consigliata; altrimenti aspetta 5200 giri */
    if(stato.gear>1 && v/GTOP[stato.gear-2]*7000<(input.brake>0.1||linea.mira>=0&&input.gas<0.2?SCALA:5200)){ stato.gear--; AE.shift=0.08; } }
  const gi=Math.max(0,stato.gear-1);
  let target=Math.max(900+input.gas*600, v/GTOP[gi]*7000);
  if(rear) target=Math.min(7400,target+input.gas*2200);   // ruote che pattinano: il motore sale di giri
  stato.rpm+=(target-stato.rpm)*Math.min(1,dt*12);
}

/* =====================================================================
   AUDIO (tutto sintetizzato nella pagina, nessun file)
   Il motore non è un oscillatore: è una sequenza di SCOPPI, uno per ogni cilindro che si accende.
   - 4 cilindri, 4 tempi: 2 scoppi per giro → a 6000 giri sono 200 scoppi al secondo
   - ogni scoppio è un colpo di pressione che fa "suonare" lo scarico alle sue frequenze di risonanza
     (fisse, non dipendono dai giri): è quello che dà il timbro
   - piccole irregolarità da scoppio a scoppio e da cilindro a cilindro: senza, suona come un citofono
   - col gas aperto scoppi forti e aspirazione che soffia; in rilascio scoppi deboli e qualche scoppiettio
   Il suono è calcolato campione per campione in sintesi.js, su un filo a parte, con i valori di AE aggiornati dal gioco.
   ===================================================================== */
export const AE={engine:'phys',cyl:4,pipe:128,rpm:900,gas:0,shift:0,sl:0,slCupo:0,lim:0,wind:0,roll:0,rollTone:0.02,kerbRate:0,wall:0,loose:0,bump:0,hit:0,scrape:0,mCyl:4,mPipe:128,recFail:false};   // bump e hit = LIVELLO del colpo (1–5 e 1–3), 0 = niente
export const AU={ctx:null,on:false,want:true,vol:0.8,vento:0,rec:null,model:null};
export function buildModel(){ AE.mCyl=AE.cyl; AE.mPipe=AE.pipe; }                // la sintesi se ne accorge e ricostruisce i tubi

/* ---- motore REGISTRATO: 6 loop veri (OpenGameArt, CC0), sfumati tra loro e accelerati o rallentati coi giri ----
   Ogni loop ha una sua frequenza di base (misurata: 43, 60, 65, 70, 73, 77 Hz).
   Dai giri ricavo la frequenza che voglio sentire, scelgo i due loop più vicini, li porto entrambi
   a quella frequenza (playbackRate) e li mescolo: così il passaggio da un loop all'altro non si sente. */
const REC_F0=[43.2,59.8,65.1,69.8,72.7,76.7];
const REC_RPM=[900,2100,3200,4300,5400,6500];   // giri a cui assegno ciascun loop
async function loadRec(c){
  try{
    const bufs=await Promise.all(REC_F0.map((_,i)=>fetch('snd/engine_'+i+'.wav').then(r=>{if(!r.ok) throw 0; return r.arrayBuffer();}).then(b=>c.decodeAudioData(b))));
    const lp=c.createBiquadFilter(); lp.type='lowpass'; lp.Q.value=0.8; lp.frequency.value=2000;
    const eg=c.createGain(); eg.gain.value=0; lp.connect(eg).connect(AU.bus);
    AU.rec=bufs.map(buf=>{const s=c.createBufferSource(); s.buffer=buf; s.loop=true; const g=c.createGain(); g.gain.value=0; s.connect(g).connect(lp); s.start(); return {s,g};});
    AU.recLP=lp; AU.recG=eg; recLabel();
  }catch(_){ AU.rec=null; AU.recFail=AE.recFail=true; recLabel(); }
}
function recUpdate(){
  const c=AU.ctx; if(!c||!AU.rec) return;
  const now=c.currentTime, use=AE.engine==='rec';
  // ogni loop "copre" una fascia di giri: a quei giri suona alla sua velocità naturale (playbackRate 1)
  const r=Math.max(700,stato.rpm);
  let i=0; while(i<REC_RPM.length-2 && r>REC_RPM[i+1]) i++;
  const x=Math.max(0,Math.min(1.6,(r-REC_RPM[i])/(REC_RPM[i+1]-REC_RPM[i])));
  // frequenza voluta: interpolata tra le frequenze dei due loop vicini (oltre l'ultimo continua a salire)
  const f=REC_F0[i]+(REC_F0[i+1]-REC_F0[i])*x;
  AU.rec.forEach((r,k)=>{
    const xx=Math.min(1,x), w = k===i?Math.cos(xx*Math.PI/2) : k===i+1?Math.sin(xx*Math.PI/2) : 0;   // dissolvenza a potenza costante
    r.g.gain.setTargetAtTime(use?w:0,now,0.04);
    r.s.playbackRate.setTargetAtTime(f/REC_F0[k],now,0.03);
  });
  // carico: col gas il suono è pieno e brillante, in rilascio più cupo e basso
  const load=AE.shift>0||(AE.lim&&now*13%1<0.5)?0:input.gas;
  AU.recLP.frequency.setTargetAtTime(700+5200*load+stato.rpm*0.25,now,0.05);
  AU.recG.gain.setTargetAtTime(use?(0.46+0.54*load)*MIX.rec:0,now,0.05);
}
function recLabel(){
  const el=document.getElementById('engNote'); if(!el) return;
  el.textContent=AU.recFail?'Non riesco a caricare i suoni registrati: uso il motore sintetico.':AU.rec?'':'Carico i suoni…';
}

function audioInit(){
  if(AU.ctx) return true;
  const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return false;
  /* sempre 48000 campioni al secondo: i filtri qui sotto sono tarati su quel passo. Le cuffie Bluetooth col microfono aperto ne usano 24000,
     e senza questa riga lo stesso gioco suonava diverso (stridio 4 volte più basso). Alla conversione pensa il browser */
  let c; try{ c=new AC({sampleRate:48000}); }catch(_){ c=new AC(); } AU.ctx=c; const sr=c.sampleRate;
  buildModel();
  const bus=c.createGain();   // punto d'incontro di sintesi e motore registrato. Niente compressore: abbasserebbe tutto a ogni colpo
  const master=c.createGain(); master.gain.value=0;
  const an=c.createAnalyser(); an.fftSize=2048;
  bus.connect(master).connect(c.destination); master.connect(an);
  Object.assign(AU,{master,an,bus});
  /* sintesi sulla pagina: la usano i test (calcolano il suono a comando) e i browser troppo vecchi per il filo a parte */
  let qui=null; const blocco=ev=>{ const t0=performance.now(); (qui=qui||creaSintesi(sr))(ev.outputBuffer.getChannelData(0),AE); AU.ms=(AU.ms||0)+performance.now()-t0; };
  const ripiego=()=>{ AU.node=c.createScriptProcessor(2048,0,1); AU.node.onaudioprocess=blocco; AU.node.connect(bus); };
  AU.pronto=c.audioWorklet?c.audioWorklet.addModule(new URL('./sintesi.js',import.meta.url)).then(()=>{
    AU.node=new AudioWorkletNode(c,'motore',{numberOfInputs:0,outputChannelCount:[1]}); AU.filo=true; AU.node.onaudioprocess=blocco; AU.node.connect(bus); }).catch(ripiego):Promise.resolve(ripiego());
  loadRec(c);
  return true;
}
/* a ogni fotogramma spedisco i valori al filo dell'audio. Gli eventi partono una volta sola. Ad audio fermo non spedisco: si accumulerebbero */
export function inviaAudio(){ if(!AU.filo||AU.ctx.state!=='running') return; AU.node.port.postMessage(AE); AE.wall=AE.bump=AE.hit=0; }
/* volume finale: zero se l'audio è spento o il gioco è in pausa. Scende in ~0,1 s, non di colpo: un taglio netto farebbe clic */
let dormi=0;
export function volumeGenerale(){ if(!AU.ctx) return;
  const suona=AU.on&&!stato.pausa&&!document.hidden; clearTimeout(dormi);
  if(suona) AU.ctx.resume().catch(()=>{}); else dormi=setTimeout(()=>AU.ctx.suspend().catch(()=>{}),500);   // dopo la discesa spengo proprio il motore audio: non consuma più nulla
  AU.master.gain.setTargetAtTime(suona?AU.vol:0,AU.ctx.currentTime,0.05); }
export async function audioToggle(force){
  const want=force??!AU.want; AU.want=want;
  if(want){ if(!audioInit()){ $('audBtn').textContent='Audio non disponibile'; return; } try{ await AU.ctx.resume(); await AU.pronto; }catch(_){}
    AU.on=AU.ctx.state==='running'; }
  else AU.on=false;
  volumeGenerale();
  audLabel();
}
export function audLabel(){
  const b=$('audBtn'); if(!b) return;
  b.textContent=AU.on?'Audio acceso':AU.want?'Audio: parte al primo tocco o tasto':'Audio spento';
  b.classList.toggle('on',AU.on);
}
// i browser non suonano finché la persona non interagisce: parto al primo tocco, clic o tasto
for(const evn of ['pointerdown','keydown']) addEventListener(evn,e=>{ if(e.target&&e.target.id==='audBtn'||e.code==='KeyM') return; if(AU.want&&!AU.on) audioToggle(true); },{capture:true});
ganci.atterraggio=vrel=>{ AE.wall=Math.max(AE.wall||0,Math.min(0.5,-vrel/16)); };   // atterraggio: tonfo di gomme e molle. Il fondocorsa e il sottoscocca hanno il loro suono
let lastWall=-9, bumpT=-9, bumpL=0, hitT=-9, hitL=0, hitVisto=-9;
export function audioUpdate(dt){
  const t=tel; if(!t.out) return;
  const sp=Math.hypot(t.vx,t.vy);
  /* STRIDIO progressivo: lo decide "slit", quanto striscia ogni gomma (vedi slittamento() in fisica.js), lo stesso numero dei segni a terra.
     Metà del volume viene dalla gomma che striscia di più, metà dalla media pesata sul carico: una ruota scarica fa poco rumore.
     L'esponente 0,75 rende udibile l'inizio senza appiattire il resto: a 0,13 il volume è ~22%, a 0,5 è ~60%, a 1 è pieno. */
  let peggio=0, wsum=0, num=0;
  for(const o of t.out){ if(o.terr>KERB) continue;
    const peso=Math.min(1,o.Fz/(P.mass*g*0.12));   // sotto metà del carico da ferma conta meno
    peggio=Math.max(peggio,o.slit*peso); num+=o.slit*o.Fz; wsum+=o.Fz; }
  const sl=(wsum>0?(0.5*peggio+0.5*num/wsum)**0.75:0)*Math.min(1,sp/8);
  const loose=t.out.filter(o=>o.terr===GRASS||o.terr===GRAVEL).length/4;
  const terra=t.out.filter(o=>o.terr===TERRA).length/4, raspa=Math.min(1,Math.hypot(t.vy,0)/6);   // sulla terra la gomma non stride: gratta, e di più se vai di traverso
  const gravel=t.out.some(o=>o.terr===GRAVEL);
  const kerb=t.out.some(o=>o.terr===KERB);
  const wallHit=t.hitWall && stato.simT-lastWall>0.25; if(wallHit) lastWall=stato.simT;
  recUpdate();
  AE.rpm=stato.rpm; AE.gas=input.gas; AE.shift=Math.max(0,AE.shift-dt);
  AE.sl=sl; AE.slCupo=Math.max(0,Math.min(1,(peggio-0.1)/0.75));   // più striscia, più il suono scende e si sporca
  AE.wind=Math.min(1,(sp/45)**2)*0.35*AU.vento;   // cursore "Vento": di serie a zero
  AE.roll=Math.min(1,sp/30)*(0.05+loose*0.35+terra*(0.14+0.2*raspa)); AE.rollTone=gravel?0.25:loose?0.05:terra?0.1:0.02;
  AE.kerbRate=kerb&&sp>2?sp/2:0;                   // una striscia ogni 2 m
  if(EV.bump>0){ const n=livello(EV.bump,URTI.fondocorsa); if(stato.simT-bumpT>0.12||n>bumpL){ AE.bump=n; bumpT=stato.simT; bumpL=n; } EV.bump=0; }
  /* il pianale può rimbalzare più volte in un decimo di secondo: è una botta sola, si ripete solo se la seconda è più forte */
  let urto=0; if(EV.hitT!==hitVisto){ hitVisto=EV.hitT; const n=livello(EV.hit,URTI.sottoscocca); if(stato.simT-hitT>0.2||n>hitL){ AE.hit=n; hitT=stato.simT; hitL=n; urto=n/3; } }
  AE.scrape=EV.floor>0?Math.min(1,EV.floor/(P.mass*g*0.6))*Math.min(1,sp/12):0; EV.floor=0;   // strisciata: forza sul pianale × velocità
  if(wallHit) AE.wall=Math.min(1,sp/15);
  vibrazioni(t,sp,Math.min(1,sp/15)*(loose*0.6+(kerb?0.6:0))+(wallHit?1:0)+urto);
}
/* VIBRAZIONE del controller (Chrome ed Edge; Safari la ignora). Due motorini: uno leggero (ronzio) e uno pesante (scossa).
   Quattro segnali che devi poter riconoscere senza guardare, ognuno col suo cursore:
   - vicino al limite: ronzio leggero che cresce fino al massimo grip e cala man mano che lo superi (cursori "a partire da" e "finisce a"). Il punto in cui ronza di più è il più veloce
   - ABS: colpetti staccati, "ABS: colpi al secondo" nel gruppo Freni. Come il pedale che pulsa in un'auto vera
   - ruote bloccate: i due motorini insieme, pieni e continui
   - fondo e botte: scossa del motorino pesante su cordoli, erba, ghiaia, barriere e sottoscocca
   ABS e blocco coprono il ronzio del limite: due messaggi insieme non si distinguono.
   Ogni comando dura 110 ms e va rinnovato. Quando non serve più, lo fermo esplicitamente invece di aspettare che scada. */
export const VIB={forza:0.6, soglia:0.85, oltre:2, limite:0.5, abs:0.9, blocco:0.8, fondo:1};
export const vibStato={tipo:'',weak:0,strong:0};    // cosa sta dicendo adesso (per i test)
function vibrazioni(t,sp,scossa){
  const W=P.mass*g, assale=(a,b)=>a.Fz+b.Fz>W*0.1?(a.limite*a.Fz+b.limite*b.Fz)/(a.Fz+b.Fz):0, o=t.out;     // un assale quasi scarico non conta
  const blocco=Math.max(...o.map(w=>w.blocco*Math.min(1,w.Fz/(W*0.12))))*Math.min(1,sp/5);
  const lim=Math.max(assale(o[0],o[1]),assale(o[2],o[3])), s=VIB.soglia;
  const vicino=sp<3||s>=1?0:lim<=1?(lim-s)/(1-s):1-(lim-1)/(VIB.oltre-1);                                                   // 1 = esattamente al massimo
  let weak=0, strong=scossa*VIB.fondo, ogni=90, dura=110, tipo=strong>0.04?'fondo':'';
  if(blocco>0.3&&VIB.blocco){ tipo='blocco'; weak=0.7*blocco*VIB.blocco; strong=Math.max(strong,blocco*VIB.blocco); }
  else if(stato.simT-aidT.abs<0.05&&VIB.abs){ tipo='abs'; weak=0.4*VIB.abs; strong=Math.max(strong,VIB.abs); ogni=1000/P.absHz; dura=ogni*0.5; }   // metà colpo, metà silenzio
  else if(vicino>0&&VIB.limite){ weak=(0.25+0.75*vicino)*VIB.limite; if(!tipo) tipo='limite'; }
  Object.assign(vibStato,{tipo,weak,strong}); rumble(weak,strong,ogni,dura);
}
let rumbleT=0, vibra=null;                          // vibra = il motorino in funzione, o null
/* STOP sicuro. Via Bluetooth un ordine ogni tanto si perde: se è proprio quello di fermarsi, i motorini restano accesi.
   Quindi mando "forza zero" tre volte in mezzo secondo; se nel frattempo riparte una vibrazione vera, gli altri stop saltano. */
function zero(va){ try{ va.playEffect('dual-rumble',{duration:50,weakMagnitude:0,strongMagnitude:0}).catch(()=>{}); }catch(_){} }
export function fermaVibrazione(va=vibra){ vibra=null; if(!va) return;
  zero(va); for(const ms of [150,500]) setTimeout(()=>{ if(!vibra) zero(va); },ms); }
function rumble(weak,strong,ogni,dura){
  const va=stato.padRef&&stato.padRef.vibrationActuator, ferma=weak<0.04&&strong<0.04;
  if(!va||!$('vib').checked||!VIB.forza||ferma){ if(performance.now()-rumbleT>90) fermaVibrazione(); return; }   // l'ultima scossa dura almeno 90 ms
  const now=performance.now(); if(now-rumbleT<ogni-4) return; rumbleT=now;   // 4 ms di tolleranza: i fotogrammi non cadono esatti
  vibra=va;
  try{ va.playEffect('dual-rumble',{duration:dura,weakMagnitude:Math.min(1,weak)*VIB.forza,strongMagnitude:Math.min(1,strong)*VIB.forza}).catch(()=>{}); }catch(_){}
}
/* pagina in secondo piano: il disegno si ferma da solo, l'audio no e resterebbe fisso sull'ultimo suono. Lo spengo qui */
document.addEventListener('visibilitychange',()=>{ volumeGenerale(); if(document.hidden) fermaVibrazione(); });
addEventListener('pagehide',()=>fermaVibrazione());
