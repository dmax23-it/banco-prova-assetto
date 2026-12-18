"""Misura quanto «suona forte» un pezzo di audio del gioco, come fanno le TV e le console: volume percepito e picchi.

Idea presa dalla skill pubblica «audio-design» (misura con ffmpeg ebur128) e adattata a noi.
Il WAV lo prepara tests/audio_clic.py, che calcola l'audio di un giro senza altoparlanti:
  <cartella principale>/.venv/bin/python tests/audio_clic.py index.html 128                  → tests/output/render_128.wav
  BANCO_MOTORE=quattro <stesso comando>                                                     → motore a campioni
Poi, dalla cartella del progetto:
  <cartella principale>/.venv/bin/python .claude/skills/audio-mix/scripts/misura_volume.py [file.wav ...]
Senza argomenti misura tests/output/render_128.wav.

Cosa stampa, per ogni file:
  LUFS integrato  = volume medio come lo sente l'orecchio su tutto il pezzo (più vicino a 0 = più forte)
  LRA             = quanto cambia il volume tra le parti piano e quelle forti, in LU (dB)
  picco vero      = il punto più alto dell'onda dopo la conversione per gli altoparlanti (dBTP); sopra −1 rischia di gracchiare
  oltre 0,99      = quanti campioni sono già al limite (tagliati): devono essere 0
ATTENZIONE: audio_clic.py prende il suono PRIMA del volume generale (cursore «Volume»): il file è il gioco al 100%.
"""
import os, re, subprocess, sys, wave
import numpy as np

QUI = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(QUI, '..', '..', '..', '..'))
OBIETTIVO = (-18.0, 2.0)   # LUFS ±: riferimento Sony ASWG-R001 per apparecchi portatili; per noi (telefono, Mac) è una STIMA ragionevole
PICCO_MAX = -1.0           # dBTP: stesso riferimento


def ebur128(path):
    """Chiede a ffmpeg la misura secondo la norma ITU-R BS.1770 (la stessa di TV e piattaforme)."""
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'],
                       capture_output=True, text=True)
    t = r.stderr[r.stderr.rfind('Summary:'):]
    num = lambda chiave: float(re.search(chiave + r':\s+(-?[\d.]+|-inf)', t).group(1))
    return num(r'I'), num(r'LRA'), num(r'Peak')


def campioni(path):
    with wave.open(path) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
        return x, w.getframerate()


def main():
    files = sys.argv[1:] or [os.path.join(ROOT, 'tests', 'output', 'render_128.wav')]
    lo, tol = OBIETTIVO
    print(f'{"file":34} {"durata":>7} {"LUFS":>7} {"LRA":>5} {"picco vero":>11} {"oltre 0,99":>10}  giudizio')
    for f in files:
        if not os.path.exists(f):
            print(f'{os.path.basename(f):34} manca: prima tests/audio_clic.py (vedi in testa a questo file)'); continue
        x, sr = campioni(f); I, LRA, pk = ebur128(f); tagli = int((np.abs(x) > 0.99).sum())
        note = []
        if I < lo - tol: note.append(f'piano ({I - lo:+.1f} dal riferimento)')
        if I > lo + tol: note.append(f'forte ({I - lo:+.1f} dal riferimento)')
        if pk > PICCO_MAX: note.append('picco oltre −1 dBTP')
        if tagli: note.append('campioni tagliati')
        print(f'{os.path.basename(f):34} {len(x) / sr:6.1f}s {I:7.1f} {LRA:5.1f} {pk:+10.1f}  {tagli:10d}  {"; ".join(note) or "nel riferimento"}')
    # il cursore «Volume» del gioco: oggi il guadagno è il valore del cursore (lineare); la skill consiglia il quadrato
    print('\nCursore «Volume» → di quanto si abbassa il suono (dB rispetto al 100%)')
    print('  posizione   oggi (lineare)   al quadrato')
    for v in (1.0, 0.8, 0.6, 0.5, 0.4, 0.2, 0.1):
        db = lambda g: 20 * np.log10(g)
        print(f'  {v * 100:6.0f} %   {db(v):10.1f} dB   {db(v * v):10.1f} dB')
    print('  (circa −10 dB = «la metà del volume» per l\'orecchio: oggi ci si arriva solo al 32% del cursore, al quadrato al 56%)')


main()
