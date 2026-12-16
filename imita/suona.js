/* Suona una ricetta dell'officina seguendo una curva di giri, fuori dal browser. Motore ed effetti sono i file veri dell'officina */
import { semina } from './browser.js';
import { creaVoce } from '../officina/motore.js';
import { creaCatena } from '../officina/effetti.js';
export { semina };
const SR=48000, AVVIO=0.4;                                   // secondi buttati via: i tubi vuoti devono riempirsi
export async function suona(r,giri,gas,sec,seme=1){ semina(seme); const A=Math.round(AVVIO*SR), n=A+Math.round(sec*SR), x=new Float32Array(n), v=creaVoce(SR);
  for(let i=0;i<n;i+=128) v(x.subarray(i,Math.min(n,i+128)),r,giri(Math.max(0,(i-A)/SR+0.014)),gas);      // 14 ms prima: la voce insegue i giri con quel ritardo
  const oc=new OfflineAudioContext(1,n,SR), b=oc.createBuffer(1,n), s=oc.createBufferSource(); b.copyToChannel(x); const c=creaCatena(oc); c.imposta(r,gas,true); s.buffer=b; s.connect(c.ingresso); c.uscita.connect(oc.destination);
  return (await oc.startRendering()).getChannelData(0).slice(A); }
