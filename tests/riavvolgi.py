"""Il riavvolgimento (js/riavvolgi.js) rimette l'auto ESATTAMENTE com'era?

Uso:  .venv/bin/python tests/riavvolgi.py      (dalla cartella principale: il Python dei test sta lì)

Prova 1, sull'Originale col pilota simulato: guida 8 s e intanto si annota l'impronta di tutto lo stato a ogni passo.
  Poi riavvolge di 3 s e riguida 3 s con gli stessi comandi e lo stesso caso (i colpi dei cordoli dipendono dal tempo, non dall'ordine).
  Criterio: dopo il riavvolgimento lo stato è identico al bit a quello annotato in quell'istante, e anche i 3 s rifatti.
  Se manca qualcosa nella foto (una ruota bloccata, il cambio, il cronometro), qui salta fuori.
Prova 2: più riavvolgimenti di fila arrivano al massimo a 10 s; "riparti" cancella le foto; il cursore a 0 lo spegne;
  il tasto Q e il pulsante Y del controller (finto) funzionano: si vede la moviola (effetto video, tempo all'indietro), poi il gioco resta fermo con la scritta
  finché X (tastiera) o A (controller) non lo fa ripartire; la A tenuta premuta non tira il freno a mano finché non la lasci; il giro rifatto resta segnato.
  In prova 1 anche la moviola fotogramma per fotogramma: torna sempre indietro e arriva nello stesso punto del salto di colpo, al bit.
Prova 3, in gara con 5 avversari (e un pilota simulato al posto tuo): 25 s di corsa annotando a ogni passo l'impronta di tutte le auto,
  delle teste dei piloti e della classifica. Poi riavvolge di 3 s e rifà: tutto deve tornare identico al bit, anche le scelte degli avversari.
Prova 4: in gara, riavvolgendo dopo l'arrivo la gara torna in corsa e al secondo arrivo la classifica è la stessa.
Prova 5, nelle prove: chiude due giri, riavvolge da subito dopo il traguardo a prima. Il secondo giro deve sparire dall'elenco
  e il record tornare quello del primo; ripassando il traguardo il giro si conta UNA volta sola (prima veniva contato due volte:
  registrazione 2026-12-18_135924, 48,41 e 48,42).
Prova 6: come la 5, ma col tasto vero (la moviola fotogramma per fotogramma): stessi criteri della 5.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE
import asyncio, json
from playwright.async_api import async_playwright

PROVA = """()=>{
  const S=__sim;
  const piatto=(x,o)=>{ if(typeof x==='number') o.push(x); else if(typeof x==='boolean') o.push(x?1:0); else if(Array.isArray(x)) for(const v of x) piatto(v,o); else if(x&&typeof x==='object') for(const k of Object.keys(x).sort()) if(k!=='rec'&&k!=='riavv') piatto(x[k],o); return o; };
  const impronta=()=>{ const u=new Uint32Array(new Float64Array(piatto([S.car,S.tel,S.lap,S.lap.rec.length,S.aidT,S.trackIdx,S.simT],[])).buffer); let a=2166136261; for(const v of u) a=Math.imul(a^v,16777619); return (a>>>0).toString(16); };
  const vero=Math.random;
  /* il caso dipende solo dall'istante: così rifacendo gli stessi secondi i cordoli danno gli stessi colpi */
  const passo=()=>{ let s=1+Math.round(S.simT*240)%2147483646; Math.random=()=>{ s=s*16807%2147483647; return (s-1)/2147483646; }; try{ S.step(1/240); } finally{ Math.random=vero; } S.fotografa(); };
  const pilota=()=>{ const RL=S.RL,N=S.N,c=S.car,sp=Math.hypot(c.vx,c.vy); let bi=0,bd=1e18; for(let i=0;i<N;i++){const d=(RL[i][0]-c.x)**2+(RL[i][1]-c.y)**2; if(d<bd){bd=d;bi=i;}}
    const la=(bi+Math.round(6+sp*0.6))%N, vh=sp>2?Math.atan2(c.vy,c.vx):c.h, giro=a=>Math.atan2(Math.sin(a),Math.cos(a));
    const err=giro(Math.atan2(RL[la][1]-c.y,RL[la][0]-c.x)-vh), beta=giro(vh-c.h), st=Math.max(-1,Math.min(1,(err+beta)/(0.55/(1+sp/S.P.steerFade)))), dv=S.VPROF[(bi+3)%N]*1.08-sp;
    const I=S.input; I.left=Math.max(0,st); I.right=Math.max(0,-st); I.gas=dv>0?Math.min(1,dv*0.5):0; I.brake=dv<-0.5?Math.min(1,-dv*0.4):0; I.hand=0; };
  S.setMode('pista'); S.laps.length=0;
  const visto={}; const giri=t=>{ while(S.simT<t){ pilota(); passo(); visto[S.simT.toFixed(6)]=impronta(); } };
  /* prima: 30 s per arrivare a metà giro, veloce; poi 8 s annotati */
  giri(30); const t1=S.simT; giri(t1+8); const fine=S.simT, kmh=Math.hypot(S.car.vx,S.car.vy)*3.6;
  const tornato=S.riavvolgi(3), dopo=S.simT, uguale=visto[dopo.toFixed(6)]===impronta(), segnato=S.lap.riavv||0;
  /* riguida gli stessi 3 secondi: il pilota decide a ogni passo guardando solo lo stato dell'auto, quindi se lo stato è lo stesso fa le stesse cose */
  let diversi=0, contati=0; const ri={...visto};
  for(const k in visto) delete visto[k];
  giri(dopo+3); for(const k in visto) if(ri[k]){ contati++; if(ri[k]!==visto[k]) diversi++; }
  /* LA MOVIOLA (il tasto vero): fa vedere il nastro all'indietro fotogramma per fotogramma, ma deve arrivare nello stesso punto del salto di colpo, al bit */
  const tm=S.simT, quanto=S.avviaNastro(3); let fotogrammi=0, sempre_indietro=true, prima=S.simT;
  while(S.stato.nastro&&fotogrammi<500){ S.passoNastro(1/60); fotogrammi++; if(S.simT>prima+1e-9) sempre_indietro=false; prima=S.simT; }
  const moviola={tornato:+(tm-S.simT).toFixed(4), fotogrammi, sempre_indietro, identica:(visto[S.simT.toFixed(6)]||ri[S.simT.toFixed(6)])===impronta(), fermo:S.stato.attesa!==null, giro_segnato:S.lap.riavv||0};
  S.stato.attesa=null;
  return {secondi_guidati:+(fine-t1).toFixed(3), kmh:Math.round(kmh), tornato:+tornato.toFixed(4), stato_identico:uguale, passi_rifatti:contati, passi_diversi:diversi, giro_segnato:segnato, moviola};
}"""

ALTRE = """async()=>{
  const S=__sim, r={}, passi=s=>{ for(let i=0;i<240*s;i++){ S.input.gas=1; S.step(1/240); S.fotografa(); } };
  const tasto=c=>document.body.dispatchEvent(new KeyboardEvent('keydown',{code:c,bubbles:true,cancelable:true}));
  S.setMode('piazzale'); passi(12); const a=S.simT;
  r.tre_di_fila=[S.riavvolgi(3),S.riavvolgi(3),S.riavvolgi(3),S.riavvolgi(3)].map(x=>+x.toFixed(2)); r.in_tutto=+(a-S.simT).toFixed(2);
  passi(4); tasto('KeyR'); r.dopo_riparti=S.quanteFoto().n;
  passi(4); S.RIAVV.secondi=0; tasto('KeyQ'); r.spento_resta=S.quanteFoto().n>0; S.RIAVV.secondi=3;
  /* Q nel ciclo vero del gioco: parte la moviola (effetto video, tempo che scorre all'indietro), poi tutto aspetta finché non si preme X */
  const vede=()=>!document.getElementById('riavV').hidden, dorme=ms=>new Promise(f=>setTimeout(f,ms));
  window.__freeze=false; const t=S.simT; tasto('KeyQ'); await dorme(250);
  r.durante={effetto:document.getElementById('stage').classList.contains('nastro'), a_meta:S.simT<t-0.05&&S.simT>t-2.95, scritta:document.getElementById('riavQ').textContent, X_ignorata:(tasto('KeyX'),S.stato.nastro!==null)};
  await dorme(1200); r.tasto_Q=+(t-S.simT).toFixed(2);
  const t1=S.simT; await dorme(400); r.aspetta={fermo:S.simT===t1, effetto_finito:!document.getElementById('stage').classList.contains('nastro'), scritta:vede(), testo:document.getElementById('riavV').textContent};
  tasto('KeyQ'); await dorme(1500); r.ancora_indietro=document.getElementById('riavQ').textContent;
  tasto('KeyX'); const t3=S.simT; await dorme(400); r.dopo_X={riparte:S.simT>t3, scritta:vede()}; window.__freeze=true;
  const pad=b=>[{connected:true,id:'finto',axes:[0,0,0,0],buttons:Array.from({length:17},(_,i)=>({pressed:i===b,value:i===b?1:0}))}];
  passi(4); S.stato.attesa=null; const t2=S.simT; window.__gp=pad(3);
  await dorme(120); window.__gp=[]; await dorme(1500); r.tasto_Y=+(t2-S.simT).toFixed(2);
  /* A sul controller: fa ripartire, e finché resta premuta non tira il freno a mano (se no si ripartirebbe frenati) */
  window.__gp=pad(0); await dorme(150); r.A_pad={riparte:S.stato.attesa===null, freno_a_mano:S.pad.hand};
  window.__gp=pad(-1); await dorme(80); window.__gp=pad(0); await dorme(80); r.A_pad.dopo_rilascio_frena=S.pad.hand; window.__gp=[]; await dorme(80);
  r.pannello=document.getElementById('riavO').textContent;
  return r; }"""

GARA = """()=>{
  const S=__sim, G=S.gara;
  const piatto=(x,o)=>{ if(typeof x==='number') o.push(x); else if(typeof x==='boolean') o.push(x?1:0); else if(typeof x==='string') o.push(x.length,x.charCodeAt(0)||0); else if(Array.isArray(x)) for(const v of x) piatto(v,o); else if(x&&typeof x==='object') for(const k of Object.keys(x).sort()) if(k!=='B') piatto(x[k],o); return o; };
  const testa=T=>T&&[T.mossa,T.errore,T.m,T.L,T.lato,T.mira,T.T,T.curva,T.onda,T.chiusa,T.rit,T.libera,T.frenato,T.coda,T.da,T.punti,T.stima,T.vic,T.croce,T.ferme];
  const impronta=()=>{ const v=piatto([S.simT,G.t,G.n,G.fase,G.urti,G.finiti,G.ordine.map(A=>A.nome),...G.auto.map(A=>[A.car,A.tel,A.input,A.prog,A.giro,A.pos,A.fermo,A.mem,A.giriT,A.rimessa,A.inScia,testa(A.testa)])],[]);
    const u=new Uint32Array(new Float64Array(v).buffer); let a=2166136261; for(const w of u) a=Math.imul(a^w,16777619); return (a>>>0).toString(16); };
  const vero=Math.random;
  const passo=()=>{ let s=1+Math.round(S.simT*240)%2147483646; Math.random=()=>{ s=s*16807%2147483647; return (s-1)/2147483646; }; try{ S.passoGara(1/240); } finally{ Math.random=vero; } S.fotografa(); };
  S.setMode('pista'); S.avviaGara({avversari:5,seme:4242,anchIo:S.PILOTI[6]});
  const visto={}, chiave=()=>G.fase+(G.fase==='luci'?G.t:S.simT).toFixed(6);
  const corri=t=>{ let k=0; while((G.fase==='luci'||S.simT<t)&&k++<240*60){ passo(); visto[chiave()]=impronta(); } };
  corri(S.simT+5); const t0=S.simT; corri(t0+25);
  const prima=G.urti, tornato=S.riavvolgi(3), uguale=visto[chiave()]===impronta(), dopo=S.simT, ri={...visto};
  for(const k in visto) delete visto[k];
  corri(dopo+3); let diversi=0, contati=0; for(const k in visto) if(ri[k]){ contati++; if(ri[k]!==visto[k]) diversi++; }
  /* la moviola in gara: passa per tutte le foto degli avversari all'indietro e arriva nello stesso punto, al bit */
  let fotogrammi=0; S.avviaNastro(3); while(S.stato.nastro&&fotogrammi<500){ S.passoNastro(1/60); fotogrammi++; }
  const moviola={identica:(visto[chiave()]||ri[chiave()])===impronta(), fotogrammi, volte:S.gara.auto[0].riavv}; S.stato.attesa=null;
  const r={tornato:+tornato.toFixed(4), stato_identico:uguale, passi_rifatti:contati, passi_diversi:diversi, contatti:prima, fase:G.fase, ordine:G.ordine.map(A=>A.nome).join(' '), volte:S.gara.auto[0].riavv, moviola};
  S.fermaGara(); return r;
}"""

ARRIVO = """()=>{
  /* un giro solo: al traguardo la gara passa ad «arrivato». Riavvolgendo deve tornare in corsa, e al secondo arrivo la classifica deve contare giusto */
  /* il caso della fisica (colpi dei cordoli) dipende solo dall'istante, come in prova 1: se no il secondo arrivo può differire di un centesimo per un sasso diverso */
  const S=__sim, G=S.gara, vero=Math.random, passo=()=>{ let s=1+Math.round(S.simT*240)%2147483646; Math.random=()=>{ s=s*16807%2147483647; return (s-1)/2147483646; }; try{ S.passoGara(1/240); } finally{ Math.random=vero; } S.fotografa(); };
  S.setMode('pista'); S.avviaGara({avversari:3,giri:1,seme:77,anchIo:S.PILOTI[6]}); let k=0;
  while(G.fase!=='fine'&&k++<240*120) passo();
  const T=S.gara.auto[0], primo={fase:G.fase,arrivo:T.arrivo,finiti:G.finiti,tempo:+T.fine.toFixed(2)};
  S.riavvolgi(3); const tornata={fase:G.fase,fine:T.fine,finiti:G.finiti};
  k=0; while(G.fase!=='fine'&&k++<240*20) passo();
  const secondo={fase:G.fase,arrivo:T.arrivo,finiti:G.finiti,tempo:+T.fine.toFixed(2)};
  S.fermaGara(); return {primo,tornata,secondo};
}"""

TRAGUARDO = """()=>{
  const S=__sim, vero=Math.random;
  const pilota=()=>{ const RL=S.RL,N=S.N,c=S.car,sp=Math.hypot(c.vx,c.vy); let bi=0,bd=1e18; for(let i=0;i<N;i++){const d=(RL[i][0]-c.x)**2+(RL[i][1]-c.y)**2; if(d<bd){bd=d;bi=i;}}
    const la=(bi+Math.round(6+sp*0.6))%N, vh=sp>2?Math.atan2(c.vy,c.vx):c.h, giro=a=>Math.atan2(Math.sin(a),Math.cos(a));
    const err=giro(Math.atan2(RL[la][1]-c.y,RL[la][0]-c.x)-vh), beta=giro(vh-c.h), st=Math.max(-1,Math.min(1,(err+beta)/(0.55/(1+sp/S.P.steerFade)))), dv=S.VPROF[(bi+3)%N]*1.08-sp;
    const I=S.input; I.left=Math.max(0,st); I.right=Math.max(0,-st); I.gas=dv>0?Math.min(1,dv*0.5):0; I.brake=dv<-0.5?Math.min(1,-dv*0.4):0; I.hand=0; };
  const passo=()=>{ pilota(); S.step(1/240); S.fotografa(); };
  const finoA=(n,max)=>{ const t=S.simT; while(S.laps.length<n&&S.simT<t+max) passo(); };
  S.setMode('pista'); S.laps.length=0; S.stato.best=null;
  finoA(1,200); const best1=S.stato.best&&S.stato.best.time;
  finoA(2,200); const giri_prima=S.laps.length, best2=S.stato.best&&S.stato.best.time;
  const t=S.simT; while(S.simT<t+1) passo();
  INDIETRO; S.stato.attesa=null;
  const dopo={giri:S.laps.length, best:S.stato.best&&S.stato.best.time, giro_attivo:S.lap.active};
  const t2=S.simT; while(S.simT<t2+3) passo();      /* abbastanza per ripassare il traguardo */
  return {giri_prima, best1:best1&&+best1.toFixed(3), best2:best2&&+best2.toFixed(3), dopo_riavvolto:{...dopo,best:dopo.best&&+dopo.best.toFixed(3)},
          giri_alla_fine:S.laps.length, numeri:S.laps.map(l=>l.n), ultimo_riavvolto:S.laps[0].riavv};
}"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); ctx = await b.new_context(viewport={'width': 1280, 'height': 800})
        await ctx.add_init_script('window.__freeze=true'); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(PAGE); await pg.wait_for_function('()=>!!window.__sim'); await pg.evaluate("()=>__sim.setView('2d')")
        r1 = await pg.evaluate(PROVA); print('prova 1:', json.dumps(r1))
        r2 = await pg.evaluate(ALTRE); print('prova 2:', json.dumps(r2, ensure_ascii=False))
        r3 = await pg.evaluate(GARA); print('prova 3 (gara):', json.dumps(r3, ensure_ascii=False))
        r4 = await pg.evaluate(ARRIVO); print('prova 4 (arrivo):', json.dumps(r4, ensure_ascii=False))
        r5 = await pg.evaluate(TRAGUARDO.replace('INDIETRO', 'S.riavvolgi(3)')); print('prova 5 (traguardo):', json.dumps(r5, ensure_ascii=False))
        r6 = await pg.evaluate(TRAGUARDO.replace('INDIETRO', 'S.avviaNastro(3); for(let k=0;S.stato.nastro&&k<500;k++) S.passoNastro(1/60)')); print('prova 6 (traguardo con la moviola):', json.dumps(r6, ensure_ascii=False))
        await b.close()
    ok = (r1['stato_identico'] and r1['passi_diversi'] == 0 and r1['passi_rifatti'] > 600 and abs(r1['tornato'] - 3) < 0.02 and
          r2['tre_di_fila'][3] < 1.01 and 9.9 <= r2['in_tutto'] <= 10.01 and r1['giro_segnato'] == 1 and r2['dopo_riparti'] == 0 and r2['spento_resta'] and
          abs(r2['tasto_Q'] - 3) < 0.02 and abs(r2['tasto_Y'] - 3) < 0.02 and r2['aspetta']['fermo'] and r2['aspetta']['scritta'] and r2['aspetta']['effetto_finito'] and r2['dopo_X']['riparte'] and not r2['dopo_X']['scritta'] and
          r2['durante']['effetto'] and r2['durante']['a_meta'] and r2['durante']['X_ignorata'] and {k: r2['A_pad'][k] for k in ('riparte','freno_a_mano','dopo_rilascio_frena')} == {'riparte': True, 'freno_a_mano': 0, 'dopo_rilascio_frena': 1} and
          r1['moviola']['identica'] and r1['moviola']['sempre_indietro'] and r1['moviola']['fermo'] and abs(r1['moviola']['tornato'] - 3) < 0.02 and r1['moviola']['giro_segnato'] >= 1 and 20 <= r1['moviola']['fotogrammi'] <= 90 and r3['stato_identico'] and r3['passi_diversi'] == 0 and r3['passi_rifatti'] > 600 and abs(r3['tornato'] - 3) < 0.04 and r3['contatti'] >= 0 and r3['moviola']['identica'] and r3['volte'] == 2 and not errs and
          r4['tornata']['fase'] == 'corsa' and r4['tornata']['fine'] == 0 and r4['secondo'] == r4['primo'] and
          all(r['giri_prima'] == 2 and r['dopo_riavvolto']['giri'] == 1 and r['dopo_riavvolto']['best'] == r['best1'] and
              r['giri_alla_fine'] == 2 and r['numeri'] == [2, 1] and r['ultimo_riavvolto'] >= 1 for r in (r5, r6)))
    print('errori:', errs); print('A POSTO' if ok else 'PROBLEMA'); sys.exit(0 if ok else 1)
asyncio.run(main())
