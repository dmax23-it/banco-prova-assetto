# Banco prova assetto

Gioco di corse con visuale dall'alto, ispirato a **GeneRally**, nato per imparare come si costruisce un gioco
e come funziona la dinamica di un'auto. È una pagina web senza passaggi di compilazione: `index.html`, uno stile
e 29 moduli JavaScript in `js/`.

- **Per giocare, anche dal telefono:** https://dmax23-it.github.io/banco-prova-assetto/ (GitHub Pages: si aggiorna a ogni push su `main`)
- Versione vecchia (artifact, non aggiornata): https://claude.ai/artifact/9542DgxhFVqWhZfxPkiRH5
- Lista delle cose da fare: https://claude.ai/artifact/DAP4j2RFsKiqsS1axhZ8o9 (fa fede `TODO.md`, più aggiornata)
- Storia delle modifiche: `STORIA.md`
- Versioni pubblicate e giudizio di Lorenzo: `VERSIONI.md` (il numero si legge accanto al titolo e in pausa)

---

## 1. Come si avvia

**Va servito da un piccolo server locale.** Aperto con doppio clic non parte: il browser carica i moduli JavaScript
(e i suoni in `snd/`) solo da un indirizzo `http://`.
Usare `avvia.py` e non `python3 -m http.server`: quello tiene in attesa solo 5 connessioni e con tanti moduli ogni tanto
ne perde uno, e il gioco non parte (2 volte su 80; con `avvia.py` 0 su 240).

```bash
cd banco-prova-assetto
python3 avvia.py
# poi apri http://localhost:8000 in Chrome
```

Three.js (la libreria 3D, versione **187**) è in `vendor/`: il gioco non ha bisogno di internet, a parte i caratteri delle
scritte. Sono i file ufficiali del pacchetto npm `three@0.187.0`, non modificati. Per aggiornarla: sostituire
`three.module.js` e `three.core.js`, poi confrontare le immagini prima e dopo (luci e colori cambiano spesso).

**Comandi:** frecce o WASD · spazio freno a mano · R riparti · M audio · T telemetria · Esc pausa (anche col pulsante ❚❚ e col tasto Menu del
controller) · **P prestazioni** (nascosto). **F schermo intero** · **C modello di guida successivo** · **V registra** · **N segna un momento**. Dal controller: croce destra/sinistra modello di guida, Vista registra, X segna. Le sezioni del pannello si aprono e chiudono con la freccia e sono raccolte in sei macro categorie (Guida, Auto, Assetto, Aiuti e stile di guida, Schermo e suono, **Solo sviluppatore**). In «Solo sviluppatore», arancione, stanno i cursori che il cliente finale non potrà toccare (`SOLO_SVILUPPO` in `parametri.js`), in sezioni «… · sviluppo», più «Di serie». Ogni riquadro si chiude con la sua × e si riapre dal menu ☰; la linguetta sul
bordo destro apre e chiude le regolazioni. Il controller Xbox
funziona con l'API Gamepad del browser (premi un tasto per collegarlo) e ha la vibrazione.

---

## 2. Com'è fatto il codice, modulo per modulo

`index.html` contiene solo la pagina (pannello, HUD, testi); lo stile è in `css/stile.css`; il gioco è in `js/`,
diviso in **moduli ES**: ogni file dichiara in testa cosa usa dagli altri (`import`) e cosa offre (`export`).

**Le dipendenze vanno in un verso solo.** Ogni modulo importa solo da quelli più in alto in questa tabella, mai
all'indietro. Lo controlla `tests/dipendenze.py`.

| Modulo | Cosa c'è |
|---|---|
| `stato.js` | **`stato`**: tutto ciò che cambia ed è condiviso tra moduli (modalità, tempo, passo e carreggiata, vista, giro migliore…). **`ganci`**: i campanelli con cui un modulo di base avvisa chi sta sopra. `G3` (scena 3D), `$` |
| `parametri.js` | `P` (tutti i parametri), `SL` (definizione dei cursori), `GROUPS`, `STYLES`, `TYRES`, `PRESETS`, `CARS`, `CAR_KEYS`, `fabbrica()` (assetto di fabbrica delle auto speciali), `stile()`, `tyre()` (curva della gomma), `DT`, `URTI` (soglie in m/s dei livelli di fondocorsa e sottoscocca) |
| `piste.js` | **`PISTE`**: i dati di ogni pista (punti, colline, rilievi, tratto in terra, cartelli). Per aggiungerne una basta un altro blocco. La terza, «Parabolica», «Bacino Arido», «Onda Costruita», «Il Muggito», «Tre Alzate», «Sala Torture», «Scala di Pietra», «Vetro Nero», «I Tre Guadi», «Serpente a Sonagli», «Le Dune» e «Acqua Rossa» sono **a tratti**: vedi sotto |
| `pista.js` | `caricaPista(id)` ricalcola tutto da `PISTE`: superfici rasterizzate in `TMAP`, linea centrale `CL`/`TAN`/`CURV`/`N`, **traiettoria ideale** K1999 (`RL`, `RL_DS`, `RCURV`, `RL_W`), `terrainAt`, `nearestIdx` |
| `terreno.js` | altezze: colline, salto e dossi (`HmR`, `JMP`), tratto ondulato, cunette, buche e avvallamenti (`HbR`, `rilievo`), `Hm`/`Hb`/`Hall` |
| `cronometro.js` | giri, settori, fantasma |
| `fisica.js` | **`step(dt)`**, stato dell'auto (`car`, `tel`, `input`), eventi brevi (`EV`). Vedi sezione 3 |
| `assistenza.js` | `computeProfile` → `VPROF` (velocità massima per punto), `speedState`, `aggiornaLinea` (quando mostrare la linea sulla pista) |
| `urti.js` | urti tra auto: rettangoli orientati, spinta e attrito con massa e rotazione vere (`urta`), due cursori (`URTO`) |
| `piloti.js` | **i piloti virtuali**: `PILOTI` (caratteri), cosa vedono (in ritardo), `decidi` (punteggi delle mosse, 10 volte al secondo), `guida` (sterzo, gas, freno). Vedi sezione «Gara» |
| `riavvolgi.js` | riavvolgimento (Y sul controller, Q sulla tastiera; la moviola `avviaNastro`/`passoNastro` lo fa vedere all'indietro a 4×, poi si riparte con A o X): una foto dello stato della tua auto ogni 1/60 s per gli ultimi 10 s, e `riavvolgi(s)` la rimette. Anche in gara: avversari, teste dei piloti, classifica e caso (foto 30 al secondo) Cursori in `RIAVV`, sezione «Riavvolgi». Test: `tests/riavvolgi.py` |
| `gara.js` | griglia, semaforo, `passoGara(dt)` (al posto di `step` quando si gareggia), scia, classifica, rimessa in pista; `GARA` sono le scelte del pannello |
| `motore.js` | **motore e cambio veri**: curva di coppia come elenco di punti (`curva`), rapporti, punti di cambiata, cambio automatico, frizione, freno motore, limitatore (`trasmissione`, chiamata da `step`), `marciaPer` |
| `audio.js` | giri e marcia da mostrare e suonare (quelli veri di `motore.js`), motore registrato (`snd/`), `audioInit`, `audioUpdate`, `inviaAudio` (spedisce i valori al filo dell'audio), vibrazione |
| `sintesi.js` | il calcolo del suono, **su un filo a parte** (AudioWorklet): `makeEngineModel` (motore a guide d'onda), **`MIX`** (volume di ogni suono), `voceTampone` e `voceLamiera` (i colpi), **`voceCampioni`** (motore a campioni), `creaSintesi`. Non importa niente |
| `campioni.js` | `SERIE` (i suoni a campioni offerti dal gioco), `leggiSerie`: apre il WAV dell'officina, lo controlla e calcola forza e somiglianza dei pezzi |
| `vista2d.js` | telecamera (`updateCam`), texture, pista e piazzale 2D, minimappa, segni delle gomme, scintille |
| `cerchi.js` | il catalogo dei cerchi (`CERCHI`: chiave, nome, disegno) e quale porta di serie ogni auto (`DI_SERIE`). Solo numeri e colori, niente Three.js |
| `forme.js` | il disegno delle sette auto speciali (Dieta e Orecchietta comprese): sagome, vetri, fari, particolari, ali che si inclinano coi cursori. Solo numeri e colori, niente Three.js |
| `carrozzeria.js` | il modello 3D delle auto, fatto di numeri: scocca, vetri, parafanghi sulla misura delle ruote, ruote col cerchio preso da `cerchi.js`, luci di stop. `costruisciAuto()`; `iconaCerchio()` (le figurine del pannello); il cielo finto che si riflette su vernice e vetri |
| `suolo.js` | grana, macchie e striscia gommata della vista 3D: rumore moltiplicato sul colore dalla scheda video, niente immagini più grandi. `vestiSuolo()` |
| `bordi.js` | cordoli, righe bianche, traguardo a scacchi e tacche dei settori della vista 3D, come forme vere stese sul terreno (`stendiBordi()`); i posti delle gomme della barriera (`postiGomme()`) |
| `alberi.js` | gli alberi della vista 3D (pino a tre piani, due latifoglie, varietà col seme fisso) e `aZone()`, che divide alberi e barriere in quadrati di 120 m: quelli fuori schermo non si disegnano |
| `vista3d.js` | Three.js: `init3D`, `poseCar`, `draw3D`; **`LUCE`** (luminosità, sole contro cielo, calore, ombre di contatto, riflessi dell'auto, suolo) e `luceUI3D`, che la porta nella scena |
| `assetti_serie.js` | quello con cui le auto usciranno nel gioco per i giocatori, salvato da Lorenzo nella sezione «Di serie» del pannello. `ASSETTI_SERIE`: assetto di serie per auto speciale (chiavi `FAB_KEYS`), messo da `parametri.js` al posto di `CARS[k].fabbrica` (quello scritto resta in `fabbricaCodice`). `STILE_SERIE`: stile di guida di serie, uguale per tutte le auto (i 13 cursori `CHIAVI_GUIDA`, grip dietro al netto delle gomme larghe): diventa i valori di partenza (`DEF`) e il modello «Stile di serie» in cima al selettore; `null` = «Versione 3». `CRONOLOGIA`: ogni salvataggio con versione, data, cosa (salvato, ripreso, originale), valori e nota. Lo scrive `avvia.py` (`POST /serie`, solo dal Mac, solo dati) |
| `salvataggi.js` | lettura e scrittura in `localStorage`: assetti, auto, ultime regolazioni; `cambiaAuto()` decide cosa succede all'assetto quando si cambia auto |
| `menuauto.js` | il **garage**: schermata a parte per scegliere l'auto e provarla da ferma (vedi «Garage» più sotto). `apriMenuAuto()`, `garageTest` per i test |
| `interfaccia.js` | telemetria, controller e tastiera, `resetCar`, pannello regolazioni, `syncUI`, elenchi degli assetti e delle auto |
| `garaui.js` | sezione Gara del pannello, semaforo, classifica, risultato, «Cosa sta pensando» |
| `registratore.js` | registra video leggero e telemetria di chi guida (tasto V); i file vanno in `registrazioni/` tramite `avvia.py`, e si leggono con `strumenti/leggi_guida.py` |
| `contagiri.js` | marcia, giri e marcia consigliata per la curva (`marciaPer` in `motore.js`, urgenza in `linea`) |
| `prestazioni.js` | contatore nascosto (tasto P): immagini al secondo, ms a fotogramma di fisica, audio, disegno e scheda video; **qualità grafica** (`LIVELLI`, automatica in `controllaQualita`) |
| `schermo.js` | pausa (`stato.pausa`: si ferma il tempo della simulazione, non il disegno), riquadri chiudibili (`RIQ`) e menu per riaprirli; sezioni richiudibili del pannello (ogni `h2` lo diventa da solo), macro categorie (`MACRO`: quali sezioni vanno dove; una sezione non elencata finisce in «Solo sviluppatore») e schermo intero |
| `main.js` | `frame` (il ciclo: fisica a 1/240 s, disegno a ogni fotogramma), avvio, **`window.__sim`** e `window.__freeze` |

Due regole per aggiungere codice:

- **Una variabile cambia e la usano due moduli?** Va in `stato`. Se la usa un modulo solo, resta lì.
  Un modulo non può riassegnare una variabile importata, ma può scrivere `stato.mode='pista'`.
- **Un modulo di base deve avvisare chi sta sopra?** Usa un gancio. Esempio: all'atterraggio la fisica chiama
  `ganci.atterraggio(vrel)`; `audio.js` ci ha appeso la funzione che fa il botto. La fisica non sa che esiste l'audio.

---

### L'officina del suono (`officina/`)

Una pagina a parte, http://localhost:8000/officina/, per costruire la voce di un motore ed esportarla in WAV. **È indipendente:** non
usa file del gioco e il gioco non usa i suoi, quindi non lo appesantisce. Il prezzo è avere due copie del modello sonoro: una correzione
in una non arriva nell'altra. Il gioco parte col suo modello dal vivo; con Audio → «A campioni» suona le serie create qui.

**La serie** (`creaSerie`) è un solo WAV a 16 bit con 40 pezzi: 20 gradini di giri da 900 a 12.000, ognuno a gas aperto e chiuso, più 8 scoppi nello scarico. Circa 4,2 MB.
L'elenco dei pezzi (giri, gas, cicli, posizione) sta nel blocco `moto` del file: **un programma audio che lo riscrive può perderlo**, e il gioco lo rifiuta.
I gradini sono in proporzione (~15%), così nessun pezzo viene accelerato o rallentato più del ~7%. Nel gioco un solo contatore di cicli decide dove leggere
in tutti i pezzi: scoppiano insieme e si sfumano a tempo. Quando far partire gli scoppi (limitatore, rilascio) lo decide `creaSintesi`;
gomme e botte restano calcolate dal vivo. I motori non a campioni mandano lo scoppio nello scarico del modello fisico (`creaScoppi`).
Le serie già pronte (`snd/serie_*.wav`) si rifanno con `strumenti/crea_serie.py`.

| File | Cosa c'è |
|---|---|
| `motore.js` | il modello a guide d'onda, a piena frequenza, e il filo dell'audio per l'ascolto |
| `effetti.js` | equalizzatore → risonanza → grinta → taglio → compressore → volume. Stessa catena per ascolto ed esportazione |
| `campione.js` | campione ripetibile (numero intero di cicli del motore) in WAV mono a 24 bit, 48 kHz; serie completa per il gioco |
| `ricette.js` | elenco dei cursori coi limiti e suoni pronti. Per aggiungere un cursore si parte da qui |
| `main.js` | la pagina: ascolto, grafici, salvataggi nel browser |

Il modello originale manda a ogni cilindro tutta l'onda che torna dallo scarico: oltre i 4 cilindri esplode. Qui l'onda si divide.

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
   `wtScale`) + scuotimento verticale. **Tampone** di gomma negli ultimi millimetri di corsa (`tampone()`:
   corsa `trav`, lunghezza `bsL`, rigidezza `bsK`, per assale), poi metallo contro metallo.
   **Cedimento** (`cedimento()` in `parametri.js`): l'altezza da terra `clr` vale con massa e peso davanti **di serie** del modello. Il carico in più su un assale
   schiaccia le sue molle di peso/(2·rigidezza) (negativo se più leggero): fondo più vicino all'asfalto, tampone prima, scocca disegnata più bassa e inclinata.
   Di serie vale zero e i conti sono quelli di prima. Lo sentono il cursore Massa, il peso davanti e gli stili che lo cambiano.
   Quando non è zero, accanto al cursore «Altezza da terra» compare l'altezza vera davanti e dietro (`altezzaVera` in `parametri.js`).
   **Pianale**: contatto duro per assale quando la compressione supera l'altezza da terra → spinge su la
   scocca, frena (attrito 0,45), toglie carico alle gomme. Carico per gomma limitato a 4× quello statico.
4. **Gomme.** Curva personalizzata (`tyre()`): sale a quarto di seno fino al picco (`tPeak` gradi di deriva),
   poi cala esponenzialmente fino a `tSlide` con larghezza `tDrop`. Sensibilità al carico, cerchio d'attrito,
   superfici diverse. **Convergenza** (`convF/R`): ogni ruota è girata di suo, quindi ha la sua deriva. **Camber**: `pende[i]` in `step` è
   l'inclinazione della ruota sull'asfalto = camber da ferma + rollio − recupero (`recF/R`, dalla compressione di *quella* ruota); `gripCamber()` ne ricava
   il grip, `SPINTA_CAMBER` la spinta di lato. I coefficienti sono stime; con `camS`, `convF` e `convR` a 0 la fisica è identica al bit a quella di prima.
   **Ackermann** (`ack`, di serie 0,6): `angoloRuota()` dà a ogni ruota davanti il suo angolo; 0 = parallele (identico al bit a prima), 1 = ognuna segue il suo cerchio.
5. **Aiuti.** ESC (frena una ruota), TC (`tcCurva` = priorità alla curva: al motore solo il grip che avanza dopo la tenuta di lato), ABS (spento / classico / priorità curva), controsterzo assistito,
   rete anti-testacoda, sterzo che si riduce con la velocità.
6. **Forze esterne.** Aria e rotolamento (`resistenza()` in `parametri.js`, cursori `aria` e `rotola`: di serie 0,42 e 14), gravità lungo la pendenza, barriere.
   **Ruote vere** (cursori `ruoteV`, `mRuota`, `kPneu`, `bsIst`, sezione «Ruote e buche»; solo in questa copia): tra strada e sospensione c'è una ruota che pesa, appoggiata su una gomma che fa da molla. La strada può solo spingere: se il suolo scende troppo in fretta la ruota si stacca e quella gomma non tiene. Quattro sotto-passi per ogni passo di fisica. Con `ruoteV` a 0 la fisica è identica al bit a prima. La velocità consigliata ne tiene conto: `sconnesso` (presa persa sulle buche), `alzata` (ruota interna per aria), `voli` (non oltre 0,32 s in aria).
   **Ammortizzatori a due vie** (cursore `ammEst`, «Ammortizzatori in estensione», gruppo delle sospensioni; di serie 2): l'ammortizzatore frena `ammEst` volte di più quando la sospensione si riapre. Funzione `smorza(c,v)` in `parametri.js`, usata in `fisica.js` (salto e ruote vere: verso del movimento; rollio: media (1+ammEst)/2; beccheggio: verso di `dth`) e in `assistenza.js` (consiglio sulle buche). A 1 la fisica è identica al bit a prima. Misura: colpo alla scocca a 60 km/h sul piazzale, ritorno dopo il primo movimento. Con 1 su e giù 0,14-0,26, con 2 zero per tutte le auto; rollio 0-0,21 (l'Orecchietta resta 0,21 per la gomma dura).
   **Carico aerodinamico** (cursori `alaF`, `alaR`, sezione «Aerodinamica»; di serie 0, quindi le auto senza ali sono identiche al bit a prima): forza verso il basso = coefficiente × velocità², cioè a velocità doppia il carico è quadruplo.
   Preme sulla scocca, non direttamente sulle gomme: schiaccia le molle, abbassa l'auto e da lì arriva alle ruote. Costa aria: resistenza in più = carico / `aeroE` (efficienza dell'auto). Pilota simulato, avversari e linea consigliata ne tengono conto (`conAli`, `frenata` in `assistenza.js`).
7. **Integrazione** di velocità, imbardata, rollio, beccheggio, scuotimento.

Le auto (`CARS`) cambiano passo, carreggiata, massa, ripartizione, baricentro, motore, cambio, trazione e
carrozzeria. **Niente cambia di nascosto**: ogni preset muove cursori visibili (regola voluta dall'utente).

**Auto speciali** (Due Cavilli, Merenders, Catorcham, Porchetta Turbo, Generale Lì, Dieta Integrale, Orecchietta): oltre ai valori dell'auto (`set`) hanno un assetto di fabbrica
(`fabbrica`: molle, barre, ammortizzatori, gomme, freni, camber, ali) e, alcune, gomme dietro più larghe (`larghe`: moltiplica il cursore Grip posteriore
dello stile di guida). Gli aiuti alla guida non li tocca nessuna. Classica, Corta e Lunga non hanno un assetto loro: passando dall'una all'altra resta il tuo.
Passando a una speciale il tuo assetto va in un cassetto (`stato.assetti`) e ricompare al ritorno; ripremere il modello rimette quello di fabbrica.
**Porchetta Turbo, muso del 18 dicembre 2026:** parafanghi davanti con un dorso tondo (sezione a sette punti) che nasce dalla cornice del faro, si fonde col cofano incavato e con la spalla della fiancata e muore alla base del montante; la linea scende verso il muso e finisce in una faccia quasi dritta (13° all'indietro) che porta il faro tondo, senza sporgere; cofano più basso in mezzo; paraurti pieno largo quanto i parafanghi, fronte dritta con gli angoli smussati, fascia di gomma nera a tutta larghezza coi fanali dentro, che continua sul fianco fino al passaruota; prese d'aria sotto. Parabrezza a circa 59° (prima 43°). Dalla Versione 13 niente più «tagli da macellaio» su cofano e tetto (anche nel 2D) e Tazzina di serie. Foto prima/dopo con ruote 1×, 1,5× e 2×: `tests/screenshot_porchetta.py <prefisso> [cartella]` (con `CERCHIO=<chiave>` monta un altro cerchio; i coni del piazzale vengono nascosti).
`miste:true` = può capitare agli avversari nelle gare miste (solo le tre di sempre). `sopra` = particolari nella vista 2D, `pianta` = contorno 2D se non è un rettangolo (allora anche i fari vanno scritti in `sopra`), `archi` = forma dei parafanghi in 3D.
`ali:true` = la carrozzeria si ridisegna quando si muovono i cursori del carico aerodinamico (`alaF`, `alaR`): le ali si inclinano.
Dieta Integrale: rally a quattro ruote motrici. Orecchietta: prototipo da pista con carico forte, ali di fabbrica 0,84 davanti e 1,12 dietro; regolazione sensata da 0/0 a circa 1,38/1,82, oltre le gomme arrivano al loro tetto di carico.
Dati veri, fonti e misure: `collaudi/2026-12-17_0310_cinque-auto.md` (le prime cinque) e `collaudi/2026-12-17_due-auto-rally-e-pista.md` (Dieta e Orecchietta).

---

**Cerchi** (`js/cerchi.js`). Solo estetica: non toccano massa, grip né raggio della ruota, e il pannello lo dice. Ogni auto ha il suo di serie, e qualsiasi cerchio si monta su qualsiasi auto.
- La scelta sta in `stato.cerchio` = `{auto, cerchio}`, oppure `null` = di serie. È fuori da `P` apposta: così non entra nella fisica, non fa risultare l'assetto «cambiato» e non sta negli assetti salvati. Sta nelle ultime regolazioni e, se scelto a mano, in «Le mie auto» (`C.cerchio`).
- Cambiando modello, o ripremendo il modello che si ha, torna quello di serie (`cambiaAuto`). Chiave sconosciuta o salvataggio vecchio: di serie.
- `cerchioDi(auto, scelta)` decide per tutti: il fantasma porta il tuo, un avversario con la tua stessa auto pure, gli altri il loro di serie. Vale anche per un avversario delle gare «miste» che ha per caso il tuo modello.
- **Cambiare un nome:** la parola dopo `nome:` in `CERCHI`. La chiave a sinistra non si tocca, è scritta nei salvataggi.
- **Aggiungere un cerchio:** una voce in `CERCHI`, disegnata con gli attrezzi in cima al file (canale, razza, costola, lastra, mozzo, dadi). La vernice va nel pezzo `opaco`, il metallo in `lucido`: i pezzi per ruota restano tre. Le lastre devono essere convesse. Poi `tests/cerchi.py`, che cerca buchi e facce troppo vicine.
- **Auto nuova:** una voce in `DI_SERIE`; se manca prende le cinque razze.
- **Catalogo:** 20 cerchi. L'ultimo arrivato (18 dicembre 2026) è la **Tazzina** (`tazzina`): disco pieno al centro, cinque razze larghe al mozzo e strette al labbro, vani scuri a goccia, labbro argento chiaro coi bulloncini e razze larghe (due terzi della faccia argento) incassate 9 cm (a ruota 1×) dentro il canale, saldate alla parete, il cerchio scomposto delle coupé turbo anni '90. Dalla Versione 13 è il cerchio di serie della Porchetta (prima il Ciccione, che resta nel catalogo).

**Garage** (`js/menuauto.js`, dal 18 dicembre 2026). Si apre col pulsante «Garage» sopra la pista o «Apri il garage» nel pannello Auto. Il banco intanto si ferma (`stato.menu`, che fa saltare il ciclo in `main.js`).
- **Stessa fisica:** l'auto del garage è un'auto in più (`nuovaAuto`), mossa da `step()` dentro `conAuto`, ferma sul piazzale. I suoi parametri sono quelli che avresti scegliendola dal pannello: `anteprima()` chiama davvero `cambiaAuto` e poi rimette tutto com'era. Sull'auto che guidi tiene il tuo assetto.
- **«Guida questa»** fa quello che fa il pulsante dell'auto nel pannello; sull'auto che guidi non cambia niente. «Torna al banco» non tocca nulla.
- **Alza e lascia:** una gru porta l'auto all'altezza scelta con le ruote libere (`car.air`), poi la lascia cadere. Sotto 1 m/s di velocità l'auto in volo resta piatta.
- **Ruota su un rialzo:** `car.rialzo[i]` in metri si somma al suolo sotto quella ruota. Le auto in pista non ce l'hanno: conti identici.
- **Sacchi da 100 kg:** cambiano massa, peso davanti e altezza del baricentro dell'auto del garage, secondo dove li posi. Stanno sulla linea di mezzo, perché il baricentro di lato non esiste ancora (voce 43). Le molle cedono sotto il carico in più (vedi «Cedimento» nel modello fisico); la scocca parte da dov'era e scende oscillando.
- **Bilance:** i chili sono `Fz/g` di ogni ruota, letti dalla fisica. A riposo sommano la massa (lo controlla `tests/garage.py`).
- Ha un suo disegnatore 3D (WebGLRenderer). Per questo `carrozzeria.js` prepara il cielo finto una volta per ogni disegnatore.
- Si disegna solo la faccia esterna; verso l'auto c'è un fondo semplice. La ruota sinistra è la destra allo specchio, così la girante ha le pale giuste su tutti e due i lati.

## 4. Test (`tests/`)

Script Python che aprono il gioco in Chromium senza finestra, lo pilotano tramite `window.__sim` e
misurano. Servono a **verificare prima di consegnare** e a confrontare prima/dopo una modifica.

```bash
python3.12 -m venv .venv                 # ambiente Python isolato, solo la prima volta
.venv/bin/pip install playwright numpy pillow matplotlib
.venv/bin/python -m playwright install chromium
.venv/bin/python tests/giri_e_salti.py 110        # argomento: potenza in kW (il test ne ricava la coppia)
```

Ogni test accende da solo un server locale. Per provare un'altra copia del gioco (per esempio una versione vecchia):
`BANCO_GIOCO=/percorso/copia .venv/bin/python tests/giri_e_salti.py 110`.

| Script | Cosa misura | Riferimento (dicembre 2026) |
|---|---|---|
| `confronto_esatto.py <cartella vecchia>` | la fisica è **identica al bit** a un'altra versione? 3 auto × 2 stili × 4 percorsi, più cursori, tasti e `__freeze`. Casualità ripetibile solo dentro `step()`. Di serie sull'Originale; con `BANCO_PISTA=dune` (o un'altra) guida su quella pista | per le riscritture: `IDENTICHE AL BIT` |
| `dipendenze.py` | import all'indietro tra i moduli, presenza di `__sim` e `__freeze` | nessuno |
| `giri_e_salti.py [kW]` | giri col pilota automatico sulla traiettoria, salti, carico massimo | 110 kW: giri 32–33 s validi (37–38 fino al 16 dicembre 2026, prima che le gomme di serie tenessero di più); salto a 82 km/h: 0,70 s, 0,46 m, atterraggio 2,7 m/s; carico max 4,0 g; nessun NaN |
| `traiettoria_ideale.py [fattore]` | giri seguendo la traiettoria a velocità `VPROF × fattore` | 1,0 → 32,6 s, giri validi (17 dicembre 2026) |
| `salto_per_velocita.py` | salto a velocità fisse 50–170 km/h: volo, altezza, atterraggio, picco g | morbido fino a ~100 km/h, duro a 120, durissimo a 140 |
| `salto_forme_a_confronto.py '<json>'` | prova forme alternative del salto (`JMP`) senza toccare il codice | |
| `pianale_e_tamponi.py` | tempo sul tampone, sul pianale, dove, energia persa, a 25/15/10 cm | 25 cm: pianale mai; 10 cm: pianale al salto, 11 botte sui tamponi |
| `auto_giri_e_stridio.py` | giri delle 3 auto + distribuzione del volume dello stridio (la formula dello stridio dentro al test è quella vecchia: per quella attuale usare `stridio_e_segni.py`) | giri delle 3 auto |
| `stridio_e_segni.py` | stridio e nero dei segni crescono con lo slittamento | `A POSTO`; i segni cominciano dopo lo stridio: nero 0 in curva al 45% di sterzo, 0,2 al 70%, ~0,6 inchiodando, 0,75 col freno a mano |
| `limitatore.py` | col gas aperto in volo i giri vanno al limitatore | `A POSTO`, 13 colpi al secondo |
| `linea_staccata.py` | la linea compare solo prima delle staccate | `A POSTO`, 3 volte a giro, visibile il 47–49% del tempo |
| `marcia_consigliata.py` | la marcia consigliata compare con la linea, i lampi accelerano fino alla curva, il cambio ci arriva | `A POSTO`; pause da ~0,45 a ~0,17 s |
| `cambio.py` | spinta misurata contro conti in ogni marcia, rapporti, coppia, regime massimo, cambiate, freno motore, limitatore, velocità massima, salvataggi vecchi | `A POSTO`; di serie 0–100 in 6,4 s, massima 186 km/h |
| `officina.py` | officina del suono: 150 motori a caso senza esplosioni, giunzione dei campioni, WAV, pagina, nessun file del gioco; fa le foto e un WAV per suono pronto | `A POSTO` |
| `campioni.py` | motore a campioni: note giuste anche a metà tra due campioni, volume senza buchi salendo di giri, clic, limitatore, file sbagliati, pannello. Salva `campioni_*.wav` da ascoltare | `A POSTO`; volume entro 2 dB dal previsto, 0 clic |
| `scoppi.py` | scoppi al limitatore e in rilascio per ogni motore: corpo (non ticchettii), volume, irregolarità. Salva `scoppi_*.wav` da ascoltare | `A POSTO`; centro 190–350 Hz |
| `pattinata.py` | ruote motrici con velocità propria: giri, limitatore, ritorno della presa, volano, differenziale, freno a mano | `A POSTO`; senza controllo trazione: ruote a +32 km/h sull'asfalto, presa a 43 km/h |
| `screenshot_cambio.py` | foto di Motore e Cambio, PC e telefono | per il controllo visivo |
| `aiuti_graduali.py [tc\|esc\|vicini]` | trazione ed ESP livello per livello: pattinata, drift, testacoda; livelli vicini guidano in modo vicino (manovre in `aiuti_livelli.js`) | `A POSTO`; pattinata in curva 14 / 13 / 11 km/h al 5 / 10 / 15%, zero dal 40% |
| `screenshot_spie.py` | le spie si accendono solo quando l'aiuto lavora, 8 lampi al secondo, riquadro fermo; foto su quattro schermi | `A POSTO` |
| `freni_e_trazione.py` | potenza e ripartizione decidono quali ruote si bloccano, l'ABS lo evita, l'integrale divide la coppia come dice il cursore | `A POSTO`; da 100 km/h: ABS 33 m, ruote bloccate 35 m (frena anche il motore) |
| `fumo.py` | fumo solo quando la gomma striscia davvero (non con ABS o TC), poi sparisce; foto 3D e 2D, fotogrammi al secondo | `A POSTO`; col massimo di fumo resta a 60 |
| `vibrazione.py` | limite, ABS, blocco e cordoli danno segnali diversi; quanta parte del giro vibra | `A POSTO`; ~60% del giro in silenzio |
| `screenshot_freni.py` | foto di spia ABS, ruote bloccate e pannello | da guardare |
| `auto_nuove.py [auto] [regole\|misure]` | le sette auto speciali (sulla Parabolica l'Orecchietta ha un pilota simulato con la mano più calma sopra i 160 km/h): prestazioni, testacoda, giri sulle tre piste, assetto di fabbrica, salvataggi, gare, pulsanti sul telefono | `RISULTATO: A POSTO` |
| `screenshot_unione.py` | auto nuove sulle piste nuove, in 3D e 2D, elenco delle piste su Mac e telefono | per il controllo visivo |
| `cerchi.py [cartella vecchia]` | i cerchi: scelta, salvataggi vecchi e rovinati, «Le mie auto», fantasma, avversari, nessun effetto sulla fisica, pezzi e triangoli, buchi e facce che sfarfallano | `A POSTO`; 3 pezzi a ruota, da 304 a 728 triangoli a cerchio (728 per tutti fino alla Versione 4) |
| `garage.py` | il garage: banco fermo e intatto, anteprima uguale al pannello, bilance di tutte le auto a riposo, sacchi, caduta da 40 cm (2,8 m/s), rialzo | `A POSTO` |
| `screenshot_garage.py` | il garage su Mac, telefono verticale e orizzontale, con sacchi, rialzo e caduta | per il controllo visivo |
| `screenshot_cerchi.py [catalogo\|auto\|gioco\|misure\|pannello]` | un primo piano per cerchio, ogni auto col suo, distanza di gioco, ruota piccola e grande, pannello | per il controllo visivo |
| `screenshot_porchetta.py <prefisso> [cartella]` | la Porchetta in cinque inquadrature (tre quarti davanti, davanti, fianco, tre quarti dietro, dall'alto) con ruote 1×, 1,5× e 2×; `CERCHIO=`, `AUTO=`, `BANCO_GIOCO=` per altri cerchi, auto o versioni | per il prima e dopo |
| `screenshot_auto_nuove.py` | le auto speciali: da dietro, tre quarti, dall'alto, i due fianchi, 2D, gruppo, gara, ali a zero, di fabbrica e al massimo | per il controllo visivo |
| `screenshot_auto3d.py [prefisso]` | le tre auto da vicino nella vista 3D: davanti, dietro, lato, curva, ruote piccole e grandi | per il controllo visivo |
| `screenshot_suolo.py` | il suolo da vicino, in frenata, sui dossi, coi cursori a zero e al massimo, più il pannello | per il controllo visivo |
| `screenshot_luce.py [prefisso]` | foto della vista 3D in sei situazioni e tempo per disegnare un fotogramma (processore + scheda video), PC e formato telefono | Mac M2 circa 2,0–2,5 ms, formato telefono 0,46–0,65 ms, su 16,7 disponibili |
| `screenshot_gomme.py [prefisso]` | foto di parabolica a 250 km/h, freno a mano, ruote bloccate e cursori di fumo e segni | in parabolica niente fumo né segni, negli altri due sì |
| `aerodinamica.py` | carico sugli assali e abbassamento dell'auto confrontati coi conti a mano; poi la Lunga senza e con ali: tenuta, frenata, velocità dopo 30 s, giri sulla Parabolica | `RISULTATO: A POSTO` |
| `camber_convergenza.py` | tenuta, frenata, resistenza e equilibrio con 23 regolazioni di camber e convergenza | `A POSTO`; di serie −2% di tenuta rispetto a ruote che non sentono il camber |
| `ackermann.py` | angoli delle ruote davanti, risposta allo sterzo e tenuta con sei valori di Ackermann | `A POSTO`; tenuta 1,414 g con tutti i valori |
| `collaudo.py` (manovre in `collaudo.js`) | il collaudo completo: una cinquantina di manovre fisse, ognuna tre volte, confronto con l'ultimo salvato in `collaudi/` (vedi sotto) | si legge il briefing |
| `tutte_auto_piste.py [modello=…] [ritmo=0.9] [auto=…] [piste=…]` | le 10 auto sulle 14 piste col pilota del collaudo: piazzale (0-100, frenata, tenuta, «riprenderla» con e senza aiuti) e per ogni pista giro migliore, giri validi e annullati (dove, da che lato, di quanto), traverso, correzioni. Pochi minuti. «Secondi fuori» conta anche acqua e ghiaccio | 19 dic, Versione 9, «Versione 3»: 254 combinazioni su 280 con giri validi tra i due modelli; rapporto `collaudi/2026-12-19_tutte-auto-piste.md` |
| `screenshot_camber.py` | foto delle ruote in 3D e 2D e del pannello | da guardare |
| `tamponi.py` | forza dei tamponi, effetto di corsa, lunghezza, rigidezza, assetti vecchi | `A POSTO` |
| `telefono.py [indirizzo]` | 4 misure di telefono, orizzontale e verticale (Chrome, non Safari) | `A POSTO` |
| `screenshot_segni_e_linea.py` | foto di segni a terra, linea e pannello | da guardare |
| `auto_risposta_sterzo.py` | risposta allo sterzo delle 3 auto (velocità di imbardata, g laterali) | corta +22%, lunga −15% rispetto alla classica |
| `stile_arcade_vs_simulazione.py` | deriva, testacoda, g laterali con i due stili | |
| `salvataggi_auto_e_assetti.py` | salva/carica auto e assetti, incroci, ricarica pagina, esporta | |
| `audio_clic.py [file] [scarico] [muti] [altezza]` | genera 25 s di audio di un giro e conta i clic (salti di un campione). Con `BANCO_MOTORE=quattro` (o `gioco`, `sei`) suona i campioni | 0–4 al limite della soglia (erano 30 prima della correzione) |
| `pista_dossi_e_terra.py` | dosso, conche, buche, terra battuta e giri sulla seconda pista | 80 km/h: volo 0,61 s a 24 cm; giri 42,8–44,3 s validi; terra 0,79 g contro 1,08 |
| `pista_parabolica.py` | forma della terza pista, scollino, parabolica a velocità costante, crepe e giri con tre potenze | `A POSTO`; giri 94,5 / 86,6 / 75,9 s con 120 / 260 / 800 cv circa |
| `screenshot_parabolica.py` | foto della terza pista in 3D, 2D e plastico | da guardare |
| `pista_bacino.py [--guida]` | forma della quarta pista: lunghezza, larghezza, dislivello, discesa dell'Apribottiglie, pezzi vicini, scalini dove un'auto può arrivare. Con `--guida` anche colle, Apribottiglie e giri con tre potenze | `A POSTO` sulla forma: 3.585 m, 55,0 m di dislivello, discesa massima 17,8%. Guida: giri 110,4 / 101,1 / 92,4 s con circa 150 / 260 / 800 cv, nessun decollo. `gara_simulata.py 3 bacino 3 avversari=7`: finiscono tutti e 8 |
| `screenshot_bacino.py` | foto della quarta pista in 3D, 2D e plastico | da guardare |
| `pista_onda.py [--guida]` | forma della quinta pista e barriera sempre presente tra i pezzi vicini. Con `--guida` curvone finale e giri con tre potenze | `A POSTO`: 2.099 m; giri 71,2 / 66,0 / 63,1 s con circa 150 / 260 / 800 cv. `gara_simulata.py 3 onda 5 avversari=7`: finiscono tutti e 8 |
| `screenshot_onda.py` | foto della quinta pista in 3D, 2D e plastico | da guardare |
| `pista_toscana.py [--guida]` | forma della sesta pista («Il Muggito»). Con `--guida` scollinamento, le due curve cieche in salita e giri con tre potenze | `A POSTO`: 5.241 m, 42,6 m di dislivello; giri 158,6 / 144,9 / 135,4 s con circa 150 / 260 / 800 cv; allo scollino a 250 km/h resta il 45% del peso |
| `screenshot_toscana.py` | foto della sesta pista in 3D, 2D e plastico | da guardare |
| `pista_alzate.py [--guida]` | forma della settima pista («Tre Alzate») e frenate. Con `--guida` buca, scollino e giri lanciati con tre potenze, ognuna in un browser pulito | `A POSTO`: 2.932 m, 32,9 m di dislivello; giri lanciati 85,8 / 79,4 / 76,0 s con circa 150 / 260 / 800 cv. `gara_simulata.py 3 alzate 3 avversari=7`: finiscono tutti e 8 |
| `screenshot_alzate.py` | foto della settima pista in 3D, 2D e plastico | da guardare |
| `pista_torture.py [--guida]` | forma dell'ottava pista («Sala Torture», collaudo). Con `--guida` ogni ostacolo a velocità costante e i giri lanciati | `A POSTO`: 3.254 m; salto: a 120 km/h resta a terra, a 160 vola 2,1 s a 2,1 m; giri lanciati 93,4 / 87,0 / 82,4 s con circa 150 / 260 / 800 cv. `gara_simulata.py 3 torture 3 avversari=7`: finiscono tutti e 8 |
| `screenshot_torture.py` | foto dell'ottava pista in 3D, 2D e plastico | da guardare |
| `pista_scala.py [--guida]` | forma della nona pista («Scala di Pietra»). Con `--guida` vetta, discesa e giri lanciati | `A POSTO`: 2.014 m, 65 m di dislivello; giri lanciati 61,6 / 57,5 / 54,7 s con circa 150 / 260 / 800 cv. `gara_simulata.py 3 scala 5 avversari=7`: finiscono tutti e 8 |
| `screenshot_scala.py` | foto della nona pista in 3D, 2D e plastico | da guardare |
| `pista_vetro.py [--guida]` | «Vetro Nero»: forma, velocità sul ghiaccio, giri lanciati | `A POSTO`: 2.286 m; 66,8 / 63,9 / 61,9 s con circa 150 / 260 / 800 cv |
| `pista_guadi.py [--guida]` | «I Tre Guadi»: forma, guadi, pavé, giri lanciati | `A POSTO`: 2.522 m; 80,0 / 76,4 / 73,7 s |
| `pista_serpente.py [--guida]` | «Serpente a Sonagli»: forma, gobbe, gola, giri lanciati | `A POSTO`: 1.877 m; 57,0 / 54,8 / 53,7 s |
| `pista_dune.py [--guida]` | «Le Dune» (Zandvoort): forma, curve inclinate, giri lanciati | `A POSTO`: 4.254 m; 129,3 / 119,5 / 111,0 s |
| `pista_acquarossa.py [--guida]` | «Acqua Rossa» (Spa): forma, rampa, curve veloci, giri lanciati | `A POSTO`: 6.998 m; 190,1 / 173,1 / 158,7 s |
| `screenshot_{vetro,guadi,serpente,dune,acquarossa}.py` | foto delle cinque piste in 3D, 2D e plastico | da guardare |
| `cambio_pista.py` | tempi separati, scelta ricordata, memoria video stabile, fluidità | `A POSTO`, 60 fps |
| `screenshot_piste.py` | foto della seconda pista nei punti che contano | da guardare |
| `pausa_e_riquadri.py` | col mouse e coi tasti: in pausa è tutto fermo e muto, ogni riquadro si chiude, si riapre e resta come l'hai lasciato; nessuna sovrapposizione da 375 a 1440 px | `A POSTO` |
| `prestazioni.py` | µs per passo di fisica, ms per blocco audio | cloud 2 core: pista 15–17 µs, piazzale 7 µs; audio motore fisico 4,7% di un core. MacBook Air M2 (dic. 2026): pista 6–6,5 µs, piazzale 2,3–2,5 µs, audio 3,2% |
| `node tests/urti.mjs` | fisica degli urti: 110 mila urti casuali, quantità di moto, rotazione, energia mai creata | `A POSTO` |
| `gara_simulata.py [gare] [pista] [giri] [uguali\|miste\|<auto>]` | gare intere senza grafica: finiscono tutti? NaN? uscite di pista, sorpassi, urti, errori. `<auto>` (es. `generale`) mette tutti su quell'auto | `A POSTO`, circa 100 volte il tempo reale. Uscite in 2 giri con 6 auto (TODO 27): vedi `STORIA.md`, «Avversari che escono nelle curve lunghe» |
| `gara_casi.py [gare]` | auto ferma in traiettoria, auto lenta davanti, il più veloce che parte ultimo e il «duello» contro uno più lento di 1 s a giro (medie su 6 gare o quante ne chiedi: una sola è quasi rumore) | lento passato da tutti in circa 26 s (Originale) e 34 s (Dossi) |
| `gara_caratteri.py [gare] [pista]` | i caratteri si vedono? arrivo medio, attacchi, difese, errori per pilota | Nina la più veloce, Olga e Bruno difendono, Iris 0 errori, Tito ultimo |
| `gara_dal_vivo.py` | la gara nel gioco acceso: G, semaforo, R, cambio pista, pausa, memoria, fluidità | `A POSTO`, 60 fps |
| `audio_rivali.py [pista] [secondi]` | motori degli avversari: lato giusto, Doppler vero, clic, picchi, volume rispetto al tuo, costo; salva `gara_audio.wav` da ascoltare | `A POSTO` |
| `screenshot_gara.py` | foto di griglia su tre piste, gruppo, 2D, plastico, risultato, pannello, telefono; stampa le sovrapposizioni dei riquadri sul telefono | per il controllo visivo |
| `screenshot_salto.py`, `screenshot_scintille.py`, `screenshot_auto.py` | foto 3D e 2D in `tests/output/` | per il controllo visivo |
| `telefono_fluido.py` | schermo da iPhone Pro Max, processore rallentato (es. `16`): immagini al secondo e dove va il tempo | a 16×: 60 al secondo (prima dell'audio a parte 37) |
| `sezioni_e_schermo.py` | macro categorie e sezioni del pannello, cursori da sviluppatore al loro posto, schermo intero, pulsante e tasto F | una verifica fallisce anche sulla 11 («F in un nome è una lettera»), poi il test si ferma prima delle prove sul telefono |
| `qualita.py` | audio su filo a parte, livelli di qualità, automatismo | A POSTO |
| `bordi_3d.py` | su tutte le piste: i cordoli che si vedono nel 3D sono quelli che sente la fisica, stanno esattamente sul terreno e non si accavallano (se no sfarfallano) | `A POSTO`: zero punti mancanti, zero di troppo, stacco sotto il decimo di millimetro |
| `assetto_di_serie.py` | la sezione «Di serie»: due versioni dell'assetto della Porchetta, ricarica, ripresa di una versione vecchia, «Carica sull'auto», ritorno all'originale; stile di guida di serie (vale da browser pulito, grip dietro con le gomme di ogni auto, «Versione 3» non toccata); il server rifiuta richieste sbagliate. Il file `js/assetti_serie.js` torna sempre com'era | `A POSTO` (23 controlli) |
| `costo_3d.py` | millisecondi, ordini di disegno e triangoli della vista 3D: da solo su tre piste nelle tre qualità e in gara con 7 avversari, a schermo pieno del Mac e in formato telefono | `A POSTO`: gara sul Mac 2,7-2,9 ms con 320 ordini (limite 6 ms); il formato telefono serve solo a confrontare |

I test `screenshot_*` usano WebGL software (SwiftShader): sono lenti e non dicono nulla sulle prestazioni grafiche vere.
Per quelle serve la scheda video: premere P nel gioco, oppure avviare Chromium con `channel='chromium'` e
`--use-angle=metal --enable-gpu` e leggere `misure.ultimo` di `js/prestazioni.js`.

Per fotografare un istante senza che il gioco vada avanti: `window.__freeze = true` ferma il ciclo; poi si
avanza a mano con `__sim.step(1/240)`, `__sim.updateCam(dt)`, `__sim.updateSparks(dt)`.

Numeri che oscillano da soli: i colpi dei cordoli sono casuali, quindi il terzo giro cambia di circa 0,1 s da una prova all'altra e i clic
dell'audio vanno da 0 a 4 anche senza toccare nulla. Per sapere se la fisica è cambiata usare `confronto_esatto.py`.

### Perché l'auto si riprende anche senza aiuti

Obiettivo di Lorenzo: auto simile a una vera, controllabile senza controllo stabilità, perché gli aiuti li sceglierà il giocatore. Non si ottiene col grip diverso tra gli assali, ma con quattro valori:
`wtScale` 1 (tutto il peso si sposta davvero), `loadSens` 0,15 (la gomma caricata il doppio non tiene il doppio), `arbF` 35000 contro `arbR` 10000 (in curva il peso va sulla gomma anteriore esterna: il muso cede
prima del retro) e `fMot` 0,15 (togliendo il gas le ruote dietro frenano meno). Le barre contano solo se c'è la sensibilità al carico. La prova che lo controlla è `__c.riprendi`.
La velocità consigliata (`computeProfile`) tiene conto del grip perso per il peso che si sposta: chi cambia il modello delle gomme deve aggiornarla.
Nelle curve sopra un dosso conta anche che l'auto si alleggerisce (`calo()`, media su 50 m di strada; salti dritti e conche esclusi). In più c'è un margine fino al 7% (`margineDosso`, costante `MARG`): parte dove, alla velocità consigliata, l'auto perde almeno il 7% del peso, è pieno dall'11%, vale solo in curve sotto i 130 m di raggio, da 15 m prima a 50 m dopo. Parabolica e piste a tratti non ne hanno bisogno e restano come prima.

### Il collaudatore: Guido Stig

Guido Stig, cioè l'agente `collaudatore` (`.claude/agents/collaudatore.md`) prova l'auto dopo ogni cambiamento e scrive un briefing in `collaudi/`. Due parti separate:
- **Il protocollo** (`tests/collaudo.py`) guida sempre allo stesso modo e misura. Il pilota automatico vede l'auto con 0,15 s di ritardo, come una persona: uno perfetto
  correggerebbe qualunque difetto. Ogni manovra si ripete tre volte con differenze impercettibili di peso e grip: il `±` è quanto balla la misura da sola.
- **L'agente** legge i numeri, inventa manovre mirate (`--extra`, `--par`) e giudica.

Se si cambia una manovra in `collaudo.js` va alzato `VERSIONE` in `collaudo.py`: i collaudi vecchi non si confrontano più e bisogna rifare il riferimento.

### Il motore 3D: Tre Dino

Tre Dino, cioè l'agente `motore-3d` (`.claude/agents/motore-3d.md`), si occupa di luci, ombre, suolo, alberi, effetti e fluidità della vista 3D. Nel suo file ci sono i limiti di costo, le strade già scartate e cosa non può toccare.
Usa la skill `threejs-performance` (`.claude/skills/`, di [CloudAI-X](https://github.com/CloudAI-X/threejs-skills), licenza MIT, versione `0e18186`, non modificata): consigli generici sulla velocità di Three.js. Se contraddice il progetto, vince il progetto.

### Skill nostre: collaudo nel browser e mix audio

In `.claude/skills/`, solo per questo progetto, adattate il 18 dicembre 2026 da due skill della raccolta pubblica `gamedev-skills/awesome-gamedev-agent-skills` (`web-game-playtest` e `audio-design`); il resto della raccolta è stato valutato e non installato (nessuna skill su auto, gomme o corse).
- **`collaudo-browser`**: `scripts/collaudo_browser.py` guida con gli input veri (tastiera, controller finto, tasti touch) su Mac, portatile basso e telefono, legge `window.__sim` senza scriverlo, controlla errori e perdita della scheda video. Circa 40 s.
- **`audio-mix`**: `scripts/misura_volume.py` misura volume percepito (LUFS) e picco vero dei WAV di `tests/audio_clic.py`, e stampa cosa fa il cursore Volume. Serve `ffmpeg`.

### Piste a tratti

La pista «Parabolica» non è disegnata a punti ma a pezzi, come si racconta a voce: `[metri, raggio, salita %, inclinazione °]` nel campo
`tratti` di `js/piste.js` (raggio negativo = destra, 0 = dritto). `daTratti` in `js/pista.js` li ammorbidisce, ne ricava percorso (`CL`), quota
(`QUOTA`) e inclinazione (`INCL`). Per cambiarla si modifica l'elenco in `strumenti/disegna_pista.py`, che trova da solo le misure mancanti
per richiudere il giro, stampa i nuovi `tratti` e ne fa il disegno. Campi in più: `larga` (metri), `pesoMax` (quanto può pesare al massimo
l'auto in compressione), `frenate` (cartelli), `ppm` e `maglia` (dettaglio del terreno 3D). Rilievi nuovi: `crepa` (scalino secco) e `conche`.

«Bacino Arido» usa lo stesso formato ma ricalca un circuito vero, Laguna Seca: percorso da OpenStreetMap, quote e inclinazioni dal rilievo
del terreno USGS, lunghezze e raggi cercati con i minimi quadrati (scarto dalla mezzeria vera 0,7 m in media, 4,8 m al massimo nella curva 11).
Per questo non si tocca con `strumenti/disegna_pista.py`. La strada vera è larga da 9 a 15 m ([tavola tecnica, pagina 4](https://speedsecrets.com/wp-content/uploads/2024/04/Laguna-Seca-Track-Notes-4-2-24.pdf)):
18 m e la posizione del traguardo sono scelte nostre.
**Trappola:** il corridoio di una strada arriva a 32,6 m dal centro (pista da 18 m). Tra le curve 1 e 3 due pezzi sono a 59 m, con 8 m di dislivello: i corridoi
si sovrapponevano e il prato faceva uno spigolo. Il campo `prato` (metri dal centro) fa finire prima la fascia che segue la strada; va tenuto sotto metà della
distanza tra i due pezzi. Le piste che non ce l'hanno non cambiano.

«Onda Costruita» ricalca Tsukuba allo stesso modo. Quote dal rilievo GSI giapponese, centro strada dalla foto aerea GSI; traguardo, raggi e inclinazioni dalla
[planimetria ufficiale](http://web.archive.org/web/20260722072539/https://www.tsukuba-circuit.jp/guide/course-spec.html), che ha 29 sezioni misurate. Larga 12 m, la media di quella vera.
Due tratti sono spostati verso l'esterno, di 20 e 7 m al massimo:
nella realtà corrono a 23 e 38 m da un altro pezzo di pista. **Regola per le prossime:** tra due pezzi, da centro a centro, servono almeno larghezza + 29 m
(cordoli, erba e barriere, più 6 m per raccordare il prato con `prato`). Sotto, i prati si toccano e si può tagliare.

«Il Muggito» (nei dati `toscana`) ricalca il Mugello. Centro strada, larghezza e traguardo dall'ortofoto della Regione Toscana, quote e inclinazioni dal suo modello
delle superfici a 1 m (2021). Larga 12 m: quella vera è circa 10 nelle curve e 13-14 sul rettilineo. Nessun tratto è spostato.

«Tre Alzate» (nei dati `alzate`) è inventata, non ricalca nessun circuito. Tre settori con tre caratteri: squat (buca e risalita), panca (650 m piani e tornante), stacco (dal punto più basso al traguardo).

«Sala Torture» (nei dati `torture`) è la pista di collaudo: mega salto, conche, terra con cunette, strada rotta, curva che pende fuori, compressione, slalom, curva cieca, curva che stringe, crepe, parabolica a 30°.
Sulle piste a tratti il campo `rampa` non vale e un `dosso` muove solo le ruote: per far volare l'auto si usa un cambio di pendenza nei tratti (qui da +17% a −25%).
Accanto alla terra battuta non ci sono cordoli, né disegnati (`cordoli()` in `js/vista2d.js` per il 2D, `tratti()` in `js/bordi.js` per il 3D) né per la fisica (`pathKerb` in `js/pista.js`): le tre regole devono restare uguali. Tra 3D e fisica lo controlla `tests/bordi_3d.py`.

«Scala di Pietra» (nei dati `scala`): tre tornanti in salita, ognuno più stretto del precedente, vetta cieca, discesa al 10,7%. Usa `prato` perché le rampe corrono vicine a quote diverse.

«Le Dune» (nei dati `dune`) ricalca Zandvoort dopo i lavori del 2020. Percorso da [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL), centro strada dall'ortofoto olandese
(Beeldmateriaal.nl/PDOK, CC BY 4.0), quote e inclinazioni dal rilievo laser [AHN4](https://service.pdok.nl/rws/ahn/wcs/v1_0) (CC0). Scarto dalla strada vera 0,17 m in media, 0,92 al massimo.
Due pezzi passano a 37 m: il campo `erba` (metri di prato per lato, di serie 10) qui vale 8.

«Acqua Rossa» (nei dati `acquarossa`) ricalca Spa-Francorchamps. Percorso da OpenStreetMap, centro strada dall'ortofoto della Vallonia (SPW, licenza del 2026 non trovata: usata solo per misurare), quote dal
[rilievo laser 2021-22 a 0,5 m](https://metawal.wallonie.be/geonetwork/srv/api/records/a004e570-99d6-4fe5-b83d-49b774409278) (SPW, CC BY 4.0). Scarto 0,14 m in media, 1,22 al massimo nella chicane.
Il primo tornante è scritto con raggio 7 perché l'ammorbidimento lo porta a 12: non correggerlo. Il campo `raccordo` restringe il prato dentro i tornanti stretti, dove i due bracci si accavallano.
La licenza dei dati di queste due piste chiede di citare la fonte: sta nella `nota`, che il giocatore vede. Non toglierla.

#### Fondi, forme e ambienti

Campi facoltativi: una pista che non li ha resta identica al bit.

| Campo | Cosa fa |
|---|---|
| `fondi:[{tipo, da, a, l0, l1}]` | `ghiaccio` (aderenza 35%), `acqua` (70%, e frena), `pave` (90%, con asperità vere di 1,5 cm). `da`/`a` metri di pista, `l0`/`l1` metri di lato (+ = sinistra); senza, tutta la strada. I valori stanno in `TERR` (`js/pista.js`), fissi come quelli di erba e ghiaia |
| `fiumi:[[[x,y,largo],…],…]` | dà ai guadi un fiume vero, in metri sulla mappa. Dentro le barriere è acqua anche per la fisica; deve toccare la strada solo dove c'è un fondo `acqua` |
| `borgo:[da,a]` | case ai lati, di là dalla barriera. Solo disegno |
| `gobbe:[{da,n,passo,h}]` | onde regolari nella quota. Si decolla quando velocità = passo / π · √(g / 2h) |
| `canali:[{da,a,h}]` | strada a U, bordi alti `h` metri più del centro. La traiettoria ideale resta sulla parete esterna |
| `ambiente` | `neve`, `deserto`, `autunno`, `dune`: colori, alberi e nome di erba e ghiaia. Il grip non cambia |
| `bordo` | metri di paesaggio oltre la barriera, di serie 15. Più largo dove la pista corre vicino al bordo della mappa e la vista 3D, che guarda avanti e verso nord, mostrerebbe il cielo. Il di più va in multipli di 12 m: le griglie del terreno restano allineate e la fisica non cambia di un bit. Le Dune: 111. La mappa piccola in alto a destra inquadra la pista come se fosse 15; gli alberi della mappa normale restano dov'erano e la fascia in più ne riceve altri, una volta e mezzo più fitti |

**Colore del ghiaccio:** grigio acciaio con un filo di blu (`#4a6a7c`) e la brina bianca sul bordo (`disegnaFondi` in `js/vista2d.js`). Fino al 18 dicembre era azzurro chiaro e la Due Cavilli, azzurra, ci spariva sopra: un ghiaccio chiaro farebbe sparire anche la Dieta, bianca; un blu acceso sembrava acqua. Nell'immagine del suolo 3D le venature sono sfumate di 20 cm, se no a 8 punti per metro diventano blocchetti.
**Trappola del ghiaccio:** con due ruote sul ghiaccio e due sull'asfalto, frenare a fondo fa girare l'auto anche con l'ABS (collaudo del 17 dicembre 2026). Una lastra su mezza strada deve finire prima della staccata.
Per sentire l'audio dei fondi: `BANCO_PISTA=guadi BANCO_SECONDI=80 tests/audio_clic.py`.

Piloti e linea della velocità conoscono i fondi (`gripFondo`, `scivola` in `js/pista.js`): girano attorno a una lastra e rallentano prima di un guado.

**Tempi sul giro:** quelli dei test di Bacino, Onda e Muggito sono al 90% del ritmo. Per confrontarli con tempi veri serve il giro lanciato a ritmo pieno. Miglior giro valido con circa 150 / 260 / 800 cv: Bacino 105,1 / 96,9 / 90,7 s;
Onda 69,0 / 64,2 / 61,1; Muggito 145,7 / 136,8 / 127,5; Alzate 85,8 / 79,4 / 76,0. Attenzione: la pagina ricorda i cursori tra una prova e l'altra, quindi ogni potenza va misurata in un browser pulito.

La strada inclinata è dipinta con ombre, lastre e scarpate perché dall'alto i gradi non si vedono: è solo disegno, il grip è quello dell'asfalto.

### Cordoli e righe nella vista 3D

`drawTrack()` in `js/vista2d.js` dipinge la pista per tutte e due le viste. Nel 2D dipinge tutto. Con `dyn=false`, cioè quando prepara l'immagine del suolo per il 3D, salta barriera, cordoli, righe bianche, traguardo
e tacche dei settori: l'immagine ha 5-8 punti per metro e da vicino si sgranavano. Li fa `js/bordi.js` come forme vere, nitide a ogni zoom. **Chi aggiunge qualcosa che copre la riga o i cordoli (un fondo nuovo, per esempio) deve dirlo anche a `coperture()` in `bordi.js`**, se no nel 3D la riga ci passa sopra.
- **Niente sfarfallio:** ogni pezzo è ritagliato lungo i triangoli del terreno e steso esattamente sopra, come un adesivo, con `polygonOffset` -1. I segni di gomma e le piazzole hanno -2, le ombre di contatto -3: un oggetto nuovo da appoggiare a terra deve stare da -2 in giù.
- **Blocchi dei cordoli:** lunghi circa 2 m misurati sul bordo dove stanno, quindi uguali dentro e fuori dalla curva, e ogni cordolo comincia e finisce col rosso. Nel 2D restano contati sulla linea centrale.
- **Da lontano tornano dipinti.** Nel plastico di una pista grande una riga da 25 cm è più stretta di un pixel: come forma si spezza in trattini. La scheda video, da lontano, legge copie rimpicciolite dell'immagine del suolo:
  `immagineSuolo()` in `js/vista3d.js` le prepara coi bordi dipinti (`drawTrack` con `bordi=true`) e `draw3D` nasconde le forme quando lo schermo mostra meno di metà dei punti per metro dell'immagine. Misure: nel plastico il costo resta quasi uguale a prima (Acqua Rossa da 12,1 a 12,3 ms).
- **Accanto a terra, pavé e ghiaccio** non c'è la riga bianca: lì il cordolo scende sulla strada quanto lei (25 cm, `RIGA` in `bordi.js`), così il suo bordo interno continua quello della riga senza gradini e copre il bordo sfocato dell'immagine. Davanti alla terra finisce con un taglio dritto, 15 cm dentro la terra (`SOTTO`).
- **Dove due barriere si incontrano** (dentro la Source di Acqua Rossa) le scarpate di terra dietro la barriera (`scarpate()` in `vista2d.js`) non si dipingono nell'immagine del 3D: tra le due file di gomme restava un cuneo color terra che nel 2D la barriera dipinta copre. Il 2D non cambia.
- **Ghiaia fino al cordolo:** la ghiaia della fisica è una fila di cerchi (`pathGravel` in `js/pista.js`) e tra un cerchio e l'altro, accanto al cordolo, restavano triangolini d'erba fino a 40 cm. Solo nell'immagine del suolo del 3D `sabbiaAlCordolo()` in `vista2d.js` riempie quella fascia. Il 2D e la fisica non cambiano. Chi cambia `pathGravel` deve cambiare anche lei.
- **Tacca nei cordoli dell'Originale** (metri 612 e 784): è vera, la sente anche la fisica. Due cordoli separati da pochi metri si toccano con le loro estremità tonde, e in mezzo il cordolo si stringe di circa 30 cm. Toglierla vuol dire cambiare `pathKerb`, cioè la fisica.
- **Barriera:** gomme ogni 1,25 m (`PASSO_GOMME` in `js/vista3d.js`), misurate lungo il bordo vero: `postiGomme()` divide il giro intero in un numero pari di passi uguali, così anche dove il giro si chiude stanno a 1,25 m e bianche e nere si alternano. Dove due file si incontrano una gomma dell'altra fila resta ad almeno 1,2 m (20 cm d'aria). È solo aspetto: il muro della fisica sta nella mappa del terreno (`WALL` in `js/pista.js`).

### Slittamento: un numero solo per suono e segni a terra

`slittamento()` in `fisica.js` dà a ogni ruota un valore da 0 (aderisce) a 1 (bloccata), in `tel.out[i].slit`. Non entra nella
guida: lo leggono lo stridio (`audio.js`: più sale, più il suono è forte, grave e ruvido) e i segni (`neroSegno()` in `vista2d.js`).
Nella vista 3D i segni sono nastrini appoggiati al terreno, non più una texture. L'audio gira sempre a 48.000 campioni al secondo.

### Aiuti graduali, spie e vibrazione

**Trazione (`tc`)**, tre zone, scritte anche accanto al cursore. `scivoloTC` e `quotaTC` in `parametri.js`:

| Livello | Cosa fa | Come |
|---|---|---|
| 5–35% | lascia pattinare, da 16 a 7 km/h | chiude il gas a tutte le ruote in proporzione (`pattinata`) |
| 40–55% | non pattina, previene in parte | limite ruota per ruota: sul dritto 85–100% dell'intervento pieno, in curva pieno (`quotaCurva`), se no il retro parte |
| 60% (di serie) e oltre | previene del tutto | identico al bit alla Versione 2 |

Non concedere meno di ~7 km/h: basta la ruota interna scarica che pattina e il gas si chiude a tutte, quindi in curva si esce più piano. E non frenare la singola ruota
ai livelli bassi: la spinta passa a quella esterna e la trazione posteriore si gira.

**ESP (`esc`)**: sotto il 60% lascia uscire il retro fino a `traversoESC` gradi (31° al 5%, 27° al 10%, 23° al 15%), poi interviene. Di serie è spento.

**Modelli di guida** (`GUIDE` in `parametri.js`, selettore «Guida» sopra la pista): preimpostazioni di cursori visibili, per confrontare lo stesso giro con regole diverse. Di serie «Versione 3».
«Retro progressivo» muove solo `sbVel` (15): oltre 15° al secondo una coppia smorza la velocità con cui cambia il traverso, in andata e al rientro; entra graduale tra 30 e 50 km/h. `sterzoLim` limita lo sterzo a quanto reggono le gomme davanti,
`frenoSb` frena la rotazione oltre il picco della gomma. Spenti (100, 0, 0) la fisica è identica al bit alla Versione 3.
Scegliere un modello scrive sempre gli stessi 13 cursori (`BASE_GUIDA`): `muF muR tSlide tDrop steerFade wtScale sterzoLim frenoSb sbVel esc csAssist spinGuard spinAngle`. Chi li aveva ritoccati a mano li perde; molle, barre, ammortizzatori, freni,
massa, ripartizione dei pesi e trazione non vengono toccati. Gli assetti pronti Sottosterzante, Sovrasterzante e Da drift cambiano `muR`: dopo averli scelti il selettore dice «a mano», ed è giusto così. Tutti gli assetti pronti riportano sulla Classica. «I miei assetti» salva assetto e modello ma non l'auto: per richiamarlo, prima l'auto e poi l'assetto.
Il browser ricorda le ultime regolazioni: il gioco riapre sull'ultimo modello usato, la «Versione 3» solo la prima volta.

**Registrazioni di guida** (`registratore.js`, tasto V): vanno in `registrazioni/` se il gioco è acceso con `avvia.py`, altrimenti il browser scarica i file. `strumenti/leggi_guida.py` (con il Python di `.venv`) dà riassunto per auto, modello e assetto, un momento segnato (`--segno N`) o un tratto (`--da --a`).

**Spie** ABS, ESP e TC nel contagiri (`SPIE` in `contagiri.js`): lampeggiano mentre l'aiuto lavora, barrate se è spento.
**Vibrazione**: il browser regola solo la forza dei due motorini, non il ritmo. ABS = solo quello leggero (ronzio acuto), ruote bloccate = solo quello pesante (brontolio cupo), sempre continui.

### Colpi sotto l'auto: dalla fisica al suono e alle scintille

Conta la velocità verticale (m/s) nell'istante del contatto. Le soglie sono in `URTI`, i volumi in `MIX`.

| | Livelli (da … m/s) | Suono | Scintille |
|---|---|---|---|
| Fondocorsa (tampone) | 5: 0 · 1 · 2 · 3,5 · 6 | gomma: basso breve più un "toc" che cresce col livello | nessuna |
| Sottoscocca (pianale) | 3: 0 · 1,5 · 4 | lamiera: sempre più forte di ogni fondocorsa | 14 · 35 · 80, più il filo continuo mentre striscia |

Al salto con 25 cm da terra: 85 km/h → fondocorsa 1; 100 → 2; 120 → 4 più sottoscocca 2; 140 → 5 più sottoscocca 3.

**Regola del mix:** i suoni continui restano bassi (motore a tutto gas: picchi 0,3–0,4 su 1) e lasciano spazio ai colpi.
Niente compressore né limitatori che abbassino il motore quando arriva un colpo. Sopra 0,8 c'è solo un arrotondamento
di sicurezza.

---

## 5. Limiti noti (da sapere prima di toccare)

- **Ruote motrici** (`pattinata` in `fisica.js`): `tras.sc[i]` dice di quanti m/s il battistrada corre più dell'asfalto. A 0 la ruota fa presa e la
  spinta arriva tutta a terra; se supera il grip si stacca e gira per conto suo. Semplificazioni: finché c'è presa l'inerzia di motore e ruote non
  rallenta l'auto, il differenziale bloccato non fa resistenza in curva se nessuna ruota pattina, il pedale del freno non blocca le ruote in volo.
- **Frizione semplice**: da fermo il motore sta ai giri di partenza finché le ruote non lo raggiungono. La retromarcia è ancora una spinta fissa.
- **Sospensioni indipendenti a metà**: molle, ammortizzatori e camber lavorano ruota per ruota (la barra antirollio lega le due dello stesso assale), ma
  tampone di fine corsa e pianale sono calcolati per assale, sulla media delle due ruote.
- **Anteriore aperta**: non rende l'auto più pronta nel primo istante, come invece si legge di solito. Non dipende dall'Ackermann (provato). Probabile: gomme e sospensioni senza elasticità laterale.
- **Gomma rigida in verticale e ruota senza massa**: i dossi veloci colpiscono più duro che nella realtà.
- **Terreno costoso**: è il 60% del costo della fisica (il salto cerca il punto più vicino tra 130). Una mappa
  delle altezze precalcolata dimezza il costo (lista, voce 3).
- **Audio calcolato campione per campione**: ora sta su un filo a parte e non ferma più il disegno, ma consuma batteria. Solo i browser
  vecchi, o un indirizzo non https, tornano al calcolo sulla pagina (`ScriptProcessorNode`). Alleggerirlo: lista, voce 6.
- **Saltello di pochi millisecondi sul labbro** ad alta velocità (stacca e ritocca subito): innocuo, filtrato
  in telemetria con `airT > 0,25 s`.
- La linea di assistenza alla velocità non sa del salto (in volo non si frena).

---

## 6. Crediti e licenze

- Motore fisico dell'audio: porting di **Antonio-R1/engine-sound-generator** (licenza MIT), basato su
  Baldan et al., *Physically informed car engine sound synthesis*.
- Serie di campioni `snd/serie_*.wav`: create da noi con l'officina del suono.
- Suoni motore registrati `snd/engine_0…5.wav`: loop di domasx2 su OpenGameArt, licenza **CC0**.
- Traiettoria ideale: algoritmo **K1999** di Rémi Coulom.
- Tracciati di «Bacino Arido», «Onda Costruita» e «Il Muggito»: © **OpenStreetMap contributors**, licenza ODbL. Quote: USGS 3DEP (pubblico dominio) e GSI, ente cartografico giapponese (va citato); Regione Toscana, Geoscopio (va citata: controllare la licenza esatta prima di pubblicare).
- Three.js r187: licenza MIT (`vendor/three.LICENSE.txt`).

## Gara: come funziona
- **Stessa fisica per tutti.** `fisica.js` lavora su un'auto alla volta: `conAuto(A, fn)` mette sul banco l'auto A (stato, comandi, assetto, motore), esegue, e rimette la precedente. Nessun avversario riceve grip, potenza o elastici.
- **Un passo di gara** (1/240 s): ogni auto fa il suo `step`, poi si cercano gli urti a coppie, poi la classifica.
- **Il pilota** guarda (con 0,08–0,35 s di ritardo), dà un punteggio a ogni mossa (traiettoria, scia, attacco interno, attacco esterno, incrocio, chiudere la porta, lasciare spazio) e fa la più alta. Prima di attaccare immagina i prossimi 4 secondi e si butta se il film dice che riesce. Il carattere cambia i punteggi. Si legge dal vivo in «Cosa sta pensando».
- **Velocità giusta:** il profilo di `assistenza.js` calcolato sulla traiettoria e su cinque corsie parallele, con l'assetto di quell'auto.
- **Grip usato dagli avversari** (cursore «Grip che usano gli avversari», di serie 80%): prima della partenza ogni modello d'auto fa la prova di tenuta sul piazzale (`tenutaVera` in `piloti.js`: 100 e 160 km/h, volante che si chiude in 10 s, conta la peggiore), con un'auto di prova e il piazzale acceso solo per lei. Il profilo degli avversari si calcola con il grip della formula × (tenuta misurata / tenuta della formula, `presaCalcolata` in `assistenza.js`) × cursore, in curva e in frenata (`PRESA`). Per te `PRESA` resta 1: il consiglio a schermo è quello di sempre. Perché: la Classica tiene davvero il 17% più della formula, Orecchietta, Catorcham, Generale, Porchetta e Merenders solo il 2-8%, e quindi correvano al limite vero e uscivano 40-70 volte in due giri. La prova costa 16-54 ms per modello e resta da parte finché l'auto non cambia. «Cosa sta pensando» mostra la tenuta misurata e la quota usata.
- **Gas in curva:** il pilota non dà più gas di quanto lasci il cerchio d'attrito: con u = accelerazione laterale / tenuta misurata, il gas resta sotto √(1−u²), a meno che le ruote motrici reggano di più. In rettilineo non cambia niente. Serve alle auto con tanta coppia (Generale, Porchetta, Dieta), che allargavano col gas pieno anche sotto la velocità giusta.
- **Motori degli avversari:** i tre più vicini, letti da campioni leggeri (`snd/rivali_*.wav`, rifatti con `strumenti/crea_serie_rivali.py`) su un filo audio stereo a parte (`creaRivali` in `sintesi.js`). `rivaliVicini` in `audio.js` decide forza, lato e Doppler.
- **Giri di gara:** non entrano nei Tempi e non diventano fantasma (la scia aiuta).
