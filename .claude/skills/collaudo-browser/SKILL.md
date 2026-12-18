---
name: collaudo-browser
description: >
  Collaudo del Banco prova assetto nel browser con gli input veri (tastiera, controller finto, tasti touch) su Mac,
  portatile basso e telefono in verticale e orizzontale: l'auto parte, sterza, frena, riparte; tachimetro d'accordo
  con la fisica; errori di pagina; perdita della scheda video. Usala prima di consegnare un cambiamento a comandi,
  interfaccia, HUD, pannello, telefono o 3D, quando Lorenzo dice «sul telefono non va», «il tasto non risponde»,
  «schermo nero», e prima di ogni pubblicazione. Non serve per la fisica (giri_e_salti, Guido) né per l'audio (audio-mix).
---

# Collaudo nel browser

Adattata dalla skill pubblica `web-game-playtest` (raccolta `gamedev-skills/awesome-gamedev-agent-skills`, dicembre 2026).
Di quella teniamo le regole. Il suo programma in Node non lo usiamo: i nostri test sono in Python con Playwright (`tests/_comune.py`).

## Il principio: guidare come una persona, leggere come un ingegnere
I test di fisica scrivono in `window.__sim` (es. `S.input.gas=1`), e per la fisica va bene: si prova il motore, non il volante.
Così però non si scopre se **il tasto arriva all'auto**: un tasto touch coperto, un tasto che non viene letto, un riquadro sopra il pulsante.
Qui la regola è opposta:
- **gli input passano dalla strada vera**: `keyboard.down`, il mouse (o il dito) sul tasto `#pad button[data-k=…]`, il controller finto `window.__gp`;
- `window.__sim` si **legge** soltanto (velocità, direzione, `stato.simT`), mai si scrive lo stato che si sta verificando;
- ogni prova è **prima → input → dopo**, e il dopo deve essere diverso dal prima: un test che controlla un valore già vero passa anche se il tasto è rotto.

## Come si usa
Dalla cartella del progetto (copia di lavoro compresa), col Python della cartella principale:
```bash
"/Users/lorenzo/Documents/Giochino Auto/banco-prova-assetto/.venv/bin/python" .claude/skills/collaudo-browser/scripts/collaudo_browser.py
```
Si possono scegliere gli schermi: `… collaudo_browser.py mac telefono_v`. Gli schermi sono `mac` 1440×900, `basso` 1024×600 (portatile piccolo), `telefono_v` 390×844 e `telefono_o` 844×390 (touch, densità 3).
Ci mette circa 40 s per tutti e quattro. Esce con 1 se qualcosa fallisce. Le foto vanno in `tests/output/collaudo_browser/<schermo>_<fase>.png`.
`BANCO_GIOCO=<cartella>` prova un'altra copia del gioco (come gli altri test).

Le prove sono queste:
1. **Apertura**: lo schermo non è nero né piatto (luce e varietà dei colori della foto).
2. **Gas** 2 s: l'auto supera i 15 km/h, la scritta del tachimetro concorda con la fisica (±6 km/h) e il tempo della simulazione scorre.
3. **Sterzo** 0,5 s: la direzione cambia. **Freno** 1,5 s: l'auto rallenta di almeno 10 km/h.
4. **Riparti**: tasto R sul Mac; sul telefono il pulsante «Riparti» solo se è visibile, altrimenti la prova viene saltata e lo dice.
5. **Controller finto** (solo `mac`): Y riparte, grilletto e levetta guidano.
6. **Perdita della scheda video** (solo con la vista 3D): `WEBGL_lose_context` la toglie e la ridà, come fa l'iPhone quando cambi app o manca memoria. Il gioco deve ripartire e la foto dopo deve somigliare a quella prima.
7. **Errori**: errori della pagina, errori della console, file che non arrivano e risposte 4xx/5xx devono essere zero.

## Dopo il test: guardare le foto
Che il test passi non basta: vanno **aperte le foto** (regola 3 del CLAUDE.md, giudice separato per i cambiamenti visibili). Cosa cercare:
- tasti touch che coprono l'auto o il tachimetro; scritte tagliate; il pannello che sul telefono in verticale schiaccia la pista;
- su `basso`: riquadri che si sovrappongono, il tachimetro sotto la legenda dei comandi;
- che `2_gas` e il numero del test raccontino la stessa cosa (auto ferma in foto ma «ok» nel test = qualcosa non torna).

## Quando aggiungere una prova
Ogni volta che nasce un comando nuovo (cambio manuale, riavvolgimento, menu del garage col controller), si aggiunge la sua prova «prima → input → dopo» in `schermo()`,
con l'input vero e la lettura da `__sim`. Due trappole già note:
- **tasto tenuto premuto**: `keyboard.press` dura un istante e può cadere tra due passi di fisica. Per i comandi continui serve `down`, poi l'attesa, poi `up`;
- **ripetizione del tasto**: tenendo premuto, il sistema rimanda il tasto più volte (`e.repeat`). Per i comandi a scatto (cambio marcia, riavvolgi) va provato che una pressione lunga conti **una volta sola**.

## Limiti onesti
- Il telefono è **emulato**: dimensioni, tocco e densità sì; la velocità della scheda video, il calore e Safari vero no. La prova sull'iPhone vero resta (TODO 35).
- La perdita della scheda video è simulata in Chromium sul Mac. Che l'iPhone la provochi davvero è noto in generale, ma non è misurato su questo gioco.
- Il controller è finto (`window.__gp`): non prova la vibrazione vera né i controller diversi dall'Xbox.

## Primo risultato (18 dicembre 2026)
Su tutti e quattro gli schermi tastiera, touch e controller fanno il loro dovere e non c'è nessun errore.
**Perdita della scheda video: il gioco riparte, ma il suolo torna nero.** Cordoli, barriere, alberi e auto ricompaiono, l'erba e l'asfalto no (luce media della foto da 68 a 38).
Probabilmente sono le immagini del suolo costruite da `suolo.js`/`vista2d.js`, che dopo il ripristino nessuno ricarica (è un'ipotesi, non verificata). È la voce 52 del TODO.
