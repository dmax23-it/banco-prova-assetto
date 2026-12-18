# Cose da fare

**Fa fede questa lista.** Nata come copia di quella online (https://claude.ai/artifact/DAP4j2RFsKiqsS1axhZ8o9) al 16 dicembre 2026, più le voci aggiunte qui dopo (27-44). Le copie `prova-buche` e `auto-cerchi-specifici-3cea39` hanno liste proprie con numeri diversi: fa fede questa.
Ordine di esecuzione proposto; una voce alla volta, verificata prima di passare alla successiva.

| # | Cosa | Area | Dettagli | Priorità | Stato |
|---|---|---|---|---|---|
| 0 | Dividere `index.html` in moduli | Struttura | prima di tutto in Claude Code, senza cambiare comportamento (test uguali prima e dopo) | Alta | Fatto (15 dic 2026) |
| 1 | Contatore prestazioni nascosto | Strumenti | fps, ms di fisica, audio e disegno, tasto P; legge anche la scheda video | Alta | Fatto (15 dic 2026) |
| 2 | Tamponi di fine corsa realistici | Fisica | corsa in compressione, lunghezza del tampone (mm), rigidezza (N/mm), anteriore e posteriore separati | Alta | Fatto (15 dic 2026) |
| 3 | Mappa delle altezze del terreno precalcolata | Prestazioni | rimandata: oggi non conviene. Si riapre se con gli avversari (15) o su un telefono il tasto P mostra un rallentamento vero. Ragionamento sotto la tabella | Bassa | Rimandata (16 dic 2026) |
| 4 | Gomma che si schiaccia in verticale e massa della ruota | Fisica | dossi più realistici. Costruita nella Versione 7 (ramo `claude/prova-buche`, porta 8023): cursore «Ruote con peso proprio», massa della ruota e rigidezza della gomma per ogni auto. Lorenzo l'ha guidata: «decisamente sulla buona strada» | Media | In prova (Versione 7) |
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
| 27 | Avversari che escono nelle curve lunghe | Gioco | **Fatto nella copia `notte-avversari` (18 dicembre, non pubblicato):** ogni auto fa la prova di tenuta sul piazzale prima del via, gli avversari contano curve e frenate con l'80% della tenuta vera (cursore «Grip che usano gli avversari») e dosano il gas in curva. Muggito: da 30-70 uscite in 2 giri a 1-5,5 (Classica 3); Acqua Rossa: da 38-74 a 2-12,5 (Classica 2), e quelle auto vincono prima. Classica 1-3% più lenta. Numeri in `STORIA.md`. Da guidare: Lorenzo dica se gli avversari sono troppo prudenti o ancora troppo spericolati | Media | Fatto, da provare |
| 28 | Rifiniture alle piste nuove | Pista | alle Dune, nell'ultima curva, si vede il bordo della mappa col cielo dietro; Porchetta sul bagnato esce alle Dune (metri 1550 e 2130-2180); Due Cavilli azzurra si confonde col ghiaccio di Vetro Nero. **18 dic, notte (copia `notte-piste`):** Dune con 99 m di paesaggio oltre la barriera (campo `bordo`): cielo da 41 punti su 171 a 0 allo zoom 100%, fisica uguale. Ghiaccio blu acciaio scuro con brina bianca sul bordo: la Due Cavilli si stacca. Porchetta: non è la pista (esce accelerando a 119 km/h contro 158 consigliati, segue la traiettoria 1-1,7 m più larga anche sull'asciutto): resta aperta per auto e pilota, vedi `STORIA.md` | Bassa | Fatto in copia, da guardare; Porchetta aperta |
| 29 | Qualità grafica automatica più graduale | Grafica | oggi ha tre gradini e, se scendere aiuta, non risale più. Regolare la risoluzione a passi piccoli, in su e in giù, senza che si noti. Prima serve una prova sull'iPhone vero. Per Tre Dino | Alta | Da fare |
| 30 | Meno ordini di disegno per ogni auto | Prestazioni | ogni avversario ne aggiunge circa 36: in gara con 7 si passa da 68 a 320. Il Mac non se ne accorge (2,9 ms), un telefono forse sì. Stessa forma, pezzi raggruppati meglio. Per Tre Dino | Media | Da fare |
| 31 | Cordoli, righe e traguardo più nitidi nel 3D | Grafica | da vicino erano sgranati: l'immagine della pista ha pochi punti per metro. Ora sono forme vere; via anche la striscia dipinta sotto la barriera, gomme ogni 1,25 m | Media | Fatto (17 dic 2026), Lorenzo: «va tutto bene» dopo una prova breve; da provare sull'iPhone prima di pubblicare |
| 32 | Scegliere il modello di guida | Guida | Lorenzo prova per diverse ore i sette modelli con auto e assetti diversi, registrando. Finché non decide restano tutti selezionabili. Come fare le prove: `PASSAGGIO.md`, sezione 3 | Alta | In prova (dal 17 dic 2026) |
| 33 | Cambiare modello di guida senza perdere pezzi di assetto | Guida | scegliere un modello riscrive 13 cursori (elenco nel README, «Modelli di guida»), tra cui grip, ESP, controsterzo e rete anti-testacoda: chi li ha ritoccati a mano li perde. Inoltre gli assetti pronti riportano sempre sulla Classica, quindi non si possono provare su un'altra auto. Da proporre a Lorenzo: un avviso, o far muovere al modello solo i cursori che lo distinguono | Media | Da fare |
| 34 | Catorcham col «Retro progressivo» e gli aiuti di serie | Guida | al 100% del ritmo allarga ed esce al metro 290 dell'Originale, 3 volte su 3; con `sbVel` 20 passa (misura di Guido) | Bassa | Da fare, se il modello resta |
| 35 | Prova della Versione 6 sull'iPhone vero | Grafica | cordoli e righe nuovi provati solo su Chromium e brevemente su Safari del Mac. Guardare soprattutto il plastico e lo zoom al minimo: da lontano il suolo usa copie rimpicciolite preparate con comandi diretti alla scheda video (`immagineSuolo()` in `vista3d.js`) | Alta | Da fare (Lorenzo) |
| 36 | Triangolini verdi tra cordolo e sabbia | Grafica | c'erano già, col cordolo nitido si notano di più (Acqua Rossa e Originale da vicino). Primo ritocco consigliato dal giudice delle foto. Per Tre Dino | Media | Fatto (18 dic 2026, notte, ramo `claude/notte-bordi`, da approvare) |
| 37 | Piccoli difetti dei bordi 3D | Grafica | tacca nella larghezza di un cordolo dell'Originale; gomme che si toccano dove due barriere si incrociano (Acqua Rossa); gradino di pochi pixel dove finisce la riga bianca davanti alla terra (Dossi); dove si chiude il giro della barriera le gomme distano 1,65-2,25 m invece di 1,25. Per Tre Dino | Bassa | Fatto in parte (18 dic 2026, notte, ramo `claude/notte-bordi`): incrocio, gradino e chiusura corretti; la tacca dell'Originale resta, è nella fisica (`pathKerb`) |
| 38 | Cambio pista più lento con la Versione 6 | Prestazioni | preparare cordoli e copie da lontano costa: Originale da 0,06 a 0,09 s, Parabolica da 0,47 a 0,62, Acqua Rossa da 1,05 a 1,28. Anche la prima comparsa di una piastrella costa di più (Acqua Rossa fino a 8-10 ms). Da rivedere se sull'iPhone si sente | Bassa | Da fare |
| 39 | Scatto da 100 ms sui Guadi | Prestazioni | visto una volta in `tests/cambio_pista.py` (58 immagini al secondo), mai più nelle due prove successive. Causa non trovata | Bassa | Da capire, se ricompare |
| 40 | Meno memoria sulle piste grandi | Prestazioni | Acqua Rossa prepara circa 450 MB di immagini del suolo, l'Originale 40; 82 piastrelle su 140 non toccano la strada (stima dalle misure delle immagini). Che l'iPhone ne soffra è un'ipotesi: prima la voce 35. Proposta di Tre Dino | Media | Da decidere |
| 41 | Terreno oltre il bordo della mappa | Grafica | in alcune viste si vede dove finisce la mappa (vedi anche voce 28, Dune). Proposta di Tre Dino. Alle Dune risolto col campo `bordo` (voce 28); le altre piste non sono state misurate | Bassa | Da decidere |
| 42 | Buche che tolgono presa davvero | Fisica | quando una ruota si stacca la gomma va a zero, ma la scocca veniva tirata giù lo stesso: sulle buche le gomme portavano dal 5 al 33% di peso in più del vero a 60-80 km/h. Fatta insieme alla 4 e agli ammortizzatori a due vie (`ammEst`) nella Versione 7. Cambia anche l'Originale. Restano: velocità consigliata prudente sulle conche dei Dossi, Porchetta e Corta in Parabolica e Catorcham al 100% che escono col pilota simulato | Alta | In prova (Versione 7) |
| 43 | Baricentro spostato a destra o a sinistra | Fisica | oggi sta sempre al centro (la fisica conosce massa, `wf` e `cgH`). Serve un cursore visibile: carichi diversi tra ruote sinistre e destre da ferma, auto inclinata, curve a destra diverse da quelle a sinistra. Serve ai sacchi da 100 kg del Garage. Nella copia del Garage è numerata 36 | Media | Da fare |
| 44 | Garage, il menu scelta auto | Interfaccia | schermata a parte richiamabile dal banco, sacchi da 100 kg da trascinare (abbozzo A con le bilance del C, scelto da Lorenzo). Versione 8, ramo `claude/auto-cerchi-specifici-3cea39`, senza commit. Parte dalla 5: va unita a 6 e 7 | Media | In corso (18 dic 2026) |
| 45 | Confine tra terra e asfalto a scalini (Dossi) | Grafica | il giudice delle foto lo indica come il difetto più visibile rimasto nei bordi 3D. Sono le 24 «lingue» di terra trascinate sull'asfalto (`disegnaTerra()` in `vista2d.js`, comune a 2D e 3D): rettangoli larghi 75 cm e lunghi 0,5-3,5 m, che da vicino sembrano una scalinata di pixel. Rimedio proposto: lingue a punta o arrotondate, con bordo irregolare, sempre e solo dipinte. Costo stimato nullo durante il gioco (l'immagine si dipinge una volta al cambio pista); rischio basso: la fisica non le vede (la terra comincia dritta al metro `terra[0]`), ma cambia anche il 2D e il taglio della riga in `coperture()` di `bordi.js` va riallineato. Scelta di gusto: prima le foto a Lorenzo. Per Tre Dino | Bassa | Da fare |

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
