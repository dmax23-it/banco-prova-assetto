# Collaudo: «Retro progressivo» contro la Versione 3 e «Pulita». Guido Stig

17 dicembre 2026. Guida un pilota automatico con riflessi umani (0,15 s di ritardo); io leggo i numeri. Il divertimento lo giudica Lorenzo.
Numeri: `2026-12-17_1412_retro-progressivo.json` (protocollo) e `2026-12-17_1412_retro-progressivo_prove-mirate.txt` (prove mie).

## 1. Verdetto
**Funziona, ed è il migliore dei tre: lo sterzo resta quello della 3, il retro si provoca ancora, e si riprende molto meglio. Il pendolo di Pulita non c'è.**
**Non lo approverei così com'è: ha uno scalino a 18 km/h che fa girare l'auto da sola nei tornanti lenti. È un difetto nuovo, e la cura provata è semplice. Valore: 15.**

**Impostazioni.** Classica, trazione posteriore, circa 150 CV, asciutto, grip davanti/dietro 1,21/1,21. Diverso dal valore di serie: solo `sbVel` a 15 (di serie 100, spento).

| Aiuti | Protocollo | Prove «come Lorenzo» | «Senza aiuti» |
|---|---|---|---|
| ABS (antibloccaggio) | Classico | Classico | Classico |
| TC (controllo trazione) | 60%, priorità alla curva 100% | **0** | 0 |
| ESP (controllo stabilità) | 0 | 0 | 0 |
| Controsterzo assistito | 60% | 60% | 0 |
| Rete anti-testacoda | 100% da 32° | 100% da 32° | 0 |

- **Il retro progressivo è un aiuto anche lui.** Nelle mie prove «senza aiuti» l'ho lasciato acceso, per misurarlo. Nelle voci «senza nessun aiuto» del protocollo invece è spento.
- *Traverso* = di quanti gradi il muso punta fuori dalla direzione di marcia.
- Dove non scrivo altro, i numeri sono «come Lorenzo», con comandi a fondo o a zero.

**Cosa mi aspettavo:** retro più lento a partire e a tornare, stessa strada, muso un po' più pigro ad alta velocità. È successo. Lo scalino a 18 km/h non me lo aspettavo.

## 2. Cosa è cambiato

### Il retro si provoca ancora?
Auto in curva, poi la provocazione. Gradi girati dal muso nel secondo dopo: 3 → **Retro 15** → Pulita. Media di 12 prove, da 60 a 120 km/h.

| | Lunga | Catorcham | Classica |
|---|---|---|---|
| Via il gas | 40 → **39** → 29 | 41 → **40** → 35 | 31 → **31** → 28 |
| Colpo di freno | 21 → **23** → 20 | 29 → **30** → 28 | 19 → **20** → 21 |
| Gas a fondo | 50 → **43** → 29 | 64 → **48** → 39 | 31 → **31** → 24 |
| Freno a mano | 64 → **47** → 35 | 66 → **50** → 42 | 61 → **45** → 33 |
| Contro-colpo di 0,35 s e via il gas, dopo 1,4 s | 50 → **33** → 37 | 47 → **31** → 41 | 51 → **30** → 35 |

- **Gas via e freno: non si perde niente.**
- **Gas a fondo: −14% la Lunga, −25% la Catorcham. Freno a mano: circa −25%.**
- **Contro-colpo** (sterzare un attimo dall'altra parte per lanciare il peso): **−34/−41%. È la perdita più grossa**, e qui Pulita gira di più.
- **La strada però curva uguale:** la traiettoria chiude come con la 3, entro 2–3°. Quello che manca è muso di traverso, non curva.

### Si riprende meglio?
24 sbandate per auto (via il gas, gas, freno, freno a mano, 50–150 km/h), poi tutto comando opposto.

| 3 → **Retro 15** → Pulita | Lunga | Catorcham | Classica |
|---|---|---|---|
| Traverso massimo medio | 30 → **18** → 14° | 29 → **15** → 21° | 27 → **11** → 9° |
| Cambi di lato a sbandata | 2,6 → **0** → 3,0 | 0,3 → **0** → 2,5 | 1,0 → **0** → 0,9 |
| Testacoda senza aiuti | 7 → **0** → 0 | 6 → **0** → 0 | 6 → **0** → 0 |

- **Pendolo di Pulita** (freno a mano, poi tasto opposto tenuto, 70–130 km/h): **zero cambi di lato** su tutte e tre le auto, con aiuti di serie, come Lorenzo e senza aiuti. Pulita ne fa fino a 7.
- Tamponata che fa ruotare l'auto a 2 rad/s a 120 km/h: Classica 39 → 7° di traverso.
- **Bagnato e senza aiuti non basta:** la Lunga gira 7 volte su 24. Con la 3 erano 18.

### È filtrata?
- **Ruote davanti:** il comando dello sterzo non è toccato (letto nel codice). Le ruote non restano dritte.
- **Muso dopo una sterzata a fondo, 0,5 s / 1 s:**

| 3 → Retro 15 | 60–90 km/h | 120 km/h | 150 km/h | 180 km/h |
|---|---|---|---|---|
| Classica | Uguale | −6% / −9% | −12% / −17% | −18% / −27% |
| Lunga | Uguale | −2% / −4% | −8% / −12% | −12% / −17% |
| Catorcham | Uguale | −1% / 0 | −7% / −3% | −13% / −19% |

- Il primo decimo è identico. Lo spostamento di lato dopo un secondo cambia al massimo del 2%: **la strada è la stessa, il muso è più composto.**
- **Cambio di direzione secco:** il muso si gira nello stesso tempo, entro 0,03 s. Traverso massimo a 120 km/h, Classica 47 → 8°.
- **Slalom a fondo a 130 km/h:** ritardo 0,35 → 0,22 s Classica, 0,47 → 0,22 Lunga, 0,47 → 0,19 Catorcham. Risponde prima, perché non deve recuperare la sbandata precedente.
- **La coppia lavora spesso:** al 100% del ritmo è attiva il 18% del tempo sulla Classica, il 33% sulla Lunga, il 35% sulla Catorcham. Non è una rete d'emergenza: è parte della guida.

### Con le mani di Lorenzo
Ho ripreso la sua registrazione, tratti con la Versione 3, e ridato all'auto i suoi comandi per 2 secondi alla volta: 408 tratti. Rifatta con la 3, la posizione torna entro 0,14 m (Lunga) e 0,25 m (Catorcham) dopo un secondo: la prova è fedele.

| 3 → Retro 15 | Lunga | Catorcham |
|---|---|---|
| Tratti oltre 20° di traverso | 78 → **52** su 284 | 62 → **39** su 124 |
| Nei tratti in cui il retro parte: traverso massimo | 28,6 → **22,5°** | 36,1 → **28,3°** |
| Muso rispetto alla 3 dopo 0,5 s / 1 s, stessi tratti | −2,3° / −0,6° | −4,2° / −1,8° |
| Velocità massima con cui cambia il traverso | 58 → 39 °/s | 91 → 52 °/s |

**È la prova che conta di più:** coi suoi comandi l'auto gira quasi uguale e scappa di meno. Limite: lui reagiva alla 3, con l'auto nuova guiderebbe diverso.

### Giri con tasti e levetta
Stesso pilota per tutti, con mano pesante. Originale asciutto al 95% del ritmo (Porchetta e Generale all'85%), bagnato e Dossi e terra all'85%. Cinque auto, 150 prove per modello.

| | Versione 3 | **Retro 15** | Pulita |
|---|---|---|---|
| Giri validi | 21 su 60 | **149 su 200** | 80 su 154 |
| Testacoda | 106 | **5** | 48 |

Solo le 130 prove fatte anche con 10 e 20:

| | Versione 3 | 20 | **15** | 10 | Pulita |
|---|---|---|---|---|---|
| Levetta, giri validi | 17 su 40 | 66 su 91 | **84 su 91** | 91 su 100 | 39 su 67 |
| Tasti, giri validi | 1 su 6 | 30 su 79 | **43 su 82** | 40 su 81 | 33 su 65 |
| Da muso a retro o viceversa, al minuto | 19,8 | 10,5 | **7,8** | 5,8 | 0,3 |
| Testacoda | 97 | 4 | **5** | 0 | 46 |

- **Bagnato:** 6 su 15 → 30 su 48, 29 testacoda → 1.
- **Terra e dossi:** 6 su 15 → 63 su 75, 43 testacoda → 4.
- **Senza nessun altro aiuto** resta difficile: 0 su 3 → 4 su 21, 278 testacoda → 73.
- **Catorcham coi tasti sull'Originale: zero giri validi**, anche con Retro 15. Non esce dal problema, lo riduce: 9 testacoda → 0, 42 → 15 secondi fuori al minuto.
- I passaggi da sotto a sovrasterzo **calano del 60%, non spariscono**.

### Drift e limite
- Drift tenuto su 10 s: Classica 3,5 → 3,0 s, Lunga 5,7 → 6,0, Catorcham 3,7 → 5,9. Pulita 0,4 / 3,7 / 4,6.
- **Attenzione, quel numero conta anche angoli piccoli.** Chiedendo 25° l'auto si ferma a 14–19°, la 3 a 31–58°. Chiedendo 40° Lunga e Catorcham stanno oltre 15° per più di 9 s su 10. Il drift grande si fa, ma va cercato con decisione.
- Giro al 100%, aiuti di serie: Classica 32,95 → 32,95 s, Lunga 31,80 → 31,82.
- **Catorcham di serie al 100%: 29,42 s → esce**, 3 volte su 3, metro 290, a 80 km/h con l'auto dritta: allarga col muso. Al 99% passa. Con TC a zero regge fino al 101%, la 3 almeno fino al 103%.

## 3. Pagella
Classica, salvo dove scritto. Tra parentesi il voto della Versione 3.

**Giro pulito: 8 (8)**
- *Provato:* ritmo dal 90 al 110%, tre livelli di aiuti, cinque auto.
- *Va bene:* tempi uguali; traverso al 110% 11,6 → 9,4°.
- *Toglie punti:* la Catorcham di serie esce al 100%.
- *Per un punto in più:* Catorcham valida al 103% come prima.

**Frenata: 8 (8)**
- *Provato:* da 50 a 150 km/h, bagnato, senza ABS, staccata con sterzo a fondo.
- *Va bene:* 33,1 m da 100 km/h, uguale; frenando e sterzando gira 2–5° in più.
- *Toglie punti:* in curva senza ABS 9,8° di traverso, prima 10,2.
- *Per un punto in più:* restare sotto i 5° in quella prova.

**Accelerazione: 8 (8)**
- *Provato:* da fermo, gas a fondo in curva, con e senza aiuti.
- *Va bene:* 0–100 in 6,3 s, uguale; senza aiuti, gas a fondo in curva, testacoda della Catorcham 10 su 12 → 0.
- *Toglie punti:* col gas la Catorcham ruota il 25% in meno.
- *Per un punto in più:* stessa docilità perdendo meno del 15%.

**Sterzo: 7 (7)**
- *Provato:* sterzate da 10 a 180 km/h, cambi di direzione, slalom, riprese, i comandi di Lorenzo.
- *Va bene:* risposta iniziale identica; sbandate riprese senza pendolo.
- *Toglie punti:* lo scalino a 18 km/h; muso più lento oltre i 150.
- *Per un punto in più:* togliere lo scalino. **Da solo il recupero varrebbe 8: è lo scalino che lo tiene a 7.**

**Drift: 4 (4)**
- *Provato:* 9 inneschi per auto, angoli di 25 e 40°, terra, 250 kW, senza TC.
- *Va bene:* nessun testacoda su asfalto; Catorcham senza aiuti 4 su 9 → 0.
- *Toglie punti:* la Classica tiene 3,0 s e con poco angolo.
- *Per un punto in più:* Classica oltre 15° per almeno 4 s.

**Asperità: 7 (7)**
- *Provato:* protocollo completo; salto col comando tenuto a 70, 90 e 110 km/h.
- *Va bene:* tutto uguale; dopo il salto a 110 il traverso scende da 14 a 7°.
- *Toglie punti:* ruota scarica nel 64% delle cunette, come prima.
- *Per un punto in più:* meno ruota scarica sulle cunette.

## 4. Rispetto a un'auto vera
Contro Mazda MX-5. [CD] = Car and Driver, in `auto_vera.md`. Il resto è a memoria.

| Comportamento | Gioco, Retro 15 | Vero | Distanza | Cosa la crea |
|---|---|---|---|---|
| Tenuta | 1,24 g | 0,90 g [CD] | Più facile, +38% | Grip e mescola |
| Frenata da 100 | 33,1 m | Circa 38 m (calcolata da [CD]) | Più facile, −13% | Grip e mescola |
| Accelerazione | 0–100 in 6,3 s | 0–96,6 in 5,9 s [CD] | Simile | – |
| Via il gas in curva | Chiude 21% | Chiude un po' | Verso giusto | Freno motore |
| Gas in curva, senza altri aiuti | 8° di traverso in media, 60–120 km/h | Scivola poco | Simile | Potenza |
| Avviso prima di scivolare | Il retro parte con calma | Avvisa, parte con calma | **Più vicino al vero della 3** | `sbVel` |
| Contro-colpo | Quasi non lancia il retro | Lo lancia | **Più difficile provocarla** | `sbVel` |
| Drift | 3,0 s, poco angolo | Si innesca, costa fatica | Verso giusto | `sbVel`, barra anteriore |
| Asperità | Ruota scarica 64% | Quasi sempre a contatto | Più difficile | Ipotesi: gomma rigida |
| Bagnato, frenata da 100 | 44,3 m | Si allunga | Verso giusto | Grip del fondo |

**Al contrario del vero:** tra 18 e 35 km/h l'auto riceve una spinta che la fa girare più delle sue gomme. Questo è un errore, non una scelta.

**Scelte di Lorenzo**
1. Contro-colpo e freno a mano valgono meno: ti basta gas e freno per girarla?
2. Il retro progressivo è un aiuto: lo mettiamo tra quelli che il giocatore può spegnere? Io dico di sì.

## 5. Non va, dal più grave
1. **Scalino a 18 km/h. Nuovo.**
   - Sterzo a fondo, muso dopo 0,3 s: 8,4° a 17,9 km/h, **14,8° a 18,5**. Con la 3 8,4 e 8,5.
   - Passando la soglia a zigzag, il salto di accelerazione di rotazione in un solo passo è 610 °/s² contro 35.
   - L'effetto cala a 30 km/h (11,7 contro 8,7°) e a 60 non c'è più. Dovrebbe sembrare un'auto che scatta da sola in manovra e nei tornanti stretti.
   - **Causa verificata:** la coppia si accende di colpo a 5 m/s. A bassa velocità il traverso cambia in fretta anche solo girando il volante, senza che l'auto scivoli: la coppia lo scambia per una sbandata e spinge il muso dentro.
2. **Catorcham di serie fuori al 100%, metro 290. Nuovo.** Causa verificata in parte: con `sbVel` 20 passa, con 10 esce già al 99%. Con la coppia spenta sotto gli 8° di traverso passa anche a 15. Quindi è la coppia che frena l'inserimento.
3. **Mani ferme, l'auto resta di traverso più a lungo. Nuovo, piccolo.** Freno a mano a 70–130 km/h e poi niente: dritta in 2,6 s contro 1,8 (Classica), 2,8 contro 1,8 (Lunga). Parte però da 26–31° invece che da 42–46. Col controsterzo è il contrario: 0,7 s contro 1,1.
4. **Testacoda dopo il salto di Dossi e terra.** Catorcham e Lunga: tutti cominciano in volo, metri 126–130, a 149–175 km/h. In aria la coppia è spenta, ed è giusto così. Già aperto: anche la 3 si gira lì.
5. **Terra:** nel protocollo i testacoda in drift passano da 1 a 3 su 9. Rifatta con 12 inneschi per auto non si conferma: Classica 7 → 6, Lunga 5 → 4, Catorcham 7 → 4.

**Cercato e non trovato:** oscillazioni, scatti in corsa oltre i 35 km/h, problemi in retromarcia (gira un po' meno, 73 → 65°), inversione col freno a mano (arriva uguale o di più), da ferma sterzo e gas. Dopo l'urto col muro a 110 km/h e 35° la Classica va più di traverso, 39 → 62°, e si ferma quasi del tutto.

## 6. Proverei
1. **Accensione graduale: da niente a 30 km/h a piena a 50.** Non è un cursore, va scritta in `js/fisica.js`. Provata in una copia: a 18,5 km/h torna a 8,5°, la ripresa delle sbandate resta uguale, i giri pure, entro il margine. Non cura la Catorcham al 100%.
2. **`sbVel` 20 come seconda prova**, solo se a Lorenzo il 15 sembra spento sopra i 120 km/h.
3. **Da non fare: accenderla solo oltre 3–8° di traverso.** Provata: rimette a posto la Catorcham, ma il pendolo torna (Classica da 0 a 2,2 cambi di lato).

### Quale valore

| | 30 | 20 | **15** | 10 |
|---|---|---|---|---|
| Ripresa, traverso medio Lunga / Catorcham / Classica | 27/23/16° | 22/18/14° | **18/15/11°** | 13/11/8° |
| Muso a 1 s, 120 km/h, Classica, contro la 3 | Uguale | Uguale | **−9%** | −17% |
| Contro-colpo, muso Lunga (3 = 50°) | 44° | 37° | **33°** | 30° |
| Testacoda senza aiuti, asciutto, 5 auto, su 120 (3 = 28) | 8 | 1 | **0** | 0 |
| Catorcham di serie al 100% | Non provato | Passa | **Esce** | Esce |

**Tengo 15.** 10 comincia a essere filtrata e toglie ritmo. 30 cura poco. 20 è più vivo e più vicino alla 3, ma coi comandi grossolani regge meno: 96 giri validi su 170 contro 127 su 173.

## 7. Cosa non ho potuto giudicare
- Come si sente, e se a Lorenzo sembra filtrata: i numeri dicono di no sotto i 120 km/h, ma anche con Pulita i miei numeri erano buoni.
- Come cambierebbe la sua guida con quest'auto: la registrazione è fatta con la 3.
- I giri a comandi grossolani ballano parecchio: rifatte le stesse prove, anche 6 giri validi di differenza su 10. Contano le somme, non la singola riga.
- Gare con avversari, altre piste oltre a Originale e Dossi e terra, Corta, Due Cavilli e Merenders, vibrazione e suono.

Guido Stig
