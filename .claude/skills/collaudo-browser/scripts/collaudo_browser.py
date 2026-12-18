"""Collaudo nel browser con gli INPUT VERI: tastiera, controller finto e tasti touch, su più schermi.

Idea presa dalla skill pubblica «web-game-playtest» e adattata ai nostri test Python:
  - si guida solo come guiderebbe una persona (tasti, clic, dita); window.__sim si LEGGE soltanto, per vedere cosa è successo;
  - ogni prova è «prima → input → dopo», e il dopo deve essere diverso dal prima (sennò il test passa anche se non succede niente);
  - si guarda tutto lo schermo (foto), gli errori della pagina, quelli della console e i file che non arrivano;
  - si simula la perdita della scheda video (succede su iPhone cambiando app) e si controlla che il 3D torni.

Uso, dalla cartella del progetto (il Python dei test sta nella cartella principale):
  <cartella principale>/.venv/bin/python .claude/skills/collaudo-browser/scripts/collaudo_browser.py            # tutti gli schermi
  ... collaudo_browser.py mac telefono_v                                                                         # solo alcuni
Schermi: mac (1440×900), basso (1024×600), telefono_v (390×844, touch), telefono_o (844×390, touch).
Foto in tests/output/collaudo_browser/. Esce con 1 se una prova fallisce o la pagina dà errori.
"""
import os, sys, asyncio
QUI = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(QUI, '..', '..', '..', '..'))      # .claude/skills/collaudo-browser/scripts → progetto
sys.path.insert(0, os.path.join(ROOT, 'tests'))
from _comune import PAGE, OUT                                           # accende il server locale (solo 127.0.0.1)
from playwright.async_api import async_playwright
from PIL import Image, ImageStat

SCHERMI = {
    'mac':        dict(viewport={'width': 1440, 'height': 900}),
    'basso':      dict(viewport={'width': 1024, 'height': 600}),
    'telefono_v': dict(viewport={'width': 390, 'height': 844}, device_scale_factor=3, has_touch=True, is_mobile=True),
    'telefono_o': dict(viewport={'width': 844, 'height': 390}, device_scale_factor=3, has_touch=True, is_mobile=True),
}
DIR = os.path.join(OUT, 'collaudo_browser'); os.makedirs(DIR, exist_ok=True)
# cosa si legge (mai si scrive) dalla porta dei test: velocità, direzione, tempo della simulazione, scritta del tachimetro
LEGGI = """()=>{const S=__sim,c=S.car; return {v:Math.hypot(c.vx,c.vy)*3.6, h:c.h, t:S.stato.simT,
  hud:parseFloat(document.getElementById('spd').textContent)||0, vista:S.stato.view, tre:!!(S.G3&&S.G3.ok)};}"""
# controller finto (stessa porta che usano gli altri test: window.__gp). Asse 0 = sterzo, tasto 7 = gas, tasto 1 (B) = riparti (dalla Versione 14 la Y riavvolge)
PAD = """([sterzo,gas,y])=>{window.__gp=[{id:'collaudo',connected:true,axes:[sterzo,0,0,0],
  buttons:Array.from({length:17},(_,i)=>({pressed:(i===7&&gas>0)||(i===1&&y),value:i===7?gas:(i===1&&y?1:0)}))}];}"""


def luce(png):
    """Luminosità media e varietà dei colori della foto: uno schermo nero o tutto uguale ha varietà quasi zero."""
    s = ImageStat.Stat(Image.open(png).convert('L')); return s.mean[0], s.stddev[0]


async def schermo(p, nome, opz, ko):
    def ok(cosa, v, dett=''):
        print(f"  {'ok ' if v else 'NO '} {cosa}{'  ' + dett if dett else ''}")
        if not v: ko.append(f'{nome}: {cosa}')
    touch = opz.get('has_touch', False)
    b = await p.chromium.launch(args=['--use-angle=metal', '--enable-gpu', '--mute-audio'])
    ctx = await b.new_context(**opz); pg = await ctx.new_page(); errori = []
    pg.on('pageerror', lambda e: errori.append('pagina: ' + str(e)))
    pg.on('console', lambda m: errori.append('console: ' + m.text) if m.type == 'error' else None)
    pg.on('requestfailed', lambda r: errori.append('non arriva: ' + r.url))
    pg.on('response', lambda r: errori.append(f'{r.status}: {r.url}') if r.status >= 400 else None)
    foto = lambda n: os.path.join(DIR, f'{nome}_{n}.png')
    print(f'\n== {nome} {opz["viewport"]["width"]}×{opz["viewport"]["height"]}{" touch" if touch else ""}')
    await pg.goto(PAGE); await pg.wait_for_function('()=>!!window.__sim'); await pg.wait_for_timeout(800)
    await pg.screenshot(path=foto('1_apertura')); m, d = luce(foto('1_apertura'))
    ok('schermo disegnato (non nero, non piatto)', m > 15 and d > 8, f'luce {m:.0f}, varietà {d:.0f}')

    async def tieni(k, sec):
        """Tiene premuto un comando come una persona: tasto sulla tastiera o dito sul tasto touch."""
        if touch:
            r = await pg.locator(f'#pad button[data-k="{k}"]').bounding_box()
            if not r: ok(f'tasto touch «{k}» visibile', False); return
            await pg.mouse.move(r['x'] + r['width'] / 2, r['y'] + r['height'] / 2); await pg.mouse.down()
            await pg.wait_for_timeout(int(sec * 1000)); await pg.mouse.up()
        else:
            tasto = {'gas': 'ArrowUp', 'brake': 'ArrowDown', 'left': 'ArrowLeft', 'right': 'ArrowRight'}[k]
            await pg.keyboard.down(tasto); await pg.wait_for_timeout(int(sec * 1000)); await pg.keyboard.up(tasto)

    a = await pg.evaluate(LEGGI)
    await tieni('gas', 2.0); g = await pg.evaluate(LEGGI); await pg.screenshot(path=foto('2_gas'))
    ok('gas: l\'auto parte', g['v'] > a['v'] + 15, f"{a['v']:.0f} → {g['v']:.0f} km/h")
    ok('tachimetro d\'accordo con la fisica', abs(g['hud'] - g['v']) < 6, f"scritta {g['hud']:.0f}, fisica {g['v']:.0f}")
    ok('il tempo della simulazione scorre', g['t'] > a['t'] + 1.5, f"{a['t']:.1f} → {g['t']:.1f} s")
    await tieni('left', 0.5); s = await pg.evaluate(LEGGI)
    ok('sterzo: cambia direzione', abs(s['h'] - g['h']) > 0.03, f"{(s['h'] - g['h']) * 57.3:+.1f}°")
    f0 = await pg.evaluate(LEGGI); await tieni('brake', 1.5); f1 = await pg.evaluate(LEGGI)
    ok('freno: rallenta', f1['v'] < f0['v'] - 10, f"{f0['v']:.0f} → {f1['v']:.0f} km/h")
    # riparti: sul Mac col tasto R, sul telefono col pulsante «Riparti» del pannello (se raggiungibile)
    if touch:
        btn = pg.locator('#reset')
        if await btn.is_visible(): await btn.click()
        else: print('  --  pulsante Riparti non visibile da qui (pannello chiuso): saltato, non è un errore del test')
    else:
        await pg.keyboard.press('r')
    await pg.wait_for_timeout(300); r = await pg.evaluate(LEGGI)
    if not touch or await pg.locator('#reset').is_visible(): ok('riparti: auto ferma', r['v'] < 3, f"{r['v']:.0f} km/h")

    if nome == 'mac':      # il controller solo una volta: la logica è la stessa su tutti gli schermi
        await pg.evaluate(PAD, [0, 0, True]); await pg.wait_for_timeout(150); await pg.evaluate(PAD, [0, 0, False])
        c0 = await pg.evaluate(LEGGI); await pg.evaluate(PAD, [0, 1, False]); await pg.wait_for_timeout(1500)
        await pg.evaluate(PAD, [-0.8, 1, False]); await pg.wait_for_timeout(500); c1 = await pg.evaluate(LEGGI); await pg.evaluate(PAD, [0, 0, False])
        ok('controller: grilletto e levetta guidano', c1['v'] > c0['v'] + 10 and abs(c1['h'] - c0['h']) > 0.03,
           f"{c0['v']:.0f} → {c1['v']:.0f} km/h, {(c1['h'] - c0['h']) * 57.3:+.1f}°")
        await pg.evaluate('()=>{window.__gp=[]}')

    if s['tre']:           # perdita della scheda video: three.js si rimette in piedi da solo, le nostre immagini?
        await pg.screenshot(path=foto('3_prima_perdita')); t0 = (await pg.evaluate(LEGGI))['t']
        esito = await pg.evaluate("""async()=>{const R=__sim.G3.R, cv=R.domElement, ext=R.getContext().getExtension('WEBGL_lose_context');
          if(!ext) return 'senza estensione';
          const una=n=>new Promise((ok,no)=>{const t=setTimeout(()=>no(n),5000); cv.addEventListener(n,()=>{clearTimeout(t);ok();},{once:true});});
          const persa=una('webglcontextlost'); ext.loseContext(); await persa;
          const torna=una('webglcontextrestored'); setTimeout(()=>ext.restoreContext(),0); await torna; return 'tornata';}""")
        await pg.wait_for_timeout(1200); await pg.screenshot(path=foto('4_dopo_perdita'))
        m0, d0 = luce(foto('3_prima_perdita')); m1, d1 = luce(foto('4_dopo_perdita')); t1 = (await pg.evaluate(LEGGI))['t']
        ok('scheda video persa e ritrovata: il gioco riparte', esito == 'tornata' and t1 > t0, esito)
        ok('dopo la perdita il 3D ha luce e colori come prima', abs(m1 - m0) < 25 and d1 > 0.6 * d0,
           f'luce {m0:.0f} → {m1:.0f}, varietà {d0:.0f} → {d1:.0f} (guardare le due foto: suolo, cordoli, auto)')
    else:
        print('  --  vista 3D spenta: prova della scheda video saltata')

    ok('nessun errore di pagina, console o file mancanti', not errori, '; '.join(errori[:5]))
    await b.close()


async def main():
    scelti = sys.argv[1:] or list(SCHERMI)
    ko = []
    async with async_playwright() as p:
        for n in scelti: await schermo(p, n, SCHERMI[n], ko)
    print(f'\nFoto in {DIR}\n' + ('TUTTO OK' if not ko else 'FALLITE:\n  ' + '\n  '.join(ko)))
    sys.exit(1 if ko else 0)

asyncio.run(main())
