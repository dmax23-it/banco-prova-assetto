# Passaggio di consegne

Aggiornato il 18 dicembre 2026, notte: online c'è la Versione 6; la 7 (prova buche) aspetta la guida di Lorenzo, la 8 (Garage) è in corso. Le prove di guida continuano. Serve a una sessione nuova per ripartire senza rileggere le vecchie.
Qui c'è **a che punto siamo**. Il resto sta già altrove e non è ripetuto:

| Cosa cerchi | Dove |
|---|---|
| Regole di lavoro e come parlare con Lorenzo | `CLAUDE.md` |
| Mappa del codice, fisica, test e numeri di riferimento | `README.md` |
| Cosa è stato fatto, perché, trappole e vicoli ciechi | `STORIA.md` |
| Cosa resta da fare | `TODO.md` (più la sezione 3 qui sotto) |
| Versioni pubblicate e giudizio di Lorenzo | `VERSIONI.md` |
| Prove di guida e auto vera di confronto | `collaudi/` |
| Imitatore di motori | `imita/LEGGIMI.md` (più la sezione 4 qui sotto) |

## 1. Il progetto in breve
Gioco di corse dall'alto nel browser, ispirato a GeneRally. Moduli JavaScript senza compilazione, Three.js in locale, test in Python.
- **Online:** https://dmax23-it.github.io/banco-prova-assetto/ (si aggiorna a ogni push su `main`: **un push è una pubblicazione**)
- **Cartella principale:** quella che contiene `.claude/worktrees/` (la prima riga di `git worktree list`). Si gioca, si registra e si legge **da lì**. Le copie in `.claude/worktrees/` servono solo a lavorare sul codice.
- **Sul Mac:** `python3 avvia.py 8021` dalla cartella principale, poi http://localhost:8021. Tenere la porta 8021: il browser ricorda regolazioni e assetti salvati separatamente per ogni porta.
- **Python dei test:** solo nella cartella principale, `.venv/bin/python`. Dalle copie va chiamato col percorso completo della cartella principale.

C'è già: 14 piste, 8 auto, fisica completa con aiuti regolabili, motore e cambio veri, gara fino a 7 avversari,
vista 3D, 2D e plastico, controller con vibrazione, telefono, officina del suono, selettore dei modelli di guida, registratore di guida.
Agenti: Guido Stig (collaudatore), Edi Lizio (piste), Pininfecoladipatate (auto), Tre Dino (motore 3D: a che punto è, sezione 3).

## 2. Versioni

| Versione | Etichetta | Contenuto | Giudizio |
|---|---|---|---|
| 1 | `v1` | assetto controllabile senza stabilità, Ackermann 60%, gara, collaudatore | mai dato formalmente |
| 2 | `v2` | la 1 più motori degli avversari, sorpassi più capaci, rifiniture della gara | **approvata** il 16 dicembre |
| 3 | `v3` | aiuti graduali con le spie, cinque auto speciali, undici piste nuove | **non approvata**: auto instabili, difficile fare una curva pulita |
| 4 | `v4` | la 3 più il selettore dei sette modelli di guida e il registratore | in prova: nessun giudizio definitivo |
| 5 | `v5` | la 4 più 19 cerchi intercambiabili, solo estetica. Stessa guida | da provare |
| 6 | `v6` | la 5 più cordoli, righe, traguardo e barriera nitidi nel 3D. Stessa guida | era online fino alla 11 |
| 7 | nessuna | la 6 più Dieta Integrale e Orecchietta, buche che tolgono presa, ruote con peso proprio, ammortizzatori a due vie. **Cambia la fisica.** Ramo `claude/prova-buche`, porta 8023 | non pubblicata: «decisamente sulla buona strada», da riguidare |
| 8 | nessuna | Garage, il menu scelta auto con i sacchi da 100 kg. Ramo `claude/auto-cerchi-specifici-3cea39`, già unita alla 7 (contiene 5, 6, 7), più il cedimento delle molle sotto carico | da provare |
| 9 | nessuna | la 7 più i lavori della notte del 18 dicembre: bordi 3D rifiniti (voci 36-37), avversari che non escono più nelle curve lunghe (voce 27, cursore nuovo nel pannello Gara), Dune senza cielo oltre il bordo e ghiaccio di Vetro Nero grigio acciaio (voce 28). **Stessa fisica della 7, al bit.** Ramo `claude/notte-18`, porta 8025 | non pubblicata: da provare. Riepilogo in `collaudi/2026-12-19_riepilogo-notte.md` |
| 10 | nessuna | la 9 più cartelli grandi il doppio (3D e 2D) e la sezione «Di serie»: assetto di serie per auto speciale e stile di guida di serie per tutte, con cronologia delle versioni (solo solo col gioco acceso sul Mac: scrive `js/assetti_serie.js`). Ramo `claude/v10`, porta 8026. Guida identica al bit alla 9 | da provare. **La 9 è approvata** (18 dicembre: «approvo tutto quello che è stato fatto») |
| 11 | `v11` | 7 + 8 (Garage, cedimento sotto carico) + 9 + 10 insieme. Guida identica al bit alla 10 | era online fino alla 12 |
| 12 | `v12` | la 11 più il pannello in sei macro categorie («Solo sviluppatore» per i cursori che il cliente non toccherà) e l'assetto di serie della Porchetta (versione 2). Stessa guida | **online** dal 18 dicembre |

Le schede complete di 7 e 8 sono nel diario in fondo a `VERSIONI.md` della cartella principale.

**Di serie, dal gioco (Versione 10): assetto delle auto speciali e stile di guida uguale per tutte, con cronologia delle versioni.** È quello con cui le auto usciranno nel gioco per i giocatori. Lorenzo lo fissa lui con i pulsanti della sezione «Di serie»: i valori finiscono in `js/assetti_serie.js` della copia da cui gira il gioco (porta 8026 = `.claude/worktrees/v10`). **Quel file va messo in un commit**, sennò non arriva online; e ogni assetto di serie nuovo cambia i valori di serie dell'auto, quindi va fatto provare a Guido (regola 11). Prima occasione prevista: la Porchetta, che va dritta in appoggio (registrazione `2026-12-18_081549`: davanti 97% della presa usata, dietro 81%); lui ha provato barra dietro 40000, camber davanti −2,5°, frenata 58% davanti.

**L'assetto di serie è la base da non toccare.** Guidandolo il 16 dicembre l'ha definito divertente, prevedibile e coerente con la realtà: grip 1,21 davanti
e dietro, trasferimento di peso 100%, sensibilità al carico 0,15, barre 35 davanti e 10 dietro, freno motore 15%. Riferimento misurato:
`collaudi/2026-12-16_1449_freno-motore-15.json`.

**Il browser ricorda le ultime regolazioni**, modello di guida compreso. La «Versione 3» compare da sola solo la prima volta.
Per ripartire davvero puliti: una finestra in incognito. «Di serie» non basta: riporta sulla Classica ma lascia apposta aiuti (TC, ABS), fondo asciutto o bagnato e mescola come sono.

## 3. A che punto siamo
### La fase di adesso: ore di guida, nessuna decisione
Lorenzo, 17 dicembre: «per ora non lasciamo un modello di serie, facciamo che siano ancora selezionabili. Voglio fare ancora un bel po' di ore di guida, in modo da capire quello che rende tutto più divertente,
provare un po' di assetti e capire con un modello di guida e con l'altro come variano le auto a seconda degli assetti».
**Quindi: non scegliere un modello, non toglierne, non cambiare quelli esistenti.** Il compito di Claude è leggere le sue registrazioni e ragionarci insieme.

| Modello | Cosa cambia rispetto alla 3 | Cosa ne pensa Lorenzo |
|---|---|---|
| Versione 3 | niente | auto instabili, passaggi bruschi da muso a retro che scivola. Catorcham senza aiuti «molto molto difficile» |
| **Retro progressivo** | il retro parte e torna senza scatti (`sbVel` 15) | **«un buon compromesso, divertente»**: si guida ancora con freno e gas, si sentono le differenze tra le auto |
| Solo sterzo | fondo corsa = quanto reggono le gomme davanti | gruppo dello sterzo limitato, **bocciato**: «lo sterzo non è reattivo», le ruote restano dritte |
| Sterzo e grip | in più, 4% di grip dietro | come sopra |
| Pulita | in più, freno alla sbandata | come sopra, «molto filtrata»: non si chiude la curva col peso |
| Pulita e aiuti | controsterzo 100% e freno più forte | come sopra |
| Versione 3 + ESP | ESP al 30% | nessun commento |

Ha provato solo Lunga e Catorcham, sull'Originale asciutta, col controller. Mancano le altre sei auto, il bagnato, la terra, le altre piste e gli assetti.

### Come si fa una prova che serve
1. Gioco acceso sul Mac come nella sezione 1, così i file si salvano da soli. (Dal sito online finiscono tra i download.) Stessa auto, stessa pista, **una cosa cambiata alla volta**.
2. **V** (Vista sul controller) registra, 3-5 giri per ogni configurazione nella stessa registrazione, **N** (X sul controller) quando sente qualcosa di strano. La registrazione annota da sola i cambi di regolazione.
3. Due trappole (TODO 33):
   - **Scegliere un modello riscrive 13 cursori**, tra cui grip, ESP, controsterzo e rete anti-testacoda (elenco nel README, «Modelli di guida»). Molle, barre, ammortizzatori, freni, massa e trazione restano. Quindi prima il modello, poi i ritocchi.
   - **Gli assetti pronti riportano sempre sulla Classica.** Su un'altra auto si muovono i cursori a mano.
   Il modo più comodo: scegliere auto e modello, fare l'assetto e salvarlo in «I miei assetti» con un nome che dica auto, modello e assetto. Per richiamarlo: **prima l'auto, poi l'assetto**, e torna tutto, modello compreso (provato su Lunga e Catorcham).
   L'assetto salvato non contiene l'auto: caricato su un'altra le mette addosso molle e gomme sbagliate. Massa, ripartizione dei pesi, motore e trazione cambiati a mano si salvano a parte, in «Le mie auto».
4. Claude legge con questo comando (senza altro legge l'ultima; `--segno N` o `--da 41 --a 46` per un momento preciso, con grafico e fotogrammi):
   `cd "$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")" && .venv/bin/python strumenti/leggi_guida.py`
   (il `cd` porta alla cartella principale da qualunque copia)
   Poi confronta auto per auto, modello per modello, assetto per assetto. Pochi giri sono un indizio, non una prova: dirlo.
   Coi modelli a sterzo limitato «muso largo» è quasi sempre 0 per costruzione: non è un merito.

### Cosa sappiamo già di come guida
Sterzo a fondo circa il 40% del tempo e dosato meno del 20%; gas dosato circa il 40%; freno usato nel 6-7% del tempo, e tardi. TC ed ESP a zero, controsterzo 60% e rete anti-testacoda accesi.
All'ultima curva dell'Originale con la Lunga esce se arriva a 128 km/h o più (5 su 5), mai fino a 118: staccata troppo tarda, lo dice lui.

**Le registrazioni** sono solo sul Mac, in `registrazioni/` della cartella principale. Non vanno su GitHub, che è pubblico.

### Altri lavori aperti
- **Marketing e tono** (18 dicembre 2026): materiale per i social in `/Users/lorenzo/Documents/Giochino Auto/Marketing/` (fuori da git, indice in `LEGGIMI.md`): foto della 11, evoluzione dalla prima versione, prima/dopo, 50 momenti dalle conversazioni, ricerca sui tormentoni da box. A ogni versione nuova si rifanno le foto con `strumenti/foto_marketing.py`. Da questa data il tono è da box (regola in `CLAUDE.md`, carattere di ogni agente nel suo file): gli scambi riusciti vanno in `04-conversazioni/battute.md`.
- **Versione 7, prova buche** (ramo `claude/prova-buche`, 3 commit solo sul Mac). `python3 avvia.py 8023` da `.claude/worktrees/prova-buche`. Contiene la 6, le due auto nuove (Dieta Integrale, Orecchietta con sezione «Aerodinamica»), buche che tolgono presa (voce 42), ruote con peso proprio e gomma che si schiaccia (voce 4; cursore «Ruote con peso proprio» a 0 = fisica di prima), ammortizzatori in estensione (`ammEst` 2; a 1 identico al bit), scocca nel registratore.
  Lorenzo l'ha guidata: «decisamente sulla buona strada». Guido: auto più ferme dopo buche e salti; la Porchetta senza aiuti perde il retro togliendo il gas il doppio delle volte (44% contro 22%). Restano: velocità consigliata troppo prudente sulle conche dei Dossi; Porchetta e Corta in Parabolica e Catorcham al 100% sull'Originale escono col pilota simulato. Dettagli nel `PASSAGGIO.md` del ramo.
  La copia `two-cars-adjustable-aerodynamics-d497a0` ha ancora modifiche non salvate: a un controllo a campione sono tutte dentro questo ramo. Da cancellare solo col sì di Lorenzo.
- **Versione 8, Garage** (ramo `claude/auto-cerchi-specifici-3cea39`, con commit, pubblicata dentro la **Versione 11**). Schermata a parte richiamabile dal banco, sacchi da 100 kg da trascinare (abbozzo A con le bilance del C, scelto da Lorenzo). Codice `js/menuauto.js`, test `tests/garage.py`. **Si prova sulla porta 8024** (`python3 avvia.py 8024` da questa copia; la 8023 è della 7). Il 18 dicembre, su richiesta di Lorenzo («unisci»), **unita alla 7**: il ramo contiene 5, 6, 7 e il Garage; guida identica al bit alla 7 in tutte le 24 prove.
  **Cedimento sotto carico** (Lorenzo: «sì»): l'altezza da terra del cursore vale con massa e peso davanti di serie; il carico in più schiaccia le molle (`cedimento()` in `parametri.js`). Con 4 sacchi la Classica scende di 2,6 cm davanti e 3,9 dietro. Vale anche in pista se si cambia la massa o il peso davanti dal banco, e con gli stili che cambiano il peso davanti (Sottosterzante, Sovrasterzante, Da drift): lì l'auto ora pende un po'. Di serie nessun cambiamento.
- **Motore 3D (Tre Dino).** Fatte le prime due proposte, **online con la Versione 6** (17 dicembre 2026): cordoli, righe bianche e traguardo come forme vere (`js/bordi.js`, voce 31),
  e barriera di sole gomme, più fitte, senza la striscia dipinta sotto. Fisica identica al bit, gara sul Mac 2,76 ms. Il giudice delle foto l'ha promosso al secondo giro. Numeri in fondo a `STORIA.md`.
  **Giudizio di Lorenzo (17 dicembre 2026, prova breve su Safari del Mac):** «direi che va tutto bene. Al limite lo correggiamo dopo». Pubblicato come Versione 6 col suo sì.
  **Manca:** una prova più lunga e una sull'iPhone vero: le copie del suolo da lontano usano comandi diretti alla scheda video, provati su Chromium e solo brevemente su Safari del Mac. Se sull'iPhone il suolo da lontano si vede sbagliato, la causa è probabilmente `immagineSuolo()` in `js/vista3d.js`.
  Proposte rimaste, non ancora decise: meno memoria sulle piste grandi; prova sull'iPhone e poi qualità graduale (voce 29); terreno oltre il bordo della mappa; meno ordini di disegno per auto (voce 30, solo se l'iPhone ne ha bisogno).
  Ritocchi piccoli segnalati dal giudice: triangolini verdi tra cordolo e sabbia, tacca nella larghezza di un cordolo dell'Originale. C'erano già prima.
- **Avversari che escono nelle curve lunghe** (voce 27): **fatto nella Versione 9**. Ogni auto prova la sua tenuta vera sul piazzale prima del via; gli avversari usano l'80% del grip (cursore «Grip che usano gli avversari» nel pannello Gara, 60-100%) e dosano il gas in curva. Uscite in 2 giri: Generale al Muggito da 69,5 a 3,5, Porchetta da 62 a 4; ad Acqua Rossa Generale, Porchetta, Merenders e Dieta escono ancora 10-12 volte (Classica 2). Prezzo: Classica e auto lente 1-3% più lente, Catorcham in Parabolica 7%. Il giocatore non cambia. Numeri in `STORIA.md`.
- **Posizione e peso del motore** (voce 25): vuole usarla per limare Porchetta e Catorcham.
- **Cerchi** (17 dicembre, **online con la Versione 5**): 19 disegni in `js/cerchi.js`, uno di serie per ogni auto, tutti intercambiabili dal pannello Auto. Solo estetica. Nomi approvati da Lorenzo. Da guardare in movimento: finora solo foto.
  Dieta Integrale (Colapasta) e Orecchietta (Ombrello) coi loro cerchi ora stanno nella Versione 7, non ancora online.
  Resta: la ruota di scorta della Merenders (in `js/forme.js`) ha ancora il disegno vecchio.
- **Rifiniture alle piste nuove** (voce 28): **fatte nella Versione 9** da Edi, due giri del giudice delle foto, promosse. Dune: 111 m di paesaggio oltre la barriera (campo `bordo` in `js/pista.js`), cielo da 41 punti su 171 a 0 anche a zoom minimo, alberi vicini alla pista al loro posto. Vetro Nero: ghiaccio grigio acciaio `#4a6a7c` con venature sfumate, la Due Cavilli stacca (distanza di colore da 12 a 30). Costo: cambio pista Dune da 0,6-0,9 a 1,1-1,2 s. **Porchetta sul bagnato alle Dune: non è la pista**, segue la traiettoria 1-1,7 m più larga: resta aperta per auto e pilota. Sulle undici piste di Edi manca ancora il giudizio di Lorenzo.
- **Bordi 3D** (voci 36-37): **fatti nella Versione 9** da Tre Dino, promossi dal giudice al secondo giro. Niente triangolini verdi, gomme a passo regolare di 1,25 m anche dove la fila si chiude, niente gradino della riga davanti alla terra. Fisica identica al bit, costo uguale entro il rumore. Resta la tacca del cordolo dell'Originale (metri 612 e 784) perché la sente anche la fisica, e la voce 45 (confine terra-asfalto seghettato).

- **Skill nostre `collaudo-browser` e `audio-mix`** (18 dicembre 2026, sera, ramo `claude/gamedev-skills-evaluation-44dcb3`): valutata la raccolta pubblica `gamedev-skills/awesome-gamedev-agent-skills`, niente installato; adattate solo queste due (README, «Skill nostre»). Hanno già trovato: suolo nero dopo la perdita della scheda video (voce 52), cursore Volume lineare (voce 53), gioco più piano del riferimento per telefoni (voce 54). Il gioco non è stato toccato.

### In attesa di una sua decisione
- **Versione 9** (porta 8025): provarla. Gli avversari all'80% gli sembrano troppo prudenti o ancora spericolati? Va pubblicata insieme alla 7 o dopo?
- **Varco nella barriera alla Source di Acqua Rossa:** ora c'è un varco di una o due gomme dove due file si incrociano (il giudice lo preferisce). Va bene?
- **Tacca del cordolo dell'Originale** (metri 612 e 784): due cordoli si toccano e in mezzo il cordolo si stringe di circa 30 cm, anche per la fisica. Si chiede a Edi di unirli o resta così?
- **Versione 7:** dopo un'altra guida sulla 8023, buche, ruote pesanti e ammortizzatori entrano nel gioco? Cambiano un po' anche l'Originale approvata. Accetta Porchetta e Catorcham con circa il 10% di tenuta in meno (prima era grip finto)? Le conche devono far volare?
- **Dieta:** resta a 208 km/h o si allunga verso i 236 (`rFin` 4,10 → 3,6)? Già decisi il 17 dicembre: freni all'82% davanti («sì, portala all'82%») e sulla terra «molto facile da controllare». Per questo `teMu` resta 0,92: a 0,80 scivola di più e si controlla peggio.
- **Orecchietta:** il viola va bene? Può restare un'auto per esperti senza aiuti con la «Versione 3»?
- **Porchetta, altalena nelle curve lunghe:** sparisce con barra anteriore 0 e posteriore 10000. Proposto, non deciso.
- **Garage:** da provare (Versione 8, già unita alla 7). Lorenzo ha detto sì al cedimento sotto carico: fatto, da sentire.
- **Controsterzo assistito** (voce 20): si somma a quello del pilota e peggiora la sbandata. Lorenzo ha detto «prima provo»: **non applicare il rimedio senza il suo sì**.
- **Freno alla sbandata e retro progressivo** vanno tra gli aiuti che il giocatore può spegnere? Guido dice di sì.
- **Drift:** con un modello a parte o dentro quello di serie?
- **Bagnato senza aiuti:** deve perdonare o va bene che sia per esperti?
- **Assetto pronto «Asperità»:** ammortizzatori più frenati e molle più morbide aiutano sulle buche. Idea, da misurare.
- **Voci 52-54** (suolo nero dopo la perdita della scheda video, cursore Volume, volume generale): da fare o no?
- **Lista online** (https://claude.ai/artifact/DAP4j2RFsKiqsS1axhZ8o9): allineata a `TODO.md` il 18 dicembre 2026, voci 0-44, col suo sì. `TODO.md` resta quella che fa fede; la lista online si aggiorna solo col suo sì.

**Limiti noti:** frenare a cavallo del ghiaccio gira l'auto; Catorcham 0-100 in 2,9 s (la vera 4,5); manca il ritardo del turbo; col «Retro progressivo» sopra i 120 km/h il muso è un po' più lento, contro-colpo di sterzo e freno a mano rendono meno.

- **Porchetta nuova, Versione 13 pubblicata** (18 dicembre 2026): muso con fari tondi dritti e paraurti pieno, nervature dei parafanghi raccordate, parabrezza 59° (voluto da Lorenzo, il vero è ~40°), niente tagli da macellaio, cerchio Tazzina a canale di serie (il Ciccione resta nel catalogo). Guida identica al bit alla 12. Da ora le foto delle auto a Lorenzo solo a ruote 1,5×. Aperto: a ruote 2× (valore di serie) i parafanghi davanti sono due bolle grandi; profondità degli altri cerchi in `TODO.md`, da confrontare uno per uno coi cerchi veri.

- **Versione 14 pubblicata** (18 dicembre 2026): 13 + riavvolgimento + differenziale 0,37 della Porchetta + ruote 1,5× di serie + skill `collaudo-browser` e `audio-mix`. Giudizio di Lorenzo dopo 13 minuti (registrazione `2026-12-18_135924`): «il motore fisico di guida è divertente, ora le macchine si guidano, quasi tutte bene, si sente la differenza»; la Porchetta «credibile». Regolazioni non ancora provate.
- **Moviola del riavvolgimento** (18 dicembre 2026, notte; ramo `claude/game-rewind-button-0c7d45`, **non pubblicata**, porta 8027): premendo Y/Q si vede il nastro tornare indietro a 4× (3 s in 0,75 s, piano-veloce-piano) con effetto videocassetta (colori spenti, righe da TV, banda che scorre, «◀◀ −x,x s RIAVVOLGIMENTO»), poi tutto fermo. Si riparte con **A** sul controller (Lorenzo: «al posto di X mettiamo A»; la A tenuta non tira il freno a mano finché non la lasci), X o Invio sulla tastiera. La X del controller torna a fare solo «segna». Arriva al bit nello stesso punto del salto di colpo (`tests/riavvolgi.py`, 6 prove). Suono del nastro (fruscio, fischio che segue la velocità, «tunk» finale), cursore «Suono del nastro»; da ascoltare a orecchio.
- **Giro doppio dopo il riavvolgimento corretto**, pubblicato nella **Versione 15**: riavvolgendo oltre il traguardo il giro non si conta più due volte (`tests/riavvolgi.py`, prova 5).
- **Riavvolgimento** (18 dicembre 2026, sera; pubblicato nella Versione 14): Y sul controller o Q sulla tastiera tornano indietro di 3 s (cursore «Torna indietro di» 0-5 s, sezione «Riavvolgi» nella macro Guida). Poi **tutto resta fermo** (muto, scritta «↺ −3,0 s · X riparti») finché non premi **X** (controller o tastiera, anche Invio o un tocco sulla scritta) o riavvolgi ancora: lo ha chiesto Lorenzo. La X del controller, che segna un momento nella registrazione, in quel caso fa solo ripartire. «Riparti» passa da Y a B (R sulla tastiera resta). Vale **anche in gara** (Lorenzo: «deve assolutamente funzionare anche in gara»): tornano indietro avversari, loro scelte, classifica, arrivi; il risultato dice quante volte hai riavvolto. Guida e gara identiche al bit finché non si riavvolge; il riavvolgimento rimette tutto al bit (`tests/riavvolgi.py`, 4 prove). **Da sentire guidando:** 3 s sono giusti? La pausa dopo serve o dà fastidio? Il giro riavvolto deve valere come record? In gara va limitato (quante volte, penalità)?

## 4. Imitatore di motori (`imita/`)
**Cosa fa:** riceve la registrazione di un motore vero, prova migliaia di combinazioni di cursori dell'officina finché il suono somiglia, spiega le differenze, poi rifinisce i campioni con
i filtri. Gira tutto sul Mac, senza internet e senza token. Si usa col doppio clic su `imita/Imita un motore.command`.

**Stato:** finito e provato **solo su suoni generati al computer**. La distanza è un voto costruito da noi, più basso = più simile.

| Prova | Suono pronto migliore | Dopo i cursori | Dopo i filtri | Minimo possibile |
|---|---|---|---|---|
| Sei cilindri fatto con l'officina | 4,86 | 1,60 | 1,58 | 1,41 |
| V8 fatto con un altro metodo, con riverbero, vento e audio da telefono | 6,42 | 4,30 | 2,83 | circa 2,65 (solo parte a giri fissi) |

**Non verificato:** registrazioni di motori veri, giudizio a orecchio, doppio clic reale sul file, serie rifinita suonata guidando.
**Punto debole noto:** nelle accelerate di motori con scoppi molto irregolari il contagiri sbagliava in media del 5–10%. Aiuta indicare un regime intermedio.
**Cerca 25 cursori su 30:** i cilindri li dice l'utente, il volume si regola alla fine, i 3 degli scoppi in rilascio restano fuori.

**Prossimo passo:** Lorenzo registra un motore vero (4–5 secondi a giri fermi, 3 regimi diversi, gas noto). Poi decide se la serie entra nel gioco.

**Attenzione, git:** `imita/`, `tests/imita_effetti.py` e `tests/imita_prova.py` **non sono in nessun commit**: esistono solo su questo Mac, nella cartella principale.
Non fanno parte del gioco. Registrazioni e risultati sono già esclusi da git.

I due rapporti in `imita/risultati/` sono nati prima delle ultime correzioni ai testi: nel V8 ignorare «95 %» e la frase sugli scoppi sfalsati «al minimo».

## 5. Come lavorare senza fare danni
- **Copie di lavoro** in `.claude/worktrees/` (18 dicembre): vive `prova-buche` (Versione 7), `auto-cerchi-specifici-3cea39` (Versione 8, Garage, senza commit) e `motore-3d-migliorie-6cb1f8` (3D, uguale a `main`). Ferme: `racing-game-goals-77f08e` (alla 4), `game-3d-engine-4c7da2` (già dentro la 6), `tire-properties-engine-2908b2`, `two-cars-adjustable-aerodynamics-d497a0` (modifiche non salvate, già nella 7). Non servono più `versione-3`, `prova-guida`, `auto-nuove`, `racing-game-review-b35ccb` e `racing-game-track-design-bfd1c7`: le ultime tre hanno modifiche non salvate, confluite nella 3. Cancellarle solo col sì di Lorenzo, dopo aver ricontrollato.
- **Una sola sessione alla volta modifica questa cartella.** Il 16 dicembre ce n'erano tre e ne sono nati file mescolati, un commit con dentro roba altrui e confusione sulle versioni.
- Mai `git add -A`: aggiungere i file per nome.
- Niente push né nuova versione senza il sì di Lorenzo. A ogni pubblicazione: numero in `index.html`, riga in `VERSIONI.md`, etichetta `vN`.
- **Chi apre una nuova versione la scrive prima nel diario in fondo a `VERSIONI.md`** della cartella principale (perché, obiettivi; poi esito, giudizio di Lorenzo, note). Prima di cominciare, leggere lì cosa è già in corso.
- Il Mac ha 8 GB di memoria: con troppe simulazioni insieme va a scatti e i test scadono per finta. Poche alla volta, soprattutto mentre Lorenzo guida.
- `tests/auto_risposta_sterzo.py` si blocca su un clic da prima della Versione 1: è il test a essere rotto, non l'auto.
- `tests/sezioni_e_schermo.py` è fallito una volta su cinque senza una causa trovata: prima di preoccuparsi, rilanciarlo.
- Nei test fatti al volo, azzerare **tutti** i parametri tra una prova e l'altra e non riusare i nomi già presi in `tests/collaudo.js` (per esempio `C.giro`): è costato due misure rifatte.
- Diversi test vecchi calcolano lo sterzo con `0.55/(1+sp/steerFade)`: vale solo con `sterzoLim` a 0. La formula giusta per tutti i modelli è `__sim.sterzoPieno`.

Dove sono le vecchie sessioni sta nella memoria di Claude su questo Mac: cercarci dentro solo se manca un dettaglio.
