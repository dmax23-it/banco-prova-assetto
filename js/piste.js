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
};
