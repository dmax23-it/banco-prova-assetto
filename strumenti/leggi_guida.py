"""LEGGE UNA REGISTRAZIONE di guida (tasto V nel gioco): cosa hai fatto tu e cosa ha fatto l'auto.

Uso, dalla cartella del progetto:
  python strumenti/leggi_guida.py                      riassunto dell'ultima registrazione
  ... <cartella>                                       una registrazione precisa
  ... --segno 2                                        3 secondi prima e 2 dopo il momento segnato numero 2: tabella, grafico e fotogrammi
  ... --da 41.5 --a 46                                 lo stesso per un tratto qualsiasi (secondi "t", gli stessi scritti sul video)
Grafici e fotogrammi finiscono nella cartella della registrazione. Serve numpy e matplotlib (.venv) e ffmpeg per i fotogrammi.
"""
import argparse, csv, json, os, subprocess, sys
import numpy as np
QUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
a = argparse.ArgumentParser(); a.add_argument('cartella', nargs='?'); a.add_argument('--segno', type=int); a.add_argument('--da', type=float); a.add_argument('--a', type=float); a = a.parse_args()
if not a.cartella:
    base = os.path.join(QUI, 'registrazioni'); v = sorted(x for x in os.listdir(base) if os.path.exists(os.path.join(base, x, 'guida.csv'))) if os.path.isdir(base) else []
    if not v: sys.exit('Nessuna registrazione in registrazioni/')
    a.cartella = os.path.join(base, v[-1])
D = os.path.abspath(a.cartella); S = json.load(open(os.path.join(D, 'scheda.json')))
R = [r for r in csv.reader(open(os.path.join(D, 'guida.csv')))]; H = R[0]; R = [r for r in R[1:] if len(r) == len(H)]      # l'ultima riga può essere a metà se il browser si è chiuso
if len(R) < 60: sys.exit('Registrazione troppo corta')
C = {k: np.array([r[i] for r in R]) if k == 'tasti' else np.array([float(r[i]) for r in R]) for i, k in enumerate(H)}
E = [json.loads(x) for x in open(os.path.join(D, 'eventi.jsonl')) if x.strip().endswith('}')]
t = C['t']; Hz = S['campioni_al_secondo']
assale = lambda p, f=np.abs: (f(C[p+'s'])+f(C[p+'d']))/2
ant, post, trav, kmh = np.abs(C['deriva_as']+C['deriva_ad'])/2, np.abs(C['deriva_ps']+C['deriva_pd'])/2, np.abs(C['traverso']), C['kmh']
FONDI = ['asfalto', 'cordolo', 'erba', 'ghiaia', 'muro', 'terra', 'ghiaccio', 'acqua', 'pavé']
fuori = np.sum([(C['fondo_'+r] >= 2) & (C['fondo_'+r] <= 4) for r in ('as', 'ad', 'ps', 'pd')], axis=0) >= 3

# regolazioni in vigore istante per istante: si parte dalla scheda e si applicano i cambi
picco = np.full(len(t), float(S['regolazioni']['tPeak'])); guida = np.array([S['guida']]*len(t), dtype=object)
# PROVE: ogni combinazione di auto, modello di guida e assetto è una prova a sé (A, B, C...). Tornando alla stessa combinazione si torna alla stessa lettera
reg = dict(S['regolazioni']); g0 = S['guida']; PROVE = {}; prova = np.zeros(len(t), int)
def quale():
    k = (g0, tuple(sorted((x, v) for x, v in reg.items() if not isinstance(v, (dict, list))))); PROVE.setdefault(k, (len(PROVE), g0, dict(reg))); return PROVE[k][0]
prova[:] = quale()
for e in E:
    if e['tipo'] == 'regolazioni':
        g0 = e['cambiate'].get('guida', [0, g0])[1]; reg.update({x: v[1] for x, v in e['cambiate'].items() if x in reg}); prova[t >= e['t']] = quale()
PROVE = list(PROVE.values()); LETT = lambda n: chr(65+n) if n < 26 else f'#{n+1}'
for e in E:
    if e['tipo'] == 'regolazioni':
        k = t >= e['t']
        if 'guida' in e['cambiate']: guida[k] = e['cambiate']['guida'][1]
        if 'tPeak' in e['cambiate']: picco[k] = e['cambiate']['tPeak'][1]
terra = np.sum([C['fondo_'+r] == 5 for r in ('as', 'ad', 'ps', 'pd')], axis=0) >= 2
lim = picco*np.where(terra, S['regolazioni']['tePk'], 1)
SOTTO = (ant > 1.4*lim) & (ant > post+2) & (kmh > 30); SOVRA = (trav > lim+2) & (kmh > 30); CURVA = (np.abs(C['g_lato']) > .4) & (kmh > 30)

def tratti(m, buco=.25):
    """gruppi di istanti consecutivi, unendo quelli separati da meno di "buco" secondi"""
    i = np.flatnonzero(m)
    return [] if not len(i) else [(g[0], g[-1]) for g in np.split(i, np.flatnonzero(np.diff(i) > buco*Hz)+1)]

def passaggi(i0, i1):
    """quante volte si passa da muso che scivola a retro che scivola (o viceversa) entro un secondo"""
    n = 0; prima = None
    for i in range(i0, i1+1):
        x = 'V' if SOVRA[i] else 'S' if SOTTO[i] else None
        if x:
            if prima and prima[0] != x and t[i]-prima[1] < 1: n += 1
            prima = (x, t[i])
    return n

def comandi(i):
    """a parole, cosa faceva chi guida nel mezzo secondo prima"""
    j = max(0, i-int(.5*Hz)); s, g, f = C['sterzo'], C['gas'], C['freno']; p = []
    p.append(f"sterzo {s[i]*100:+.0f}%"+(f" (era {s[j]*100:+.0f})" if abs(s[i]-s[j]) > .25 else ''))
    p.append('gas '+(f'{g[j]*100:.0f}→{g[i]*100:.0f}%' if abs(g[i]-g[j]) > .2 else f'{g[i]*100:.0f}%')); p.append('freno '+(f'{f[j]*100:.0f}→{f[i]*100:.0f}%' if abs(f[i]-f[j]) > .2 else f'{f[i]*100:.0f}%'))
    if C['mano'][j:i+1].any(): p.append('FRENO A MANO')
    return ', '.join(p)

def riassunto():
    print(f"{os.path.basename(D)} · {S['versione']} · {S['pista'] if S['dove']=='pista' else 'piazzale'} · {S['auto']} · guida «{S['guida']}» · {'controller' if S['controller'] else 'tasti o niente controller'}{' · GARA' if S['gara'] else ''}")
    dfot, dms = C['fot'][-1]-C['fot'][0], C['ms'][-1]-C['ms'][0]
    print(f"durata {t[-1]:.1f} s, {len(t)} campioni, {dfot/dms*1000:.0f} immagini al secondo in media; video: {'sì' if any(x.startswith('video') for x in os.listdir(D)) else 'NO'}")
    m = kmh > 20
    print('\nCOME MUOVI I COMANDI (quota del tempo in movimento)')
    for n, v in (('sterzo', np.abs(C['sterzo'])), ('gas', C['gas']), ('freno', C['freno'])):
        v = v[m]; print(f'  {n:7} niente {np.mean(v < .05)*100:3.0f}%   una parte {np.mean((v >= .05) & (v < .95))*100:3.0f}%   a fondo {np.mean(v >= .95)*100:3.0f}%')
    print('\nPROVE (una riga per ogni combinazione di auto, modello di guida e assetto; dopo un cambio di regolazioni)')
    vt = np.abs(np.gradient(C['traverso'], t)); serve = kmh > 50; nota = {}
    for n, g, r in PROVE:
        k = prova == n; q = k & CURVA; s = k.sum()/Hz
        if s < 3: continue
        sb = [1 for i, j in tratti(k & (trav > 15) & (kmh > 30), .5)]; us = len(tratti(k & fuori, 1)); c = max(1, q.sum()); pz = [passaggi(i, j) for i, j in tratti(k)]
        print(f"  {LETT(n)}  {r['car']:10} {g:18} {s:4.0f} s{'  POCHI DATI' if s < 100 else ''}")
        print(f"       in curva: pulita {np.mean(~(SOTTO|SOVRA)[q])*100 if q.any() else 0:.0f}%, muso largo {SOTTO[q].sum()/c*100:.0f}%, di traverso {SOVRA[q].sum()/c*100:.0f}%   al minuto: sbandate oltre 15° {len(sb)/s*60:.1f}, passaggi muso↔retro {sum(pz)/s*60:.1f}, uscite {us/s*60:.1f}   traverso massimo {trav[k & (kmh > 30)].max(initial=0):.0f}°, velocità nei momenti bruschi {np.percentile(vt[k & serve], 95) if (k & serve).any() else 0:.0f}°/s")
        if 'alza' in C:      # registrazioni dal 18 dicembre: quanto si muove la scocca, a terra e sopra i 30 km/h
            z = k & (C['volo'] == 0) & (kmh > 30); v = C['alza_v'][z]; vr = np.abs(np.gradient(C['rollio'], t))[z]; vb = np.abs(np.gradient(C['beccheggio'], t))[z]
            if v.size: print(f"       scocca: su e giù {np.sqrt(np.mean(v**2)):.2f} m/s, rollio {np.sqrt(np.mean(vr**2)):.1f}°/s, beccheggio {np.sqrt(np.mean(vb**2)):.1f}°/s (medie efficaci), escursione {np.ptp(C['alza'][z]):.0f} cm")
        prima = nota.get(r['car'])
        if prima:      # in cosa differisce dalla prima prova con la stessa auto
            d = [f'{x} {prima[1][x]}→{r[x]}' for x in r if r[x] != prima[1].get(x)]; print(f"       rispetto a {LETT(prima[0])}: "+(', '.join(d) or 'solo il nome del modello'))
        else: nota[r['car']] = (n, r)
    giri = [e for e in E if e['tipo'] == 'giro']
    if giri: print('\nGIRI  '+'   '.join(f"{e['tempo']:.2f}{'' if e['valido'] else ' (non valido)'} [{LETT(prova[max(0, np.searchsorted(t, e['t'])-1)])}]" for e in giri))
    for e in E:
        if e['tipo'] == 'regolazioni': print(f"cambio a t {e['t']:.1f}: "+', '.join(f'{k} {v[0]}→{v[1]}' for k, v in e['cambiate'].items()))
    print('\nEPISODI (i più forti, in ordine di tempo)')
    ep = [(i, j, 'retro', trav[i:j+1].max()) for i, j in tratti(SOVRA)]+[(i, j, 'muso', ant[i:j+1].max()*.6) for i, j in tratti(SOTTO) if j-i > .2*Hz]+[(i, j, 'fuori pista', 99) for i, j in tratti(fuori, 1)]
    for i, j, cosa, _ in sorted(sorted(ep, key=lambda x: -x[3])[:25]):
        print(f"  t {t[i]:6.1f}  m {C['metro'][i]:4.0f}  {kmh[i]:3.0f} km/h  {cosa:11} {(j-i)/Hz:4.1f} s  traverso max {trav[i:j+1].max():3.0f}°  deriva {ant[i]:.0f}/{post[i]:.0f}°  | {comandi(i)}")
    segni = [e for e in E if e['tipo'] == 'segno']
    if segni: print('\nMOMENTI SEGNATI'); [print(f"  {e['n']}: t {e['t']:.1f}, metro {e['metro']}, {e['kmh']:.0f} km/h   → --segno {e['n']}") for e in segni]

def zoom(da, al, nome):
    k = np.flatnonzero((t >= da) & (t <= al))
    if not len(k): sys.exit('Nessun dato in quel tratto')
    print(f"{'t':>6} {'km/h':>4} {'cons':>4} {'sterzo':>6} {'gas':>4} {'freno':>5} {'ruote°':>6} {'trav°':>6} {'°/s':>5} {'g lat':>5} {'der.ant':>7} {'der.post':>8}  stato")
    for i in k[::max(1, int(Hz/10))]:
        st = [x for x, v in (('MUSO', SOTTO[i]), ('RETRO', SOVRA[i]), ('abs', C['abs'][i]), ('tc', C['tc'][i]), ('esp', C['esp'][i]), ('fuori', fuori[i]), ('volo', C['volo'][i]), ('mano', C['mano'][i])) if v]
        print(f"{t[i]:6.2f} {kmh[i]:4.0f} {C['kmh_consigliati'][i]:4.0f} {C['sterzo'][i]*100:+5.0f}% {C['gas'][i]*100:3.0f}% {C['freno'][i]*100:4.0f}% {C['ruote'][i]:+6.1f} {C['traverso'][i]:+6.1f} {C['rotazione'][i]:+5.0f} {C['g_lato'][i]:+5.2f} {ant[i]:7.1f} {post[i]:8.1f}  {' '.join(st)}")
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    f, ax = plt.subplots(4, 1, figsize=(11, 9), sharex=True, constrained_layout=True); T = t[k]
    ax[0].plot(T, C['sterzo'][k]*100, label='sterzo %'); ax[0].plot(T, C['gas'][k]*100, color='green', label='gas %'); ax[0].plot(T, C['freno'][k]*100, color='red', label='freno %'); ax[0].set_title(f"{os.path.basename(D)} · {PROVE[prova[k[0]]][2]['car']} · {guida[k[0]]}")
    ax[1].plot(T, kmh[k], label='km/h'); ax[1].plot(T, C['kmh_consigliati'][k], '--', color='gray', label='consigliati')
    ax[2].plot(T, ant[k], label='deriva davanti °'); ax[2].plot(T, post[k], label='deriva dietro °'); ax[2].plot(T, lim[k], ':', color='k', label='picco della gomma')
    ax[3].plot(T, C['traverso'][k], label='traverso °'); ax[3].plot(T, C['ruote'][k], label='ruote davanti °'); ax[3].plot(T, C['g_lato'][k]*10, color='gray', label='g di lato ×10'); ax[3].set_xlabel('t (s)')
    for x in ax: x.legend(loc='upper left', fontsize=8); x.grid(alpha=.3)
    for e in E:
        if e['tipo'] == 'segno' and da <= e['t'] <= al: [x.axvline(e['t'], color='orange') for x in ax]
    g = os.path.join(D, nome+'.png'); f.savefig(g, dpi=90); print('\ngrafico', g)
    vid = [x for x in os.listdir(D) if x.startswith('video')]
    if vid:
        m0, m1 = C['ms'][k[0]]/1000, C['ms'][k[-1]]/1000; foto = os.path.join(D, nome+'_video.jpg'); passo = max((m1-m0)/12, .07)
        r = subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', os.path.join(D, vid[0]), '-vf', f"trim={m0:.3f}:{m1+.05:.3f},setpts=PTS-STARTPTS,fps={1/passo:.4f},tile=3x4", '-frames:v', '1', foto], capture_output=True, text=True)
        print('fotogrammi', foto if r.returncode == 0 and os.path.exists(foto) else 'NON riusciti: '+r.stderr[-200:], f'(uno ogni {passo:.2f} s, da sinistra a destra)')

if a.segno:
    e = next((e for e in E if e['tipo'] == 'segno' and e['n'] == a.segno), None) or sys.exit('Segno inesistente'); zoom(e['t']-3, e['t']+2, f'segno_{a.segno}')
elif a.da is not None: zoom(a.da, a.a if a.a is not None else a.da+5, f'tratto_{a.da:g}')
else: riassunto()
