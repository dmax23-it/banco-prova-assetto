# Collaudo delle cinque auto nuove: Guido Stig

17 dicembre 2026, ore 03:40. Guida un pilota automatico con riflessi umani (0,15 s di ritardo); io leggo i numeri. Il divertimento lo giudica Lorenzo.

## 1. Verdetto
**Tutte e cinque hanno il loro carattere e con gli aiuti di serie si guidano. Nessun NaN (conti impazziti), nessun blocco.**
**Da correggere prima di consegnare: Due Cavilli, Merenders e Generale si girano frenando in curva, anche con l'ABS.** Basta spostare più freno davanti.

| Auto | Guidabilità | Carattere | Perché |
|---|---|---|---|
| Due Cavilli | 5 | 8 | Lenta, coricata (10°) e docile col gas, ma in curva col freno il retro scappa 21 volte su 24 |
| Merenders | 5 | 7 | Pesante e tranquilla piano; frenando in curva si gira, e curva oltre il punto in cui una vera si ribalterebbe |
| Catorcham | 7 | 9 | Violenta ma precisa (1,50 g); senza aiuti va dosato il gas |
| Porchetta Turbo | 6 | 8 | Via il gas il retro parte e torna sempre; però scoda anche a gas pieno col controllo trazione acceso, e sul bagnato perde il carattere |
| Generale Lì | 6 | 9 | Derapa a lungo e salta bene; frenando in curva si mette di traverso |

Con le correzioni del punto 5 la guidabilità stimata sale a: 7, 7, 7, 7, 7. È un mio giudizio sui numeri del "dopo".

**Impostazioni.** Auto di fabbrica, asciutto, potenza propria. ABS (antibloccaggio) classico. TC (controllo trazione) 60%, priorità alla curva 100%. ESP (controllo stabilità) spento. Controsterzo assistito 60%. Rete anti-testacoda 100% da 32°.
Nei testi: **senza aiuti** = TC, controsterzo e rete a zero, ABS acceso. **Bagnato** = grip al 70%.

## 2. Giri: perché uscivano al 100%
Validi su fatti, aiuti di serie:

| | Originale 90% | Originale 100% | Dossi 90 / 100% | Parabolica 90 / 100% |
|---|---|---|---|---|
| Due Cavilli | 2/2, 43,8 s | 2/2, 42,7 s | sì / sì | sì / sì |
| Merenders | 2/2, 42,2 s | **0/2** | sì / sì | sì / sì |
| Catorcham | 3/3, 30,9 s | **0/3** | sì / sì | sì / **0/2** |
| Porchetta | **1/3**, 34,9 s | **0/2** | sì / sì | sì / sì |
| Generale | **0/2** | **0/2** | sì / sì | sì / sì |

Anche la Catorcham esce al 100%. La Generale esce già al 90%, la Porchetta a volte.

**Causa principale, misurata: il limite di velocità calcolato dal gioco, non le auto.** Al metro 380-410 dell'originale c'è una curva sopra un dosso. L'auto si alleggerisce e perde grip, ma su questa pista il calcolo (`computeProfile` in `js/assistenza.js`) non conta il dosso.
- Esempio al metro 380, contando il dosso: Generale 101 → 91 km/h, Porchetta 111 → 98, Classica 109 → 97. I valori più bassi sono un mio calcolo.
- Dando al pilota il limite corretto, al 100% la Merenders fa 2/2 (40,4 s) e la Catorcham 2/2 (29,9 s). La Generale fa 2/2 al 90 e al 95%, ma al 100% esce ancora.
- La Classica si salva perché lì arriva più piano del limite (94 km/h).
- Quel limite colora anche la linea ideale e guida gli avversari. Ipotesi: le rimesse in pista di Porchetta e Generale in gara vengono da qui.

**La Porchetta ha anche del suo.** Nella curva stretta prima (metro 240-290) il muso allarga col gas: volante a fondo, gomme davanti a 19° di deriva (angolo tra dove punta la ruota e dove va), picco a 7°. In curva costante la ruota davanti interna non porta peso per 7,7 secondi su 8. Col limite corretto e un pilota che molla il gas quando il muso allarga fa 2/2 al 90%; al 95% esce ancora.

**Catorcham sulla parabolica:** al 95 e 100% si gira verso il metro 2180. Coi riflessi perfetti fa 2/2 in entrambi i casi: lì è il ritardo del pilota.

## 3. Difetti, dal più grave

**1. Frenando in curva il retro scappa (Due Cavilli, Merenders, Generale).**
Prova: curva costante a 50, 80 o 110 km/h, quattro angoli di volante, mezzo freno o freno a fondo, 24 casi.

| Aiuti di serie, volante fermo | Oltre 20° di traverso | Testacoda |
|---|---|---|
| Classica (riferimento) | 2 su 24 | 0 |
| Due Cavilli | 21 | 6 |
| Merenders | 13 | 5 |
| Generale | 14 | 0 |
| Catorcham / Porchetta | 4 / 4 | 0 / 0 |

- Se il pilota controsterza, con gli aiuti non si gira nessuna. Senza aiuti la Due Cavilli si gira 6 volte su 24 anche così, la Merenders 3.
- Per rifarla: 80 km/h, volante al 40%, freno a fondo. Due Cavilli e Merenders fanno mezzo giro (173°).
- Causa misurata: troppo freno dietro. Cambiando solo quel cursore il difetto cala.

**2. Merenders oltre il ribaltamento.** Confermato, ma non come ruote in aria a lungo.
- Le due ruote interne insieme stanno a zero al massimo 0,17 s di fila, sui dossi. È normale.
- La ruota davanti interna però resta senza peso 7,5 secondi su 8 in curva costante.
- Con baricentro a 0,76 m e 6° di rollio, una vera si rovescerebbe verso 0,87 g (mio calcolo). Qui tiene 0,96 g a 100 km/h, e sta oltre quella soglia per 8,8 s di fila.
- Assurdo da vedere soprattutto in curva lunga e veloce a fondo volante.
- Nel gioco una ruota scarica non scende sotto zero, quindi le altre portano fino al 9% di peso "regalato".

**3. Porchetta: di traverso a gas pieno col TC acceso.** Gas a fondo in curva da 40 a 100 km/h: oltre 20° in 10 casi su 16, fino a 43°, mai in testacoda. Classica, Generale e Due Cavilli: 0 su 16. Per rifarla: 80 km/h, volante al 30%, gas a fondo.

**4. Porchetta sul bagnato: il carattere sparisce.** Via il gas, il retro parte nel 58% dei casi sull'asciutto e 0% sul bagnato. A memoria, dal vero è il contrario.

**5. Generale sul bagnato senza aiuti:** via il gas parte nell'86% dei casi e si gira nel 39%. La Classica si gira nel 36%: è dura, non rotta.

**6. Minori.** A 100 km/h sul dosso toccano terra con la pancia la Due Cavilli (2,4 m/s) e la Porchetta (2,0 m/s); le altre no.

## 4. Le prove, auto per auto

**Via il gas in curva, pilota che controsterza:** quante volte il retro parte / finisce in testacoda, su 100.

| | Di serie | Senza aiuti | Bagnato | Bagnato senza aiuti |
|---|---|---|---|---|
| Classica | 14 / 0 | 0 / 0 | 58 / 0 | 58 / 36 |
| Due Cavilli | 8 / 0 | 0 / 0 | 22 / 0 | 22 / 0 |
| Merenders | 47 / 0 | 56 / 0 | 36 / 0 | 56 / 0 |
| Catorcham | 33 / 0 | 42 / 0 | 39 / 0 | 47 / 0 |
| Porchetta | 58 / 0 | 44 / 0 | 0 / 0 | 0 / 0 |
| Generale | 36 / 0 | 58 / 6 | 61 / 0 | 86 / 39 |

La Porchetta fa quello che promette: sull'asciutto parte spesso, arriva in media a 33° e si raddrizza in 0,9 s.

**Slalom a 70 km/h (Due Cavilli a 60) e scarto improvviso a 60, 70 e 80:** nessun testacoda, in nessuna configurazione.

**Senza aiuti, gas a fondo in curva:** Catorcham e Generale si girano 15 volte su 16, Porchetta 11. La Lunga, che c'era già, 13. Non è un baco: è tanta potenza col piede a tavoletta.
Con un pilota che dosa il gas e il limite corretto dal dosso, sull'originale la Catorcham fa giri validi tra 85 e 95%, la Generale uguale, la Porchetta solo all'85%.
**Nessuna è inguidabile.** Sul bagnato senza aiuti sull'originale Merenders e Porchetta non hanno chiuso un giro valido dall'85% in su; la Catorcham solo qualcuno.

**Dosso.** Dritto fino a 140 km/h (Due Cavilli 115): nessuna si scompone. Preso storto, con gli aiuti, massimo 16° e si riprende.
Senza aiuti si girano la Due Cavilli (100 km/h) e la Catorcham (120 km/h) col volante al 25%. La Classica si gira a 100: non è un problema delle auto nuove.

**Generale**
- *Salto:* regge. Sui salti storti, con e senza aiuti, mai oltre 9°. A 140 km/h vola a 1,82 m, atterra a 6,1 m/s e tocca di pancia a 3,3 m/s (Classica 3,6).
- *Drift:* secondi tenuti su 10, media di 9 inneschi, altri aiuti di serie.

| TC 60% | 30% | 20% | 10% | 0% | TC 0 senza altri aiuti |
|---|---|---|---|---|---|
| 3,0 s | 5,3 | **5,5** | 5,6 | 5,7 | 5,3 |

Nessun testacoda. **Il consiglio del 20% è giusto**: da lì in giù non si guadagna più niente che si senta.

## 5. Correzioni provate (solo cursori)
Prima → dopo: valore di mezzo di tre prove con piccole variazioni di peso e grip. Non ho modificato il gioco.

| Auto | Cursore | Effetto misurato | Costo |
|---|---|---|---|
| **Due Cavilli** | Frenata sull'anteriore (`bias`) 72 → **82%** | Testacoda in frenata 6 → 1 su 24; col controsterzo, oltre 20°: 14 → 0. Senza aiuti, col controsterzo, testacoda 6 → 1 | Frenata da 100: 48,2 → 49,6 m |
| **Merenders** | `bias` 68 → **78%** e altezza baricentro (`cgH`) 0,76 → **0,70 m** | Testacoda in frenata 5 → 0. Gas in curva oltre 20°: 5 → 0 su 16. Oltre la soglia di ribaltamento a 100 km/h: 8,8 → 0 s | Tenuta 0,92 → 0,89 g; si corica meno, 6,1 → 5,5° |
| **Generale** | `bias` 70 → **80%** e barra antirollio davanti (`arbF`) 24 → **32** kN·m/rad | In frenata oltre 20°: 14 → 6. Senza aiuti, testacoda in frenata 8 → 2. Via il gas, bagnato senza aiuti, testacoda 39 → 28% | Frenata 38,9 → 39,6 m; drift 5,5 → 5,3 s, non si sente |
| **Porchetta** | `arbF` 40 → **30** kN·m/rad | Gas in curva oltre 20°: 10 → 6. Sul bagnato via il gas parte di nuovo: 0 → 22% | Tenuta 1,37 → 1,32 g; asciutto via il gas 58 → 39% |
| **Catorcham** | Nessuna | `bias` 70% e `arbF` 30 cambiano poco (frenata oltre 20°: 4 → 0) | La lascerei così |

- La barra antirollio unisce le due ruote dello stesso asse e limita quanto l'auto si corica.
- Porchetta: non scendere a 20. Gas in curva ancora meglio (4 su 16), ma perde i giri validi sui dossi al 100%.
- Merenders: il baricentro a 0,76 è già una stima del progettista, quindi 0,70 non contraddice un dato vero. Alternativa: mescola (`tGrip`) 0,90 → 0,82. Toglie il ribaltamento, ma allunga la frenata a 49,7 m.
- Queste correzioni **non** sistemano i giri sull'originale al 100%: lì serve che il calcolo conti il dosso. Quella è fisica dell'assistenza, vale per tutte le auto e la decide Lorenzo.

## 6. Rispetto a un'auto vera
Il riferimento fisso (MX-5) non somiglia a nessuna delle cinque: confronto solo il verso delle reazioni, a memoria dove non c'è una fonte.

| Comportamento | Gioco | Vero | Distanza |
|---|---|---|---|
| Tenuta, Porchetta | 1,37 g | 0,90 g (fonte del progettista: forum Rennlist) | Più facile, circa +50%. Cursore: mescola |
| Frenata 100-0, Catorcham / Porchetta | 27,8 / 32,3 m | 33,6-38,9 / circa 34 m (fonti del progettista) | Più facile |
| Frenata in curva, Due Cavilli | Il retro parte | Il muso allarga (a memoria) | **Al contrario**: cursore `bias` |
| Via il gas, Porchetta asciutto | Il retro parte, si riprende | Uguale (a memoria) | Verso giusto |
| Via il gas, Porchetta bagnato | Non parte | Parte prima (a memoria) | **Al contrario**: cursore `arbF` |
| Curva al limite, Merenders | 0,96 g senza rovesciarsi | Scivola o si ribalta prima (a memoria) | Più facile. Cursori `cgH` e mescola |

## 7. Scelte di Lorenzo
1. Applichiamo le correzioni del punto 5? Io dico sì, la frenata per prima.
2. Facciamo contare il dosso al limite di velocità sull'originale? Cambia linea ideale e avversari per tutte le auto: va collaudato a parte.

## 8. Cosa non ho potuto giudicare
- Come si sente davvero, suono e aspetto. Non ho guardato immagini.
- Le gare con le correzioni: non rifatte.
- Le correzioni sono provate come parametri nei test, non scritte nelle auto del gioco.
- Non ho misurato a parte la trazione della Merenders sulla terra: so solo che sulla pista dossi e terra fa giri validi al 90 e al 100%.
- Non ho fatto il protocollo fisso del collaudo: prova la Classica, e la fisica identica era già verificata.

Guido Stig
