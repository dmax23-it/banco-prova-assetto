import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""Il gioco su schermi da telefono, in orizzontale e in verticale: tasti interi, niente sovrapposizioni, cassetto delle regolazioni.
Uso: .venv/bin/python tests/telefono.py [indirizzo]   (senza indirizzo prova i file di questa cartella). È Chrome che finge un telefono, non Safari."""
import asyncio
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else PAGE
URTI = """()=>{const q=['#tel','#mapBox','#barra','#panX','#giri','#telT','[data-chiudi=tel]','[data-chiudi=mappa]',...['left','right','hand','brake','gas'].map(k=>`#pad [data-k=${k}]`)].map(s=>[s,document.querySelector(s).getBoundingClientRect()]).filter(x=>x[1].width), o=[];
  for(const [s,r] of q) if(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1) o.push(s+' esce dallo schermo');
  for(let i=0;i<q.length;i++) for(let j=i+1;j<q.length;j++){ const a=q[i][1],b=q[j][1]; if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1) o.push(q[i][0]+' × '+q[j][0]); } return o;}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio']); errs = []; ko = []
        def ok(n, v): print(('ok  ' if v else 'NO  ') + n); ko.append(n) if not v else None
        for nome, w, h in [('SE', 667, 331), ('13 mini', 812, 330), ('15', 852, 345), ('15 Pro Max', 932, 382)]:
            ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=True, is_mobile=True); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(URL); await pg.wait_for_function('()=>!!window.__sim'); await pg.wait_for_timeout(700)
            u = await pg.evaluate(URTI); ok(f'{nome} {w}×{h}: tasti interi, niente sovrapposizioni {u or ""}', not u)
            ok('   regolazioni chiuse, la pagina non scorre', await pg.evaluate("()=>document.body.classList.contains('solo')&&document.documentElement.scrollHeight<=innerHeight+1"))
            g = pg.locator('#pad [data-k="gas"]'); await g.dispatch_event('pointerdown', {'pointerId': 1}); await pg.wait_for_timeout(2500); await pg.screenshot(path=os.path.join(OUT, f'tel_{w}.png'))
            auto = await pg.evaluate("()=>{const S=__sim,G=S.G3,v=new G.T.Vector3(S.car.x,0.5,-S.car.y).project(G.C),x=(v.x+1)/2*innerWidth,y=(1-v.y)/2*innerHeight; return {kmh:Math.round(Math.hypot(S.car.vx,S.car.vy)*3.6),coperta:S.HUD.some(r=>x>r.l&&x<r.r&&y>r.t&&y<r.b)||x<0||y<0||x>innerWidth||y>innerHeight};}"); await g.dispatch_event('pointerup', {'pointerId': 1}); ok(f'   il gas spinge ({auto["kmh"]} km/h) e l\'auto si vede', auto['kmh'] > 20 and not auto['coperta'])
            await pg.tap('#panX'); await pg.wait_for_timeout(300); await pg.screenshot(path=os.path.join(OUT, f'tel_{w}_cassetto.png')); await pg.tap('#pistaS [data-k="dossi"]'); c1 = await pg.evaluate("()=>__sim.pista==='dossi'"); await pg.tap('#panX'); ok('   cassetto: si apre, cambia pista, si chiude', c1 and await pg.evaluate("()=>document.body.classList.contains('solo')"))
            await pg.set_viewport_size({'width': h + 60, 'height': w - 60}); await pg.wait_for_timeout(500); ok('   girato in verticale: regolazioni di nuovo sotto la pista', await pg.evaluate("()=>!document.body.classList.contains('solo')&&getComputedStyle(document.querySelector('aside')).position==='static'"))
            u = await pg.evaluate(URTI); ok(f'   in verticale niente sovrapposizioni {[x for x in u if "×" in x] or ""}', not [x for x in u if '×' in x]); await pg.screenshot(path=os.path.join(OUT, f'tel_{w}_verticale.png')); await ctx.close()
        print('ERRORI', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA SISTEMARE {ko}'); await b.close()
asyncio.run(main())
