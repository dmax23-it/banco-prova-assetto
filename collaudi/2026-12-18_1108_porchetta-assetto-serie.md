# Porchetta Turbo: assetto di serie nuovo contro originale

18 dicembre 2026 · Guido Stig · commit 391e8ec (Versione 11 più l'assetto di serie salvato da Lorenzo)

## 1. Verdetto
**Funziona: quando lo sterzo è dosato il muso non va più dritto, e ad alta velocità la Porchetta obbedisce di più ed è più stabile.** È migliore.
In cambio il retro si muove di più: togliendo il gas di colpo in curva veloce e, senza controllo trazione, col gas a fondo nelle curve lente. Non si gira più spesso, ma parte prima. Le staccate restano sicure.

**Impostazioni.** Porchetta Turbo, 1550 kg, trazione posteriore, motore di serie (0-100 in 4,8 s). Asciutto. Modello «Versione 3»: grip 1,21 davanti, 1,452 dietro (1,21 × gomme larghe 1,2), tSlide 0,93, tDrop 25, steerFade 30, trasferimento di peso 100%, sbVel 100, sterzoLim 0, frenoSb 0.
Aiuti: ABS acceso (1) · controllo trazione (TC) 0,6 con priorità alla curva 1 · stabilità (ESP) 0 · controsterzo assistito 0,6 · rete anti-testacoda accesa a 32° · steerRate 2,2.
**Originale**: barra antirollio dietro 0, frenata 62% sull'anteriore, camber davanti −1,5°, convergenza dietro 0,15°. **Nuova**: 44000, 55%, −2,4°, 0,05°. Tutto il resto è identico.
**Variante:** tutto uguale con TC 0, come guida Lorenzo. Il protocollo contiene già alcune prove «senza nessun aiuto»: dove le cito, lo scrivo.

## 2. Cosa è cambiato (originale → nuova)
Due termini. *Deriva*: l'angolo tra dove punta la ruota e dove va davvero; oltre circa 7° la gomma ha passato il suo massimo e scivola. *Sottosterzo*: il muso allarga.

- **In appoggio a 100 km/h il muso non allarga più.** Per arrivare al limite servivano 83% di sterzo, con le gomme davanti 10,8° più derivate di quelle dietro. Ora bastano 32%, con 2,8°. La tenuta resta uguale (1,25 → 1,26 g).
  A 120 km/h: prima 73% di sterzo e gomme davanti oltre il limite (deriva 13,9°), ora 32% e 6,9°. Dai numeri l'auto dovrebbe sembrare una che *va dove la punti*, non un muso che spinge.
- **A 60 km/h tiene di più:** 1,18 → 1,25 g. Davanti la presa è usata al 100% con tutte e due; dietro dal 77 all'82%. L'equilibrio migliora, ma il primo a cedere resta il muso: in appoggio non è diventata un'auto che scappa di coda.
- **Il rollio** (quanto la scocca si piega in curva) cala del 25-40%. Nello slalom a 70 km/h l'auto segue il volante in 0,10 s invece di 0,17, e il traverso massimo scende da 14° a 5°. Dopo un colpo di sterzo a 90 km/h la rotazione supera quella finale del 28% invece del 34%.
- **Curvone della Parabolica a 190 km/h (250 kW):** l'originale si gira (128°, fuori di 22 m), la nuova lo passa pulita (5°).
- **Via il gas in curva.** In una curva normale chiude un po' di più (80 km/h: 22 → 25%). In curva forte e veloce il retro si muove di più: a 100 km/h col volante al 25% va di traverso di 8,9° in più invece di 3,9°.
  «Riprenderla» senza nessun aiuto: il retro parte più spesso (49 → 60 volte su 100), ma va meno di traverso (46° → 35°) e torna dritto prima (1,6 → 1,3 s). Testacoda 18 → 20 su 100, una differenza dentro il margine della misura (±3): **uguali**. Con gli aiuti di serie parte 44 → 51 volte su 100, mai in testacoda.
- **Gas a fondo in curva lenta senza TC** (40 km/h, volante al 60%): traverso da 16,5° a **38°**, e l'auto perde spinta: esce a 47 km/h invece che a 70. Mai in testacoda. Con TC 0,6: da 4° a 3°, nessun problema.
  C'è un rovescio. In uscita, gas a fondo e TC 0, l'originale allargava di colpo (raggio da 26 a 142 m); la nuova invece chiude (raggio da 25 a 42 m). **Con il gas la curva si chiude**, come piace a Lorenzo; ma col piede a tavoletta la ruota dietro interna pattina.
- **Frenata dritta:** da 100 km/h 32,5 → 33,1 m (+0,6 m), da 150 km/h 71,6 → 72,8 m. Nessun traverso, nessuna ruota bloccata con l'ABS. Il muso affonda un pelo meno.
- **Drift con gli aiuti di serie:** tenuto 1,9 → 2,7 s in media. A 250 kW senza nessun aiuto: traverso medio 48° → 31°, testacoda da 1 su 9 a 0.
- **Asperità:** identiche, tranne il curvone a 190.

**Staccate** (Lorenzo conferma che il 55% davanti è voluto). Freno a fondo con lo sterzo tenuto, ABS di serie, da 80 a 140 km/h, 8 combinazioni:
- **Nessuna ruota bloccata e nessun testacoda, né con l'originale né con la nuova.** L'ABS lavora per il 96-100% della frenata. Traverso massimo 2-4° in tutte e due.
- Lo spazio cresce da 0,1 a 1,1 m. Frenando con lo sterzo l'auto ruota un po' di più (80 km/h, volante al 25%: da 25 a 30 gradi al secondo). Frenando si chiude meglio la curva: è il peso che va avanti, non il retro che parte.
- **Senza ABS** in tutte e due blocca prima l'anteriore; con la nuova il posteriore lo segue prima (in rettilineo il dietro blocca dopo 0,15 s invece di 0,18). Traverso in curva da 8,7° a 10,6° (80 km/h) e da 11,1° a 12,3° (100 km/h, volante al 20%). Mai testacoda.
- Inserimento a scatto con sterzo e freno a fondo a 100 km/h: traverso da 1,3° a 0,9°. **In frenata il retro non parte.**

**La registrazione di Lorenzo di stamattina** (`2026-12-18_104634`, Originale, tastiera, aiuti di serie; 78 s con l'originale, 144 s con la nuova: pochi dati).
Muso largo in curva: 69% del tempo prima e dopo. Sbandate oltre 15°: da 0 a 1,7 al minuto. Passaggi muso↔retro: da 3,8 a 9,6 al minuto. Traverso massimo da 14° a 48°. Con la nuova due giri validi, 34,39 e 32,47 s.
Il muso largo non cala perché da tastiera lo sterzo è a fondo il 57% del tempo. A 80 km/h, volante a fondo, la deriva delle gomme davanti arriva a 20°, quasi tre volte il picco, **con qualunque assetto** (misurato: 19,8° con l'originale, 20,0° con la nuova). L'assetto aiuta chi dosa lo sterzo, non chi lo usa tutto o niente.

## 3. Pagella (originale → nuova; della Porchetta non esistono voti precedenti per singola voce)
**Giro pulito: 6 → 7**
- Cosa ho provato: Originale al 90% e al limite, Dossi, Parabolica, Bacino Arido al 90 e al 100%, tutti con gli aiuti di serie e con TC 0; Originale al limite senza nessun aiuto.
- Cosa va bene: Bacino al 100% con gli aiuti da 0 su 2 a **2 su 2 giri validi** (95,8 s), correzioni di volante da 22 a 15,5 al minuto. Originale al 90%: 3 giri validi su 3 con tutte e due, 34,9 s.
- Cosa toglie punti: Originale al limite 0 su 2 con tutte e due (17 s fuori pista invece di 20,5). Parabolica al 90% 0 su 3 con tutte e due, testacoda al metro 3817 (problema già aperto). Bacino al 100% con TC 0: ancora 0 su 2, ma 1 s fuori invece di 5,5.
- Cosa servirebbe per un punto in più: capire l'uscita del curvone della Parabolica (metri 3758-3843) nel giro intero.

**Frenata: 8 → 8**
- Cosa ho provato: frenate dritte da 50, 100 e 150, senza ABS, in curva, staccate con sterzo da 80 a 140, bagnato al 70%.
- Cosa va bene: con l'ABS mai bloccata, mai oltre 4° di traverso, il retro non parte.
- Cosa toglie punti: +0,6 m da 100 km/h (2%); senza ABS in curva 1-2° di traverso in più.
- Cosa servirebbe per un punto in più: niente da chiedere all'assetto; resta la distanza dal vero (punto 4).

**Accelerazione: 7 → 6**
- Cosa ho provato: da fermo con e senza TC; gas a fondo in curva a 40 e a 60 km/h con TC, senza TC e senza nessun aiuto.
- Cosa va bene: in rettilineo identica; con il TC il retro sta fermo; col gas la curva si chiude invece di allargare.
- Cosa toglie punti: con TC 0 e gas a fondo a 40 km/h, traverso da 16,5° a 38° e 23 km/h in meno in uscita. Senza nessun aiuto: da 15° a 39°.
- Cosa servirebbe per un punto in più: una barra dietro più morbida (punto 6) o il gas dosato. Il TC lo nasconde, ma è un aiuto.

**Sterzo: 5 → 7**
- Cosa ho provato: tenuta a 60, 90, 100 e 120 km/h, colpi di sterzo, slalom, scarti, rilasci, ingressi a scatto, con gli aiuti e senza.
- Cosa va bene: sottosterzo a 100 km/h da 10,8° a 2,8°; sterzo al limite da 83% a 32%; nello slalom traverso da 14° a 5°; scarti invariati.
- Cosa toglie punti: togliendo il gas di colpo a 100 km/h il retro va a +8,9° invece di +3,9°. Ingresso a scatto senza gas, volante al 50% tenuto fermo (aiuti di serie): 95 km/h da 18° a 34° di traverso, 110 km/h da 33° a 41°. Da tastiera il muso resta largo come prima.
- Cosa servirebbe per un punto in più: un rilascio meno brusco ad alta velocità (punto 6).

**Drift: 6 → 7**
- Cosa ho provato: 9 inneschi per prova; con gli aiuti di serie, senza TC, a 250 kW, senza nessun aiuto, coi riflessi perfetti, sulla terra.
- Cosa va bene: con gli aiuti di serie tenuto da 1,9 a 2,7 s; a 250 kW senza aiuti traverso medio da 48° a 31°, testacoda da 1 su 9 a 0.
- Cosa toglie punti: senza TC uguale a prima (3,0 s); l'innesco peggiore resta sotto 1,5 s.
- Cosa servirebbe per un punto in più: niente che queste quattro regolazioni possano dare.

**Asperità: 7 → 7**
- Cosa ho provato: le 12 prove del protocollo.
- Cosa va bene: risultati identici; il curvone a 190 adesso è pulito.
- Cosa toglie punti: sul dosso a 120 km/h la pancia tocca a 5 m/s con tutte e due (c'era già).
- Cosa servirebbe per un punto in più: non dipende da queste quattro regolazioni.

## 4. Rispetto a un'auto vera
L'MX-5 di `auto_vera.md` ha il motore davanti, quindi **non vale** per la Porchetta, che l'ha dietro. Come riferimento c'è solo la 964 Turbo, con i numeri trovati dal progettista (0,90 g dal forum Rennlist; circa 34 m da 100 km/h): li prendo dal collaudo del 17 dicembre e non li ho verificati. Tutto il resto è a memoria.

| Comportamento | Gioco, nuova (aiuti di serie) | Auto vera | Più facile / uguale / più difficile | Cosa crea la differenza |
|---|---|---|---|---|
| Tenuta | 1,25-1,26 g | circa 0,90 g (fonte del progettista) | più facile, +40% | mescola, grip del modello di guida |
| Frenata da 100 | 33,1 m, mai bloccata | circa 34 m (fonte del progettista) | uguale | — |
| Accelerazione 0-100 | 4,8 s | non ho la misura | — | — |
| Via il gas in curva | chiude del 25% a 80 km/h; a 100 il retro parte di 9° | motore dietro: il retro parte, comportamento noto (a memoria) | uguale come verso | barra dietro |
| Gas in curva, TC 0 | retro a 38° in curva lenta, non si gira | col motore dietro la trazione è buona: meno traverso (a memoria) | più difficile | la barra dietro dura toglie peso alla ruota interna |
| Avviso prima di scivolare | in appoggio il muso è al limite, il dietro all'82%: avvisa | leggero sottosterzo (a memoria) | uguale | — |
| Drift | 2,7 s tenuti | difficile, non è nata per quello (a memoria) | più facile | controsterzo assistito |
| Asperità | uguale a prima | — | non giudicato | — |
| Bagnato | oggi solo la frenata (44,3 m) | — | non giudicato | — |

**Reazioni al contrario del vero:** nessuna nuova. Una barra dietro più dura che toglie sottosterzo e rende il retro più vivace va nel verso giusto: sulle 911 vere si regola così (a memoria).

**Scelte per Lorenzo:**
1. Col gas a fondo e senza TC, nelle curve lente il retro va a 38°. Ti piace perché chiudi la curva col gas, o è troppo?
2. Togliendo il gas forte ad alta velocità il retro parte più del doppio di prima (da 4° a 9°). È il carattere «il retro ti saluta» che vuoi tenere?
3. Da tastiera il muso resta largo perché lo sterzo è tutto o niente: lì serve un intervento sullo sterzo, non sull'assetto.

## 5. Non va
1. **Parabolica al 90%: 0 giri validi con l'originale e con la nuova**, testacoda al metro 3817. Prova: protocollo, `giri · parabolica`. Già aperto. Il curvone preso da solo a 190 adesso è pulito, quindi il problema sta nel giro intero (ipotesi: gas o staccata in uscita).
2. **Senza TC, gas a fondo in curva lenta: 38° di traverso** (prima 16,5°). Prova: `__c.gasInCurva(40,.6,{tc:0})`. Causa in buona parte verificata: con la barra dietro a 0, 22000 e 44000 il traverso è 24,5°, 35° e 38°. Il resto, da 16,5° a 24,5°, viene dalle altre modifiche: ho escluso la convergenza, camber e frenata non li ho isolati. Nuovo.
3. **Gas tolto di colpo a 100 km/h: il retro va a 9°** (prima 4°). Prova: `__c.rilascio(100,.25)`. Causa verificata: la barra dietro (a 0: 1,3°; a 22000: 3,9°; a 44000: 8,9°). Nuovo, non grave: l'auto si riprende.
4. **Originale al limite: 0 giri validi** con tutte e due. Già aperto (dosso e staccata).
5. **Un difetto degli strumenti, non dell'auto.** `tests/collaudo.py` si ferma prima di salvare se l'ultimo file in `collaudi/` non è un collaudo fatto col protocollo (stavolta era `2026-12-18_tutte-auto-piste_versione3.json`: errore KeyError 'protocollo'). Ho ricostruito i quattro file JSON dalle righe stampate e l'ho scritto in una nota dentro ciascuno. Deve sistemarlo chi sviluppa.

## 6. Proverei
1. **Barra dietro (`arbR`) a 22000** invece che a 44000. Misurato, una prova ciascuna e senza margine:
   - sottosterzo a 100 km/h uguale (2,9° contro 2,8°, sterzo al 33%);
   - gas tolto a 100 km/h: +3,9° invece di +8,9°;
   - gas a fondo con TC 0: 35° invece di 38°;
   - riprenderla senza aiuti: testacoda 18 su 100 contro 20 (uguale);
   - curvone a 190 pulito.
   Nei giri: Bacino al 100% 2 su 2 validi, 95,5 s; Originale al 90% 3 su 3, 34,9 s. Con TC 0 al Bacino al 100% resta 0 su 2.
   Lorenzo ha già guidato con la barra a 38000 e a 40000: 22000 è un passo oltre, da sentire.
2. Nient'altro: la convergenza dietro a 0,05 o a 0,15 non cambia niente di misurabile (gas in curva 38,2° contro 38,0°, rilascio 8,9° contro 8,5°).

## 7. Cosa non ho potuto giudicare
- Bagnato e terra, tranne la frenata sul bagnato e il drift sulla terra del protocollo.
- Quale tra camber davanti e frenata aggiunge 8° al gas in curva senza TC: non l'ho isolato.
- Le sensazioni di guida: la registrazione è corta (78 s contro 144 s) e fatta da tastiera. Pochi giri sono un indizio, non una prova.
- La «Retro progressivo», che Lorenzo ha trovato la più divertente: come chiesto, ho provato solo la «Versione 3».

File: `2026-12-18_1100_porchetta-assetto-serie_originale.json`, `2026-12-18_1108_porchetta-assetto-serie_nuova.json`, `2026-12-18_1113_porchetta-assetto-serie_originale_tc0.json`, `2026-12-18_1117_porchetta-assetto-serie_nuova_tc0.json`, `2026-12-18_1108_porchetta-assetto-serie_prove-mirate.txt`.

Guido Stig
