import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE
"""I cordoli che si VEDONO nella vista 3D (forme di js/bordi.js) sono quelli che si SENTONO (mappa del terreno in js/pista.js)? Su tutte le piste.
- manca = punti della mappa che per la fisica sono cordolo ma senza forma sopra. Escluso il contorno: la mappa ha un punto ogni mezzo metro, quindi lì mezzo metro di dubbio c'è sempre
- avanza = pezzi di forma dove né lì né a mezzo metro la fisica ha cordolo (o riga, cioè asfalto, ghiaccio, terra, acqua, pavé)
- stacco = di quanti millimetri i punti delle forme sono lontani dai triangoli del terreno che hanno sotto: deve fare zero, se no sfarfallano
- sopra = triangoli di cordoli e righe accavallati tra loro, stessa ragione (contati per campione)
Uso: .venv/bin/python tests/bordi_3d.py"""
import asyncio
from playwright.async_api import async_playwright
JS = """async k=>{ const P=await import('./js/pista.js'), S=__sim, G=S.G3; S.cambiaPista(k); const {MW,MH,TMAP,MPX,minX,maxY,KERB,HALF,GRASS,GRAVEL,WALL}=P, quanti=new Uint8Array(MW*MH), t0=performance.now();
  let avanza=0, pezzi=0, tri=0, vert=0, stacco=0, doppi=0; const T=(x,y)=>x<0||y<0||x>=MW||y>=MH?WALL:TMAP[y*MW+x], pos=[];
  for(const m of G.bordi.children){ const p=m.geometry.attributes.position.array, ix=m.geometry.index.array; tri+=ix.length/3; vert+=p.length/3; pos.push(p);
    for(let i=0;i<ix.length;i+=3){ const q=[0,1,2].map(n=>[(p[3*ix[i+n]]-minX)*MPX,(maxY+p[3*ix[i+n]+2])*MPX]), [A,B,C]=q, ar=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);
      const x0=Math.ceil(Math.min(A[0],B[0],C[0])-.5), x1=Math.max(A[0],B[0],C[0])-.5, y0=Math.ceil(Math.min(A[1],B[1],C[1])-.5), y1=Math.max(A[1],B[1],C[1])-.5;
      for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ const u=x+.5, v=y+.5, w=(a,b)=>((b[0]-a[0])*(v-a[1])-(b[1]-a[1])*(u-a[0]))/ar; if(w(A,B)>1e-6&&w(B,C)>1e-6&&w(C,A)>1e-6) quanti[y*MW+x]++; }
      if(Math.abs(ar)<.01) continue; pezzi++; const cx=Math.floor((A[0]+B[0]+C[0])/3), cy=Math.floor((A[1]+B[1]+C[1])/3); let ok=false; for(const a of [-1,0,1]) for(const b of [-1,0,1]){ const t=T(cx+a,cy+b); if(t!==GRASS&&t!==GRAVEL&&t!==WALL) ok=true; } if(!ok) avanza++; } }
  let cord=0, manca=0; for(let y=1;y<MH-1;y++) for(let x=1;x<MW-1;x++){ if(quanti[y*MW+x]>1) doppi++; if(T(x,y)!==KERB) continue; cord++; if(quanti[y*MW+x]) continue; let dentro=true; for(const a of [-1,0,1]) for(const b of [-1,0,1]) if(T(x+a,y+b)!==KERB) dentro=false; if(dentro) manca++; }
  /* altezza del terreno disegnato sotto un campione di punti: raggio verticale contro i triangoli veri */
  const R=new G.T.Raycaster(), o=new G.T.Vector3(), giu=new G.T.Vector3(0,-1,0); G.ground.updateMatrixWorld(true); const pezziT=[]; G.ground.traverse(m=>{ if(m.isMesh) pezziT.push(m); });
  for(const p of pos) for(let n=0;n<4;n++){ const i=3*Math.floor(p.length/3*(n+.5)/4); R.set(o.set(p[i],p[i+1]+50,p[i+2]),giu); const h=R.intersectObjects(pezziT,false)[0]; if(h) stacco=Math.max(stacco,Math.abs(h.point.y-p[i+1])); }
  return {cord,manca,avanza,pezzi,tri,vert,zone:G.bordi.children.length,stacco:+(stacco*1000).toFixed(2),doppi,gomme:G.barriere.children.at(-1).count}; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio']); errs = []; ko = []
        g = await b.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); await g.add_init_script('window.__freeze=true'); await g.goto(PAGE); await g.wait_for_function('()=>!!window.__sim'); await g.evaluate("()=>__sim.setView('ibrida')"); await g.wait_for_timeout(300)
        for k in await g.evaluate("async()=>Object.keys((await import('./js/piste.js')).PISTE)"):
            r = await g.evaluate(JS, k); ok = r['cord'] > 0 and r['manca'] == 0 and r['avanza'] == 0 and r['stacco'] < 1 and r['doppi'] == 0
            print('ok ' if ok else 'NO ', f"{k:11}", ' '.join(f'{a} {v}' for a, v in r.items()), flush=True); ko += [] if ok else [k]
        print('ERR', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA SISTEMARE {ko}'); await b.close()
asyncio.run(main())
