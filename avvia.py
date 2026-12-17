#!/usr/bin/env python3
"""Accende il gioco:  python3 avvia.py   (poi apri http://localhost:8000 in Chrome; Ctrl+C per spegnere)

Perché non basta "python3 -m http.server": il browser chiede i moduli JavaScript quasi tutti insieme e quel server tiene
in attesa solo 5 connessioni. Se ne arriva una di troppo la rifiuta, manca un modulo e il gioco non parte
(misurato: 2 avvii falliti su 80). Qui la coda è di 128. In più dice al browser di non tenere copie vecchie dei file.
Il server è visibile solo da questo computer.
"""
import os, re, sys
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

CARTELLA = os.path.dirname(os.path.abspath(__file__))


class Server(ThreadingHTTPServer):
    request_queue_size = 128


class Risposte(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_POST(self):
        """Il registratore del gioco (js/registratore.js) manda qui i suoi pezzi: si aggiungono in coda a registrazioni/<data>/<file>.
        Si accettano solo quei file, e solo dalla pagina del gioco: un altro sito aperto nel browser non può mettere quell'intestazione (il browser glielo vieta) né un nome diverso nell'indirizzo."""
        via = re.fullmatch(r'/registra/(\d{4}-\d\d-\d\d_\d{6})/(guida\.csv|eventi\.jsonl|scheda\.json|video\.(?:webm|mp4))', self.path)
        casa = self.headers.get('Host', '').rsplit(':', 1)[0]
        try: lungo = int(self.headers.get('Content-Length', ''))
        except ValueError: lungo = -1
        if not via or casa not in ('localhost', '127.0.0.1') or self.headers.get('X-Banco-Prova') != '1' or not 0 <= lungo <= 32_000_000:
            self.close_connection = True; return self.send_error(403)
        dati = self.rfile.read(lungo)
        if len(dati) != lungo: return self.send_error(400)          # pezzo arrivato a metà: il gioco lo rimanda
        cartella = os.path.join(self.directory, 'registrazioni', via[1]); os.makedirs(cartella, exist_ok=True)
        with open(os.path.join(cartella, via[2]), 'ab') as f: f.write(dati)
        self.send_response(204); self.end_headers()

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


def crea(cartella=CARTELLA, porta=0):
    """Server pronto sulla cartella; porta 0 = una libera qualsiasi (la usano i test)."""
    return Server(('127.0.0.1', porta), partial(Risposte, directory=cartella))


if __name__ == '__main__':
    porta = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    try:
        srv = crea(porta=porta)
    except OSError:
        sys.exit(f'La porta {porta} è già occupata: forse il gioco è già acceso su http://localhost:{porta}\n'
                 f'Altrimenti prova un\'altra porta:  python3 avvia.py {porta + 1}')
    print(f'Gioco acceso: http://localhost:{porta}   (Ctrl+C per spegnere)', flush=True)
    try: srv.serve_forever()
    except KeyboardInterrupt: print('\nSpento.')
