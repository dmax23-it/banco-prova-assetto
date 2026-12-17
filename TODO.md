# Cose da fare

**Fa fede questa lista.** Nata come copia di quella online (https://claude.ai/artifact/DAP4j2RFsKiqsS1axhZ8o9) al 16 dicembre 2026, più le voci aggiunte qui dopo (27, 28, 32-34, 43; la 35, buche, sta nella copia `prova-buche`).
Le voci 29-31 riguardano la grafica 3D e stanno per ora nel ramo `claude/game-3d-engine-4c7da2`, con l'agente Tre Dino.
Ordine di esecuzione proposto; una voce alla volta, verificata prima di passare alla successiva.

| # | Cosa | Area | Dettagli | Priorità | Stato |
|---|---|---|---|---|---|
| 0 | Dividere `index.html` in moduli | Struttura | prima di tutto in Claude Code, senza cambiare comportamento (test uguali prima e dopo) | Alta | Fatto (15 dic 2026) |
| 1 | Contatore prestazioni nascosto | Strumenti | fps, ms di fisica, audio e disegno, tasto P; legge anche la scheda video | Alta | Fatto (15 dic 2026) |
| 2 | Tamponi di fine corsa realistici | Fisica | corsa in compressione, lunghezza del tampone (mm), rigidezza (N/mm), anteriore e posteriore separati | Alta | Fatto (15 dic 2026) |
| 3 | Mappa delle altezze del terreno precalcolata | Prestazioni | rimandata: oggi non conviene. Si riapre se con gli avversari (15) o su un telefono il tasto P mostra un rallentamento vero. Ragionamento sotto la tabella | Bassa | Rimandata (16 dic 2026) |
| 4 | Gomma che si schiaccia in verticale e massa della ruota | Fisica | dossi più realistici. Già costruita, senza commit, nella copia `prova-buche` (cursore «Ruote con peso proprio», con massa della ruota e rigidezza della gomma per ogni auto): Lorenzo l'ha guidata il 17 dicembre, «decisamente sulla buona strada» | Media | In prova (copia `prova-buche`) |
| 5 | Camber e convergenza | Fisica | statici per assale, camber che cambia con rollio e compressione; effetto su grip di lato, frenata e spinta laterale | Media | Fatto (16 dic 2026), da giudicare alla guida |
| 6 | Suono del motore a campioni | Audio | fatti: officina del suono (`officina/`), serie di campioni fino a 12.000 giri, motore «A campioni» nel gioco (Lorenzo: meglio del motore fisico). Manca l'eco nel gioco | Alta | In corso |
| 7 | Marcia e contagiri ben visibili | Interfaccia | indicatore grande nell'HUD | Alta | Fatto (15 dic 2026) |
| 8 | Cambio manuale | Guida | tasti e levette del controller; automatico selezionabile. Le marce vere ci sono già | Media | Da fare |
| 9 | Regolazioni del cambio | Auto | numero di marce, rapporti, rapporto finale, tempo di cambiata, limitatore | Media | Fatto (15 dic 2026) |
| 10 | Marcia consigliata in curva | Aiuti | stile Gran Turismo | Media | Fatto (15 dic 2026) |
| 11 | Traiettoria e frenata solo all'avvicinarsi della staccata | Aiuti | stile Gran Turismo, non su tutta la pista | Alta | Fatto (15 dic 2026) |
| 12 | Grafica 3D migliore senza appesantire | Grafica | cinque passi: luce e ombre (fatto), auto (fatto), asfalto ed erba (fatto), alberi (fatto), alleggerimento (fatto per alberi e barriere; resta il terreno, un pezzo solo). Scartati bagliore e occlusione ambientale a tutto schermo: costano troppo al telefono | Alta | In corso |
| 13 | Tratto ondulato più profondo | Pista | per far grattare il pianale anche sui dossi | Bassa | Da fare |
| 14 | Rilievo più visibile nel plastico | Grafica | esagerare le altezze solo nella vista plastico | Bassa | Da fare |
| 15 | Più auto in pista e avversari | Gioco | prima versione giocabile: fino a 7 avversari, urti, caratteri a cursori (README, «Gara»). Resta: messa a punto automatica | Bassa | In prova (16 dic 2026) |
| 16 | Passaggio a Godot | Futuro | quando la fisica convince | Bassa | Da fare |
| 17 | Versione per i giocatori | Gioco | quando il gioco sarà pubblico: solo preset di guida scelti da Lorenzo, senza cursori fini. I cursori restano nella versione di progettazione | Bassa | Da fare |
| 18 | Ruote motrici con velocità propria | Fisica | se pattinano i giri salgono davvero; fumo e suono usano lo scivolamento vero. Passo 2 del piano motore | Alta | Fatto (15 dic 2026) |
| 19 | Curva di coppia disegnabile | Auto | si trascinano i punti col mouse; elenco "I miei motori", ognuno con curva e regime massimo. Passo 4 del piano motore | Media | Da fare |
| 20 | Controsterzo assistito che si oppone al pilota | Aiuti | oltre un certo angolo l'aiuto impedisce di controsterzare e sembra sterzare dalla parte opposta, anche se il pilota sta controsterzando. Deve aiutare senza mai togliere il comando. Da controllare in `step` (`fisica.js`): l'aiuto si somma allo sterzo del pilota e può cambiare segno quando l'auto ruota in fretta (ipotesi, non verificata). **Diagnosi 16 dic 2026 (misurata, guida non toccata):** il cambio di segno pesa poco (0–4% del tempo). Il problema è la somma: se il pilota controsterza già, l'aiuto ci aggiunge il suo, si corregge troppo e parte il colpo di frusta dall'altra parte. Media di 24 sbandate sul piazzale, sterzo analogico: deriva massima 28° senza aiuto, 38° con l'aiuto al 60%; per raddrizzarsi 1,7 contro 3,0 s. Rimedio provato in una copia: se pilota e aiuto vanno dalla stessa parte vale il maggiore dei due, se vanno contro l'aiuto si ritira. Deriva 28°, 1,7 s; chi non sterza riceve lo stesso aiuto di oggi | Alta | Da fare |
| 21 | Limitatore e scoppi in rilascio con la voce del motore | Audio | scoppi nati nello scarico di ogni motore al posto di note fisse e ticchettii; cursori per volume, quantità e tagli al secondo | Alta | Fatto (16 dic 2026), da giudicare a orecchio |
| 22 | Fruscio nel sei cilindri | Audio | rumore di fondo ai regimi intermedi | Alta | Fatto (16 dic 2026), da giudicare a orecchio |
| 23 | Terza pista: Parabolica | Pista | 24 m di larghezza, 4 km tutti asfalto, dritta di 1 km, scollino, due S, compressione, parabolica a 30 gradi, crepe e buche | Alta | Fatto (16 dic 2026), da giudicare alla guida |
| 24 | Auto guidabili di serie, fumo e segni neri credibili | Guida | più grip dietro e di mescola, controllo trazione con priorità alla curva; niente fumo né segni finché la gomma tiene, cursori per entrambi | Alta | Fatto (16 dic 2026), da giudicare col controller |
| 25 | Posizione del motore: anteriore, centrale, posteriore | Auto | a parità di peso e trazione l'auto si comporta in modo diverso. Oggi c'è solo metà dell'effetto: il cursore «Peso sull'anteriore». Manca quanto l'auto resiste a ruotare (massa raccolta al centro = gira e si ferma prima), oggi ricavato in automatico e quasi uguale in tutti i casi: serve un cursore suo. La scelta del motore muoverà cursori visibili (peso davanti, resistenza a ruotare, altezza del baricentro). Servono poi auto vere simili per il collaudatore, una per disposizione. Dopo aver guidato la Versione 3 Lorenzo vuole usarla anche per limare Porchetta Turbo (per ora «ci sta» com'è) e Catorcham | Media | Da fare |
| 26 | Auto controllabile senza aiuti | Fisica | asciutto: fatto, senza aiuti zero testacoda togliendo il gas in curva tra 60 e 140 km/h. Restano: bagnato da 100 km/h, stile Simulazione, ingresso sulla terra, retro che si blocca senza ABS (più freno davanti) | Alta | In parte (16 dic 2026), da giudicare alla guida |
| 27 | Avversari che escono nelle curve lunghe | Gioco | con Generale Lì, Porchetta Turbo e Merenders, su Il Muggito e Acqua Rossa: da 43 a 69 uscite in una gara di 2 giri, contro 5 della Classica (misura di Guido, una gara per casella). La velocità consigliata è troppo vicina al limite di quelle auto. Con la bravura al 90% Generale e Porchetta scendono a 1-9 uscite | Media | Da fare |
| 28 | Rifiniture alle piste nuove | Pista | alle Dune, nell'ultima curva, si vede il bordo della mappa col cielo dietro; Porchetta sul bagnato esce alle Dune (metri 1550 e 2130-2180); Due Cavilli azzurra si confonde col ghiaccio di Vetro Nero | Bassa | Da fare |
| 32 | Scegliere il modello di guida | Guida | Lorenzo prova per diverse ore i sette modelli con auto e assetti diversi, registrando. Finché non decide restano tutti selezionabili. Come fare le prove: `PASSAGGIO.md`, sezione 3 | Alta | In prova (dal 17 dic 2026) |
| 33 | Cambiare modello di guida senza perdere pezzi di assetto | Guida | scegliere un modello riscrive 13 cursori (elenco nel README, «Modelli di guida»), tra cui grip, ESP, controsterzo e rete anti-testacoda: chi li ha ritoccati a mano li perde. Inoltre gli assetti pronti riportano sempre sulla Classica, quindi non si possono provare su un'altra auto. Da proporre a Lorenzo: un avviso, o far muovere al modello solo i cursori che lo distinguono | Media | Da fare |
| 34 | Catorcham col «Retro progressivo» e gli aiuti di serie | Guida | al 100% del ritmo allarga ed esce al metro 290 dell'Originale, 3 volte su 3; con `sbVel` 20 passa (misura di Guido) | Bassa | Da fare, se il modello resta |
| 43 | Baricentro spostato a destra o a sinistra | Fisica | oggi il baricentro sta sempre al centro: la fisica conosce solo massa, peso davanti (`wf`) e altezza (`cgH`). Serve un cursore visibile per lo spostamento laterale, con carichi diversi tra ruote sinistre e destre da ferma, auto inclinata e comportamento diverso tra curve a destra e a sinistra. Serve anche ai sacchi da 100 kg del menu auto messi di lato. Lorenzo: «assolutamente». Va aggiunto senza cambiare la guida a cursore a zero (`confronto_esatto.py`), poi collaudo di Guido | Alta | Da fare |

## Voce 3: perché la mappa delle altezze è rimandata (16 dicembre 2026)

**Idea:** calcolare le altezze una volta sola al caricamento, su una griglia, e in gara leggere i 4 punti vicini invece di rifare le formule.

**Misurato sul MacBook Air M2, una sola auto:**

| Pista | Tempo per passo di fisica | Quota dovuta alla pista (stima: differenza col piazzale, misura che oscilla) |
|---|---|---|
| Originale | 4,4 µs | circa 35% |
| Dossi | 6,2 µs | circa 66% |
| Parabolica | 5,1 µs | circa 66% |

Il terreno pesa molto sulla fisica, ma la fisica pesa pochissimo: al massimo lo 0,15% di un core, circa l'1,2% con 8 auto (calcolato).

**Pro:** forse metà del tempo di fisica (stima, mai costruita); costo quasi fisso anche con più buche e dossi; utile con molte auto o dispositivi lenti.

**Contro:**
- Smussa gli spigoli: con un punto ogni 50 cm l'errore massimo è 18 mm, sul salto della pista originale e sulle crepe della Parabolica.
- Disturba il peso dell'auto, che si ricava dalla curvatura del terreno: a 250 km/h un errore di 0,1 mm può spostare il carico fino al 9% (calcolo sul caso peggiore). Servirebbe una lettura più raffinata, che si mangia parte del guadagno.
- Con un punto ogni 25 cm la Parabolica occuperebbe 147 MB e 2,4 s di caricamento in più.
- Cambia la fisica: test e numeri di riferimento da rifare.

**Se servirà, in quest'ordine:**
1. Versione leggera: togliere solo i conti doppi (sulla Parabolica la posizione sulla strada sotto ogni ruota si cerca due volte). Guadagna meno, ma può restare identica al bit: lo verifica `tests/confronto_esatto.py`.
2. Mappa completa, solo se la prima non basta.

La voce 4 (gomma e massa della ruota) non deve aspettarla; la 5 (camber) è già fatta.
