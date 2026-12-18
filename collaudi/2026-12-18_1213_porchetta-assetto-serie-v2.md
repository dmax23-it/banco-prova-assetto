# Porchetta Turbo: assetto di serie versione 2 (barra dietro 22000)

18 dicembre 2026 · Guido Stig · commit e1b1a2a. Confronto con la versione 1 (arbR 44000) e con l'originale, sugli stessi numeri di stamattina.

## 1. Verdetto
**Funziona per quello per cui l'abbiamo fatta: togliendo il gas di colpo a 100 km/h il retro torna a muoversi come nell'originale (+3,9° invece di +8,9°).** Tutti i guadagni sul muso restano. Le staccate sono identiche.
In cambio, nello slalom a 70 km/h il retro torna a dondolare come nell'originale. Il gas a fondo senza TC migliora poco. **Un po' migliore della versione 1 per chi toglie il gas di colpo, uguale nel resto.**

**Impostazioni** (le stesse della volta scorsa). Porchetta Turbo, 1550 kg, motore dietro, trazione posteriore, motore di serie (0-100 in 4,8 s). Asciutto. Modello «Versione 3»: grip 1,21 davanti e 1,452 dietro (1,21 × gomme larghe 1,2). tSlide 0,93, tDrop 25, steerFade 30, trasferimento di peso 100%, sbVel 100, sterzoLim 0, frenoSb 0.
Aiuti: ABS acceso · controllo trazione (TC) 0,6 con priorità alla curva 1 · stabilità (ESP) 0 · controsterzo assistito 0,6 · rete anti-testacoda accesa a 32° · steerRate 2,2.
Le tre versioni differiscono solo in quattro regolazioni:
- **Originale**: barra dietro 0, freni 62% sull'anteriore, camber davanti −1,5°, convergenza dietro 0,15°.
- **Versione 1**: barra 44000, freni 55%, camber −2,4°, convergenza 0,05°.
- **Versione 2**: come la versione 1, con la barra a 22000.

**Variante:** tutto uguale con TC 0. Alcune prove sono «senza nessun aiuto» (TC, controsterzo, rete ed ESP spenti): lo scrivo ogni volta. Due prove sono a 250 kW, e lo scrivo.

Prima ho scritto cosa mi aspettavo. *Barra antirollio*: la barra che collega le due ruote di un asse; più è dura, più quell'asse scivola prima in curva. Dimezzandola dietro, il retro dovrebbe calmarsi al rilascio e col gas, mentre il muso dovrebbe tornare a spingere un filo.
È andata così: sul muso quasi niente (+0,1°), il rilascio è tornato come nell'originale, col gas l'effetto è piccolo.

## 2. Cosa è cambiato (versione 1 → versione 2; fra parentesi l'originale)
*Deriva*: l'angolo tra dove punta la ruota e dove va davvero. *Traverso*: quanto l'auto va di lato rispetto alla direzione in cui punta.

- **Via il gas di colpo a 100 km/h, volante al 25%** (protocollo mirato, aiuti di serie): traverso in più da 8,9° a **3,9°** (orig. 3,9°). Senza nessun aiuto: da 8,4° a 3,4° (orig. 3,5°).
  Dal 20 al 27% di volante, a passi dell'1%, la versione 2 sta tra 2,0° e 3,9° con gli aiuti e tra 3,4° e 5,2° senza; la versione 1 sale fino a 10,8° con gli aiuti e sta a 7-8,5° senza. Dai numeri, il retro *avvisa* invece di partire.
  Oltre il limite di aderenza (dal 28% di volante; il limite a 100 km/h è al 33%) con gli aiuti di serie va da 7,8° a 20°, più della versione 1 (11-16°). Senza aiuti resta sotto i 4°. Lo spiego al punto 5.
- **A 120 km/h senza aiuti, volante al 20-22%**: da 20° a 9-12° (orig. 3-4°); dal 23% in su da 11-19° a 2-7° (orig. 4-6°).
- **Muso**: invariato. Sottosterzo a 100 km/h da 2,8° a 2,9° (orig. 10,8°), volante al limite da 32 a 33% (orig. 83%). In un ingresso a scatto a 100 km/h il muso ruota di 8,2° in 0,3 s e di 17,3° in 0,5 s con tutte e tre: **obbedisce uguale**.
- **Ingresso a scatto senza gas, volante tenuto fermo** (aiuti di serie). Volante a fondo, come guida Lorenzo: traverso da 16,6° a 10,6° (orig. 9,7°). Volante al 50%: da 37,9° a 36,1° (orig. 21,8°), praticamente uguale. Senza aiuti, al 50%: da 25,6° a 19,1° (orig. 15,9°).
- **Gas a fondo in curva lenta, TC 0** (40 km/h, volante al 60%): da 38,2° a **35,2°** (orig. 16,5°), esce a 48 km/h (orig. 70). Volante a fondo: da 28,8° a 20,3° (orig. 10,8°). Senza nessun aiuto (protocollo): da 39,4° a 28° (±1,3), esce a 51 km/h invece che a 40. Mai testacoda.
- **Slalom a 70 km/h** (protocollo, aiuti di serie): ritardo dell'auto sul volante da 0,10 a **0,16 s**, traverso da 4,7° a **14,9°** (±0,1). È uguale all'originale (0,17 s, 14,1°).
  È un effetto di soglia: a 65 e a 75 km/h le tre versioni sono simili (75 km/h: 16-18° tutte). La versione 1 spostava di circa 5 km/h il punto in cui il retro comincia a dondolare. Con la barra a 22, 26 e 30 mila il traverso resta a 14,8°; a 34000 scende a 10,5°, a 38000 a 6,1°.
- **Riprenderla con gli aiuti di serie**: il retro parte 38 volte su 100 invece di 51 (±1), mai in testacoda. Senza nessun aiuto: parte 56 volte su 100 (prima 60) e si gira 18 volte su 100 (prima 20, ±1), come l'originale.
- **Rollio** (quanto la scocca si piega in curva) a 100 km/h: da 3,6° a 4,2° (orig. 5,9°).
- **Parabolica a 90%, aiuti di serie**: 1 giro valido su 3 (89,3 s) invece di 0, ma il margine è ±1: **a volte sì, a volte no**. Il curvone a 190 km/h preso da solo (250 kW) resta pulito: 3,6° (v1 5,0°, orig. 128°, testacoda).
- **Drift, media di 9 inneschi**: aiuti di serie da 2,71 a 2,30 s; senza TC da 3,01 a 2,69 s (meno di 0,4 s, non si sente); 250 kW senza nessun aiuto da 2,83 a 3,33 s. Mai testacoda. Nel complesso: uguale.
- **Frenate, accelerazione da fermo, asperità**: identiche alla versione 1.

**Staccate con lo sterzo, ABS di serie** (da 80 a 140 km/h, volante dall'8 al 35%, 7 combinazioni, una prova ciascuna). Le tre versioni sono **uguali entro pochi decimi**:
nessuna ruota bloccata, nessun testacoda, traverso massimo 2,1-4,1° (v1 2,1-4,1°), metri uguali alla versione 1 (es. 100 km/h al 20%: 32,4 m; orig. 32,0). L'ABS lavora per il 95-97% della frenata.
Senza ABS il traverso massimo va da 4,0° a 13,3° (v1 4,0-12,6°, orig. 3,4-11,7°): blocca prima l'anteriore, mai testacoda.

**Giri del pilota simulato** (aiuti di serie / TC 0):

| | Originale | Versione 1 | Versione 2 |
|---|---|---|---|
| Bacino al 100% | 0/2 validi | 2/2, 95,86 s | **2/2, 95,50 s** |
| Bacino al 100%, TC 0 | 0/2, 5,5 s fuori | 0/2, 1,0 s fuori | 0/2, 1,4 s fuori |
| Bacino al 90% | 2/2, 99,56 s | 2/2, 99,42 s | 2/2, 99,42 s |
| Originale al 90% | 3/3, 35,01 s | 3/3, 34,93 s | 3/3, 34,94 s |
| Originale al 90%, TC 0 | 3/3, 34,99 s | 3/3, 34,90 s | 3/3, 34,91 s |
| Originale al 100% | 0/2 | 0/2 | 0/2 |

## 3. Pagella (versione 1 → versione 2)
**Giro pulito: 7 → 7**
- Cosa ho provato: Originale al 90 e al 100%, Bacino al 90 e al 100%, Dossi e Parabolica al 90%, con gli aiuti di serie e con TC 0; Originale al limite senza nessun aiuto.
- Cosa va bene: Bacino al 100% 2/2 validi (95,50 s), Originale al 90% 3/3, Dossi 3/3, tutti come la versione 1.
- Cosa toglie punti: Parabolica al 90% al massimo 1 giro valido su 3 (±1). Con TC 0: 0 validi e 210 s fuori pista (±45); ipotesi: il pilota simulato resta incastrato contro il muro (9 urti, 11 correzioni al minuto). Originale al limite: 0/2 in tutte le versioni.
- Cosa servirebbe per un punto in più: capire l'uscita del curvone della Parabolica nel giro intero (metri 3850-3960).

**Frenata: 8 → 8**
- Cosa ho provato: protocollo, più 7 staccate con lo sterzo da 80 a 140 km/h, con ABS e senza.
- Cosa va bene: con l'ABS mai bloccata, mai oltre 4,1° di traverso, mai testacoda; metri uguali alla versione 1.
- Cosa toglie punti: senza ABS, a 100 km/h col volante al 20%, il traverso arriva a 13,3° (v1 12,6°): una differenza che non si sente.
- Cosa servirebbe per un punto in più: niente che l'assetto possa dare.

**Accelerazione: 6 → 6**
- Cosa ho provato: da fermo; gas a fondo in curva a 40 e a 60 km/h con TC, con TC 0 e senza nessun aiuto; 250 kW con TC 0.
- Cosa va bene: col TC il retro sta fermo (3,2°). Senza nessun aiuto, a 40 km/h, da 39° a 28°, e l'auto esce a 51 km/h invece che a 40.
- Cosa toglie punti: con TC 0 e volante al 60% fa ancora 35° (v1 38°, orig. 16,5°). La misura chiave si è mossa di 3°: il voto non cambia. A 250 kW con TC 0 da 18,9° a 20,9°.
- Cosa servirebbe per un punto in più: il differenziale un po' più libero (punto 6).

**Sterzo: 7 → 7**
- Cosa ho provato: tenuta a 60 e a 100 km/h, colpi di sterzo, slalom da 60 a 80 km/h, scarti, rilasci a 60, 80, 100 e 120 km/h (sterzo dal 20 al 36% a 100 e a 120), ingressi a scatto, con gli aiuti e senza.
- Cosa va bene: rilascio a 100 km/h da +8,9° a +3,9°. Volante a fondo a 100 km/h da 16,6° a 10,6°. Muso e sottosterzo invariati.
- Cosa toglie punti: slalom a 70 km/h, ritardo da 0,10 a 0,16 s e traverso da 4,7° a 14,9°. Oltre il limite, togliendo il gas con gli aiuti di serie, fino a 20°. Un guadagno e una perdita: il voto resta.
- Cosa servirebbe per un punto in più: lo slalom della versione 1 col rilascio della versione 2. Con la sola barra non si può: a 34000 lo slalom migliora (10,5°), ma il rilascio torna verso i 6-7°.

**Drift: 7 → 7**
- Cosa ho provato: 9 inneschi per prova: con gli aiuti di serie, senza TC, coi riflessi perfetti, a 250 kW senza aiuti, sulla terra.
- Cosa va bene: mai testacoda; a 250 kW senza aiuti tenuto da 2,83 a 3,33 s, l'innesco peggiore da 1,0 a 1,5 s.
- Cosa toglie punti: con gli aiuti di serie da 2,71 a 2,30 s; l'innesco peggiore resta sotto 1,5 s.
- Cosa servirebbe per un punto in più: niente che la barra possa dare.

**Asperità: 7 → 7**
- Cosa ho provato: le 12 prove del protocollo.
- Cosa va bene: identiche alla versione 1; il curvone a 190 è pulito.
- Cosa toglie punti: sul dosso a 120 km/h la pancia tocca a 5 m/s (c'era già).
- Cosa servirebbe per un punto in più: non dipende dalla barra.

## 4. Rispetto a un'auto vera
L'MX-5 di `auto_vera.md` ha il motore davanti: **non vale** per la Porchetta, che l'ha dietro. Come riferimento resta la 964 Turbo, coi numeri del progettista: 0,90 g dal forum Rennlist e circa 34 m da 100 km/h, presi dal collaudo del 17 dicembre e non verificati da me. Il resto è a memoria. Il confronto è ad armi pari: aiuti accesi con aiuti accesi.

| Comportamento | Gioco, versione 2 | Auto vera | Più facile / uguale / più difficile | Cosa crea la differenza |
|---|---|---|---|---|
| Tenuta | 1,25 g | circa 0,90 g (progettista) | più facile, +40% | grip del modello di guida, mescola |
| Frenata da 100 | 33,1 m, mai bloccata | circa 34 m (progettista) | uguale | — |
| Accelerazione | 0-100 in 4,8 s | non ho la misura | — | — |
| Via il gas in curva | chiude del 24% a 80 km/h; a 100 km/h il retro va a +3,9° | motore dietro: il muso chiude, il retro può partire (a memoria) | uguale come verso | barra dietro |
| Gas in curva, TC 0 | 35° a 40 km/h, non si gira | motore dietro: buona trazione, poco traverso (a memoria) | più difficile | differenziale (diffL 0,4) insieme alla barra |
| Avviso prima di scivolare | sottosterzo leggero, 2,9° | leggero sottosterzo (a memoria) | uguale | — |
| Drift | 2,3 s tenuti (aiuti di serie) | difficile da tenere (a memoria) | più facile | controsterzo assistito |
| Asperità | uguale a prima | — | non giudicato | — |
| Bagnato | solo la frenata: 44,3 m | — | non giudicato | — |

**Reazioni al contrario del vero:** nessuna nuova.

**Scelte per Lorenzo:**
1. Lo slalom a 70 km/h torna «vivo» come nell'originale (14,9°). È un prezzo che accetti per il rilascio più calmo?
2. Col gas a fondo e TC 0, nelle curve lente il retro fa ancora 35°. Lo vuoi così per chiudere la curva col gas, o vuoi provare il differenziale a 0,35 (punto 6)?

## 5. Non va
1. **Gas a fondo in curva lenta con TC 0: 35°** (orig. 16,5°). Prova: `__c.gasInCurva(40,.6,{tc:0})`. Già aperto, migliorato di 3°.
   Causa verificata in buona parte: il differenziale. Con `diffL` 0,2 / 0,3 / 0,35 / 0,4 il traverso è 3,8° / 8,1° / 14,4° / 35,2°.
   Il salto tra 0,35 e 0,4 è molto ripido. Ipotesi: un'auto vera non ha una soglia così netta, e questo sarebbe da guardare nel modello del differenziale.
2. **Slalom a 70 km/h: torna come l'originale** (0,16 s, 14,9°). Prova: `__c.slalom(70)`. Nuovo rispetto alla versione 1. Causa verificata: la barra dietro (soglia tra 30000 e 38000).
3. **Gas tolto oltre il limite con gli aiuti di serie: fino a 20°** a 100 km/h col volante al 30-32%. Prova: `__c.rilascio(100,.30)`. C'era anche nella versione 1 (12°) e nell'originale oltre il 33%.
   Causa verificata: il controllo trazione (TC). Senza aiuti 3,6°, col solo TC 7,5°, col solo controsterzo 3,9°, con tutti 17,7°. Ipotesi: il TC con la priorità alla curva taglia il gas mentre l'auto è già al limite, e il taglio fa da rilascio anticipato. Non dipende dall'assetto. Da segnalare a chi sviluppa.
4. **Parabolica al 90%**: con TC 0, 210 s fuori pista (±45) e 9 urti al muro. Ipotesi: il pilota simulato resta incastrato, quindi è un difetto della prova. Il problema di fondo nel giro intero era già aperto.
5. **A 120 km/h, senza aiuti, col volante al 20-22%: il retro va a 9-12° al rilascio** (orig. 3-4°). Prova: `__c.rilascio(120,.2,{tc:0,csAssist:0,spinGuard:0})`. Era peggio nella versione 1 (20°).

## 6. Proverei
1. **Bloccaggio del differenziale (`diffL`) da 0,4 a 0,35**, misurato sulla versione 2, una prova ciascuna:
   - gas a fondo a 40 km/h con TC 0 da 35,2° a 14,4°, esce a 70 km/h invece che a 48;
   - senza aiuti da 28° a 13,6°;
   - a 250 kW con TC 0 da 20,9° a 15,4°;
   - in uscita a 60 km/h col volante al 30% da 11,3° a 8,5°;
   - drift senza TC da 2,69 a 2,37 s (meno di 0,4 s: non si sente);
   - sottosterzo, rilascio, slalom e «riprenderla» identici.
   Attenzione: `diffL` sta tra i parametri del motore, non tra le regolazioni dell'assetto di serie. E una curva che si chiude col gas a Lorenzo piace: a 0,35 se ne perde metà.
2. **Barra dietro a 30000**: non la consiglio. Lo slalom resta a 14,8°, il rilascio sale a 5,9°, il gas con TC 0 a 36,5°. È peggio della versione 2 su tutto.
3. Nient'altro: la scelta tra slalom e rilascio la fa la barra, e la decide Lorenzo guidando.

## 7. Cosa non ho potuto giudicare
- Le sensazioni: dopo la versione 2 non c'è ancora una registrazione di Lorenzo.
- Bagnato e terra, tranne la frenata sul bagnato e il drift sulla terra del protocollo.
- Il «Retro progressivo»: come chiesto, ho provato solo la «Versione 3».
- `diffL` 0,35 nei giri interi: non l'ho girato in pista.

File: `2026-12-18_1213_porchetta-assetto-serie-v2.json`, `2026-12-18_1218_porchetta-assetto-serie-v2_tc0.json` (protocollo, salvati direttamente da `tests/collaudo.py` con `--contro`: niente errore KeyError, niente ricostruzione), `2026-12-18_1213_porchetta-assetto-serie-v2_prove-mirate.txt` (prove mirate, con gli script).

---
*A margine.* La barra l'ho scelta io e il rilascio è tornato al suo posto: precisione da 240 passi al secondo. Lo slalom a 70? La curva di Edi, ovvio: i birilli li ha messi lui. E con TC 0 il retro a 35° è colpa del differenziale, non mia. Mah.

Guido Stig
