import { stato } from './stato.js';
import { car, tel, aidT, EV, memoriaPasso, rimettiPasso } from './fisica.js';
import { tras } from './motore.js';
import { lap } from './cronometro.js';
import { linea } from './assistenza.js';
import { inGara } from './gara.js';

/* =====================================================================
   RIAVVOLGIMENTO: il tasto che torna indietro di qualche secondo
   Come una telecamera di sorveglianza: ogni 1/60 di secondo si fa una FOTOGRAFIA di tutto quello che la fisica
   si porta da un passo all'altro (posizione, velocità, sospensioni, cambio, ruote bloccate, cronometro), e si tengono le ultime.
   Premendo il tasto si rimette la fotografia di qualche secondo fa e si buttano quelle venute dopo: per la fisica è come se
   quei secondi non fossero mai esistiti. Poi l'auto resta ferma un attimo, per darti il tempo di rimettere le mani a posto.
   Perché una foto ogni 4 passi e non a ogni passo: 240 al secondo sarebbero il quadruplo del lavoro per una differenza
   di 12 millesimi su dove si riparte, che nessuno può sentire.
   Non cambia la guida: finché non premi il tasto, legge e basta (prova: tests/riavvolgi.py, guida identica al bit).
   Solo nelle prove e sul piazzale. In gara no, per ora: lì andrebbero riavvolti anche gli avversari e le loro decisioni.
   ===================================================================== */
export const RIAVV={secondi:3, fermo:0.6};      // cursori: di quanti secondi torna indietro (0 = spento) e per quanto l'auto resta ferma dopo
const OGNI=4, TIENI=10;                         // una foto ogni 4 passi da 1/240 s; si tengono gli ultimi 10 secondi (tre riavvolgimenti di fila)
let foto=[], n=0;

const copia=o=>structuredClone(o);
/* rimette i valori dentro l'oggetto che c'è già: gli altri moduli lo conoscono per indirizzo, non per nome.
   Toglie anche i campi nati dopo la foto (per esempio i dati di un salto cominciato più tardi) */
function rimetti(dove,da){ for(const k in dove) if(!(k in da)) delete dove[k]; Object.assign(dove,copia(da)); }

/* main.js, dopo ogni passo della fisica */
export function fotografa(){
  if(inGara()){ foto=[]; return; }                 // in gara non si riavvolge: e le foto di prima del via non devono servire dopo
  if(n++%OGNI) return;
  foto.push({t:stato.simT,car:copia(car),tel:copia(tel),aidT:{...aidT},EV:{...EV},tras:copia(tras),passo:memoriaPasso(),
    lap:{...lap,splits:[...lap.splits],rec:lap.rec.length},trackIdx:stato.trackIdx,lastLand:stato.lastLand,staccata:stato.staccata});
  while(foto.length&&foto[0].t<stato.simT-TIENI) foto.shift();
}
/* Da chiamare quando l'auto viene messa altrove (riparti, cambio pista o auto): le foto di prima la riporterebbero dov'era */
export function dimentica(){ foto=[]; }

/* Torna indietro di s secondi (o fino alla foto più vecchia che c'è). Restituisce di quanto è tornato davvero, 0 se non poteva */
export function riavvolgi(s=RIAVV.secondi){
  if(inGara()||!(s>0)||foto.length<2) return 0;
  const meta=stato.simT-s; let i=foto.length-1; while(i>0&&foto[i].t>meta) i--;
  const F=foto[i], fatto=stato.simT-F.t; if(fatto<0.05) return 0;
  foto.length=i+1;                                  // le foto dopo quel momento non sono più successe
  rimetti(car,F.car); rimetti(tel,F.tel); Object.assign(aidT,F.aidT); Object.assign(EV,F.EV); rimetti(tras,F.tras); rimettiPasso(F.passo);
  /* cronometro: il giro riprende da lì, ma resta segnato come riavvolto (il tempo che hai rifatto non c'è). Il fantasma si accorcia allo stesso punto */
  const L=F.lap; Object.assign(lap,{...L,splits:[...L.splits],rec:lap.rec.slice(0,L.rec),riavv:(lap.riavv||0)+1});
  stato.simT=F.t; stato.trackIdx=F.trackIdx; stato.lastLand=F.lastLand; stato.staccata=F.staccata;
  stato.prevW=null;                                 // i segni a terra non devono unire il punto di adesso a quello di prima con una riga lunga
  linea.mira=-1; linea.a=0;                         // l'avviso di frenata si ricalcola da dove sei
  stato.fermoFino=performance.now()+RIAVV.fermo*1000;
  return fatto;
}
export const quanteFoto=()=>({n:foto.length,secondi:foto.length?stato.simT-foto[0].t:0});      // per i test e per il pannello
