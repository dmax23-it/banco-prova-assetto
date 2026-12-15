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
};
