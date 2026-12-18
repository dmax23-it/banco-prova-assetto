# Storia delle modifiche

In ordine cronologico. Ogni passo è stato verificato con i test prima della pubblicazione.

## Le basi
- **Grip differenziato tra assale anteriore e posteriore** → auto sottosterzanti o sovrasterzanti. Sospensioni con
  molle, barre antirollio e ammortizzatori che spostano il carico (rollio e beccheggio come massa-molla-smorzatore).
- **Controller Xbox** (API Gamepad, vibrazione).
- **Pista con superfici diverse** (asfalto, cordoli, erba, ghiaia, muri) e **cronometro** con settori e fantasma.
- **Controllo stabilità e controllo trazione regolabili**; primo audio sintetizzato (motore, stridio, vento).
- **Curva della gomma regolabile**: picco, aderenza in strisciamento, distacco dopo il picco; preset Slick,
  Semi-slick, Sportive, Stradali.
- **Telecamera** che guarda avanti, zoom indietro, cartelli di frenata.
- **ABS** a tre modalità (spento, classico, priorità curva), pedali progressivi.
- **Linea di assistenza velocità** (verde, giallo, rosso) con il limite della prossima curva.

## Audio del motore
- Prova con loop registrati (CC0): pochi e poveri, aumento di giri impercettibile.
- **Motore fisico**: porting di Antonio-R1/engine-sound-generator (guide d'onda), cilindri e tubo di scarico regolabili.

## Vista 3D
- **Three.js**: vista ibrida tipo GeneRally (predefinita), plastico, 2D.
- Telecamera morbida senza scatti, ruote grandi (cursore), rollio e beccheggio esagerati fino a ×20.

## Guida
- **Arcade e Simulazione** resi espliciti: preset che muovono cursori visibili, niente parametri nascosti
  (rete anti-testacoda, peso dei trasferimenti di carico, sterzo ad alta velocità).
- **Assetti salvati con nome**, ultime regolazioni ricordate; telemetria riducibile ai soli tempi, minimappa
  ridimensionabile, riquadro comandi attivabile.

## Pista nuova (stile GeneRally)
- Larga 18 m, circa 800 m. Colline con pendenze fino al 10%, cresta che alleggerisce, avvallamento che schiaccia.
  Tratto ondulato per veder lavorare le sospensioni. Fisica del terreno: gravità sulla pendenza, carico verticale,
  urto per ruota.
- Correzioni dal controllo visivo: sterzo anteriore "mangiato" da un commento, ruote che affondavano.

## Assistenza e salto
- **Striscia sulla traiettoria ideale** (K1999), 10% della pista libero, opacità 50%, colori saturi.
- **Avviso di frenata anticipato e regolabile** (0–2 s): giallo "Preparati", rosso "Frena ora".
- Campi di testo non più catturati dai comandi di guida.
- **Potenza fino a 700 kW**.
- **Salto** sul rettilineo di partenza: stacco, volo, atterraggio nelle sospensioni, fascia gialla e nera sul labbro,
  ombra che si stacca in volo. Morbido fino a ~100 km/h.

## Auto e suono
- **Stridio delle gomme progressivo**: dipende da quanto la gomma è oltre l'angolo di picco, pesato sul carico.
- **Tre auto**: Classica, Corta, Lunga, con carrozzeria e colori diversi.
- **Sezione Auto**: passo, carreggiata, massa, pesi, baricentro, potenza (kW e CV), trazione.
  **"Le mie auto"** salvate a parte; gli assetti salvano solo l'assetto.

## Ultima sessione (15 dicembre 2026)
- **Tubo di scarico fino a 7 m.**
- **Clic dell'audio**: trovati nel motore fisico (impulso di scoppio a spigolo). Impulso a campana e filtro sopra
  7 kHz: da 30 a 0–4 per giro.
- **Altezza da terra**, tamponi di fine corsa, **pianale che gratta** (spinta, attrito, meno carico sulle gomme),
  suoni del tampone e della strisciata, **scintille** in 2D e 3D, avvisi in telemetria.
- Misure di prestazioni: 8 auto di fisica = ~3% di un core; l'audio del motore fisico è la parte costosa.

## Moduli (15 dicembre 2026)
- **`index.html` diviso in 13 moduli ES** più un foglio di stile. Stato condiviso in un oggetto unico (`stato.js`),
  dipendenze in un verso solo, ganci per gli avvisi verso l'alto.
- Fisica **identica al bit** alla versione a file unico (`tests/confronto_esatto.py`, 24 prove). Costo invariato.
- Test su server locale; progetto sotto git.

## Avvio e colpi (15 dicembre 2026)
- **`avvia.py`**: con i moduli, `http.server` ogni tanto perdeva un file e il gioco non partiva (2 su 80). Ora 0 su 240.
- **Mix con spazio libero**: motore, stridio e strisciata erano tagliati e un compressore abbassava tutto a ogni picco.
  Tolti i tagli e il compressore, abbassati i suoni continui (motore circa 9 dB in meno).
- **Fondocorsa a 5 livelli, sottoscocca a 3**, scelti dalla velocità vera dell'impatto. Prima il fondocorsa era 22 dB
  sotto il motore: c'era ma non si sentiva.
- **Scintille** legate al livello della botta e lasciate in scia: prima restavano nascoste sotto l'auto.

## Contatore prestazioni e Three.js 187 (15 dicembre 2026)
- **Contatore nascosto (tasto P)**, `js/prestazioni.js`. Sul MacBook Air M2 (finestra 1440×900, schermo retina): 60 immagini al
  secondo, processore circa 2,3 ms e scheda video 4–7 ms su 16,7 disponibili.
- **Three.js dalla 128 alla 187**, copia locale in `vendor/`: il 3D non dipende più da internet. Luci moltiplicate per π e
  colori convertiti dalla libreria: aspetto invariato (medie dei colori entro lo 0,5%), prestazioni uguali entro il rumore.
- **Cartelli di frenata**: il carattere giusto arrivava dopo il disegno (7 avvii su 8). Ora si riscrivono quando è pronto.

## Pausa e riquadri chiudibili (15 dicembre 2026)
- **Pausa**: pulsante, Esc, tasto Menu del controller. Ferma tempo, cronometro e audio; si può ancora guardare e regolare.
- **Riquadri**: telemetria, minimappa, comandi, prestazioni e regolazioni si chiudono col mouse; menu ☰ per riaprirli.
  La scelta resta salvata. Corretto anche un errore con la minimappa nascosta su schermo verticale.

## Vibrazione e pagine in secondo piano (15 dicembre 2026)
- **Vibrazione**: a buon ritmo durava il 68% del giro, perché partiva con lo stridio, prima del limite. Ora segnala il
  momento in cui la gomma molla, poi si spegne. Nuovo cursore "Forza della vibrazione" (60%).
- **Stop sicuro**: alla pausa e al collegamento del controller parte tre volte l'ordine "forza zero".
- **Pagina in secondo piano**: l'audio si spegne (prima restava fisso sull'ultimo suono).
- **Test**: non usano più il controller vero collegato al Mac.

## Seconda pista: "Dossi e terra" (15 dicembre 2026)
- **Scelta della pista** nel pannello, sezione "Dove". Tempi separati, ultima pista ricordata. L'originale è identica al bit.
- **Tracciato** di 1.136 m con rettilineo di 325 m. Dosso da 80 cm: vola da circa 60 km/h, a 80 sta in aria 0,6 s.
- **Curvone** con cunette (±8,5 cm) e 28 buche (8–12 cm); poi tre conche da 38, 46 e 54 cm.
- **Terra battuta** (166 m): grip 72%, picco a un angolo doppio, strisciamento 98%. Tre cursori visibili.
- Non fatto: polvere, sobbalzi propri della terra, giunzione asfalto/terra più morbida.

## Telefono, suoni, segni a terra, linea e tamponi (15 dicembre 2026)
- **Telefono in orizzontale**: gioco a tutto schermo, tasti interi, regolazioni in un cassetto. Il gioco è su GitHub Pages.
- **Fruscio**: era il vento sintetico (a 130 km/h oltre il doppio degli acuti del motore). Ora di serie è spento, con un cursore.
  Ridotto anche il soffio di aspirazione in rilascio. Audio fissato a 48.000 campioni: con certe cuffie cambiava suono.
- **Stridio e segni a terra progressivi**, comandati dallo stesso valore di slittamento. In 3D i segni erano sfocati e dopo
  5.000 tratti non ne comparivano più: ora sono nastrini nitidi, 12.000 tratti.
- **Limitatore**: con le ruote motrici in aria e il gas aperto i giri salgono a 7.200 e il motore scoppietta 13 volte al secondo.
- **Linea sulla pista** solo vicino alla staccata (voce 11), con anticipo regolabile; si può rimettere sempre visibile.
- **Tamponi** (voce 2): corsa, lunghezza e rigidezza per assale. Di serie l'auto si comporta come prima; non dipendono più dalle molle.

## Contagiri e marcia consigliata (15 dicembre 2026)
- **Riquadro in basso al centro** (voci 7 e 10): arco dei giri, marcia grande, e accanto la marcia per la prossima curva.
- **Marcia consigliata**: la più bassa che a centro curva resta sotto 6.200 giri. Compare con la linea per terra, va da verde a rosso
  e lampeggia da circa 1 a 6 volte al secondo; verde fissa quando la velocità è giusta.
- **Cambio automatico**: in frenata scala prima, così arriva in curva nella marcia consigliata. Solo suono e telemetria: la fisica non ha marce.

## Freni che bloccano, vibrazioni distinte, integrale regolabile (15 dicembre 2026)
- **Potenza frenante** (0,4–2,5 g) e blocco vero: oltre il grip la ruota si ferma, striscia con l'"aderenza a ruota bloccata" (75% del massimo)
  e non sterza più; riparte solo mollando il pedale. Il pannello dice quale assale blocca prima e a quanti g.
- Prima una ruota bloccata frenava con tutto il grip: senza ABS si fermava più corta che con l'ABS. Ora è il contrario.
- **Vibrazioni**: ronzio vicino al limite, colpetti con l'ABS, piena con le ruote bloccate, scossa su cordoli e botte. Un cursore per ognuna.
- **Riquadro in basso**: velocità (tolta dalla telemetria) e spia ABS. **Integrale**: ripartizione della coppia 0–100%.
- Diventano cursori i valori che erano fissi nel codice: taglio dell'ABS, freno a mano, aderenza quando pattina. Di serie la guida è identica al bit.

## Fumo delle gomme (15 dicembre 2026)
- Lo decide il **calore**: forza × velocità con cui la gomma scivola, in kW (`kW` in `tel.out`, solo lettura). Parte da 10 kW ed è pieno a 55.
- Esce con ruote bloccate, freno a mano, pattinata e traverso; non con ABS, controllo trazione o curva pulita. Solo su asfalto e cordoli.
- Tre cursori in "Vista": quantità, durata, da quanti kW comincia. Al massimo 600 nuvolette. Pattinata: velocità della ruota stimata, finché non ci sono marce vere.

## Telefono a scatti (15 dicembre 2026)
- **Causa principale misurata**: il suono era calcolato sullo stesso filo del disegno, a blocchi ogni 43 ms, e a ogni blocco il disegno aspettava.
  Ora sta in `js/sintesi.js` su un filo a parte (AudioWorklet). Col processore rallentato 16 volte: da 37 a 60 immagini al secondo.
- **Qualità grafica** Auto, Alta, Media, Leggera (sezione "Vista"). Il telefono parte da Media; Auto scende sotto i 50 al secondo e torna su se non serve.
- **Movimento**: l'auto viene disegnata nell'istante esatto, anche tra un passo di fisica e l'altro. La guida resta identica al bit.
- Provato in simulazione, non su un iPhone vero.

## Sezioni richiudibili e schermo intero (15 dicembre 2026)
- **Pannello**: ogni titolo ha la freccia; si aprono e chiudono una per una o tutte insieme e restano come le lasci. Altezza da 8.330 a 908 pixel.
- **Schermo intero** (pulsante accanto a ☰ o tasto F): via le barre del browser e le regolazioni, che tornano quando esci. Non su iPhone: Safari non lo permette.
- La linguetta che nasconde il pannello c'era già anche sul PC, ma era piccola: ingrandita.

## Motore e cambio veri (15 dicembre 2026)
- **Spinta = coppia × rapporto × finale × rendimento / raggio ruota** (`js/motore.js`). Prima era potenza/velocità con un tetto: un cambio a infinite marce.
- La **curva di coppia è un elenco di punti**: oggi la fanno i cursori, domani si disegnerà, senza toccare la fisica. La potenza è una conseguenza.
- **Sezioni Motore e Cambio** con grafici: coppia e potenza, spinta di ogni marcia, marcia inserita, resistenza dell'aria, velocità massima.
- L'automatico cambia dove la marcia dopo spinge di più o al 97% del regime massimo; scala prima in frenata, a gas spalancato e prima delle curve.
- Freno motore, limitatore e tempo di cambiata agiscono sull'auto. Motore e cambio fanno parte dell'auto salvata; i salvataggi in kW si convertono.
- **Misure, di serie**: 0–50 da 3,6 a 3,0 s; 0–100 da 7,5 a 7,0 (7,5 col nuovo controllo trazione di serie al 60%); 0–150 da 14,9 a 16,7; massima da 196 a 186 km/h; giro da 36,0 a 36,6 s.
- **Controllo trazione di serie da 30 a 60%**: in prima e seconda la spinta supera il grip, e col 30% un pilota brusco finiva spesso in testacoda.

## Ruote motrici con velocità propria (15 dicembre 2026)
- Ogni ruota motrice può girare più svelta dell'asfalto: quando la spinta supera il grip **si stacca**, i giri salgono davvero fino al limitatore e la
  presa torna quando l'auto raggiunge la ruota o si chiude il gas. Giri, fumo, stridio, segni e ruote in 3D leggono quel valore: via tutte le stime.
- **Differenziale** regolabile (aperto: pattina solo l'interna e l'altra riceve poco; bloccato: girano insieme), **inerzia** di motore e ruote.
- In volo le ruote salgono di giri da sole; il controllo trazione chiude il gas all'atterraggio finché non fanno presa.
- L'automatico guarda la velocità dell'auto, non delle ruote, e non scala se il motore andrebbe fuori giri.
- **Verificato**: sul piazzale, senza pattinare, l'auto finisce nello stesso punto di prima fino all'ultima cifra.
- `confronto_esatto.py` non partiva più da quando le sezioni si chiudono: corretto.

## Officina del suono, prima versione (15 dicembre 2026)
- Pagina a parte (`officina/`), idea di Lorenzo: il suono si modella lì, con calma, e il gioco suonerà solo i campioni. Niente file in comune col gioco.
- 27 cursori (motore, tubi in centimetri, volumi, effetti), 5 suoni di partenza, accelerata di prova, onda e spettro, suoni salvati nel browser.
- Esporta un campione alla volta: cicli interi del motore e coda sfumata nell'inizio, così si ripete senza giunzione.
- Corretti due difetti del modello originale: oltre i 4 cilindri esplodeva, e ogni ricostruzione dei tubi lo rendeva 4 volte più lento.
- **Scoperta**: nel modello originale, quindi anche nel gioco, i 4 cilindri non scoppiano a intervalli regolari: ognuno ritarda del 12,5% del ciclo sul precedente
  (il "caso" va da 0 a 0,25, in media 0,125). Solo l'11% dell'energia grave sta sulla nota degli scoppi, contro il 100% con scoppi regolari. Qui è il cursore "Scoppi sfalsati"; il gioco non è stato toccato.
- Revisione visiva separata: bocciata la prima volta (numeri diversi dal suono durante il ciclo, telefono e schermi bassi scomodi), poi corretta.
- Da fare (fatto il giorno dopo, vedi sotto): tutta la serie di campioni (ogni 500 giri, gas aperto e chiuso), poi farli suonare al gioco.

## Motore a campioni nel gioco (16 dicembre 2026)
- Officina: giri fino a 12.000 e pulsante «Crea la serie»: 40 campioni in un file unico. Gradini in proporzione invece che ogni 500 giri: in basso 500 giri sono un salto enorme.
- Gioco: quarto motore, «A campioni», con tre suoni pronti e «Carica un file». Si scarica solo se lo scegli; finché non arriva suona il motore fisico, che resta quello di partenza.
- I campioni vicini si leggono allo stesso punto del ciclo e si sfumano. Prima di salvarli l'officina li gira finché gli scoppi combaciano, se no le onde si cancellerebbero a vicenda.
- Il motore in sé costa circa un quarto (0,2% di un core contro 0,8%), ma il resto dell'audio pesa 2%: il totale scende solo da 2,8% a 2,2%. Il guadagno vero è la libertà sul suono, non la velocità.
- Manca: l'eco, che nei campioni non può stare perché cambierebbe tono coi giri.

## Limitatore, scoppi in rilascio e fruscio del sei (16 dicembre 2026)
- Giudizio di Lorenzo: campioni meglio del motore fisico, bene i quattro cilindri; nel sei un fruscio di fondo; limitatore artificiale; in rilascio ticchettii "come un sasso sulla carrozzeria".
- Fruscio: veniva da «Irregolarità» (scoppi che ballano a caso = rumore) e dal soffio d'aria. Irregolarità da 15 a 4, aspirazione da 140 a 90, soffio da 100 a 25: rumore sopra 1 kHz sceso di 8–17 dB.
- Ticchettii: ogni scoppio era rumore bianco di 7 ms, energia centrata a 13.000 Hz. Ora è una botta di pressione dentro lo scarico di quel motore, centrata a 200–350 Hz.
- Rilascio: scoppi a gruppi con pause, finché finisce la benzina rimasta. Limitatore: ritmo e forza un po' irregolari, giri che calano del 2,5% invece del 6% (era quello a farlo suonare come una sirena).
- Le serie contengono anche 8 scoppi; quelle create prima usano gli scoppi del motore fisico.

## Terza pista: Parabolica (16 dicembre 2026)
- Richiesta di Lorenzo: 24 m di larghezza, un chilometro di dritta, scollino, semicurva e staccata, destra in salita, due S, compressione, parabolica molto inclinata; pendenze, crepe e buche sparse.
- È fatta a tratti (metri, raggio, salita, inclinazione) e non a punti: si corregge una curva alla volta e il programma richiude il giro. 3.996 m.
- Scollino: a 150 km/h l'auto pesa il 71%, a 240 il 28%, a 290 si stacca per 0,16 s. Con l'auto di serie (181 km/h) si alleggerisce e basta.
- Parabolica: prima versione a 24 gradi, testacoda a 200 km/h. Non era colpa delle crepe: la curva stringeva prima che la strada si inclinasse. Ora 30 gradi al centro, ingresso e uscita larghi: tiene 250 km/h in tutte le corsie.
- Crepe: scalino secco, la ruota passa da scarica a quattro volte il peso. Suono nuovo con il suo cursore; vale anche per le buche della seconda pista.
- Dall'alto 30 gradi sembravano piatti: ombre, lastre e scarpate dipinte sul fondo. Due revisioni visive separate: cordoli spezzati, scarpata sopra la ghiaia e cartello troppo stretto, corretti.
- La sinistra della seconda S pende verso l'esterno, apposta: lo dice il cartello PENDE FUORI.

## Auto guidabili, fumo e segni neri (16 dicembre 2026)
- Giudizio di Lorenzo: di serie «sembra di guidare sul ghiaccio», col controller il gas va dosato con parsimonia; troppo fumo e troppi segni, anche in parabolica dove la gomma tiene.
- Misurato in uscita di curva a 65 km/h: le auto di serie si giravano già col 30% di gas (40 gradi di traverso). Due cause: gomme dietro meno aderenti di quelle davanti, e un controllo trazione che lasciava al motore fino all'82% del grip, quindi poco più di metà per tenere di lato.
- Ora grip dietro uguale a davanti (1,21), mescola 1,25 (i valori che Lorenzo metteva a mano) e cursore nuovo «Controllo trazione: priorità alla curva». Classica e 240 cavalli: 2–5 gradi anche a gas spalancato. La 400 cavalli scivola ancora, 19–24 gradi contro 48.
- Le altre gomme sono salite in proporzione; lo stile Simulazione resta alla tenuta di prima. Freni 1,5 g e 74% davanti, se no con più grip non si bloccavano più. «Sovrasterzante» e «Da drift» partono senza priorità alla curva.
- Fumo: contava anche la deriva normale di una gomma che tiene. Ora conta di lato solo quello che scivola oltre l'angolo di picco. A 250 km/h in parabolica: da 67 kW a zero. Cursore fino a 200 kW.
- Segni neri: soglia e quantità con cursori propri; di serie cominciano a circa 10 gradi di deriva, lo stridio prima.

## Camber e convergenza (16 dicembre 2026)
- Sette cursori nuovi: convergenza e camber davanti e dietro, recupero di camber davanti e dietro, quanto la gomma sente il camber. Di serie: convergenza 0, camber −1,5 gradi, recupero 70%.
- Con i valori di serie l'auto tiene il 2% in meno in curva (1,415 g contro 1,444) e fa 32,4 s invece di 32,1 sulla pista originale: prima le ruote erano come sempre appoggiate bene.
- Misurato: dietro aperta di 1 grado, colpo di sterzo e controsterzo a 108 km/h = 63 gradi di traverso contro 15; camber anteriore a −6 gradi = frenata da 100 km/h più lunga di quasi 6 m.
- Sorpresa: davanti aperta NON rende più pronta l'auto, come dicono i manuali. Qui le due ruote sterzano uguale e comanda quella esterna. Testo del pannello scritto su quello che succede davvero.

## Ackermann e collaudatore (16 dicembre 2026)
- Ackermann: la ruota interna sterza più dell'esterna. Cursore da −50% a 150%, di serie 60% (scelta mia, non il dato di un'auto vera).
- Misurato: si sente da piano e nello stretto (a 10 km/h l'esterna striscia di 2,2 gradi invece di 5,0). In velocità quasi niente: tenuta uguale, giri uguali. Non ha reso utile l'anteriore aperta, come avevo ipotizzato.
- Collaudatore: protocollo fisso di manovre più un agente che le legge, ne inventa altre e scrive il briefing.
- Trappola evitata: nel drift e al limite una differenza invisibile cambia tutto il seguito. Da qui le tre ripetizioni e il margine.
- Trappola evitata: un pilota automatico tarato male esce di pista con qualunque auto. Prima di dare la colpa all'auto si prova con riflessi perfetti.

## Luce e ombre della vista 3D (16 dicembre 2026)
- Primo di cinque passi per la grafica 3D: luce e ombre, auto, asfalto ed erba, alberi, alleggerimento. Regola: niente che appesantisca il telefono.
- Scoperta: l'auto non aveva quasi ombra. Il margine contro le righe d'ombra era di 75 cm e se la mangiava. Ora la zona delle ombre segue l'inquadratura, quindi è più nitida, e il margine è di pochi centimetri.
- Macchie scure sfumate sotto auto, alberi e gomme: fingono l'occlusione ambientale (il buio dove due cose si toccano) quasi gratis. Quella vera, insieme al bagliore, portava il disegno da 1,6 a 9 ms in una prova grezza: scartata.
- Curva dei toni scritta da noi: quelle pronte chiudevano l'asfalto quasi a nero o sbiadivano il giallo.
- Quattro cursori nuovi in Vista. Costo: 0–10% in più sul solo disegno.
- In volo c'erano due ombre, quella vera e una macchia finta messa quando quella vera non si vedeva. Ora la macchia sta dritta sotto l'auto e si allarga salendo.
- Revisione visiva separata: aloni degli alberi troppo larghi e sospesi oltre il bordo della mappa, sabbia verdognola. Corretti.

## Auto nuove nella vista 3D (16 dicembre 2026)
- Secondo dei cinque passi della grafica. Le auto erano scatole: ora hanno scocca smussata, vetri, parafanghi, specchietti, cerchi a razze, fari e luci di stop che si accendono frenando. Tutto costruito con i numeri di `CARS`, nessun file da scaricare.
- Costo nullo nelle misure: i triangoli sono di più, ma le facce dello stesso materiale formano un pezzo solo. Alla scheda video pesa il numero di pezzi, non quello dei triangoli.
- I parafanghi seguono il cursore "Dimensione ruote" e si fermano quando toccano la gomma: coi movimenti esagerati delle sospensioni la ruota li bucherebbe.
- Riflessi: un cielo finto fotografato una volta sola. Il primo tentativo aveva anche il sole: su facce piatte riempiva di colpo tutta la faccia e sembrava un adesivo bianco. Tolto.
- Revisione visiva separata: muso e coda della gialla si confondevano, fari invisibili sul telefono, stop persi nel rosso, sterzo coperto. Corretti con fari e stop che risalgono sul piano, fascia nera sulla coda, parafanghi davanti più stretti.
- Cursore nuovo in Vista: Riflessi dell'auto.

## Suolo: grana, macchie e striscia gommata (16 dicembre 2026)
- Terzo dei cinque passi della grafica. L'immagine della pista ha pochi pixel per metro e da vicino sembrava plastica. Invece di ingrandirla, la scheda video ci moltiplica sopra una piccola immagine di rumore ripetuta a due misure.
- Striscia gommata: scura sulla traiettoria ideale, di più in curva e nei 50 m prima. Solo figura: il grip non cambia. Però suggerisce dove passare, quindi è anche un piccolo aiuto.
- Prima versione bocciata dal revisore: una fascia sfumata con grumi, sembrava un'ombra. Ora ogni punto del terreno sa quanto è di lato e a che metro del giro è, e il rumore si stira lungo la marcia: striature, con due binari più scuri dove passano le ruote.
- Trappola: il grigio chiaro dei dossi veniva scambiato per erba e diventava rosa. L'erba ora si riconosce anche da quanto è satura.
- Tre cursori nuovi in Vista. A zero il suolo è quello di prima.

## Controllabile senza controllo stabilità (16 dicembre 2026)
- Richiesta di Lorenzo: l'auto deve comportarsi come una vera anche senza stabilità; gli aiuti li sceglierà il giocatore.
- Misura nuova: il retro parte, un pilota con riflessi umani prova a riprenderla. Prima, senza aiuti, si girava nel 62% dei casi. Ora mai (asciutto, 60–140 km/h).
- Cambiati: trasferimento di peso 60 → 100%, sensibilità al carico 0,06 → 0,15, barra anteriore 22 → 35, freno motore 25 → 15%. Grip uguale davanti e dietro.
- Prezzo: tenuta 1,42 → 1,25 g, giro al limite 31,9 → 32,6 s, drift senza controllo trazione 4,8 → 3,5 s.
- Vicolo cieco: grip posteriore 1,24. Spostava il difetto da 80 a 100 km/h, non lo toglieva.
- Vicolo cieco: barre più dure. Meglio nella prova singola, testacoda nel giro intero.
- Vicolo cieco: controsterzo al 30%. Meglio a 140 km/h, ma in Parabolica il pilota oscillava fino a girarsi.
- Trovato per strada: la velocità consigliata ignorava il peso che si sposta e prometteva troppo. Corretta.

## Alberi e alleggerimento (16 dicembre 2026)
- Quarto e quinto passo della grafica. I coni erano tende: ora ci sono pini a tre piani e latifoglie, con grandezza, inclinazione e tinta diverse. Due cursori in Vista: quante latifoglie, quanta varietà.
- Alberi e barriere divisi in quadrati di 120 m: ciò che è fuori schermo non parte nemmeno. Sulla Parabolica i triangoli scendono da 581 a 224 mila.
- Onestà sui numeri: sul Mac i millisecondi restano uguali (1,65 → 1,66 sull'Originale), perché lì costa colorare i pixel, non i triangoli. In formato telefono sulla Parabolica da 0,72 a 0,63. Gli alberi più ricchi quindi non costano niente, ma il gioco non è diventato più veloce.
- Nel plastico le zone peggioravano (si vede tutto, e gli ordini di disegno passavano da 137 a 700): lì si usa un pezzo unico.
- Revisione separata: pini dentro la tribuna, alberi uno nell'altro o col ciuffo nel vuoto. C'erano già coi coni. Corretti.

## Gara contro avversari (16 dicembre 2026)
- Prima versione: fino a 7 avversari, semaforo, giri, classifica, urti, sette caratteri. Decisione di Lorenzo: stessa fisica per tutti e niente parametri nascosti, quindi il carattere di ogni pilota è fatto di sei cursori.
- Tecnica dei piloti: utility AI (punteggi), non una rete neurale. Si può leggere perché hanno deciso qualcosa, e si mette a punto con un cursore.
- Trappola 1: i piloti in coda giudicavano «sono più veloce?» dalla velocità del momento. Ma in coda si va alla velocità di chi sta davanti: non attaccavano mai. Ora contano quanto andrebbero a strada libera, e la pazienza finisce.
- Trappola 2: «interno» ed «esterno» si scambiano a ogni curva. Chi attaccava cambiava lato a metà sorpasso. Ora chi comincia da una parte finisce da quella parte.
- Trappola 3: gli errori di staccata li facevano vincere, perché il limite calcolato è prudente di circa il 3%. L'ha smascherato il test dei caratteri: Nina, la più veloce, arrivava quarta.
- Trappola 4: una gara sola è quasi rumore. Lo stesso codice dava 35 o 64 secondi. Si misura su medie.
- Non c'è ancora: danni, messa a punto automatica dei caratteri.

## Motori degli avversari (16 dicembre 2026)
- Si sentono i tre più vicini: più forti quando si avvicinano, dal lato dello schermo in cui li vedi, e col tono che cala quando ti passano (Doppler, calcolato con la velocità vera del suono). Due cursori in Audio: volume ed effetto Doppler.
- Il motore fisico calcolato per ogni auto sarebbe costato troppo: usano campioni ridotti (metà numeri al secondo, metà gradini di giri), 0,9 MB a timbro, scaricati solo alla prima gara. Due timbri, quattro e sei cilindri, e ogni pilota è appena più alto o più basso.
- Trappola nel test: misurare il Doppler cercando «la nota» inganna, perché il programma aggancia un'armonica per l'altra. Si fanno scorrere i due spettri interi finché combaciano.

## Rifiniture della gara (16 dicembre 2026)
- Piazzole di partenza dipinte (staffa e numero) in 3D e in 2D: una sola funzione, `piazzola()` in `gara.js`, decide dove si parte e dove si dipinge. Posizioni di partenza identiche al bit a prima.
- Nomi sopra le auto anche nel 2D, che si spostano se coprirebbero un'altra auto. In 3D salgono quando l'auto punta in su o in giù sullo schermo, se no coprono il muso.
- Sul telefono la classifica ridotta mostra chi ti precede e chi ti segue col distacco; al semaforo e al traguardo la telemetria sparisce, perché finiva sotto gli altri riquadri. «Rifai la gara» in evidenza, e una riga di spiegazione per ogni tratto dei piloti.
- In gara il pannello dei tempi mostra il tuo miglior giro di quella gara (che non entra nei Tempi).
- Costo: un ordine di disegno in più in 3D, meno di 0,1 ms in 2D.
- Scartato: spostare la telecamera in verticale per vedere l'auto davanti. Quando è entro 1 secondo è coperta solo il 2-3% del tempo, e si cambierebbe anche la guida normale: basta lo zoom.

## Sorpassi, seconda versione (16 dicembre 2026)
- Nel duello contro uno più lento di circa 1 secondo a giro si passava nel 6-8% dei casi, ora nel 44-76% secondo la pista. In gruppo l'asso che parte ultimo non guadagna posizioni in modo misurabile: da solo non è più veloce di Nina.
- Gli attacchi si decidono con un «film» dei prossimi 4 secondi. Nuova mossa: l'incrocio, cioè la stessa traiettoria fatta 11 m più tardi, per uscire all'interno di chi ha chiuso la porta.
- Trappola 5: «di fianco» comprendeva chi era attaccato alla coda. Chi inseguiva si scansava a metà tornante e perdeva circa 0,6 s a giro. Ora di fianco vuol dire sovrapposti.
- Trappola 6: chi era già affiancato all'interno frenava per non tamponare, e regalava il sorpasso.
- Trappola 7: il film immaginava che un'auto ferma ripartisse, e le rimesse erano salite da 0,4 a 4-5. Sotto i 5 m/s un'auto è un ostacolo, ma non al via, dove sono tutte ferme.
- Finta provata e tolta: chi difende si sposta comunque, quindi ingannarlo non cambia nulla (15 sorpassi su 30 contro 16).

## Aiuti graduali, spie e vibrazione (16 dicembre 2026, Versione 3)
- Chiesti da Lorenzo dopo aver guidato: al 5-15% trazione ed ESP devono lasciar sgommare e derapare, e stringere salendo. Prima la trazione era quasi finta: dal 5 al 100% la pattinata misurata era sempre zero.
- Trappola 1: in partenza la frizione slitta e la ruota, senza il peso del motore, schizza a 10 km/h in un solo passo, il gas si chiude, e così via. Ora la spinta è limitata prima.
- Trappola 2, trovata da Guido Stig: tra 45 e 55% in curva si usciva più piano che al 60% (57 contro 64 km/h). Una ruota scarica pattinava a 1 km/h e il gas si chiudeva a tutte. Sotto i 7 km/h concessi conviene non concedere niente.
- Trappola 3, sempre di Guido: ridurre anche la priorità alla curva tra 40 e 55% faceva partire il retro più che al 35 e al 60%. Lì resta piena; si alleggerisce solo il limite sul dritto.
- Vicolo cieco: frenare solo la ruota che pattina, a tutti i livelli. Risolveva i livelli medi ma a quelli bassi la spinta passava alla ruota esterna e l'auto si girava, peggio che da spento.
- ESP: nessun taglio finché il retro non supera un angolo concesso. Al 10% il drift dura come da spento (3,6 s contro 3,5; prima 2,4), ma sul bagnato i testacoda via il gas passano da 48 a 0 su 100.
- Vibrazione dell'ABS: prima otto colpi al secondo, ora un ronzio acuto continuo col solo motorino leggero; le ruote bloccate solo col pesante.
- La pausa dal controller funzionava già: Lorenzo non sapeva che ci fosse, perché la scritta dei comandi non la nominava.
- Il collaudatore si chiama Guido Stig, il costruttore di piste Edi Lizio: nomi di Lorenzo.

## Cinque auto con un carattere (17 dicembre 2026)
- Chieste da Lorenzo: Due Cavilli (Dyane 6), Merenders Classe Gigante (G 500 lunga), Catorcham (Seven 620R), Porchetta Turbo (964 Turbo 3.3), Generale Lì (Charger R/T 440 del 1969). Disegno, numeri e messa a punto di Pininfecoladipatate, il progettista di auto.
- Prima auto con un assetto suo: con le molle della Classica una Dyane salta e una G si siede. L'assetto che lasci va in un cassetto e torna quando torni. Le tre vecchie auto: fisica e modello 3D identici al bit a prima.
- Trappola 1: il baricentro alto vero della G, con le barre dure, sollevava le due ruote interne e l'auto diventava imprevedibile (la fisica non ha il ribaltamento, taglia solo il carico a zero). Baricentro a 0,76 m e barra dietro quasi nulla: si corica e basta.
- Trappola 2: col motore dietro, anche con un 15% di grip posteriore in più, senza aiuti la Porchetta finiva in testacoda una volta su quattro. Il rimedio è quello della vera: gomme dietro ancora più larghe, +20%, visibile nel cursore Grip posteriore.
- Trappola 3: la Catorcham sopra i 200 km/h in parabolica perdeva il retro in rettilineo, a ogni colpo di sterzo. Colpa del picco della gomma a 6°: troppo stretto. A 8° tiene, e resta nervosa.
- Trappola 4: aria e rotolamento erano fissi e uguali per tutte (14 v + 0,42 v²). Con 32 cavalli la Due Cavilli si fermava a 92 km/h, la vera ne fa 121, e la Merenders ne faceva 223 invece di 190. Invece di gonfiare il motore sono diventati due cursori dell'auto (`aria`, `rotola`): massime entro il 3% dal vero. Classica, Corta e Lunga tengono i numeri di prima, identiche al bit.
- Trappola 5: `collaudo.py` si confronta con l'ultimo `.json` in `collaudi/`. La scheda delle cinque auto è solo `.md`, se no Guido Stig confronterebbe mele con Merenders.
- Scartato: carrozzeria bianca per la Merenders, in gara si confondeva con Iris.
- Trappola 6: la Merenders color sabbia col tetto bianco sembrava un'altra fuoristrada, inglese. Ora è di una tinta sola, anche quando la guida un avversario.
- Trappola 7: un vetro steso su una fiancata che cambia pendenza tra una sagoma e l'altra esce a schegge. La fiancata dietro il vetro deve restare un piano solo.
- Trappola 8, trovata da Guido Stig: Due Cavilli, Merenders e Generale si giravano frenando in curva, anche con l'ABS. Troppo freno dietro: dieci punti in più davanti e i testacoda passano da 6 a 1, da 5 a 0 (su 24); il Generale finisce di traverso 6 volte invece di 14.
- Baricentro della Merenders da 0,76 a 0,70 m: a 0,76 curvava oltre il punto in cui una vera si ribalta. Barra davanti della Porchetta da 40 a 30: sul bagnato il retro torna a muoversi via il gas (0 → 22%), ma sull'originale al 90% non chiude più giri validi (prima 1 su 3). Rimessa a 40: su 15 giri provati ne chiude 12, contro nessuno a 30 e a 35, e via il gas sull'asciutto il retro parte di più (58% contro 39).
- Toppe sul tetto: erano un pezzo per ogni tratto, e alle giunzioni si accavallavano a un millimetro. Ora un nastro solo. Sfarfallio misurato confrontando la stessa immagine con profondità normale e precisissima: al massimo 2 pixel, sulle auto vecchie 8.
- Stella e numero del Generale bianchi sparivano sull'auto di Iris: su carrozzeria chiara prendono il colore d'accento del pilota.

## La linea ideale sente il dosso (17 dicembre 2026)
- Difetto vecchio, trovato da Guido Stig provando le cinque auto: all'Originale, metri 360-410, la curva passa sopra un dosso. A 110 km/h l'auto pesa il 70%, ma la velocità consigliata contava il peso intero. Classica al metro 390: da 111 a 101 km/h.
- Trappola: contando il calo metro per metro si rallentava anche dopo il salto (metro 120), dove l'auto è leggera per dieci metri e le gomme non se ne accorgono. Con la Classica i sorpassi scendevano da 439 a 328 in 40 gare. Ora è una media su 50 m: conta un alleggerimento che dura.
- Risultato: Generale valida fino al 95% del ritmo (prima 88), Merenders 96 (89), Catorcham 102 (97), Porchetta 90 (86). Classica più lenta di 0,1-0,2 s al 100%.
- Prezzo: sorpassi -22% sull'Originale (Guido, 440 gare prima e 440 dopo). Nelle gare miste nessun calo nelle mie 40.
- Resta aperto: al 100% Merenders e Generale escono ancora al metro 410. Con un 7% in meno tra 345 e 455 passano (provato da Guido solo come ritocco, non come formula). Poi accettato da Lorenzo: vedi «Versione 3» qui sotto.
- Barra della Porchetta: confermata a 40.000, Guido ritira il suo 30.000.

## Versione 3: tutto insieme (17 dicembre 2026)
- **Unione** di tre lavori nati separati: aiuti graduali, cinque auto di Pininfecoladipatate, undici piste di Edi Lizio. Verificata a pezzi: fisica uguale a quella delle auto (24 prove), velocità consigliata uguale a quella di Edi
  sulla Parabolica e sulle undici piste nuove.
- **7% di margine sul dosso dell'Originale** (sì di Lorenzo). La prima versione rallentava anche dove non serviva, tra 120 e 310 m e poi sul salto: ora conta quanto peso perde l'auto e quanto è stretta la curva.
  Costa alla Classica 0,17 s al giro (32,78 → 32,95). Al 100% del ritmo tutte le auto restano in pista tranne la Porchetta, che regge fino al 95%.
- **Catorcham più docile.** Lorenzo: «veramente molto molto nervosa». Gomme dietro da +12% a +18% e ruote posteriori chiuse di 0,20°. Provati uno per uno e scartati: molle più morbide (peggio), ammortizzatori (nessun effetto),
  gomma che cede più dolcemente (giri più lenti e uscite di pista), freno più avanti (al 100% del ritmo esce di pista).
  Sterzate tra 80 e 140 km/h (36 prove): il retro parte nel 22% dei casi invece del 50%. Senza aiuti: parte nell'8% invece del 67%, e i testacoda passano dal 19% a zero. Scarto improvviso a 120 km/h: traverso da 9,3 a 7,3 gradi. Sul giro non perde nulla.
- **Collaudo di Guido:** nessun motivo per non pubblicare. Al 90% del ritmo, asciutto e con gli aiuti, tutte le 70 combinazioni di auto e piste provate si guidano. Resta da sistemare: gli avversari con le auto speciali
  escono spesso nelle curve lunghe (TODO 27). Numeri in `collaudi/2026-12-17_1007_versione-3-completa.md`.

## Prova guida e Versione 4: modelli di guida, selettore e registratore (17 dicembre 2026)
- **Il problema** (Lorenzo): auto instabili, da sottosterzo a sovrasterzo di colpo; coi tasti «o dai tutto o non dai nulla», e anche col controller sterzo e gas si dosano male.
- **Misurato:** a 100 km/h il limite della gomma davanti arrivava al 30% del comando, a 140 al 20%. Il resto della corsa faceva solo scivolare il muso. E oltre il picco niente riportava indietro il retro, fino alla rete a 32°.
- **Tre rimedi, tre cursori:** `sterzoLim` (il fondo corsa è il massimo che la gomma regge, riscalato e non tagliato), grip dietro 1,21 → 1,26, `frenoSb` (una coppia frena la rotazione che aumenta il traverso). A cursori spenti la fisica è identica al bit alla 3.
  48 curve sbagliate apposta: sbandate oltre 20° dal 29–58% dei casi (Catorcham 6%) a zero, tranne la Due Cavilli (13%). Scartati: sterzo più lento in velocità, gomma che cede più dolcemente (peggio), controsterzo a zero, meno freno motore.
  Lo sterzo limitato da solo peggiora: il muso tiene e parte il retro. Servono insieme.
- **Selettore dei modelli di guida** sopra la pista (`GUIDE` in `parametri.js`): preimpostazioni di cursori visibili. Se i cursori non corrispondono a nessuno c'è scritto «a mano».
- **Registratore** (`registratore.js`): 50 colonne 60 volte al secondo, video 640 punti a 15 immagini al secondo, momenti segnati. Non rallenta il gioco (60 immagini al secondo con e senza).
- **Inciampi:** G era già il tasto della gara; nel mio banco di prova i rimedi restavano accesi da una prova all'altra e falsavano i confronti (ora si azzerano tutti ogni volta).
- **Giudizio di Lorenzo (17 dicembre 2026, Lunga e Catorcham, controller, TC a zero): nessun modello approvato.** Di serie resta la guida della Versione 3; il selettore rimane per continuare le prove.
  Catorcham senza aiuti «molto molto difficile». Coi modelli a sterzo limitato «lo sterzo non è reattivo, io sterzo e le ruote continuano ad andare dritte», e non si possono usare i trasferimenti di carico per chiudere la curva: «un po' molto filtrata».
- **La sua registrazione gli dà ragione** (14 minuti, `registrazioni/2026-12-17_133429`). Comando a fondo tra 70 e 110 km/h: ruote a 15–17° con la 3, 3–8° con lo sterzo limitato; ferme entro 3° o girate dall'altra parte l'1–4% del tempo con la 3, il 17–46% coi limitati.
  La tenuta laterale però è simile (Lunga 1,11 contro 1,09–1,25 g; Catorcham 1,25 contro 1,36–1,38 g): le gomme tiravano già il massimo, quello che è sparito è la risposta visibile e il controllo.
  Con la levetta è quasi tutto o niente: sterzo a fondo il 41% del tempo, parziale il 17%.
- **Da ricordare:** il pilota automatico contava le sbandate evitate, e su quel metro i modelli vincevano. Non misurava se chi guida comanda ancora l'auto.
- **Settimo modello, «Retro progressivo»** (sì di Lorenzo a prepararlo, da provare). È la 3 con un solo cursore mosso, `sbVel` a 15: oltre 15° al secondo una coppia smorza la velocità con cui il traverso cambia, in andata e al rientro. Nessun limite di angolo; sterzo, grip e pesi non cambiano.
  Misure con TC a zero. Riprendendola tutto o niente, il traverso massimo medio passa da 50–53° a 15–17° (Lunga, Catorcham, Classica) e il pendolo quasi sparisce. Provocata col freno, la Lunga gira 14° in più, come con la 3 (con «Pulita» 7°). Drift tenuto: Lunga 5,7 → 6,0 s, Catorcham 3,7 → 5,9 s, Classica 3,5 → 3,0 s.
  Costo: a 120 km/h, mezzo secondo dopo la sterzata, il muso ha girato il 7–10% in meno. Provocata col gas a fondo, chiude circa un terzo in meno della 3.
- **Scartata l'idea di partenza** (un po' di grip dietro più un freno alla sbandata leggero e ritardato): frena l'andata ma lascia libero il rientro, e l'auto pendola di più (Lunga da 2,2 a 2,6 cambi di lato a sbandata, Classica da 2,6 a 3,6).
- **Collaudo di Guido sul «Retro progressivo»:** il migliore dei tre, 149 giri validi su 200 (3: 21 su 60; «Pulita»: 80 su 154), zero pendolo, zero testacoda senza altri aiuti (3: 19 su 72). Trovato uno scalino a 18 km/h, dove la coppia si accendeva di colpo e spingeva il muso dentro: ora entra graduale tra 30 e 50 km/h.
  Restano: Catorcham con gli aiuti di serie esce al metro 290 al 100% del ritmo (a `sbVel` 20 passa); contro-colpo di sterzo −34/−41% e freno a mano −25% rispetto alla 3. Numeri in `collaudi/2026-12-17_1412_retro-progressivo.md`.
- **Giudizio di Lorenzo sul «Retro progressivo» (17 dicembre 2026, Catorcham e Lunga): promosso.** «È un buon compromesso. Divertente, se la provochi ancora si può guidare anche con freno e acceleratore, e si sentono differenze tra un'auto e l'altra». Resta tra i modelli selezionabili; di serie c'è ancora la Versione 3.
- **La sua guida registrata** (`registrazioni/2026-12-17_142920`, 12 minuti). Sulla Lunga il traverso cambia a 22°/s invece di 39°/s nel 5% dei momenti più bruschi, e le sbandate oltre 15° sono 5,1 al minuto invece di 8,3. La 3 però l'ha guidata solo per 102 secondi: indicativo, non definitivo.
  Sulla Lunga 5 uscite su 5 nell'ultima curva (metro 660) sono arrivate entrando a 128 km/h o più, dove la linea consiglia 104; entrando fino a 118 non è mai uscito lì (11 passaggi). È ingresso troppo veloce, non il modello: lo conferma lui, «m'ostinavo a voler far la frenata all'ultimo momento».
- **Pubblicata come Versione 4** (sì di Lorenzo, 17 dicembre 2026). Online il registratore non ha un server a cui scrivere: alla fine scarica i quattro file dal browser (provato con Chromium e un server che rifiuta l'invio).
- **Decisione di Lorenzo (17 dicembre 2026): per ora nessun modello di serie.** Restano tutti selezionabili. «Voglio fare ancora un bel po' di ore di guida, in modo da capire quello che rende tutto più divertente», provando assetti diversi per vedere come cambiano le auto con un modello e con l'altro.
- **Trappola per queste prove:** scegliere un modello riscrive anche grip, ESP, controsterzo e rete anti-testacoda (elenco nel README, «Modelli di guida»). Provato coi quattro assetti pronti: si perde solo il grip dietro, `muR`. Voce 33 della lista.

## Motore 3D: Tre Dino e le sue proposte (17 dicembre 2026)
- **Nuovo agente, Tre Dino**, per luci, ombre, suolo, effetti e fluidità. Unito alla Versione 4 senza cambiare il gioco.
- **Primo esame, sul codice della 3** (la 4 non tocca i file del 3D). Mac, qualità Alta, gara con 7 avversari: 2,72 ms a fotogramma e 320 ordini di disegno, limite 6 ms. La velocità sul Mac c'è; l'iPhone vero non è mai stato misurato.
- **Cordoli:** la pista è un'immagine da 5-8 punti per metro, il Mac ne mostra circa 39, e in curva stretta il tratteggio si spezza in schegge. Prototipo con forme vere su 3 piste: difetto sparito, +1 ordine, entro ±0,1 ms. Era una prova, non è nel gioco.
- **Barriera doppia:** sotto le gomme 3D si vede la striscia dipinta per il 2D. Toglierla non costa nulla, ma le gomme, una ogni 2 m, vanno infittite.
- **Memoria** (calcolata dalle misure delle immagini): Acqua Rossa ne prepara circa 450 MB, l'Originale 40; 82 piastrelle su 140 non toccano la strada. Che l'iPhone ne soffra è un'ipotesi.
- **Ordini di disegno delle auto:** togliere i 7 avversari ne leva 231, ma sul Mac il processore risparmia solo 0,3-0,5 ms. Per questo la voce 30 scende in fondo.
- **Da non fare:** ingrandire l'immagine della pista. Il doppio dei punti per metro vuol dire quattro volte la memoria.

### Cordoli, righe e barriera come forme vere (17 dicembre 2026)
- **Cosa:** nel 3D cordoli, righe bianche, traguardo e tacche dei settori non sono più dipinti nell'immagine del suolo ma sono forme stese sui triangoli del terreno (`js/bordi.js`). Tolta la striscia dipinta sotto la barriera; gomme ogni 1,25 m invece di 2. La vista 2D non cambia.
- **Primo giro bocciato dal giudice:** cordoli con punte e scalini contro la terra; nel plastico delle piste grandi righe spezzate e traguardo a puntini; un filo verde tra cordolo e pavé.
  Il plastico insegna qualcosa: una forma più stretta di un pixel si spezza, un'immagine rimpicciolita invece sfuma. Perciò da lontano si torna al dipinto, nelle sole copie rimpicciolite del suolo (lì la riga è larga 35 cm, se no sbiadisce).
- **Secondo giro promosso.** Voti prima → dopo: nitidezza 4 → 9, stile 6 → 8,5, limite pista 7 → 9, plastico 7 → 7, pulizia 5 → 9.
- **Misure:** fisica identica al bit; gara con 7 avversari 2,76 ms sul Mac (limite 6) e 321 ordini (erano 320). Plastico di Acqua Rossa da 12,1 a 12,3 ms.
  In movimento (telecamera a 150 km/h, righe in rettilineo) la luminosità delle righe è stabile come prima o di più; solo sul telefono simulato, Acqua Rossa, zoom al minimo, balla di più (da 1,0 a 3,5 su 255).
- **Costo:** il cambio pista è più lento: Originale da 57 a 94 ms, Parabolica da 470 a 620, Acqua Rossa da 1050 a 1280.
- **Non spiegato:** uno scatto da 100 ms sui Guadi in una prova di `cambio_pista.py`, mai più visto nelle due successive.
- **Giudizio di Lorenzo:** prova breve su Safari del Mac, «direi che va tutto bene. Al limite lo correggiamo dopo». **Pubblicato come Versione 6** col suo sì.
- **Non provato:** iPhone vero.

## Cerchi specifici e intercambiabili (17 dicembre 2026)
- **Richiesta di Lorenzo:** un cerchio specifico per ogni auto (per la Delta quello da rally di quegli anni) e almeno una decina di classici riconoscibili, intercambiabili. I nomi si decidono dopo.
- **Nomi: decisi da Lorenzo** (17 dicembre 2026). Ha tenuto tutti quelli proposti.
- **Fatto da Pininfecoladipatate:** 19 cerchi in `js/cerchi.js`: le cinque razze di prima, 7 nati per un'auto e 11 classici. Scelta con le figurine nel pannello Auto; regole nel README, «Cerchi».
- **Perché solo estetica:** un cerchio più leggero cambierebbe la guida, e falserebbe le prove in corso sui modelli. La scelta sta fuori da `P`.
- **Costo:** 3 pezzi a ruota come prima, da 304 a 728 triangoli a cerchio (prima 728 per tutti). Il lato verso l'auto è un fondo semplice: era disegnato due volte e non si vedeva. Fotogrammi al secondo con 8 auto non misurati.
- **Delta:** il riferimento è la macchina ufficiale 1992 fotografata sulla terra (https://rmsothebys.com/private-sales/inventory/r5634-1992-lancia-delta-hf-integrale-group-a/). Finestre interne lunghe, esterne corte, anello sottile. Lo stradale ha la fascia in mezzo più larga: sono due cerchi diversi.
  La prima versione aveva le finestre al contrario, l'ha visto il revisore. Su una foto del 2018, su asfalto, una Delta con la stessa livrea porta un cinque razze bianco: non si sa se fosse così nel 1992.
- **Controllo visivo separato, due giri:** al primo 13 riconoscibili su 19, 5 in parte, 1 no (il tre razze). Dopo le correzioni, sì tutti i 10 rivisti. Il revisore conosceva già i modelli cercati: regge il confronto, non è un riconoscimento alla cieca.
- **Meno garantiti:** il cerchio del prototipo da pista (nessun primo piano trovato per il controllo) e quello della Classe G. In movimento non li ha ancora guardati nessuno.
- **Test:** fisica identica alla 4 (24 prove); `confronto_esatto.py` segnala 1 differenza, la sezione nuova del pannello. Giri 32,6 / 32,6 / 33,2 s.
- **Pubblicati come Versione 5** (sì di Lorenzo, 17 dicembre 2026), senza Dieta Integrale e Orecchietta, ancora nel loro ramo.

## Due auto nuove, aerodinamica e buche (17 dicembre 2026, non pubblicate)
- **Richiesta di Lorenzo:** una rally integrale «con le prestazioni di una gruppo A degli anni 90, con le forme della Delta HF integrale e i colori classici martini» e un'auto da pista «già bassa di per sé, con una downforce importante e regolabile». Nate Dieta Integrale e Orecchietta. Solo colori e strisce, niente scritte né loghi: il gioco è pubblico.
- **Carico aerodinamico** (`alaF`, `alaR`, `aeroE`): coefficiente per velocità al quadrato, applicato alla scocca e non alle gomme, così le molle si schiacciano. Con le ali a zero Classica, Corta e Lunga sono identiche al bit (24 prove su 24); Guido l'ha verificato anche sulle cinque speciali.
- **Controllo visivo:** nelle gare «uguali» la Dieta e quella di Iris erano identiche. Ora le fasce a tre colori sono solo del giocatore. Corretti anche sfarfallio del cofano e flap fuori dalle paratie.
- **Collaudo di Guido** (`collaudi/2026-12-17_1845_rally-e-pista.md`): vanno bene e sono molto diverse. Debolezza della Dieta: freno in curva (47° di traverso a 110 km/h con mezzo freno); con `bias` 82% quasi sparisce, e il 17 dicembre Lorenzo ha deciso così. Orecchietta senza aiuti in «Versione 3»: 0 giri validi su 6 sull'Originale. Il serpeggiare a 300 km/h è il ritardo del pilota simulato, non l'auto.
- **Tempi con tutte le auto:** su «Dossi e terra» la Dieta è la più veloce sulla terra (6,61 s contro 7,30 dell'Orecchietta), ma sulle buche un prototipo alto 8 cm da terra dava oltre un secondo a tutte le auto da strada. Da lì la domanda di Lorenzo: quanto tengono le gomme sulle buche?
- **Risposta: troppo.** Curvone con e senza buche, velocità costante. A 80 km/h la presa cambia tra -2 e +5%, anche se per il 14-24% del tempo una ruota è senza peso. Il peso medio sulle gomme sale dell'11-33%, e dovrebbe restare uguale.
  Causa in `fisica.js`: il carico di ogni ruota si ferma a zero, ma la forza delle molle sulla scocca (`hvF`, `hvR` in `dzb`) no. La strada «tira giù» l'auto, e alla compressione dopo quel peso torna sulle gomme. C'è da sempre, non dipende dalle ali.
- **Prova su una copia:** togliendo la trazione verso il basso, a 80 km/h le gomme perdono presa e le basse di più: Orecchietta -22%, Catorcham -18%, Dieta -15%, Classica -13%, Lunga -11%, Due Cavilli -6%.
  Non è una correzione pronta: Corta instabile, Porchetta e Orecchietta fuori pista su «Dossi e terra», Originale da 32,6 a 34,6 s. Mancano la massa della ruota e la gomma che si schiaccia (voce 4).
- **Correzione vera, nella copia `prova-buche`** (cursore `ruoteV`): ogni ruota ha una massa (`mRuota`) e una gomma che fa da molla (`kPneu`); la strada può solo spingere. Spenta, è identica al bit alla fisica di prima (24 prove su 24).
  Leggendo il codice sono usciti altri due errori, corretti solo lì: il dislivello tra davanti e dietro contato due volte, e la spinta del pianale sottratta due volte.
- **Risultato:** peso medio sulle gomme 0,93-1,00 invece di 1,11-1,33. Presa persa a 80 km/h nel curvone con le buche: Orecchietta 22%, Catorcham 20, Corta 14, Dieta 13, Classica 12, Porchetta 11, Lunga 11, Generale 9, Merenders e Due Cavilli 6. Originale con la Classica: da 32,6 a 33,1 s.
- **Vicoli ciechi:** un tampone che assorbe energia (non cambiava nulla, tolto); sommare le molle dei due assali nel beccheggio (con molle diverse la gomma schiacciata inclinava l'auto: se n'è accorto `tests/aerodinamica.py`).
  All'inizio cinque auto uscivano su «Dossi e terra»: in parte era il beccheggio, in parte la velocità consigliata, che non sapeva delle buche né della ruota interna per aria. Ora sì (`sconnesso` e `alzata` in `assistenza.js`).
- **Primo collaudo di Guido** (`collaudi/2026-12-17_2043_prova-buche.md`, nella copia): correzione giusta ma non pronta. Sulle conche prese forte si volava fino a 2,3 m e il gioco non lo sapeva; Orecchietta 3 giri validi su 9 sull'Originale.
  Le conche sono buche vere da 38-54 cm: a 90 km/h volarci è giusto. Sbagliato era consigliare 114-144 km/h. Ora `voli()` in `assistenza.js` abbassa il consiglio finché non si vola più di 0,32 s (conche a 64-76 km/h), e in aria rete anti-testacoda e smorzatori non agiscono.
  Dopo: ai Dossi sette auto provate su sette con tutti i giri validi, Orecchietta 9 su 9 sull'Originale al 90%. Secondo collaudo: confermato, ma ai Dossi all'85% si va 4-9 s più piano della vecchia fisica e il consiglio sulle conche è troppo prudente per quattro auto.
- **Il rimbalzo dell'Orecchietta** sta nella gomma dura, non negli ammortizzatori: raddoppiarli non risolve. Far perdere energia a tamponi e pancia (`bsIst`) aiuta poco (da 35 a 30 cm dopo una caduta di 50), conta la velocità al salto.
- **Parabolica:** Porchetta, Corta e Orecchietta escono col pilota simulato normale e fanno tutti i giri validi coi riflessi perfetti, massimo 5° di traverso. È in gran parte il suo ritardo di 0,15 s: da sentire con Lorenzo al volante.
- **Grip finto anche in pianura:** il peso inventato c'era pure quando la ruota interna si alza in curva. Catorcham e Porchetta perdono circa il 10% di tenuta, Merenders il 4-7; le altre restano entro il 2%.

### 17 dicembre, sera: prima guida di Lorenzo sulla copia «prova buche»
- **Giudizio:** «decisamente sulla buona strada». Porchetta: muso largo, tanta trazione, difficile da mettere di traverso; tutte le auto gli sembrano poco frenate negli ammortizzatori e rimbalzano; Porchetta «altalenante» nelle curve lunghe (registrazione `2026-12-17_230431`, segno 2).
- **Segno 2 misurato:** volante a fondo e gas a fondo, ondeggiamento regolare di circa 1 al secondo: traverso da 0 a 8°, g laterali da 0,4 a 1,3. La ruota anteriore interna è staccata quasi sempre e riatterra a ogni ciclo.
- **Causa (simulazione):** la Porchetta (40% del peso davanti, barra anteriore 40000, posteriore 0) sta proprio sulla soglia: la ruota si stacca e riatterra. Con la vecchia fisica la ruota restava «incollata» e l'auto girava in testacoda. Non dipende da ammortizzatori (anche raddoppiati), differenziale, controsterzo, massa della ruota o gomma. Classica e Corta in curva costante sono ferme (escursione 0,01 g); la Catorcham ha la ruota sempre su ma ferma.
- **Barra anteriore:** 22000, 15000 e 8000 oscillano ancora; a 0 la ruota resta giù e sparisce tutto. Barra ant 0 + post 10000: niente ondeggiamento, sottosterzo da 4,4 a 2,9°, Originale 33,96 s contro 34,28. Con post 20000 a 120 km/h torna un po' di traverso (3-14°). Porchetta «da non toccare»: decide Lorenzo.
- **Ammortizzatori:** sulla carta lo smorzamento di tutte le auto è 0,42-0,88 del critico, nella norma; ma sono uguali in compressione ed estensione e la registrazione non salva i movimenti della scocca: misura che manca. La colonna `fondo_*` del lettore è il tipo di terreno, non il fondo corsa.
- **Rimbalzi (18 dicembre, notte), misurati:** colpo alla scocca a 60 km/h su piazzale (giù 1 m/s, beccheggio e rollio 0,6 rad/s), quota del primo ritorno sul primo movimento. Fisica nuova contro vecchia: salto 0,14-0,26 contro 0,07-0,24, rollio 0,17-0,36 contro 0,05-0,33. L'Orecchietta nel rollio passa da 0,05 a 0,28, la Catorcham da 0,16 a 0,35. Lorenzo ha ragione: con le ruote vere l'ammortizzatore frena meno la scocca, perché una parte del movimento la fa la gomma.
- **Ammortizzatori ×1,5:** si torna al livello della fisica vecchia o sotto (Classica salto 0, rollio 0,12). ×2 smorza ancora di più, ma l'Orecchietta peggiora (rollio 0,25, la gomma dura fa da molla). Giri col pilota simulato ×1,5: Classica e Dieta uguali o un decimo meglio, ai Dossi 0,1-0,6 s meglio; Porchetta sull'Originale 0 giri validi su 2 (da sentire).
- **Registratore:** quattro colonne nuove in fondo (`alza`, `alza_v`, `beccheggio`, `rollio`), e il lettore della copia stampa per ogni prova quanto si muove la scocca. `tests/registratore.py` e `dipendenze.py` A POSTO. La colonna `fondo_*` è il terreno ed è usata bene: l'errore era nella mia lettura.
- **Ammortizzatori a due vie (18 dicembre):** Lorenzo: «aggiungere regolazione estensione». Cursore «Ammortizzatori in estensione» (`ammEst`), di serie 2: l'ammortizzatore frena il doppio quando la sospensione si riapre, come quelli veri. A 1 fisica identica al bit (24 prove su 24). Scelto 2 tra 1,5, 2, 2,5 e 3: su e giù nessuna auto rimbalza più, il primo colpo della buca resta uguale. Presa sulle buche ±2 punti. Test: giri_e_salti 33,0/33,0/33,6, nessun NaN, 4,0 g; aerodinamica, pista_torture, gara_simulata, salvataggi, registratore A POSTO; auto_nuove: Porchetta Parabolica 0/3 (era 2/3), ma col pilota simulato è rumoroso: giro singolo fuori anche con 1.
- **Collaudo di Guido sull'estensione:** auto più ferme, sterzo uguale. Classica nel curvone a buche dei Dossi da 32 a 9° di traverso, frenata sulle buche da 46 a 17°; Porchetta mai fuori sulle buche (prima 3 su 3); caduta da 50 cm: Classica risale 0 cm invece di 6. Peggiora: Porchetta togliendo il gas in curva il retro parte nel 44% delle prove invece del 22% (senza aiuti si gira nel 18-20% invece del 13%); dopo il salto dell'Originale le gomme restano scariche fino a 0,21 s (prima 0,02: la ruota frenata scende più piano del suolo); Porchetta sulle conche a 90 km/h fuori 3 su 3; Parabolica col pilota simulato Porchetta 0/6 e Orecchietta 0/9, coi riflessi perfetti tutti validi. Guido: Lorenzo può guidarla.
- **Unione con la Versione 6 (18 dicembre):** Lorenzo: «unisci tutte le versioni». Conflitti solo nei documenti e nel titolo; la voce 35 della lista (buche) è diventata la 42. Fisica identica al bit alla versione prima dell'unione (prova «avvio» diversa per la sezione cerchi del pannello, come alla Versione 5). Giri 33,0/33,0/33,6; dipendenze, cerchi, aerodinamica, gara, piste difficili, salvataggi, registratore A POSTO; auto_nuove con le stesse due voci di prima (Porchetta). Revisore visivo separato: «a posto», Dieta col Colapasta e Orecchietta con l'Ombrello ben montati.

## Riordino dopo la notte del 17-18 dicembre 2026
- **Cosa:** Lorenzo ha chiesto di ricontrollare versioni e sessioni. Trovate due versioni aperte che nessuno aveva scritto nel diario di `VERSIONI.md`: la **7** (prova buche, ramo `claude/prova-buche`, 3 commit, unita con 5 e 6, non pubblicata) e la **8** (Garage, ramo `claude/auto-cerchi-specifici-3cea39`, senza commit, sessione ancora al lavoro). Schede scritte a posteriori, numeri dati in ordine di apertura.
- **Controllato:** `main` uguale a `origin/main`, ultima etichetta `v6`: online non è cambiato niente dopo la 6.
- **Numeri delle voci:** le copie avevano liste proprie con numeri in conflitto (la 35 di una era le buche, la 36 dell'altra il baricentro di lato). In `TODO.md` di `main` diventano 42 (buche) e 43 (baricentro); il Garage è la 44.
- **Lezione:** la regola del diario era nata a sessioni già aperte, che non l'hanno vista. Una sessione nuova legge `CLAUDE.md` all'avvio; una già aperta no. Quando nasce una regola, avvisare anche le sessioni in corso.

## Garage: il menu scelta auto (17-18 dicembre 2026)
- **Richiesta di Lorenzo:** un menu per scorrere le auto, girarci intorno, avvicinarsi, alzarla e lasciarla cadere per vedere le sospensioni, metterci pesi in vari punti. Tre abbozzi (A Garage, B Vetrina, C Banco pesa, in `abbozzi/menu-auto/`); ha scelto A con le bilance di C.
- **Scelta tecnica:** nessuna fisica apposta. L'auto del garage è una `nuovaAuto` mossa da `step()` come gli avversari, sul piazzale, mentre il banco è fermo. I parametri li dà `cambiaAuto` stessa, chiamata e poi annullata: garage e pannello non possono divergere (provato su tre auto).
- **Due ritocchi alla fisica, a effetto zero in pista:** `car.rialzo` (blocco sotto una ruota) e l'assetto in volo sotto 1 m/s (prima un'auto lasciata cadere da ferma puntava il muso giù di quasi 30°). Confronto al bit con la Versione 5: 24 prove su 24 uguali. Giri 32,6 / 32,6 / 33,2 s.
- **Misure del garage** (`tests/garage.py`): bilance a riposo uguali alla massa e al peso davanti di tutte le 8 auto entro lo 0,5%. Classica da 40 cm: atterra a 2,8 m/s (teoria 2,80), la scocca scende 20 cm, si ferma in 1 s. Ruota anteriore sinistra su 10 cm: diagonale sua 792 kg, l'altra 308.
- **Scoperto strada facendo:** la fisica non abbassa l'auto quando aumenta la massa. Lo scuotimento della scocca (`zb`) misura solo lo scostamento dall'altezza di riposo, che è sempre la stessa. I sacchi cambiano i chili e il baricentro, non l'altezza da terra. Domanda aperta a Lorenzo.
- **Revisione visiva** (agente separato): corretti bilance illeggibili, fila delle auto tagliata e comandi assenti sul telefono, sacchi intrascinabili sul telefono (ora basta un tocco), nomi delle ruote, baricentro, rollio e beccheggio, grafico del rimbalzo come nell'abbozzo C. Ha trovato anche il peso davanti che sale di 6 punti con una ruota sul rialzo: poi risultato un falso allarme (vedi sotto).
- **Errore mio, corretto:** avevo detto che la ruota non ha massa in nessun ramo. C'è, senza commit, nella copia `prova-buche`. Il baricentro di lato invece non c'è da nessuna parte: voce 43.

## Garage unito alla 7, auto che cede sotto carico (18 dicembre 2026, notte)
- **Unione** (Lorenzo: «unisci», senza provarlo prima): commit del Garage, poi unione del ramo `claude/prova-buche` (Versione 7, che contiene la 6) e dei documenti riordinati del `main`. Tre conflitti di codice, tutti di posizione: il rialzo va sommato al suolo prima che le ruote con massa prendano la loro posizione iniziale. Confronto al bit con la 7: 24 prove su 24 uguali. Giri 33,0 / 33,0 / 33,6 s, carico massimo 4,0 g.
- **Cedimento sotto carico** (Lorenzo: «sì»). Prima la fisica partiva sempre dall'altezza da terra del cursore, qualunque fosse la massa: le forze statiche sono date (peso × quota per assale), le molle lavorano solo sugli scostamenti. Ora l'altezza del cursore vale per l'auto di serie e il carico in più cede di peso/(2·rigidezza) per assale. Effetti: fondo e tampone arrivano prima, scocca disegnata più bassa. Nel garage la scocca parte da dov'era e cala oscillando.
- **Numeri:** Classica (molle 30 kN/m) con 1, 2, 3, 4 sacchi in mezzo: altezza da terra davanti 24, 24, 23, 22 cm, dietro 24, 23, 22, 21 cm (con 4 sacchi 2,6 e 3,9 cm in meno). Di serie: identico al bit.
- **Falso allarme ritirato:** il «peso davanti dal 55 al 61% con una ruota sul rialzo» trovato nella revisione era una foto scattata mentre l'auto oscillava ancora (grafica software lenta all'avvio). A macchina ferma resta 49,3% con o senza blocco, e cambiano solo le diagonali, come deve.
- **Collaudo di Guido** (`collaudi/2026-12-18_0109_cedimento-molle.*`): di serie 0 misure cambiate. Classica a 1300 e 1500 kg sull'Originale: giro uguale (33,62 e 33,95 s; è la massa a costare 0,6 s, non il cedimento), fondo che striscia il doppio (1500 kg: 0,09 → 0,18 s a giro, forza massima 15 → 34 kN) e ora anche davanti, tamponi un po' di più. Dosso a 120 km/h con 1500 kg: tampone dietro al metallo. Stile Sottosterzante: muso giù 1,3 cm, tempo uguale, il muso striscia 0,06 s a giro. Proposta di Guido: mostrare accanto al cursore l'altezza da terra vera quando l'auto è carica.
- **Altezza vera accanto al cursore** (sì di Lorenzo): «25 cm · carica: davanti 21,4, dietro 22,1» con la Classica a 1500 kg; di serie resta «25 cm». Si riscrive a ogni cambio di assetto.

## Bordi 3D, ritocchi notturni: voci 36 e 37 (18 dicembre 2026, notte, ramo `claude/notte-bordi`, non pubblicato)
- **Triangolini verdi tra cordolo e sabbia (36).** Causa: la ghiaia della fisica è una fila di cerchi (`pathGravel`); fuori dalla curva i centri si allargano e tra due cerchi, accanto al cordolo, resta erba fino a 40 cm (Acqua Rossa, La Source). Correzione solo nell'immagine del suolo del 3D: `sabbiaAlCordolo()` in `vista2d.js` riempie la fascia tra il cordolo e i centri dei cerchi. 2D identico (0 punti diversi), fisica identica al bit. Quei triangoli sono più piccoli di un punto della mappa del terreno (50 cm): per la ruota cambia al massimo qualche centimetro di erba, ora disegnato come ghiaia.
- **Gradino della riga davanti alla terra (37).** Dove la riga finisce, il cordolo dopo scendeva sulla strada 15 cm invece dei 25 della riga: un dente di 10 cm. Ora 25 (`RIGA`), anche accanto a pavé e ghiaccio.
- **Barriera (37).** `postiGomme()` provava un posto ogni 12,5 cm di linea centrale e metteva la gomma appena superato il passo: sulle piste a punti radi le gomme erano a 1,37 m (Acqua Rossa) e dove il giro si chiude a 1,1-2,0 m, con due dello stesso colore vicine. Ora il giro del bordo è diviso in un numero pari di passi uguali: 1,25 m ovunque, chiusura compresa; colore dal posto sul giro. Dove due file si incontrano (dentro La Source) un'altra fila deve stare a 1,2 m invece di 1,05: prima si toccavano, ora resta un varco di una gomma o due sulla punta. Gomme: Acqua Rossa 10271 → 10976, Originale 731 → 759.
- **Tacca nel cordolo dell'Originale (37): lasciata.** Metri 612 e 784: due cordoli a 5-6 m l'uno dall'altro si toccano con le estremità tonde di `pathKerb` e lì il cordolo si stringe di circa 30 cm, anche per la fisica (mappa: 1,1 m invece di 1,6). Toglierla vuol dire cambiare la fisica: decide Lorenzo.
- **Misure (Mac libero, prima e dopo a turno, due volte):** gara con 7 avversari 2,70-2,71 → 2,76 ms, ma la stessa versione ripetuta balla tra 2,71 e 2,76: differenza dentro il rumore. Ordini uguali (321), triangoli +1256. Acqua Rossa plastico 12,18 → 12,22 ms; cambio pista uguale (Acqua Rossa 1348 → 1368 ms). Sfarfallio con la telecamera spostata di 7 mm: uguale a prima.
- **Test:** `confronto_esatto.py` IDENTICHE AL BIT, `bordi_3d.py` a posto su 14 piste, `giri_e_salti.py 110` 33,0/33,0/33,6 s, `dipendenze`, `cambio_pista`, `qualita`, `telefono_fluido` (60) a posto.
- **Vicolo cieco evitato:** allargare i cerchi di ghiaia nel solo 3D avrebbe tolto i triangoli ma spostato anche il confine ghiaia-erba verso la barriera, che la fisica sente.
- **Secondo giro, dopo il giudice** (promosso con riserve: pulizia 6 → 7,5, barriera 5 → 8, stile 7 → 7,5, difetti nuovi 8). Sulla punta della V alla Source, tolte le gomme che si toccavano, restava scoperto un cuneo color terra: è la scarpata dietro la barriera inclinata (`scarpate()` in `vista2d.js`), dipinta in una zona che per la fisica è barriera comunque. Nell'immagine del 3D la scarpata non si dipinge più dove la barriera passa a meno di 3 m da quella di un altro tratto: lì resta il prato chiaro di fuori pista, come tra le due file. 2D identico (0 punti diversi), fisica identica al bit, triangoli uguali (cambia solo l'immagine del suolo). Il gradino della riga è dimostrato con primi piani a telecamera a 10 m (cursore Zoom portato a 8 solo nella prova).
- **Messo in lista, non corretto:** il confine a scalini tra terra e asfalto ai Dossi (voce 45).

## Avversari che escono nelle curve lunghe (TODO 27, notte del 18 dicembre 2026)
- **Cosa:** gli avversari con Generale, Porchetta, Merenders (e Dieta, Orecchietta, Catorcham, Lunga) uscivano 30-75 volte in una gara di 2 giri sul Muggito e ad Acqua Rossa, contro 3 della Classica. Rimisurato sulla Versione 7 prima di toccare niente: stessi numeri del collaudo sulla 6.
- **Causa, misurata:** il conto delle velocità (`assistenza.js`) stima la tenuta in curva con una formula. Sul piazzale la Classica tiene davvero il 17% più della formula (1,29 contro 1,10 g), la Corta il 14%, ma Generale solo il 5%, Porchetta il 7% (a 100 km/h), Catorcham il 4%, Orecchietta il 2% (con le ali). Gli avversari seguono il conto alla lettera, quindi quelle auto correvano al limite vero e ogni curva lunga, in frenata o col gas, le portava fuori. Con la bravura al 94% la Generale passava da 68 a 9 uscite: era solo margine. Il problema c'è quasi solo su Muggito e Acqua Rossa (curve veloci e lunghe, staccate in discesa); su Originale e Parabolica 0-10.
- **Correzione (solo avversari):** prima della partenza ogni modello d'auto fa la prova di tenuta di Guido sul piazzale (`tenutaVera` in `piloti.js`: 100 e 160 km/h, volante che si chiude in 10 s, conta la peggiore), con un'auto di prova e il piazzale acceso solo per lei: 16-54 ms per modello, poi resta da parte. Il profilo degli avversari usa il grip della formula × (tenuta vera / formula) × il nuovo cursore «Grip che usano gli avversari» (di serie 80%), in curva e in frenata (`PRESA` in `assistenza.js`, per te sempre 1). In più il pilota dosa il gas in curva sul cerchio d'attrito (gas ≤ √(1−u²), u = laterale / tenuta vera, salvo che le ruote motrici reggano di più): sulla rampa di Acqua Rossa Generale e compagne uscivano a 100 km/h con 125 consigliati, a gas pieno. «Cosa sta pensando» mostra la tenuta misurata.
- **Perché 80%:** provati 85% e 80%, sola presa e presa più gas. All'85% Generale scendeva da 70 a 18 sul Muggito e a 26 ad Acqua Rossa, ancora troppe; all'80% con il gas dosato 3,5 e 12,5. La Classica all'80% perde circa il 2% (al 85,5% resterebbe uguale, ma le altre uscirebbero di più).
- **Numeri** (`gara_simulata.py 2 <pista> 2 <auto>`, semi 1 e 2, 6 auto, aiuti e assetto di serie, «Versione 3», asciutto; uscite per gara, media di 2, tempo del vincitore):

| Auto | Muggito | Acqua Rossa | Originale | Parabolica |
|---|---|---|---|---|
| Classica | 3 → 3 · 307 → 314 s | 3,5 → 2 · 393 → 395 s | 0 → 0 · 71 → 72 s | 0 → 1 · 194 → 199 s |
| Corta | 2,5 → 1 · 312 → 317 s | 7 → 3,5 · 399 → 401 s | 0,5 → 0 · 72 → 73 s | 0 → 0,5 · 200 → 204 s |
| Lunga | 29 → 2,5 · 282 → 284 s | 38 → 5,5 · 371 → 357 s | 0 → 0 · 68 → 69 s | 2 → 0 · 171 → 176 s |
| Due Cavilli | 0,5 → 0,5 · 412 → 420 s | 5 → 0 · 560 → 565 s | 0 → 0 · 91 → 92 s | 0 → 1 · 278 → 282 s |
| Merenders | 47 → 2 · 365 → 360 s | 42 → 10,5 · 480 → 462 s | 0,5 → 0 · 85 → 86 s | 1,5 → 1 · 213 → 221 s |
| Catorcham | 34,5 → 1,5 · 252 → 256 s | 38,5 → 3,5 · 327 → 317 s | 3 → 0,5 · 64 → 66 s | 1,5 → 2 · 156 → 167 s |
| Porchetta | 62 → 4 · 295 → 285 s | 69 → 11,5 · 383 → 361 s | 10 → 2 · 74 → 73 s | 6 → 0,5 · 170 → 175 s |
| Generale | 69,5 → 3,5 · 340 → 318 s | 74 → 12,5 · 429 → 404 s | 1,5 → 1,5 · 77 → 78 s | 3,5 → 0,5 · 190 → 194 s |
| Dieta | 52,5 → 5,5 · 289 → 280 s | 55,5 → 10,5 · 371 → 353 s | 1 → 0,5 · 67 → 70 s | 1 → 1 · 171 → 176 s |
| Orecchietta | 45 → 3 · 226 → 222 s | 43 → 2,5 · 280 → 276 s | 2 → 0 · 59 → 61 s | 5 → 1,5 · 134 → 141 s |

  Gare finite: tutte, da tutti (80 prima, 80 dopo). Le auto che uscivano ora vincono **prima** sulle due piste lunghe (Generale −22/−25 s). Il prezzo: sulle piste dove non uscivano si gira il 1-3% più piano, in Parabolica Catorcham e Orecchietta il 5-7%.
- **Resta:** ad Acqua Rossa Generale, Porchetta, Merenders e Dieta escono ancora 10-12 volte in 2 giri (Classica 2). Metà sono gli errori voluti del carattere (staccata 13-30% troppo forte, «precisione»): con meno margine di gomme e motore dietro, la Porchetta non perdona. Le gare non sono uguali al bit nemmeno con lo stesso seme (i colpi dei cordoli sono a caso): la stessa gara ha dato 4 e 12 uscite. Due gare per casella: ordine di grandezza.
- **Test:** `giri_e_salti.py 110` 33,0/33,0/33,6, nessun NaN, 4,0 g (uguale a prima). `confronto_esatto.py` contro la Versione 7 di partenza: fisica uguale al bit 24 prove su 24; diverso solo «avvio» (il pannello ha il cursore nuovo). `dipendenze.py` A POSTO. `gara_simulata.py` (3 gare Originale) A POSTO, 0 uscite. `gara_caratteri.py`: caratteri riconoscibili (Nina 4 vittorie, Iris 0 errori, Tito ultimo), giri migliori della Classica 0,5-0,8 s più lenti.
- **Vicoli ciechi:** (1) solo il grip in curva, senza la frenata: Generale 68 → 39. Il conto frenava a grip pieno fino a dentro la curva. (2) Gas tagliato su 1−u² con u relativo al grip ridotto: in curva lunga il gas andava al minimo e la Classica perdeva 16 s ad Acqua Rossa. (3) Gas limitato anche in rettilineo dalla trazione delle ruote motrici: uscite giù, ma Generale 9 s più lenta sul Muggito. (4) La formula «per assale» (pesi e barre) è stata scartata prima di provarla: la misura sul piazzale dice la verità anche su camber, gomme larghe e ali, una formula no.
- **Strumenti:** `gara_simulata.py` ora accetta il nome di un'auto (`generale`, `porchetta`…) al posto di `uguali|miste` e conta le uscite (baricentro oltre il bordo di 1,6 m, da dentro a fuori).

## Rifiniture alle piste nuove, voce 28 (Edi Lizio, notte del 18 dicembre 2026)
Copia `notte-piste`, sopra la Versione 7. Nessun tracciato cambiato.
- **Dune, cielo oltre il bordo:** la mappa finiva 15 m oltre la barriera; la vista 3D guarda avanti e verso nord, e l'ultima curva, la Tarzan e il rettilineo corrono lungo i bordi nord e ovest. Misurato guidando a 180 km/h, un punto ogni 25 m: cielo in 41 punti su 171 allo zoom 100% (fino al 21% dello schermo), 47 al 75%, 56 al 50%.
  Rimedio: campo nuovo `bordo` (metri di paesaggio oltre la barriera, di serie 15; una riga in `js/pista.js`), Dune a 99. Dopo: 0 punti al 100% e al 75%, 1 al 50% (0,3% dello schermo, Tarzan). Con 75 restavano 8 punti al 50%.
  Alberi da 420 a 620, per restare fitti uguale. La mappa piccola in alto a destra inquadra la pista come prima.
  **Trappola:** il di più va in multipli di 12 m, così le griglie del terreno (4 e 6 m) e la mappa dei fondi (mezzo metro) restano allineate e la strada non cambia.
  **Costo:** cambio pista sulle Dune da 0,6-0,9 a 1,1-1,2 s (Acqua Rossa 1,5); a schermo nessuna differenza (0,2-0,3 ms a fotogramma); nel plastico la pista appare un po' più piccola su un basamento più largo, triangoli nel giro di foto da 1,59 a 2,02 milioni.
- **Fisica:** `confronto_esatto.py` sull'Originale IDENTICHE AL BIT. Nuova opzione `BANCO_PISTA=dune` per farlo su un'altra pista: Classica e Corta identiche, la Lunga diversa solo in `lap.setup`, il numero d'etichetta dell'assetto con cui si guida il giro (primo passo diverso: il passaggio sul traguardo; posizioni, velocità e contatori identici a ogni passo). Rifatto da sola, la Lunga è identica: dipende dall'ordine in cui arrivano gli avvisi della pagina, non dalla fisica. Controllo: vecchia contro vecchia e nuova contro nuova IDENTICHE.
- **Porchetta sul bagnato alle Dune (fisica della 7):** esce ancora, e la causa non è della pista. Pilota del collaudo, 90% del ritmo, «Versione 3» e «Retro progressivo»: al metro 2132 parte di traverso (32-34°) con 4 ruote fuori fino al 2230, a 119 km/h contro i 158 consigliati: sta accelerando in uscita dalla Masters, non è troppo veloce. Ai metri 1520-1583, a 160 km/h contro 188, passa 60 m con 3 ruote sull'erba senza girarsi. Anche sull'asciutto la Porchetta va con due ruote fuori in 115 punti (700, 1500, 1550, 2100) e chiude i giri; la Classica sul bagnato in 3. La Porchetta segue la traiettoria 1-1,7 m più larga; su una strada da 12 m, oltre la traiettoria resta 0,9 m. Bordo normale (erba 0,55, nessun cordolo perché il raggio supera i 60 m), velocità consigliata giusta: non toccate.
- **Ghiaccio di Vetro Nero:** da azzurro chiaro (`#a9cfe4`) a blu acciaio scuro (`#41708f`), brina bianca più marcata sul bordo, riflessi più tenui. Differenza di colore dalla Due Cavilli da 12 a 30 (scala CIELAB, dove sotto 10 si confondono); dalla neve da 8 a 37, dall'asfalto da 52 a 25 (si distingue per il blu e il bordo bianco). Solo disegno, grip uguale. Vicolo cieco evitato: un ghiaccio quasi bianco avrebbe staccato la Due Cavilli ma nascosto la Dieta, bianca.
- **Test:** giri_e_salti 33,0/33,0/33,6, nessun NaN; dipendenze, pista_dune --guida, pista_vetro --guida, bordi_3d, cambio_pista A POSTO.
- **Seconda passata, dopo il giudice delle foto («promosso con riserve»):**
  - Dune: `bordo` da 99 a 111. Cielo in 0 punti su 171 anche allo zoom minimo (50%), oltre che al 100%. Prima restava uno spicchio alla Tarzan.
  - Alberi: la prima passata ne aveva spostati tutti, perché si spargevano su una mappa più grande. Ora quelli della mappa normale nascono con gli stessi dadi e nello stesso riquadro, quindi sono gli stessi di prima (foto al metro 3560 uguale all'originale). La fascia nuova ne riceve altri con dadi suoi, una volta e mezzo più fitti (circa 300). Codice in `js/vista3d.js`; senza `bordo` niente cambia. `alberi` delle Dune torna a 420.
  - Ghiaccio: da `#41708f` a `#4a6a7c`, grigio acciaio, croma (quanto è acceso il colore) da 23 a 15: non sembra più una piscina. Distanza CIELAB: Due Cavilli 30 (uguale), Dieta 55, Lunga 57, neve 39, asfalto 18 (era 25: il bordo bianco e le crepe tengono la lastra leggibile), acqua dei Guadi 14.
  - Venature: nell'immagine del suolo 3D (8 punti per metro) avevano lo spigolo vivo e diventavano blocchetti; ora sono sfumate di 20 cm (`filter: blur`), solo quando nasce la piastrella, non nel 2D. Costo misurato: la prima immagine del plastico di Vetro Nero, con tutte le piastrelle, da 100-120 a 170-190 ms; cambio pista da 510-520 a 585-590 ms. Guida a 60 immagini al secondo, la più lenta 17 ms, come prima.
  - Confronto al bit: Originale e Dune IDENTICHE AL BIT. Stavolta sulle Dune anche la Lunga: conferma che la differenza della prima passata era solo l'etichetta `lap.setup`, che dipende dall'ordine degli avvisi della pagina.
  - Test: giri_e_salti 33,0/33,0/33,6, nessun NaN; dipendenze, pista_dune --guida, pista_vetro --guida, bordi_3d, cambio_pista A POSTO.

## Notte del 18-19 dicembre 2026: Versione 9 e prova di tutte le auto su tutte le piste
- **Cosa:** uniti nel ramo `claude/notte-18` (sopra la 7) i bordi 3D di Tre Dino, gli avversari che non escono nelle curve lunghe e le rifiniture di Edi a Dune e Vetro Nero. Titolo «Versione 9», porta 8025, non pubblicata. Fisica dell'auto identica al bit alla 7 (unica differenza «avvio», il cursore nuovo nel pannello Gara), quindi niente nuovo collaudo di Guido. Giri 33,0 / 33,0 / 33,6 s, nessun NaN, 4,0 g; audio 2 clic.
- **Perché:** lavori scelti da Lorenzo prima di dormire (1+2+3+5+6), poi la richiesta: «fai girare tutte le macchine su tutte le piste e misuriamo tempi e reazioni».
- **Giudice delle foto:** bordi e piste promossi entrambi al secondo giro. Al primo giro erano «con riserve»: una macchia di terra scoperta alla Source; poi cielo residuo a zoom minimo, venature del ghiaccio quadrettate, blu troppo «piscina» e alberi spostati.
- **Prova completa** (`tests/tutte_auto_piste.py`, rapporto `collaudi/2026-12-19_tutte-auto-piste.md`): 280 combinazioni (10 auto × 14 piste × 2 modelli), 254 con giri validi. Dei 28 casi con giri annullati, 27 sono il pilota simulato che taglia all'interno, dritto, in curve senza cordolo (Guadi 810-830, Dune 1541 e 3775-3807, Acqua Rossa 6322). L'unica uscita vera è la Porchetta in Parabolica con la «Versione 3» (120°), pulita col «Retro progressivo». A ritmo 90% i due modelli danno tempi uguali entro 1 s; il «Retro progressivo» riduce il traverso di Corta, Catorcham ai Guadi e Dieta alle Dune.
- **Vicolo cieco evitato:** al primo giro i casi «0 giri validi» sembravano auto che escono. La spia sul giro annullato (dove, lato, traverso) ha mostrato che erano tagli all'interno. Da allora lo script la registra sempre.
- **Trappola:** «secondi fuori» del pilota del collaudo conta come fuori anche acqua e ghiaccio (ai Guadi 40-50 s senza uscire).

## Versione 10: cartelli grandi e «salva come assetto di serie» (18 dicembre 2026, mattina)
**Perché.** Lorenzo ha guidato la 9 (Porchetta al Bacino, controller) e l'ha approvata. Due note: i cartelli non si leggono in corsa, la Porchetta va dritta in appoggio.
**Cartelli.** Misurato su una foto del gioco: a 160 km/h la telecamera sale a 112 m, un cartello di 1,9 m diventa di 21 punti sullo schermo, le lettere 13, e scorrono di circa 8 punti a ogni immagine (60 al secondo). Disegnati nitidi, ma l'occhio che segue l'auto li impasta. Proposti due rimedi: avviso fermo sullo schermo (consigliato) o cartelli più grandi; Lorenzo ha scelto **solo cartelli più grandi**. Fatto: `CARTELLO=2` in `vista2d.js`, vale per 3D e 2D; scritta disegnata a risoluzione doppia; più alti da terra e spostati verso l'esterno della pista di 2,2 m nel 3D (in 2D di 0,6 × l'altezza in più), così non coprono l'asfalto. Foto prima e dopo controllate da Claude stesso, senza agente separato (ritocco piccolo). Costo 3D: gara sul Mac 2,76 ms, A POSTO.
**Pulsante.** «Salva come assetto di serie» nella sezione nuova «Assetto di serie». Salva le 28 chiavi `FAB_KEYS` (molle, barre, ammortizzatori, altezze, tamponi, gomma, freni, camber, convergenza, Ackermann, terra, ali), non modello di guida, motore o massa: i modelli di guida restano come Lorenzo li prova (regola 16). Il browser non può scrivere i file del gioco, quindi passa da `avvia.py` (`POST /serie`), con gli stessi controlli del registratore più il contenuto: nomi corti di lettere e numeri, valori solo numeri. Il file scritto è `js/assetti_serie.js`, che `parametri.js` legge all'avvio. Online il pulsante è spento e spiega perché. Classica, Corta e Lunga non hanno un assetto di serie proprio (usano quello di base approvato con la 2): per loro il pulsante è spento.
**Numeri.** Confronto al bit con la 9: tutte le prove di guida uguali; diversi solo l'elenco dei cartelli (ora sanno dov'è l'esterno) e il pannello. Giri a 110 kW: 33,0 / 33,0 / 33,6 s validi, 4,0 g, nessun NaN. `auto_nuove.py`: «DA GUARDARE» su un'auto (prestazioni e giri), **uguale sulla 9**, quindi non viene da qui. `assetto_di_serie.py`: A POSTO.
**Vicolo cieco evitato.** Salvare solo nel browser (localStorage) sarebbe stato più semplice, ma l'assetto «di serie» sarebbe valso solo su quel browser: né online, né per i test, né per Guido.
**Poi, cronologia e stile di guida di serie (stessa mattina).** Lorenzo: «una cronologia delle versioni degli assetti di serie, che saranno quelli poi con i quali le auto usciranno nel gioco per il cliente finale», e lo stesso per lo stile di guida, «uguale per tutte le auto». Sezione del pannello rinominata «Di serie». Ogni salvataggio è una versione numerata (per auto, e per lo stile) con data, nota facoltativa e cosa è cambiato rispetto alla versione prima; ogni versione si può «Caricare sull'auto» per guidarla senza cambiare niente di serie, o «Rimettere di serie» (diventa una versione nuova, «ripresa la versione N»: la cronologia non si riscrive mai). Lo stile di guida di serie sono i 13 cursori di un modello di guida; TC, ABS e rapidità dello sterzo restano fuori, come nei modelli. Il grip dietro si salva diviso per le gomme larghe dell'auto da cui si salva, così ogni auto ci rimette le sue. Salvato uno stile, il gioco nuovo (browser pulito) parte da quello e il selettore mostra «Stile di serie» in cima; i modelli esistenti non cambiano (regola 16). Test `assetto_di_serie.py` riscritto: 23 controlli A POSTO. Guida identica al bit alla 9 col file vuoto; 0 clic audio.
**Inciampo.** Il modulo nuovo si chiamava `serieF`, come il caricatore dei file audio del motore (le «serie» di campioni): il pulsante finiva agganciato all'audio. Rinominati i miei in `asset…`; nel rinominare avevo preso anche quello audio, rimesso a posto e controllato col test dei clic e a mano.


## Versione 11: pubblicate insieme 7, 8, 9 e 10 (18 dicembre 2026)
- **Cosa:** Lorenzo ha chiesto di pubblicare la 8 (Garage). La 8 non conteneva la 9 approvata né la 10: gli è stato chiesto e ha scelto «9 + 10 + Garage». Unito `claude/v10` nel ramo del Garage, titolo «Versione 11», etichetta `v11`, push.
- **Numeri:** guida identica al bit alla 10 in 27 prove; giri 33,0 / 33,0 / 33,6 s, 4,0 g; test di garage, assetto di serie e dipendenze a posto. Online controllato: si apre senza errori, il Garage si apre.
- **Lezione:** prima di pubblicare un ramo, leggere il diario: altre sessioni possono aver fatto e fatto approvare versioni più nuove mentre si lavorava.

## Pannello in macro categorie (18 dicembre 2026, Versione 12, non pubblicata)
- **Richiesta di Lorenzo:** riorganizzare il pannello a destra in macro categorie, con «sotto assetto tutto» e una macro a parte per ciò che regola solo lui in fase di test e il cliente finale non potrà cambiare.
- **Fatto:** sei macro apribili (`MACRO` in `schermo.js`): Guida, Auto, Assetto (assetti pronti, i miei assetti, gomme, sospensioni, camber e convergenza, fine corsa e tamponi, freni, aerodinamica, cambio), Aiuti e stile di guida, Schermo e suono, Solo sviluppatore (arancione). I cursori da sviluppatore sono elencati in `SOLO_SVILUPPO` (`parametri.js`) e finiscono in sezioni «… · sviluppo»; Terra battuta e Ruote e buche ci vanno intere. Da audio e vista: motore sonoro, scoppi, vibrazioni fini, luce, suolo, alberi, fumo, segni, frecce delle forze, esagera sospensioni, dimensione ruote. Linea verde/gialla/rossa, marcia consigliata e linea in staccata spostate da Vista ad Aiuti («Aiuti sullo schermo»). La spiegazione di Auto divisa tra cliente e sviluppo.
- **Scelte mie, da confermare con Lorenzo:** cliente = molle, barre, ammortizzatori (anche in estensione), altezza, tamponi, camber, convergenza, Ackermann, ali, potenza e ripartizione freni, rapporto finale, differenziale, aiuti, rapidità sterzo. Sviluppatore = modello gomme e terra, masse e misure, curva motore, numero marce e trasmissione, dettagli ABS e freno a mano, recupero di camber, corsa, parametri dei modelli di guida, lampeggio spie.
- **Numeri:** fisica identica al bit alla 11 (unica differenza l'HTML del pannello); `sezioni_e_schermo.py` aggiornato (macro, posto dei cursori) e tutto A POSTO; `confronto_esatto.py` ora prende i cursori ovunque siano (`[id^=s_]`, in ordine di nome) e `cerchi.py` cerca nel pannello intero. Revisore delle foto: chiarezza 8, pulizia 7, promosso; corretti filo arancione, spiegazione orfana di Auto, aiuti a schermo, sottotitoli delle macro.
- **Vicolo cieco evitato:** spostare i cursori al momento del disegno avrebbe trascinato grafici e pulsanti (motore, ABS) nella parte sviluppatore, perché sono agganciati alle righe dei cursori: lo spostamento si fa dopo i riordini.

## Marketing e tono da box (18 dicembre 2026)
- **Cosa:** Lorenzo: «bisogna cominciare a lavorare già da adesso sul marketing». Raccolto il materiale in `/Users/lorenzo/Documents/Giochino Auto/Marketing/`, **fuori dal repository** perché GitHub è pubblico. Poi, su sua richiesta, tono scherzoso da petrolhead per Claude e un carattere per ogni agente (Guido «Mah.», Edi permaloso, Pininfecoladipatate vanitoso, Tre Dino tirchio di millisecondi), scritto in `CLAUDE.md` e nei file degli agenti.
- **Numeri:** 40 foto della 11 a 2880×1800 (14 piste in gara e dall'alto, griglia, Garage, formati 9:16 e 4:5), evoluzione su 8 versioni, 50 citazioni verificate parola per parola sulle trascrizioni; 4 giorni, 12 conversazioni, 213 messaggi di Lorenzo, 111 commit.
- **Trappole:** la prima versione in git (15 dicembre) è già 3D: la nascita su claude.ai non è in git. Le foto da script mostrano ancora il cruscotto della telemetria. Le registrazioni di guida restano private finché Lorenzo non sceglie cosa mostrare.

## 18 dicembre 2026: la Porchetta passa dal macellaio al carrozziere (Versione 13)
- **Cosa:** Lorenzo, con sei foto dell'auto vera, ha chiesto un muso più fedele e il parabrezza «bello verticale»; poi un cerchio come quello in foto, con profondità («razze dentro il labbro, a canale rovesciato»). Lavoro di Pininfecoladipatate, foto giudicate da un agente separato.
- **Numeri:** parabrezza 42,7° → 59,4° (il vero, stimato dalla foto, ~38–40°: più dritto per scelta di Lorenzo). Porchetta sempre 22 pezzi; triangoli 4086 → 5090 con la Tazzina (622–652 a ruota, tetto 728). Guida identica al bit alla 12.
- **Giri:** cinque giri ai box, due bocciature del giudice. Trappole: il faro inclinato visto di fianco diventa un «periscopio»; fari troppo piccoli rendono il muso anonimo; una Tazzina profonda ma con razze sottili è «una girandola in un secchio» (serve faccia piena ~2/3 argento); la «fessura» sul parafango era il passaruota del lato lontano che, a ruote 1,5×, sale fino a 0,27 m e buca il dorso: si sistema con la forma, non con `carrozzeria.js` che è comune a tutte.
- **Vicolo cieco evitato:** dare profondità a tutti i cerchi insieme. Lorenzo: alcuni veri sono piatti (rally), vanno confrontati uno per uno (`TODO.md`).

## 18 dicembre 2026, sera: il tasto «ho sbagliato» (riavvolgimento)
- **Cosa:** Lorenzo vuole provare se riavvolgere rende il gioco più divertente e meno stressante. Y sul controller (Q sulla tastiera) torna indietro di 3 s, come nei giochi di corse moderni. «Riparti» passa da Y a B.
- **Come:** `js/riavvolgi.js` fa una foto ogni 4 passi (1/60 s) di tutto ciò che la fisica si porta da un passo all'altro e tiene gli ultimi 10 s. Non basta `car`: servono anche `tel` (deriva e accelerazione del passo prima), il cambio (`tras`), velocità delle sospensioni, pianale che tocca e ruote bloccate (`memoriaPasso`/`rimettiPasso` in `fisica.js`, prima invisibili da fuori), cronometro e fantasma. Dopo il salto la fisica resta ferma 0,6 s (`stato.fermoFino`).
- **Numeri:** `tests/riavvolgi.py`: stato rimesso identico al bit e 720 passi rifatti identici a quelli originali (Originale, 93 km/h). Guida identica al bit alla versione prima (`confronto_esatto.py`: cambiano solo pannello e porta dei test). Giri 33,0 / 33,0 / 33,6 s, nessun NaN, 4,0 g.
- **Trappola trovata:** nel test il pilota simulato decideva ogni 4 passi: dopo il salto ripartiva a metà di un blocco con i comandi vecchi e sembrava che il riavvolgimento sbagliasse. Il gioco vero non ha il problema (i comandi arrivano dal giocatore), il test ora pilota a ogni passo.
- **Poi anche in gara** (Lorenzo: «deve assolutamente funzionare anche in gara!!!»): la foto prende ogni avversario con la sua testa (ricordi di chi ha intorno, mossa, errore, stima degli altri), la classifica, gli arrivi e il seme del caso dei piloti (`semeOra`/`rimettiSeme` in `piloti.js`). La copia non attraversa le auto (un pilota ricorda «chi ho davanti» come riferimento), i parametri, il carattere e i profili di velocità, che restano fissi.
- **Numeri della gara:** 5 avversari, 25 s di corsa, riavvolta di 3 s: stato identico al bit e 721 passi rifatti identici, scelte degli avversari comprese. Riavvolgendo oltre il traguardo la gara torna «in corsa» e al secondo arrivo la classifica conta giusto. Gara identica al bit alla versione prima finché non si riavvolge (7 avversari, 70 s). Costo: foto 30 al secondo in gara, circa 0,15 ms l'una; misurato alternando con e senza, +2-3 ms per secondo di gara (meno di 0,05 ms a fotogramma).
- **Trappola di misura:** la prima misura del costo diceva «raddoppia la gara»: era l'ordine delle prove (la seconda gira con il browser più caldo e la memoria più piena). Alternando con e senza, il costo vero è un decimo.
- **Scelte da confermare con Lorenzo:** il giro riavvolto vale (segnato ↺ nei Tempi); in gara riavvolgere è libero, senza limiti né penalità (il risultato dice solo quante volte); niente tasto sul telefono.
- **Poi l'attesa** (Lorenzo: «dopo il riavvolgimento deve restare tutto fermo, aspettare che prema X o che riavvolga ancora»): via la pausa fissa di 0,6 s e il suo cursore. `stato.attesa` vale il numero della gara in cui si è riavvolto: se intanto la gara comincia o finisce l'attesa decade da sola, così il gioco non resta bloccato. Audio muto come in pausa. Trappola: la X del controller faceva già «segna» nel registratore, che legge i tasti per conto suo; ora `stato.xRiparte` gli dice di saltare quella pressione. Test: fermo per 0,4 s di ciclo vero senza che il tempo avanzi, Q di nuovo va più indietro (−4,0 s in tutto), X riparte e la scritta sparisce, X del controller riparte senza segnare.

## 18 dicembre 2026, sera: valutata una raccolta di skill pubbliche, adattate due
- **Cosa:** Lorenzo ha chiesto di valutare `gamedev-skills/awesome-gamedev-agent-skills` (82 skill per 12 motori, letta in /tmp, nessuno script eseguito). Nessuna parla di veicoli, gomme, sospensioni o suono dei motori; `physics-tuning` è per i motori fisici a scatole, `game-ai` descrive quello che `piloti.js` fa già (ritardo, punteggi a 10 Hz, premio per chi continua la mossa). `game-loop` e il router andrebbero contro le regole (scelte autonome, pubblicazione). Scelta di Lorenzo: «adattiamo le due skill, collaudo browser e audio».
- **Fatto:** `.claude/skills/collaudo-browser` (input veri su 4 schermi, `__sim` solo in lettura, perdita della scheda video) e `.claude/skills/audio-mix` (LUFS e picco vero con ffmpeg, tabella del cursore Volume). Il gioco non è cambiato.
- **Numeri:** collaudo 40 s, tutte le prove di guida ok su 4 schermi, zero errori di pagina; **dopo la perdita della scheda video il suolo torna nero** (voce 52). Audio di un giro dell'Originale al 100%: motore fisico −22,2 LUFS, picco vero −3,2 dBTP; a campioni −21,5 LUFS, −2,3 dBTP; nessun campione tagliato; clic 2 e 1 (nella norma della regola 4).
- **Trappola:** `audio_clic.py` prende il suono prima del cursore Volume: il WAV è il gioco al 100%.

## 18 dicembre 2026: Versione 14 e il giro contato due volte
Pubblicata la 14 (riavvolgimento, differenziale 0,37 della Porchetta, ruote 1,5× di serie, skill nostre). Lorenzo l'ha guidata 13 minuti online con sei auto: «divertente, si sente la differenza tra un'auto e l'altra»; Porchetta «credibile» anche col 58% di muso largo misurato. Ha riavvolto 24 volte, 8 sulla stessa curva della Parabolica con la Lunga.
Dalla registrazione è saltato fuori un difetto: riavvolgendo da subito dopo il traguardo a prima, il giro appena chiuso restava nell'elenco e, ripassando la linea, veniva contato di nuovo (48,41 e 48,42). Ora la foto del riavvolgimento si ricorda anche quale giro era in cima all'elenco, il record e il fantasma: il giro annullato sparisce. La prova 5 di `tests/riavvolgi.py` col codice vecchio dà 3 giri invece di 2.
Vicolo cieco evitato: la prima versione della prova guidava solo 1 s dopo il riavvolgimento, troppo poco per ripassare il traguardo, e col codice vecchio passava lo stesso. Una prova che non vede il difetto non prova niente: va sempre lanciata anche sul codice vecchio.

## 18 dicembre 2026, notte: la moviola del riavvolgimento
- **Cosa:** Lorenzo: «fai in modo che durante il riavvolgimento si veda davvero tornare indietro veloce con effetto tipo riavvolgimento davvero», e poi «al posto di X mettiamo A per ripartire».
  Il riavvolgimento non salta più di colpo: a ogni fotogramma rimette una foto più vecchia, finché arriva a quella giusta (3 s in 0,75 s, velocità con curva a coseno: parte piano, accelera, frena). La fisica resta ferma. Effetto in CSS sulla tela: filtro (saturazione 0,3, contrasto 1,18), righe orizzontali, banda chiara che scorre, tremolio di 2 px; scritta in stile videocassetta con i secondi che scorrono.
- **Perché così:** le foto ci sono già (60 al secondo nelle prove, 30 in gara), quindi rivederle all'indietro non costa niente di nuovo: è il nastro della telecamera di sorveglianza riavvolto davanti a te. La foto finale si rimette con la stessa funzione del salto di colpo, quindi lo stato è identico al bit (provato nelle prove, in gara con 5 avversari e oltre il traguardo).
- **A per ripartire:** la A è anche il freno a mano; dopo averla usata per ripartire non frena finché non la lasci (se no si ripartiva frenati). La X del controller torna a fare solo «segna».
- **Numeri:** `tests/riavvolgi.py` 6 prove a posto (moviola: 46 fotogrammi, sempre all'indietro, identica al salto). Fisica identica al bit alla 15 (`confronto_esatto.py`: diverse solo le voci nuove della porta dei test). Giri 33,0 / 33,0 / 33,5, nessun NaN.
- **Vicoli ciechi:** due falsi allarmi del test (una riga tolta per sbaglio che lasciava il ciclo fermo; un controller «staccato» nel test invece di «tasto lasciato»). La prova dell'arrivo era fragile perché il caso dei cordoli non era fissato: ora lo è.
- **Suono** (Lorenzo: «metti anche l'audio del riavvolgimento»): fruscio di nastro (rumore in un filtro a banda) e fischio a dente di sega che sale e scende con la velocità del nastro (160-1000 Hz, tremolio 7 Hz), «tunk» finale (120→55 Hz). I suoni della corsa passano ora da un nodo `gioco` che si azzittisce da fermo; il nastro entra dopo, nel master. Cursore «Suono del nastro» (0-150%, di serie 100%). Misure (`tests/riavvolgi_suono.py`): picco del nastro ~0,05-0,11 contro 0,25 del motore, corsa a 0 durante, silenzio dopo; `audio_clic.py` 1 clic (fascia di sempre), ma misura il motore, non il nastro.
- **Limiti:** i segni a terra e il fumo non tornano indietro (non sono nelle foto); il riavvolgimento oltre il traguardo con la moviola fa sparire il giro dall'elenco al primo fotogramma che passa di là.
