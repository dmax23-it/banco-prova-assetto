import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""Dove va il tempo di un fotogramma su un telefono: schermo da iPhone Pro Max, processore rallentato (di serie 6 volte), auto che guida da sola in tempo reale.
Scenari: guida normale e derapata col fumo. Non è un iPhone: serve a trovare cosa pesa e a confrontare prima e dopo.   uso: telefono_fluido.py [rallentamento]"""
import asyncio, json
from playwright.async_api import async_playwright
GUIDA = """(fumo)=>{ const S=__sim; S.setMode('pista'); clearInterval(window.__iv); window.__iv=setInterval(()=>{ const RL=S.RL,N=S.N,c=S.car,sp=Math.hypot(c.vx,c.vy); const bi=S.trackIdx,la=(bi+Math.round(6+sp*.6))%N,vh=sp>2?Math.atan2(c.vy,c.vx):c.h,W=a=>Math.atan2(Math.sin(a),Math.cos(a)),st=Math.max(-1,Math.min(1,(W(Math.atan2(RL[la][1]-c.y,RL[la][0]-c.x)-vh)+W(vh-c.h))/(.55/(1+sp/S.P.steerFade)))),dv=S.VPROF[(bi+3)%N]*.9-sp;
  S.kb.left=Math.max(0,st); S.kb.right=Math.max(0,-st); S.kb.gas=dv>0?1:0; S.kb.brake=dv<-1?1:0; if(fumo) S.tel.out.forEach(w=>{w.kW=60}); },33); }"""
CONTA = """async ms=>{ const t=[]; let p=performance.now(); const f0=__sim.misure?1:0; await new Promise(r=>{ const a=p; const f=n=>{ const q=performance.now(); t.push(q-p); p=q; q-a<ms?requestAnimationFrame(f):r(); }; requestAnimationFrame(f); }); t.sort((a,b)=>a-b); return {fps:+(1000*t.length/t.reduce((a,b)=>a+b,0)).toFixed(1), p95:+t[Math.floor(t.length*.95)].toFixed(1), peggio:+t[t.length-1].toFixed(1), oltre33:t.filter(x=>x>34).length}; }"""
async def main():
    rall = float(sys.argv[1]) if len(sys.argv) > 1 else 6
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 932, 'height': 382}, device_scale_factor=3, has_touch=True, is_mobile=True); pg = await ctx.new_page(); pg.on('pageerror', lambda e: print('ERR', e)); await pg.goto(PAGE); await pg.wait_for_function('()=>!!window.__sim'); await pg.touchscreen.tap(460, 200); await pg.wait_for_timeout(1500)
        cdp = await ctx.new_cdp_session(pg); await cdp.send('Profiler.enable')
        for nome, fumo in [('guida normale', False), ('con fumo', True)]:
            await pg.evaluate(GUIDA, fumo); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': rall}); await pg.wait_for_timeout(3000)
            q = await pg.evaluate(CONTA, 6000); await cdp.send('Profiler.start'); await pg.wait_for_timeout(5000); pr = (await cdp.send('Profiler.stop'))['profile']; await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 1})
            tot = sum(pr['timeDeltas']); io = {n['id']: 0 for n in pr['nodes']}
            for s, d in zip(pr['samples'], pr['timeDeltas']): io[s] += d
            per = {}; incl = {}; N = {n['id']: n for n in pr['nodes']}; padre = {c: n['id'] for n in pr['nodes'] for c in n.get('children', [])}
            for i, v in io.items():
                f = N[i]['callFrame']; k = f['functionName'] or '(anonima)'; k += ' ' + f['url'].split('/')[-1]; per[k] = per.get(k, 0) + v; visti = set(); j = i
                while j is not None:
                    g = N[j]['callFrame']; h = (g['functionName'] or '(anonima)') + ' ' + g['url'].split('/')[-1]
                    if h not in visti: visti.add(h); incl[h] = incl.get(h, 0) + v
                    j = padre.get(j)
            print(f'--- {nome}:', q); print('  in proprio:', ', '.join(f'{k} {100*v/tot:.1f}%' for k, v in sorted(per.items(), key=lambda x: -x[1])[:14])); print('  compreso ciò che chiama:', ', '.join(f'{k} {100*v/tot:.1f}%' for k, v in sorted(incl.items(), key=lambda x: -x[1])[:22]))
        print('3D:', await pg.evaluate("()=>{const i=__sim.G3.R.info; return {ordini:i.render.calls,triangoli:i.render.triangles,forme:i.memory.geometries}}"), 'tela', await pg.evaluate("()=>[document.getElementById('gl').width,document.getElementById('gl').height]")); await b.close()
asyncio.run(main())
