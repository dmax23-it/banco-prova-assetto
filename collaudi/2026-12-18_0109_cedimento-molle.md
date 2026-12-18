# Collaudo del 18 dicembre 2026, ore 01:09: cedimento delle molle sotto carico

Numeri: `2026-12-18_0109_cedimento-molle.json` (protocollo), `2026-12-18_0109_cedimento-molle_prove-mirate.txt` (manovre e uscite grezze delle prove mirate, nuova versione e Versione 7 affiancate).

Cosa vuol dire: l'altezza da terra del cursore vale per l'auto così come esce di serie. Se aggiungi peso su un assale, le sue molle si schiacciano di più: il fondo scende verso l'asfalto e il **tampone** (il gommino di fine corsa che ferma la sospensione quando si schiaccia tutta) arriva prima.

## 1. Verdetto
**Il cambiamento fa quello che promette e con l'auto di serie non cambia niente.** Sulla Classica appesantita il fondo tocca circa il doppio delle volte e i tamponi lavorano di più, ma il tempo sul giro e la guida non cambiano. È credibile. Non ho trovato niente di rotto.

**Impostazioni.** Modello «Versione 3», Classica (grip 1,21 davanti e dietro, trazione posteriore, circa 150 CV), asfalto asciutto.
- *Aiuti di serie:* ABS classico, controllo trazione (TC) 60% con priorità alla curva 100%, stabilità (ESP) 0, controsterzo assistito 60%, rete anti-testacoda 100% da 32°.
- *Protocollo fisso:* come sempre, con le sue prove senza ABS, senza TC, senza nessun aiuto, a 250 kW e sul bagnato, ognuna segnata nel json.
- *Prove mirate:* aiuti di serie, potenza di serie. Cambiano solo massa (1100, 1300, 1500 kg, peso davanti 55%) oppure lo stile «Sottosterzante» completo (peso davanti 62%, barra davanti 45, dietro 4, **trazione anteriore**, grip dietro 1,20). Velocità dei passaggi imposte da me (60-180 km/h). Ogni prova girata due volte: versione nuova e Versione 7 (senza cedimento), con la stessa manovra.

## 2. Cosa è cambiato rispetto a prima

**Auto di serie: niente.** Protocollo contro `2026-12-18_0021_estensione`: **0 misure cambiate**. Anche nelle prove mirate la Classica da 1100 kg dà gli stessi numeri della 7 fino all'ultima cifra.

**Quanto cede l'auto** (letto da `cedimento()` nel gioco, molle da 30.000 N/m):

| | davanti | dietro |
|---|---|---|
| 1300 kg | 1,80 cm | **1,47 cm** |
| 1500 kg | 3,60 cm | **2,94 cm** |
| Sottosterzante (62% davanti, 1100 kg) | 1,26 cm più bassa | 1,26 cm **più alta** |

Dietro cede meno di quanto vi aspettavate (1,8 e 3,6): dei chili in più ne va dietro solo il 45%. Il conto torna: 90 kg × 9,81 / 60.000 = 1,47 cm.

**Giro dell'Originale al limite** (110 s, aiuti di serie). «Fondo» = secondi col pianale che striscia; «tampone» = secondi con almeno un tampone toccato; «schiacciato» = quanto del tampone usa al massimo (1 = tutto, oltre = metallo).

| | Tempo | Fondo (s) | Tampone (s) | Tampone schiacciato davanti / dietro | Forza massima sul fondo |
|---|---|---|---|---|---|
| 1100 (7 = nuova) | 33,33 | 0 | 0,35 | 0,33 / 0,29 | 0 |
| 1300, V7 → nuova | 33,60 → 33,62 | 0,04 → **0,09** | 0,44 → 0,49 | 0,37 → 0,47 / 0,34 → 0,41 | 6,3 → 17,5 kN |
| 1500, V7 → nuova | 33,93 → 33,95 | 0,09 → **0,18** | 0,52 → 0,60 | 0,42 → 0,58 / 0,40 → 0,51 | 15 → 34 kN |

Carico massimo: sempre circa 4 volte il peso (il tetto del gioco), uguale prima e dopo.
Margine: 1300 contro 1302 kg dà gli stessi fondo e tampone, e tempi entro 0,04 s.
**Cosa fa la massa da sola e cosa aggiunge il cedimento:** i 400 kg in più da soli costano 0,6 s al giro e fanno toccare il fondo 0,09 s; il cedimento non toglie tempo (0,02 s, meno del margine) ma **raddoppia** i tocchi del fondo e li sposta davanti (alla 7 toccava quasi solo dietro).
Sempre all'Originale, al 90% del ritmo: fondo a 1300 kg da 0,03 a 0,07 s, a 1500 da 0,06 a 0,13. Oltre il limite (110%): 1500 kg da 0,10 a 0,19 s.

**Salti e asperità, velocità imposte:**

| Prova | 1300 kg, V7 → nuova | 1500 kg, V7 → nuova |
|---|---|---|
| Dosso a 80 km/h: urto sul tampone | 0 → 0,9 m/s (davanti 0 → 0,14) | 0,4 → 1,4 m/s (davanti 0,06 → 0,35) |
| Dosso a 120 km/h: urto sul tampone | 3,4 → 3,1 m/s | 3,5 → 2,7 m/s, ma dietro 0,97 → **1,01** (tocca il metallo) |
| Dosso a 120: colpo di pancia | 4,8 → 4,8 | 5,0 → 5,1 m/s |
| Tre conche a 70: colpo di pancia | 0 → 0,7 m/s | 0,7 → 1,2 m/s, fondo 0,04 → 0,13 s |
| Giro dei Dossi al 90% | 45,08 → 45,10 s, tampone 2,2 → 2,4 s | 45,55 → 45,55 s, tampone 2,4 → 2,8 s |
| Buche a 60, scollino a 180, staccata sulla crepa | nessun cambio | nessun cambio |

**Cordoli** (Originale intera a 90 km/h, 9,6 m dal centro, quindi sui cordoli per 11-21 s): i cordoli qui sono piatti, danno solo colpetti alla scocca. Fondo a 1300 kg da 0,01 a 0,03-0,04 s, tamponi uguali (0,12-0,13 s). I colpi di pancia ballano di circa 1 m/s anche tra 1300 e 1302 kg: non li uso.

**Stile «Sottosterzante»**, V7 → nuova:
- giro dell'Originale al limite: 33,55 → 33,55 s, traverso 13,4 → 13,2° (margine);
- fondo 0 → **0,06 s** a giro, solo davanti; tampone davanti più usato (0,34 → 0,43), dietro meno (0,29 → 0,18);
- Dossi: stesso tempo, tampone 1,86 → 2,13 s; conche, buche, scollino: nessun cambio che conti.
**Cosa sentirebbe chi guida: dai numeri, niente nello sterzo e nel tempo.** Al massimo qualche strisciata del muso sul salto. È un'ipotesi che si veda o si senta: dipende da scintille e suono del pianale, che non ho misurato.

## 3. Pagella (Classica di serie; voti precedenti: collaudo delle 00:21)
Il protocollo non è cambiato di una cifra, quindi nessun voto si muove.

**Giro pulito: 8 (prima 8)**
- *Provato:* protocollo; Originale al 90, 100 e 110% a 1100/1300/1500 kg (aiuti di serie).
- *Va bene:* tutti i giri validi a ogni massa; il cedimento non costa tempo.
- *Toglie punti:* senza nessun aiuto, al limite, 1 giro valido su 2 (come prima).
- *Un punto in più:* giro al limite pulito anche senza aiuti.

**Frenata: 7 (prima 7)**
- *Provato:* protocollo; staccata sulla crepa da 150 a 1100/1300/1500 kg.
- *Va bene:* il pieno di peso non fa toccare il fondo in staccata.
- *Toglie punti:* come prima, 17° di traverso frenando sulle buche in curva (collaudo delle 00:21).
- *Un punto in più:* sotto i 10° sulle buche.

**Accelerazione: 8 (prima 8).** Numeri identici.

**Sterzo: 6 (prima 6)**
- *Provato:* protocollo, di serie e senza aiuti.
- *Va bene:* risposta identica; con 400 kg in più il traverso sul giro resta nel margine.
- *Toglie punti:* togliendo il gas il retro parte nel 44% delle prove (51% senza aiuti), come prima.
- *Un punto in più:* vedi briefing del 17 (barra anteriore, non provata qui).

**Drift: 3 (prima 3).** Identico: 250 kW senza TC 3,54 s tenuto, sulla terra 2 testacoda su 9.

**Asperità: 7 (prima 7)**
- *Provato:* protocollo; dossi, conche, buche, cordoli, scollino a tre masse.
- *Va bene:* di serie uguale; appesantita reagisce nel verso giusto: tocca prima e più forte.
- *Toglie punti:* a 1500 kg il tampone dietro arriva al metallo sul dosso a 120 (1,01); in 3,6 cm di cedimento davanti la corsa rimasta è poca.
- *Un punto in più:* gomme a terra subito dopo il salto (difetto del 18, ancora aperto).

## 4. Rispetto a un'auto vera
Il riferimento (`auto_vera.md`, MX-5) non ha misure di altezza da terra né di rigidezza delle molle: i confronti qui sotto sono **a memoria**.

| Comportamento | Gioco | Auto vera (a memoria) | Più facile / uguale / più difficile | Cosa lo crea |
|---|---|---|---|---|
| Auto carica che si abbassa | 1,5-3,6 cm con 200-400 kg | un'auto stradale carica con 4 persone e bagagli si abbassa di qualche centimetro, soprattutto dietro | uguale come verso e ordine di grandezza | cedimento() |
| Tocchi del fondo da carica | raddoppiano, il tempo non cambia | carica, tocca sui dossi e nei passi carrai | uguale | molle, altezza |
| Peso spostato in avanti | muso giù, coda su | uguale | uguale | wf |
| Tenuta, frenata, accelerazione, via il gas, gas in curva, drift, bagnato | identici alla 7 | vedi collaudo delle 00:21 | come prima | nessun cambio |

**Al contrario del vero:** niente.
**Unica differenza dal vero che ho notato:** alla 7 l'auto da 1500 kg toccava quasi solo dietro; ora tocca soprattutto davanti, perché il muso ha più peso e cede di più. Con questo peso davanti, è quello che fa un'auto vera.

**Scelte che toccano a Lorenzo:**
1. Il cursore «altezza da terra» mostra 25 cm anche quando l'auto carica è a 21,4 cm davanti. Vuoi vedere l'altezza vera accanto al cursore, o basta vederla nel 3D? Con la regola «niente parametri nascosti» io la mostrerei.
2. Lo stile «Sottosterzante» ora cambia anche l'assetto (muso giù e coda su di 1,3 cm), perché sposta il peso. È fisica giusta, ma chi sceglie lo stile non se lo aspetta. Lo lasciamo?

## 5. Non va
Niente di nuovo che sia rotto. Da segnalare:
1. **Auto carica: il tampone dietro tocca il metallo sul dosso a 120 km/h** (1500 kg: schiacciato 0,97 → 1,01). `__c.passa('dossi',70,200,120,0,{mass:1500})`. Il pianale in più non c'entra: la causa è la corsa rimasta, che il cedimento accorcia (verificato confrontando con la 7). È un difetto solo se l'auto carica si deve guidare bene sui salti.
2. **Rialzare l'altezza non salva i tamponi.** Con 1500 kg e altezza 28,6 cm (cioè 3,6 cm in più per compensare) il fondo all'Originale torna quasi a zero (0,18 → 0,01 s), ma i tamponi lavorano **di più** (0,60 → 0,65 s, davanti 0,58 → 0,66) e sul dosso a 120 arrivano a 1,04-1,05. È coerente con un'auto vera: alzare l'auto non allunga la corsa della sospensione. Il pianale che toccava, però, reggeva parte del colpo. Va saputo prima di consigliare «alza l'auto» a chi carica.
3. Già aperto: gomme tutte scariche per 0,2 s dopo il salto a 130 (collaudo delle 00:21).

## 6. Proverei (solo per l'auto appesantita, misurato a 1500 kg con aiuti di serie)
- **Molle 40.000 N/m davanti e dietro** (`{mass:1500,springF:40000,springR:40000}`): fondo all'Originale 0,18 → 0,11 s, tamponi 0,60 → 0,49 s, giro 33,95 → **33,71 s**. Sul dosso a 80 urto sul tampone 1,4 → 0,8 m/s. È la cura che userebbe un meccanico vero: più carico, molle più dure.
- **Altezza 28,6 cm** (`{mass:1500,clr:0.286}`): toglie le strisciate (0,18 → 0,01 s), ma i tamponi peggiorano (punto 5.2). Solo come cura estetica.
- Sull'auto di serie non toccherei niente.

## 7. Cosa non ho potuto giudicare
- Il disegno 3D (vista3d.js): l'auto carica si vede davvero più bassa? Non ho guardato immagini.
- Il menu Garage e i sacchi da 100 kg: ho cambiato la massa dal cursore dei test, non dal menu.
- Se scintille e suono delle strisciate in più si notano guidando.
- Le altre auto: ho provato solo la Classica.
- Sensazione di guida: il giudizio resta a Lorenzo.

Guido Stig
