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
