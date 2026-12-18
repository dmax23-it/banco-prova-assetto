"""Gare intere senza grafica, molto più in fretta del tempo reale: i piloti guidano bene? Si sorpassano? Finiscono?

Uso:  .venv/bin/python tests/gara_simulata.py [gare=3] [pista=originale] [giri=3] [auto=uguali|miste|<modello>] [nome=valore ...]
      nome=valore cambia una scelta di GARA (es. bravura=0.95 avversari=7)
      <modello> (classica, generale, porchetta…): tutti con quell'auto, come scegliendola nel pannello e poi «auto uguali»
«Uscite» = quante volte un'auto passa da dentro la pista a fuori (baricentro oltre il bordo di 1,6 m, quindi ruote nel prato), contate 10 volte al secondo
Al posto tuo guida Vera. Ogni gara ha il suo seme: rifacendola viene uguale, tranne i colpi a caso dei cordoli.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE
import asyncio
from playwright.async_api import async_playwright
pos=[a for a in sys.argv[1:] if '=' not in a]; opz={k:float(v) for k,v in (a.split('=') for a in sys.argv[1:] if '=' in a)}
GARE=int(pos[0]) if pos else 3; PISTA=pos[1] if len(pos)>1 else 'originale'; GIRI=int(pos[2]) if len(pos)>2 else 3; AUTO=pos[3] if len(pos)>3 else 'uguali'
JS="""([pista,giri,auto,seme,opz])=>{ if(auto!=='uguali'&&auto!=='miste'){ document.querySelector(`#carS button[data-c="${auto}"]`).dispatchEvent(new Event('click',{bubbles:true})); auto='uguali'; } const S=__sim; if(S.pista!==pista) S.cambiaPista(pista); S.setMode('pista'); Object.assign(S.GARA,opz);
  S.avviaGara({seme,giri,auto,anchIo:{...S.PILOTI[6],nome:'Vera'}}); const G=S.gara, N=S.N, t0=performance.now(); let n=0, nan=false, fuori=0, sorpassi=0, prima=null, gmax=0; const fu={}, usc={}, eraF={}, mosse={}, err={};
  const lim=240*(giri*N/18+60);
  while(n<lim&&G.auto.some(A=>!A.fine)){ S.passoGara(1/240); n++;
    if(n%24===0&&G.fase!=='luci'){ for(const A of G.auto){ if(!isFinite(A.car.x+A.car.zb)) nan=true; if(A.ora){ const f=Math.abs(A.ora.lat)>S.HALF+1.6; if(f){ fu[A.nome]=(fu[A.nome]||0)+.1; if(!eraF[A.nome]) usc[A.nome]=(usc[A.nome]||0)+1; } eraF[A.nome]=f; } if(A.testa) mosse[A.testa.mossa]=(mosse[A.testa.mossa]||0)+1; }
      const o=G.ordine.map(A=>A.nome); if(prima&&G.t>5) for(let i=0;i<o.length;i++) for(let j=i+1;j<o.length;j++) if(prima.indexOf(o[i])>prima.indexOf(o[j])) sorpassi++; prima=o; } }
  const ms=performance.now()-t0, tot=Object.values(mosse).reduce((a,b)=>a+b,0);
  return {nan,uscite:Object.values(usc).reduce((a,b)=>a+b,0),sorpassi,urti:G.urti,forti:G.tocchi.filter(t=>t.v>3).length,us:+(ms*1000/n).toFixed(1),veloce:Math.round(n/240/(ms/1000)),s:Math.round(n/240),mosse:Object.fromEntries(Object.entries(mosse).map(([k,v])=>[k,Math.round(v/tot*100)+'%'])),
    ordine:G.ordine.map(A=>`${A.pos}. ${A.nome==='Tu'?'Vera(tu)':A.nome} da ${A.parte}° ${A.fine?A.fine.toFixed(1)+'s':'NON FINITA giro '+A.giro} giri ${A.giriT.map(x=>x.toFixed(1)).join('/')} errori ${A.errori} contatti ${A.contatti} rimessa ${A.rimessa} uscite ${usc[A.nome]||0} fuori ${(fu[A.nome]||0).toFixed(1)}s`)}; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); g=await b.new_page(); errs=[]; g.on('pageerror',lambda e: errs.append(str(e)))
        await g.add_init_script('window.__freeze=true'); await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim')
        await g.evaluate("()=>__sim.setView('2d')"); male=0
        for k in range(GARE):
            r=await g.evaluate(JS,[PISTA,GIRI,AUTO,k+1,opz]); ok=not r['nan'] and not any('NON FINITA' in x for x in r['ordine']); male+=not ok
            print(f"gara {k+1} {'ok' if ok else 'NO'}: {r['s']} s simulati, {r['veloce']}× il tempo reale ({r['us']} µs a passo), uscite {r['uscite']}, sorpassi {r['sorpassi']}, urti {r['urti']} (forti {r['forti']}), mosse {r['mosse']}")
            for x in r['ordine']: print('   ',x)
        print('ERR',errs); print('RISULTATO:','A POSTO' if not male and not errs else f'{male} gare con problemi'); await b.close()
asyncio.run(main())
