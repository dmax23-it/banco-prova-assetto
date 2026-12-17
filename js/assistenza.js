import { stato } from './stato.js';
import { P, g } from './parametri.js';
import { N, RL_DS, RCURV, inTerra, QUOTA, INCL, CANALA, FONDI, gripFondo, HALF, CL, TAN, RL } from './pista.js';
import { HmR } from './terreno.js';

/* =====================================================================
   ASSISTENZA VELOCITÀ
   Velocità limite in ogni metro di pista, dalla fisica di base:
   - in curva: v = √(a_lat · R), con a_lat ≈ 0,85 · μ · g  (R = raggio, 1/curvatura)
   - prima della curva: devi poterci arrivare frenando, quindi v² ≤ v_dopo² + 2 · a_frenata · distanza
     (calcolato all'indietro, dalla curva verso il rettilineo)
   Calcolata sulla traiettoria ideale (vedi pista.js): se la segui, sono velocità vere; se stai a centro pista sono un po' ottimiste.
   ===================================================================== */
export let VPROF; let A_BRK=8;                            // decelerazione possibile sull'asfalto (gomme) …
const frenata=gr=>Math.min(A_BRK*gr,0.9*P.brkP*g);       // … e quella vera: decide il più debole tra gomme e freni
let FONDO=null;                                          // grip di ghiaccio, acqua e pavé lungo la linea che sto calcolando; null se la pista non ne ha
const grip=i=>(inTerra(i)?P.teMu:1)*(FONDO?FONDO[i]:1);                       // quanto grip c'è in quel metro, rispetto all'asfalto
const dellaLinea=i=>(RL[i][1]-CL[i][1])*TAN[i][0]-(RL[i][0]-CL[i][0])*TAN[i][1];      // a quanti metri dal centro passa la traiettoria
/* CURVE SOPRA UN DOSSO, sulle piste a punti (Originale, Dossi e terra). Dove la strada curva verso il basso l'auto si alleggerisce, e una gomma che porta meno peso tiene meno:
   al metro 390 dell'Originale, a 110 km/h, il peso scende al 70%. CALO = quanto la strada curva in giù attorno a quel metro (1/raggio del dosso, sempre ≤ 0), misurato lungo la traiettoria ideale.
   Tre scelte volute:
   - è una media su 50 m: conta un alleggerimento che dura. Un colpetto di dieci metri (dopo il salto, al metro 120) le sospensioni e le gomme lo passano senza scomporsi: misurato, deriva sotto i 6°
   - le conche non danno velocità in più: lì l'auto si schiaccia, ma subito dopo rimbalza. Restano un margine
   - in rettilineo (raggio oltre 300 m) non conta: su una rampa dritta si salta, non si frena. Entra piano piano e sotto i 150 m conta per intero
   Dipende solo dalla pista, non dall'auto: si calcola una volta e si tiene da parte */
let CALO=null, caloDi=null;
function calo(){ if(caloDi===RL) return CALO; caloDi=RL;
  const h=RL.map(p=>HmR(p[0],p[1])), z=h.map((q,i)=>(h[(i+5)%N]-2*q+h[(i-5+N)%N])/25);
  return CALO=Float32Array.from({length:N},(_,i)=>{ let m=0; for(let j=-25;j<=25;j++) m+=z[(i+j+N)%N]; return Math.min(0,m/51); }); }
const gradino=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); }, inCurva=k=>gradino(1/300,1/150,k);
/* MARGINE SUL DOSSO. La formula dice quanto tiene l'auto mentre è leggera, ma non che sta cambiando peso: il muso si alza, il gas lo scarica ancora, e quando il peso torna l'auto è già larga.
   Misurato da Guido Stig: al consiglio pieno Merenders e Generale uscivano lo stesso, con il 7% in meno passano. Conta quanto peso si perde alla velocità consigliata (v²·calo/g):
   sotto il 7% niente, dall'11% margine pieno. Così le curve lente su una gobba restano come sono, e il salto di partenza pure: serve una curva vera, raggio sotto i 130 m. Comincia 15 m prima del dosso, dura 50 m oltre, entra ed esce piano */
const MARG=.07;
function margineDosso(giu,ks){ const d=new Float32Array(N), f=new Float32Array(N); let c=0;
  for(let i=0;i<N;i++){ d[i]=gradino(.07,.11,-giu[i]*VPROF[i]*VPROF[i]/g)*gradino(1/130,1/100,ks[i]); if(d[i]>0) c=1; } if(!c) return;
  for(let i=0;i<N;i++) if(d[i]>0) for(let j=-15;j<=50;j++){ const q=(i+j+N)%N; if(d[i]>f[q]) f[q]=d[i]; }
  for(let i=0;i<N;i++){ let m=0; for(let j=-5;j<=5;j++) m+=f[(i+j+N)%N]; VPROF[i]*=1-MARG*m/11; } }
export function computeProfile(K=RCURV,DS=RL_DS,corsia=null){      // corsia: metri di lato se non è la traiettoria
  FONDO=FONDI.length?Float32Array.from({length:N},(_,i)=>gripFondo(i,corsia??dellaLinea(i))):null;
  const giu=QUOTA?null:calo(), ks=giu&&new Float32Array(N); if(!VPROF||VPROF.length!==N) VPROF=new Float32Array(N);           // pista cambiata: un valore per ogni suo metro
  const mu=(P.muF+P.muR)/2*P.tGrip*P.surface;
  /* QUANTO GRIP SI PERDE IN CURVA. Il peso passa sulle ruote esterne (t = quota spostata) e la gomma carica il doppio non tiene il doppio:
     tra interna che perde peso ed esterna che ne prende, l'assale cala di sensibilità·t². Se la strada schiaccia l'auto (peso = quante volte il suo) cala ancora */
  const t=Math.min(1,2*P.wtScale*0.85*mu*P.cgH/P.tr), resta=peso=>Math.max(0.4,1-P.loadSens*(t*t+Math.max(0,peso-1))), aLat=0.85*mu*resta(1)*g; A_BRK=0.75*mu*g*(P.abs?1:0.85);
  for(let i=0;i<N;i++){ let k=0; for(let j=-6;j<=6;j++) k+=Math.abs(K[(i+j+N)%N]); k/=13;
    /* serve v²·curvatura, la gomma dà μ·(g + v²·calo): da qui v. Con calo = 0 è la formula di sempre */
    if(giu) ks[i]=k;
    if(!QUOTA) VPROF[i]=Math.min(75,Math.sqrt(aLat*grip(i)/Math.max(k-aLat*grip(i)/g*giu[i]*inCurva(k),1e-4)));
    else { /* STRADA INCLINATA E SCOLLINI. Inclinata verso l'interno (e>0): una parte del peso tira già l'auto dentro la curva, e la curva stessa la schiaccia a terra.
              Uno scollino (quota che curva in giù, z<0) toglie peso e quindi grip, una compressione ne aggiunge:
              v²·curvatura = e·g + μ·(g + v²·(e·curvatura + z)), e da qui si ricava v */
      const e=(INCL[i]-(CANALA?2*CANALA[i]*(corsia??dellaLinea(i))/(HALF*HALF):0))*Math.sign(K[i]), q=j=>QUOTA[(i+j+N)%N], z=(q(5)-2*q(0)+q(-5))/25;
      /* il peso in curva dipende dalla velocità e la velocità dal grip: si parte dal peso normale e si corregge, bastano pochi giri */
      let peso=1; for(let n=0;n<6;n++){ const m=0.85*mu*grip(i)*resta(peso); VPROF[i]=Math.min(110,Math.sqrt(g*Math.max(0.1,m+e)/Math.max(k-m*(e*k+z),1e-4))); peso=(peso+Math.min(4,Math.max(0,1+VPROF[i]*VPROF[i]*(e*k+z)/g)))/2; } } }
  if(giu) margineDosso(giu,ks);
  for(let k=2*N-1;k>=0;k--){ const i=k%N, j=(i+1)%N; VPROF[i]=Math.min(VPROF[i],Math.sqrt(VPROF[j]*VPROF[j]+2*frenata(grip(i))*DS[i])); }
}
/* lo stesso conto per un'altra auto (quella montata adesso) o per un'altra corsia, senza toccare il tuo profilo */
export function profiloPer(K,DS,corsia){ const era=VPROF, fr=A_BRK, fo=FONDO; VPROF=null; computeProfile(K,DS,corsia); const v=VPROF; VPROF=era; A_BRK=fr; FONDO=fo; return v; }
/* stato di un punto davanti, a k metri: ci arrivi alla velocità giusta frenando da adesso?
   margine = metri che restano dopo la frenata necessaria. 0 verde, 1 giallo (frena adesso), 2 rosso (non ci arrivi) */
/* m = metri di rettilineo che ti restano prima di DOVER frenare.
   Rosso quando restano meno dei metri che percorri nel tempo di "anticipo" (reazione + pedale): frena adesso.
   Giallo un secondo prima del rosso (almeno 15 m): preparati. */

export function speedState(sp,i,k){
  const v=VPROF[i]; if(sp<=v) return 0;
  const m=k-(sp*sp-v*v)/(2*frenata(Math.min(grip(i),grip((i-k+2*N)%N))));   // se si frena sulla terra serve più strada
  const red=sp*stato.WARN_T, yel=red+Math.max(15,sp*1.0);
  return m>yel?0:m>red?1:2;
}

/* QUANDO mostrare la linea sulla pista (stile Gran Turismo): solo avvicinandosi a una staccata, poi fino a centro curva.
   Cerca nei prossimi 260 m il punto per cui resta meno margine prima di dover frenare; se ci arrivi entro i secondi
   scelti col cursore "Compare prima della staccata", la linea si accende e resta accesa finché non hai superato il punto
   più lento della curva. Se una curva si fa senza frenare, la linea non compare: non avrebbe niente da dirti.
   linea.a = opacità (0–1, sfuma in un terzo di secondo), linea.fine = fin dove disegnarla, in metri davanti all'auto. */
export const linea={a:0,fine:0,mira:-1,urg:0,arrivo:0,ok:false,dRosso:0};
/* mira, urg e ok servono anche alla marcia consigliata (contagiri.js):
   mira = punto più lento della curva che arriva (-1 = nessuna); urg = quanto è vicina la frenata, 0 quando la linea compare e 1 quando
   diventa rossa, e non torna indietro finché non cambia curva; arrivo = strada già fatta tra il
   punto di frenata (0) e il centro curva (1); ok = sei già alla velocità giusta per quella curva */
export function aggiornaLinea(sp,i0,dt,soloStaccata){
  const avanti=i=>(i-i0+N)%N;
  const LUNGA=QUOTA?700:300;                              // da 280 km/h si frena per più di 300 m
  if(linea.mira>=0){ const d=avanti(linea.mira); if(d>LUNGA||sp<2) linea.mira=-1; }
  const prima=linea.mira;        // curva superata (o auto ferma): fine
  let kMin=-1, resta=sp*(stato.WARN_T+stato.LINEA_T);                                    // metri percorsi da qui al momento di frenare, avviso compreso
  for(let k=0;k<260&&sp>5;k+=2){ const i=(i0+k)%N, v=VPROF[i]; if(sp<=v) continue;
    const m=k-(sp*sp-v*v)/(2*frenata(Math.min(grip(i),grip(i0)))); if(m<resta){ resta=m; kMin=k; } }
  const vicina=sp>5&&kMin>=0?1-Math.max(0,Math.min(1,(resta/sp-stato.WARN_T)/stato.LINEA_T)):0;
  if(kMin>=0){ let k=kMin; while(k<LUNGA && VPROF[(i0+k+1)%N]<VPROF[(i0+k)%N]-1e-4) k++;   // dalla staccata scendo fino al punto più lento
    linea.mira=(i0+k)%N; }
  const salto=prima<0||linea.mira<0||Math.abs((linea.mira-prima+1.5*N)%N-N/2)>25;      // curva nuova (più di 25 m da quella di prima): si riparte da zero
  stato.staccata=linea.mira>=0;
  linea.urg=linea.mira<0?0:salto?vicina:Math.max(linea.urg,vicina);
  const manca=linea.mira<0?0:avanti(linea.mira);
  if(linea.urg<1) linea.dRosso=linea.arrivo=0; else { if(!linea.dRosso||salto) { linea.dRosso=Math.max(20,manca); linea.arrivo=0; } linea.arrivo=Math.max(linea.arrivo,Math.min(1,1-manca/linea.dRosso)); }
  linea.ok=linea.mira>=0&&sp<=VPROF[linea.mira]*(linea.ok&&!salto?1.04:1);             // due soglie: al limite non deve sfarfallare
  if(!soloStaccata){ linea.a=1; linea.fine=260; return; }
  const acceso=linea.mira>=0; if(acceso) linea.fine=Math.min(260,avanti(linea.mira)+15);   // 15 m oltre, per vedere come si esce
  linea.a=Math.max(0,Math.min(1,linea.a+(acceso?dt:-dt)/0.33));
}
