"""Percorsi comuni ai test: tutto relativo alla cartella del progetto, così i test girano ovunque.

Uso: dalla cartella del progetto,  .venv/bin/python tests/giri_e_salti.py 110
Serve:  python3.12 -m venv .venv && .venv/bin/pip install playwright numpy pillow matplotlib
        .venv/bin/python -m playwright install chromium

Il gioco è fatto di moduli JavaScript e il browser li carica solo da un server (http://), non da un file (file://).
Per questo ogni test accende da solo un piccolo server locale, visibile solo da questo computer, che si spegne con lui.
"""
import os, threading
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))     # cartella del progetto
# BANCO_GIOCO: prova un'altra copia del gioco (es. una versione vecchia) con gli stessi test
GAME = os.path.abspath(os.environ.get('BANCO_GIOCO', ROOT))


class _Silenzioso(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')                   # mai una versione vecchia dalla cache
        super().end_headers()


def servi(cartella):
    """Accende un server sulla cartella (porta libera scelta dal sistema) e ne restituisce l'indirizzo."""
    srv = ThreadingHTTPServer(('127.0.0.1', 0), partial(_Silenzioso, directory=cartella))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{srv.server_address[1]}/'


ROOT_URL = servi(GAME)
PAGE = ROOT_URL + 'index.html'
INDEX = os.path.join(GAME, 'index.html')
THREE = os.path.join(ROOT, 'vendor', 'three.min.js')                    # Three.js r128 locale, per i test 3D
OUT = os.environ.get('BANCO_OUT', os.path.join(ROOT, 'tests', 'output'))  # screenshot, wav e grafici dei test
os.makedirs(OUT, exist_ok=True)
