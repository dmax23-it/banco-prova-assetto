/* Uno dei "provatori": riceve una ricetta, la suona, dice quanto dista dalla registrazione. Ne girano tanti insieme, uno per processore */
import { parentPort, workerData } from 'node:worker_threads';
import { suona } from './suona.js';
import { analizza, distanza } from './misura.js';
import { dallaTabella } from './prepara.js';
const { pezzi }=workerData, G=pezzi.map(p=>dallaTabella(p.tab));
parentPort.on('message',async({id,r,gas,quali,seme})=>{
  try{ const B=[]; for(const i of quali){ const p=pezzi[i]; B.push(analizza(await suona(r,G[i],p.gas??gas[p.gruppo],p.sec,seme),G[i],r.cil)); }
    const d=distanza(quali.map(i=>pezzi[i].A),B,quali.map(i=>pezzi[i].gruppo)); parentPort.postMessage({id,d:Number.isFinite(d)?d:99}); }
  catch(e){ parentPort.postMessage({id,d:99,errore:e.message}); } });
