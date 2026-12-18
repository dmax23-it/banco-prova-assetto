# Porchetta Turbo: differenziale da 0,40 a 0,35 (sopra l'assetto di serie versione 2)

18 dicembre 2026 · Guido Stig · commit 560de44. Confronto con la versione 2 com'è (diffL 0,40). Il codice è cambiato dal collaudo delle 12:13 (versione 12), ma ho rimisurato la 0,40 sullo stesso codice: dà gli stessi numeri (35,2°, 3,9°, 14,8°).

## 1. Verdetto
**Funziona. Con il controllo trazione spento, cioè come guidi di solito, il gas a fondo in uscita dalle curve lente non mette più l'auto di traverso: da 35° a 14°. Esce a 70 km/h invece che a 48 e arriva a 100 in 4,1 s invece che in 6,2.** Con gli aiuti di serie non cambia niente, e nemmeno rilascio, slalom, frenate e giri.
Il prezzo: col gas a fondo nelle curve lente il muso chiude meno, e il drift a 250 kW senza aiuti dura mezzo secondo in meno. **Migliore per uscire dalle curve, un po' meno giocosa col gas.**

**Impostazioni.** Porchetta Turbo, 1550 kg, motore dietro, trazione posteriore, motore di serie (0-100 in 4,8 s). Asciutto. Modello «Versione 3»: grip 1,21 davanti e 1,452 dietro (1,21 × gomme larghe 1,2). Assetto di serie versione 2: barra dietro 22000, freni 55% davanti, camber davanti −2,4°, convergenza dietro 0,05°.
Aiuti: ABS acceso · controllo trazione (TC) 0,6 con priorità alla curva 1 · stabilità (ESP) 0 · controsterzo assistito 0,6 · rete anti-testacoda accesa a 32° · steerRate 2,2.
**L'unica differenza è `diffL` a 0,35 invece di 0,40.** Variante: tutto uguale con TC 0. Alcune prove sono «senza nessun aiuto» (TC, controsterzo, rete ed ESP spenti), altre a 220, 250 o 280 kW: lo scrivo ogni volta.

*Differenziale*: il pezzo che divide la spinta del motore tra la ruota dietro sinistra e quella destra. Aperto (0), dà a tutte e due la stessa spinta. Il *bloccaggio* (`diffL`) dice quanta spinta può spostare verso la ruota che tiene quando l'altra pattina. A 0,40 la ruota esterna in curva riceve fino al 70% della spinta, a 0,35 fino al 67,5%.

Prima ho scritto cosa mi aspettavo. In un'auto vera, col differenziale un filo più libero, la ruota interna pattina un po' di più, il retro allarga meno col gas e l'uscita è più pulita. Cambia poco, e in modo graduale. **È andata così, ma l'effetto è molto più grande del previsto: lo spiego al punto 3, «La soglia».**

## 2. Cosa è cambiato (0,40 → 0,35)
*Traverso*: quanto l'auto va di lato rispetto a dove punta. Dove scrivo [min..max], il numero è la media di 9 prove, con velocità ±2 km/h e volante ±2%.

**Gas a fondo in curva lenta (40 km/h, volante al 60%):**
- aiuti di serie: 3,2° → 3,2°, identico (il TC interviene prima che il differenziale conti);
- TC 0: 35,1° [34,2..36,1] → **14,0°** [10,7..16,2]; a 3 s la velocità passa da 48 a **71 km/h**;
- senza nessun aiuto: 27,3° [25..30,7] → **13,2°** [10,3..14,9]; da 52 a 71 km/h. Nel protocollo: 28 → 13,6° (±0,55);
- volante a fondo, TC 0: 21,7° [15,1..30,1] → 8,1° [6,6..9,8]. Mai testacoda, con nessuno dei due valori.

**Uscita dalla curva lenta** (40 km/h, gas a fondo, volante che torna dritto in 1,5 s; *il pilota non controsterza*, una persona ne riprenderebbe qualcuna):
- TC 0, tempo per arrivare a 100 km/h: 6,2 s [5,5..6,7] → **4,1 s** [3,9..4,4]; traverso da 31° a 11°;
- senza nessun aiuto, volante al 60%: a 0,40, 3 prove su 9 finiscono in testacoda e altre 3 in 8 s non arrivano a 100. A 0,35 **0 su 9**: tutte a 100 in 4,8 s [4,1..5,2];
- con gli aiuti di serie: 3,7 s con tutti e due i valori;
- a 60 km/h col volante al 40%: 3,0 s con tutti e due, traverso da 5,0° a 4,5°. Lì il differenziale conta poco.

**Gas a fondo a 60 km/h** (TC 0): volante al 30%, da 11,2° a 8,7°; al 50%, da 15,7° a 12,0°. A 250 kW (protocollo): da 20,9° a 15,4° (±0,8).

**Chiudere la curva col gas** (40 km/h, volante al 60%, TC 0). Misuro di quanti gradi il muso gira *in più* rispetto a prima del gas:
- gas a fondo: dopo 0,5 s da +3,8° a +3,0°; dopo 1 s da **+5,1° a +0,2°**. Il primo colpo di muso resta, il secondo sparisce;
- gas a metà: identico, −1,8° e −8,0° con tutti e due i valori (il muso apre, l'auto accelera e allarga);
- a 60 km/h col volante al 30%: dopo 0,5 s da +1,3° a +0,9°, quasi uguale.
Dai numeri: a 0,40 il muso chiude perché il retro scivola fino a 32°. A 0,35 chiude per mezzo secondo, poi l'auto accelera e tiene la linea. **A 40 km/h si perde più di metà della curva chiusa col gas.**

**Drift, media di 9 inneschi:**
- aiuti di serie: 2,30 → 2,30 s, identico;
- TC 0: 2,69 → 2,37 s (meno di 0,4 s: non si sente); il peggiore da 1,0 a 0,5 s;
- senza nessun aiuto: 2,68 → 2,48 s (prova singola);
- **250 kW senza nessun aiuto: 3,33 → 2,78 s (±0,05)**, il peggiore da 1,5 a 0,9 s. Questa differenza si sente. Mai testacoda.

**Riprenderla** («il retro parte, un pilota controsterza»): con gli aiuti di serie il retro parte 38 volte su 100, mai testacoda, identico. Senza nessun aiuto parte 56 volte e si gira 18, identico. Col solo TC a 0: identico, traverso medio da 20° a 17°.

**Identici** (rifatti con 0,35): 0-100 da fermo 4,79 s; frenata da 100 km/h 33,1 m; sottosterzo a 100 km/h 2,9°; rilascio del gas a 80, 100 e 120 km/h con e senza aiuti (a 100 km/h col volante al 25%: +3,9°); slalom a 65, 70 e 75 km/h (a 70: 0,158 s, 14,8°); asperità; scarti.

**Giri del pilota simulato:**

| | diffL 0,40 | diffL 0,35 |
|---|---|---|
| Bacino al 100% | 2/2, 95,47 s | 2/2, 95,52 s |
| Bacino al 100%, TC 0 | 0/2, 1,30 s fuori | 0/2, 1,39 s fuori |
| Originale al 90% | 3/3, 34,94 s | 3/3, 34,94 s |
| Originale al 90%, TC 0 | 3/3, 34,91 s | 3/3, 34,92 s |
| Parabolica al 90%, TC 0 (protocollo) | 0 validi, 210 s fuori | 1 valido, 29 s fuori, **margine ±102 s: non lo conto** |
| Al limite senza nessun aiuto | 0/2, si gira | 0/2, si gira |

Nei giri il pilota simulato dà gas a fondo solo col muso dritto: per questo lì il differenziale non si vede.

## 3. La soglia: salto vero o colpa del pilota?
**Non è colpa del pilota simulato.** La prova del gas in curva non ha pilota: volante fermo e gas a fondo, sempre uguali. Le 9 varianti danno lo stesso risultato.
**E non è uno scalino.** È una curva continua, ma molto ripida. Gas a fondo a 40 km/h, volante al 60%, TC 0, a passi di 0,005:

| diffL | 0,34 | 0,35 | 0,36 | 0,37 | 0,38 | 0,385 | 0,39 | 0,395 | 0,40 | 0,42 | 0,45 | 0,50 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| traverso | 12,7° | 14,4° | 17,0° | 20,4° | 25,0° | 28,4° | 32,6° | 34,3° | 35,2° | 38,5° | 41,1° | 45,0° |
| km/h a 3 s | — | 70 | 64 | 58 | 53 | — | 48 | — | 48 | 50 | 53 | 53 |

Il tratto più ripido è tra 0,38 e 0,39: 4° in più ogni 0,005. Sotto 0,35 il traverso cresce di circa 1° ogni 0,005.
**La stessa ripidità c'è nel pedale.** A 0,40, col gas all'80% fa 8,4°, al 90% 18,7°, al 100% 35,2°. A 0,35: 5,1°, 7,5° e 14,4°. Col grilletto del controller, a 0,40 l'ultimo 20% della corsa vale quasi 30° di traverso.
**E con la potenza.** A 0,35: con 220 kW 9,6°, con 250 kW 20,9°, con 280 kW 40°. A 0,35 la soglia non sparisce, si sposta più in alto: per arrivarci serve più spinta.

**Perché.** L'ho verificato con i dati delle singole ruote, a 0,35, 0,38 e 0,40:
1. Col gas a fondo, la ruota dietro interna (scarica: 2 kN di carico contro i 9 dell'esterna) pattina subito: gira 10-16 m/s più veloce di quanto avanza l'auto.
2. Allora il differenziale manda all'esterna il massimo della spinta: il 67,5% a 0,35, il 70% a 0,40.
3. **L'esterna non pattina mai** (in tutte e tre le prove, per tutti i 3 secondi), ma scivola di lato. Uso dell'aderenza (1 = al limite): fino a 2,4 a 0,35, 3,8 a 0,38 e 5,2 a 0,40.
4. Il motivo è il *cerchio d'attrito*: la gomma ha un solo grip, da dividere tra spingere e tenere di lato. Se spinge all'80% del grip, di lato resta il 60%; al 90% resta il 44%; al 95% il 31%. Vicino al bordo del cerchio, un po' di spinta in più si mangia tanta tenuta laterale. Questa è fisica vera, e spiega perché la curva è ripida.

**Dove il modello la rende più ripida del vero (difetto, non corretto):**
- **La spinta ha la precedenza sulla tenuta laterale.** In `js/fisica.js` (righe 388-391) una ruota che non pattina riceve prima tutta la spinta che le manda il differenziale, fino al grip intero; di lato le resta solo quello che avanza. La ruota «si stacca» e pattina solo se la spinta da sola supera il grip intero (`pattinata`, riga 93): quanto la gomma lavora di lato non conta.
  Così la ruota esterna può scivolare di lato a cinque volte l'angolo di picco e continuare a spingere al massimo. Misurato: pattinamento della ruota esterna sempre 0, uso dell'aderenza fino a 5,2.
  In una gomma vera (a memoria), oltre il cerchio la ruota comincia anche a pattinare: la forza si gira nella direzione in cui la gomma striscia, la spinta cala da sola e restituisce un po' di tenuta. Il retro partirebbe lo stesso, ma in modo più graduale. Che la parte in eccesso venga da qui è un'**ipotesi**: non l'ho provata, perché bisognerebbe cambiare il codice.
- **Il differenziale va subito al massimo** (`quoteCoppia`, righe 55-60): basta 1 m/s di differenza tra le due ruote perché sposti tutta la spinta che il bloccaggio permette. Con l'interna a 10-16 m/s è sempre al massimo, quindi conta solo il valore di `diffL`. Un autobloccante vero a frizioni si comporta in modo simile (a memoria): non lo considero un difetto, ma rende la prova molto sensibile a `diffL`.

In parole semplici: a 0,40 la ruota esterna lavora sul filo del suo grip. Basta 0,005 di differenziale, o il 10% di pedale, per decidere se resta in curva o se il retro va. Un'auto vera ha lo stesso confine, ma ci arriva dando più avviso.

## 4. Pagella (0,40 → 0,35)
**Giro pulito: 7 → 7**
- Cosa ho provato: Bacino al 100% e Originale al 90%, con TC 0,6 e TC 0; protocollo completo con le due impostazioni.
- Cosa va bene: tempi e giri validi identici, entro 0,05 s.
- Cosa toglie punti: come prima, la Parabolica al 90% a volte riesce e a volte no; all'Originale al limite, senza aiuti, si gira sempre.
- Cosa servirebbe per un punto in più: non dipende dal differenziale.

**Frenata: 8 → 8**
- Cosa ho provato: protocollo, con gli aiuti di serie e con TC 0.
- Cosa va bene: identica, 33,1 m da 100 km/h.
- Cosa toglie punti: senza ABS, come prima (vedi il collaudo della versione 2).
- Cosa servirebbe per un punto in più: niente che il differenziale possa dare.

**Accelerazione: 6 → 7**
- Cosa ho provato: da fermo; gas a fondo in curva a 40 e 60 km/h con 9 varianti, con gli aiuti di serie, con TC 0 e senza nessun aiuto; uscita di curva fino a 100 km/h; pedale dal 50 al 100%; 220, 250 e 280 kW.
- Cosa va bene: con TC 0 a 40 km/h il traverso scende da 35° a 14°, l'auto esce a 71 km/h, arriva a 100 in 4,1 s invece che in 6,2 e non si gira mai. Il voto sale per questa misura.
- Cosa toglie punti: a 250 kW con TC 0 restano 15-21°; e l'ultimo 10% di pedale raddoppia ancora il traverso (da 7,5° a 14,4°).
- Cosa servirebbe per un punto in più: un passaggio più graduale tra la spinta della ruota esterna e la sua scivolata (punto 3, è il modello).

**Sterzo: 7 → 7**
- Cosa ho provato: tenuta, rilasci a 80, 100 e 120 km/h, slalom a 65, 70 e 75 km/h, «chiudere col gas» a 40 e 60 km/h, con gli aiuti e senza.
- Cosa va bene: senza gas, tutto identico.
- Cosa toglie punti: col gas a fondo a 40 km/h, in 1 s il muso chiude di +0,2° invece che di +5,1°. Restano i difetti della versione 2 (slalom a 70 km/h a 14,8°, rilascio oltre il limite col TC).
- Cosa servirebbe per un punto in più: come per la versione 2.

**Drift: 7 → 7**
- Cosa ho provato: 9 inneschi ciascuno, con gli aiuti di serie, con TC 0, con TC 0 e riflessi perfetti, senza aiuti, a 250 kW senza aiuti.
- Cosa va bene: con gli aiuti di serie è identico; mai testacoda.
- Cosa toglie punti: a 250 kW senza nessun aiuto scende da 3,33 a 2,78 s, il peggiore da 1,5 a 0,9 s. Con TC 0 perde 0,3 s: non si sente.
- Cosa servirebbe per un punto in più: niente che 0,35 possa dare; per il drift è meglio il differenziale più bloccato.

**Asperità: 7 → 7**
- Cosa ho provato: le 12 prove del protocollo. Identiche.
- Cosa va bene, cosa toglie punti, cosa servirebbe: come per la versione 2 (sul dosso a 120 km/h la pancia tocca).

## 5. Rispetto a un'auto vera
L'MX-5 di `auto_vera.md` ha il motore davanti: **non vale**. Il riferimento è la 964 Turbo, ma per il differenziale non ho né il bloccaggio vero né una misura del gas in curva. Tutto quello che segue è a memoria e riguarda solo il verso delle reazioni. Confronto il gioco con TC 0 e l'auto vera senza controllo trazione.

| Comportamento | Gioco, 0,40 → 0,35 | Auto vera (a memoria) | Più facile / uguale / più difficile | Cosa crea la differenza |
|---|---|---|---|---|
| Gas in curva lenta, TC 0 | da 35° a 14°, mai testacoda | motore dietro: tanta trazione; il turbo in seconda può far partire il retro, ma in modo graduale | 0,40 più difficile e più brusco; 0,35 più vicino | `diffL` e il modello della ruota esterna |
| Uscita di curva | a 100 km/h in 6,2 s → 4,1 s | esce forte, con la ruota interna che pattina un po' | 0,35 più vicino | `diffL` |
| Pedale | dall'80 al 100% di gas: da 8° a 35° (0,40), da 5° a 14° (0,35) | il retro cresce col pedale, senza scatti | 0,40 più brusco del vero | il modello (punto 3) |
| Chiudere col gas | in 1 s da +5° a 0° | motore dietro: col gas il muso tende ad allargare, il retro chiude solo al limite | 0,35 più vicino al vero, ma meno divertente | `diffL` |
| Drift a 250 kW senza aiuti | da 3,3 a 2,8 s tenuto | tenerlo è difficile | con 0,35 un po' più difficile | `diffL` |
| Tenuta, frenata, rilascio, asperità, bagnato | invariati | — | come per la versione 2 | — |

**Reazioni al contrario del vero:** nessuna. È solo troppo ripido il passaggio tra spinta e scivolata (punto 3).

**Scelte per Lorenzo:**
1. A 0,35 l'auto esce pulita dalle curve lente anche col TC spento, ma col gas chiude meno la curva. Preferisci un'auto che esce forte o una che si provoca col gas?
2. Se 0,35 ti sembra troppo «seduta», a metà strada c'è 0,37: nella stessa prova fa 20° ed esce a 59 km/h.
3. Il passaggio ripido tra spinta e scivolata (punto 3) lo vuoi segnalare a chi sviluppa la fisica? Riguarda tutte le auto a trazione posteriore, non solo la Porchetta.

## 6. Non va
1. **Modello: la ruota motrice esterna non pattina mai e scivola solo di lato, perché la spinta ha la precedenza sul grip laterale.** Per questo, col gas a fondo e TC 0, il traverso cresce in modo molto ripido con `diffL` (25° a 0,38, 35° a 0,40) e col pedale (a 0,40, dall'80 al 100% di gas, da 8° a 35°).
   Prova: `__c.gasInCurva(40,.6,{tc:0})` con `diffL` da 0,34 a 0,40, più la telemetria delle ruote dietro `S.tel.out[2..3].sc` e `.limite` (script `soglia.js` nel file delle prove).
   Causa: il meccanismo è verificato; che sia questo a renderla più ripida del vero è un'ipotesi. Nuovo: prima avevo visto solo il salto.
2. **Drift a 250 kW senza aiuti più corto** (da 3,33 a 2,78 s). Prova: `__c.driftMedio({tc:0,csAssist:0,spinGuard:0,esc:0,frenoSb:0,sbVel:100,kW:250})`. Nuovo, causato dallo 0,35.
3. **Aperti dalla versione 2, il differenziale non li tocca:** slalom a 70 km/h (14,8°); rilascio oltre il limite col TC (17,7° a 100 km/h col volante al 30%; TODO 49); a 120 km/h senza aiuti, col volante al 20%, +12,4°.

## 7. Proverei
1. **`diffL` 0,35**: tutti i numeri sopra. È quello che consiglio. Attenzione: `diffL` sta tra i parametri del motore dell'auto (`CARS.porchetta.set` in `js/parametri.js`), non tra le regolazioni dell'assetto di serie. Per metterlo di serie va cambiata l'auto: è un lavoro per Pininfecoladipatate.
2. **`diffL` 0,37**, misurato solo nel gas in curva: 20,0° [17,1..22,1], esce a 59 km/h, mai testacoda. È un compromesso, ma è già all'inizio del tratto ripido.
3. Nient'altro con le regolazioni: la ripidità sta nel modello (punto 6.1).

## 8. Cosa non ho potuto giudicare
- Le sensazioni: dopo la versione 2 non c'è una registrazione di Lorenzo. Lui tiene il gas a fondo il 40% del tempo, e il pedale tra l'80 e il 100% è proprio dove 0,40 e 0,35 si separano.
- L'uscita di curva è senza controsterzo del pilota: dei 3 testacoda su 9 a 0,40 senza aiuti, una persona qualcuno lo eviterebbe.
- Il «Retro progressivo» e gli altri modelli: ho provato solo la «Versione 3».
- Bagnato e terra, tranne la frenata sul bagnato e il drift sulla terra del protocollo (identici).
- Il valore vero del bloccaggio della 964 Turbo: non ce l'ho.

File: `2026-12-18_1230_porchetta-differenziale-035.json` (protocollo con gli aiuti di serie, `--contro` versione 2), `2026-12-18_1234_porchetta-differenziale-035_tc0.json` (protocollo con TC 0, `--contro` versione 2 con TC 0), `2026-12-18_1230_porchetta-differenziale-035_prove-mirate.txt` (prove mirate, con gli script).

---
*A margine.* 0,35 l'avevo detto io: 240 passi al secondo di precisione. Il drift a 250 kW più corto? Gomme fredde. E la ruota esterna che scivola di lato senza pattinare non me la sono inventata io: chiedete a chi ha scritto la fisica. Mah.

Guido Stig
