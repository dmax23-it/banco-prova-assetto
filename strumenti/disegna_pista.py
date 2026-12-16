"""Aiuta a disegnare una pista fatta di TRATTI (quelle con "tratti" in js/piste.js).
I tratti li scrivi tu: [metri, raggio, salita %, inclinazione °]. Qui si controlla che il giro si chiuda, che due pezzi di pista non si tocchino e che
le quote tornino. Le due lunghezze segnate con '?' le trova lo script. Uso: .venv/bin/python strumenti/disegna_pista.py  → stampa i tratti e tests/output/tracciato.png"""
import os, math, numpy as np
from PIL import Image, ImageDraw
# nome, gradi di curva (+ sinistra) oppure metri se dritto, raggio, salita %, inclinazione (+ = più basso a sinistra)
T = [
 ('rettilineo (traguardo a 100 m)', 775, 0, 0, 0), ('salita allo scollino', 145, 0, 4.5, 0),
 ('scollino e semicurva a sinistra', 14, 480, -4, 2), ('staccata', 125, 0, -4, 0),
 ('destra decisa in salita', -124, 48, 6, -8), ('respiro', 75, 0, 6, 0),
 ('prima S: sinistra', 62, 72, 4, 7), ('prima S: destra', -80, 62, 3, -9), ('tra le due S', 35, 0, 2, 3),
 ('seconda S: sinistra', 78, 58, 1, -4), ('seconda S: destra', -62, 66, 0, -10), ('cresta', 75, 0, 0, 0),
 ('destra in discesa', -82, 62, -7, -4), ('dritta in discesa', 95, 0, -7.5, 0),
 ('sinistra in compressione', 34, 85, -6, 10), ('sinistra in compressione, uscita', 30, 85, 5, 10),
 ('prima destra aperta', -58, 120, 5, -8), ('tra le destre', 45, 0, 3, 0), ('seconda destra aperta', -50, 145, 2, -12),
 ('dritta di dietro', '?', 0, 0, 6), ('sinistra', 60, 75, -1, 9), ('dritta verso la parabolica', '?', 0, -1.6, 0), # la strada si inclina PRIMA e la curva stringe DOPO: al contrario l'auto arriva nel raggio stretto quando non ha ancora l'appoggio
 ('la strada comincia a inclinarsi', 50, 0, -1, -6),
 ('parabolica: ingresso largo', -12, 380, 0, -14), ('parabolica: stringe', -18, 240, 0, -23), ('parabolica', None, 165, 0, -30), ('parabolica: allarga', -18, 240, 0, -23), ('parabolica: uscita larga', -12, 380, 0, -14),
 ('la strada torna piana', 60, 0, 0, -6), ('uscita e traguardo', 70, 0, 0, 0)]
def liscia(a, w):
    for _ in range(2): a = np.real(np.fft.ifft(np.fft.fft(a)*np.fft.fft(np.roll(np.r_[np.ones(w)/w, np.zeros(len(a)-w)], -(w//2)))))
    return a
def monta(x, y, T=T):
    ang = -360-sum(t[1] for t in T if t[2] and t[1] is not None); q = iter([x, y]); out = []
    for n, v, r, sa, inc in T:
        v = next(q) if v == '?' else ang if v is None else v
        out.append((n, abs(v)*math.pi/180*r if r else v, math.copysign(r, v) if r else 0, sa, inc))
    return out
def linea(tr, wk=25):
    L = sum(t[1] for t in tr); N = round(L); ds = L/N; e = np.r_[0, np.cumsum([t[1] for t in tr])]; K = np.r_[0, np.cumsum([t[1]/t[2] if t[2] else 0 for t in tr])]
    k = liscia(np.diff(np.interp(np.arange(N+1)*ds, e, K))/ds, wk); k += (np.sign(k.sum())*2*np.pi/ds-k.sum())/N
    th = np.r_[0, np.cumsum(k*ds)[:-1]]; m = th+k*ds/2; p = np.c_[np.cumsum(np.cos(m)*ds), np.cumsum(np.sin(m)*ds)]; return np.r_[[[0, 0]], p[:-1]], p[-1], k, ds
def chiudi():
    v = np.array([300., 350.])
    for _ in range(40):
        f = linea(monta(*v))[1]; J = np.c_[(linea(monta(v[0]+2, v[1]))[1]-f)/2, (linea(monta(v[0], v[1]+2))[1]-f)/2]; v = v-np.linalg.solve(J, f)*.7
    return monta(*v)
if __name__ == '__main__':
    tr = chiudi(); p, r, k, ds = linea(tr); N = len(p); print('giro', N, 'm, non chiude di', np.round(r, 3), 'ingombro', np.ptp(p, 0).round())
    D = np.hypot(*(p[:, None]-p[None]).transpose(2, 0, 1)); ij = np.abs(np.subtract.outer(np.arange(N), np.arange(N))); D[np.minimum(ij, N-ij) < 130] = 1e9; a = np.unravel_index(D.argmin(), D.shape); print('punti più vicini', D.min().round(), 'm ai metri', a)
    h = 0; s = 0
    for t in tr: print(f'    [{t[1]:.1f}, {t[2]:g}, {t[3]:g}, {t[4]:g}],   // {s:.0f}: {t[0]}'); s += t[1]; h += t[1]*t[3]/100
    print('dislivello che avanza', round(h, 2), 'm'); g = 1400/np.ptp(p, 0).max(); im = Image.new('RGB', (1500, int(np.ptp(p[:, 1])*g)+100), 'white'); d = ImageDraw.Draw(im)
    f = lambda q: (50+(q[0]-p[:, 0].min())*g, im.height-50-(q[1]-p[:, 1].min())*g); d.line([f(q) for q in p]+[f(p[0])], fill='#555', width=int(24*g)); [(d.text(f(p[i]), str(i), fill='red')) for i in range(0, N, 100)]
    im.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tests', 'output', 'tracciato.png'))
