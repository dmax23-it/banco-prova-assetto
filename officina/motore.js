/* =====================================================================
   IL MOTORE CHE SUONA: calcola l'onda campione per campione, partendo da scoppi, valvole e tubi.
   È una COPIA indipendente di quello del gioco (js/sintesi.js): qui si può stravolgere senza cambiare il gioco.
   Non importa niente, perché lo caricano sia la pagina (per esportare) sia il filo dell'audio (per l'ascolto dal vivo).

   Porting di Antonio-R1/engine-sound-generator (MIT, © 2021-2022 Antonio-R1), basato su Baldan et al.,
   "Physically informed car engine sound synthesis for virtual and augmented environments".
   Ogni tubo è una "guida d'onda": due linee di ritardo, l'onda che va e quella che torna, che rimbalza alle estremità.
   Rispetto al gioco: gira a piena frequenza (là a metà, per andare veloce), tubi in centimetri, scoppi zoppi,
   cilindri diversi tra loro, volumi separati di aspirazione, blocco e scarico.
   ===================================================================== */
const VEL=34300;                                   // velocità del suono in cm/s, aria a 20 °C. I gas di scarico sono più caldi e veloci: le lunghezze sono "equivalenti"
const DIVERSI=[0.6,-0.8,1,-0.3,-1,0.4,0.8,-0.6,0.2,-0.4,0.9,-0.9];   // quanto ogni cilindro si scosta dalla media (−1…1), sempre uguale: è il carattere di QUEL motore
/* valori che cambiano la lunghezza di un tubo o il numero di cilindri: il motore va ricostruito da capo */
const FORMA=['cil','aspir','coll','estr','tubo','marm'];

/* classi dichiarate una volta sola, fuori da costruisci: ridichiararle a ogni motore nuovo rende il calcolo 4 volte più lento (misurato) */
class Ritardo{ constructor(k){ this.d=new Float32Array(k); this.i=0; }
  su(v){ this.d[this.i]=v; if(++this.i>=this.d.length) this.i=0; }
  get(){ return this.d[this.i]; } }
class Tubo{ constructor(sr,cm,rs,rd){ const k=Math.max(1,Math.round(cm/VEL*sr)); this.a=new Ritardo(k); this.b=new Ritardo(k); this.rs=rs; this.rd=rd; this.us=0; this.ud=0; }
  /* rs e rd = quanta onda rimbalza a sinistra e a destra; us e ud = quella che esce */
  entra(vs,vd){ const l=this.b.get(), u=this.a.get();
    this.us=l*(1-this.rs); this.ud=u*(1-this.rd);
    this.a.su(vs+l*this.rs); this.b.su(vd+u*this.rd); } }

function costruisci(sr,r){
  const lp=f=>{ const a=2*Math.PI*f/sr/(2*Math.PI*f/sr+1); let s=0; return v=>(s+=a*(v-s)); };
  const C=[]; for(let i=0;i<r.cil;i++) C.push({ c:new Tubo(sr,7.8,0.75,0.75), asp:new Tubo(sr,r.aspir,0.01,0.01), sc:new Tubo(sr,r.coll,0.95,0.01), es:new Tubo(sr,r.estr,0.01,0.01) });
  const tubo=new Tubo(sr,r.tubo,0.01,0.01), uscita=new Tubo(sr,3.9,0.01,0.01);
  const camere=[7.8,11.7,15.6,19.4].map(cm=>new Tubo(sr,cm*r.marm/100,0,0.1));
  const fAria=lp(11000), fGiro=lp(75), fBlocco=lp(125), f1=lp(7000), f2=lp(7000), f3=lp(7000), f4=lp(7000);
  const pieno=2/Math.sqrt(r.cil);                                         // più cilindri = più scoppi sommati: così il volume resta simile
  let mS=0, mD=0, fase=0;
  /* sparo = pressione di uno scoppio dentro lo scarico; muto = cilindri fermi, si sente solo quello */
  return (rpm,gas,r,sparo=0,muto=false)=>{
    let aria=muto?0:fAria(2*Math.random()-1)*(0.06+0.94*gas)*r.soffio/100;        // farfalla chiusa = passa poca aria = poco soffio
    const tremo=fGiro(0.01*r.irreg*(Math.random()-0.5));                  // l'istante dello scoppio balla un po', in media di zero, allo stesso modo con 4 o 12 cilindri
    /* nell'originale (e nel gioco) il caso va da 0 a 0,25: in media 0,125, cioè ogni cilindro scoppia in ritardo fisso sul precedente. Qui quel ritardo è un cursore: sfasa */
    let blocco=0, aspira=0, alTubo=sparo; const inv=1/r.cil, torna=4/r.cil, durata=r.scoppio/100;
    for(const m of camere) m.rd=r.rimbalzo/100;
    for(let i=0;i<r.cil;i++){ const k=C[i];
      /* zoppia: i cilindri dispari scoppiano in ritardo. È ciò che distingue un bicilindrico a V da uno regolare */
      const x=(fase+1+i*(inv+r.sfasa/100)+tremo*3*DIVERSI[i]+(i&1)*inv*r.zoppia/200)%1;              // posizione nel ciclo: 0…1 = due giri d'albero
      const vs=x>0.75?-Math.sin(4*Math.PI*x):0, va=x<0.25?Math.sin(4*Math.PI*x):0;   // apertura delle valvole di scarico e aspirazione
      k.asp.rd=k.c.rs=0.01*va+0.95*(1-va);                                // valvola chiusa = muro, l'onda torna indietro; aperta = passa
      k.sc.rs=k.c.rd=0.01*vs+0.95*(1-vs);
      const botto=x<durata?0.71*Math.sin(Math.PI*x/durata)**2:0;          // a campana: niente spigolo = niente clic
      const forza=1+DIVERSI[i]*r.diversi/100;
      const spinta=muto?0:Math.cos(4*Math.PI*x)*1.5+botto*5*(0.4+0.6*gas)*forza;
      const daEs=k.es.us, cS=k.c.us, cD=k.c.ud, aD=k.asp.ud;
      k.es.entra(k.sc.ud,tubo.us*torna);                                  // l'onda che torna si DIVIDE tra i cilindri. Nell'originale ognuno la riceveva intera: oltre i 4 cresceva a ogni rimbalzo fino a esplodere
      k.sc.entra(cD,daEs);
      k.c.entra(spinta+aD*(1-k.asp.rd),daEs*(1-k.sc.rs));
      k.asp.entra(aria*va,cS*(1-k.asp.rd));
      blocco+=k.c.us; aspira+=k.asp.us; alTubo+=k.es.ud; }
    fase+=rpm/120/sr; if(fase>=1) fase-=1;
    tubo.entra(alTubo,mS); uscita.entra(mD,0);
    const aM=tubo.ud/camere.length, daU=uscita.us/camere.length; mS=0; mD=0;
    for(const m of camere){ mS+=m.us; mD+=m.ud; m.entra(aM,daU); }
    return pieno*(f1(f2(aspira))*0.18*r.vAsp/100 + fBlocco(blocco)*0.22*r.vBlo/100 + f3(f4(uscita.ud))*(0.30+0.25*gas)*r.vSca/100);
  };
}

/* SCOPPIO NELLO SCARICO: benzina non bruciata che prende fuoco nei tubi caldi. Forza da 0 a 1: quelli deboli sono anche più cupi.
   Due parti: la BOTTA (pressione che sale in un attimo e crolla: dà il corpo) e lo STRAPPO (rumore smussato, più lungo: dà la grana).
   Il vecchio scoppio del gioco era solo un soffio di rumore bianco di 7 ms: per questo suonava come un sassolino */
export function creaScoppio(sr,r,forza,secondi=0.45){
  const n=Math.round(sr*secondi), out=new Float32Array(n), m=costruisci(sr,r), colpi=[[0,1]], D=r.botD/1000; let t=0, a=1;
  for(let k=0;k<Math.round(r.botC/100*5);k++){ t+=0.012+Math.random()*0.035; a*=0.45+Math.random()*0.4; colpi.push([t,a]); }
  const f=500+4500*r.botA/100*forza, K=2*Math.PI*f/sr/(2*Math.PI*f/sr+1), aspro=r.botA/100*(0.5+0.5*forza); let r1=0, r2=0, ux=0, uy=0;
  for(let i=0;i<n;i++){ let e=0, z=0; for(const [q,w] of colpi){ const s=i/sr-q; if(s>0&&s<D*6){ const su=w*(1-Math.exp(-s/0.0003)); e+=su*Math.exp(-s/(D*0.07)); z+=su*Math.exp(-s/(D*0.35)); } }
    r1+=K*(2*Math.random()-1-r1); r2+=K*(r1-r2);
    const v=m(900,0.5,r,forza*(14*e+60*aspro*z*r2),true); uy=v-ux+0.9975*uy; ux=v; out[i]=uy*0.31; }
  return out;
}

/* creaVoce(campioni al secondo) → riempi(blocco, ricetta, giri, gas). Quando cambia un tubo, il motore vecchio sfuma nel nuovo: niente clic */
export function creaVoce(sr){
  let ora=null, prima=null, misto=1, giri=0, g=0, ux=0, uy=0;             // ora e prima = {suona, forma}: ognuno ricorda con quale forma è stato costruito
  const nuovo=r=>({ suona:costruisci(sr,r), forma:Object.fromEntries(FORMA.map(k=>[k,r[k]])) });
  return (out,r,rpm,gas)=>{
    if(!ora){ ora=nuovo(r); giri=rpm; g=gas; }
    else if(misto>=1&&FORMA.some(k=>ora.forma[k]!==r[k])){ prima=ora; ora=nuovo(r); misto=-0.5; }   // da −0,5: il nuovo gira muto finché i suoi tubi si riempiono
    const rOra={...r,...ora.forma}, rPrima=misto<1?{...r,...prima.forma}:null;   // mentre il cursore corre, la forma chiesta può essere già un'altra
    for(let i=0;i<out.length;i++){
      giri+=(rpm-giri)*0.0015; g+=(gas-g)*0.003;
      let v=ora.suona(giri,g,rOra);
      if(rPrima&&misto<1){ const m=Math.max(0,misto); v=v*m+prima.suona(giri,g,rPrima)*(1-m); misto+=12/sr; }
      uy=v-ux+0.9975*uy; ux=v;                     // toglie la componente continua: il modello ne ha molta
      out[i]=uy*(0.55+0.45*g)*0.4;
    }
  };
}

/* lato filo dell'audio: registerProcessor esiste solo lì */
if(typeof registerProcessor==='function') registerProcessor('officina',class extends AudioWorkletProcessor{
  constructor(){ super(); this.voce=creaVoce(sampleRate); this.v=null; this.port.onmessage=e=>{ this.v=e.data; }; }
  process(_,u){ const v=this.v; if(v) this.voce(u[0][0],v.r,v.giri,v.gas); return true; }
});
