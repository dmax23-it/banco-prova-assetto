"""Situazioni difficili per i piloti: un'auto ferma in traiettoria, una lenta davanti, il più veloce che parte ultimo, duello a due.

Uso:  .venv/bin/python tests/gara_casi.py [semi=6]      per un confronto serio tra due versioni: almeno 20, una gara sola è quasi rumore
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE
import asyncio
SEMI=int(sys.argv[1]) if len(sys.argv)>1 else 6
from playwright.async_api import async_playwright
JS="""quanti=>{ const S=__sim, out=[], G=S.gara, N=()=>S.N, corri=(sec,ogni)=>{ for(let n=0;n<sec*240;n++){ S.passoGara(1/240); if(ogni) ogni(n); } };
  const pil=(o)=>({...S.PILOTI[6],...o}), forti=()=>G.tocchi.filter(t=>t.v>3).length;
  const med=a=>a.reduce((x,y)=>x+y,0)/a.length, SEMI=Array.from({length:quanti},(_,k)=>k+1), err=a=>Math.sqrt(a.reduce((x,y)=>x+(y-med(a))**2,0)/Math.max(1,a.length-1)/a.length);
  /* 1: tu fermo in traiettoria per 60 secondi: ti evitano? */
  for(const pista of ['originale','dossi']){ S.cambiaPista(pista); const u=[],f=[],r=[],g=[]; for(const dove of [.2,.35,.5,.65,.75,.9]){ S.GARA.parto=6; S.avviaGara({seme:4,giri:9}); corri(4.81); const T=G.auto[0], i=Math.round(N()*dove)%N(), q=(i+3)%N(); T.car.x=S.RL[i][0]; T.car.y=S.RL[i][1]; T.car.h=Math.atan2(S.RL[q][1]-S.RL[i][1],S.RL[q][0]-S.RL[i][0]); corri(90); u.push(G.urti); f.push(forti()); r.push(med(G.auto.slice(1).map(A=>A.rimessa))*5); g.push(med(G.auto.slice(1).map(A=>A.prog/N()))); }
    out.push(`auto ferma in traiettoria, ${pista}, 6 punti × 90 s: urti ${med(u).toFixed(1)} (forti ${med(f).toFixed(1)}), rimesse ${med(r).toFixed(1)}, giri fatti ${med(g).toFixed(2)}`); }
  /* 2: tu molto più lento, partendo primo: dopo quanto ti hanno passato tutti? */
  for(const p of ['originale','dossi','parabolica']){ S.cambiaPista(p); S.GARA.parto=1; const T=[],u=[],f=[]; for(const seme of p==='parabolica'?[1,2]:SEMI){ S.avviaGara({seme,giri:9,anchIo:pil({nome:'Lento',velocita:-1})}); let quando=0; const L=p==='parabolica'?180:100; for(let n=0;n<L*240&&!quando;n++){ S.passoGara(1/240); if(G.auto[0].pos===6) quando=G.t; } T.push(quando||L); u.push(G.urti); f.push(forti()); } out.push(`lento davanti, ${p}: passato da tutti dopo ${med(T).toFixed(0)} s (${T.map(x=>x.toFixed(0)).join(' ')}), urti ${med(u).toFixed(1)} (forti ${med(f).toFixed(1)})`); }
  /* 3: il più veloce parte ultimo, 5 giri */
  for(const p of ['originale','dossi']){ S.cambiaPista(p); S.GARA.parto=6; const a=[],u=[],f=[],r=[],cambi=[],e=[]; for(const seme of SEMI){ S.avviaGara({seme,giri:5,anchIo:pil({nome:'Asso',velocita:1,aggressivita:.8,precisione:.95,freddezza:1})}); let n=0; while(G.auto.some(A=>!A.fine)&&n++<240*400) S.passoGara(1/240); a.push(G.auto[0].pos); u.push(G.urti); f.push(forti()); r.push(med(G.auto.map(A=>A.rimessa))*6); cambi.push(med(G.auto.map(A=>Math.abs(A.pos-A.parte)))); e.push(G.auto[5]&&Math.max(...G.auto.map(A=>A.fine))-Math.min(...G.auto.map(A=>A.fine))); }
    out.push(`l'asso da ultimo, ${p}, 5 giri: arriva in media ${med(a).toFixed(1)} ± ${err(a).toFixed(1)}° (${a.join(' ')}), posti cambiati a testa ${med(cambi).toFixed(1)}, urti ${med(u).toFixed(1)} (forti ${med(f).toFixed(1)}), rimesse ${med(r).toFixed(1)}, dal primo all'ultimo ${med(e).toFixed(1)} s`); }
  /* 4: duello. L'asso insegue un pilota solo, più lento di circa un secondo a giro, che non difende o che difende tanto: in 5 giri lo passa? È la misura meno rumorosa della bravura a sorpassare */
  S.GARA.avversari=1; S.GARA.parto=2; for(const p of ['originale','dossi','parabolica']){ S.cambiaPista(p); for(const difesa of [.1,1]){ const T=[],u=[]; for(const seme of SEMI){ S.avviaGara({seme,giri:5,anchIo:pil({nome:'Asso',velocita:1,aggressivita:.8,precisione:.95,freddezza:1})}); const [A,B]=G.auto; B.testa.ca={...B.testa.ca,velocita:.5,aggressivita:.5,difesa};
      const c={...A.car}; let t=0,n=0; while(!A.fine&&n++<240*700){ S.passoGara(1/240); if(G.fase==='corsa'&&G.t<1.6) Object.assign(A.car,c); if(B.prog>A.prog) t=0; else if(!t&&A.prog-B.prog>5) t=G.t; } T.push(t); u.push(G.urti); }
      const si=T.filter(x=>x); out.push(`duello, ${p}, davanti uno con difesa ${difesa}: passato ${si.length} volte su ${T.length}${si.length?', in media dopo '+med(si).toFixed(0)+' s':''}, urti ${med(u).toFixed(1)}`); } }
  S.GARA.avversari=5; S.GARA.parto=6; S.fermaGara(); return out; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); g=await b.new_page(); errs=[]; g.on('pageerror',lambda e: errs.append(str(e)))
        await g.add_init_script('window.__freeze=true'); await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); await g.evaluate("()=>__sim.setView('2d')")
        for x in await g.evaluate(JS,SEMI): print(x)
        print('ERR',errs); await b.close()
asyncio.run(main())
