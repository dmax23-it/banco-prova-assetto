# Collaudo: controllabile senza controllo di stabilità (16 dicembre 2026)

Guida un pilota automatico con riflessi umani (0,15 s), io leggo i numeri. "Prima" = collaudo "con Ackermann 60". Le manovre nuove le ho rifatte anche sulla versione precedente.

## 1. Verdetto
**Funziona: l'auto è nettamente migliore sull'asciutto, fino a 140 km/h.** Senza aiuti i testacoda passano da 62 a 0 su 100.
**Ma l'obiettivo non è ancora raggiunto:** senza aiuti si gira ancora sul bagnato da 80 km/h, e sull'asciutto da 120 km/h se guidi a tasti o con riflessi lenti.

**Impostazioni**
- **Auto:** classica, 1100 kg, trazione posteriore, circa 150 CV, asciutto. Grip davanti e dietro 1,21.
- **Cambiati:** trasferimento di peso (quanto il peso si sposta sulle ruote in curva e in frenata) 0,6 → 1. Sensibilità al carico (quanto rende meno una gomma caricata di più) 0,06 → 0,15. Barra antirollio anteriore (la molla che lega le due ruote davanti e frena il coricarsi) 22000 → 35000.
- **ABS** (antibloccaggio dei freni): classico, acceso.
- **TC** (controllo trazione): 60%, priorità alla curva 100%.
- **Stabilità:** spenta. **Controsterzo assistito:** 60%. **Rete anti-testacoda:** 100%, da 32° di traverso.

"Senza aiuti" = TC, stabilità, controsterzo assistito e rete spenti. L'ABS resta acceso, salvo dove scritto. Potenza di serie, salvo dove scritto.

## 2. Cosa è cambiato
Mi aspettavo: muso che allarga prima, meno tenuta, drift più difficile, buche un po' più ruvide. È successo tutto.

### Si riprende davvero, senza aiuti?
Testacoda su 100 prove, prima → dopo. Ogni casella: 24 prove, volante dal 16 al 100%.

| Manovra senza aiuti | 60 | 80 | 100 | 120 | 140 | 160 km/h |
|---|---|---|---|---|---|---|
| Via il gas di colpo | 0 → 0 | 46 → 0 | 88 → 0 | 88 → 0 | 92 → 0 | 100 → 13 |
| Gas di colpo | 0 → 0 | 46 → 0 | 88 → 0 | 88 → 0 | – | – |
| Frenata in curva, con ABS | 21 → 0 | 67 → 0 | 88 → 0 | 100 → 0 | 100 → 0 | 100 → 0 |
| Frenata in curva, senza ABS | 17 → 0 | 63 → 0 | 88 → 0 | 92 → 0 | 83 → 0 | 92 → 0 |
| Sterzata insistita | 0 → 0 | 46 → 0 | 88 → 0 | 88 → 0 | 92 → 0 | 100 → 13 |
| Sterzo da una parte all'altra | 0 → 0 | 46 → 0 | 88 → 0 | 88 → 0 | 92 → 0 | 100 → 13 |
| Freno a mano per 0,5 s | 0 → 0 | 46 → 0 | 100 → **75** | 88 → **67** | 92 → **25** | – |
| Via il gas, **bagnato** (grip 70%) | 63 → 0 | 88 → **38** | 100 → **75** | 100 → **88** | 100 → **100** | – |
| Via il gas, **riflessi lenti** (0,25 s) | 0 → 0 | 46 → 0 | 88 → 0 | 96 → **38** | 92 → **83** | – |
| Via il gas, **volante a tasti** (tutto o niente) | 0 → 0 | 46 → 0 | 88 → 0 | 92 → **38** | 92 → **75** | – |

- **Senza ABS** non si gira, ma resta di traverso 20–30° fino a fermarsi.
- **Scarto improvviso:** pulito fino a 80 km/h (4°), 15° a 100. A 120 testacoda 3 su 3, come prima: ma la manovra è lunga 25 m, a quella velocità è estrema.
- **Buche e cunette in curva** (50–80 km/h, volante fino al 30%): massimo 7° di traverso. Nelle conche a 70 km/h col volante al 30% si gira, come prima.

### Dove `riprendi` inganna
1. **Misura soprattutto se l'auto NON parte, non se la riprendi.** Nelle mie prove (volante fino al 100%), prima, tra 80 e 140 km/h, nel 63–88% dei casi l'auto era già oltre 30° prima di togliere il gas. Ora mai.
2. **Se è già di traverso, la recuperi quasi come prima.** L'ho messa io di traverso, mentre già ruota. A 100 km/h, 20° e 30°/s: 24 → 23°, uguale. A 100 km/h, 20° e 45°/s: non torna dritta in 5 s né prima né dopo. A 120 km/h, 20° e 30°/s: prima non tornava, ora sì, ma in 4,3 s e passando da 53°.
3. **Prova solo l'asciutto, un pilota attento e un volante graduale.** Le ultime tre righe della tabella non le vede.

### Distacco improvviso (via il gas)
"Salto" = gradi di traverso in più per l'1% di volante in più. Volante dal 14 al 60%.

| km/h | Salto, aiuti di serie | Traverso massimo, di serie | Salto, senza aiuti |
|---|---|---|---|
| 60 | 10 → 0,5° | 20 → 4° | 5 → 1° |
| 80 | 23 → 2° | 40 → 10° | 78 → 2° |
| 100 | 20 → 5° | 41 → 23° | 47 → 4° |
| 120 | 35 → 4° | 42 → 20° | 26 → 1° |
| 140 | 37 → **11°** | 42 → **35°** | 16 → 3° |
| 160 | 37 → **16°** | 42 → 37° | 11 → 3° |

- **Da 140 km/h gli aiuti di serie peggiorano l'auto.** A 140 il traverso massimo è 35° con gli aiuti e 14° senza. Succede anche a volante fermo: non è colpa del pilota.
- **Bagnato:** il salto resta, 20–35° da 100 a 140 km/h con gli aiuti, 8–19° senza.

### Muso o retro per primo?
**Ora allarga prima il muso, come un'auto stradale.** Differenza tra scivolamento davanti e dietro: a 60 km/h 1,0 → 2,8°, a 100 km/h −3,3 → +2,1°. Prima, a 100, era al contrario del vero.

**Troppo sottosterzante (muso che allarga)? No, è moderato.** Col volante a fondo perde il 6% di tenuta e il retro resta fermo: "spinge" e avvisa.

**Noiosa? Meno viva, non morta.** Via il gas il muso chiude di più (23 → 30%). Col gas a fondo in curva lenta, senza aiuti, il retro allarga di 5–16° e resta lì. Però con 250 kW (340 CV) senza TC a 60 km/h il gas la muove appena: 47 → 5°.

### Cosa abbiamo perso
- **Tenuta:** 1,42 → 1,24 g a 60 km/h (g = forza pari al peso), −12%.
- **Frenata da 100 km/h:** 31,5 → 32,8 m. Senza ABS 32,1 → 35,8 m, e ora si bloccano anche le ruote dietro (0 → 2,0 s).
- **Giro al limite:** 31,9 → 32,7 s. Ma la velocità consigliata ora è più prudente. Spingendo al 110%: 31,95 → 32,16 s. La perdita vera è circa 0,2 s, con 24° di traverso invece di 39.
- **Drift senza TC:** 4,8 → 3,5 s su 10. Si sente.
- **Guadagni:** 0–100 in 6,3 s (era 6,5). Giro al limite senza aiuti: da nessun giro valido a 3 su 3, 33,2 s, 13,5°.

## 3. Pagella
**Giro pulito: 8 (prima 8)**
- *Provato:* originale, dossi e parabolica con aiuti di serie. Originale e dossi anche senza aiuti, originale anche bagnato.
- *Va bene:* di serie tutti validi, 11° al limite (prima 24). Senza aiuti 13,5°: era la condizione che avevo chiesto per il 9.
- *Toglie punti:* le prove nuove senza aiuti. Dossi al 90%: 91° sulla terra, 2 giri validi su 3. Bagnato al limite: nessun giro valido.
- *Per un punto in più:* giri validi senza aiuti anche su bagnato e terra.

**Frenata: 8 (prima 8)**
- *Provato:* 50, 100 e 150 km/h, in curva da 60 a 160, bagnato, con e senza ABS.
- *Va bene:* con ABS in curva (volante al 20%) massimo 8° fino a 140 km/h senza aiuti (prima 18). Senza ABS a 80 km/h 22 → 11°.
- *Toglie punti:* senza ABS il retro si blocca insieme al muso e l'auto finisce di traverso.
- *Per un punto in più:* freni 74 → 82% davanti: senza ABS a 80–100 km/h da 16–17 a 8°. Il 78% che consigliavo prima ora non basta più (18°).

**Accelerazione: 8 (prima 7)**
- *Provato:* da fermo; gas a fondo in curva a 35–45 km/h, asciutto e bagnato, con e senza aiuti.
- *Va bene:* senza aiuti, oltre 60° in 10 casi su 12 → **0 su 12** (massimo 16°). È questa misura che sposta il voto.
- *Toglie punti:* stessa prova sul bagnato: 11 → 8 su 12.
- *Per un punto in più:* bagnato senza aiuti sotto 30°.

**Sterzo: 7 (prima 6)**
- *Provato:* tenuta, colpi di volante, scarto, slalom, rilascio e sterzata insistita, 60–160 km/h, con e senza aiuti.
- *Va bene:* salto a 80 km/h 23 → 2°: è la misura che sposta il voto. Risposta in 0,17–0,25 s.
- *Toglie punti:* a 140 km/h con gli aiuti salto di 11° e 35° di traverso. A tasti senza aiuti 75 testacoda su 100.
- *Per un punto in più:* salto sotto 5° e nessun testacoda a tasti fino a 140 km/h. Con i ritocchi 1 e 2 ci si avvicina.

**Drift: 4 (prima 4)**
- *Provato:* 9 inneschi per prova: di serie, senza TC, 250 kW, senza aiuti, terra.
- *Va bene:* 250 kW senza aiuti 2,4 → 4,5 s, testacoda 6 → 0 su 9.
- *Toglie punti:* di serie 0,7 s. Senza TC 3,5 s: l'auto si raddrizza da sola.
- *Per un punto in più:* uno stile "drift" con priorità alla curva più bassa e barra davanti più morbida (ipotesi, non provato).

**Asperità: 7 (prima 7), ma al limite del 6**
- *Provato:* dossi, cunette, buche, conche, crepe, scollino, parabolica (a 250 kW), con aiuti di serie.
- *Va bene:* nessuna sbandata. Dopo una spinta si ferma in 0,6 s e 2 oscillazioni, come prima.
- *Toglie punti:* cunette a 60 km/h: ruota scarica 57 → 64% del tempo, carico al tetto 7 → 16%.
- *Per un punto in più:* ruote più a contatto sulle cunette.

## 4. Rispetto a un'auto vera (Mazda MX-5)
[CD] = misura di Car and Driver, in `auto_vera.md`. Il resto è a memoria. Attenzione: la MX-5 di serie ha la stabilità accesa, il gioco no.

| Comportamento | Gioco, prima → dopo | Auto vera | Confronto | Cosa crea la differenza |
|---|---|---|---|---|
| Tenuta di lato | 1,42 → 1,24 g | 0,90 g [CD] | Più facile: +57 → +38% | Grip e mescola |
| Frenata da 112,7 km/h | 39,9 → 41,5 m | 48,2 m [CD] | Più facile: −17 → −14% | Grip e mescola |
| 0–96,6 km/h | 6,1 → 5,9 s | 5,9 s [CD] | Uguale | – |
| 0–160,9 km/h | 19,9 → 19,7 s | 16,2 s [CD] | Più lenta, +22% | Non verificato |
| Via il gas in curva, 80 km/h | Chiude 23 → 30% | Chiude un po' (a memoria) | Verso giusto, forse troppo | Freno motore |
| Gas in curva, senza aiuti | Testacoda → 5–16° | Scivola poco e si riprende (a memoria) | Simile | Barra, sensibilità al carico |
| Avviso prima di scivolare | Muso per primo, salto 2–5° fino a 120 | Progressivo (a memoria) | Simile; più difficile da 140 | Controsterzo assistito |
| Drift senza TC | 4,8 → 3,5 s | Si innesca, costa fatica (a memoria) | Verso giusto, manca un numero | Barra anteriore |
| Cunette | Ruota scarica 57 → 64% | Quasi sempre a contatto (a memoria) | Più difficile, più lontano | Ipotesi: trasferimento di peso, gomma rigida |
| Bagnato, senza aiuti | Testacoda da 80 km/h | Scivola prima, ma perdona di più (a memoria) | Più difficile | Trazione posteriore, il fondo abbassa solo il grip |

**In sintesi:** i quattro numeri con la fonte si avvicinano tutti al vero. Si allontanano le cunette.
**Al contrario del vero:** sull'asciutto più niente. Restano due cose: sul bagnato perdona meno che sull'asciutto, e a 140 km/h gli aiuti di serie fanno scivolare di più.

**Scelte che toccano a te**
1. Tenuta ancora +38%: lo teniamo?
2. Bagnato senza aiuti: deve perdonare, o va bene che sia per esperti?
3. Il drift è più corto: lo lasciamo a uno stile a parte?

## 5. Non va
1. **Bagnato senza aiuti** (già aperto, ridotto): 38–100 testacoda su 100 da 80 km/h. Col grip all'85% va bene (0 fino a 120), al 70% no. *Causa verificata in parte:* le ruote dietro devono tenere e spingere insieme. Con la trazione anteriore, a volante tenuto, non parte mai (massimo 4°). *Ipotesi:* con meno grip si sposta meno peso, quindi la barra lavora meno.
2. **A tasti o con riflessi lenti, senza aiuti, da 120 km/h** (nuovo, trovato ora): 38 testacoda su 100 a 120, 75–83 a 140. L'auto va a pendolo.
3. **Aiuti che peggiorano a 140 km/h** (nuovo). *Causa verificata:* soprattutto il controsterzo assistito. Spento, il traverso medio scende da 30 a 15°. Anche il TC pesa: senza, 22°.
4. **Lo stile "Simulazione" non è guarito:** senza aiuti, 80 testacoda su 100 a 100 km/h sull'asciutto, come prima. È proprio lo stile senza rete. Alzargli solo il grip aiuta (33) ma non basta.
5. **Le altre auto:** da 140 km/h senza aiuti si girano ancora. Corta 80 → 40 su 100, lunga 100 → 53.
6. **Drift di serie impossibile** (già aperto): 0,7 s.
7. **Cunette a 60 km/h** (già aperto, peggiorato): 64%.
8. **Da aggiornare:** la colonna "Gioco di serie" in `auto_vera.md` ha ancora i numeri vecchi.

## 6. Proverei
1. **Freno motore 25 → 15% (cursore nel gruppo Motore, vale per tutte le auto) e barra anteriore 35000 → 42000, insieme.** Asciutto senza aiuti, via il gas: il retro non parte più fino a 140 km/h, nemmeno a tasti o con riflessi lenti (massimo 8°). A 160 massimo 26°, nessun testacoda. Giro 32,7 → 32,6 s. Via il gas chiude del 21%. Prezzo: tenuta 1,24 → 1,22 g, drift senza TC 3,5 → 2,9 s. Non risolve il bagnato da 100 km/h.
   Se vuoi un passo solo: il freno motore da solo è gratis (drift 3,5 s, tenuta uguale) e guarisce fino a 120 km/h. A 140 a tasti restano 63 testacoda su 100.
2. **Controsterzo assistito 60 → 30%.** A 140 km/h il salto scende da 11 a 2° e il traverso medio da 30 a 20°. Drift senza TC 3,2 s: non si sente. Provato da solo, non insieme al punto 1.
3. **Per il bagnato non ho una cura meccanica pulita.** Grip dietro 1,24: testacoda a 100 km/h 60 → 0, a 120 80 → 40 su 100, ma drift 2,1 s. È l'ultima scelta, come hai deciso. In alternativa, stabilità al 10%: nessun testacoda da 80 a 120, massimo 28°. Però è un aiuto, non una cura.

## 7. Cosa non ho potuto giudicare
- Se è divertente, e quanto "spinge di muso" con volante, tasti o controller veri.
- **Parabolica senza aiuti:** il pilota si gira allo scollino (metro 867 circa), ma lo stesso punto da solo lo passa fino a 180 km/h con 1,5° e, senza ritardo, fa 3 giri validi. È probabile colpa del pilota, non dell'auto.
- **Terra senza aiuti:** da solo, sulla terra, il gas fa girare l'auto a 50 e 70 km/h, prima e dopo. Non ho separato la terra dall'erba a bordo pista: prendilo come indizio.
- Quanto una MX-5 vera senza aiuti si giri a 140 km/h o sul bagnato: manca un numero con la fonte.

Dati: `collaudi/2026-12-16_1425_controllabile-senza-stabilita.json`.

---
## Dopo questo briefing
Seguita la proposta 1, ma solo a metà: freno motore 25 → 15%, barra anteriore lasciata a 35000. Con la barra a 42000–50000 il giro al limite senza aiuti finiva in testacoda.
Scartata la proposta 2 (controsterzo 30%): in Parabolica a 180 km/h il pilota umano cominciava a oscillare e si girava.
Numeri della versione finale in `2026-12-16_1449_freno-motore-15.json`: è il **riferimento** per i prossimi collaudi. Senza aiuti il retro parte nel 13% delle prove invece del 69%, testacoda 0.
Restano aperti: bagnato senza aiuti da 100 km/h, guida con riflessi lenti a 140, stile Simulazione, conche e ingresso sulla terra senza aiuti, cunette, retro che si blocca senza ABS.

