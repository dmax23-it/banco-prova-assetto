# Cose da fare

Copia della lista online (https://claude.ai/artifact/DAP4j2RFsKiqsS1axhZ8o9) al 15 dicembre 2026.
Ordine di esecuzione proposto; una voce alla volta, verificata prima di passare alla successiva.

| # | Cosa | Area | Dettagli | Priorità | Stato |
|---|---|---|---|---|---|
| 0 | Dividere `index.html` in moduli | Struttura | prima di tutto in Claude Code, senza cambiare comportamento (test uguali prima e dopo) | Alta | Fatto (15 dic 2026) |
| 1 | Contatore prestazioni nascosto | Strumenti | fps, ms di fisica, audio e disegno, tasto P; legge anche la scheda video | Alta | Fatto (15 dic 2026) |
| 2 | Tamponi di fine corsa realistici | Fisica | corsa in compressione, lunghezza del tampone (mm), rigidezza (N/mm), anteriore e posteriore separati | Alta | Fatto (15 dic 2026) |
| 3 | Mappa delle altezze del terreno precalcolata | Prestazioni | il terreno è il 60% del costo della fisica | Media | Da fare |
| 4 | Gomma che si schiaccia in verticale e massa della ruota | Fisica | dossi più realistici | Media | Da fare |
| 5 | Camber | Fisica | statico per assale e variazione col rollio; effetto su forza laterale e impronta | Media | Da fare |
| 6 | Suono del motore a campioni | Audio | si modella nell'officina del suono (`officina/`, pagina a parte, fatta) e il gioco suona la serie di campioni (Audio → A campioni, fatto). Mancano: scegliere il suono a orecchio, eco nel gioco. Limitatore, cambiata e scoppiettii restano dal vivo | Alta | In corso |
| 7 | Marcia e contagiri ben visibili | Interfaccia | indicatore grande nell'HUD | Alta | Fatto (15 dic 2026) |
| 8 | Cambio manuale | Guida | tasti e levette del controller; automatico selezionabile. Le marce vere ci sono già | Media | Da fare |
| 9 | Regolazioni del cambio | Auto | numero di marce, rapporti, rapporto finale, tempo di cambiata, limitatore | Media | Fatto (15 dic 2026) |
| 10 | Marcia consigliata in curva | Aiuti | stile Gran Turismo | Media | Fatto (15 dic 2026) |
| 11 | Traiettoria e frenata solo all'avvicinarsi della staccata | Aiuti | stile Gran Turismo, non su tutta la pista | Alta | Fatto (15 dic 2026) |
| 12 | Effetti grafici 3D low poly | Grafica | riflessi sulla carrozzeria, tone mapping, occlusione ambientale, bagliore; misurare il costo col contatore. Three.js è già alla 187 | Bassa | Da fare |
| 13 | Tratto ondulato più profondo | Pista | per far grattare il pianale anche sui dossi | Bassa | Da fare |
| 14 | Rilievo più visibile nel plastico | Grafica | esagerare le altezze solo nella vista plastico | Bassa | Da fare |
| 15 | Più auto in pista e avversari | Gioco | fino a 8 auto; audio pieno solo per la propria | Bassa | Da fare |
| 16 | Passaggio a Godot | Futuro | quando la fisica convince | Bassa | Da fare |
| 17 | Versione per i giocatori | Gioco | quando il gioco sarà pubblico: solo preset di guida scelti da Lorenzo, senza cursori fini. I cursori restano nella versione di progettazione | Bassa | Da fare |
| 18 | Ruote motrici con velocità propria | Fisica | se pattinano i giri salgono davvero; fumo e suono usano lo scivolamento vero. Passo 2 del piano motore | Alta | Fatto (15 dic 2026) |
| 19 | Curva di coppia disegnabile | Auto | si trascinano i punti col mouse; elenco "I miei motori", ognuno con curva e regime massimo. Passo 4 del piano motore | Media | Da fare |
