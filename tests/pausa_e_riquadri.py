import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import PAGE, OUT
"""Pausa e riquadri a schermo, usati col mouse come farebbe una persona: clic veri sulle ×, sul menu e sulla linguetta.
Controlla che in pausa tempo, auto, cronometro e audio siano fermi, che ogni riquadro si chiuda e si riapra
e che la scelta resti dopo aver ricaricato la pagina."""
import asyncio
from playwright.async_api import async_playwright
STATO = """()=>{const S=__sim,d=id=>{const e=document.getElementById(id); return !!e&&e.getBoundingClientRect().width>0;};
  return {tel:d('tel'),mappa:d('mapBox'),giri:d('giri'),comandi:d('hint'),prest:d('prest'),pannello:d('panel')};}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chromium', args=['--autoplay-policy=no-user-gesture-required', '--use-angle=metal', '--enable-gpu', '--mute-audio'])
        ctx = await b.new_context(viewport={'width': 1440, 'height': 900}); pg = await ctx.new_page(); errs = []; ko = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        def ok(nome, v): print(('ok  ' if v else 'NO  ') + nome); ko.append(nome) if not v else None
        foto = lambda n: pg.screenshot(path=os.path.join(OUT, f'schermo_{n}.png'))
        volume = "async()=>{const a=__sim.AU.an,x=new Float32Array(a.fftSize); let m=0; for(let i=0;i<12;i++){a.getFloatTimeDomainData(x); for(const v of x) m=Math.max(m,Math.abs(v)); await new Promise(r=>setTimeout(r,30));} return m;}"
        fermo = "()=>{const S=__sim,c=S.car; return JSON.stringify([S.simT,c.x,c.y,c.h,c.vx,c.vy,c.phi,S.cam,S.gear,S.rpm,document.getElementById('lapT').textContent]);}"
        await pg.goto(PAGE); await pg.wait_for_function('()=>!!window.__sim'); await pg.evaluate("()=>__sim.audioToggle(true)")
        await pg.keyboard.down('w'); await pg.wait_for_timeout(2500); v0 = await pg.evaluate(volume); await foto('1_gioco')
        # ---- pausa
        await pg.click('#pausaB'); await pg.wait_for_timeout(500); a = await pg.evaluate(fermo); await pg.wait_for_timeout(700)
        ok('in pausa tutto fermo (gas premuto)', a == await pg.evaluate(fermo)); v1 = await pg.evaluate(volume); ok(f'audio muto in pausa ({v0:.3f} → {v1:.5f})', v0 > 0.01 and v1 < 1e-3); await foto('2_pausa')
        vel = await pg.evaluate("()=>__sim.car.vx"); await pg.click('#riprendi'); await pg.wait_for_timeout(60); v = await pg.evaluate("()=>[__sim.simT,__sim.car.vx]")
        ok('riparte dalla stessa velocità', abs(v[1] - vel) < 2.5); await pg.wait_for_timeout(500); ok('il tempo riparte', (await pg.evaluate('()=>__sim.simT')) > v[0]); ok('audio riparte', (await pg.evaluate(volume)) > 0.01)
        await pg.keyboard.up('w'); t = lambda: pg.evaluate("()=>!document.getElementById('pausaV').hidden")
        await pg.keyboard.press('Escape'); x = await t(); await pg.keyboard.press('Escape'); ok('tasto Esc', x and not await t())
        await pg.click('#pausaB'); await pg.click('#pausaB'); await pg.keyboard.press('Space'); ok('la barra spaziatrice non ripreme la pausa', not await t())
        premi = "v=>{window.__gp=[{id:'p',connected:true,axes:[0,0],buttons:Array.from({length:17},(_,i)=>({pressed:i===9&&v,value:0}))}]}"
        await pg.evaluate(premi, True); await pg.wait_for_timeout(200); x = await t(); ok('la scritta dei comandi nomina il tasto della pausa', 'pausa' in await pg.evaluate("()=>document.getElementById('padInfo').textContent")); await pg.evaluate(premi, False); await pg.wait_for_timeout(80); await pg.evaluate(premi, True); await pg.wait_for_timeout(120); ok('tasto Menu del controller', x and not await t()); await pg.evaluate('()=>{window.__gp=[]}')
        # ---- vibrazione: un controller finto annota gli ordini ricevuti. In pausa solo "forza zero"; pagina nascosta: audio muto
        await pg.evaluate("""()=>{window.__v=[]; window.__gp=[{id:'f',connected:true,axes:[1,0],buttons:Array.from({length:17},(_,i)=>({pressed:false,value:i===7?1:0})),
          vibrationActuator:{playEffect:(t,o)=>{__v.push(o.weakMagnitude+o.strongMagnitude); return Promise.resolve();}}}]; __sim.setMode('piazzale');}""")
        await pg.wait_for_timeout(5000); n = await pg.evaluate("()=>{const n=__v.filter(x=>x>0).length; __v.length=0; return n;}"); await pg.keyboard.press('Escape'); await pg.evaluate("()=>{__v.length=0}"); await pg.wait_for_timeout(900)
        v = await pg.evaluate('()=>__v'); ok(f'in pausa il controller si ferma (prima {n} vibrazioni, poi solo stop {v})', n > 0 and v and not any(v)); await pg.keyboard.press('Escape'); await pg.evaluate("()=>{window.__gp=[]; __sim.setMode('pista')}")
        nas = "h=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h}); document.dispatchEvent(new Event('visibilitychange'));}"
        await pg.evaluate(nas, True); await pg.wait_for_timeout(700); x = await pg.evaluate('()=>__sim.AU.ctx.state'); await pg.evaluate(nas, False); await pg.wait_for_timeout(500); ok('pagina in secondo piano: audio spento, poi riparte', x == 'suspended' and (await pg.evaluate(volume)) > 0.01)
        # ---- riquadri
        await pg.keyboard.press('p'); await pg.wait_for_timeout(700); await foto('3_tutti_aperti'); s = await pg.evaluate(STATO); ok('tutti aperti', all(s.values()))
        for id in ['tel', 'mappa', 'giri', 'comandi', 'prest']:
            await pg.click(f'[data-chiudi="{id}"]'); ok('× chiude ' + id, not (await pg.evaluate(STATO))[id])
        await pg.click('#panX'); await pg.wait_for_timeout(400); ok('la linguetta chiude il pannello', not (await pg.evaluate(STATO))['pannello']); await foto('4_tutto_chiuso')
        await pg.wait_for_timeout(900); await pg.reload(); await pg.wait_for_function('()=>!!window.__sim'); ok('dopo la ricarica restano chiusi', not any((await pg.evaluate(STATO)).values()))
        await pg.click('#riqB'); await foto('5_menu')
        for id in ['tel', 'mappa', 'giri', 'comandi', 'prest', 'pannello']:
            await pg.click(f'[data-r="{id}"]'); ok('il menu riapre ' + id, (await pg.evaluate(STATO))[id])
        await pg.click('[data-tutti="0"]'); ok('nascondi tutti', not any((await pg.evaluate(STATO)).values()))
        await pg.click('[data-tutti="1"]'); s = await pg.evaluate(STATO); ok('mostra tutti (prestazioni escluse)', all(v for k, v in s.items() if k != 'prest') and not s['prest'])
        await pg.mouse.click(700, 600); ok('clic fuori chiude il menu', await pg.evaluate("()=>document.getElementById('riqM').hidden"))
        await pg.click('#telT'); ok('telemetria ridotta', await pg.evaluate("()=>document.getElementById('tel').classList.contains('mini')")); await pg.click('#telT')
        # ---- finestre piccole: i comandi non devono finire uno sull'altro
        for w, h in [(1000, 700), (760, 900), (375, 812)]:
            await pg.set_viewport_size({'width': w, 'height': h}); await pg.wait_for_timeout(500); await foto(f'6_{w}')
            urti = await pg.evaluate("""()=>{const q=['#tel','#giri','#mapBox','#barra','#hint','#panX','#telT','[data-chiudi=tel]','[data-chiudi=mappa]','[data-chiudi=comandi]'].map(s=>[s,document.querySelector(s).getBoundingClientRect()]).filter(x=>x[1].width), o=[];
              for(let i=0;i<q.length;i++) for(let j=i+1;j<q.length;j++){ const a=q[i][1],b=q[j][1]; if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1) o.push(q[i][0]+' × '+q[j][0]); } return o;}""")
            ok(f'finestra {w}×{h}: nessuna sovrapposizione {urti or ""}', not urti)
        await pg.evaluate("()=>{document.body.classList.add('touch')}"); await pg.wait_for_timeout(300); await foto('7_telefono_tasti')
        print('ERRORI', errs); print('RISULTATO:', 'A POSTO' if not ko and not errs else f'DA SISTEMARE {ko}'); await b.close()
asyncio.run(main())
