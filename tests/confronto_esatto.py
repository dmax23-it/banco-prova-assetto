"""Due versioni del gioco hanno la STESSA fisica, bit per bit? Per le riscritture che non devono cambiare nulla.

Uso:  .venv/bin/python tests/confronto_esatto.py <cartella versione A> [<cartella versione B>]     (B: questo progetto)
      con BANCO_PISTA=dune (o un'altra) le prove di guida si fanno su quella pista

Il caso è reso ripetibile SOLO dentro step(), cioè nella fisica (i colpi dei cordoli): durante ogni passo Math.random
parte da un seme fisso, fuori torna quello vero. Audio, scintille e disegno restano casuali come nel gioco: li giudicano
audio_clic.py e gli screenshot. Criterio: ogni numero dello stato dell'auto, a ogni passo, uguale fino all'ultimo bit
(si confrontano i 64 bit del numero, non il valore arrotondato).
In più controlla ciò che non dipende dal caso: pista, traiettoria, cursori, tasti e window.__freeze.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import servi, ROOT
import asyncio, json
from playwright.async_api import async_playwright
PISTA = os.environ.get('BANCO_PISTA')                                   # facoltativo: confronta su un'altra pista invece dell'Originale (es. BANCO_PISTA=dune)

AIUTI = """()=>{
  /* impronta dei bit: raccoglie tutti i numeri (in ordine) e ne fa un riassunto a 2x32 bit */
  const piatto=(x,o)=>{ if(typeof x==='number') o.push(x); else if(typeof x==='boolean') o.push(x?1:0); else if(x&&typeof x==='object') for(const k of Object.keys(x).sort()) piatto(x[k],o); return o; };
  window.__Impronta=class{ constructor(){this.a=2166136261;this.b=5381;this.n=0;}
    metti(x){ const u=new Uint32Array(new Float64Array(piatto(x,[])).buffer); for(const v of u){ this.a=Math.imul(this.a^v,16777619); this.b=(Math.imul(this.b,33)+v)|0; this.n++; } return this; }
    get testo(){ return (this.a>>>0).toString(16)+'-'+(this.b>>>0).toString(16)+' ('+this.n/2+' numeri)'; } };
  const vero=Math.random; let seme=1; window.__seme=s=>{seme=s;}; window.__estratti=0;
  const finto=()=>{ window.__estratti++; seme=(seme*16807)%2147483647; return (seme-1)/2147483646; };
  window.__passo=()=>{ Math.random=finto; try{ __sim.step(1/240); } finally{ Math.random=vero; } };
  window.__pilota=(fr,lato)=>{ const S=__sim,RL=S.RL,N=S.N,c=S.car,sp=Math.hypot(c.vx,c.vy);
    let bi=0,bd=1e18; for(let i=0;i<N;i++){const d=(RL[i][0]-c.x)**2+(RL[i][1]-c.y)**2; if(d<bd){bd=d;bi=i;}}
    const la=(bi+Math.round(6+sp*0.6))%N, t=S.TAN[la], vh=sp>2?Math.atan2(c.vy,c.vx):c.h, giro=a=>Math.atan2(Math.sin(a),Math.cos(a));
    const err=giro(Math.atan2(RL[la][1]+t[0]*lato-c.y,RL[la][0]-t[1]*lato-c.x)-vh), beta=giro(vh-c.h);
    const st=Math.max(-1,Math.min(1,(err+beta)/(0.55/(1+sp/S.P.steerFade)))), dv=S.VPROF[(bi+3)%N]*fr-sp;
    const I=S.input; I.left=Math.max(0,st); I.right=Math.max(0,-st); I.gas=dv>0?Math.min(1,dv*0.5):0; I.brake=dv<-0.5?Math.min(1,-dv*0.4):0; I.hand=0; };
  window.__prova=(modo,secondi,comandi)=>{ const S=__sim, h=new __Impronta(), sup={}; S.setMode(modo); S.laps.length=0; __seme(777); __estratti=0;
    const t0=S.simT; let maxG=0;
    for(let n=0;n<240*secondi;n++){ if(n%4===0) comandi(n/240); __passo();
      h.metti([S.car,S.tel,S.lap,S.aidT,S.EV.bump,S.EV.bumpT,S.EV.floor,S.EV.floorT,S.EV.floorSide,S.trackIdx,S.simT]); for(const o of S.tel.out) sup[o.terr]=(sup[o.terr]||0)+1;
      maxG=Math.max(maxG,(S.tel.FzF+S.tel.FzR)/(S.P.mass*9.81)); }
    for(const k in S.input) S.input[k]=0;
    return {bit:h.testo, x:S.car.x, y:S.car.y, casuali:__estratti, superfici:sup, maxG, giri:S.laps.map(l=>[l.time,l.valid])}; };
}"""

async def prova(b, url, cartella):
    out, errs = {}, []
    ctx = await b.new_context(viewport={'width': 1280, 'height': 800})
    async def rete(r):
        u = r.request.url
        if u.startswith(url): await r.continue_()
        elif 'three' in u: await r.fulfill(path=os.path.join(cartella, 'vendor', 'three.min.js'), content_type='application/javascript')   # versioni vecchie: Three.js veniva da internet
        else: await r.abort()
    await ctx.route('**/*', rete); await ctx.add_init_script('window.__freeze=true')
    pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(url + 'index.html'); await pg.wait_for_function('()=>!!window.__sim'); await pg.evaluate(AIUTI)
    await pg.evaluate("()=>__sim.setView('2d')")
    if PISTA: await pg.evaluate("p=>__sim.cambiaPista(p)", PISTA)
    out['avvio'] = await pg.evaluate("""()=>{ const S=__sim; return {P:S.P, simT:S.simT, porta:Object.keys(S).sort(),
        pista:new __Impronta().metti([S.CL,S.TAN,S.RL,S.VPROF,S.JMP,S.BOARDS]).testo, pannello:document.getElementById('panel').innerHTML}; }""")
    for car in ['classica', 'corta', 'lunga']:
        for stile in ['Arcade', 'Simulazione']:
            await pg.locator(f'#carS button[data-c="{car}"]').dispatch_event('click'); await pg.locator(f'#styleS button[data-st="{stile}"]').dispatch_event('click')
            for nome, fr, lato in [('pulito', 1.0, 0), ('cordoli', 1.05, 3.5), ('fuori pista', 1.5, 0)]:
                out[f'fisica {car} {stile} {nome}'] = await pg.evaluate("([fr,lato])=>__prova('pista',80,()=>__pilota(fr,lato))", [fr, lato])
            out[f'fisica {car} {stile} piazzale'] = await pg.evaluate("""()=>__prova('piazzale',20,t=>{ const I=__sim.input; I.gas=t%5<4?1:0; I.brake=t%5>4.2?1:0;
                I.left=Math.max(0,Math.sin(t)); I.right=Math.max(0,-Math.sin(t)); I.hand=t%7>6.5?1:0; })""")
    out['cursori'] = await pg.evaluate("""()=>[...document.querySelectorAll('input[type=range][id^="s_"]')].sort((a,b)=>a.id<b.id?-1:1).map(e=>{ e.value=+e.min+(e.max-e.min)*0.37;
        e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change',{bubbles:true})); return [e.id,e.value,document.getElementById('o_'+e.id.slice(2)).textContent,JSON.stringify(__sim.P),new __Impronta().metti(__sim.VPROF).testo]; })""")
    out['tasti'] = await pg.evaluate("""()=>{ const S=__sim,r=[], tasto=(t,c)=>document.body.dispatchEvent(new KeyboardEvent(t,{code:c,bubbles:true,cancelable:true}));
        for(const c of ['ArrowUp','KeyW','ArrowDown','KeyS','ArrowLeft','KeyA','ArrowRight','KeyD','Space']){ tasto('keydown',c); r.push([c,{...S.kb}]); tasto('keyup',c); }
        for(let i=0;i<2;i++){ tasto('keydown','KeyT'); r.push(document.getElementById('tel').className); }
        tasto('keydown','KeyR'); r.push([S.car.x,S.car.y,S.lap.active]); return r; }""")
    # __freeze: acceso ferma il tempo della simulazione, spento lo fa ripartire
    async def avanza(v):
        a = await pg.evaluate('v=>{window.__freeze=v; return __sim.simT}', v); await pg.wait_for_timeout(400)
        return await pg.evaluate('()=>__sim.simT') > a
    out['__freeze'] = {'libero avanza': await avanza(False), 'fermo avanza': await avanza(True)}
    out['errori'] = errs; await ctx.close()
    return out

async def main():
    A = sys.argv[1]; B = sys.argv[2] if len(sys.argv) > 2 else ROOT
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ra = await prova(b, servi(A), A); rb = await prova(b, servi(B), B); await b.close()
    diversi = 0
    for k in ra:
        ok = json.dumps(ra[k], sort_keys=True) == json.dumps(rb[k], sort_keys=True); diversi += not ok
        v = ra[k]
        extra = f" {v['bit']}  giri {[round(g[0],2) for g in v['giri']]}  colpi casuali {v['casuali']}  max {v['maxG']:.1f} g" if k.startswith('fisica') else v if k in ('__freeze', 'errori') else ''
        print('uguale ' if ok else 'DIVERSO', k, extra)
        if not ok: print('   A:', json.dumps(ra[k])[:500]); print('   B:', json.dumps(rb[k])[:500])
    print('RISULTATO:', 'IDENTICHE AL BIT' if not diversi else f'{diversi} differenze'); sys.exit(1 if diversi else 0)
asyncio.run(main())
