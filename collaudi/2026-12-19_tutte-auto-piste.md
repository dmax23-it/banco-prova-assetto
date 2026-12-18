# Tutte le auto su tutte le piste: tempi e reazioni (Versione 9, notte del 18-19 dicembre 2026)

**Cosa:** le 10 auto sulle 14 piste, con il pilota simulato di Guido (`tests/collaudo.js`: reagisce con 0,15 s di ritardo e muove le mani in modo graduale), una volta col modello «Versione 3» e una col «Retro progressivo». In tutto 280 combinazioni più le prove sul piazzale. Numeri grezzi: `2026-12-18_tutte-auto-piste_versione3.json` e `2026-12-18_tutte-auto-piste_retro-progressivo.json`. Script: `tests/tutte_auto_piste.py`.

**Impostazioni (scritte nel diario prima di lanciare):** fisica della 7 (ruote con peso proprio, ammortizzatori a due vie), 90% della velocità consigliata, asciutto, assetto di fabbrica di ogni auto. Aiuti di serie: TC 60% anche in curva, ABS acceso, ESP spento, controsterzo 60%, rete anti-testacoda a 32°, freno in sbandata e limite di sterzo spenti. Tra i due giri cambia solo il modello di guida. Sul piazzale la prova «riprenderla» è fatta anche senza nessun aiuto. Niente casualità: rilanciando escono gli stessi numeri.

## In breve

1. **Il pilota simulato regge quasi tutto:** 254 combinazioni su 280 hanno giri validi. Tolto un caso, **nessuna auto esce sbandando**: il traverso massimo resta tra 4° e 31°.
2. **I giri annullati sono quasi tutti colpa del pilota simulato, non delle auto.** In 27 casi su 28 l'auto è dritta (traverso 0-5°) e **taglia la curva all'interno**: 0,5-0,9 m oltre l'asfalto e 2,3-4,2 m più dentro della traiettoria ideale. Il gioco annulla il giro perché ha quattro ruote sull'erba. Succede sempre negli stessi tre punti, in curve senza cordolo: **Guadi metro 810-830** (8 auto su 10), **Dune metri 3775-3807 e 1541** (5 auto), **Acqua Rossa metro 6322** (Orecchietta). Il pilota mira un punto lontano davanti a sé (circa 0,65 secondi di strada) e lì taglia. Le auto lente, come Classica, Lunga e Due Cavilli, ai Guadi non tagliano abbastanza da annullare.
   Un giocatore vero può fare lo stesso taglio: ai Guadi, al metro 812, un cordolo all'interno lo renderebbe legale e visibile. È una proposta per Edi, non fatta.
3. **L'unica uscita vera è la Porchetta in Parabolica con la «Versione 3»:** traverso 120°, 17,6 s fuori, un solo giro valido su 4. Col «Retro progressivo» gira pulita e il giro migliore scende da 90,5 a 82,2 s. È la stessa curva che Guido aveva già segnalato nel collaudo della 7.
4. **«Retro progressivo» contro «Versione 3»:** a questo ritmo (90%) i tempi sono uguali entro 1 s quasi ovunque. Cambia il modo di andare:
   - Corta: traverso massimo da 13-26° a 10-14°; nella prova «riprenderla» il retro parte nel 4% dei casi invece del 22%;
   - Catorcham ai Guadi da 22° a 12°;
   - Dieta alle Dune da 31° a 11°;
   - Generale alle Dune da 20° a 15°;
   - correzioni di volante al minuto un po' più basse per Corta e Porchetta.
   Per le altre auto è quasi identico, perché il pilota simulato a quel ritmo resta sotto il limite. È coerente con le tue registrazioni, dove il «Retro progressivo» dimezzava i passaggi bruschi: la differenza si vede quando si guida al limite, non al 90%.
5. **Classifica di velocità**, uguale su quasi tutte le piste: Orecchietta, Catorcham, Dieta, Lunga e Porchetta appaiate, Generale, Classica e Corta appaiate, Merenders, Due Cavilli. All'Originale vanno da 28,9 a 45,7 s.
6. **Sul piazzale** non ci sono sorprese, ma tre numeri da guardare:
   - Due Cavilli fa lo 0-100 in 28,7 s e arriva a 116 km/h (voluto?);
   - Merenders tiene solo 0,84 g;
   - Dieta e Lunga senza aiuti perdono il retro togliendo il gas in curva una volta su due (52%), Generale nel 48% dei casi.
   Nessuna auto si gira con gli aiuti di serie. Senza aiuti si girano solo Lunga e Generale, nel 4% dei casi.

**Limiti onesti:**
- È un pilota simulato, a ritmo fisso e sempre sulla stessa traiettoria. Non sostituisce le tue ore di guida.
- Con 2-5 giri per combinazione i tempi sono affidabili al decimo, perché la prova è ripetibile; le reazioni sono un indizio.
- **«Secondi fuori» ai Guadi (40-50 s) e a Vetro Nero (4-5 s) non sono uscite.** Il conto considera fuori ogni fondo che non sia asfalto, cordolo o terra, quindi anche l'acqua dei guadi e il ghiaccio. Nelle tabelle li ho lasciati, ma vanno letti così.
- Il bagnato non è provato.

## Giro migliore (secondi)

Tra parentesi con * il giro migliore quando il gioco li ha annullati tutti (quattro ruote oltre il bordo).

### Modello «Versione 3»

| Auto | originale | dossi | parabolica | bacino | onda | toscana | alzate | torture | scala | vetro | guadi | serpente | dune | acquarossa |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Classica | 35.7 | 44.7 | 94.2 | 109.5 | 72.4 | 156.7 | 90.7 | 98.8 | 64.8 | 71.7 | 85.5 | 62.0 | (135.8)* | 199.1 |
| Corta | 35.7 | 45.1 | 96.9 | 109.7 | 72.8 | 156.4 | 90.6 | 99.7 | 64.8 | 72.6 | (86.6)* | 62.0 | (135.8)* | 200.8 |
| Lunga | 34.2 | 42.0 | 82.2 | 98.8 | 66.4 | 139.4 | 82.4 | 90.5 | 59.2 | 65.9 | 79.0 | 58.1 | 121.4 | 177.5 |
| Due Cavilli | 45.7 | 55.9 | 130.9 | 150.0 | 95.8 | 215.1 | 125.9 | 131.5 | 89.3 | 93.2 | 114.9 | 77.6 | 180.8 | 283.4 |
| Merenders | 43.0 | 49.5 | 102.6 | 126.0 | 83.8 | 175.4 | 104.7 | 109.9 | 75.2 | 82.9 | (96.9)* | 70.3 | 151.7 | 228.9 |
| Catorcham | 31.9 | 40.8 | 77.5 | 88.2 | 59.5 | 126.8 | 73.9 | (85.6)* | 53.4 | 59.4 | (73.9)* | 53.3 | 107.3 | 158.1 |
| Porchetta | 35.0 | 42.8 | 90.5 | 99.5 | 67.4 | 139.2 | 82.9 | 90.8 | 59.9 | 66.6 | (80.0)* | 58.7 | 120.2 | 177.8 |
| Generale Lì | 37.6 | 45.5 | 89.0 | 108.9 | 73.4 | 151.6 | 90.8 | 97.6 | 65.2 | 72.5 | (86.5)* | 62.5 | 131.4 | 193.8 |
| Dieta | 34.5 | 40.8 | 83.6 | 96.8 | 65.5 | 136.4 | 80.9 | 87.5 | 58.7 | 65.1 | (77.1)* | 58.5 | (118.0)* | 172.9 |
| Orecchietta | 28.9 | 40.5 | 65.5 | 74.4 | 51.7 | 105.7 | 62.2 | 75.9 | 45.1 | 49.8 | (63.7)* | 45.9 | (92.8)* | (134.8)* |

### Modello «Retro progressivo»

| Auto | originale | dossi | parabolica | bacino | onda | toscana | alzate | torture | scala | vetro | guadi | serpente | dune | acquarossa |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Classica | 35.7 | 44.7 | 94.2 | 109.5 | 72.4 | 156.7 | 90.7 | 98.8 | 64.8 | 71.7 | 85.5 | 62.0 | (136.0)* | 199.4 |
| Corta | 35.6 | 45.1 | 96.9 | 109.5 | 72.7 | 156.6 | 90.5 | 99.6 | 64.8 | 71.5 | (86.1)* | 61.9 | (136.3)* | 199.7 |
| Lunga | 34.1 | 42.0 | 82.2 | 98.8 | 66.4 | 139.3 | 82.4 | 90.5 | 59.2 | 65.9 | 79.0 | 58.1 | 121.3 | 177.4 |
| Due Cavilli | 45.8 | 55.9 | 130.9 | 149.9 | 95.7 | 215.1 | 125.9 | 131.5 | 89.3 | 93.2 | 114.9 | 77.6 | 180.7 | 283.4 |
| Merenders | 43.0 | 49.5 | 102.6 | 126.0 | 83.8 | 175.4 | 104.7 | 109.9 | 75.2 | 82.9 | (96.9)* | 70.3 | 151.7 | 228.9 |
| Catorcham | 31.9 | 40.8 | 77.4 | 88.3 | 59.5 | 126.6 | 73.8 | (85.7)* | 53.4 | 59.6 | (73.7)* | 53.3 | 107.2 | 158.7 |
| Porchetta | 35.0 | 42.8 | 82.2 | 99.5 | 67.5 | 139.3 | 82.8 | 90.8 | 59.9 | 66.6 | (79.9)* | 59.4 | 120.2 | 177.9 |
| Generale Lì | 37.6 | 45.4 | 89.0 | 108.9 | 73.4 | 151.6 | 90.8 | 97.5 | 65.2 | 72.5 | (86.6)* | 62.5 | 131.4 | 193.8 |
| Dieta | 34.5 | 40.8 | 83.5 | 96.9 | 65.5 | 136.4 | 80.9 | 87.5 | 58.7 | 65.1 | (77.1)* | 58.5 | (117.7)* | 172.9 |
| Orecchietta | 28.9 | 40.5 | 65.4 | 74.4 | 51.7 | 105.4 | 62.2 | 75.5 | 45.1 | 49.8 | (63.6)* | 45.8 | (92.7)* | (134.7)* |

## Differenza di tempo, «Retro progressivo» contro «Versione 3» (secondi, + = più lento)

| Auto | originale | dossi | parabolica | bacino | onda | toscana | alzate | torture | scala | vetro | guadi | serpente | dune | acquarossa |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Classica | +0.0 | +0.0 | +0.0 | -0.0 | +0.0 | -0.0 | +0.0 | +0.0 | -0.0 | +0.0 | -0.0 | +0.0 | +0.3 | +0.3 |
| Corta | -0.1 | -0.0 | -0.1 | -0.2 | -0.1 | +0.2 | -0.0 | -0.1 | -0.0 | -1.0 | -0.5 | -0.2 | +0.5 | -1.1 |
| Lunga | -0.0 | +0.0 | +0.0 | +0.0 | +0.0 | -0.1 | +0.0 | -0.0 | -0.0 | +0.0 | +0.0 | +0.0 | -0.1 | -0.0 |
| Due Cavilli | +0.0 | +0.0 | +0.0 | -0.1 | -0.0 | -0.0 | -0.0 | +0.0 | +0.0 | -0.0 | +0.0 | +0.0 | -0.0 | -0.0 |
| Merenders | +0.0 | -0.0 | +0.0 | +0.0 | +0.0 | +0.0 | +0.0 | -0.0 | +0.0 | +0.0 | +0.0 | +0.0 | +0.0 | +0.0 |
| Catorcham | -0.0 | +0.0 | -0.0 | +0.0 | -0.0 | -0.1 | -0.1 | +0.0 | -0.0 | +0.2 | -0.2 | +0.0 | -0.1 | +0.7 |
| Porchetta | -0.0 | +0.0 | -8.2 | +0.0 | +0.0 | +0.0 | -0.1 | +0.0 | -0.0 | +0.0 | -0.0 | +0.7 | +0.0 | +0.1 |
| Generale Lì | +0.0 | -0.0 | +0.0 | +0.0 | +0.0 | +0.0 | +0.0 | -0.0 | +0.0 | +0.0 | +0.0 | +0.0 | -0.0 | +0.0 |
| Dieta | -0.0 | +0.0 | -0.1 | +0.0 | +0.0 | +0.0 | +0.0 | -0.0 | +0.0 | +0.0 | -0.0 | +0.0 | -0.2 | +0.0 |
| Orecchietta | -0.0 | +0.0 | -0.1 | +0.0 | +0.0 | -0.2 | -0.0 | -0.3 | +0.0 | +0.0 | -0.1 | -0.0 | -0.0 | -0.1 |

## Reazioni sul piazzale

| Auto | 0-100 s | vel. dopo 30 s | frenata 100-0 m | tenuta 60 g | tenuta 100 g | retro parte (aiuti di serie) | si gira (serie) | retro parte (senza aiuti) | si gira (senza) |
|---|---|---|---|---|---|---|---|---|---|
| **Versione 3** |||||||||| 
| Classica | 6.31 | 184 | 33.2 | 1.257 | 1.289 | 26% | 0% | 26% | 0% |
| Corta | 6.53 | 172 | 34.1 | 1.273 | 1.282 | 22% | 0% | 26% | 0% |
| Lunga | 4.8 | 243 | 32.7 | 1.299 | 1.342 | 33% | 0% | 52% | 4% |
| Due Cavilli | 28.69 | 116 | 49.6 | 0.914 | 0.919 | 0% | 0% | 0% | 0% |
| Merenders | 9.67 | 186 | 46.1 | 0.84 | 0.84 | 19% | 0% | 0% | 0% |
| Catorcham | 2.81 | 252 | 27.6 | 1.384 | 1.408 | 0% | 0% | 0% | 0% |
| Porchetta | 4.79 | 273 | 32.6 | 1.183 | 1.25 | 22% | 0% | 22% | 0% |
| Generale Lì | 6.08 | 204 | 39.8 | 1.028 | 1.043 | 30% | 0% | 48% | 4% |
| Dieta | 3.26 | 208 | 33.4 | 1.238 | 1.251 | 41% | 0% | 52% | 0% |
| Orecchietta | 2.76 | 310 | 23.4 | 1.708 | 1.853 | 0% | 0% | 0% | 0% |
| **Retro progressivo** |||||||||| 
| Classica | 6.31 | 184 | 33.2 | 1.257 | 1.289 | 26% | 0% | 26% | 0% |
| Corta | 6.53 | 172 | 34.1 | 1.273 | 1.282 | 4% | 0% | 26% | 0% |
| Lunga | 4.8 | 243 | 32.7 | 1.299 | 1.342 | 33% | 0% | 52% | 4% |
| Due Cavilli | 28.69 | 116 | 49.6 | 0.914 | 0.919 | 0% | 0% | 0% | 0% |
| Merenders | 9.67 | 186 | 46.1 | 0.84 | 0.84 | 19% | 0% | 0% | 0% |
| Catorcham | 2.81 | 252 | 27.6 | 1.384 | 1.408 | 0% | 0% | 0% | 0% |
| Porchetta | 4.79 | 273 | 32.6 | 1.183 | 1.25 | 22% | 0% | 22% | 0% |
| Generale Lì | 6.08 | 204 | 39.8 | 1.028 | 1.043 | 30% | 0% | 48% | 4% |
| Dieta | 3.26 | 208 | 33.4 | 1.238 | 1.251 | 41% | 0% | 52% | 0% |
| Orecchietta | 2.76 | 310 | 23.4 | 1.708 | 1.853 | 0% | 0% | 0% | 0% |

## Reazioni in pista: traverso massimo (gradi) e correzioni di volante al minuto

### «Versione 3»

| Auto | originale | dossi | parabolica | bacino | onda | toscana | alzate | torture | scala | vetro | guadi | serpente | dune | acquarossa |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Classica | 7° · 12 | 8° · 8 | 5° · 8 | 6° · 9 | 6° · 6 | 6° · 11 | 6° · 11 | 8° · 8 | 6° · 7 | 6° · 15 | 9° · 9 | 6° · 14 | 6° · 9 | 9° · 7 |
| Corta | 22° · 25 | 23° · 25 | 13° · 18 | 17° · 25 | 15° · 25 | 19° · 25 | 18° · 20 | 15° · 21 | 21° · 28 | 19° · 32 | 17° · 29 | 20° · 31 | 16° · 22 | 26° · 16 |
| Lunga | 9° · 11 | 7° · 17 | 5° · 9 | 6° · 7 | 5° · 6 | 5° · 7 | 8° · 9 | 8° · 9 | 5° · 8 | 7° · 9 | 8° · 9 | 8° · 10 | 5° · 8 | 7° · 6 |
| Due Cavilli | 10° · 11 | 10° · 7 | 13° · 3 | 14° · 5 | 11° · 5 | 11° · 4 | 10° · 5 | 12° · 4 | 11° · 5 | 11° · 6 | 9° · 6 | 6° · 4 | 10° · 4 | 12° · 4 |
| Merenders | 7° · 7 | 11° · 7 | 6° · 6 | 7° · 6 | 7° · 6 | 6° · 6 | 8° · 8 | 9° · 6 | 7° · 7 | 7° · 7 | 10° · 6 | 7° · 8 | 6° · 5 | 6° · 5 |
| Catorcham | 11° · 19 | 9° · 24 | 9° · 30 | 14° · 30 | 7° · 16 | 9° · 25 | 10° · 32 | 9° · 28 | 8° · 24 | 9° · 24 | 22° · 20 | 10° · 24 | 11° · 28 | 12° · 19 |
| Porchetta | 11° · 19 | 7° · 20 | 120° · 36 | 7° · 23 | 4° · 8 | 5° · 18 | 10° · 21 | 8° · 18 | 6° · 25 | 6° · 21 | 16° · 16 | 9° · 20 | 9° · 15 | 8° · 11 |
| Generale Lì | 7° · 10 | 11° · 10 | 6° · 9 | 8° · 8 | 8° · 7 | 8° · 7 | 8° · 8 | 9° · 7 | 7° · 7 | 8° · 10 | 11° · 10 | 8° · 10 | 20° · 9 | 8° · 6 |
| Dieta | 14° · 19 | 12° · 18 | 10° · 17 | 12° · 13 | 9° · 12 | 6° · 8 | 14° · 15 | 9° · 9 | 8° · 12 | 13° · 12 | 25° · 14 | 14° · 16 | 31° · 13 | 7° · 9 |
| Orecchietta | 13° · 20 | 11° · 14 | 8° · 19 | 11° · 13 | 8° · 18 | 7° · 16 | 12° · 15 | 16° · 18 | 7° · 18 | 11° · 18 | 10° · 18 | 12° · 17 | 7° · 21 | 8° · 13 |

### «Retro progressivo»

| Auto | originale | dossi | parabolica | bacino | onda | toscana | alzate | torture | scala | vetro | guadi | serpente | dune | acquarossa |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Classica | 7° · 12 | 8° · 7 | 6° · 8 | 6° · 9 | 6° · 6 | 6° · 10 | 6° · 9 | 8° · 8 | 6° · 7 | 6° · 8 | 9° · 7 | 6° · 12 | 6° · 9 | 8° · 6 |
| Corta | 13° · 15 | 14° · 22 | 10° · 15 | 13° · 21 | 11° · 17 | 13° · 23 | 13° · 18 | 12° · 19 | 14° · 21 | 13° · 24 | 12° · 23 | 14° · 24 | 12° · 18 | 12° · 14 |
| Lunga | 9° · 11 | 7° · 15 | 5° · 8 | 6° · 8 | 5° · 8 | 5° · 7 | 8° · 8 | 8° · 9 | 5° · 8 | 7° · 9 | 8° · 8 | 8° · 9 | 5° · 8 | 7° · 5 |
| Due Cavilli | 10° · 11 | 10° · 7 | 13° · 3 | 14° · 4 | 11° · 5 | 11° · 4 | 10° · 4 | 12° · 3 | 11° · 5 | 11° · 6 | 9° · 5 | 6° · 4 | 10° · 4 | 12° · 4 |
| Merenders | 7° · 7 | 11° · 7 | 6° · 6 | 7° · 6 | 7° · 6 | 6° · 6 | 8° · 8 | 9° · 5 | 7° · 7 | 7° · 7 | 10° · 6 | 7° · 8 | 6° · 5 | 6° · 5 |
| Catorcham | 11° · 17 | 9° · 22 | 7° · 32 | 10° · 29 | 7° · 17 | 7° · 23 | 10° · 29 | 8° · 32 | 7° · 26 | 9° · 22 | 12° · 18 | 10° · 24 | 7° · 26 | 9° · 17 |
| Porchetta | 8° · 17 | 7° · 21 | 7° · 42 | 6° · 20 | 4° · 12 | 5° · 17 | 7° · 16 | 8° · 18 | 6° · 20 | 6° · 17 | 13° · 15 | 8° · 20 | 7° · 17 | 7° · 11 |
| Generale Lì | 7° · 10 | 11° · 9 | 6° · 8 | 8° · 8 | 8° · 7 | 8° · 7 | 8° · 8 | 10° · 7 | 7° · 7 | 8° · 10 | 11° · 10 | 8° · 12 | 15° · 8 | 8° · 6 |
| Dieta | 14° · 17 | 12° · 17 | 8° · 16 | 12° · 12 | 9° · 10 | 6° · 9 | 14° · 13 | 9° · 9 | 8° · 12 | 13° · 10 | 17° · 12 | 14° · 14 | 11° · 12 | 7° · 9 |
| Orecchietta | 13° · 28 | 11° · 16 | 7° · 12 | 11° · 13 | 8° · 20 | 7° · 18 | 12° · 14 | 9° · 19 | 7° · 18 | 11° · 17 | 10° · 16 | 12° · 18 | 7° · 19 | 6° · 13 |

## Giri annullati: dove e perché

**«Versione 3»**

- Classica, dune: 3 giri annullati, primo al metro 3807 a 103 km/h, lato interno, 0.54 m oltre l'asfalto e 2.34 m oltre la traiettoria ideale, traverso 2°
- Corta, guadi: 3 giri annullati, primo al metro 824 a 94 km/h, lato interno, 0.81 m oltre l'asfalto e 3.05 m oltre la traiettoria ideale, traverso 2°
- Corta, dune: 3 giri annullati, primo al metro 3777 a 108 km/h, lato interno, 0.69 m oltre l'asfalto e 2.5 m oltre la traiettoria ideale, traverso 2°
- Merenders, guadi: 3 giri annullati, primo al metro 830 a 94 km/h, lato interno, 0.65 m oltre l'asfalto e 2.63 m oltre la traiettoria ideale, traverso 2°
- Catorcham, torture: 4 giri annullati, primo al metro 1249 a 76 km/h, lato interno, 0.87 m oltre l'asfalto e 2.67 m oltre la traiettoria ideale, traverso 0°
- Catorcham, guadi: 4 giri annullati, primo al metro 810 a 98 km/h, lato interno, 0.67 m oltre l'asfalto e 4.12 m oltre la traiettoria ideale, traverso 1°
- Porchetta, parabolica: 3 giri annullati, primo al metro 3834 a 83 km/h, lato esterno, 1.08 m oltre l'asfalto e 12.62 m oltre la traiettoria ideale, traverso 66°
- Porchetta, guadi: 3 giri annullati, primo al metro 812 a 105 km/h, lato interno, 0.61 m oltre l'asfalto e 3.83 m oltre la traiettoria ideale, traverso 3°
- Generale Lì, guadi: 3 giri annullati, primo al metro 812 a 97 km/h, lato interno, 0.82 m oltre l'asfalto e 4.04 m oltre la traiettoria ideale, traverso 5°
- Dieta, guadi: 4 giri annullati, primo al metro 818 a 121 km/h, lato interno, 0.82 m oltre l'asfalto e 3.47 m oltre la traiettoria ideale, traverso 2°
- Dieta, dune: 4 giri annullati, primo al metro 1541 a 171 km/h, lato interno, 0.73 m oltre l'asfalto e 2.53 m oltre la traiettoria ideale, traverso 3°
- Orecchietta, guadi: 4 giri annullati, primo al metro 811 a 105 km/h, lato interno, 0.82 m oltre l'asfalto e 4.15 m oltre la traiettoria ideale, traverso 3°
- Orecchietta, dune: 4 giri annullati, primo al metro 3806 a 163 km/h, lato interno, 0.73 m oltre l'asfalto e 2.53 m oltre la traiettoria ideale, traverso 5°
- Orecchietta, acquarossa: 3 giri annullati, primo al metro 6322 a 215 km/h, lato interno, 0.71 m oltre l'asfalto e 2.52 m oltre la traiettoria ideale, traverso 1°

**«Retro progressivo»**

- Classica, dune: 3 giri annullati, primo al metro 3807 a 103 km/h, lato interno, 0.54 m oltre l'asfalto e 2.34 m oltre la traiettoria ideale, traverso 2°
- Corta, guadi: 3 giri annullati, primo al metro 824 a 95 km/h, lato interno, 0.78 m oltre l'asfalto e 3.03 m oltre la traiettoria ideale, traverso 2°
- Corta, dune: 3 giri annullati, primo al metro 3775 a 110 km/h, lato interno, 0.67 m oltre l'asfalto e 2.48 m oltre la traiettoria ideale, traverso 2°
- Merenders, guadi: 3 giri annullati, primo al metro 830 a 94 km/h, lato interno, 0.65 m oltre l'asfalto e 2.63 m oltre la traiettoria ideale, traverso 2°
- Catorcham, toscana: 1 giri annullati, primo al metro 4549 a 84 km/h, lato interno, 0.48 m oltre l'asfalto e 2.28 m oltre la traiettoria ideale, traverso 3°
- Catorcham, torture: 4 giri annullati, primo al metro 1251 a 75 km/h, lato interno, 0.89 m oltre l'asfalto e 2.69 m oltre la traiettoria ideale, traverso 0°
- Catorcham, guadi: 4 giri annullati, primo al metro 811 a 97 km/h, lato interno, 0.78 m oltre l'asfalto e 4.11 m oltre la traiettoria ideale, traverso 2°
- Porchetta, guadi: 3 giri annullati, primo al metro 812 a 104 km/h, lato interno, 0.61 m oltre l'asfalto e 3.84 m oltre la traiettoria ideale, traverso 3°
- Generale Lì, guadi: 3 giri annullati, primo al metro 812 a 97 km/h, lato interno, 0.82 m oltre l'asfalto e 4.04 m oltre la traiettoria ideale, traverso 5°
- Dieta, guadi: 4 giri annullati, primo al metro 819 a 121 km/h, lato interno, 0.85 m oltre l'asfalto e 3.42 m oltre la traiettoria ideale, traverso 3°
- Dieta, dune: 4 giri annullati, primo al metro 1546 a 170 km/h, lato interno, 0.72 m oltre l'asfalto e 2.54 m oltre la traiettoria ideale, traverso 2°
- Orecchietta, guadi: 4 giri annullati, primo al metro 811 a 105 km/h, lato interno, 0.85 m oltre l'asfalto e 4.18 m oltre la traiettoria ideale, traverso 3°
- Orecchietta, dune: 4 giri annullati, primo al metro 3782 a 171 km/h, lato interno, 0.66 m oltre l'asfalto e 2.47 m oltre la traiettoria ideale, traverso 2°
- Orecchietta, acquarossa: 3 giri annullati, primo al metro 6325 a 217 km/h, lato interno, 0.72 m oltre l'asfalto e 2.53 m oltre la traiettoria ideale, traverso 1°

