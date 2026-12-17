import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""Vibrazione: limite, ABS, ruote bloccate e cordoli devono dare segnali diversi. Controller finto che registra i comandi, gioco in tempo reale.
Poi: quanta parte di un giro vibra (se vibra sempre non dice niente)."""
import asyncio
from playwright.async_api import async_playwright
INIT = """window.__v=[]; const pp={id:'Xbox',connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0})),vibrationActuator:{playEffect:(t,o)=>{__v.push([performance.now(),o.weakMagnitude,o.strongMagnitude,o.duration,window.__sim?__sim.vibStato.tipo:'']);return Promise.resolve();},reset:()=>Promise.resolve()}}; window.__gp=[pp];"""
PROVA = """([o,i,kmh])=>{ const S=__sim,c=S.car; S.setMode('piazzale'); Object.assign(S.P,S.DEF,o); Object.assign(c,{x:0,y:0,h:0,vx:kmh/3.6,vy:0,r:0,delta:0}); __v.length=0; Object.assign(S.kb,{left:0,right:0,gas:0,brake:0,hand:0},i); }"""
GUIDA = """()=>{ const S=__sim; S.setMode('pista'); Object.assign(S.P,S.DEF); for(const k in S.kb) S.kb[k]=0; window.__t={}; window.__n=0; setInterval(()=>{ const RL=S.RL,N=S.N,c=S.car,sp=Math.hypot(c.vx,c.vy); let bi=0,bd=1e18; for(let i=0;i<N;i++){const d=(RL[i][0]-c.x)**2+(RL[i][1]-c.y)**2; if(d<bd){bd=d;bi=i;}}
 const la=(bi+Math.round(6+sp*.6))%N,vh=sp>2?Math.atan2(c.vy,c.vx):c.h,W=a=>Math.atan2(Math.sin(a),Math.cos(a)),st=Math.max(-1,Math.min(1,(W(Math.atan2(RL[la][1]-c.y,RL[la][0]-c.x)-vh)+W(vh-c.h))/(.55/(1+sp/S.P.steerFade)))),dv=S.VPROF[(bi+3)%N]*.95-sp;
 S.kb.left=Math.max(0,st); S.kb.right=Math.max(0,-st); S.kb.gas=dv>0?1:0; S.kb.brake=dv<-1?1:0; const k=S.vibStato.tipo||'niente'; __t[k]=(__t[k]||0)+1; __n++; },16); }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--use-angle=metal', '--enable-gpu', '--mute-audio']); pg = await b.new_page(); errs = []; ko = []; pg.on('pageerror', lambda e: errs.append(str(e))); await pg.add_init_script(INIT); await pg.goto(PAGE); await pg.wait_for_function('()=>!!window.__sim'); await pg.keyboard.press('Shift'); await pg.wait_for_timeout(400)
        def ok(n, v): print(('ok  ' if v else 'NO  ')+n); ko.append(n) if not v else None
        async def prova(nome, o, i, kmh, ms):
            await pg.evaluate(PROVA, [o, i, kmh]); await pg.wait_for_timeout(ms); v = [x for x in await pg.evaluate('()=>__v') if x[1] or x[2]]; v = v[2:]; d = [round(b_[0]-a[0]) for a, b_ in zip(v, v[1:])]; t = [x[4] for x in v]; n = len(v) or 1
            r = {'n': len(v), 'weak': sum(x[1] for x in v)/n, 'strong': sum(x[2] for x in v)/n, 'dura': sum(x[3] for x in v)/n, 'ogni': sum(d)/(len(d) or 1), 'tipi': {k: t.count(k) for k in set(t)}}
            print(f"{nome:26} {r['n']:3} comandi  leggero {r['weak']:.2f}  pesante {r['strong']:.2f}  dura {r['dura']:.0f} ms ogni {r['ogni']:.0f}  {r['tipi']}"); return r
        await pg.evaluate("()=>{Object.assign(__sim.VIB,{forza:1})}")
        q = await prova('dritto tranquillo', {}, {'gas': .3}, 60, 900); ok('niente vibrazione', q['n'] == 0)
        l = await prova('curva al limite', {}, {'left': .35, 'gas': .4}, 75, 1300); ok('solo ronzio leggero', l['tipi'].get('limite', 0) > .6*l['n'] and l['n'] >= 3 and l['strong'] < .1)
        a = await prova('frenata con ABS', {}, {'brake': 1}, 130, 1500); ok('ronzio acuto e continuo: motorino leggero forte, pesante fermo, nessun buco', a['tipi'].get('abs', 0) > .8*a['n'] > 5 and a['dura'] >= a['ogni'] and a['weak'] > .8 and a['strong'] < .1)
        k = await prova('ruote bloccate', {'abs': 0, 'brkP': 2}, {'brake': 1}, 130, 1500); ok('brontolio cupo e continuo: solo motorino pesante, il contrario dell\'ABS', k['tipi'].get('blocco', 0) > .8*k['n'] > 5 and k['dura'] >= k['ogni'] and k['strong'] > .6 and k['weak'] < .1)
        m = await prova('freno a mano', {}, {'hand': 1, 'left': .5}, 80, 900); ok('anche il freno a mano si sente', m['tipi'].get('blocco', 0) > 3)
        await pg.evaluate(GUIDA); await pg.wait_for_timeout(42000); t = await pg.evaluate('()=>({t:__t,n:__n})'); q = {x: round(100*y/t['n']) for x, y in t['t'].items()}; print('un giro di pista, % del tempo:', q); ok('per almeno un terzo del giro sta zitta', q.get('niente', 0) >= 33)
        print('ERR', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA SISTEMARE {ko}'); await b.close()
asyncio.run(main())
