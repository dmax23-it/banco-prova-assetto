# Porchetta Turbo: differenziale 0,37 di serie (Versione 13, collaudo di conferma)

18 dicembre 2026 · Guido Stig · commit 240ec39. Confronto con 0,35 (collaudo 12:30) e con la versione 2 a 0,40 (12:13). Le prove mirate rimisurano 0,40, 0,37 e 0,35 sullo stesso codice.

## 1. Verdetto
**Funziona, ed è proprio una via di mezzo.** Con il controllo trazione spento, il gas a fondo nelle curve lente mette l'auto di traverso di 20° (0,40: 35°; 0,35: 14°). Esce a 59 km/h (0,40: 48; 0,35: 71) e mai in testacoda. Col muso chiude ancora un po' la curva: +2,0° in un secondo (0,40: +5,1°; 0,35: +0,2°).
Con gli aiuti di serie non cambia niente. Rilascio, slalom, frenate e giri restano identici. **La carrozzeria nuova della 13 non tocca la guida: zero differenze.**

**Impostazioni.** Porchetta Turbo, 1550 kg, motore dietro, trazione posteriore, motore di serie (0-100 in 4,8 s). Asciutto. Modello «Versione 3»: grip 1,21 davanti e 1,452 dietro (1,21 × gomme larghe 1,2). Assetto di serie versione 2: barra dietro 22000, freni 55% davanti, camber davanti −2,4°, convergenza dietro 0,05°. **Differenziale 0,37 di serie.**
Aiuti: ABS acceso · controllo trazione (TC) 0,6 con priorità alla curva 1 · stabilità (ESP) 0 · controsterzo assistito 0,6 · rete anti-testacoda accesa a 32° · steerRate 2,2.
Niente valori messi a mano: i parametri della prova li ho presi dai file del gioco (auto + assetto di serie). Rispetto al collaudo delle 12:30 cambia solo `diffL`. Variante: tutto uguale con TC 0. Alcune prove sono «senza nessun aiuto» (TC, controsterzo, rete ed ESP spenti), altre a 220, 250 o 280 kW: lo scrivo ogni volta.

*Differenziale*: il pezzo che divide la spinta del motore tra le due ruote dietro. Il *bloccaggio* (`diffL`) dice quanta spinta può spostare verso la ruota che tiene. A 0,37, in curva, la ruota esterna riceve fino al 68,5% della spinta.

**Cosa mi aspettavo:** numeri a metà tra 0,40 e 0,35, ma più vicini allo 0,35. Il tratto ripido della curva comincia verso 0,38, e lo 0,37 ci sta appena sotto. **È andata così.**

## 2. Cosa è cambiato
Dove scrivo [min..max], il numero è la media di 9 prove, con velocità ±2 km/h e volante ±2%. *Traverso*: quanto l'auto va di lato rispetto a dove punta.

| Prova (40 km/h, curva lenta) | 0,40 (versione 2) | **0,37 (di serie)** | 0,35 |
|---|---|---|---|
| Gas a fondo, volante 60%, TC 0: traverso | 35,1° [34..36] | **20,0° [17..22]** | 14,0° [11..16] |
| idem: km/h dopo 3 s | 48 | **59** [56..63] | 71 |
| Gas a fondo, senza nessun aiuto: traverso | 27,3° | **17,0° [15..18,5]** | 13,2° |
| idem: km/h dopo 3 s | 52 | **69** | 71 |
| Volante a fondo, TC 0: traverso | 21,7° [15..30] | **11,4° [9..14]** | 8,1° |
| Uscita fino a 100 km/h, TC 0 (volante 60%) | 6,2 s [5,5..6,7] | **4,7 s [4,0..5,5]** | 4,1 s |
| idem, traverso massimo | 31° | **16°** | 11° |
| Uscita senza nessun aiuto: testacoda o mai a 100 | 6 su 9 | **0 su 9, 5,5 s [5,0..6,0]** | 0 su 9, 4,8 s |
| Curva chiusa col gas, TC 0: muso in più dopo 0,5 s | +3,8° | **+3,4°** | +3,0° |
| idem, dopo 1 s | +5,1° | **+2,0° [0,8..3,2]** | +0,2° |
| idem, senza nessun aiuto, dopo 1 s | +4,9° | **+1,9°** | +0,1° |
| Pedale 80 / 90 / 100%, TC 0 (prova singola) | 8,4 / 18,7 / 35,2° | **6,2 / 10,8 / 20,4°** | 5,1 / 7,5 / 14,4° |
| Gas a fondo a 220 / 250 / 280 kW, TC 0 (prova singola) | 26 / 38 / 43° | **14 / 30 / 41,5°** | 10 / 21 / 40° |
| Gas a fondo a 60 km/h, volante 30%, TC 0 | 11,2° | **9,5°** | 8,7° |
| Drift con TC 0 (media di 9) | 2,69 s | **2,52 s** | 2,37 s |
| **Drift a 250 kW senza nessun aiuto** (media di 9, ±0,05) | 3,33 s, peggiore 1,5 | **2,93 s, peggiore 1,0** | 2,78 s, peggiore 0,9 |

Cosa sentirebbe chi guida, dai numeri:
- **Col TC spento, il gas a fondo in seconda fa scodare il retro di 15-20° invece di 35°.** Si tiene col pedale, e l'auto continua ad accelerare.
- **Il pedale torna più dosabile.** Dall'80 al 100% di gas il traverso passa da 6° a 20° (0,40: da 8° a 35°). L'ultimo 10% conta ancora molto, ma la metà di prima.
- **Col gas si chiude ancora la curva.** Dopo un secondo resta +2° di muso, quasi metà di quanto dava lo 0,40; lo 0,35 non ne lascia niente.
- Il drift a 250 kW senza aiuti dura 0,4 s in meno rispetto a 0,40. È al confine di quello che si sente.

**Identici a 0,40 e a 0,35** (rimisurati qui): 0-100 da fermo 4,79 s, frenata da 100 km/h 33,1 m, sottosterzo a 100 km/h 2,9°, rilascio del gas a 80, 100 e 120 km/h con e senza aiuti (a 100 km/h col volante al 30%, col TC: +17,7°), slalom a 65, 70 e 75 km/h (a 70: 14,8°), «riprenderla» (con gli aiuti di serie parte 38 volte su 100, mai testacoda; senza aiuti parte 56 volte e si gira 16-18, dentro il margine), asperità, gas a fondo in curva con gli aiuti di serie (3,2°).

**Giri** (pilota simulato):

| | 0,40 | 0,37 | 0,35 |
|---|---|---|---|
| Originale al 90% | 3/3, 34,94 s | 3/3, 34,94 s | 3/3, 34,94 s |
| Originale al 90%, TC 0 | 3/3, 34,91 s | 3/3, 34,92 s | 3/3, 34,92 s |
| Bacino al 100% | 2/2, 95,69 s | 2/2, 95,64 s | 2/2, 95,55 s |
| Bacino al 100%, TC 0 | 0/2, 1,4 s fuori | 0/2, 1,2 s fuori | 0/2, 1,1 s fuori |
| Parabolica al 90% (protocollo) | 1 valido su 3, 9 s fuori | 3 su 3, 0 s fuori | 1 su 3, 11 s fuori |
| Parabolica al 90%, TC 0 (protocollo) | 0 validi, 210 s fuori | 2 validi, 23 s fuori | 1 valido, 29 s fuori |
| Al limite senza nessun aiuto | 0/2, si gira | 0/2, si gira | 0/2, si gira |

**La Parabolica non la conto:** il margine è ±57 s fuori pista con TC 0, e il traverso massimo balla di ±42°. Sulla stessa pista, una variazione che nessuno sentirebbe cambia l'esito.

**Carrozzeria della 13.** Ho rifatto il protocollo completo con 0,35 sul codice di oggi, contro il collaudo delle 12:30: **0 misure cambiate.** Nel codice la fisica usa solo la larghezza dell'auto, e quella non è cambiata; è cambiato solo il disegno (`sopra`).

## 3. Pagella (0,35 → 0,37; tra parentesi lo 0,40)
**Giro pulito: 7 → 7** (7)
- Cosa ho provato: protocollo con gli aiuti di serie e con TC 0; Originale al 90% e Bacino al 100%, con TC 0,6 e TC 0.
- Cosa va bene: tempi identici entro 0,1 s con tutti e tre i valori.
- Cosa toglie punti: come prima, al limite senza aiuti si gira; la Parabolica cambia esito da una prova all'altra.
- Cosa servirebbe per un punto in più: non dipende dal differenziale.

**Frenata: 8 → 8** (8)
- Cosa ho provato: protocollo e prova mirata da 100 km/h: 33,1 m con tutti e tre.
- Cosa va bene: identica.
- Cosa toglie punti: come nella versione 2, senza ABS.
- Cosa servirebbe per un punto in più: niente che il differenziale possa dare.

**Accelerazione: 7 → 7** (6)
- Cosa ho provato: da fermo; gas a fondo in curva a 40 e 60 km/h, 9 varianti, con gli aiuti di serie, con TC 0 e senza aiuti; uscita fino a 100 km/h; pedale dal 70 al 100%; 220, 250 e 280 kW.
- Cosa va bene: con TC 0 il traverso è 20° invece di 35°, mai testacoda; senza aiuti esce sempre, a 100 in 5,5 s.
- Cosa toglie punti: con TC 0 esce mezzo secondo dopo lo 0,35 (4,7 contro 4,1 s) e con più traverso (16° contro 11°). A 250 kW torna a 30°.
- Cosa servirebbe per un punto in più: un passaggio più graduale tra la spinta della ruota esterna e la sua scivolata (difetto del modello, punto 5).

**Sterzo: 7 → 7** (7)
- Cosa ho provato: tenuta, rilasci a 80, 100 e 120 km/h, slalom a 65, 70 e 75 km/h, curva chiusa col gas a 40 km/h, con gli aiuti e senza.
- Cosa va bene: senza gas tutto identico; col gas a fondo il muso chiude ancora (+2,0° in 1 s) invece di perdere tutto come a 0,35.
- Cosa toglie punti: restano i difetti della versione 2 (slalom a 70 km/h a 14,8°, rilascio oltre il limite col TC).
- Cosa servirebbe per un punto in più: come per la versione 2.

**Drift: 7 → 7** (7)
- Cosa ho provato: 9 inneschi ciascuno, con gli aiuti di serie, con TC 0, con TC 0 e riflessi perfetti, a 250 kW con TC 0 e senza aiuti.
- Cosa va bene: mai testacoda; con gli aiuti di serie identico.
- Cosa toglie punti: a 250 kW senza aiuti 2,93 s invece di 3,33 (0,40), il peggiore da 1,5 a 1,0 s.
- Cosa servirebbe per un punto in più: per il drift conviene un differenziale più bloccato. Qui si sceglie: o il drift, o l'uscita pulita.

**Asperità: 7 → 7** (7)
- Cosa ho provato: le 12 prove del protocollo. Identiche.
- Il resto: come per la versione 2 (sul dosso a 120 km/h la pancia tocca).

## 4. Rispetto a un'auto vera
L'MX-5 di `auto_vera.md` ha il motore davanti: **non vale**. Il riferimento è la 964 Turbo, ma non ho né il suo bloccaggio vero né una misura del gas in curva. Tutto è **a memoria** e riguarda solo il verso delle reazioni. Confronto ad armi pari: gioco con TC 0, auto vera senza controllo trazione.

| Comportamento | Gioco a 0,37 | Auto vera (a memoria) | Più facile / uguale / più difficile | Cosa crea la differenza |
|---|---|---|---|---|
| Gas in curva lenta, TC 0 | 20° di traverso, esce a 59 km/h, mai testacoda | il turbo in seconda può far partire il retro, ma in modo graduale | un po' più brusco del vero (ipotesi) | `diffL` e il modello della ruota esterna |
| Pedale | dall'80 al 100%: da 6° a 20° | il retro cresce col pedale, senza scatti | ancora un po' ripido | il modello (punto 5) |
| Curva chiusa col gas | +2° di muso in 1 s | motore dietro: col gas il muso tende ad allargare | più giocosa del vero | `diffL` |
| Uscita di curva | a 100 in 4,7 s | esce forte, con l'interna che pattina un po' | uguale come verso | `diffL` |
| Drift a 250 kW senza aiuti | 2,9 s tenuto | difficile da tenere | uguale come verso | `diffL` |
| Tenuta, frenata, rilascio, asperità, bagnato | invariati | — | come per la versione 2 | — |

**Reazioni al contrario del vero:** nessuna.

**Scelte per Lorenzo:**
1. Lo 0,37 è la via di mezzo che volevi: provala col TC a zero, come guidi di solito, e di' se il retro col gas a fondo ti sembra giusto, troppo o troppo poco.
2. Il passaggio ripido tra spinta e scivolata (punto 5) va segnalato a chi sviluppa la fisica? Riguarda tutte le auto a trazione posteriore.

## 5. Non va
1. **Modello, aperto dal collaudo delle 12:30: la ruota motrice esterna non pattina mai e scivola solo di lato.** Per questo l'ultimo 10% di pedale vale ancora quasi il doppio del traverso (da 10,8° a 20,4° a 0,37), e a 250 kW il traverso torna a 30°.
   Prove: `pedale_40_st60_tc0` e `potenza_40_st60_tc0` nel file delle prove mirate. Causa: meccanismo verificato il 18 dicembre alle 12:30 (`js/fisica.js`, la spinta ha la precedenza sulla tenuta laterale). Che sia lui a rendere il passaggio più ripido del vero resta un'**ipotesi**.
2. **Drift a 250 kW senza aiuti più corto che a 0,40** (da 3,33 a 2,93 s). Prova: `__c.driftMedio({tc:0,csAssist:0,spinGuard:0,esc:0,frenoSb:0,sbVel:100,kW:250})`. È il prezzo dello 0,37, minore che con lo 0,35.
3. **Aperti dalla versione 2, il differenziale non li tocca:** slalom a 70 km/h (14,8°); rilascio oltre il limite col TC (17,7° a 100 km/h col volante al 30%; TODO 49); a 120 km/h senza aiuti, col volante al 20%, +12,4°.

## 6. Proverei
Niente di nuovo da provare con le regolazioni: il valore lo ha scelto Lorenzo, i numeri sono quelli previsti. Il prossimo passo è il suo giro, registrato, col TC a zero: tra 80 e 100% di pedale è proprio la zona dove 0,37 si distingue da 0,40 e 0,35.

## 7. Cosa non ho potuto giudicare
- Le sensazioni: manca una registrazione di Lorenzo con lo 0,37.
- L'uscita di curva è senza controsterzo del pilota simulato: una persona riprenderebbe qualche traverso in più.
- Gli altri modelli di guida, «Retro progressivo» compreso: ho provato solo la «Versione 3».
- Bagnato e terra, tranne la frenata sul bagnato e il drift sulla terra del protocollo (identici).

File: `2026-12-18_1302_porchetta-differenziale-037.json` (protocollo con gli aiuti di serie, `--contro` 0,35), `2026-12-18_1256_porchetta-differenziale-037_tc0.json` (protocollo con TC 0, `--contro` 0,35 con TC 0), `2026-12-18_1256_porchetta-differenziale-037_controllo-carrozzeria-035.json` (0,35 sul codice della 13: identico), `2026-12-18_1302_porchetta-differenziale-037_prove-mirate.txt` (prove mirate con 0,40 / 0,37 / 0,35 e gli script).

---
*A margine.* Lo 0,37 era il mio secondo consiglio, e il secondo di Guido Stig vale il primo di chiunque altro. Il drift più corto? Gomme fredde, e quella curva del piazzale l'ha disegnata Edi. Ora tocca al controller di Lorenzo: se si gira, sappiamo di chi è la colpa. Mah.

Guido Stig
