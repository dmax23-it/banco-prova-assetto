# Collaudo: cinque piste nuove, tre fondi nuovi (17 dicembre 2026)

Guida un pilota automatico con riflessi umani (0,15 s), io leggo i numeri. Provate tre piste su cinque: Vetro Nero, I Tre Guadi, Serpente a Sonagli.

## 1. Verdetto
**L'auto è rimasta uguale**: protocollo fisso, 56 prove, 0 misure cambiate oltre il margine. **Le tre piste si guidano con gli aiuti di serie** (tutti i giri validi, al 90 e al 100% del ritmo).
**Ma il ghiaccio scopre un difetto serio:** frenare a fondo con due ruote sul ghiaccio e due sull'asfalto fa girare l'auto, anche dritti, con ABS e aiuti accesi. Da sistemare o da decidere prima di pubblicare.

**Impostazioni**
- **Auto:** classica, 1100 kg, trazione posteriore, potenza di serie (circa 150 CV). Grip davanti e dietro 1,21.
- **ABS** (antibloccaggio dei freni): classico, acceso. **Controllo trazione (TC):** 60%, priorità alla curva 100%. **Stabilità:** spenta. **Controsterzo assistito:** 60%. **Rete anti-testacoda:** 100%, da 32°.
- Tutto di serie, niente di diverso.

"Senza aiuti" = TC, stabilità, controsterzo e rete spenti; **l'ABS resta acceso**. "Di traverso" = gradi tra dove punta il muso e dove va l'auto. Ogni prova mirata è ripetuta 3 volte con peso e grip appena diversi. "Testacoda" = oltre 70° di traverso, o 90° rispetto alla strada.

## 2. Cosa è cambiato rispetto a prima
**Per l'auto, niente.** Un solo valore su 56 prove non è identico alla cifra: le correzioni al minuto in Parabolica, 11,2 → 11 (margine 0,6). Non viene dalle piste nuove: la versione già salvata in git, senza queste modifiche, dà 11 anche lei. Nessuno lo sentirebbe.

### Vetro Nero
**Mezza lastra (metri 300–395), ruote destre sul ghiaccio e sinistre sull'asfalto.** Mi aspettavo: tira verso l'asfalto, ma con l'ABS si tiene.

| Cosa fai | 60 km/h | 90 km/h | 120 km/h |
|---|---|---|---|
| Freno a fondo, di serie | 47°, si ferma storta | **testacoda 3 su 3** | **testacoda 3 su 3** |
| Freno a fondo, senza aiuti | 55° | testacoda 3 su 3 | testacoda 3 su 3 |
| Freno al 50%, di serie | 2° | 3° | 3° |
| Freno al 65%, di serie | 7° | 9° | 10° |
| Gas a fondo o via il gas, di serie | 1° | 1° | 1–2° |
| Stessa frenata, tutto asfalto | 0°, 12 m | 1°, 26 m | 1°, 46 m |

- **Non è colpa del pilota:** con riflessi perfetti si gira lo stesso a 90 e 120.
- **Si salva solo mollando il freno:** dopo 0,5 s resta a 7–10°, dopo 0,8 s a 14–18°.
- Gas a fondo **senza toccare il volante**, di serie: da 60 km/h la tira sul ghiaccio e finisce a muro 3 volte su 3. Se dopo un secondo correggi, 4°.

**Lastra intera (2022–2062): prevedibile.** Frenata dritta, anche senza aiuti: massimo 2°. Da 90 km/h 49 m invece di 27. Con un quarto di volante per 0,6 s: 11–16° di serie, 15–25° senza aiuti, e si riprende. Con mezzo volante senza aiuti, testacoda a 90 e 120.

### I Tre Guadi
- **Guadi dritti:** nessuno scarto, a mani ferme, fino a 140 km/h. L'acqua frena molto: via il gas da 100 km/h, in 27 m scendi a 80.
- **Guado in curva** (raggio 75 m; la linea consiglia circa 90 km/h). Di serie tenendo 90: 6°; frenando a 90: 10°, a 100: **43°** (asfalto 6°). Senza aiuti tenendo 80: 11°, a 90: **testacoda 3 su 3** (asfalto 3°). Senza aiuti, a 90 via il gas: solo 6°.
- **Pavé, frenata:** quasi uguale all'asfalto. Da 80 km/h 22 → 23 m, da 110 40 → 42 m. Massimo 3°.
- **Pavé, curva del borgo** (raggio 40 m; la linea consiglia 84). Di serie a 80: 4° (asfalto 3°). A 90: **23°**, l'asfalto 4° e muso che allarga. Senza aiuti a 85: testacoda 3 su 3, l'asfalto 3°.

### Serpente a Sonagli
- **Gobbe, dritti, di serie:** 0° fino a 120 km/h. Stacca da circa 110, come da progetto. Uscendo dalla prima curva e tenendo il gas a fondo arrivi alle gobbe a 130, esci a 134: 5°, nessun urto della pancia.
- **Gobbe, un po' storti, di serie:** entrando storto di 3° tiene fino a 130 (8°). A 140 basta 1° e finisce a muro 3 volte su 3; sul piatto 1°. Con la potenza di serie però a 140 non ci arrivi.
- **Gobbe col volante girato** (10% per mezzo secondo), di serie: 12° a 100, 20° a 110, **testacoda a 120**. Sul piatto 3, 4 e 5°.
- **Gola a U: bene.** Da 50 a 90 km/h massimo 3°, uguale senza aiuti. Frenata a 80 nella curva stretta: 5°.

## 3. Pagella
**Giro pulito: 8 (prima 8)**
- *Provato:* protocollo, più Vetro, Guadi e Serpente al 90 e 100%, di serie e senza aiuti.
- *Va bene:* di serie tutti validi, massimo 11°. Al 100%: Vetro 67,6 s, Guadi 80,9 s, Serpente 57,7 s.
- *Toglie punti:* senza aiuti il pilota umano chiude solo 1 giro valido su Vetro e 1 su Serpente, nessuno sui Guadi.
- *Per un punto in più:* giri validi senza aiuti. Basta il controsterzo assistito al 60%: al 90% del ritmo tutti validi.

**Frenata: 6 (prima 8)**
- *Provato:* protocollo, più mezza lastra, isola di ghiaccio, lastra intera, acqua e pavé, con e senza aiuti.
- *Va bene:* asfalto identico a prima (100 km/h in 33,1 m, 0°). Lastra intera e pavé dritte.
- *Toglie punti:* testacoda 3 su 3 a 90 e 120 sulla mezza lastra, di serie. È questa misura che sposta il voto: il difetto c'era già, mancava la prova.
- *Per un punto in più:* sotto 15° in quella prova, anche senza aiuti.

**Accelerazione: 8 (prima 8)**
- *Provato:* protocollo, più partenze da fermo su ghiaccio, acqua e pavé, con e senza aiuti.
- *Va bene:* dritta ovunque, massimo 1°. Su 34 m: asfalto 3,4 s, pavé 3,6, ghiaccio 5,8.
- *Toglie punti:* senza aiuti, gas a fondo sul pavé in curva a 80 km/h: testacoda 3 su 3 (asfalto 10°).
- *Per un punto in più:* la stessa prova sotto 30°.

**Sterzo: 7 (prima 7)**
- *Provato:* protocollo, più volante sulla lastra intera e sulle gobbe, con e senza aiuti.
- *Va bene:* numeri identici. Sul ghiaccio scivola con gradualità.
- *Toglie punti:* gobbe a 120 km/h col 10% di volante: testacoda, di serie.
- *Per un punto in più:* quella prova sotto 30°.

**Drift: 4 (prima 4)**
- *Provato:* solo il protocollo, con e senza aiuti, anche a 250 kW.
- *Va bene:* 250 kW senza TC 4,9 s su 10.
- *Toglie punti:* di serie 0,7 s, come prima.
- *Per un punto in più:* uno stile "drift" a parte (ipotesi).

**Asperità: 7 (prima 7)**
- *Provato:* protocollo, più gobbe, gola e pavé, con e senza aiuti.
- *Va bene:* gobbe a 120: atterra a 1,4 m/s, nessun urto di pancia.
- *Toglie punti:* cunette a 60 km/h: ruota scarica il 64% del tempo, come prima.
- *Per un punto in più:* ruote più a contatto sulle cunette.

## 4. Rispetto a un'auto vera (Mazda MX-5)
[CD] = misura di Car and Driver in `auto_vera.md`. Il resto è **a memoria**. La MX-5 ha la stabilità di serie, il gioco no.

| Comportamento | Gioco | Auto vera | Confronto | Cosa crea la differenza |
|---|---|---|---|---|
| Tenuta di lato | 1,24 g | 0,90 g [CD] | Più facile, +38% | Grip e mescola |
| Frenata da 100 km/h | 33,1 m | circa 38 m (calcolata da [CD]) | Più facile, −13% | Grip e mescola |
| 0–100 km/h | 6,3 s | 5,9 s fino a 96,6 [CD] | Circa uguale | – |
| **Frenata, due ruote sul ghiaccio** | Testacoda a 90 | Tira, ma con l'ABS si tiene; spazio più lungo | **Più difficile** | ABS, ripartizione dei freni |
| Ghiaccio | 35% del grip dell'asfalto | 10–20% | Più facile, voluto | Grip del fondo |
| Via il gas in curva, 80 km/h | Chiude del 21% | Chiude un po' | Verso giusto | Freno motore |
| Gas in curva, senza aiuti, 40 km/h | 16° | Scivola poco e si riprende | Simile | TC |
| Avviso prima di scivolare | Asfalto: allarga il muso. Pavé e guado: parte il retro | Progressivo | Su pavé e acqua più difficile | Grip del fondo, resistenza dell'acqua |
| Drift senza TC | 3,5 s su 10 | Si innesca, costa fatica | Verso giusto | Barra anteriore |
| Gobbe da 40 m | Stacca da circa 110 km/h | Si scarica e può staccare | Verso giusto | Forma della pista |
| **Frenata nell'acqua** | Da 100 km/h: 32–33 m, come sull'asciutto | L'acqua frena, ma la gomma galleggia e tiene meno | Più facile | Resistenza 45, nessun galleggiamento |
| Bagnato, 100 km/h | 44,3 m | Più lungo che sull'asciutto | Verso giusto | Cursore del fondo |

**Al contrario del vero:** nessun caso certo. Il più sospetto è il guado a 140 km/h: si frena in **meno** strada che sull'asciutto (nel secondo guado si ferma in 55 m; senz'acqua, dopo 56 m va ancora a 26 km/h).

**Scelte che toccano a te**
1. Frenare a cavallo del ghiaccio: punizione voluta o da ammorbidire?
2. L'acqua non allunga la frenata: va bene così?
3. Sulle gobbe la linea deve dire "frena" o "salta"?

## 5. Non va
**Quello che un giocatore prenderebbe per un baco**
1. **Testacoda frenando dritto, con ABS, a cavallo del ghiaccio** (visto ora, l'auto era già così). Succede anche sull'isola (745–800) a 80 km/h. Sulla mezza lastra la traiettoria ideale è salva, ma per poco: passa a 2,2–3,2 m dal centro, a 1,6 m tocchi i 4–6°, a 0,8 ti giri. E la linea chiede di frenare proprio lì (da 182 a 107 km/h). *Causa verificata:* l'ABS classico spende l'85% del grip per frenare e il retro non ha più tenuta di lato. Con l'ABS al 60%: 2–4°. Stabilità e controsterzo al 100% non bastano.
2. **Sulle gobbe la linea dice "frena" quasi sempre.** A 120 km/h il calcolo dà rosso dal metro 420 circa alla fine; la velocità consigliata va su e giù tra 109 e 146 a ogni gobba. Ma a 120–130 l'auto passa bene e la nota della pista invita a saltare. Ho letto il calcolo, non guardato lo schermo.
3. **L'acqua non allunga la frenata** (punto 4).

**Difetti al limite**

4. **Guado in curva, il retro parte.** *Causa verificata:* la resistenza dell'acqua. Togliendola, 100 km/h e freno passa da 43 a 8°, e senza aiuti a 90 da testacoda a 3°. La linea consigliata non la conta. *Ipotesi sul meccanismo:* per non rallentare serve più gas, e le ruote dietro finiscono il grip.
5. **Pavé, oltre 85 km/h parte il retro invece del muso.** *Causa verificata:* soprattutto il grip al 90% (da solo 15° a 90 km/h), le pietre aggiungono il resto (23°).
6. **Già aperti, non riprovati:** bagnato senza aiuti, stile Simulazione. **Riconfermati:** drift di serie, cunette.

## 6. Proverei
1. **Frenata sull'anteriore (cursore) 74 → 85%.** Mezza lastra di serie: da testacoda a 11° (90) e 13° (120). Guado a 100 col freno: 43 → 16°. Senza ABS in curva a 80: 10 → 4°. Prezzo: 150 km/h in 73,4 m invece di 71,8; giro al limite 32,6 → 32,7 s con 14° invece di 9,5; spingendo al 110% 32,3 → 33,8 s. **Senza aiuti non basta:** a 90 e 120 si gira ancora.
   Con **88%** si salva anche senza aiuti (massimo 8°), ma costa di più: 100 km/h 33,1 → 34,7 m e nessun giro valido al 110%. Partirei da 85.
2. **Resistenza dell'acqua 45 → 20** (non è un cursore: è un numero in `js/pista.js`). Guado in curva senza aiuti a 90: da testacoda a 5°. Col freno a 100, di serie: 43 → 19°. Via il gas da 100, dopo 27 m: 88 km/h invece di 80. Si sente meno il guado.
3. **Non userei** l'ABS "priorità alla curva": guarisce la mezza lastra (4–7°), ma la frenata in curva a 80 si allunga da 21 a 28 m e il giro al limite senza aiuti non riesce più.

## 7. Cosa non ho potuto giudicare
- **Senza aiuti sopra i 120 km/h il pilota automatico non è affidabile:** oscilla e si gira anche sul dritto piatto. I giri senza aiuti falliscono anche togliendo ghiaccio, acqua, pavé e gobbe: non è colpa dei fondi nuovi. Con riflessi perfetti Vetro e Serpente sono sempre validi; i Guadi solo al 100%, non al 90%, e non ho cercato perché.
- **Gobbe senza aiuti:** a 120 entrando storti di 3° il pilota umano si gira 3 volte su 3, quello perfetto passa con 1°. Dice che è difficile, non che è impossibile.
- Le altre due piste nuove, gli avversari sui fondi nuovi, le altre auto, e quello che si vede a schermo.
- Se è divertente: quello lo dici tu.

Dati: `collaudi/2026-12-17_0213_cinque-piste-nuove.json` (solo il protocollo fisso). Le prove mirate non sono salvate in `collaudi/`.
