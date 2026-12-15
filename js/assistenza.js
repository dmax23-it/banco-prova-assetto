import { stato } from './stato.js';
import { P, g } from './parametri.js';
import { N, RL_DS, RCURV, inTerra } from './pista.js';

/* =====================================================================
   ASSISTENZA VELOCITÀ
   Velocità limite in ogni metro di pista, dalla fisica di base:
   - in curva: v = √(a_lat · R), con a_lat ≈ 0,85 · μ · g  (R = raggio, 1/curvatura)
   - prima della curva: devi poterci arrivare frenando, quindi v² ≤ v_dopo² + 2 · a_frenata · distanza
     (calcolato all'indietro, dalla curva verso il rettilineo)
   Calcolata sulla traiettoria ideale (vedi pista.js): se la segui, sono velocità vere; se stai a centro pista sono un po' ottimiste.
   ===================================================================== */
export let VPROF; let A_BRK=8;
const grip=i=>inTerra(i)?P.teMu:1;                       // quanto grip c'è in quel metro, rispetto all'asfalto
export function computeProfile(){
  if(!VPROF||VPROF.length!==N) VPROF=new Float32Array(N);           // pista cambiata: un valore per ogni suo metro
  const mu=(P.muF+P.muR)/2*P.tGrip*P.surface, aLat=0.85*mu*g; A_BRK=0.75*mu*g*(P.abs?1:0.85);
  for(let i=0;i<N;i++){ let k=0; for(let j=-6;j<=6;j++) k+=Math.abs(RCURV[(i+j+N)%N]); k/=13;
    VPROF[i]=Math.min(75,Math.sqrt(aLat*grip(i)/Math.max(k,1e-4))); }
  for(let k=2*N-1;k>=0;k--){ const i=k%N, j=(i+1)%N; VPROF[i]=Math.min(VPROF[i],Math.sqrt(VPROF[j]*VPROF[j]+2*A_BRK*grip(i)*RL_DS[i])); }
}
/* stato di un punto davanti, a k metri: ci arrivi alla velocità giusta frenando da adesso?
   margine = metri che restano dopo la frenata necessaria. 0 verde, 1 giallo (frena adesso), 2 rosso (non ci arrivi) */
/* m = metri di rettilineo che ti restano prima di DOVER frenare.
   Rosso quando restano meno dei metri che percorri nel tempo di "anticipo" (reazione + pedale): frena adesso.
   Giallo un secondo prima del rosso (almeno 15 m): preparati. */

export function speedState(sp,i,k){
  const v=VPROF[i]; if(sp<=v) return 0;
  const m=k-(sp*sp-v*v)/(2*A_BRK*Math.min(grip(i),grip((i-k+2*N)%N)));   // se si frena sulla terra serve più strada
  const red=sp*stato.WARN_T, yel=red+Math.max(15,sp*1.0);
  return m>yel?0:m>red?1:2;
}
