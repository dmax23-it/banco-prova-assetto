# Report: cinque piste nuove (notte del 17 dicembre 2026)

Autore: Edi Lizio. Niente è stato salvato in git né pubblicato.

## Le piste

Tempi: miglior giro lanciato valido del pilota automatico, con circa 150 / 260 / 800 cv, tutto il resto di serie.

| Pista | Da dove | Lunga | Larga | Dislivello | Tempi (s) |
|---|---|---|---|---|---|
| Le Dune | Zandvoort | 4.254 m | 12 m | 8,7 m | 129,3 / 119,5 / 111,0 |
| Acqua Rossa | Spa-Francorchamps | 6.998 m | 12 m | 102,2 m | 190,1 / 173,1 / 158,7 |
| Vetro Nero | inventata | 2.286 m | 16 m | 19,6 m | 66,8 / 63,9 / 61,9 |
| I Tre Guadi | inventata | 2.522 m | 14 m | 12,5 m | 80,0 / 76,4 / 73,7 |
| Serpente a Sonagli | inventata | 1.877 m | 18 m | 20,2 m | 57,0 / 54,8 / 53,7 |

## I due circuiti veri

| | Le Dune | Acqua Rossa |
|---|---|---|
| Scarto laterale dalla strada vera | 0,17 m medio, 0,92 massimo | 0,14 m medio, 1,22 massimo |
| Scarto di quota | 0,05 m medio, 0,25 massimo | 0,04 m medio, 0,34 massimo |
| Pendenza massima | 7,5% | 15,5% (la rampa, come nel rilievo) |
| Curve inclinate | 10° e 17° | quasi piane |
| Giro nel gioco, circa 150 cv | 2:09,3 | 3:10,1 |
| Mazda MX-5 vera | [2:05,1](https://lapmeta.com/en/lap/detail/18434) (stradale), [1:53,8](https://lapmeta.com/en/lap/detail/10638) (da gara) | [3:04,3](https://lapmeta.com/en/lap/detail/5076) e [3:05,3](https://lapmeta.com/en/lap/detail/21307) (modificate) |

I tempi veri li caricano gli utenti di LapMeta: auto, gomme e modifiche diverse. Sono un ordine di grandezza, non una misura.

Semplificazioni: larghezza unica (a Zandvoort la strada vera va da 9 a 16 m, a Spa da 9 a 15); nella curva inclinata stretta di Zandvoort l'inclinazione vera cresce da 4° a 18° verso l'esterno, qui è 10° fissi.

## Elementi nuovi

- **Ghiaccio:** aderenza 35% dell'asfalto. Lastre su parte della strada; traiettoria e avversari ci girano attorno.
- **Guadi:** aderenza 70%, l'acqua frena e schizza. Un fiume solo: entra nei primi due guadi, esce dal terzo.
- **Pavé:** aderenza 90%, con asperità vere di circa 1,5 cm. Ai lati un borgo di case.
- **Gobbe:** sei onde alte 90 cm, una ogni 40 m. A 90 km/h si resta a terra, a 110 si vola per 1,9 s in tutto, a 130 per 3,7.
- **Gola a U:** bordi 2,2 m più alti del centro. La parete esterna è la più veloce.
- **Ambienti:** neve, autunno, deserto, dune, con alberi, cactus, massi e cespugli propri.

## Difetti trovati e corretti

1. Guadi che sembravano piscine: rifatti come un fiume unico. Borgo senza case: aggiunte.
2. Scalini di circa 30 cm nel prato delle due piste vere: ora al massimo 3 cm.
3. Sabbia sopra le barriere nelle Dune.
4. Nella gola la traiettoria ideale tagliava all'interno, dove la strada pende dal lato sbagliato: ora usa la parete esterna, e il giro scende da 59,2 a 57,0 s.
5. Guado in curva: a 90 km/h senza aiuti testacoda, ora 5° di traverso. L'acqua frenava troppo (resistenza da 45 a 20).
6. Vetro Nero: la prima lastra finiva a ridosso della staccata. Spostata: ora finisce 56 m prima.
7. Pavé in curva: velocità consigliata un po' più prudente.

I punti 5, 6 e 7 vengono dal [collaudo](2026-12-17_0213_cinque-piste-nuove.md) e sono stati corretti dopo: i suoi numeri su guado e prima lastra si riferiscono a prima.
Dopo le correzioni ho ripetuto le sue manovre sui guadi, i giri e le gare; non le manovre sul ghiaccio.

## Prove fatte

- Nove piste esistenti: forma e terreno con la stessa impronta di prima. Fisica identica al bit.
- Gare con 8 auto, 3 per pista: finiscono sempre tutte.
- 60 immagini al secondo su tutte, sul Mac, con un'auto sola.
- Audio sui fondi nuovi: 7 clic in 80 s e 5 in 70 s, la frequenza della pista di serie.
- Foto giudicate da un occhio esterno prima delle correzioni: 8 Vetro, 8 Serpente, 7 Dune, 7 Acqua Rossa, 6 Guadi. Le correzioni le ho controllate io.

## Cosa resta

- **Frenare a fondo a cavallo del ghiaccio gira l'auto**, anche con ABS e aiuti. È un difetto dell'auto, non della pista. Il collaudatore propone la frenata sull'anteriore da 74 a 85% (cursore): di serie il testacoda diventa 11-13°, ma da 150 km/h servono 1,6 m in più per fermarsi, e senza aiuti non basta.
- Sulle gobbe la linea della velocità dice "frena" quasi sempre, anche quando si può saltare.
- L'acqua non allunga la frenata.
- Al 100% del ritmo il pilota automatico esce con 800 cv su quattro piste (tutte tranne il Serpente) e con 260 cv sulle due piste vere: lì i tempi sono quelli al 95%.
- Acqua Rossa impiega 1,1 s a caricarsi, il doppio della più lenta tra le altre.
- Non provati: telefono, otto auto sullo schermo, controller.

## Fonti e licenze

- Tracciati: © [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL.
- Zandvoort: rilievo [AHN4](https://service.pdok.nl/rws/ahn/wcs/v1_0) (CC0), ortofoto Beeldmateriaal.nl/PDOK (CC BY 4.0).
- Spa: [rilievo laser 2021-22](https://metawal.wallonie.be/geonetwork/srv/api/records/a004e570-99d6-4fe5-b83d-49b774409278) del SPW (CC BY 4.0). Dell'ortofoto 2026 la licenza non si trova: usata solo per misurare.
- Le citazioni obbligatorie sono nella nota di ogni pista, dentro il gioco.
