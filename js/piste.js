/* =====================================================================
   LE PISTE: solo dati, nessun calcolo. Per aggiungerne una basta un altro blocco qui sotto.
   Due modi: per punti (ctrl + colline) o per tratti (tratti: la strada scritta pezzo per pezzo, con salite e inclinazioni). larga = larghezza, 18 m se manca.
   - ctrl: punti da cui passa la linea centrale, in metri (x est, y nord). La curva tra i punti la fa pista.js
   - colline: rilievi larghi e dolci [x, y, altezza, ampiezza]
   - le posizioni "s" sono metri di linea centrale dal traguardo; "lat" = metri di lato (+ sinistra, − destra)
   ===================================================================== */
export const PISTE={
  originale:{
    nome:'Originale', nota:'800 m. Salto sul rettilineo di partenza, collina e tratto ondulato in fondo al rettilineo basso.',
    ctrl:[[0,7],[63,0],[104,9],[124,38],[115,67],[81,74],[58,90],[59,119],[90,133],[131,124],[158,95],[167,54],[162,14],[144,-22],[108,-40],[63,-40],[27,-49],[-13,-47],[-43,-31],[-52,-4],[-38,18]],
    colline:[
      [138,84, 6.0,30],   // collina sul curvone a destra: salita, cresta, discesa
      [72,103, 3.0,20],   // dosso nelle esse
      [56,-44,-3.0,34],   // avvallamento sul rettilineo basso
    ],
    /* SALTO sul rettilineo di partenza, subito dopo il traguardo (s = metri di linea centrale dall'arrivo):
       - da 10 a 24 m: rampa che si fa sempre più ripida, fino al labbro (0,8 m, pendenza 11 %)
       - dal labbro: discesa lunga 60 m fino a −2,8 m (zona di atterraggio), poi risalita in 40 m, già dentro la curva
       Nessuna forma va bene a tutte le velocità: più vai forte, più lontano atterri. Questa è disegnata per atterrare
       morbido fino a ~100 km/h (2–4 m/s di velocità verticale); a 120 è duro, a 140 durissimo (atterri sulla risalita). */
    rampa:{H:0.8,L0:10,Lr:14,dip:3.6,Ld:60,Lu:40,S1:130,WIN:14,WOUT:26},
    onde:{a:[98,-41], b:[30,-48], larghezza:12, h:0.07},   // tratto ondulato tra due punti
    alberi:420, tela:2048, maglia:1.1,                      // 3D: numero di alberi, lato della texture in pixel, passo della griglia in metri
  },
  dossi:{
    nome:'Dossi e terra', nota:'Rettilineo lungo con dosso, curvone con cunette e buche, tre avvallamenti profondi, tratto in terra battuta.',
    ctrl:[[0,0],[40,0],[80,0],[120,0],[160,0],[200,0],[240,0],[280,0],[316,8.3],[338.7,31],[347,62],[338.7,93],[316,115.7],[285,124],[245,124],[205,124],[172,127],[148,142],[138,168],[129,196],[106,217],[72,222],[42,206],[28,178],[10,152],[-22,134],[-60,122],[-93,98],[-104,60],[-86,20],[-45,1]],
    colline:[[70,185,2.5,34],[-70,70,3.0,36]],
    /* Rilievi larghi quanto la pista. I primi tre tipi muovono le RUOTE rispetto alla scocca (lavorano le sospensioni);
       il dosso muove tutta l'auto, e se lo prendi abbastanza forte le ruote si staccano. */
    rilievi:[
      {tipo:'dosso', s:112, su:9, giu:24, h:0.80},              // sul rettilineo: 80 km/h → 24 cm da terra, 120 → 1,2 m
      {tipo:'cunette', s:303, fine:352, passo:7, h:0.085},       // onde di traverso, ogni 7 m, all'ingresso del curvone
      {tipo:'buche', s:360, fine:462, lista:[                    // [s, lat, raggio, profondità] in metri
        [364,6.6,1.5,.09],[365,-1,1.6,.09],[371,3.4,1.5,.09],[372,-5.5,1.7,.10],[378,7,1.6,.10],[379,-2.6,1.5,.09],[385,1,1.7,.10],[386,5.6,1.4,.08],
        [392,-6.5,1.6,.10],[393,7,1.7,.11],[399,2.8,1.6,.10],[400,-3,1.5,.09],[406,6,1.7,.11],[407,-.8,1.6,.10],[413,-5.8,1.7,.11],[414,4,1.5,.10],
        [420,7,1.7,.12],[421,.6,1.6,.10],[427,-3.6,1.7,.11],[428,5,1.7,.11],[434,2,1.6,.10],[435,-7,1.6,.10],[441,6.4,1.8,.12],[442,-1.4,1.6,.10],
        [448,3,1.7,.11],[449,-5,1.7,.11],[455,5.8,1.7,.11],[456,-.5,1.6,.10]]},
      {tipo:'avvallamento', s:496, lungo:15, p:0.38},           // tre conche sempre più profonde prima della terra
      {tipo:'avvallamento', s:522, lungo:16, p:0.46},
      {tipo:'avvallamento', s:549, lungo:17, p:0.54},
    ],
    terra:[640,806],                                             // da dove a dove la pista è in terra battuta
    cartelli:[[70,'DOSSO'],[280,'CUNETTE'],[354,'BUCHE'],[478,'CONCHE'],[612,'TERRA']],
    alberi:700, tela:4096, maglia:0.8,
  },
  parabolica:{
    nome:'Parabolica', nota:'4 km, larga 24 m. Rettilineo da un chilometro, scollino, due S, compressione in discesa, parabolica inclinata di 30°. Crepe e buche sparse.',
    larga:24, pesoMax:3,                                         // in parabolica la curva schiaccia l'auto a terra oltre il doppio del suo peso: qui il tetto di 2 sarebbe stretto
    /* PISTA A TRATTI: [metri, raggio, salita %, inclinazione °]. Raggio 0 = dritto, + = curva a sinistra, − = a destra.
       Inclinazione: + = più basso a sinistra, − = più basso a destra. Se ha lo stesso segno del raggio aiuta la curva, se è opposto la rende più difficile.
       Il numero nel commento è il metro a cui comincia. Per cambiare il disegno: strumenti/disegna_pista.py, che trova le lunghezze per chiudere il giro */
    tratti:[
      [775.0, 0, 0, 0],   // 0: rettilineo (traguardo a 100 m)
      [145.0, 0, 4.5, 0],   // 775: salita allo scollino
      [117.3, 480, -4, 2],   // 920: scollino e semicurva a sinistra
      [125.0, 0, -4, 0],   // 1037: staccata
      [103.9, -48, 6, -8],   // 1162: destra decisa in salita
      [75.0, 0, 6, 0],   // 1266: respiro
      [77.9, 72, 4, 7],   // 1341: prima S: sinistra
      [86.6, -62, 3, -9],   // 1419: prima S: destra
      [35.0, 0, 2, 3],   // 1506: tra le due S
      [79.0, 58, 1, -4],   // 1541: seconda S: sinistra
      [71.4, -66, 0, -10],   // 1620: seconda S: destra
      [75.0, 0, 0, 0],   // 1691: cresta
      [88.7, -62, -7, -4],   // 1766: destra in discesa
      [95.0, 0, -7.5, 0],   // 1855: dritta in discesa
      [50.4, 85, -6, 10],   // 1950: sinistra in compressione
      [44.5, 85, 5, 10],   // 2000: sinistra in compressione, uscita
      [121.5, -120, 5, -8],   // 2045: prima destra aperta
      [45.0, 0, 3, 0],   // 2166: tra le destre
      [126.5, -145, 2, -12],   // 2211: seconda destra aperta
      [149.5, 0, 0, 6],   // 2338: dritta di dietro
      [78.5, 75, -1, 9],   // 2487: sinistra
      [588.9, 0, -1.6, 0],   // 2566: dritta verso la parabolica
      [50.0, 0, -1, -6],   // 3155: la strada comincia a inclinarsi
      [79.6, -380, 0, -14],   // 3205: parabolica: ingresso largo
      [75.4, -240, 0, -23],   // 3284: parabolica: stringe
      [351.3, -165, 0, -30],   // 3360: parabolica
      [75.4, -240, 0, -23],   // 3711: parabolica: allarga
      [79.6, -380, 0, -14],   // 3786: parabolica: uscita larga
      [60.0, 0, 0, -6],   // 3866: la strada torna piana
      [70.0, 0, 0, 0],   // 3926: uscita e traguardo
    ],
    rilievi:[
      /* crepe: da/a = metri di lato tra cui passa, h = scalino, storta = metri di anticipo tra un capo e l'altro */
      {tipo:'crepa', s:330,  da:-12, a:4,   h:.022, storta:5},
      {tipo:'crepa', s:585,  da:-5,  a:12,  h:.026, storta:-7},
      {tipo:'crepa', s:1092, da:-12, a:12,  h:.028, storta:4},      // in piena staccata
      {tipo:'crepa', s:1284, da:-4,  a:12,  h:.032, storta:-3},
      {tipo:'crepa', s:1523, da:-12, a:12,  h:.030, storta:6},
      {tipo:'crepa', s:1712, da:-12, a:5,   h:.034, storta:3},
      {tipo:'crepa', s:1898, da:-12, a:12,  h:.034, storta:-5},
      {tipo:'crepa', s:2184, da:-12, a:3,   h:.032, storta:4},
      {tipo:'crepa', s:2382, da:-12, a:12,  h:.036, storta:0},      // dritta: tutto l'asse insieme
      {tipo:'crepa', s:2391, da:-12, a:12,  h:.036, storta:0},
      {tipo:'crepa', s:2760, da:-6,  a:12,  h:.028, storta:8},
      {tipo:'crepa', s:3045, da:-12, a:12,  h:.026, storta:-4},
      {tipo:'crepa', s:3475, da:-12, a:2,   h:.016, storta:3},      // nella parabolica, piccola
      /* conche: [s, lat, raggio, profondità]. Larghe e dolci: un lato dell'auto scende */
      {tipo:'conche', lista:[[455,-4,9,.10],[1225,-6,7,.11],[1590,5,7,.12],[1960,3,8,.12],[2275,-5,8,.13],[2470,4,9,.14],[2900,-3,10,.12],[3405,4,9,.08]]},
      /* buche: stretta e profonda */
      {tipo:'buche', lista:[[700,7,1.1,.06],[1145,-3,1.2,.07],[1336,-7,1.2,.08],[1492,4,1.2,.08],[1615,-5,1.3,.08],[1830,-7,1.3,.09],[1858,2,1.2,.08],[1938,-2,1.3,.09],
        [2155,-8,1.3,.09],[2198,3,1.2,.08],[2435,-2,1.4,.10],[2444,1.5,1.3,.09],[2500,6,1.2,.08],[2670,3,1.2,.07],[3120,-5,1.2,.07]]},
      /* avvallamenti larghi quanto la pista */
      {tipo:'avvallamento', s:1272, lungo:22, p:.16},
      {tipo:'avvallamento', s:2410, lungo:20, p:.20},
      {tipo:'avvallamento', s:2820, lungo:28, p:.14},
    ],
    cartelli:[[800,'SCOLLINO'],[1515,'PENDE FUORI'],[2345,'CREPE'],[3100,'PARABOLICA']],
    frenate:[200,150,100,50],
    alberi:1100, ppm:6, maglia:1.2,                              // 3D: ppm = pixel per metro delle piastrelle di terreno
  },
  bacino:{
    nome:'Bacino Arido', nota:'3,6 km, larga 18 m, 55 m di dislivello. Colle cieco, tornante doppio, salita lunga fino in cima e poi l\'Apribottiglie: sinistra-destra in picchiata. Asfalto liscio. Tracciato: © OpenStreetMap.',
    /* PISTA A TRATTI come la Parabolica, ma non inventata: ricalca un circuito vero, Laguna Seca in California.
       Percorso da OpenStreetMap, salite e inclinazioni dal rilievo del terreno USGS; lunghezze e raggi trovati coi minimi quadrati, cioè
       cercando i valori che lasciano meno distanza possibile dalla strada vera (0,7 m in media, 5 m nella curva 11).
       Per questo i numeri non sono tondi: cambiarne uno a mano riapre il giro. La strada vera è larga da 9 a 15 m: 18 è la nostra misura per gareggiare in 8.
       Controllata poi sulla tavola tecnica del circuito (Speed Secrets, 2024): dislivello identico, inclinazioni entro circa 1,5 gradi */
    tratti:[
      [122.4, 0, 1.52, -0.2],   // 0: traguardo
      [54.7, 268.8, 8.59, 3.5],   // 122: piega a sinistra in salita
      [89.4, 0, 4.73, 2.3],   // 177: salita al colle
      [24.4, 0, -4.46, 2.6],   // 266: colle: qui l'auto perde un terzo del peso, e la strada sta già per piegare
      [85.8, 194.9, -3.77, 5.5],   // 291: curva 1: sinistra in piena discesa
      [151.6, 0, -3.81, 2.4],   // 377: staccata in discesa: la frenata più lunga del giro
      [66.8, 37.1, -4.68, 2],   // 528: curva 2, tornante doppio: prima corda
      [9.6, 61.9, -1.32, 0],   // 595: curva 2: in mezzo
      [54, 35.2, -1.32, 2.9],   // 605: curva 2: seconda corda
      [7.5, 0, 2.64, 1.9],   // 659: uscita dalla 2
      [137.6, -263.5, 0.07, -0.3],   // 666: piega a destra
      [46.4, 0, -0.1, -1.7],   // 804: staccata della 3
      [75.3, -45.5, 0.14, -1.2],   // 850: curva 3: destra
      [190.5, 0, 0.13, -1.4],   // 925: dritto tra 3 e 4
      [74.8, -59.6, -0.02, -1.5],   // 1116: curva 4: destra
      [110.7, 0, -0.08, -1.2],   // 1191: dritto dopo la 4
      [107.9, -303.8, 0.66, -1],   // 1302: piega a destra veloce
      [102.6, 0, 1.06, -1.2],   // 1409: dritto verso la 5
      [82.6, 0, 1.02, 0.2],   // 1512: staccata della 5
      [74.1, 51.2, 4.37, 3.3],   // 1595: curva 5: sinistra
      [55.4, 98, 2.21, 8.3],   // 1669: curva 5: uscita in salita
      [101.8, 0, 5.7, 1.9],   // 1724: salita
      [101.8, 0, 5.25, 0.3],   // 1826: salita, ancora
      [96.8, 0, 3.62, 2.6],   // 1928: staccata della 6
      [39.1, 40.9, 0.16, 5.7],   // 2024: curva 6: sinistra
      [49.2, 0, -2.87, 3.7],   // 2064: dopo la 6
      [120.2, 269.7, 11.5, 2.8],   // 2113: salita ripida, piega a sinistra
      [85.8, 0, 11.18, 1.7],   // 2233: salita ripida
      [145.8, 0, 7.06, 0.5],   // 2319: salita verso l'Apribottiglie
      [58.9, -116, 1.8, 1.1],   // 2465: curva 7: piega a destra
      [7.1, 0, -9.03, 1.5],   // 2524: ciglio: da qui non si vede la discesa
      [47.9, 22.1, -3.47, 8.5],   // 2531: APRIBOTTIGLIE: sinistra
      [49.1, -31.1, -21.63, -7.8],   // 2578: APRIBOTTIGLIE: destra, nel punto più ripido. 21 % scritto qui diventa circa 18 % dopo la lisciatura
      [65.7, -342.4, -10.22, -4],   // 2628: discesa, ancora a destra
      [56.5, 208, -10.53, 6.2],   // 2693: curva 9: ingresso, strada inclinata verso l'interno
      [64.4, 96, -11.37, 7.1],   // 2750: curva 9: in mezzo
      [63.9, 60.6, -5.5, 6.5],   // 2814: curva 9: uscita
      [75.2, 0, -7.32, 1.9],   // 2878: discesa
      [98.2, 0, -4, -1.9],   // 2953: staccata della 10
      [75.2, -52.8, -4.3, -6.4],   // 3051: curva 10: destra
      [108.8, 0, -0.98, -2.3],   // 3127: dritto corto
      [113.8, 0, 0.42, 1.4],   // 3235: staccata della 11
      [46.1, 22.2, -1.36, 0.7],   // 3349: curva 11: la più stretta. Nella realtà 13 m di raggio: qui 22, perché la lisciatura allarga le curve così corte
      [189.3, 0, -1.11, 1.6],   // 3395: rettilineo del traguardo
    ],
    rilievi:[],                                                  // niente buche: qui il carattere lo fanno le salite e le discese
    /* dall'alto salite e discese si vedono poco: avvisano i cartelli */
    cartelli:[[150,'COLLE CIECO'],[2395,'APRIBOTTIGLIE'],[2500,'DISCESA']],
    frenate:[150,100,50],
    prato:28,                                                    // tra le curve 1 e 3 due pezzi di pista sono a 59 m, con 8 m di dislivello: vedi "prato stretto" in terreno.js
    alberi:700, ppm:6, maglia:1.2,
  },
  onda:{
    nome:'Onda Costruita', nota:'2,1 km, larga 12 m, quasi piatta, in senso orario. Tre tornanti, una S, un rettilineo di 430 m e un curvone finale lunghissimo. Asfalto liscio. Tracciato: © OpenStreetMap.',
    larga:12,
    /* PISTA A TRATTI che ricalca un circuito vero, Tsukuba in Giappone (variante per le auto). Da dove vengono i numeri:
       - percorso: OpenStreetMap, riportato al centro esatto della strada misurando i bordi sulla foto aerea dell'ente cartografico giapponese (GSI);
       - salite e discese: rilievo del terreno GSI;
       - raggi di partenza, inclinazioni, traguardo e larghezza: planimetria ufficiale del circuito, che dà larghezza e pendenza di lato in 29 sezioni.
       Poi minimi quadrati come per Bacino Arido (0,3 m di scarto medio dalla linea di progetto). La strada vera va da 10 a 20 m, in media 12: qui la larghezza è una sola.
       UNA DIFFERENZA VOLUTA: accanto al rettilineo opposto la strada vera corre a 23 m da lui, e il ritorno dal tornante 1 a 38 m dalla S. Qui ogni strada ha 10 m
       d'erba e la barriera per lato: i prati si toccherebbero e si potrebbe tagliare da una all'altra. I due tratti sono spostati verso l'esterno, al massimo di 20 e 7 m */
    tratti:[
      [84.6, 0, -0.06, -0.7],   // 0: traguardo
      [117.6, 0, 3.65, -0.8],   // 85: salita alla prima staccata, la più ripida della pista
      [30.6, -40, 1.04, -2.9],   // 202: curva 1: ingresso largo
      [83.4, -33.7, -1.52, -2],   // 233: curva 1: si chiude in discesa
      [121.9, 0, -2.41, 0.1],   // 316: discesa verso la S
      [44.6, 102.5, -2.01, 2.1],   // 438: S: sinistra
      [44.8, 0, -0.12, -0.3],   // 483: tra le due S
      [42.7, -72.8, -1.38, -4.3],   // 528: S: destra
      [39, 0, 4.75, 1.1],   // 570: staccata del tornante 1
      [89, 26, -0.42, 5.5],   // 609: tornante 1: sinistra, molto inclinato
      [141.4, 0, -0.97, 1],   // 698: dritto dopo il tornante 1
      [37.5, -27.3, 3.02, -4.2],   // 840: destra a gomito
      [54.7, 0, 0.75, -0.8],   // 877: dritto corto
      [61.2, 64.7, 0.48, 0.3],   // 932: sinistra veloce
      [124.5, 0, -0.63, 0.9],   // 993: dritto accanto al rettilineo opposto: spostato verso l'esterno, vedi sopra
      [59.3, 252.9, 1.55, 0.7],   // 1118: piega a sinistra
      [27.3, 0, 2.88, -4.8],   // 1177: staccata del tornante 2
      [74.7, -23.7, -0.84, -5.8],   // 1204: tornante 2: destra, il più inclinato
      [46.1, -199.6, -2, -3.3],   // 1279: tornante 2: si apre in uscita
      [213, 0, 0.06, -0.8],   // 1325: rettilineo opposto: 437 m
      [214, 0, -0.03, -1],   // 1538: rettilineo opposto: seconda parte
      [157.7, -99.7, 0.26, -1.9],   // 1752: curvone finale: ingresso, si entra forte e si deve aspettare
      [97.9, -84.9, -1.15, -2.4],   // 1910: curvone finale: uscita, si stringe
      [91.9, 0, 0.56, -1.3],   // 2008: rettilineo del traguardo
    ],
    rilievi:[],
    cartelli:[[1660,'CURVONE']],
    frenate:[100,50],
    prato:20.4,                                                  // i pezzi spostati restano vicini: il prato in mezzo si raccorda, vedi "prato stretto" in terreno.js
    alberi:350, ppm:8, maglia:1,
  },
  toscana:{
    nome:'Il Muggito', nota:'5,2 km, larga 12 m, 43 m di dislivello, in senso orario. Rettilineo di un chilometro con lo scollinamento, quindici curve a saliscendi quasi tutte a coppie destra-sinistra. Asfalto liscio. Tracciato: © OpenStreetMap.',
    larga:12,
    /* PISTA A TRATTI che ricalca un circuito vero, il Mugello. Da dove vengono i numeri:
       - percorso: OpenStreetMap, riportato al centro esatto della strada misurando le linee bianche sull'ortofoto della Regione Toscana;
       - quote e inclinazioni: modello delle superfici a 1 m della Regione Toscana (2021). Tra i metri 4010 e 4330 aveva disturbi: lì sono raccordate a mano;
       - traguardo: dalla griglia dipinta, che nell'ortofoto si vede.
       Poi minimi quadrati come per le altre due (scarto 0,2 m in media, 0,8 al massimo). Nessun pezzo è spostato.
       La strada vera misura circa 10 m nelle curve e 13-14 sul rettilineo: qui la larghezza è una sola, 12 */
    tratti:[
      [107.5, 0, 0.97, -0.3],   // 0: traguardo
      [131.9, -982.3, 3.16, -1.1],   // 108: rettilineo, in salita: piega appena a destra
      [47.7, 0, 6.97, -1.4],   // 239: rettilineo, ancora su
      [209.5, 1151, 0.84, 1.1],   // 287: rettilineo: piega appena a sinistra, sul ciglio
      [157.6, 0, 0.15, -1],   // 497: staccata della San Donato
      [30.3, -100, 2.76, -1],   // 654: SAN DONATO: ingresso largo
      [73, -47, 3.33, -3.6],   // 684: SAN DONATO: tornante in salita
      [59.1, -63.2, 6.57, -5],   // 758: SAN DONATO: uscita
      [40.7, -214.7, 7.48, -4],   // 817: dopo la San Donato, si apre
      [83.1, 0, 5.28, 0.1],   // 857: salita alla Luco
      [62.9, 48.3, 2.81, 0.2],   // 940: LUCO: sinistra
      [35.8, 0, 2.2, 2.6],   // 1003: tra Luco e Poggio Secco
      [25.1, -105.6, 1.03, 0.7],   // 1039: POGGIO SECCO: ingresso
      [91, -63.1, 2.9, -4],   // 1064: POGGIO SECCO: destra
      [120.9, 0, 0.1, -0.8],   // 1155: cresta: il punto più alto della pista
      [206, 0, -1.71, -0.3],   // 1276: discesa verso la Materassi
      [58.6, 52.6, -1.53, 2.1],   // 1482: MATERASSI: sinistra
      [38.7, 0, -1.63, -0.2],   // 1541: tra Materassi e Borgo
      [69, -56.9, -1.36, -3.6],   // 1579: BORGO SAN LORENZO: destra
      [131.2, 0, -3.09, -1.2],   // 1648: discesa, dolce
      [156.2, 0, -5.34, -0.1],   // 1780: discesa, si inclina
      [56.4, -60.4, -7.89, -2.3],   // 1936: CASANOVA: destra in discesa
      [52.4, 0, -7.75, -1.6],   // 1992: discesa ripida tra Casanova e Savelli
      [35.8, 204.1, -9.79, -2.9],   // 2045: SAVELLI: ingresso
      [87.3, 90.4, -6.63, 1.1],   // 2080: SAVELLI: sinistra in fondo alla discesa
      [43.3, 285.6, -5.58, -0.5],   // 2168: SAVELLI: uscita
      [114.4, 0, -3.57, -0.6],   // 2211: verso il punto più basso
      [41.2, -201.9, -0.06, -4.9],   // 2325: ARRABBIATA 1: ingresso
      [98.5, -99.6, 1.08, -5.7],   // 2367: ARRABBIATA 1: destra, il punto più basso e la curva più inclinata
      [78.3, -149.6, 4.55, -4.6],   // 2465: ARRABBIATA 1: uscita in salita
      [84.1, 0, 7.82, -2.7],   // 2543: salita ripida
      [97.7, -91.3, 9.49, -1.7],   // 2628: ARRABBIATA 2: destra cieca in salita
      [42, -196.1, 9.35, 0.1],   // 2725: ARRABBIATA 2: uscita
      [117.9, 0, 5.16, 0.4],   // 2767: salita che si spiana
      [133.9, 0, -0.26, 0.3],   // 2885: cresta e staccata della Scarperia
      [70.1, -50.1, -4.07, 0],   // 3019: SCARPERIA: destra
      [50, 0, -1.05, 1.3],   // 3089: tra Scarperia e Palagio, in discesa
      [77.4, 58.9, -3.06, 3.2],   // 3139: PALAGIO: sinistra
      [82, 0, -1.06, 2],   // 3217: avvallamento
      [126, 0, 4.12, 0.4],   // 3299: salita
      [99, 0, 0.48, -1.5],   // 3425: staccata del Correntaio
      [33.6, -135.1, -1.8, -0.4],   // 3524: CORRENTAIO: ingresso
      [87.4, -58.8, -4.4, -4],   // 3557: CORRENTAIO: destra lunga in discesa
      [89.7, -61.5, -5.24, -4.2],   // 3645: CORRENTAIO: si chiude la discesa
      [59.3, -173.2, -0.92, -6],   // 3734: CORRENTAIO: uscita
      [88, 0, -1.05, -2],   // 3794: verso le Biondetti
      [35.1, 50.3, -3.45, 4.5],   // 3882: BIONDETTI 1: sinistra
      [53.3, 0, 1, -3.7],   // 3917: tra le due Biondetti
      [42.4, -63.7, -2.48, -3.9],   // 3970: BIONDETTI 2: destra
      [186, 0, 0.25, 0],   // 4012: rettilineo verso la Bucine
      [177, 0, 0.77, 0.2],   // 4198: staccata della Bucine
      [44.2, 271.8, -1.23, -0.6],   // 4375: BUCINE: ingresso
      [90.4, 71.7, -3.03, 2.8],   // 4420: BUCINE: sinistra in discesa
      [101.1, 72.3, -7.23, 5.4],   // 4510: BUCINE: sempre sinistra
      [92.8, 172.1, -4.08, 4.2],   // 4611: BUCINE: si apre sul rettilineo
      [73.6, 0, 0.34, 2.3],   // 4704: fondo della discesa
      [55.5, 0, 4.83, -0.2],   // 4777: rettilineo del traguardo
      [407.6, 0, 1.18, 1.1],   // 4833: rettilineo del traguardo, sulla griglia
    ],
    rilievi:[],                                                  // niente buche: il carattere lo fanno colline e pendenze di lato
    /* dall'alto salite e discese si vedono poco: avvisano i cartelli */
    cartelli:[[225,'SCOLLINO'],[1875,'DISCESA'],[2560,'SALITA CIECA'],[4330,'DISCESA']],
    frenate:[150,100,50],
    prato:28,                                                    // l'Arrabbiata e la Bucine sono a 60 m una dall'altra, con 7 m di dislivello: vedi "prato stretto" in terreno.js
    alberi:800, ppm:5, maglia:1.4,
  },
  alzate:{
    nome:'Tre Alzate', nota:'2,9 km, larga 18 m, 33 m di dislivello. Un settore per alzata: squat (giù in buca e risalita), panca (dritta, frenata, tornante), stacco (dal punto più basso si tira su fino al traguardo).',
    larga:18,
    /* PISTA A TRATTI inventata, non ricalca nessun circuito. Tre settori con tre caratteri:
       - SQUAT: discesa, compressione in curva inclinata, risalita che finisce nella curva più lenta della salita
       - PANCA: 650 m piani e tornante stretto, poi tre curve legate. È il posto per sorpassare
       - STACCO: 300 m in picchiata, tornante nel punto più basso, 290 m di salita al 9-10% fino al traguardo
       I tempi parziali del gioco dividono il giro in tre parti uguali: il secondo finisce dove finisce la panca, il primo circa 110 m dopo l'inizio della dritta.
       Le lunghezze con i decimali sono quelle che chiudono il giro. Inclinazioni sempre verso l'interno */
    tratti:[
      [210.0, 0, 0, 0],   // 0: traguardo, dritta piana
      [89.0, 85, -1, 4],   // 210: SQUAT. Sotto la sbarra: sinistra veloce (si entra veloci, si frena appena)
      [130.0, 0, -9.5, 0],   // 299: eccentrica: giù dritti
      [48.9, 80, -7, 10],   // 429: buca: sinistra inclinata, ancora in discesa (la strada si inclina in discesa, prima del fondo: quando arriva la compressione l'auto è già appoggiata)
      [55.9, 80, 6, 11],   // 478: buca: il fondo, si risale (da -7% a +6%: l'auto si schiaccia e tiene di più)
      [105.0, 0, 10, 0],   // 534: risalita
      [65.3, -44, 7, -5],   // 639: punto critico: destra in salita, poi spiana (la più lenta della salita, dove lo squat si pianta)
      [70.0, 0, 3, 0],   // 704: quasi in piedi
      [95.3, 42, 0, 5],   // 774: bilanciere a posto: tornante largo a sinistra (chi esce bene di qui arriva primo in fondo alla panca)
      [653.0, 0, 0, 0],   // 869: PANCA. Dritta piana della spinta
      [77.8, 27, 0, 3],   // 1522: fermo al petto: tornante stretto (la frenata più forte: qui si sorpassa)
      [170.0, 0, 0, 0],   // 1600: spinta: fuori forte (gas pieno da quasi fermi)
      [113.6, -62, -1, -5],   // 1770: gomiti: destra larga (tre curve legate, l'ultima stringe)
      [61.1, 70, -3, 5],   // 1884: gomiti: sinistra
      [81.7, -52, -4, -6],   // 1945: gomiti: destra
      [294.3, 0, -9.05, 0],   // 2026: discesa alla pedana (veloce e in picchiata)
      [106.8, 34, 0, 5],   // 2321: STACCO. Da terra: tornante nel punto più basso (frenata in discesa; in curva la strada è piana)
      [120.0, 0, 9, 0],   // 2428: tirata: primo strappo in salita
      [64.9, -62, 10, -6],   // 2548: ginocchia: destra in salita (in salita al 10%: se si sbaglia qui si paga fino al traguardo)
      [60.0, 0, 10, 0],   // 2613: tirata: seconda spinta
      [48.9, 70, 8, 6],   // 2673: ginocchia: sinistra in salita
      [60.0, 0, 3, 0],   // 2721: blocco: scollino (spiana: l'auto si alleggerisce poco)
      [150.0, 0, 0, 0],   // 2781: dritta del traguardo
    ],
    rilievi:[],                                                  // niente buche: il carattere lo fanno salite e frenate
    cartelli:[[235,'SQUAT'],[900,'PANCA'],[2060,'STACCO']],       // dall'alto le discese si vedono poco: il nome dell'alzata avvisa
    frenate:[150,100,50],
    alberi:600, ppm:7, maglia:1.1,
  },
  torture:{
    nome:'Sala Torture', nota:'Pista di collaudo, 3,2 km, larga 20 m. Mega salto, conche, terra battuta con cunette, strada rotta, curva che pende fuori, compressione, slalom, curva cieca, curva che stringe, crepe e parabolica a 30°.',
    larga:20, pesoMax:3,                                         // come in Parabolica: nelle compressioni l'auto può pesare oltre il doppio
    /* PISTA A TRATTI inventata: un banco di prova. Ogni situazione difficile ha il suo posto e, dove si può, un pezzo pulito prima,
       così se l'auto si scompone si capisce quale ostacolo è stato. Inclinazione opposta alla curva solo dove c'è il cartello PENDE FUORI.
       La "rampa" a spigolo della pista Originale sulle piste a tratti non esiste: qui a far volare l'auto è il cambio di pendenza */
    tratti:[
      [260.0, 0, 0, 0],   // 0: traguardo
      [90.0, 0, 17, 0],   // 260: MEGA SALTO: rampa (qui il salto è la strada stessa: sale al 17% e subito scende al 25%. Più vai forte, più voli)
      [115.0, 0, -25, 0],   // 350: MEGA SALTO: picchiata (la discesa fa da pista di atterraggio)
      [70.0, 0, 2, 0],   // 465: atterraggio
      [190.0, 0, 0, 0],   // 535: staccata a fondo (dritta e liscia: si atterra, ci si raddrizza, si frena)
      [53.4, 34, 0, 3],   // 725: frenata: sinistra stretta
      [70.0, 0, 3, 0],   // 778: verso la terra
      [67.2, 55, 3, 3],   // 848: TERRA: sinistra
      [78.5, -45, 4, -3],   // 916: TERRA: destra
      [95.0, 0, 3, 0],   // 994: TERRA: cunette
      [83.8, 40, 2, 3],   // 1089: TERRA: tornante
      [40.0, 0, 0, 0],   // 1173: fine della terra
      [193.6, 0, 0, 0],   // 1213: STRADA ROTTA: dritta
      [99.5, 60, -4, -5],   // 1407: PENDE FUORI: sinistra (inclinata al contrario, apposta)
      [150.0, 0, -13, 0],   // 1506: discesa ripida
      [79.6, -48, 5, -8],   // 1656: compressione: destra (in fondo alla discesa l'auto si schiaccia)
      [25.0, 0, 0, 0],   // 1736: SLALOM: entra
      [36.5, -38, 0, 0],   // 1761: SLALOM 1 (cambi di direzione in fila: si vede quanto rolla)
      [73.0, 38, 0, 0],   // 1797: SLALOM 2
      [73.0, -38, 0, 0],   // 1870: SLALOM 3
      [36.5, 38, 0, 0],   // 1943: SLALOM 4
      [25.0, 0, 0, 0],   // 1979: gola
      [86.4, -55, 8, -4],   // 2004: destra cieca (in salita, l'uscita non si vede)
      [73.9, 0, 13, 0],   // 2091: salita ripida
      [57.6, 110, -2, 3],   // 2165: scollino in curva: sinistra larga (l'auto si alleggerisce mentre gira)
      [34.0, 65, -3, 3],   // 2222: stringe
      [19.9, 38, -3, 3],   // 2256: stringe ancora (la trappola: la curva si chiude due volte)
      [150.0, 0, 4.01, 0],   // 2276: dritta crepata
      [45.0, 0, 0, 7],   // 2426: la strada si inclina (prima si inclina, poi stringe)
      [104.7, 300, 0, 16],   // 2471: PARABOLICA: ingresso
      [403.2, 165, 0, 30],   // 2576: PARABOLICA: stringe
      [104.7, 300, 0, 16],   // 2979: PARABOLICA: uscita
      [60.0, 0, 0, 5],   // 3084: torna piana
      [110.0, 0, 0, 0],   // 3144: arrivo
    ],
    rilievi:[
      /* due conche larghe quanto la strada prima della terra: lavorano le sospensioni */
      {tipo:'avvallamento', s:786, lungo:17, p:.30},
      {tipo:'avvallamento', s:814, lungo:17, p:.40},
      {tipo:'cunette', s:1006, fine:1070, passo:8, h:.06},        // onde di traverso sulla terra, tra le due curve
      /* strada rotta: prima le onde, poi buche sparse [s, lat, raggio, profondità] */
      {tipo:'cunette', s:1217, fine:1266, passo:7, h:.085},
      {tipo:'buche', lista:[[1273,6,1.5,0.09],[1284,-2,1.6,0.1],[1290,2.5,1.5,0.09],[1301,-6.5,1.7,0.11],[1307,7.5,1.6,0.1],[1313,0.5,1.6,0.1],[1324,-4,1.7,0.11],[1330,4.5,1.7,0.11],[1341,-8,1.6,0.1],[1347,1.5,1.5,0.09],[1353,-2.5,1.7,0.11],[1364,6.5,1.6,0.1]]},
      /* crepe: dritta, storta a destra, storta a sinistra, poi due in fila. da/a = metri di lato, h = scalino, storta = metri di anticipo */
      {tipo:'crepa', s:2306, da:-10, a:10, h:.028, storta:0},
      {tipo:'crepa', s:2334, da:-10, a:10, h:.032, storta:6},
      {tipo:'crepa', s:2360, da:-10, a:10, h:.032, storta:-6},
      {tipo:'crepa', s:2388, da:-10, a:10, h:.036, storta:0},
      {tipo:'crepa', s:2397, da:-10, a:10, h:.036, storta:0},
      {tipo:'crepa', s:2746, da:-10, a:2, h:.016, storta:3},        // una piccola in piena parabolica, solo nelle corsie esterne
    ],
    terra:[838,1203],
    cartelli:[[190,'MEGA SALTO'],[295,'SALTO'],[753,'CONCHE'],[820,'TERRA'],[1201,'STRADA ROTTA'],[1377,'PENDE FUORI'],[1526,'DISCESA'],[1728,'SLALOM'],[1999,'CIECA'],[2140,'STRINGE'],[2284,'CREPE'],[2426,'PARABOLICA']],
    frenate:[150,100,50],
    alberi:600, ppm:7, maglia:1.1,
  },
  scala:{
    nome:'Scala di Pietra', nota:'2 km, larga 18 m, 65 m di dislivello. Tre tornanti in salita, ognuno più stretto del precedente, una vetta cieca e poi tutto giù in un fiato.',
    larga:18,
    /* PISTA A TRATTI inventata: una salita di montagna che si richiude. Metà giro si sale (contano motore e uscita dai tornanti), metà si scende (contano freni e nervi).
       Le lunghezze con i decimali e la pendenza della discesa sono quelle che chiudono il giro e riportano la quota a zero */
    tratti:[
      [230.0, 0, 1, 0],   // 0: traguardo
      [142.4, 48, 4, 4],   // 230: primo tornante, sinistra (il più largo dei tre)
      [235.0, 0, 7, 0],   // 372: prima rampa (7%: la potenza conta più della tenuta)
      [114.5, -41, 4, -4],   // 607: secondo tornante, destra (più stretto del primo)
      [215.0, 0, 8, 0],   // 722: seconda rampa
      [95.0, 33, 4, 4],   // 937: terzo tornante, sinistra (il più stretto: chi ha sbagliato i primi due qui è già lento)
      [210.0, 0, 7, 0],   // 1032: terza rampa
      [66.0, 90, 1, 3],   // 1242: vetta: sinistra cieca (la salita spiana dentro la curva: dopo c'è il vuoto)
      [59.0, 0, -10.71, 0],   // 1308: giù a vita persa (da qui si perdono 65 metri di quota in 600 di strada)
      [62.8, 75, -10.71, 5],   // 1367: esse: sinistra (in discesa il peso va davanti e il dietro diventa leggero)
      [67.2, -70, -10.71, -5],   // 1430: esse: destra
      [110.0, 0, -10.71, 0],   // 1497: picchiata (ultimo respiro prima della frenata)
      [178.0, 68, -10.71, 9],   // 1607: curvone in discesa (inclinato verso l'interno, se no in discesa non si terrebbe)
      [133.6, 0, -10.71, 0],   // 1785: rientro (si esce veloci)
      [95.0, 0, 0, 0],   // 1919: arrivo in piano (in piano, così la griglia di partenza non sta in pendenza)
    ],
    rilievi:[],                                                  // niente buche: il carattere lo fa la montagna
    /* i cartelli bianchi 100 e 50 il gioco li mette solo prima delle curve con raggio sotto i 45 m: al primo tornante e al curvone, più larghi ma
       con le frenate più forti, si aggiungono qui */
    cartelli:[[130,'100'],[180,'50'],[392,'SALITA'],[1207,'VETTA CIECA'],[1280,'DISCESA'],[1507,'100'],[1557,'50']],
    frenate:[100,50],                                            // le dritte sono corte: il cartello dei 150 finirebbe nella curva prima
    prato:28,                                                    // le rampe corrono vicine a quote diverse: il prato si raccorda piano, vedi "prato stretto" in terreno.js
    alberi:500, ppm:8, maglia:1,
  },
  vetro:{
    nome:'Vetro Nero', nota:'2,3 km, larga 16 m, neve ai lati e lastre di ghiaccio sulla strada. Il ghiaccio sta dove passerebbe la traiettoria: o giri largo, o ci passi piano e dritto.',
    larga:16, ambiente:'neve',
    /* PISTA A TRATTI inventata. Il tracciato è semplice apposta: la difficoltà la fanno le lastre (fondi, sotto), che tengono un terzo dell'asfalto */
    tratti:[
      [200.0, 0, 0, 0],   // 0: traguardo
      [83.8, 60, 2, 3],   // 200: prima: sinistra
      [130.0, 0, 3, 0],   // 284: mezza strada di ghiaccio
      [85.1, -65, 5, -3],   // 414: salita: destra
      [120.0, 0, 6, 0],   // 499: rampa
      [87.3, 50, 2, 3],   // 619: cima: sinistra
      [150.0, 0, -1, 0],   // 706: cresta (in cima la strada è diritta, ma in mezzo c'è una lastra)
      [48.9, -70, -5, -3],   // 856: giù: destra
      [120.4, 60, -5, 3],   // 905: giù: sinistra
      [110.0, 0, -4, 0],   // 1025: abetaia
      [52.4, 60, -3, 3],   // 1135: rifugio: sinistra
      [82.9, -50, -2, -3],   // 1188: rifugio: destra
      [39.3, 50, -1, 3],   // 1271: rifugio: sinistra stretta
      [183.6, 0, -1, 0],   // 1310: verso il lago
      [172.8, 110, 0, 2],   // 1494: lago: sinistra lunga (la corda è gelata due volte)
      [195.9, 0, 0, 0],   // 1666: riva
      [57.6, -60, 1, -3],   // 1862: bosco: destra
      [78.5, 60, 1, 3],   // 1920: bosco: sinistra
      [120.0, 0, -0.17, 0],   // 1998: rettilineo gelato (ghiaccio da bordo a bordo, poi 50 m per frenare)
      [67.2, 55, -0.17, 4],   // 2118: ultima: sinistra
      [100.0, 0, 0, 0],   // 2186: arrivo
    ],
    /* ghiaccio: da metro a metro, e tra quali metri di lato (+ = sinistra). Senza lato prende tutta la strada */
    fondi:[
      {tipo:'ghiaccio', da:270,  a:345,  l0:-7.6, l1:0.8},       // metà destra della salita: si passa a sinistra. Finisce 56 m prima della curva: frenare a fondo con due ruote sul ghiaccio gira l'auto, quindi la staccata sta tutta dopo
      {tipo:'ghiaccio', da:745,  a:800,  l0:-2.6, l1:2.6},       // isola in mezzo alla cresta: da che parte?
      {tipo:'ghiaccio', da:1222, a:1262, l0:-7.6, l1:-2.2},      // sulla corda della destra del rifugio
      {tipo:'ghiaccio', da:1518, a:1572, l0:1.2,  l1:7.6},       // lago, corda: la curva si fa larga
      {tipo:'ghiaccio', da:1600, a:1650, l0:-0.6, l1:7.6},       // lago, uscita: ancora più larga
      {tipo:'ghiaccio', da:2022, a:2062},                        // tutta la strada: si frena prima o dopo, mai sopra
    ],
    cartelli:[[228,'GHIACCIO A DESTRA'],[700,'GHIACCIO AL CENTRO'],[1190,'GHIACCIO IN CORDA'],[1478,'LAGO: STAI LARGO'],[1975,'GHIACCIO OVUNQUE']],
    frenate:[100,50], alberi:560, ppm:8, maglia:1,
  },
  guadi:{
    nome:'I Tre Guadi', nota:'2,5 km, larga 14 m, d\'autunno. Tre torrenti da attraversare, un tratto di terra e un borgo con le strade in pavé: cinque fondi in un giro.',
    larga:14, ambiente:'autunno',
    /* PISTA A TRATTI inventata. I guadi stanno in fondo alle conche, dove l'acqua si raccoglie davvero */
    tratti:[
      [180.0, 0, 0, 0],   // 0: traguardo
      [74.2, -50, -1, -3],   // 180: prima: destra
      [90.0, 0, -7, 0],   // 254: discesa al torrente (7% in giù)
      [40.0, 0, 0, 0],   // 344: PRIMO GUADO
      [80.0, 0, 7, 0],   // 384: risalita
      [73.3, 60, 2, 3],   // 464: sinistra del mulino
      [90.0, 0, 1, 0],   // 537: TERRA: dritto
      [92.2, -48, 2, -4],   // 627: TERRA: destra
      [62.8, 60, 2, 4],   // 720: TERRA: sinistra
      [70.0, 0, -2, 0],   // 782: TERRA: fine
      [70.0, 0, -8, 0],   // 852: tuffo (8% in giù)
      [44.0, 0, 0, 0],   // 922: SECONDO GUADO
      [70.0, 0, 7, 0],   // 966: uscita
      [91.2, -55, 2, -3],   // 1036: destra alta
      [200.6, 0, 1, 0],   // 1128: verso il borgo
      [62.8, -40, 0, 0],   // 1328: BORGO: destra (senza inclinazione, come una strada di paese)
      [130.0, 0, -1, 0],   // 1391: BORGO: via dritta
      [55.0, 42, -1, 0],   // 1521: BORGO: sinistra
      [70.0, 0, -3, 0],   // 1576: fuori porta
      [104.7, -75, -0.26, 0],   // 1646: TERZO GUADO, in curva (raggio largo, ma l'acqua toglie un terzo del grip)
      [150.0, 0, -0.26, 0],   // 1751: lungofiume
      [61.1, 70, -0.26, 3],   // 1901: bosco: sinistra
      [62.8, -60, -0.26, -3],   // 1962: bosco: destra
      [324.1, 0, -0.26, 0],   // 2025: radura
      [82.9, -50, 0, -4],   // 2349: ultima: destra
      [90.0, 0, 0, 0],   // 2432: arrivo
    ],
    terra:[540,850],
    /* un fiume solo: due torrenti entrano da est, uno per guado, si uniscono in mezzo alla pista ed escono a sud-ovest dal terzo guado. [x, y, larghezza] in metri */
    fiumi:[
      [[560,-70,12],[430,-100,12],[330,-138,14],[285,-150,20],[240,-154,24],[195,-158,20],[140,-190,14],[118,-270,14],[150,-360,16],[168,-440,18],[145,-500,20]],
      [[560,-572,14],[515,-596,22],[471,-616,30],[427,-636,22],[370,-625,14],[300,-560,13],[235,-515,15],[180,-500,18],[145,-500,20],[105,-545,23],[75,-595,25],[50,-633,28],[31,-661,30],[12,-689,27],[-25,-740,22],[-55,-800,20],[-70,-900,20]],
    ],
    borgo:[1318,1600],
    fondi:[
      {tipo:'acqua', da:350,  a:374},                            // in fondo alla discesa: l'acqua frena da sola, e tiene il 70%
      {tipo:'acqua', da:930,  a:960},                            // dopo il tuffo dell'8%
      {tipo:'acqua', da:1682, a:1712},                           // in piena curva: si entra già alla velocità giusta
      {tipo:'pave',  da:1318, a:1600},                           // il borgo
    ],
    cartelli:[[268,'GUADO'],[500,'TERRA'],[868,'GUADO'],[1272,'PAVÉ'],[1624,'GUADO IN CURVA']],
    frenate:[100,50], alberi:620, ppm:8, maglia:1,
  },
  serpente:{
    nome:'Serpente a Sonagli', nota:'1,9 km, larga 18 m, nel deserto. Sei gobbe in fila da saltare a ritmo, poi una gola scavata a U dove si sale sulle pareti, e un catino inclinato 20 gradi.',
    larga:18, ambiente:'deserto', pesoMax:3,
    /* PISTA A TRATTI inventata, intorno a due elementi nuovi: le gobbe e il canale */
    tratti:[
      [220.0, 0, 0, 0],   // 0: traguardo
      [99.5, 60, 2, 5],   // 220: prima: sinistra
      [110.0, 0, 0, 0],   // 319: rincorsa
      [260.0, 0, 0, 0],   // 429: GOBBE (diritto, per atterrare dritti)
      [100.0, 0, 0, 0],   // 689: frenata
      [89.0, 60, 3, 4],   // 789: imbuto: sinistra
      [197.8, 0, 7, 0],   // 878: salita
      [73.3, 42, 3, 4],   // 1076: tornante alto: sinistra
      [70.0, 0, -3, 0],   // 1150: bocca della gola
      [72.0, -55, -5, 0],   // 1220: GOLA: destra
      [77.1, 52, -5, 0],   // 1292: GOLA: sinistra
      [75.4, -48, -5, 0],   // 1369: GOLA: destra stretta (la più stretta: qui serve la parete)
      [78.5, 60, -4, 0],   // 1444: GOLA: sinistra lunga
      [162.2, 0, -2.61, 0],   // 1523: uscita della gola
      [92.0, 62, 0, 20],   // 1685: catino (20 gradi, si fa in pieno o quasi)
      [100.0, 0, 0, 0],   // 1777: arrivo
    ],
    /* 6 gobbe lunghe 40 m e alte 90 cm. L'auto stacca sopra v = passo/π·√(g/2h) = 107 km/h: chi arriva più piano le copia con le ruote, chi arriva più forte salta da una all'altra */
    gobbe:[{da:440, n:6, passo:40, h:0.9}],
    /* la gola: i bordi salgono di 2,2 m (26 gradi all'orlo). Più vai forte, più conviene stare alti sulla parete esterna, che ti rimanda dentro */
    canali:[{da:1195, a:1545, h:2.2}],
    cartelli:[[385,'SEI GOBBE'],[1165,'GOLA'],[1640,'CATINO']],
    frenate:[100,50], alberi:260, ppm:8, maglia:1,
  },
  dune:{
    nome:'Le Dune', nota:'4,3 km, larga 12 m, tra le dune sul mare, in senso orario. Saliscendi ciechi, una curva inclinata 10 gradi e l\'ultima inclinata 17, da fare in pieno fino al traguardo. Tracciato: © OpenStreetMap. Misure: PDOK e AHN, CC BY 4.0.',
    larga:12, ambiente:'dune',
    /* PISTA A TRATTI che ricalca un circuito vero, Zandvoort dopo i lavori del 2020. Da dove vengono i numeri:
       - percorso: OpenStreetMap, riportato al centro della strada con le linee bianche dell'ortofoto olandese del 2023 (PDOK);
       - quote e inclinazioni: rilievo laser AHN4 a mezzo metro (2020-2022), che le curve sopraelevate le vede;
       - traguardo: dalla linea a scacchi dipinta.
       Poi minimi quadrati: scarto dalla strada vera 0,17 m in media, 0,9 al massimo; quota 5 cm in media. I decimali servono: con uno solo lo scarto triplica.
       Semplificato: la strada vera va da 9 a 15 m, qui è 12 ovunque. Nella sopraelevata stretta l'inclinazione vera cresce da 4° a 18° verso l'esterno: qui è la media, 10° */
    tratti:[
      [232.33, 0, 0.02, -0.6],   // 0: traguardo
      [84.33, 0, 0.77, -4],   // 232: staccata della Tarzan, in leggera salita
      [60.78, -38.69, 1.91, -7.3],   // 317: TARZANBOCHT: tornante, sale
      [65.59, -41.33, -1.94, -7.2],   // 377: TARZANBOCHT: tornante, scende
      [98.85, 0, -1.24, -4.2],   // 443: discesa dopo la Tarzan
      [105.51, 246.19, 0.26, 4.3],   // 542: piega a sinistra verso la Gerlach
      [31.91, 0, -1.57, -2.1],   // 647: staccata della Gerlach
      [21.73, -31.28, 6.37, -3.3],   // 679: GERLACHBOCHT: ingresso
      [36.42, -66.53, 3.15, -3.3],   // 701: GERLACHBOCHT: destra in salita
      [60.13, 0, -2.34, 1],   // 737: discesa verso la Hugenholtz
      [46.93, 32.51, -4.82, 9.7],   // 798: HUGENHOLTZBOCHT: ingresso, scende e si inclina
      [33.23, 35.19, 1.1, 9.9],   // 845: HUGENHOLTZBOCHT: sopraelevata, il punto basso
      [25, 34.47, 8.44, 11.1],   // 878: HUGENHOLTZBOCHT: uscita in salita
      [55.48, 0, 7.61, 3],   // 903: salita della Hunserug
      [51.34, -772.8, 2.41, -2.1],   // 958: HUNSERUG: verso il dosso
      [51.98, -237.25, -0.28, -5.9],   // 1010: HUNSERUG: destra sul dosso
      [78.31, -297.73, -5.09, -4.4],   // 1062: HUNSERUG: destra in discesa
      [55.58, 0, -5.33, -0.1],   // 1140: discesa verso la Slotemaker
      [39.29, 183.78, 0.53, 4.5],   // 1195: ROB SLOTEMAKER: ingresso
      [51.71, 143.36, -0.1, 6],   // 1235: ROB SLOTEMAKER: sinistra in fondo
      [48.36, 219.44, -0.5, 3.8],   // 1286: ROB SLOTEMAKER: uscita
      [34.8, 0, 3.1, -0.2],   // 1335: salita dopo la Slotemaker
      [33.8, -239.26, 6.99, -3.3],   // 1370: ROB SLOTEMAKER 2: destra in salita: ingresso
      [47.84, -140.83, 4.9, -5.7],   // 1403: ROB SLOTEMAKER 2: destra in salita
      [37.99, -253.7, 3.52, -2.9],   // 1451: ROB SLOTEMAKER 2: destra in salita: uscita
      [51.17, 0, 1, 0.4],   // 1489: cresta, il punto più alto
      [45.17, 0, -1.82, 0.1],   // 1540: staccata della Scheivlak
      [13.83, -223.38, -1.49, -2.5],   // 1586: SCHEIVLAK: ingresso
      [98.82, -100.77, -5.26, -5.8],   // 1599: SCHEIVLAK: destra in discesa ripida
      [50.85, -99.63, -2.62, -5.5],   // 1698: SCHEIVLAK: destra in fondo alla discesa
      [41.83, -98.87, 3.13, -5.5],   // 1749: SCHEIVLAK: destra, risale
      [18.48, -128.63, 3.7, -4.1],   // 1791: SCHEIVLAK: uscita in salita
      [76.63, 0, 1.69, -1.9],   // 1809: salita dopo la Scheivlak
      [56.15, 333.07, -2.69, 1.2],   // 1886: piega a sinistra in discesa
      [71.38, 0, -1.79, -0.8],   // 1942: staccata della Masters
      [31.03, -29.26, -0.89, -3.7],   // 2014: MASTERSBOCHT: destra
      [47.25, -254.64, -1.2, -1.9],   // 2045: destra larga, scende
      [147.26, -213.02, 0.12, -1.8],   // 2092: destra larga, in piano
      [40.67, -26.04, 0.16, -3.4],   // 2239: CURVA 9: destra
      [65.73, -104.6, -0.34, -1.9],   // 2280: CURVA 9: uscita
      [25.94, 0, 0.03, -1.5],   // 2345: tra la curva 9 e la curva 10
      [85.21, 299.43, 0.18, 1.6],   // 2371: piega a sinistra
      [124.01, 47.26, 0.67, 1.6],   // 2457: CURVA 10: sinistra
      [48.32, 0, -0.14, 1.9],   // 2581: uscita della curva 10
      [186.71, 683.92, 0.37, 1.7],   // 2629: rettilineo interno, piega appena a sinistra
      [101.49, 810.01, 1.95, 1.8],   // 2816: rettilineo interno: dosso, sale
      [90.45, 1006.1, -1.98, 1.8],   // 2917: rettilineo interno: dosso, scende
      [67.19, 432.12, -2.89, 0.4],   // 3008: staccata della chicane
      [14.09, 0, 0.99, -1.6],   // 3075: ingresso della chicane
      [24.31, -11.9, -0.96, -3.6],   // 3089: HANS ERNST: destra stretta
      [110.85, 34.33, -0.58, 4.9],   // 3113: HANS ERNST: sinistra
      [137.83, 0, -0.14, 2.1],   // 3224: dopo la chicane
      [106.83, 0, 0.39, -2],   // 3362: staccata della curva 13
      [91.45, -52.96, -0.2, -6.2],   // 3469: CURVA 13: destra
      [75.63, 0, 2.17, -6.5],   // 3560: salita verso la Luyendyk
      [71.75, -128.15, 4.2, -13.5],   // 3636: ARIE LUYENDYK: ingresso, sale e si inclina
      [89.83, -134.6, 0.27, -17.2],   // 3708: ARIE LUYENDYK: sopraelevata
      [97.7, -130.06, -0.17, -15.7],   // 3797: ARIE LUYENDYK: uscita
      [72.37, 0, -1.01, -11.3],   // 3895: sul rettilineo, ancora inclinato
      [80.37, 0, -1.84, -2.8],   // 3967: rettilineo: la strada si raddrizza
      [206.45, 0, -0.09, -0.4],   // 4048: rettilineo del traguardo, sulla griglia
    ],
    rilievi:[],
    cartelli:[[765,'INCLINATA'],[1480,'CIECA IN DISCESA'],[3560,'INCLINATA 17°']],
    erba:8, prato:18.4,                                          // due tratti passano a 37 m l'uno dall'altro: prato di 8 m per lato invece di 10, e raccordo corto ("prato stretto" in terreno.js)
    frenate:[150,100,50], alberi:620, ppm:7, maglia:1.25,
    /* bordo: 99 m di paesaggio oltre la barriera invece di 15. L'ultima curva, la Tarzan e il rettilineo corrono lungo il bordo nord e ovest della mappa, e la vista 3D
       guarda avanti e verso nord: con 15 m si vedeva il cielo oltre la sabbia (41 punti su 171 allo zoom 100%). Con 99 m nessuno, e allo zoom minimo uno solo, appena.
       Gli alberi passano da 420 a 620 per restare fitti uguale sul terreno in più */
    bordo:99,
  },
  acquarossa:{
    nome:'Acqua Rossa', nota:'7 km, larga 12 m, più di 100 m di dislivello, nella foresta, in senso orario. Il tornante, la compressione e la rampa cieca al 15%, due chilometri in pieno e una discesa lunga come una montagna. Tracciato: © OpenStreetMap. Quote: SPW, CC BY 4.0.',
    larga:12,
    /* PISTA A TRATTI che ricalca un circuito vero, Spa-Francorchamps. Da dove vengono i numeri:
       - percorso: OpenStreetMap, riportato al centro della strada con le linee bianche dell'ortofoto della Vallonia;
       - quote e inclinazioni: modello del terreno a 1 m della Vallonia (rilievo laser);
       - traguardo: quello di oggi, prima del tornante.
       Poi minimi quadrati come per le altre piste vere. Semplificato: la strada vera cambia larghezza, qui è 12 m ovunque */
    tratti:[
      [123.4, 0, 1.93, 0.5],   // 0: traguardo: griglia, in leggera salita
      [123.46, 0, 1.69, -0.9],   // 123: rettilineo dei box
      [142.08, 0, 3.81, -3.1],   // 247: staccata della Source
      [18.56, -7.15, -0.31, -6.2],   // 389: LA SOURCE: tornante a destra
      [56.67, 662.97, -5.86, -2.5],   // 408: giù verso i vecchi box
      [133.94, -1112.1, -6.69, -2.6],   // 464: discesa, piega appena a destra
      [187.8, -574.38, -5.42, -2.5],   // 598: discesa dei vecchi box
      [120.68, 0, -5.01, -1.2],   // 786: discesa dei vecchi box, dritta
      [141.85, 0, -4.34, 1.3],   // 907: fondo della discesa
      [31.68, 92.21, 0.19, 4.2],   // 1048: EAU ROUGE: sinistra nel punto di compressione
      [42.48, -1000.22, 3.5, -0.7],   // 1080: tra Eau Rouge e Raidillon
      [49.27, -100.99, 16.68, -2.7],   // 1123: RAIDILLON: destra in salita ripida
      [75.93, -183.17, 14.03, -3.4],   // 1172: RAIDILLON: destra, si apre
      [20.46, 0, 8.98, 3.1],   // 1248: RAIDILLON: verso la cima
      [46.51, 99.66, 6.04, 2.8],   // 1268: RAIDILLON: sinistra cieca in cima
      [128.03, 0, 4.43, 1.3],   // 1315: dopo il Raidillon
      [122.75, 0, 4.61, -1.5],   // 1443: verso il Kemmel
      [92.71, -321.24, 4.61, -4.7],   // 1566: KEMMEL: piega a destra, in salita
      [218.52, 0, 4.5, -1.3],   // 1658: rettilineo del Kemmel
      [236.1, 0, 4.57, -0.7],   // 1877: rettilineo del Kemmel, ancora su
      [175.3, 0, 4.58, -1],   // 2113: rettilineo del Kemmel, parte alta
      [115.46, 0, 4.57, -2.5],   // 2288: staccata di Les Combes
      [67.03, -43.88, 3.58, -2.7],   // 2404: LES COMBES: destra
      [70.04, 46.82, 2.46, 2.9],   // 2471: LES COMBES: sinistra
      [93.3, 0, 0.92, -0.1],   // 2541: tra Les Combes e Malmedy
      [63.03, -52.01, -0.67, -3.5],   // 2634: MALMEDY: destra, il punto più alto
      [100.29, 0, -2.19, -2.6],   // 2697: discesa dopo Malmedy
      [99.19, 0, -4.1, -1.4],   // 2797: discesa, si inclina
      [96.68, 0, -6, -2.6],   // 2897: staccata di Bruxelles
      [78.25, -49.02, -7.32, -2.6],   // 2993: BRUXELLES: tornante a destra in discesa
      [79.32, -49.54, -6.92, -3.1],   // 3071: BRUXELLES: seconda parte
      [125.38, 0, -7.07, 0.3],   // 3151: discesa verso la sinistra
      [61.32, 45.42, -6.8, 4],   // 3276: SPEAKER'S CORNER: sinistra
      [108.01, 0, -7.06, 0.6],   // 3337: dopo Speaker's Corner
      [118.66, -774.93, -7, -1.9],   // 3445: discesa, piega appena a destra
      [119.83, 0, -6.98, 0.5],   // 3564: discesa verso Pouhon
      [97.84, 0, -6.99, 2.4],   // 3684: staccata di Pouhon
      [133.21, 98.53, -6.97, 2.4],   // 3782: POUHON: prima sinistra, in discesa
      [41.2, -742.62, -7.49, 2.4],   // 3915: POUHON: tra le due
      [86.44, 149.77, -6.49, 2.3],   // 3956: POUHON: seconda sinistra
      [105.81, 149.09, -4.71, 2.6],   // 4043: POUHON: seconda sinistra, si spiana
      [149.27, 0, -1.99, 1],   // 4148: dopo Pouhon
      [159.35, 0, 0.87, -1.9],   // 4298: verso Les Fagnes
      [144.25, -75.87, 0.86, -2.4],   // 4457: LES FAGNES: destra
      [128.95, 75.06, -0.63, 2.1],   // 4601: LES FAGNES: sinistra
      [121.47, 0, -1.82, 0.5],   // 4730: discesa verso Campus
      [69.87, 0, -2.81, -2.5],   // 4852: staccata di Campus
      [78.69, -47.76, -4.01, -3.1],   // 4922: CAMPUS: destra
      [113.18, 3612.11, -2.88, -1.6],   // 5000: tra Campus e Paul Frère
      [130.04, -98.93, 0.81, -2.2],   // 5114: PAUL FRÈRE: destra, il punto più basso
      [42.46, 0, 3.84, -2.3],   // 5244: PAUL FRÈRE: uscita
      [153.61, -382.67, 3.1, -1.7],   // 5286: salita dopo Paul Frère
      [106.31, -1656.42, 3.26, -1.4],   // 5440: salita, curva larga a destra
      [85.49, -319.54, 2.63, -1.7],   // 5546: salita, ancora a destra
      [102.43, 0, 2.01, -0.5],   // 5631: rettilineo verso Blanchimont
      [73.22, 0, 2.16, 2.4],   // 5734: rettilineo verso Blanchimont, fine
      [89.56, 293.3, 2.08, 2.2],   // 5807: BLANCHIMONT: prima sinistra
      [104.63, 288.89, 2.47, 1.9],   // 5897: BLANCHIMONT: prima sinistra, continua
      [144.22, 0, 2.8, 3.3],   // 6001: tra le due Blanchimont
      [102.88, 130.94, 2.58, 4.1],   // 6145: BLANCHIMONT: seconda sinistra
      [104.45, 0, 1.21, 2.4],   // 6248: dopo Blanchimont
      [89.83, 0, 1.59, -1.7],   // 6353: salita verso la chicane
      [122.31, -443.43, 3.2, -2.9],   // 6443: salita, piega a destra
      [173, 0, 3.62, -3.1],   // 6565: staccata della chicane
      [36.42, -14.65, 3.29, -1],   // 6738: CHICANE: destra
      [57.29, 17.79, 3.1, 3.1],   // 6774: CHICANE: sinistra
      [19.19, -63.81, 4.93, 2.5],   // 6832: ultima piega
      [146.79, 0, 2.14, 1.6],   // 6851: arrivo
    ],
    rilievi:[],
    cartelli:[[985,'COMPRESSIONE'],[1085,'RAMPA 15%'],[1225,'CIECA'],[2940,'DISCESA'],[3660,'DOPPIA SINISTRA']],
    prato:28, raccordo:true,                                     // la strada scende di 100 m e torna vicino a sé stessa; nel tornante e nella chicane il prato interno si accavalla: vedi terreno.js
    frenate:[150,100,50], alberi:1700, ppm:6, maglia:1.5,
  },
};
