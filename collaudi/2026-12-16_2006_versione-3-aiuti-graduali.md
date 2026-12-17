# Collaudo: Versione 3, aiuti graduali (16 dicembre 2026)

Guida un pilota automatico con riflessi umani (0,15 s), io leggo i numeri. "Prima" = collaudo `1449_freno-motore-15`. Dove scrivo "Versione 2" ho rifatto la prova su quella versione.

## 1. Verdetto
**L'auto di serie è identica a prima.** I livelli bassi (5–30%) funzionano: si sgomma, si derapa, e perdona più che da spento.
**Da correggere: il controllo trazione tra 45 e 55%.** In curva a gas a fondo l'auto quasi non accelera, e tra 55 e 60% c'è uno scalino.

**Impostazioni**
- **Auto:** classica, 1100 kg, trazione posteriore, circa 150 CV, asciutto. Grip davanti e dietro 1,21.
- **ABS** (antibloccaggio dei freni): classico, acceso in tutte le prove.
- **TC** (controllo trazione, toglie gas se le ruote motrici pattinano): 60%, priorità alla curva 100%.
- **ESP** (controllo stabilità, frena una ruota per raddrizzare l'auto): spento.
- **Controsterzo assistito:** 60%. **Rete anti-testacoda:** 100%, da 32° di traverso.
- Diverso dal valore di serie: niente, nel protocollo.

**Prove sui livelli:** TC a 0, 5, 10, 15, 30, 45, 55, 60% con ESP spento; ESP agli stessi livelli con TC spento; poi 10+10. Fondo asciutto, bagnato (grip 70%) e terra; potenza di serie e 250 kW (340 CV); trazione posteriore, anteriore, integrale.
"Senza aiuti" = controsterzo assistito e rete spenti; TC ed ESP al livello scritto.

## 2. Cosa è cambiato
**Di serie niente.** 56 prove, 0 differenze oltre il margine. Unica differenza grezza: correzioni di volante in Parabolica 11,2 → 11,0 al minuto.
In più ho confrontato Versione 2 e 3 bit per bit, con TC ed ESP a 0 o da 60% in su: 64 prove, tutte identiche.

**TC, livello per livello** (trazione posteriore)

| TC | 0–50 km/h | 0–50, Versione 2 | Scivolamento massimo in partenza | Gas a fondo in curva da 60, dopo 3 s | Giro al limite | Bagnato 250 kW, gas di colpo: testacoda su 100 |
|---|---|---|---|---|---|---|
| spento | 2,12 s | – | 18 km/h | 69 km/h | 33,30 s | 53 |
| 5% | 2,03 | 1,98 s | 11 | 71 | 33,20 | 7 |
| 10% | 2,01 | 2,00 | 9 | 71 | 33,13 | 0 |
| 15% | 2,00 | – | 7,5 | 71 | 32,84 | 0 |
| 30% | 1,97 | 2,11 | 3,5 | 67 | **32,57** | 0 |
| 45% | 1,99 | 2,21 | 0,9 | **59** | 32,85 | 0 |
| 55% | **2,01** | 2,28 | 0 | **57** | 32,93 | 0 |
| 60% | **2,32** | 2,32 | 0 | 64 | 32,63 | 13 |

Partenza e giro: altri aiuti di serie. Curva e gas di colpo: senza aiuti.

**ESP, livello per livello** (TC spento)

| ESP | Bagnato, via il gas: testacoda su 100 | Traverso medio | Traverso medio, Versione 2 | Drift 250 kW, aiuti di serie (su 10 s) |
|---|---|---|---|---|
| spento | 47 | 40° | 40° | 4,9 s |
| 5% | 0 | 33° | 23° | 4,9 |
| 10% | 0 | 26° | 18° | 4,6 |
| 15% | 0 | 22° | 15° | 4,5 |
| 30% | 0 | 13° | 11° | 4,1 |
| 45% | 0 | 9° | 9° | 2,2 |
| 55% | 0 | 8° | 8° | 1,1 |
| 60% | 0 | 7° | 7° | 0,8 |

Scala regolare, senza scalini. Lascia derapare più della Versione 2 e salva lo stesso.

**10% + 10%.** Non si disturbano: in derapata e gas di colpo vale quasi solo il TC. Bagnato 250 kW, gas di colpo: 47° spenti, 19° col solo TC, 33° col solo ESP, 19° insieme. Drift senza aiuti sul bagnato: 4,7 → 5,4 s, testacoda da 1 a 0 su 9.

**Come dovrebbe sembrare guidarla**
- **5–15%:** sgomma, il retro si muove, ma non scappa di colpo. A 250 kW il gas a fondo in curva a 40 km/h passa da 51 a 3° di traverso. Non è una garanzia: in pista al limite, a 250 kW senza aiuti, si gira ancora.
- **30%:** il livello più riuscito. Giro più rapido, 12 giri puliti su 12 a 250 kW senza aiuti (spento: 0 su 12).
- **45–55%:** in uscita di curva sembra che manchi motore.

## 3. Pagella (auto di serie: numeri uguali, voti uguali)
**Giro pulito: 8 (prima 8)**
- *Provato:* tre piste con aiuti di serie; originale anche senza aiuti.
- *Va bene:* tutti i giri di serie validi, 9,5° al limite.
- *Toglie punti:* bagnato senza aiuti, nessun giro valido a TC ed ESP spenti.
- *Per un punto in più:* giri validi sul bagnato senza aiuti.

**Frenata: 8 (prima 8)**
- *Provato:* 50, 100, 150 km/h, in curva, bagnato, con e senza ABS.
- *Va bene:* 33,1 m da 100 km/h; in curva 5° di traverso.
- *Toglie punti:* senza ABS si blocca anche il retro per 2,0 s.
- *Per un punto in più:* retro che non si blocca senza ABS.

**Accelerazione: 8 (prima 8)**
- *Provato:* da fermo e gas in curva, TC di serie e spento, anche 250 kW.
- *Va bene:* 0–100 in 6,3 s; gas in curva senza aiuti 16°, nessun testacoda.
- *Toglie punti:* bagnato a 250 kW senza aiuti, 53 testacoda su 100 col TC spento. Il voto vale per l'auto di serie: col TC a 45–55% darei 6.
- *Per un punto in più:* bagnato senza aiuti sotto 30°.

**Sterzo: 7 (prima 7)**
- *Provato:* tenuta, colpi di volante, scarto, slalom, via il gas, con e senza aiuti.
- *Va bene:* risposta in 0,16–0,25 s; via il gas a 80 km/h il retro non parte mai, nemmeno senza aiuti.
- *Toglie punti:* con gli aiuti il retro parte nel 24% delle prove, senza nel 13%.
- *Per un punto in più:* aiuti che non peggiorano l'auto ad alta velocità.

**Drift: 4 (prima 4)**
- *Provato:* 9 inneschi per prova, di serie, senza TC, 250 kW, terra.
- *Va bene:* 250 kW senza TC 4,9 s, nessun testacoda.
- *Toglie punti:* di serie 0,7 s.
- *Per un punto in più:* ora c'è una strada senza toccare l'assetto, i livelli bassi. Sul bagnato col TC al 10% tiene 5,6 s contro 1,5 di serie.

**Asperità: 7 (prima 7)**
- *Provato:* dossi, cunette, buche, conche, crepe; salto, cunette e buche anche a gas aperto a tutti i livelli di TC.
- *Va bene:* salto a gas aperto, 0° di traverso a ogni livello; la ruota riprende presa in 0,5 s al 5–15% e in meno di 0,1 s dal 30%.
- *Toglie punti:* cunette a 60 km/h, ruota scarica il 64% del tempo.
- *Per un punto in più:* ruote più a contatto sulle cunette.

## 4. Rispetto a un'auto vera (Mazda MX-5)
[CD] = misura di Car and Driver, in `auto_vera.md`. Il resto è a memoria.

| Comportamento | Gioco | Auto vera | Confronto | Cosa crea la differenza |
|---|---|---|---|---|
| Tenuta di lato | 1,24 g | 0,90 g [CD] | Più facile, +38% | Grip e mescola |
| Frenata da 100 km/h | 33,1 m | circa 38 m (calcolata da [CD]) | Più facile, −13% | Grip e mescola |
| Accelerazione | 0–100 in 6,3 s | 0–96,6 in 5,9 s [CD] | Simile (traguardi diversi) | – |
| Via il gas in curva | Chiude 21% | Chiude un po' (a memoria) | Verso giusto | Freno motore |
| Gas in curva, senza aiuti | 16° a 40 km/h | Scivola poco e si riprende (a memoria) | Simile | Potenza, barra |
| Avviso prima di scivolare | Muso per primo, 2–3° | Muso per primo (a memoria) | Simile | Barra anteriore |
| Drift senza TC | 3,5 s su 10 | Si innesca, costa fatica (a memoria) | Verso giusto, manca un numero | Barra anteriore |
| TC ed ESP "sportivi" | Concedono scivolamento, poi intervengono | Lo stesso principio (a memoria) | Verso giusto | Cursori TC ed ESP |
| Asperità | Cunette: ruota scarica 64% | Quasi sempre a contatto (a memoria) | Più difficile | Ipotesi: gomma rigida |
| Bagnato, senza aiuti | 47 testacoda su 100 | Perdona di più (a memoria) | Più difficile | Già aperto |

**Reazioni al contrario del vero:** nessuna nuova. Però tra 45 e 55% un TC più permissivo accelera meno in curva di uno severo: è al contrario di quello che promette il cursore.

**Scelte che toccano a te**
1. L'ESP al 5–10% lascia derapare più di prima (26° contro 18° al 10%): è la libertà che volevi?
2. Al 5% col bagnato e 250 kW il TC salva quasi sempre, l'ESP quasi mai (47 testacoda su 100 contro 53 da spento): va bene che il 5% di ESP sia quasi "spento"?

## 5. Non va
> **Attenzione:** i punti 1, 2 e 3 (difetti A, B e C), le tabelle del punto 2 e i consigli del punto 6 descrivono il TC **prima** delle correzioni. Lo stato attuale è in fondo, in «Ricontrollo dopo le correzioni».

1. **TC 45–55%: in curva a gas a fondo manca spinta** (nuovo). Da 60 km/h, dopo 3 s: 57–59 km/h, contro 64 al 60% e 69 da spento. Peggio con l'integrale: 56 contro 71. Con 250 kW integrale: 56 contro 74. Nella Versione 2, da 40 km/h, tutti i livelli uscivano a 48: ora 43–44.
   *Causa, misurata ruota per ruota:* basta che una ruota scarica pattini di 1 km/h e il TC chiude il gas a tutte. Resta lì, in equilibrio, senza riprendere presa. A 250 kW, al 55% la ruota posteriore esterna spinge 774 N; al 60%, dove il limite è ruota per ruota, 2084 N.
   Si comincia a sentire già al 30% (67 km/h, integrale 64).
2. **Scalino tra 55 e 60%** (nuovo). 0–50 in 2,01 contro 2,32 s; bagnato, dopo 3 s, 53,9 contro 44,3 km/h. Nella Versione 2 era graduale: 2,28 e 2,32.
   *Causa, letta nel codice e coerente coi numeri:* sotto il 60% la ruota che supera il limite usa tutto il grip e salta la prevenzione, che al 60% si ferma all'82%.
3. **Tremolio del gas con integrale a 250 kW** (nuovo). Al 55%, gas a fondo in curva da 60 km/h: la spinta alterna +0,06 e −0,07 g a ogni passo di fisica. Al 45% succede in partenza, 33 inversioni al secondo. Con la potenza di serie e con la trazione posteriore o anteriore non l'ho trovato. È piccolo e velocissimo: dovrebbe sentirsi poco, ma non ho provato suono e vibrazione.
4. **Integrale a 250 kW senza aiuti:** livelli bassi non migliori di spento in pista. Testacoda su 12 giri: spento 8, 5–10% 10, 15% 12, 30% 7. Al limite il caso pesa, quindi è un indizio. Anche al 60% sono 7, come nella Versione 2.
5. **Già aperti:** bagnato senza aiuti, cunette, retro che si blocca senza ABS, drift di serie.

**A posto:** nessun NaN (numero impossibile che blocca la fisica), nessun errore. Spie: al massimo circa 4 accensioni al secondo, sulle cunette. Nessun rimbalzo in atterraggio. Trazione anteriore regolare, a parte il difetto 1.

**Come rifarle:** `tests/collaudo.py --extra prova.js` con
`()=>[0,.15,.3,.45,.55,.6].map(tc=>[tc,__c.accelera({tc}).da_0_a_50,__c.gasInCurva(60,.4,{tc}).kmh_finali,__c.gasInCurva(60,.4,{tc,drive:'awd'}).kmh_finali])`
Tremolio: la stessa curva con `{tc:.55,esc:0,csAssist:0,spinGuard:0,drive:'awd',kW:250}`, leggendo `__sim.tel.ax` a ogni passo.

## 6. Proverei
1. **Per chi guida oggi: 30% invece di 45–55%.** Provato: giro 32,57 s contro 32,85–32,93, scivolamento massimo 3,5 km/h in partenza.
2. **Per chi sviluppa (ipotesi, non provata):** sotto il 60% limitare la spinta ruota per ruota, come al 60%, e non chiudere il gas a tutte per colpa di una. Curerebbe 1 e forse 3.
3. **Bloccaggio del differenziale** (quanto le due ruote motrici girano legate) **30 → 100%: non è la cura.** Provato a 250 kW integrale: al 30% di TC aiuta, da 62 a 74 km/h dopo 1,5 s; al 55% no, da 56 a 58.

L'assetto di serie non va toccato.

## 7. Cosa non ho potuto giudicare
- Se è divertente, e se il tremolio si sente su suono e vibrazione.
- L'aspetto delle spie sullo schermo: ho contato solo quando si accendono.
- Gas dosato a metà: ho provato quasi sempre gas a fondo.
- Le auto "corta" e "lunga", lo stile Simulazione e la gara contro avversari ai livelli bassi.
- TC ed ESP insieme ad altri livelli: solo 10+10 e 60+60.

Dati: `collaudi/2026-12-16_2006_versione-3-aiuti-graduali.json`.

---
## Ricontrollo dopo le correzioni (16 dicembre 2026)

**Verdetto: B e C chiusi, A chiuso solo con la trazione posteriore. È nato un difetto nuovo: tra 40 e 50% l'auto può mettersi di traverso più che al 35 e al 60%.** Fino al 35% i livelli sono buoni.

**Cosa è cambiato nel TC:** fino al 35% lascia pattinare (da 16 a 7 km/h); dal 40% non lascia pattinare e previene in parte (85–100%); dal 60% come prima.

**Impostazioni:** auto di serie, ESP spento, ABS classico, priorità alla curva 100%. Se non scrivo altro: controsterzo assistito e rete anti-testacoda **spenti**. TC a 0, 10, 25, 35, 40, 50, 60%; trazione posteriore, anteriore, integrale; 110 e 250 kW; asciutto, bagnato (grip 70%), terra; gas a fondo e a metà. Curve a 50, 80 e 100 km/h, 3 secondi di gas. Protocollo completo non rifatto.

### I difetti di prima
| Difetto | Stato | Numeri di adesso |
|---|---|---|
| A. Manca spinta in curva | **Chiuso** con la posteriore. **Resta in parte** al 25–35% con anteriore e integrale | Da 80 km/h, 35% contro 60%: posteriore 84 e 80 km/h; anteriore 69 e 75 (spento 74); integrale 82 e 84 (spento 91) |
| B. Scalino 55→60% | **Chiuso** | 0–50 km/h 2,27 → 2,32 s; bagnato dopo 3 s 45,6 → 44,3 km/h |
| C. Tremolio della spinta | **Chiuso** nelle prove fatte | Massimo 2 inversioni al secondo, prima 239 |
| D. Integrale 250 kW in pista | **Non era un difetto, era il caso** | Vedi sotto |

**D, con 30 giri per livello** (10 ritmi, 3 varianti minime dell'auto). Testacoda: spento 27; 5% 16; 10% 19; 15% 24; 25% 18; 35% 16; 40% 18; 50% 16; 60% 18. Nessun livello è peggio di spento. Al 15% il vantaggio è troppo piccolo per dirlo. Resta un'auto difficile. Con gli altri aiuti di serie: nessun testacoda.

### Difetto nuovo: E. Tra 40 e 50% il retro parte di più
Traverso massimo, gas a fondo:

| Prova | 35% | 40% | 50% | 60% | spento |
|---|---|---|---|---|---|
| Integrale 250 kW, asciutto, 80 km/h | 3° | **30°** | 9° | 5° | 7° |
| Integrale 250 kW, bagnato, 100 km/h | 6° | **29°** | 16° | 6° | 105° |
| Posteriore 110 kW, bagnato, 100 km/h | 7° | **38°** | 21° | 13° | 73° |
| Posteriore 250 kW, bagnato, 100 km/h | 10° | **59°** | 32° | 16° | 64° |

- **Succede anche a metà gas:** posteriore 250 kW, bagnato, 9° al 35% e 60° al 40%.
- **Gli altri aiuti di serie non sempre lo coprono:** integrale 250 kW asciutto 37° al 40%. Posteriore 110 kW bagnato 13°.
- **Dove non c'è:** posteriore sull'asciutto, anteriore, integrale a 110 kW sull'asciutto. Con l'integrale sull'asciutto comincia già a 150 kW (9°).
- **Gas di colpo, posteriore 110 kW bagnato, col pilota che corregge:** testacoda su 100: 35% 0, 40% 20, 50% 5, 60% 0.
- **Causa verificata:** al 40% la priorità alla curva vale l'85%. Al 60%, abbassando solo quel cursore all'85%, escono gli stessi identici numeri. Quel poco di spinta in più basta a togliere tenuta alle gomme già al limite.
- **Cura provata su una copia temporanea, non nel gioco:** dal 40% in su priorità alla curva piena, e graduale solo il limite sul dritto. Il traverso torna quello del 60% in tutte le prove qui sopra. La partenza resta graduale: 2,17 → 2,32 s dal 40 al 60%. Prezzo: in curva i livelli dal 40 al 60% diventano uguali tra loro.

### Il passaggio 35→40%: si sente?
- **Posteriore, asciutto:** poco. 0–50 km/h 1,98 → 2,13 s, uscita di curva da 80 km/h 84 → 83. Sparisce la sgommata, come dice il cursore.
- **Anteriore:** sì. Da 80 km/h, dopo 3 s: 69 → 78 km/h (110 kW), 69 → 84 (250 kW). Salendo di livello l'auto tira di più: è al contrario di quello che ci si aspetta.
- **Integrale potente, e bagnato:** sì, ed è il difetto E.
- **Terra:** no con la posteriore (11 → 13°). Con l'integrale a 250 kW 13 → 27°.

### Gas a metà
Regolare. Con 110 kW sull'asciutto, posteriore e integrale: da spento al 35% quasi nessuna differenza, perché le ruote pattinano poco o niente. Restano A (anteriore) ed E.

### Altre auto e stile Simulazione, TC al 10%
Aiuti di serie, salvo dove scritto. Nessun NaN e nessun errore; salto senza sbandare.
- **Corta** (anteriore): guidabile. Giri validi ai tre ritmi provati, massimo 20° di traverso, come da spento.
- **Lunga** (posteriore, più potente): guidabile fino al 92% del ritmo (10°). Al 100% esce di pista, come da spento; al 40 e 60% completa il giro. Gas a fondo in curva 26°, da spento 47.
- **Simulazione:** guidabile fino al 92% (16°). Al 100% si gira (93°), come da spento (97°). Gas a fondo in curva da 60 km/h: testacoda.
- **Simulazione senza controsterzo assistito:** non guidabile al 10%, testacoda a tutti e tre i ritmi, come da spento. Dal 35% regge fino al 92%. È il problema già aperto di questo stile, non del TC.

### Pagella
Non cambia: l'auto di serie non è stata toccata.

### Non verificato
- Suono, vibrazione e aspetto delle spie.
- Gas tra metà e tutto, e gas modulato da una persona.
- Corta, lunga e Simulazione: pochi casi, una sola prova per ritmo.
- La cura di E in pista e in gara: provata solo sul piazzale.
- Le 30 prove di D si somigliano tra loro: dicono che il difetto non c'è, non misurano bene la differenza tra livelli vicini.

Guido Stig, collaudatore

---
**Nota di Claude, dopo il ricontrollo:** il difetto E è stato corretto con la cura provata da Guido (priorità alla curva piena dal 40% in su). Verificato da `tests/aiuti_graduali.py vicini`: dal 40 al 60% traverso uguale in tutti i casi provati. Non rifatto: la prova in pista e in gara di questi livelli. Resta aperto il resto di A: al 25–35%, con trazione anteriore o integrale, in curva a gas a fondo si esce fino a 6–9 km/h più piano che da spento.
