# Versioni pubblicate

Il numero è scritto nel gioco, accanto al titolo. Lo stesso numero è un'etichetta in git (`v1`, `v2`…): da lì si può sempre tornare indietro.
Lorenzo prova la versione online e dice se è approvata. Si riparte sempre dall'ultima approvata. Eccezione in corso: si lavora sulla 5 (stessa guida della 4), in attesa che Lorenzo scelga il modello di guida.

| Versione | Data | Cosa contiene | Giudizio di Lorenzo |
|---|---|---|---|
| 1 | 16 dicembre 2026 | Assetto controllabile senza controllo stabilità (pesi al 100%, sensibilità al carico 0,15, barra anteriore 35, freno motore 15%), Ackermann 60%, gara contro avversari, agente collaudatore | da provare |
| 2 | 16 dicembre 2026 | La Versione 1 più: motori degli avversari (tre più vicini, stereo, Doppler, due cursori), sorpassi più capaci (previsione a 4 secondi, incrocio), rifiniture della gara (piazzole dipinte, nomi in 2D, distacchi sul telefono, spiegazione dei tratti). Guida e assetto uguali alla 1 | **approvata** il 16 dicembre 2026, senza note |
| 3 | 17 dicembre 2026 | «Auto e piste»: la Versione 2 più undici piste (ora 14), cinque auto speciali (ora 8), controllo trazione ed ESP graduali con le spie, vibrazione dell'ABS nuova, linea ideale più prudente sui dossi. L'assetto di serie della Classica non cambia | 17 dicembre 2026, non ancora approvata: «sensazione di auto abbastanza instabili», curve di traverso o passaggi bruschi da sottosterzo a sovrasterzo, «abbastanza difficile riuscire a fare una curva pulita» |
| 4 | 17 dicembre 2026 | La Versione 3 più il selettore dei modelli di guida (sette, tra cui «Retro progressivo») e il registratore di video e telemetria. La guida di serie è ancora quella della 3 | nessun giudizio definitivo: vuole ancora molte ore di prova prima di scegliere il modello di guida. Su «Retro progressivo»: «un buon compromesso, divertente» |
| 5 | 17 dicembre 2026 | La Versione 4 più i cerchi: 19 disegni, uno di serie per ogni auto, intercambiabili dal pannello Auto. Solo estetica: guida e assetto uguali alla 4 | da provare |
| 6 | 17 dicembre 2026 | La Versione 5 più cordoli, righe bianche, traguardo e tacche dei settori nitidi nel 3D (forme vere invece che dipinte), barriera di sole gomme più fitte. Solo grafica: guida e assetto uguali alla 5 | da provare; prima della pubblicazione, dopo una prova breve su Safari del Mac: «direi che va tutto bene. Al limite lo correggiamo dopo» |

## Diario delle versioni: aperte, in corso, chiuse

Regola di Lorenzo (18 dicembre 2026). **Chiunque apra una nuova versione** (sessione, agente o altro) la scrive qui **prima di cominciare**, e la aggiorna quando finisce. Così ogni altra sessione sa cosa è in corso, dove e perché.

- **Quale copia:** sempre questa, nella cartella principale: `/Users/lorenzo/Documents/Giochino Auto/banco-prova-assetto/VERSIONI.md`, ramo `main`. Le copie di lavoro (`.claude/worktrees/`) hanno una copia vecchia: lì non si legge e non si scrive.
  Dopo ogni modifica, subito un commit su `main` con solo questo file (`git -C <cartella principale> add VERSIONI.md`, messaggio «Diario versioni: apre/chiude la N»). Il push resta col sì di Lorenzo.
- **Numero:** all'apertura si prende il primo numero libero di questo diario, anche se un'altra versione è ancora in corso. Se una versione viene abbandonata resta scritta come «abbandonata» e il suo numero non si riusa.
- **Scheda all'apertura:** numero e nome breve; data; chi la apre (sessione o agente); ramo e cartella; da quale versione parte; **perché** (la richiesta o il problema, con le parole di Lorenzo se ci sono); **obiettivi** (cosa deve essere vero alla fine, come si misura).
- **Alla chiusura:** **esito** (pubblicata, unita senza pubblicare, abbandonata) con data e numeri misurati; **giudizio di Lorenzo** con le sue parole; **note e commenti**: limiti, cose non provate, cosa resta da fare, vicoli ciechi. I dettagli lunghi restano in `STORIA.md`, qui il riassunto.
- **Mentre è in corso:** se cambiano gli obiettivi o succede qualcosa che le altre sessioni devono sapere (un file condiviso toccato, un conflitto, una pausa), si aggiunge una riga datata.

### Versione 6: cordoli e barriera nitidi nel 3D
- **Aperta:** 17 dicembre 2026, sessione principale con l'agente Tre Dino (motore 3D). Ramo `claude/motore-3d-migliorie-6cb1f8`, cartella `.claude/worktrees/motore-3d-migliorie-6cb1f8`. Partita dalla 4, poi allineata alla 5. Scheda scritta a cose fatte: la regola è nata dopo.
- **Perché:** Lorenzo ha chiesto a Tre Dino le prossime migliorie al motore 3D e ha scelto le prime due: da vicino cordoli e traguardo erano sgranati, e sotto le gomme della barriera si vedeva una striscia dipinta per il 2D.
- **Obiettivi:** cordoli, righe bianche e traguardo nitidi a ogni zoom e uguali a quelli che sente la fisica; barriera di sole gomme; nessun sfarfallio; fisica identica al bit; gara sul Mac sotto 6 ms.
- **In corso:** 17 dicembre, primo giro bocciato dal giudice delle foto (punte dei cordoli contro la terra, righe spezzate nel plastico delle piste grandi, filo verde accanto al pavé); corretto e promosso al secondo giro.
- **Esito:** pubblicata il 17 dicembre 2026 (`v6`). Fisica identica al bit, gara sul Mac 2,76 ms, voti del giudice: nitidezza da 4 a 9, pulizia da 5 a 9.
- **Giudizio di Lorenzo:** dopo una prova breve su Safari del Mac, «direi che va tutto bene. Al limite lo correggiamo dopo».
- **Note:** iPhone non provato; cambio pista più lento (Acqua Rossa da 1,05 a 1,28 s); uno scatto da 100 ms sui Guadi visto una volta, causa non trovata; triangolini verdi tra cordolo e sabbia, già presenti prima, da ritoccare. Dettagli in `STORIA.md`.

### Versione 7: prova buche, auto nuove e ammortizzatori (in prova, non pubblicata)
- **Aperta:** 17 dicembre 2026, sessione «Due auto con aerodinamica regolabile». Prima le due auto nel ramo `claude/two-cars-adjustable-aerodynamics-d497a0` (porta 8022, mai salvate in git lì), poi tutto nella copia `.claude/worktrees/prova-buche`, ramo `claude/prova-buche`, porta 8023. Partita dalla 4, unita con 5 e 6 il 18 dicembre. **Scheda scritta a posteriori** dalla sessione di riordino del 18 dicembre: la sessione non l'aveva aperta qui. Il numero 7 è quello che il ramo stesso prevede per la pubblicazione.
- **Perché:** Lorenzo voleva due auto nuove (Dieta Integrale da rally, Orecchietta prototipo con ali) e la correzione completa delle buche «in una copia separata», da guidare prima di decidere. Dopo averla guidata: «decisamente sulla buona strada», poi «una versione unica» e «unisci tutte le versioni».
- **Obiettivi:** buche che tolgono presa davvero (voce 42) insieme a ruote con peso proprio e gomma che si schiaccia (voce 4), con un cursore che a zero rimette la fisica di prima; ammortizzatori a due vie (`ammEst`, di serie 2; a 1 fisica identica al bit); registratore con altezza, beccheggio e rollio della scocca.
- **Stato al 18 dicembre, 00:43:** tre commit su `claude/prova-buche` (`a12f6d8`, `468bfb2`, `5211af2`), solo sul Mac, niente push. Collaudo di Guido sugli ammortizzatori: `collaudi/2026-12-18_0021_estensione.md` nel ramo. Titolo nel gioco: «PROVA: Versione 6 + auto nuove, buche, ammortizzatori».
- **Da sapere per le altre sessioni:** cambia la fisica, anche sull'Originale approvata (Porchetta e Catorcham con circa il 10% di tenuta in meno). Con `ammEst` 2 la Porchetta senza aiuti perde il retro togliendo il gas il doppio delle volte (44% contro 22%). La copia `two-cars-adjustable-aerodynamics-d497a0` ha ancora le sue modifiche non salvate, ma a un controllo a campione risultano tutte dentro questo ramo.
- **18 dicembre, notte:** su richiesta di Lorenzo («prepara unione e collaudo») la sessione di riordino unisce `claude/prova-buche` nel suo ramo `claude/remaining-tasks-56f18c` (copia `.claude/worktrees/remaining-tasks-56f18c`), mette il numero 7, rifà i test e fa collaudare a Guido. `main` non si tocca e non si fa push finché Lorenzo non dice sì.
- **Esito:** aperto. Si pubblica solo col sì di Lorenzo, dopo un'altra guida.

### Versione 8: Garage, il menu scelta auto (in corso, senza commit)
- **Aperta:** 18 dicembre 2026, notte, sessione «Cerchi auto specifici e intercambiabili». Copia `.claude/worktrees/auto-cerchi-specifici-3cea39`, ramo `claude/auto-cerchi-specifici-3cea39`. Parte dalla 5 (non contiene la 6 né la 7). **Scheda scritta a posteriori** dalla sessione di riordino mentre la sessione è ancora al lavoro: il numero è provvisorio, la sessione lo confermi o lo corregga qui.
- **Perché:** Lorenzo ha scelto l'abbozzo A con le bilance del C: una schermata a parte, richiamabile dal banco, con sacchi da 100 kg da trascinare. Per ora solo il menu auto. In futuro due giochi: «cliente» coi menu veri e «test», quello di oggi.
- **Obiettivi (dal suo PASSAGGIO):** stessa fisica del gioco, confronto al bit uguale alla 5 in tutte le 24 prove; test `tests/garage.py`; codice in `js/menuauto.js`, abbozzi in `abbozzi/menu-auto/`.
- **Da sapere per le altre sessioni:** tocca `index.html`, `js/interfaccia.js`, `js/main.js`, `js/stato.js`, `js/vista3d.js`, `js/fisica.js`, `js/carrozzeria.js`: gli stessi file della 7, quindi unirle chiederà attenzione. Domanda aperta per Lorenzo: l'auto deve abbassarsi quando la carichi (oggi l'altezza da terra è fissa)? Chiede anche il baricentro spostato di lato (voce 43).
- **18 dicembre, confermata dalla sessione del Garage:** numero 8 e scheda giusti. Fatto (senza commit, non pubblicato): garage con auto 3D che gira, Alza e lascia (5–80 cm) con grafico del rimbalzo, ruota su rialzo di 10 cm, sacchi da 100 kg (trascinati o toccati), bilance con nomi delle ruote, baricentro, rollio e beccheggio; funziona anche su telefono. Fisica: confronto al bit uguale alla 5, giri 32,6 / 32,6 / 33,2 s, `tests/garage.py` A POSTO, controllo visivo con agente separato e correzioni. Guido non l'ha provata: la guida in pista è identica al bit.
- **Scoperto:** con una ruota sul rialzo il peso davanti sale dal 55 al 61% invece di restare quasi uguale. È un difetto della fisica, forse lo stesso già corretto nella 7: da verificare dopo l'unione.
- **Esito:** in corso, da provare da Lorenzo (`python3 avvia.py 8023` dalla copia).
- **18 dicembre, correzione della sessione di riordino:** la porta 8023 è già della Versione 7 (server acceso dalla copia `prova-buche`), e il browser ricorda regolazioni e assetti per porta. Il Garage si prova con `python3 avvia.py 8024` dalla sua copia, `.claude/worktrees/auto-cerchi-specifici-3cea39`. Porte in uso: 8021 gioco, 8022 due auto (vecchia, già dentro la 7), 8023 Versione 7, 8024 Garage.

### Riordino dei documenti (18 dicembre 2026, non è una versione)
- Sessione «remaining-tasks», ramo `claude/remaining-tasks-56f18c`. Su richiesta di Lorenzo: rilette versioni, rami e copie di lavoro, scritte le schede 7 e 8 che mancavano, aggiornati `PASSAGGIO.md`, `TODO.md` e `STORIA.md`. Nessun codice toccato, niente push.
- **Controllato:** online c'è ancora la 6 (`main` uguale a `origin/main`, ultima etichetta `v6`); nessuna sessione ha pubblicato dopo.

### Versione 9: lavori della notte del 18 dicembre (in corso)
- **Aperta:** 18 dicembre 2026, circa 01:15, sessione «remaining-tasks» (riordino), mentre Lorenzo dorme. Parte dalla **7 unita** (ramo `claude/remaining-tasks-56f18c`, non pubblicata): se Lorenzo boccia la 7, i pezzi grafici si riportano sulla 6, gli avversari vanno rifatti. Ogni pezzo nella sua copia di lavoro, poi tutto unito nel ramo `claude/notte-18`, da provare con `python3 avvia.py 8025` dalla copia `.claude/worktrees/notte-18`.
- **Perché:** Lorenzo: «dobbiamo decidere i compiti da portare a termine stanotte mentre io dormirò… devi essere autonomo, poi domattina rivedo ed eventualmente provo». Ha scelto: chiudere la 7, rifiniture dei bordi 3D, avversari nelle curve lunghe, rifiniture alle piste, rapporto sulle registrazioni.
- **Obiettivi:**
  - Bordi 3D (Tre Dino, voci 36 e 37): via i triangolini verdi tra cordolo e sabbia, la tacca nel cordolo dell'Originale, le gomme che si toccano agli incroci, il gradino della riga davanti alla terra, le gomme rade dove la barriera chiude il giro. Fisica identica al bit, costo 3D non peggiore, foto giudicate da un agente separato.
  - Avversari (voce 27): Generale Lì, Porchetta e Merenders su Il Muggito e Acqua Rossa da 43-69 uscite in 2 giri a poche, senza cambiare l'auto del giocatore né i modelli di guida. Misura di Guido prima e dopo.
  - Piste (Edi Lizio, voce 28): bordo della mappa alle Dune, Porchetta sul bagnato alle Dune, Due Cavilli che si confonde col ghiaccio di Vetro Nero. Solo correzioni, nessun tracciato nuovo.
  - Niente push, nessun modello di guida toccato, voce 20 non applicata.
