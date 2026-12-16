/* =====================================================================
   OFFICINA DEL SUONO: la pagina. Cursori, ascolto dal vivo, grafici, esportazione.
   Non usa nessun file del gioco e il gioco non usa nessun file di qui: l'unico ponte saranno i WAV esportati.
   ===================================================================== */
import { CURSORI, PRONTE, sana } from './ricette.js';
import { creaVoce } from './motore.js';
import { creaCatena } from './effetti.js';
import { creaCampione, creaSerie, creaScoppi, scriviWav, SR } from './campione.js';
const $=id=>document.getElementById(id);
let r=sana(PRONTE['Come nel gioco']), giri=3000, gas=0.5;
let ctx=null, voce=null, catena=null, an=null, gVoce=null, gCiclo=null, gProva=null, provati=0, sorg=null, camp=null, cosa='', giro=0, provaDa=0;   // cosa = '' spento, 'motore' dal vivo, 'ciclo' il campione

/* ---- suono ---- */
async function avvia(){
  if(!ctx){
    const c=new AudioContext({sampleRate:SR});
    await c.audioWorklet.addModule(new URL('./motore.js',import.meta.url));   // funziona solo su http://localhost o https://
    if(ctx) return ctx.resume();                   // due clic veloci: il secondo trova già tutto pronto
    voce=new AudioWorkletNode(c,'officina',{numberOfInputs:0,outputChannelCount:[1]}); catena=creaCatena(c); an=c.createAnalyser(); an.fftSize=16384; an.smoothingTimeConstant=0.6;
    gVoce=c.createGain(); gCiclo=c.createGain(); gVoce.gain.value=gCiclo.gain.value=0;
    voce.connect(catena.ingresso); catena.uscita.connect(gVoce); gVoce.connect(an); gCiclo.connect(an); gProva=c.createGain(); gProva.connect(an); an.connect(c.destination); ctx=c; manda();
  }
  await ctx.resume();
}
function manda(){ if(!voce) return; voce.port.postMessage({r,giri,gas}); catena.imposta(r,gas); }
async function suona(x){
  try{ await avvia(); }catch(e){ ctx=null; $('esito').textContent='Il browser non fa partire l\'audio: '+e.message; return; }
  cosa=x; const t=ctx.currentTime;
  gVoce.gain.setTargetAtTime(x==='motore'?1:0,t,0.02); gCiclo.gain.setTargetAtTime(x==='ciclo'?1:0,t,0.02);   // sfumature: accendere di colpo fa "toc"
  if(sorg){ sorg.stop(t+0.15); sorg=null; }
  if(x==='ciclo'){ const b=ctx.createBuffer(1,camp.dati.length,SR); b.copyToChannel(camp.dati,0); sorg=ctx.createBufferSource(); sorg.buffer=b; sorg.loop=true; sorg.connect(gCiclo); sorg.start(); }
  if(x!=='motore') provaDa=0;
  if(!x) setTimeout(()=>{ if(!cosa) ctx.suspend(); },300);                     // spento davvero: niente calcoli, niente batteria
  scritte();
}
function scritte(){
  const c=cosa==='ciclo';
  $('fonte').textContent=c?`Stai ascoltando il campione: ${Math.round(camp.giri)} giri, gas ${Math.round(camp.gas*100)} %. Tocca un cursore per tornare al motore dal vivo.`:''; comandi();
  $('vai').textContent=cosa==='motore'?'■ Spegni':'Accendi'; $('vai').classList.toggle('on',cosa==='motore'); $('vai').classList.toggle('forte',!cosa);
  $('ciclo').textContent=cosa==='ciclo'?'■ Ferma il ciclo':'Ascoltalo in ciclo'; $('ciclo').classList.toggle('on',cosa==='ciclo');
  $('tira').textContent=provaDa?'■ Ferma la prova':'Accelerata di prova'; $('tira').classList.toggle('on',!!provaDa);
}
function comandi(){
  const c=cosa==='ciclo'?camp:{giri,gas,cil:r.cil};          // i numeri grandi dicono sempre ciò che stai SENTENDO
  $('nGiri').textContent=Math.round(c.giri); $('nGas').textContent=Math.round(c.gas*100); $('nNota').textContent=Math.round(c.giri/120*c.cil);
  $('oGiri').textContent=Math.round(giri); $('oGas').textContent=Math.round(gas*100)+' %';
  $('giri').value=giri; $('gas').value=gas*100; manda();
}

/* ---- accelerata: minimo, tutto gas fino a 12.000 giri, poi gas chiuso. Muove i cursori veri, così si vede cosa succede ---- */
function prova(t){
  const s=(t-provaDa)/1000, su=Math.min(1,Math.max(0,(s-1)/4.5)), giu=Math.min(1,Math.max(0,(s-6)/3));
  giri=900+(11100*Math.pow(su,0.75))*(1-Math.pow(giu,0.7)); gas=s<1||s>6?0:1;
  if(s>10){ provaDa=0; scritte(); }
  comandi();
}

/* ---- grafici ---- */
const tempo=new Float32Array(16384), freq=new Float32Array(8192);
function tela(id){ const c=$(id), k=Math.min(2,devicePixelRatio||1), w=Math.round(c.clientWidth*k), h=Math.round(c.clientHeight*k); if(c.width!==w||c.height!==h){ c.width=w; c.height=h; } const x=c.getContext('2d'); x.setTransform(k,0,0,k,0,0); x.clearRect(0,0,w,h); return [x,w/k,h/k]; }
const F0=30, F1=16000, asse=(f,w)=>Math.log(f/F0)/Math.log(F1/F0)*w;
let livello=0;
function disegna(){
  const vivo=!!cosa&&!!an, gr=cosa==='ciclo'?camp.giri:giri, cl=cosa==='ciclo'?camp.cil:r.cil; let p=0;
  if(vivo){ an.getFloatTimeDomainData(tempo); an.getFloatFrequencyData(freq); for(let i=14000;i<16384;i++) p=Math.max(p,Math.abs(tempo[i])); }
  livello=Math.max(p,livello*0.94); const db=20*Math.log10(Math.max(1e-5,livello)), alto=livello>=1;
  $('livB').style.width=Math.max(0,Math.min(100,(db+48)/48*100))+'%'; $('liv').classList.toggle('alto',alto);
  $('livT').textContent=livello<0.001?'Livello: silenzio':alto?'Troppo forte: abbassa il volume':'Livello: '+db.toFixed(0).replace('-','−')+' dB, va bene';
  let [x,w,h]=tela('onda'); x.strokeStyle='#33363c'; x.beginPath(); x.moveTo(0,h/2); x.lineTo(w,h/2); x.stroke();
  if(vivo){ const n=Math.min(8000,120/gr*SR), N=Math.min(n*2,15000); let q=0; for(let i=0;i<Math.min(n,16384-N);i++) if(tempo[i]>tempo[q]) q=i;   // parte sempre dallo scoppio più forte: il disegno sta fermo
    x.strokeStyle='#3fd0ff'; x.lineWidth=1.5; x.beginPath(); for(let i=0;i<=w;i++){ const v=tempo[Math.min(16383,Math.round(q+i/w*(N-1)))]; x.lineTo(i,h/2-Math.max(-1,Math.min(1,v))*h*0.47); } x.stroke(); }
  [x,w,h]=tela('spettro'); x.font='12px Inter,system-ui,sans-serif'; x.lineWidth=1;
  for(const [f,t] of [[50,'50'],[100,'100'],[200,'200'],[500,'500'],[1000,'1 kHz'],[2000,'2 kHz'],[5000,'5 kHz'],[10000,'10 kHz']]){ const a=Math.round(asse(f,w))+0.5; x.strokeStyle='#2a2d32'; x.beginPath(); x.moveTo(a,0); x.lineTo(a,h-20); x.stroke(); x.fillStyle='#a9a8a2'; x.textAlign='center'; x.fillText(t,a,h-6); }
  if(vivo){ const H=h-20, y=f=>H-Math.max(0,Math.min(1,(f+100)/90))*H; x.fillStyle='rgba(63,208,255,.3)'; x.strokeStyle='#3fd0ff'; x.beginPath(); x.moveTo(0,H);
    for(let i=0;i<w;i++){ const a=F0*Math.pow(F1/F0,i/w)/SR*16384, b=F0*Math.pow(F1/F0,(i+1)/w)/SR*16384; let m=-200; for(let k=Math.floor(a);k<=Math.max(Math.floor(a),Math.floor(b));k++) m=Math.max(m,freq[k]); x.lineTo(i,y(m)); } x.lineTo(w,H); x.fill(); x.stroke(); }
  else { x.fillStyle='#a9a8a2'; x.textAlign='center'; x.fillText('Premi Accendi per vedere il suono',w/2,h/2-10); }
  const s=gr/120*cl; if(s>F0){ const a=asse(s,w); x.strokeStyle='#ffd23f'; x.setLineDash([4,4]); x.beginPath(); x.moveTo(a,0); x.lineTo(a,h-20); x.stroke(); x.setLineDash([]); }
}
function ciclo(t){ if(provaDa) prova(t); if(!document.hidden&&(cosa||giro%30===0||livello>0.001)) disegna(); giro++; requestAnimationFrame(ciclo); }

const dalVivo=()=>{ if(cosa==='ciclo') suona('motore'); };           // toccare un cursore mentre gira il campione: si torna al motore, se no non sentiresti niente
/* ---- cursori delle regolazioni: nascono dall'elenco in ricette.js ---- */
const scrivi=(k,u)=>String(r[k]).replace('.',',').replace('-','−')+(u?' '+u:'');
for(const [titolo,spiega,lista] of CURSORI){
  const s=document.createElement('details'); s.open=titolo==='Motore'||innerWidth>900; s.innerHTML=`<summary><h2>${titolo}</h2></summary><p>${spiega}</p>`;   // sul telefono chiuse: la pagina sarebbe lunghissima
  for(const [k,nome,min,max,passo,u,aiuto] of lista){
    const l=document.createElement('label'); l.className='cur'; l.innerHTML=`<span>${nome}</span><output id="o_${k}"></output><input id="c_${k}" type="range" min="${min}" max="${max}" step="${passo}"><small>${aiuto}</small>`; s.append(l);
    l.querySelector('input').addEventListener('input',e=>{ r={...r,[k]:+e.target.value}; $('o_'+k).textContent=scrivi(k,u); vecchio(); ritocco(); dalVivo(); if(k==='cil') comandi(); else manda(); });
  }
  $('cursori').append(s);
}
function mostra(){ for(const [,,l] of CURSORI) for(const [k,,,,,u] of l){ $('c_'+k).value=r[k]; $('o_'+k).textContent=scrivi(k,u); } comandi(); }

/* ---- suoni pronti e salvati ---- */
const CHIAVE='officina-suono-1'; let miei={}; try{ miei=JSON.parse(localStorage.getItem(CHIAVE))||{}; }catch(_){ }
const conserva=()=>{ try{ localStorage.setItem(CHIAVE,JSON.stringify(miei)); return true; }catch(_){ return false; } };
function elenco(sel){
  const g=(t,nomi,p)=>{ if(!nomi.length) return; const o=document.createElement('optgroup'); o.label=t; for(const n of nomi) o.append(new Option(n,p+n)); $('scelta').append(o); };
  $('scelta').replaceChildren(); g('Pronti',Object.keys(PRONTE),'p:'); g('I miei',Object.keys(miei),'m:'); $('scelta').value=sel; scelto();
}
/* appena tocchi un cursore il suono non è più quello scelto: il menu lo deve dire */
function ritocco(){ if($('scelta').value==='x:') return; $('scelta').prepend(new Option('Modificato, non salvato','x:')); $('scelta').value='x:'; $('togli').disabled=true; }
function scelto(){ const v=$('scelta').value, mio=v.startsWith('m:'); $('togli').disabled=!mio; $('nome').value=mio?v.slice(2):''; }
$('scelta').onchange=()=>{ const v=$('scelta').value, n=v.slice(2); if(v==='x:') return; r=sana(v[0]==='m'?miei[n]:PRONTE[n]); $('scelta').querySelector('[value="x:"]')?.remove(); scelto(); vecchio(); dalVivo(); mostra(); };
$('salva').onclick=()=>{ const n=$('nome').value.trim(); if(!n){ $('ricM').textContent='Scrivi prima un nome.'; $('nome').focus(); return; } const c=Object.hasOwn(miei,n); miei={...miei,[n]:r}; $('ricM').textContent=conserva()?`«${n}» ${c?'aggiornato':'salvato'} in questo browser.`:'Il browser non permette di salvare.'; elenco('m:'+n); };
$('togli').onclick=()=>{ const n=$('scelta').value.slice(2); if(!confirm(`Eliminare «${n}»?`)) return; delete miei[n]; conserva(); $('ricM').textContent=`«${n}» eliminato. I cursori restano come sono.`; elenco('p:Come nel gioco'); ritocco(); };

/* ---- esportazione ---- */
function vecchio(){ if(camp&&!camp.vecchio){ camp.vecchio=true; $('esito').textContent+=' Hai cambiato qualcosa: per sentirlo nel file crealo di nuovo.'; }
  if(serie&&!serie.vecchia){ serie.vecchia=true; $('serM').textContent+=' Hai cambiato qualcosa: creala di nuovo.'; } }
$('crea').onclick=async()=>{
  $('crea').disabled=true; $('esito').textContent='Calcolo…'; await new Promise(f=>setTimeout(f,30));    // un attimo perché la scritta compaia
  try{ const c=await creaCampione(r,Math.round(giri),gas,+$('durata').value); camp={...c,cil:r.cil};
    $('esito').textContent=`Pronto: ${(c.dati.length/SR).toFixed(2).replace('.',',')} s, ${c.cicli} cicli a ${Math.round(c.giri)} giri, gas ${Math.round(gas*100)} %.`+(c.scala<1?' Era troppo forte: l\'ho abbassato per non tagliare le creste.':'');
    $('ciclo').disabled=$('scarica').disabled=false; if(cosa==='ciclo') suona('ciclo');
  }catch(e){ $('esito').textContent='Non riesco a creare il campione: '+e.message; }
  $('crea').disabled=false;
};
$('ciclo').onclick=()=>suona(cosa==='ciclo'?'':'ciclo');
function scaricaFile(blob,nome){ const a=document.createElement('a'), u=URL.createObjectURL(blob); a.href=u; a.download=nome; a.click(); setTimeout(()=>URL.revokeObjectURL(u),5000); }
$('scarica').onclick=()=>scaricaFile(scriviWav(camp.dati),`motore_${camp.cil}cil_${Math.round(camp.giri)}giri_gas${Math.round(camp.gas*100)}.wav`);
/* sequenza di prova: una manciata di scoppi a caso, come rilasciando il gas */
$('scoppi').onclick=async()=>{ $('scoppi').disabled=true;
  try{ await avvia(); const l=await creaScoppi(r); let t=ctx.currentTime+0.05; gProva.gain.setValueAtTime(0.5,t);
    for(let i=0;i<14;i++){ const k=Math.floor(Math.random()*l.length), b=ctx.createBuffer(1,l[k].length,SR), s=ctx.createBufferSource(), g=ctx.createGain(); b.copyToChannel(l[k],0); s.buffer=b; g.gain.value=1-0.09*k; s.playbackRate.value=0.94+Math.random()*0.12; s.connect(g).connect(gProva); s.start(t); t+=0.03+Math.random()**2*0.35; }
    provati++; setTimeout(()=>{ if(!cosa) ctx.suspend(); $('scoppi').disabled=false; },(t-ctx.currentTime)*1000+600);
  }catch(e){ $('serM').textContent='Non riesco a far sentire gli scoppi: '+e.message; $('scoppi').disabled=false; } };
let serie=null;
$('serie').onclick=async()=>{
  const mia=r, v=$('scelta').value, nome=v==='x:'?($('nome').value.trim()||'Suono senza nome'):v.slice(2); $('serie').disabled=$('serieG').disabled=true; serie=null;
  try{ serie=await creaSerie(r,nome,1,(i,n)=>{ $('serM').textContent=`Calcolo il campione ${i} di ${n}…`; });
    $('serM').textContent=`Pronta: «${nome}», ${serie.pezzi.length} campioni, ${(serie.file.size/1e6).toFixed(1).replace('.',',')} MB.`; $('serieG').disabled=false; if(r!==mia) vecchio();   // cursore toccato mentre calcolava: la serie è del suono di prima
  }catch(e){ $('serM').textContent='Non riesco a creare la serie: '+e.message; }
  $('serie').disabled=false;
};
$('serieG').onclick=()=>scaricaFile(serie.file,'serie_'+serie.info.nome.toLowerCase().replace(/[^a-z0-9]+/g,'_')+'.wav');

/* ---- comandi ---- */
const aMano=()=>{ if(provaDa){ provaDa=0; scritte(); } dalVivo(); };
$('giri').oninput=e=>{ aMano(); giri=+e.target.value; comandi(); }; $('gas').oninput=e=>{ aMano(); gas=e.target.value/100; comandi(); };
$('vai').onclick=()=>suona(cosa==='motore'?'':'motore');
$('tira').onclick=async()=>{ if(provaDa){ provaDa=0; scritte(); return; } await suona('motore'); if(cosa==='motore'){ provaDa=performance.now(); scritte(); } };
addEventListener('keydown',e=>{ if(e.code==='Space'&&!e.target.closest?.('button,select,input[type=text]')){ e.preventDefault(); $('vai').click(); } });
elenco('p:Come nel gioco'); mostra(); requestAnimationFrame(ciclo);
window.__officina={ creaVoce, creaCampione, creaSerie, creaScoppi, scriviWav, PRONTE, CURSORI, sana, get stato(){ return {r,giri,gas,cosa,livello,camp}; } };   // porta per i test
