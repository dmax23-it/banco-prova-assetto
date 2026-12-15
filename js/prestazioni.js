import { stato, G3, $ } from './stato.js';
import { AU } from './audio.js';

/* =====================================================================
   CONTATORE PRESTAZIONI (nascosto: tasto P)
   Uno schermo a 60 Hz chiede un'immagine ogni 1000/60 = 16,7 ms. In quel tempo devono starci fisica, audio e disegno:
   se sforano, un'immagine salta e il gioco scatta. Qui si vede chi consuma quel tempo.
   - processore: il nostro codice JavaScript, cronometrato pezzo per pezzo
   - scheda video: lavora per conto suo, DOPO aver ricevuto gli ordini. Il suo tempo non si vede col cronometro:
     lo dice lei stessa, qualche fotogramma più tardi, se il browser lo permette (EXT_disjoint_timer_query_webgl2)
   Conta la media ma anche il fotogramma peggiore: 60 fps di media con uno scatto al secondo si guidano male.
   ===================================================================== */
export const misure={ acceso:false, ultimo:null };   // ultimo = i numeri dell'ultima finestra di misura, anche per i test
const FINESTRA=500;                                 // ms tra un aggiornamento e l'altro: più breve e i numeri ballano
let da=0, prima=0, audioPrima=0, n=0, tempi=[], som={fisica:0,disegno:0,resto:0}, peggio=0, gpuS=0, gpuN=0;

function azzera(now){ da=now; n=0; tempi=[]; som={fisica:0,disegno:0,resto:0}; peggio=0; gpuS=gpuN=0; audioPrima=AU.ms||0; }

/* ---- tempo della scheda video: si apre una "domanda" prima di disegnare, si chiude dopo, la risposta arriva più tardi ---- */
let ext=null, gl=null, attesa=[], aperta=null;
export function gpuInizio(){
  if(!misure.acceso || stato.view==='2d' || !G3.ok) return;
  if(!gl){ gl=G3.R.getContext(); ext=gl.createQuery?gl.getExtension('EXT_disjoint_timer_query_webgl2'):null; }
  if(!ext || attesa.length>8) return;
  aperta=gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT,aperta);
}
export function gpuFine(){
  if(aperta){ gl.endQuery(ext.TIME_ELAPSED_EXT); attesa.push(aperta); aperta=null; }
  while(attesa.length && gl.getQueryParameter(attesa[0],gl.QUERY_RESULT_AVAILABLE)){
    const q=attesa.shift();
    if(!gl.getParameter(ext.GPU_DISJOINT_EXT)){ gpuS+=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6; gpuN++; }   // "disjoint" = misura interrotta, da buttare
    gl.deleteQuery(q); }
}

/* chiamata una volta a fotogramma: t0 inizio, t1 fine della fisica, t2 inizio e t3 fine del disegno, t4 fine di tutto */
export function misura(now,t0,t1,t2,t3,t4){
  if(!misure.acceso) return;
  const passo=now-prima; prima=now;
  if(passo>500 || !da){ azzera(now); return; }       // pagina rimasta nascosta o appena acceso: si riparte
  n++; tempi.push(passo); som.fisica+=t1-t0; som.disegno+=t3-t2; som.resto+=(t2-t1)+(t4-t3); peggio=Math.max(peggio,t4-t0);
  if(now-da<FINESTRA) return;
  const tot=tempi.reduce((a,b)=>a+b,0), audio=((AU.ms||0)-audioPrima)/n, info=G3.ok&&stato.view!=='2d'?G3.R.info.render:null;
  const u=misure.ultimo={ fps:1000*n/tot, lento:Math.max(...tempi), fisica:som.fisica/n, audio, disegno:som.disegno/n, resto:som.resto/n,
    peggio, gpu:gpuN?gpuS/gpuN:null, ordini:info?info.calls:null, triangoli:info?info.triangles:null };
  u.totale=u.fisica+u.audio+u.disegno+u.resto; azzera(now); mostra(u);
}
const ms=v=>v.toFixed(v<10?2:1).replace('.',',')+' ms';
function mostra(u){
  const righe=[['Immagini al secondo',u.fps.toFixed(0)],['Fotogramma più lento',ms(u.lento)],null,
    ['Fisica',ms(u.fisica)],['Audio',ms(u.audio)],['Disegno (ordini)',ms(u.disegno)],['Resto',ms(u.resto)],
    ['Processore, totale',ms(u.totale)],['Processore, picco',ms(u.peggio)],null,
    ['Scheda video',u.gpu!=null?ms(u.gpu):stato.view==='2d'?'solo in 3D':'non leggibile']];
  if(u.ordini!=null) righe.push(['Ordini di disegno',u.ordini],['Triangoli',Math.round(u.triangoli/1000)+' mila']);
  $('prestT').innerHTML='<b>Prestazioni</b> <small>medie a fotogramma · tasto P</small><table>'+righe.map(r=>r?`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`:'<tr class="sep"></tr>').join('')+'</table>';
}
export function mostraPrestazioni(si=!misure.acceso){
  misure.acceso=si; misure.ultimo=null; da=0; prima=performance.now();
  $('prest').hidden=!si; $('prestT').textContent='Misuro…';
}
addEventListener('keydown',e=>{
  if(e.code!=='KeyP' || e.repeat || e.metaKey || e.ctrlKey) return;
  const t=e.target; if(t.tagName==='TEXTAREA' || t.isContentEditable || (t.tagName==='INPUT' && !['range','checkbox','radio','button'].includes(t.type))) return;   // sta scrivendo
  mostraPrestazioni();
});
