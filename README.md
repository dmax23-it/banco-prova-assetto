# Banco prova assetto

Gioco di corse con visuale dall'alto, ispirato a **GeneRally**, nato per imparare come si costruisce un gioco
e come funziona la dinamica di un'auto. Oggi è una sola pagina HTML (`index.html`, circa 2050 righe) con
fisica, audio, 2D, 3D e interfaccia tutti dentro.

- Versione pubblicata (artifact): https://claude.ai/artifact/9542DgxhFVqWhZfxPkiRH5
- Lista delle cose da fare: https://claude.ai/artifact/DAP4j2RFsKiqsS1axhZ8o9 (copia in `TODO.md`)
- Storia delle modifiche: `STORIA.md`

---

## 1. Come si avvia

Il gioco è un file solo, ma **va servito da un piccolo server locale**. Aperto come file funziona quasi tutto,
ma il browser blocca il caricamento dei suoni registrati (`snd/`).

```bash
cd banco-prova-assetto
python3 -m http.server 8000
# poi apri http://localhost:8000 in Chrome
```

Three.js (la libreria 3D) oggi viene caricato da internet (cdnjs, versione r128). Una copia identica è in
`vendor/three.min.js` per giocare offline e per i test. Per usarla, nel `<script src=…>` in fondo a
`index.html` sostituisci l'indirizzo cdnjs con `vendor/three.min.js`.

**Comandi:** frecce o WASD · spazio freno a mano · R riparti · M audio · T telemetria. Il controller Xbox
funziona con l'API Gamepad del browser (premi un tasto per collegarlo) e ha la vibrazione.

---

## 2. Com'è fatto `index.html`, sezione per sezione

I numeri di riga sono quelli di oggi e cambieranno. Cercare i titoli delle sezioni: sono blocchi
`/* ===== TITOLO ===== */`.

| Riga circa | Sezione | Cosa c'è |
|---|---|---|
| 1–213 | HTML e CSS | pannello regolazioni, HUD, telemetria, minimappa, comandi |
| 214 | **PARAMETRI REGOLABILI** | `P` (tutti i parametri), `SL` (definizione dei cursori: chiave, etichetta, min, max, passo, formato, gruppo), `GROUPS`, `STYLES` (Arcade/Simulazione), `TYRES`, `PRESETS`, `CARS` (le tre auto), `CAR_KEYS` |
| 285 | **COSTANTI DEL MODELLO** | `L`, `T` (passo e carreggiata, presi dai cursori), `applyCar()`, `tyre()` (curva della gomma) |
| 321 | Pista | `HALF` (metà larghezza, 9 m), `CTRL` (punti di controllo), superfici (`ASPH`, `KERB`, `GRASS`, `GRAVEL`, `WALL`) rasterizzate in `TMAP` |
| 340 | **TERRENO** | `HmR` (colline + salto), `HjR`/`jumpProf`/`JMP` (il salto), `HbR` (tratto ondulato), `Hm`/`Hb`/`Hall` |
| 393 | `buildCenterline` | linea centrale Catmull-Rom ricampionata a 1 m → `CL`, `TAN`, `CURV`, `N` |
| 419 | **TRAIETTORIA IDEALE** | algoritmo K1999 (Rémi Coulom) → `RL`, `RL_DS`, `RCURV`, `RL_W` (lascia il 10% della pista libero) |
| 501–760 | **`step(dt)`: LA FISICA** | vedi sezione 3 |
| 761 | CRONOMETRO | giri, settori, fantasma |
| 803 | DISEGNO | camera (`updateCam`), texture della pista |
| 902 | **ASSISTENZA VELOCITÀ** | `computeProfile` → `VPROF` (velocità massima per punto, con frenata all'indietro), `speedState`, `WARN_T` (anticipo dell'avviso), `drawSpeedLine` |
| 943–1010 | disegno 2D | ombreggiatura del rilievo, pista, piazzale |
| 1011–1295 | **VISTA 3D (Three.js)** | `init3D` (scena, terreno deformato, `buildCar`, scintille, ombra in volo), `poseCar`, `draw3D` |
| 1296–1395 | disegno 2D di auto, minimappa, frecce, scintille, segni delle gomme | |
| 1396 | TELEMETRIA | `showTel` (carichi, deriva, grip usato, pendenze, volo, pianale…) |
| 1472 | CICLO DI GIOCO | fisica a passo fisso 1/240 s, disegno a ogni fotogramma; `readPad` (controller) |
| 1503 | **MARCE VIRTUALI** | ⚠️ solo per suono e telemetria: **la fisica non ha marce**, usa una curva di potenza (vedi limiti) |
| 1520 | **AUDIO** | `makeEngineModel` (motore fisico a guide d'onda), motore registrato (`snd/`), `audioInit` (sintesi in `ScriptProcessorNode`: motore, stridio, vento, rotolamento, cordoli, urti, tamponi, strisciata), `audioUpdate` |
| 1778 | `updateSparks` | scintille del pianale |
| 1789 | `frame` | il ciclo principale |
| 1812 | COMANDI | tastiera, `resetCar` |
| 1847 | pannello regolazioni | costruzione dei gruppi, `syncUI`, preset, curva gomma disegnata |
| 1946 | **ASSETTI SALVATI** | "I miei assetti" (solo assetto) e "Le mie auto" (solo auto), in `localStorage`; ultime regolazioni salvate a ogni modifica |
| fondo | `window.__sim` | **porta per i test**: espone stato, `step`, parametri, profilo velocità, audio |

---

## 3. Il modello fisico (`step`)

Passo fisso **1/240 s**, Eulero semi-implicito. Un'auto è un corpo rigido 2D (x, y, imbardata) più
tre gradi di libertà della scocca: **rollio** `phi`, **beccheggio** `th`, **scuotimento verticale** `zb`.

1. **Terreno sotto le ruote.** Pendenze `gx`, `gy`, curvatura verticale → fattore di carico `lf` (cresta:
   l'auto si alleggerisce, compressione: si schiaccia). Per ogni ruota l'altezza della strada rispetto al
   piano dell'auto `rd[i]` (dossi).
2. **Salto.** Se `lf < 0` (il suolo scende più in fretta di quanto l'auto cada) l'auto stacca: `car.air`,
   quota `car.z`, velocità verticale `car.vz` (pendenza del tratto appena percorso). In volo nessuna gomma
   tocca. All'atterraggio la velocità verticale relativa va tutta nelle sospensioni.
3. **Carichi.** Statico + trasferimento longitudinale e laterale (molle, barre, ammortizzatori, peso
   `wtScale`) + scuotimento verticale. **Tampone** oltre il 72% dell'altezza da terra (progressivo).
   **Pianale**: contatto duro per assale quando la compressione supera l'altezza da terra → spinge su la
   scocca, frena (attrito 0,45), toglie carico alle gomme. Carico per gomma limitato a 4× quello statico.
4. **Gomme.** Curva personalizzata (`tyre()`): sale a quarto di seno fino al picco (`tPeak` gradi di deriva),
   poi cala esponenzialmente fino a `tSlide` con larghezza `tDrop`. Sensibilità al carico, cerchio d'attrito,
   superfici diverse.
5. **Aiuti.** ESC (frena una ruota), TC, ABS (spento / classico / priorità curva), controsterzo assistito,
   rete anti-testacoda, sterzo che si riduce con la velocità.
6. **Forze esterne.** Aria, rotolamento, gravità lungo la pendenza, barriere.
7. **Integrazione** di velocità, imbardata, rollio, beccheggio, scuotimento.

Le auto (`CARS`) cambiano passo, carreggiata, massa, ripartizione, baricentro, potenza, trazione e
carrozzeria. **Niente cambia di nascosto**: ogni preset muove cursori visibili (regola voluta dall'utente).

---

## 4. Test (`tests/`)

Script Python che aprono il gioco in Chromium senza finestra, lo pilotano tramite `window.__sim` e
misurano. Servono a **verificare prima di consegnare** e a confrontare prima/dopo una modifica.

```bash
pip install playwright numpy pillow matplotlib
python3 -m playwright install chromium
python3 tests/giri_e_salti.py 110        # argomento: potenza in kW
```

| Script | Cosa misura | Riferimento (dicembre 2026) |
|---|---|---|
| `giri_e_salti.py [kW]` | giri col pilota automatico sulla traiettoria, salti, carico massimo | 110 kW: giri 36,0 s validi; salto a 85 km/h: 0,74 s, 0,5 m, atterraggio 2,8 m/s; carico max 4,0 g; nessun NaN |
| `traiettoria_ideale.py [fattore]` | giri seguendo la traiettoria a velocità `VPROF × fattore` | 1,0 → 36,0 s, giri validi |
| `salto_per_velocita.py` | salto a velocità fisse 50–170 km/h: volo, altezza, atterraggio, picco g | morbido fino a ~100 km/h, duro a 120, durissimo a 140 |
| `salto_forme_a_confronto.py '<json>'` | prova forme alternative del salto (`JMP`) senza toccare il codice | |
| `pianale_e_tamponi.py` | tempo sul tampone, sul pianale, dove, energia persa, a 25/15/10 cm | 25 cm: pianale mai; 10 cm: pianale al salto, 11 botte sui tamponi |
| `auto_giri_e_stridio.py` | giri delle 3 auto + distribuzione del volume dello stridio | vecchio stridio 26–36 salti "acceso/spento" per giro, nuovo 0–2 |
| `auto_risposta_sterzo.py` | risposta allo sterzo delle 3 auto (velocità di imbardata, g laterali) | corta +22%, lunga −15% rispetto alla classica |
| `stile_arcade_vs_simulazione.py` | deriva, testacoda, g laterali con i due stili | |
| `salvataggi_auto_e_assetti.py` | salva/carica auto e assetti, incroci, ricarica pagina, esporta | |
| `audio_clic.py [file] [scarico] [muti]` | genera 25 s di audio di un giro e conta i clic (salti di un campione) | 0–4 al limite della soglia (erano 30 prima della correzione) |
| `prestazioni.py` | µs per passo di fisica, ms per blocco audio | cloud 2 core: pista 15–17 µs, piazzale 7 µs; audio motore fisico 4,7% di un core |
| `screenshot_salto.py`, `screenshot_scintille.py`, `screenshot_auto.py` | foto 3D e 2D in `tests/output/` | per il controllo visivo |

I test 3D servono `index.html` e `vendor/three.min.js` attraverso un indirizzo finto (`https://banco.test/`)
e WebGL software (SwiftShader): sono lenti e non dicono nulla sulle prestazioni grafiche vere.

Per fotografare un istante senza che il gioco vada avanti: `window.__freeze = true` ferma il ciclo; poi si
avanza a mano con `__sim.step(1/240)`, `__sim.updateCam(dt)`, `__sim.updateSparks(dt)`.

---

## 5. Limiti noti (da sapere prima di toccare)

- **Un file solo da 2000+ righe.** Prima cosa da fare in Claude Code: dividerlo in moduli
  (`fisica.js`, `terreno.js`, `audio.js`, `vista3d.js`, `vista2d.js`, `interfaccia.js`, `salvataggi.js`)
  senza cambiare comportamento, verificando coi test prima e dopo.
- **Niente marce nella fisica.** La spinta è `min(potenza/velocità, potenza·40)`; le marce sono finte, solo
  per suono e telemetria. Il cambio manuale (lista, voci 7–10) richiede un vero modello di trasmissione.
- **Gomma rigida in verticale e ruota senza massa**: i dossi veloci colpiscono più duro che nella realtà.
- **Tamponi semplificati**: entrano a una percentuale dell'altezza da terra e la loro durezza dipende dalle molle.
  Da rifare con corsa, lunghezza e rigidezza vere (lista, voce 2).
- **Terreno costoso**: è il 60% del costo della fisica (il salto cerca il punto più vicino tra 130). Una mappa
  delle altezze precalcolata dimezza il costo (lista, voce 3).
- **Audio nel processo principale** (`ScriptProcessorNode`, deprecato) e motore fisico calcolato campione
  per campione: costa ed è esposto ai rallentamenti. Piano: tabelle d'onda ricavate dal modello e riprodotte
  coi nodi audio nativi (lista, voce 6). Il mix satura (creste tagliate da `tanh`).
- **Saltello di pochi millisecondi sul labbro** ad alta velocità (stacca e ritocca subito): innocuo, filtrato
  in telemetria con `airT > 0,25 s`.
- La linea di assistenza alla velocità non sa del salto (in volo non si frena).
- Three.js r128 (2021): per gli effetti (occlusione ambientale, bagliore) conviene aggiornare.

---

## 6. Crediti e licenze

- Motore fisico dell'audio: porting di **Antonio-R1/engine-sound-generator** (licenza MIT), basato su
  Baldan et al., *Physically informed car engine sound synthesis*.
- Suoni motore registrati `snd/engine_0…5.wav`: loop di domasx2 su OpenGameArt, licenza **CC0**.
- Traiettoria ideale: algoritmo **K1999** di Rémi Coulom.
- Three.js r128: licenza MIT.
