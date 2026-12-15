"""Percorsi comuni ai test: tutto relativo alla cartella del progetto, così i test girano ovunque.

Uso: dalla cartella del progetto,  python3 tests/giri_e_salti.py 110
Serve:  pip install playwright numpy pillow matplotlib  &&  python3 -m playwright install chromium
"""
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))     # cartella del progetto
PAGE = 'file://' + os.path.join(ROOT, 'index.html')                     # il gioco aperto come file
ROOT_URL = 'file://' + ROOT + '/'
INDEX = os.path.join(ROOT, 'index.html')
THREE = os.path.join(ROOT, 'vendor', 'three.min.js')                    # Three.js r128 locale, per i test 3D
OUT = os.path.join(ROOT, 'tests', 'output')                             # screenshot, wav e grafici dei test
os.makedirs(OUT, exist_ok=True)
