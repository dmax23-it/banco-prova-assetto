import { stato, $, ganci } from './stato.js';
import { P, g, D2R, URTI, livello } from './parametri.js';
import { KERB, GRASS, GRAVEL, TERRA } from './pista.js';
import { tel, input, EV, aidT } from './fisica.js';
import { linea } from './assistenza.js';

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
   Il suono è calcolato campione per campione (ScriptProcessor) leggendo i valori di AE, aggiornati dal gioco.
   ===================================================================== */
export const AE={engine:'phys',cyl:4,pipe:128,rpm:900,gas:0,shift:0,sl:0,slCupo:0,lim:0,wind:0,roll:0,rollTone:0.02,kerbRate:0,wall:0,loose:0,bump:0,hit:0,scrape:0};   // bump e hit = LIVELLO del colpo (1–5 e 1–3), 0 = niente
export const AU={ctx:null,on:false,want:true,vol:0.8,vento:0,rec:null,model:null};
/* Modello fisico del motore: porting di Antonio-R1/engine-sound-generator (MIT, © 2021-2022 Antonio-R1),
   basato su Baldan et al., "Physically informed car engine sound synthesis for virtual and augmented environments".
   Ogni tubo è una "guida d'onda": due linee di ritardo (onda che va e onda che torna) con riflessioni alle estremità.
   Adattato: niente AudioWorklet (gira in uno ScriptProcessor), lunghezze scalate sulla frequenza di campionamento,
   e il carico (gas) aumenta la forza dello scoppio e il soffio dell'aspirazione. */
function makeEngineModel(sr, opt){
  const K=sr/44100, L=n=>Math.max(1,Math.round(n*K));
  class DL{ constructor(n){this.d=new Float32Array(n);this.i=0;}
    upL(v){this.d[this.i]=v; if(++this.i>=this.d.length)this.i=0;}
    upR(v){this.d[this.i]=v; if(--this.i<0)this.i=this.d.length-1;}
    get(){return this.d[this.i];} }
  class WG{ constructor(n,rl,rr){this.u=new DL(n);this.l=new DL(n);this.rl=rl;this.rr=rr;this.oL=0;this.oR=0;}
    add(vl,vr){ const lo=this.l.get(), up=this.u.get();
      const refL=lo*this.rl; this.oL=lo*(1-this.rl); const refR=up*this.rr; this.oR=up*(1-this.rr);
      this.u.upR(vl+refL); this.l.upL(vr+refR); } }
  const lp=f=>{const a=2*Math.PI*f/sr/(2*Math.PI*f/sr+1); let s=0; return v=>(s+=a*(v-s));};
  const o=Object.assign({cylinders:4,intake:100,exhaust:100,extractor:100,intakeOpen:0.01,intakeClosed:0.95,
    exhaustOpen:0.01,exhaustClosed:0.95,ignitionTime:0.016,pipe:128,pipeRefl:0.01,muffler:[10,15,20,25],action:0.1,outlet:5,outletRefl:0.01},opt);
  const cyl=[];
  for(let i=0;i<o.cylinders;i++) cyl.push({c:new WG(L(10),0.75,0.75),in:new WG(L(o.intake),0.01,o.intakeOpen),
    ex:new WG(L(o.exhaust),o.exhaustClosed,0.01),xt:new WG(L(o.extractor),0.01,0.01)});
  const pipe=new WG(L(o.pipe),o.pipeRefl,o.pipeRefl), muf=o.muffler.map(n=>new WG(L(n),0,o.action)), out=new WG(L(o.outlet),o.outletRefl,o.outletRefl);
  let mL=0,mR=0;
  const lpIn=lp(11000), lpCrank=lp(75), lpBlock=lp(125);
  const lpOut1=lp(7000), lpOut2=lp(7000), lpOut3=lp(7000), lpOut4=lp(7000);   // sopra 7 kHz il motore non dice nulla: lì stavano i clic
  const inv=1/o.cylinders; let rev=0;
  // valvole e pistone in funzione della posizione nel ciclo (0..1 = 2 giri)
  const exV=x=>(x>0.75&&x<1)?-Math.sin(4*Math.PI*x):0, inV=x=>(x>0&&x<0.25)?Math.sin(4*Math.PI*x):0,
        pis=x=>Math.cos(4*Math.PI*x),
        // scoppio: impulso a campana (sin²) lungo il doppio, stessa energia: niente spigolo iniziale = niente clic
        ign=(x,t)=>(x>0&&x<t)?0.71*Math.sin(Math.PI*x/t)**2:0;
  return function step(rpm,load){
    let noise=lpIn(2*Math.random()-1); if(rpm<25) noise=0;
    noise*=0.06+0.94*load;                            // farfalla chiusa = passa pochissima aria = quasi niente soffio
    const crank=lpCrank(0.25*Math.random());
    let block=0, intake=0, pipeIn=0;
    for(let i=0;i<o.cylinders;i++){ const C=cyl[i], x=(rev+i*(inv+crank))%1;
      const ev=exV(x), iv=inV(x);
      C.in.rr=o.intakeOpen*iv+o.intakeClosed*(1-iv); C.c.rl=C.in.rr;
      C.ex.rl=o.exhaustOpen*ev+o.exhaustClosed*(1-ev); C.c.rr=C.ex.rl;
      const amp=pis(x)*1.5+ign(x,o.ignitionTime)*5*(0.4+0.6*load);
      const xtL=C.xt.oL, cL=C.c.oL, cR=C.c.oR, inR=C.in.oR;
      C.xt.add(C.ex.oR, pipe.oL);
      C.ex.add(cR, xtL);
      C.c.add(amp+inR*(1-C.in.rr), xtL*(1-C.ex.rl));
      C.in.add(noise*iv, cL*(1-C.in.rr));
      block+=C.c.oL; intake+=C.in.oL; pipeIn+=C.xt.oR;
    }
    rev+=rpm/120/sr; if(rev>1) rev-=1;
    pipe.add(pipeIn, mL); out.add(mR,0);
    const outlet=out.oR;
    // marmitta: più camere in parallelo
    const mi=pipe.oR/muf.length, oi=out.oL/muf.length; mL=0; mR=0;
    for(const m of muf){ mL+=m.oL; mR+=m.oR; m.add(mi,oi); }
    return [lpOut1(lpOut2(intake)), lpBlock(block), lpOut3(lpOut4(outlet))];
  };
}

// il modello gira a metà frequenza di campionamento (metà calcoli) e viene interpolato: per un motore basta
export function buildModel(){ if(!AU.ctx) return; AU.model=makeEngineModel(AU.ctx.sampleRate/2,{cylinders:AE.cyl,pipe:AE.pipe}); }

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
  }catch(_){ AU.rec=null; AU.recFail=true; recLabel(); }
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

/* MIX: quanto spazio occupa ogni suono. 1 = il massimo che la scheda audio può riprodurre.
   I suoni continui (motore, gomme, vento, cordoli) insieme restano sotto ~0,45: il resto è spazio LIBERO per i colpi.
   Così un botto si sente perché è davvero più forte del motore, senza abbassare il motore quando arriva
   e senza tagliare le creste (un suono tagliato perde proprio l'attacco, cioè la parte che fa "botta"). */
const MIX={ fis:0.16, syn:0.21, rec:0.26, stridio:0.07, limite:0.30, vento:1.1, rotola:0.34, cordoli:0.34, muro:0.75, striscia:0.085,
  fondocorsa:[0,0.17,0.24,0.31,0.37,0.43], sottoscocca:[0,0.47,0.52,0.57] };   // in fila: livello 0 (niente), 1, 2, 3…
/* FONDOCORSA: la gomma del tampone. Corpo basso e breve + "toc" medio, che cresce col livello: un colpo forte non è solo
   più alto di volume, è anche più secco e brillante. Il toc serve anche alle casse piccole, che sotto i 150 Hz sono mute. */
function voceTampone(t,L,nz){ const k=(L-1)/4;
  return Math.min(1,t*900)*( Math.exp(-t*(34-10*k))*(0.62*Math.sin(691*t)+0.30*Math.sin(1194*t))
    + (0.50+0.35*k)*Math.exp(-t*65)*(0.55*Math.sin(2073*t)+0.35*Math.sin(3267*t+0.7)+0.5*nz) ); }
/* SOTTOSCOCCA: la lamiera sull'asfalto. Tonfo profondo + modi della lamiera (non in armonia tra loro: per questo suona
   "ferro" e non "nota") + schianto di rumore. Col livello la lamiera risuona più a lungo. */
const LAMIERA=[[151,0.42],[237,0.38],[389,0.34],[617,0.26],[953,0.18]].map(([f,a])=>[2*Math.PI*f,a]);
function voceLamiera(t,L,nz){ const d=26-5*L; let s=0.45*Math.exp(-t*16)*Math.sin(365*t)+0.75*Math.exp(-t*48)*nz;
  for(let k=0;k<5;k++) s+=LAMIERA[k][1]*Math.exp(-t*(d+5*k))*Math.sin(LAMIERA[k][0]*t+k);
  return Math.min(1,t*1200)*s; }
/* limite di sicurezza: fino a 0,8 non tocca nulla, oltre arrotonda. Serve solo se capitano insieme urto, lamiera e stridio */
const sicuro=x=>{ const a=Math.abs(x); return a<=0.8?x:Math.sign(x)*(0.8+0.2*Math.tanh((a-0.8)/0.2)); };

function audioInit(){
  if(AU.ctx) return true;
  const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return false;
  /* sempre 48000 campioni al secondo: i filtri qui sotto sono tarati su quel passo. Le cuffie Bluetooth col microfono aperto ne usano 24000,
     e senza questa riga lo stesso gioco suonava diverso (stridio 4 volte più basso). Alla conversione pensa il browser */
  let c; try{ c=new AC({sampleRate:48000}); }catch(_){ c=new AC(); } AU.ctx=c; const sr=c.sampleRate;
  const node=c.createScriptProcessor(2048,0,1);
  AU.ctx=c; buildModel();
  const CYL=[1,0.92,1.06,0.96];                  // ogni cilindro è un po' diverso
  let rpmS=900, fp=0, cyl=0, pulses=[], pops=[];
  let sqPh=0, sqF=800, rough=1, roughS=1, roughN=0, r1=0, r2=0, slS=0, cuS=0, liPh=0.999, taglio=false, paT=9;
  let pP=0, pN=0, hpX=0, hpY=0;
  let colpi=[], cN=0, scS=0, rs=[[0,0],[0,0],[0,0]], crk=0;
  const RS=[[1900,0.986],[3300,0.982],[5200,0.978]].map(([f,r])=>[2*r*Math.cos(2*Math.PI*f/sr),r*r]);   // tre risonanze metalliche
  let lpA=0, lpB=0, lpW1=0, lpW2=0, lpR=0, kPh=0, kEnv=0, wEnv=0, wPh=0, shiftS=0, gasS=0;
  const TAU=Math.PI*2;
  node.onaudioprocess=ev=>{
    const t0=performance.now();
    const out=ev.outputBuffer.getChannelData(0), n=out.length;
    const wall=AE.wall; if(wall>0){ wEnv=Math.min(1.2,wEnv+wall); AE.wall=0; }
    /* ogni colpo è una voce nuova che si somma a quelle ancora in aria: nessuna viene troncata, quindi niente clic */
    if(AE.bump>0){ colpi.push([voceTampone,AE.bump,MIX.fondocorsa[AE.bump],0]); AE.bump=0; }
    if(AE.hit>0){ colpi.push([voceLamiera,AE.hit,MIX.sottoscocca[AE.hit],0]); AE.hit=0; }
    if(colpi.length>6) colpi=colpi.filter(v=>v[3]>sr*0.15);
    for(let i=0;i<n;i++){
      // ---- limitatore: 13 volte al secondo mezzo ciclo senza scintilla, e ogni taglio è uno scoppio nello scarico
      if(AE.lim){ liPh+=13/sr; if(liPh>=1){ liPh-=1; paT=0; } taglio=liPh<0.5; } else { liPh=0.999; taglio=false; }
      rpmS+=(AE.rpm*(taglio?0.94:1)-rpmS)*0.0015;
      gasS+=(AE.gas*(AE.shift>0||taglio?0:1)-gasS)*0.003;
      shiftS+=((AE.shift>0?1:0)-shiftS)*0.004;
      const load=gasS, over=Math.max(0,(rpmS-2200)/4800)*(1-load);
      // ---- scoppi
      fp+=rpmS/30/sr;
      if(fp>=1){ fp-=1; cyl=(cyl+1)&3;
        const a=(AE.engine==='syn'||(AE.engine==='rec'&&AU.recFail)?1:0)*(0.3+0.7*load)*CYL[cyl]*(1+0.16*(Math.random()-0.5))*(1-0.6*shiftS);
        pulses.push([0,a]); if(pulses.length>10) pulses.shift();
        if(over>0.25 && Math.random()<0.05*over) pops.push([0,0.5+Math.random()*0.7]);
      }
      let e=0;
      for(const p of pulses){ const t=p[0]/sr;
        e+=p[1]*Math.exp(-t*170)*(Math.sin(TAU*165*t)+0.5*Math.sin(TAU*540*t+1.1)+0.22*Math.sin(TAU*1250*t+2.3)) + p[1]*load*0.5*(Math.random()-0.5)*Math.exp(-t*900);
        p[0]++; }
      if(pulses.length && pulses[0][0]>sr*0.035) pulses.shift();
      for(const p of pops){ const t=p[0]/sr; e+=p[1]*(Math.random()-0.5)*Math.exp(-t*140)*1.6; p[0]++; }
      if(pops.length && pops[0][0]>sr*0.05) pops.shift();
      // aspirazione: soffio che pulsa con gli scoppi
      const wn=Math.random()*2-1; lpA+=(wn-lpA)*0.08;
      if(AE.engine==='syn'||(AE.engine==='rec'&&AU.recFail)) e+=lpA*(0.05+0.35*load)*(rpmS/7000)*(0.6+0.4*Math.sin(TAU*fp));
      // motore FISICO: aspirazione, vibrazioni del blocco e uscita dello scarico, mescolati
      if(AE.engine==='phys' && AU.model){
        if((i&1)===0){ pP=pN; const r=AU.model(rpmS,load); pN=r[0]*0.18+r[1]*0.22+r[2]*(0.30+0.25*load); }
        const raw=(i&1)?(pP+pN)/2:pP;
        hpY=raw-hpX+0.995*hpY; hpX=raw;           // toglie la componente continua (il modello ne ha molta)
        e+=hpY*(0.55+0.45*load)*1.6;
      }
      e*=AE.engine==='phys'?MIX.fis:MIX.syn;         // solo volume, nessun taglio: le creste degli scoppi restano intere
      // ---- stridio gomme: tono che "trema" (strisciamento a scatti) + rumore risonante
      /* gomma che lavora: fischio sottile e alto, quasi fermo. Gomma che striscia forte o bloccata: più grave (la gomma si scalda,
         si ammorbidisce e vibra a scatti più grossi), più ruvido e con rumore basso dentro */
      cuS+=(AE.slCupo-cuS)*0.0012;
      const target=980-470*cuS;
      sqF+=(target-sqF)*0.0006+(Math.random()-0.5)*5;
      if(--roughN<=0){ rough=1+(0.3+0.7*cuS)*(Math.random()*0.9-0.65); roughN=(sr*0.012*(0.5+Math.random()))|0; }
      roughS+=(rough-roughS)*0.02;
      sqPh+=sqF/sr; if(sqPh>1) sqPh-=1;
      const w=TAU*sqF*1.3/sr, rr=0.996, y=2*rr*Math.cos(w)*r1-rr*rr*r2+(Math.random()-0.5)*0.06; r2=r1; r1=y;
      slS+=(AE.sl-slS)*0.0012;                     // il volume dello stridio scivola (≈20 ms), niente scalini tra un blocco audio e l'altro
      const sq=slS*roughS*(Math.sin(TAU*sqPh)*0.55+Math.sin(TAU*2*sqPh)*(0.08+0.2*cuS)+Math.sin(TAU*3*sqPh)*0.14*cuS+y*(0.6+0.8*cuS)+lpB*1.6*cuS);
      // ---- vento (cresce col quadrato della velocità) e rotolamento
      /* solo la parte grave, sotto ~300 Hz: quella acuta era un fruscio che copriva motore e gomme */
      const n2=Math.random()*2-1; lpW1+=(n2-lpW1)*0.04; lpW2+=(n2-lpW2)*0.006;
      const wind=(lpW1-lpW2)*AE.wind;
      lpR+=(Math.random()*2-1-lpR)*AE.rollTone;
      const roll=lpR*AE.roll*3;
      // ---- cordoli: un colpo per ogni striscia
      kPh+=AE.kerbRate/sr; if(kPh>=1){ kPh-=1; kEnv=1; } kEnv*=0.9975;
      lpB+=(Math.random()*2-1-lpB)*0.05;
      const kerb=kEnv*(lpB*2.2+0.5*Math.sin(TAU*70*kPh/Math.max(AE.kerbRate,1)*sr/sr));
      // ---- urto contro la barriera
      wEnv*=0.9992; wPh+=55/sr;
      const thud=wEnv*(Math.sin(TAU*wPh)*0.8+lpB*1.5);
      // ---- colpi sotto l'auto: fondocorsa e sottoscocca
      let urti=0; cN+=(Math.random()*2-1-cN)*0.35;       // rumore un po' smussato: gomma e lamiera, non fruscio
      for(const v of colpi){ urti+=v[0](v[3]/sr,v[1],cN)*v[2]; v[3]++; }
      if(colpi.length && colpi[0][3]>sr*0.5) colpi.shift();
      // ---- pianale che striscia: rumore che fa suonare tre risonanze metalliche + crepitio di scintille
      scS+=(AE.scrape-scS)*0.002;
      let met=0; if(scS>0.002){ const nz=Math.random()*2-1;
        for(let k=0;k<3;k++){ const y=RS[k][0]*rs[k][0]-RS[k][1]*rs[k][1]+nz*0.05; rs[k][1]=rs[k][0]; rs[k][0]=y; met+=y; }
        if(Math.random()<scS*0.004) crk=0.8+Math.random()*0.6; crk*=0.985; met=met*1.4+crk*(Math.random()*2-1); }
      const scrape=scS*met;
      let pa=0; if(paT<0.15){ pa=Math.min(1,paT*1500)*Math.exp(-paT*50)*(0.75*Math.sin(TAU*125*paT)+0.45*Math.sin(TAU*390*paT+0.6)+1.1*cN); paT+=1/sr; }
      out[i]=sicuro(e+sq*MIX.stridio+wind*MIX.vento+roll*MIX.rotola+kerb*MIX.cordoli+thud*MIX.muro+urti+pa*MIX.limite+scrape*MIX.striscia);
    }
    const ms=performance.now()-t0; AU.cpu=(AU.cpu||0)*0.9+ms*0.1; AU.ms=(AU.ms||0)+ms;   // ms per blocco (media) e ms totali: li legge il contatore prestazioni
  };
  const bus=c.createGain();   // punto d'incontro di sintesi e motore registrato. Niente compressore: abbasserebbe tutto a ogni colpo
  const master=c.createGain(); master.gain.value=0;
  const an=c.createAnalyser(); an.fftSize=2048;
  node.connect(bus).connect(master).connect(c.destination); master.connect(an);
  Object.assign(AU,{master,node,an,bus});
  loadRec(c);
  return true;
}
/* volume finale: zero se l'audio è spento o il gioco è in pausa. Scende in ~0,1 s, non di colpo: un taglio netto farebbe clic */
let dormi=0;
export function volumeGenerale(){ if(!AU.ctx) return;
  const suona=AU.on&&!stato.pausa&&!document.hidden; clearTimeout(dormi);
  if(suona) AU.ctx.resume().catch(()=>{}); else dormi=setTimeout(()=>AU.ctx.suspend().catch(()=>{}),500);   // dopo la discesa spengo proprio il motore audio: non consuma più nulla
  AU.master.gain.setTargetAtTime(suona?AU.vol:0,AU.ctx.currentTime,0.05); }
export async function audioToggle(force){
  const want=force??!AU.want; AU.want=want;
  if(want){ if(!audioInit()){ $('audBtn').textContent='Audio non disponibile'; return; } try{ await AU.ctx.resume(); }catch(_){}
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
