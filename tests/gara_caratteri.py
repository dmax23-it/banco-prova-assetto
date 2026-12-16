"""I caratteri si vedono? Tante gare a griglia mescolata, 7 piloti, stessa auto: chi vince, chi attacca, chi tocca, chi sbaglia, chi si difende.

Uso:  .venv/bin/python tests/gara_caratteri.py [gare=16] [pista=originale]
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE
import asyncio
from playwright.async_api import async_playwright
GARE=int(sys.argv[1]) if len(sys.argv)>1 else 16; PISTA=sys.argv[2] if len(sys.argv)>2 else 'originale'
JS="""([gare,pista])=>{ const S=__sim,G=S.gara,R={}; if(S.pista!==pista) S.cambiaPista(pista); Object.assign(S.GARA,{avversari:6});
  for(let k=0;k<gare;k++){ S.GARA.parto=1+(k*3)%7; S.avviaGara({seme:k*13+1,giri:4,anchIo:S.PILOTI[6]}); const T={}; let n=0; while(G.auto.some(A=>!A.fine)&&n++<240*400){ S.passoGara(1/240); if(n%24===0&&G.fase!=='luci') for(const A of G.auto){ const q=A.testa.ca.nome, m=T[q]=T[q]||{n:0}; m.n++; m[A.testa.mossa]=(m[A.testa.mossa]||0)+1; } }
    for(const A of G.auto){ const q=A.testa.ca.nome, r=R[q]=R[q]||{pos:0,g:0,v:0,err:0,con:0,dif:0,att:0,giro:0}, t=T[q]; r.pos+=A.pos; r.g+=A.parte-A.pos; r.v+=A.pos===1; r.err+=A.errori; r.con+=A.contatti; r.dif+=(t.difesa||0)/t.n; r.att+=((t.interno||0)+(t.esterno||0)+(t.incrocio||0))/t.n; r.giro+=Math.min(...A.giriT); } }
  return S.PILOTI.map(p=>{ const r=R[p.nome], f=(x,d=1)=>(x/gare).toFixed(d); return `${p.nome.padEnd(6)} arrivo medio ${f(r.pos)}°  vittorie ${r.v}  posti guadagnati ${f(r.g)}  miglior giro ${f(r.giro,2)}  attacca ${f(r.att*100,0)}% del tempo  chiude la porta ${f(r.dif*100)}%  contatti ${f(r.con)}  errori ${f(r.err)}`; }); }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); g=await b.new_page(); errs=[]; g.on('pageerror',lambda e: errs.append(str(e)))
        await g.add_init_script('window.__freeze=true'); await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); await g.evaluate("()=>__sim.setView('2d')")
        for x in await g.evaluate(JS,[GARE,PISTA]): print(x)
        print('ERR',errs); await b.close()
asyncio.run(main())
