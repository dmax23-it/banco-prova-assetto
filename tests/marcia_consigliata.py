import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""Marcia consigliata: compare insieme alla linea, va da verde a rosso lampeggiando sempre più in fretta, poi resta verde fissa. E il cambio ci arriva davvero?
Pilota automatico su due piste; foto del riquadro nei momenti che contano (marcia_*.png)."""
import asyncio
from playwright.async_api import async_playwright
JS = """(pista)=>{ const S=__sim; S.cambiaPista(pista); const el=document.getElementById('giriC'); let idx=null,ev=[],e=null,pieno=false;
 window.__passo=(fino)=>{ const c=S.car,RL=S.RL,N=S.N,V=S.VPROF; for(let n=0;n<240*95;n++){ const sp=Math.hypot(c.vx,c.vy); let bi=0,bd=1e9; const s0=idx??0,w=idx==null?N:40; for(let k=-w;k<=w;k++){const i=((s0+k)%N+N)%N,d=(RL[i][0]-c.x)**2+(RL[i][1]-c.y)**2; if(d<bd){bd=d;bi=i;}} idx=bi;
   const la=(idx+Math.round(6+sp*.6))%N,vh=sp>2?Math.atan2(c.vy,c.vx):c.h,W=a=>Math.atan2(Math.sin(a),Math.cos(a)),err=W(Math.atan2(RL[la][1]-c.y,RL[la][0]-c.x)-vh),be=W(vh-c.h),st=Math.max(-1,Math.min(1,(err+be)/(.55/(1+sp/S.P.steerFade)))),dv=V[(idx+3)%N]*.97-sp;
   S.input.left=Math.max(0,st); S.input.right=Math.max(0,-st); S.input.gas=dv>0?Math.min(Math.abs(be)>.08?.2:1,dv*.5):0; S.input.brake=dv<-.5?Math.min(1,-dv*.4):0; S.step(1/240);
   if(n%4) continue; S.audioFrame(1/60); S.aggiornaLinea(Math.hypot(c.vx,c.vy),S.trackIdx,1/60,true); S.aggiornaContagiri(1/60); S.updateCam(1/60);
   const att=el.classList.contains('attiva'),L=S.linea,g=document.getElementById('giriCm').textContent; if(att&&!e){ e={m:S.trackIdx,da:S.stato.gear,cons:g,colpi:[],ok:null,u:0,giu:false}; ev.push(e); }
   if(e&&att){ e.t=(e.t||0)+1/60; if(L.urg<e.u-1e-6&&Math.abs(L.mira-e.mi)<25) e.giu=true; e.u=L.urg; e.mi=L.mira; e.vc??=Math.round(S.VPROF[L.mira]*3.6); if(!e.prima) e.prima=L.mira; if(Math.abs(L.mira-e.prima)>25) e.altra=true; const p=el.classList.contains('pieno'); if(p&&!pieno&&!e.altra) e.colpi.push(+e.t.toFixed(2)); pieno=p; if(L.ok&&e.ok==null) e.ok=+e.t.toFixed(2); if(!e.altra) e.cons=g; if(!e.altra) e.min=Math.min(e.min??9,S.stato.gear); } if(e&&!att) e=null;
   if(fino&&fino(S,L)) return ev; } for(const k in S.input) S.input[k]=0; return ev; }; return 1; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio']); pg = await b.new_page(viewport={'width': 1440, 'height': 860}, device_scale_factor=1.5); errs = []; ko = []; pg.on('pageerror', lambda e: errs.append(str(e))); await pg.add_init_script('window.__freeze=true'); await pg.goto(PAGE); await pg.wait_for_function('()=>!!window.__sim')
        def ok(n, v): print(('ok  ' if v else 'NO  ')+n); ko.append(n) if not v else None
        for pista in ['originale', 'dossi', 'parabolica']:
            await pg.evaluate(JS, pista); ev = (await pg.evaluate('()=>__passo()'))[1:7]; print('---', pista)
            for e in ev:
                d = [round(b_-a, 2) for a, b_ in zip(e['colpi'], e['colpi'][1:]) if e['ok'] is None or b_ < e['ok']]; print(f"metro {e['m']:4}: in {e['da']}ª, consigliata {e['cons']}ª per {e['vc']} km/h, più bassa usata {e['min']}ª · visibile {e['t']:.1f} s, a posto dopo {e['ok']} s · pause tra i lampi {d}")
                if e['ok'] is not None and e['ok'] < .1: print('   già alla velocità giusta: verde fissa'); continue
                ok('   i lampi accelerano', len(d) > 2 and d[-1] < d[0]*.7 and all(y <= x+.04 for x, y in zip(d, d[1:]))); ok('   urgenza mai indietro', not e['giu']); ok('   il cambio arriva alla marcia consigliata', e['min'] <= int(e['cons']))
        # foto: lontano dalle curve, appena comparsa, metà, frena, a posto, limitatore
        await pg.evaluate(JS, 'dossi'); await pg.evaluate("()=>{document.body.classList.add('solo'); dispatchEvent(new Event('resize'))}")
        for n, f in [('niente', 'L.mira<0&&S.trackIdx>60&&S.trackIdx<120'), ('verde', 'L.mira>=0&&L.urg>.05&&L.urg<.15'), ('gialla', 'L.urg>.5&&L.urg<.6'), ('rossa', 'L.urg>=1&&!L.ok'), ('a_posto', 'L.ok')]:
            await pg.evaluate("f=>{__passo(new Function('S','L','return '+f))}", f)
            await pg.wait_for_timeout(350); await pg.screenshot(path=os.path.join(OUT, f'marcia_{n}.png')); print(n, await pg.evaluate("()=>[__sim.linea.urg,__sim.linea.ok,__sim.trackIdx,document.getElementById('giriCm').textContent]"))
        for nome, w, h in [('orizz', 667, 331), ('orizz_max', 932, 382), ('vert', 390, 660), ('vert_se', 375, 560)]:
            ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=True, is_mobile=True); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); await pg.add_init_script('window.__freeze=true'); await pg.goto(PAGE); await pg.wait_for_function('()=>!!window.__sim'); await pg.evaluate(JS, 'originale')
            for n, f in [('gialla', 'L.urg>.5&&L.urg<.6&&S.trackIdx>500'), ('rossa', 'L.arrivo>.2&&!L.ok'), ('a_posto', 'L.ok')]:
                await pg.evaluate("f=>{__passo(new Function('S','L','return '+f))}", f); await pg.wait_for_timeout(300); await pg.screenshot(path=os.path.join(OUT, f'marcia_{nome}_{n}.png'))
            await ctx.close()
        print('ERR', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA SISTEMARE {ko}'); await b.close()
asyncio.run(main())
