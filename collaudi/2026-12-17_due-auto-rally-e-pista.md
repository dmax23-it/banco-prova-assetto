# Dieta Integrale e Orecchietta: vero contro gioco

17 dicembre 2026. Auto di fabbrica, misure a passo fisso. Le prestazioni e i giri della prima tabella si rifanno con `tests/auto_nuove.py dieta` e `orecchia`; terra, ali e altezza da terra sono prove scritte apposta, non salvate nei test.
**Aiuti, quelli di serie:** trazione 60% con priorità alla curva 100%, ABS classico, ESP spento, controsterzo assistito 60%, rete anti-testacoda 100% da 32°, sterzo a 2,2 rad/s, asciutto.
«Senza aiuti» = trazione, ESP, controsterzo e rete a zero; l'ABS resta.

## Vero contro gioco

| | Dieta Integrale (Delta HF integrale gruppo A, 1992) | Orecchietta (Oreca 07, prototipo LMP2, 2017-2020) |
|---|---|---|
| Massa vera → gioco | 1100 → 1250 kg (due persone, stima 150) | 930 → 1010 kg (pilota, stima 80) |
| Potenza vera → gioco | 330 CV dichiarati, «quasi 400» di fatto → 383 | 603 → 620 CV |
| Coppia vera → gioco | 535 → 535 N·m a 4000 giri | 556 → 556 N·m |
| Passo vero → gioco | 2,48 → 2,5 m | 3,005 → 3,0 m |
| Carreggiata vera → gioco | 1,575 / 1,565 → 1,57 m | 1,570 / 1,550 → 1,56 m |
| Trazione | integrale, 47% davanti | posteriore |
| Carico aerodinamico a 200 km/h | vero non trovato → 44 kg (stima) | 622 kg (LMP2 generica 2011, alto carico) → 617 kg |
| 0-100 vero → gioco | gruppo A non trovato (stradale 5,7 s) → 3,26 s | 2,8 s da 0 a 60 mph (fonte debole) → 2,75 s |
| Velocità massima vera → gioco | ~245 (versione 1989) → 208 km/h | 323-330 → 310 km/h |
| Frenata 100-0 / 200-0 nel gioco (vera non trovata) | 33,2 / 124 m | 23,4 / 78 m |
| Tenuta laterale nel gioco a 60 / 100 / 150 | 1,23 / 1,25 / 1,26 g | 1,70 / 1,85 / 2,06 g |
| Rollio al limite | 3,5° | 1,1° |
| Retro provocato apposta: parte / testacoda | 26 / 0% | 0 / 0% |
| Lo stesso senza aiuti | 33 / 0% | 0 / 0% |
| Dosso a 100 km/h: altezza, impatto | 0,64 m, 4,0 m/s | 0,50 m, 3,6 m/s |

Le gomme del gioco tengono circa una volta e mezza quelle vere: frenate e tenuta servono a confrontare le auto tra loro.

## Giri, coi due modelli di guida

Pilota automatico, ritmo 85% sull'Originale e 90% sulle altre. Tra parentesi i giri validi.

| | Originale | Dossi | Parabolica |
|---|---|---|---|
| Dieta, Versione 3 | 35,55 s (3/3) | 37,31 (3/3) | 82,10 (3/3) |
| Dieta, Retro progressivo | 35,55 (3/3) | 37,28 (3/3) | 82,05 (3/3) |
| Orecchietta, Versione 3 | 29,36 (4/4) | 31,91 (4/4) | **65,16 (2/4)**; con la mano calma 61,16 (5/5) |
| Orecchietta, Retro progressivo | 29,33 (4/4) | 31,92 (4/4) | 61,00 (5/5) |

**Mano calma.** Il pilota simulato corregge il volante della stessa quantità a ogni velocità. Verso i 300 km/h è troppo e l'auto serpeggia (non la Lunga resa altrettanto veloce: verifica di Guido Stig, `2026-12-17_1845_rally-e-pista.md`). La mano calma riduce la correzione sopra i 160 km/h.
`auto_nuove.py` la usa solo per l'Orecchietta: il suo «A POSTO» sulla Parabolica vale con quella mano, non con quella normale.

0-100, massima, frenate e tenuta sono uguali nei due modelli. Al 95% del ritmo sull'Originale l'Orecchietta non chiude giri validi (0 su 3): salta sul dosso tra i metri 380 e 430, come la Porchetta.

## Dieta sulla terra

| | Tenuta terra / asfalto | 0-60 sulla terra | Giro Dossi, ritmo 95% |
|---|---|---|---|
| **Dieta** | 1,17 / 1,20 g | 1,75 s | 36,38 s |
| Orecchietta | 0,89 / 1,58 | 3,16 | 31,08 |
| Catorcham | 0,96 / 1,31 | 2,78 | 34,67 |
| Porchetta | 0,90 / 1,16 | 2,76 | 37,63 |
| Classica | 0,95 / 1,19 | 4,12 | 40,07 |
| Generale | 0,85 / 0,99 | 3,94 | 41,73 |
| Merenders | 0,82 / 0,84 | 4,60 | 45,75 |

## Orecchietta: cosa fanno le ali

| Ali davanti / dietro | Minimo 0 / 0 | Fabbrica 0,84 / 1,12 | Massimo sensato 1,38 / 1,82 | Fondo corsa 3 / 3 |
|---|---|---|---|---|
| 0-100 | 2,83 s | 2,75 | 2,71 | 2,65 |
| Velocità dopo 30 s | 311 km/h | 310 | 285 | 245 |
| Frenata da 100 / da 200 | 24,8 / 95,4 m | 23,4 / 78,0 | 22,6 / 71,6 | 21,2 / 64,5 |
| Tenuta a 60 / 100 / 150 / 200 | 1,64 / 1,68 / 1,69 / 1,69 g | 1,70 / 1,85 / 2,06 / 2,31 | 1,74 / 1,95 / 2,26 / 2,61 | 1,85 / 2,23 / 2,76 / 3,10 |
| Scocca più bassa a 100 / 200 / 300 km/h | 0 / 0 / 0 mm | 4 / 17 / 39 | 7 / 28 / 54 | 13 / 51 / 64 |
| Originale / Dossi (Versione 3) | 31,49 / 33,78 s | 29,36 / 31,91 | 28,07 / 30,95 | 26,07 / 29,61 |
| Parabolica, mano calma (Versione 3) | 65,47 s | 61,16 | 61,95 | 65,19 |
| Parabolica, mano normale: giri validi (Versione 3) | 4/4 | 2/4 | **0/4** | 0/4 |
| Parabolica, mano normale (Retro progressivo) | 65,25 s (4/4) | 61,00 (5/5) | 62,08 (5/5) | non misurato |
| Tempo con la pancia a terra: Originale / Dossi / Parabolica | 0,05 / 0,19 / 0,02% | 0,08 / 0,29 / 0% | 0,09 / 0,31 / 0,02% | 0,27 / 0,44 / 0,11% |
| Tempo con una gomma al tetto di carico, Parabolica | 4,9% | 13,9% | 17,5% | 33,7% |

Altezza da terra da ferma 80 mm: in piano la pancia non tocca in nessuna delle quattro regolazioni; in pista tocca per attimi.
Il «massimo sensato» viene dal carico di un prototipo del 1990 (circa 3,2 N per (m/s)²). Oltre, le gomme passano più tempo al loro tetto di carico: l'ala continua a frenare l'auto ma dà sempre meno tenuta.

## Scelte e cose che non tornano

- **Dieta, velocità massima 208 km/h:** la decide il rapporto finale corto (4,10, omologato) col limitatore in sesta. I ~245 sono di un'altra versione, del 1989. Per andare più forte si allunga il rapporto finale, cursore visibile.
- **Orecchietta, 310 km/h invece di 323-330:** la decidono i rapporti del cambio, che sono stimati.
- **Carico dell'Orecchietta, 43% davanti** contro il 46% della fonte: più stabile in velocità.
- **Cursori allargati:** freni (`brkP`) massimo da 2,5 a 3,5 g; altezza da terra (`clr`) minimo da 0,08 a 0,05 m. I valori di serie non cambiano.
- **Colori in gara:** le fasce a tre colori della Dieta sono solo della tua auto. Gli avversari usano il loro accento più crema o nero; chi ha una vernice vicina alla tua (Iris sulla Dieta, Olga sull'Orecchietta) ha le superfici grandi nel colore d'accento. Vale nel 3D: nel 2D gli avversari sono sagome di un colore solo, come per tutte le auto.
- **Consiglio, non impostazione:** Orecchietta oltre i 270 km/h con la «Versione 3», tocchi piccoli di volante; oppure «Retro progressivo».

## Fonti

- Rally: ultimatecarpage.com, scheda 7317 (potenza, coppia, massa, misure); scheda di omologazione FIA 5448 gruppo A, historicdb.fia.com (passo, carreggiate, rapporti del cambio e finali); Wikipedia «Lancia Delta HF» (potenza reale, differenziali); supercars.net (versione 1989, ~245 km/h); Motor Sport, maggio 1992, e Auto Bild (ripartizione 47/53 e 0-100, versione stradale).
- Pista: Wikipedia «Oreca 07» e «Gibson GK428» (massa, potenza, misure, coppia); mulsannescorner.com, «2011 generic closed top LMP2» (carico e resistenza) e Mercedes C11 (massimo sensato); lapmeta.com per 0-60 mph e 330 km/h, fonte debole; qualifiche FIA WEC Le Mans 2026 per ~323 km/h.

**Stime, non verificate:** baricentri, inerzie, molle, barre e ammortizzatori di entrambe; carico aerodinamico e aria della Dieta; peso 47/53, rapporti del cambio e raggio ruota dell'Orecchietta.

**Aggiornamento, stesso giorno:** Lorenzo ha scelto i freni della Dieta all'82% davanti (qui sopra erano al 70%). Rimisurata: frenata da 100 in 33,3 m, tenuta 1,23 g a 60 km/h e 1,25 a 100, massima 208 km/h, giri validi sulle tre piste di prova.
