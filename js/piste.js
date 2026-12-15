/* =====================================================================
   LE PISTE: solo dati, nessun calcolo. Per aggiungerne una basta un altro blocco qui sotto.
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
};
