/* =====================================================================
   PARAMETRI REGOLABILI
   Unità SI: metri, chili, newton, secondi, radianti.
   ===================================================================== */
export let P = {
  muF:1.21, muR:1.21, loadSens:0.15,   // uguali davanti e dietro. Sensibilità al carico 0,15: è lei che dà un effetto alle barre antirollio (a 0,06 quasi nessuno)
  tGrip:1.25, tPeak:7, tSlide:0.93, tDrop:25,   // gomma: grip mescola, picco (°), aderenza in strisciamento, distacco (°)
  springF:30000, springR:30000,     // rigidezza molla alla ruota, N/m
  arbF:35000, arbR:10000,           // barra antirollio, N·m/rad. Più rigida davanti: in curva il peso si sposta soprattutto sulla gomma anteriore esterna, il muso cede un po' prima del retro e l'auto si riprende anche senza aiuti
  dampF:3000, dampR:3000,           // ammortizzatore alla ruota, N·s/m
  convF:0, convR:0,                 // convergenza, gradi per ruota: + = punte verso l'interno (chiusa), − = aperte
  ack:0.6,                          // Ackermann: 0 = le ruote davanti sterzano uguale, 1 = ognuna segue esattamente il suo cerchio
  camF:-1.5, camR:-1.5,             // camber da ferma, gradi: − = la ruota pende in dentro in alto
  recF:0.7, recR:0.7, camS:1,       // quanto camber recupera la sospensione comprimendosi (1 = la ruota resta dritta quando l'auto rolla); quanto lo sente la gomma
  mass:1100, wf:0.55, cgH:0.50,     // massa, quota di peso davanti, altezza baricentro
  /* motore: coppia massima (N·m), a quanti giri, quota che resta ai bassi e al regime massimo, freno motore (quota della coppia massima) */
  cMax:181, cGiri:4500, cBassi:0.70, cAlti:0.80, rpmMax:7200, fMot:0.15,   /* freno motore 15%: a 0,25 bastava togliere il gas in curva per far partire il retro, perché frena solo le ruote dietro */
  /* cambio: numero di marce, rapporti, rapporto finale, raggio della ruota (m), rendimento, tempo di cambiata (s), giri in partenza */
  nM:6, r1:4.47, r2:2.68, r3:1.92, r4:1.45, r5:1.14, r6:0.87, r7:0.72, r8:0.62, rFin:4.10, rRuota:0.30, rend:0.90, cambT:0.13, frizG:3000,
  jMot:0.12, jRuo:0.9, diffL:0.30,   /* quanto motore e ruote resistono a cambiare giri (kg·m²), bloccaggio del differenziale */
  bias:0.74, brkP:1.5, lockG:0.75, lockT:0.07, absL:0.85, absHz:8, handG:0.85, spinG:0.85, drive:'rwd', awdF:0.40,   /* freni: quota davanti, potenza in g, grip a ruota bloccata; trazione: quota di coppia davanti se integrale */
   abs:1, surface:1.0, car:'classica', wb:2.5, tr:1.5, clr:0.25,
  travF:0.25, travR:0.25,            // corsa in compressione, m: da auto ferma fino al contatto metallo contro metallo
  bsLF:0.07, bsLR:0.07,              // lunghezza del tampone, m: occupa l'ultima parte della corsa
  bsKF:90000, bsKR:90000,            // rigidezza del tampone al primo contatto, N/m (poi indurisce: vedi tampone())
  esc:0, tc:0.6, tcCurva:1, steerRate:2.2,      // aiuti alla guida: livello ESC e TC (0 = spenti), rapidità sterzo in rad/s
  csAssist:0.6,                      // controsterzo assistito
  steerFade:30, wtScale:1, spinGuard:1, spinAngle:32,   // stile di guida: sterzo in velocità, peso dei trasferimenti, rete anti-testacoda
  teMu:0.72, tePk:2, teSl:0.98         // terra battuta: grip rispetto all'asfalto, quanto si sposta il picco, aderenza in strisciamento
};
export const DEF = {...P};
export const montaP=p=>{ P=p; };      // in gara ogni auto ha i suoi parametri: la fisica legge quelli dell'auto montata (vedi conAuto in fisica.js)

/* TAMPONE di fine corsa: un cilindretto di gomma espansa infilato sullo stelo dell'ammortizzatore. x = quanto è schiacciato (m).
   Restituisce la forza in newton di UNA ruota. Tre fasi:
   1. appena toccato lavora con la sua rigidezza K
   2. più si schiaccia più indurisce: a schiacciamento completo (x = lunghezza) la forza è 2,4 volte K·x
   3. finita la gomma resta il metallo: 1500 N/mm, praticamente un muro */
export const METALLO=1.5e6;
export function tampone(x,L,K){ if(x<=0) return 0;
  return K*x*(1+1.4*Math.min(x,L)/L)+(x>L?METALLO*(x-L):0); }
export const inizioTampone=s=>Math.max(0,P['trav'+s]-P['bsL'+s]);          // compressione a cui la ruota incontra il tampone (s = F o R)
/* cosa succede prima comprimendo la sospensione: il tampone o la pancia dell'auto sull'asfalto? */
const primo=s=>{ const t=inizioTampone(s); return t<P.clr?'tampone dopo '+Math.round(t*1000)+' mm':'prima tocca la pancia'; };

const virg=(v,n)=>v.toFixed(n).replace('.',','), mila=v=>String(v).replace(/(\d)(\d{3})$/,'$1.$2');
const gradi=(v,n)=>(v>0?'+':v<0?'−':'')+virg(Math.abs(v),n)+'°', verso=v=>gradi(v,2)+(v>0.001?' · chiusa':v<-0.001?' · aperta':' · dritte');
export const SL = [ // definizione dei cursori: [chiave, etichetta, min, max, passo, formato, gruppo]
  ['muF','Grip anteriore',0.5,1.6,0.01,v=>v.toFixed(2),0],
  ['muR','Grip posteriore',0.5,1.6,0.01,v=>v.toFixed(2),0],
  ['loadSens','Sensibilità al carico',0,0.3,0.01,v=>v.toFixed(2),0],
  ['tGrip','Grip della mescola',0.7,1.8,0.01,v=>'× '+v.toFixed(2),0],
  ['tPeak','Picco a',3,12,0.5,v=>v.toFixed(1)+'° di deriva',0],
  ['tSlide','Aderenza in strisciamento',0.4,1,0.01,v=>Math.round(v*100)+' % del picco',0],
  ['tDrop','Distacco dopo il picco',1,25,0.5,v=>(v<5?'di colpo · ':v>15?'progressivo · ':'')+v.toFixed(1)+'°',0],
  ['spinG','Aderenza quando pattina in accelerazione',0.4,1,0.01,v=>Math.round(v*100)+' % del massimo',0],
  ['teMu','Terra: grip rispetto all\'asfalto',0.4,1,0.01,v=>Math.round(v*100)+' %',7],
  ['tePk','Terra: picco spostato',1,3,0.1,v=>'× '+v.toFixed(1)+' di deriva',7],
  ['teSl','Terra: aderenza in strisciamento',0.6,1,0.01,v=>Math.round(v*100)+' % del picco',7],
  ['springF','Molle anteriori',10000,90000,1000,v=>(v/1000)+' kN/m',1],
  ['springR','Molle posteriori',10000,90000,1000,v=>(v/1000)+' kN/m',1],
  ['arbF','Barra antirollio ant.',0,80000,1000,v=>(v/1000)+' kN·m/rad',1],
  ['arbR','Barra antirollio post.',0,80000,1000,v=>(v/1000)+' kN·m/rad',1],
  ['dampF','Ammortizzatori ant.',500,9000,100,v=>v+' N·s/m',1],
  ['dampR','Ammortizzatori post.',500,9000,100,v=>v+' N·s/m',1],
  ['convF','Convergenza ant.',-3,3,0.05,verso,11],
  ['convR','Convergenza post.',-3,3,0.05,verso,11],
  ['ack','Ackermann (sterzo interna-esterna)',-0.5,1.5,0.05,v=>v===0?'ruote parallele':(v<0?'contrario · ':'')+Math.round(v*100).toString().replace('-','−')+' %',11],
  ['camF','Camber ant.',-6,3,0.1,v=>gradi(v,1),11],
  ['camR','Camber post.',-6,3,0.1,v=>gradi(v,1),11],
  ['recF','Recupero di camber ant.',0,1,0.05,v=>Math.round(v*100)+' % del rollio',11],
  ['recR','Recupero di camber post.',0,1,0.05,v=>Math.round(v*100)+' % del rollio',11],
  ['camS','Quanto la gomma sente il camber',0,2,0.05,v=>v?Math.round(v*100)+' %':'per niente',11],
  ['clr','Altezza da terra',0.08,0.35,0.01,v=>Math.round(v*100)+' cm',1],
  ['travF','Corsa ant.',0.03,0.35,0.005,v=>Math.round(v*1000)+' mm · '+primo('F'),8],
  ['travR','Corsa post.',0.03,0.35,0.005,v=>Math.round(v*1000)+' mm · '+primo('R'),8],
  ['bsLF','Lunghezza tampone ant.',0.01,0.12,0.005,v=>Math.round(v*1000)+' mm',8],
  ['bsLR','Lunghezza tampone post.',0.01,0.12,0.005,v=>Math.round(v*1000)+' mm',8],
  ['bsKF','Rigidezza tampone ant.',20000,400000,5000,v=>Math.round(v/1000)+' N/mm',8],
  ['bsKR','Rigidezza tampone post.',20000,400000,5000,v=>Math.round(v/1000)+' N/mm',8],
  ['wb','Passo (tra gli assi)',1.9,3.3,0.05,v=>v.toFixed(2)+' m',6],
  ['tr','Carreggiata (tra le ruote)',1.3,1.9,0.01,v=>v.toFixed(2)+' m',6],
  ['mass','Massa',600,1800,10,v=>v+' kg',6],
  ['wf','Peso sull\'anteriore',0.35,0.70,0.01,v=>Math.round(v*100)+' %',6],
  ['cgH','Altezza baricentro',0.25,0.80,0.01,v=>v.toFixed(2)+' m',6],
  ['awdF','Ripartizione coppia',0,1,0.05,v=>Math.round(v*100)+' % davanti · '+Math.round((1-v)*100)+' % dietro',6],
  ['cMax','Coppia massima',60,1200,1,v=>Math.round(v)+' N·m',9],
  ['cGiri','Coppia massima: a quanti giri',1500,10000,100,v=>mila(v)+' giri',9],
  ['cBassi','Coppia a 1.000 giri',0.3,1,0.01,v=>Math.round(v*100)+' % del massimo',9],
  ['cAlti','Coppia al regime massimo',0.3,1,0.01,v=>Math.round(v*100)+' % del massimo',9],
  ['rpmMax','Regime massimo',4000,12000,100,v=>mila(v)+' giri',9],
  ['fMot','Freno motore',0,0.6,0.01,v=>v?Math.round(v*100)+' % della coppia':'spento',9],
  ['jMot','Inerzia del motore (volano)',0.03,0.4,0.01,v=>v.toFixed(2).replace('.',',')+' kg·m²',9],
  ['nM','Numero di marce',3,8,1,v=>v+' marce',10],
  ...[1,2,3,4,5,6,7,8].map(m=>['r'+m,m+'ª marcia',0.4,6,0.01,v=>virg(v,2)+' · '+Math.round(P.rpmMax*2*Math.PI/60*P.rRuota/(v*P.rFin)*3.6)+' km/h',10]),
  ['rFin','Rapporto finale',2,7,0.05,v=>virg(v,2)+(v>4.1?' · più corto':v<4.1?' · più lungo':''),10],
  ['rRuota','Raggio della ruota',0.22,0.40,0.005,v=>virg(v*100,1)+' cm',10],
  ['rend','Rendimento della trasmissione',0.7,1,0.01,v=>Math.round(v*100)+' %',10],
  ['cambT','Tempo di cambiata',0,0.6,0.01,v=>v?Math.round(v*1000)+' millesimi':'istantaneo',10],
  ['frizG','Partenza: giri tenuti dalla frizione',1000,6000,100,v=>mila(v)+' giri',10],
  ['diffL','Bloccaggio del differenziale',0,1,0.05,v=>v<=0?'aperto':v>=1?'bloccato':Math.round(v*100)+' %',10],
  ['jRuo','Inerzia di ogni ruota',0.3,3,0.1,v=>v.toFixed(1).replace('.',',')+' kg·m²',10],
  ['brkP','Potenza frenante',0.4,2.5,0.05,v=>v.toFixed(2)+' g a pedale a fondo',3],
  ['bias','Frenata sull\'anteriore',0.40,0.85,0.01,v=>Math.round(v*100)+' %',3],
  ['lockG','Aderenza a ruota bloccata',0.4,1,0.01,v=>Math.round(v*100)+' % del massimo',3],
  ['lockT','Tempo per bloccarsi',0.02,0.4,0.01,v=>Math.round(v*1000)+' millesimi',3],
  ['absL','ABS classico: grip che usa in frenata',0.6,0.98,0.01,v=>Math.round(v*100)+' %',3],
  ['absHz','ABS: ritmo di colpi e spia',4,12,0.5,v=>v.toFixed(1).replace('.',',')+' al secondo',3],
  ['handG','Freno a mano: forza',0.3,1,0.01,v=>Math.round(v*100)+' % del grip dietro',3],
  ['esc','Controllo stabilità',0,1,0.05,v=>v?Math.round(v*100)+' %':'spento',4],
  ['tc','Controllo trazione',0,1,0.05,v=>v?Math.round(v*100)+' %':'spento',4],
  ['tcCurva','Controllo trazione: priorità alla curva',0,1,0.05,v=>!P.tc?'serve il controllo trazione acceso':v?Math.round(v*100)+' %':'spenta',4],
  ['steerRate','Rapidità sterzo',0.8,4,0.1,v=>v.toFixed(1)+' rad/s',4],
  ['steerFade','Sterzo ad alta velocità',8,40,1,v=>Math.round(100/(1+27.8/v))+' % a 100 km/h',5],
  ['wtScale','Peso dei trasferimenti di carico',0.3,1,0.05,v=>Math.round(v*100)+' %'+(v>=0.999?' (fisica vera)':''),5],
  ['spinGuard','Rete anti-testacoda: forza',0,1,0.05,v=>v?Math.round(v*100)+' %':'spenta',5],
  ['spinAngle','Rete anti-testacoda: interviene da',15,70,1,v=>v+'° di traverso',5],
  ['csAssist','Controsterzo assistito',0,1,0.05,v=>v?Math.round(v*100)+' %':'spento',4],
];
export const GROUPS = [
  ['Gomme','Il grip massimo di ogni assale. La sensibilità al carico dice quanto il grip cresce meno del carico.'],
  ['Sospensioni','Molle e barre decidono come si divide il trasferimento di carico tra gli assali; gli ammortizzatori contano solo nei transitori, per esempio sui cordoli.'],
  ['Masse','Più peso davanti carica l\'anteriore; baricentro alto vuol dire più trasferimento di carico.'],
  ['Freni','La potenza frenante dice quanto stringono i freni a pedale a fondo, in g; la ripartizione quanta parte va davanti. Se una ruota riceve più frenata di quanta ne regge il suo grip, si blocca: striscia, frena meno e non sterza più. Frenando il carico va davanti, quindi dietro il grip cala proprio mentre freni.'],
  ['Aiuti alla guida','Il controsterzo assistito gira le ruote davanti verso dove sta scivolando l\'auto. Il controllo stabilità confronta quanto gira l\'auto con quanto chiede lo sterzo e frena una sola ruota per raddrizzarla; il controllo trazione toglie spinta prima che le ruote motrici pattinino; con la priorità alla curva lascia passare solo la spinta che avanza dopo aver tenuto l\'auto di lato: a 100 % puoi spalancare il gas in curva, a zero devi dosarlo tu e il retro parte (serve per il drift). Uno sterzo più lento aiuta molto con la tastiera.'],
  ['Stile di guida','Arcade e Simulazione sono solo preimpostazioni: impostano i cursori qui sotto e, nel gruppo Gomme, grip anteriore e posteriore, sensibilità al carico, aderenza in strisciamento e distacco. Niente cambia di nascosto: tutto quello che fanno lo vedi muoversi.'],
];
GROUPS[6]=['Auto','Forma e meccanica dell\'auto, separate dall\'assetto: le salvi a parte in "Le mie auto". I tre modelli sono solo preimpostazioni: muovono i cursori qui sotto e cambiano la carrozzeria. Passo corto = l\'auto gira prima ed è più nervosa; carreggiata larga = meno carico si sposta sulle ruote esterne.'];
GROUPS[7]=['Terra battuta','Come cambia la gomma sul fondo smosso. Il grip massimo è più basso, ma arriva a un angolo più grande e dopo non crolla: la gomma scava e si appoggia alla terra che sposta. Per questo di traverso l\'auto si tiene più facilmente che sull\'asfalto.'];
GROUPS[8]=['Fine corsa e tamponi','La corsa è quanto può comprimersi la sospensione prima di metallo contro metallo; il tampone di gomma ne occupa l\'ultimo tratto e attutisce l\'arrivo. Lungo e morbido = arrivo dolce ma la ruota lo tocca prima, e in curva l\'auto diventa più rigida da quella parte. Corto e duro = corsa libera più lunga, poi una botta secca. Abbassando l\'auto la corsa e i tamponi si accorciano in proporzione, come in un kit ribassato: vedi muoversi i cursori.'];
GROUPS[9]=['Motore','La coppia è quanto forte il motore torce l\'albero; la potenza è coppia per giri. Coppia che arriva presto = riprende bene anche ai bassi; coppia che tiene in alto e regime massimo alto = più potenza, ma devi tenerlo su di giri.'];
GROUPS[10]=['Cambio','Numero grande = marcia corta: spinge di più e finisce prima. Accanto a ogni rapporto c\'è la velocità al regime massimo. Il rapporto finale e il raggio della ruota accorciano o allungano tutte le marce insieme.'];
GROUPS[11]=['Camber e convergenza','CONVERGENZA, vista dall\'alto: chiusa = punte delle ruote verso l\'interno. Dietro chiusa rende stabile, aperta fa partire il retro. Davanti chiusa risponde di più ai piccoli colpi di sterzo, aperta la rende più calma. Oltre un grado le gomme si tirano contro: l\'auto rallenta e tiene meno.<br><br>ACKERMANN: in curva la ruota interna fa un cerchio più stretto, quindi deve sterzare più dell\'esterna. A 100 % ognuna segue il suo cerchio e non striscia: ideale piano e nello stretto. Forte in curva le gomme lavorano di traverso e conta l\'esterna: per questo le auto da corsa ne usano poco, a volte al contrario.<br><br>CAMBER, visto da davanti: negativo = ruote inclinate in dentro in alto. In curva l\'auto rolla e raddrizza la ruota esterna, che così appoggia bene. Se esageri, sul dritto la gomma lavora su un bordo solo e frena meno.<br><br>Su strada si usano decimi di grado di convergenza e 1 o 2 gradi di camber.'];
export const MOT_KEYS=['cMax','cGiri','cBassi','cAlti','rpmMax','fMot','nM','r1','r2','r3','r4','r5','r6','r7','r8','rFin','rRuota','rend','cambT','frizG','jMot','jRuo','diffL'];
export const CAR_KEYS=['car','wb','tr','mass','wf','cgH',...MOT_KEYS,'drive','awdF'];   // cosa appartiene all'AUTO; tutto il resto è ASSETTO
export const STYLES={ // preimpostazioni dello stile di guida: valori espliciti, niente di nascosto
  'Arcade':     {muF:1.21,muR:1.21,loadSens:0.15,tSlide:0.93,tDrop:25,steerFade:30,wtScale:1,spinGuard:1,spinAngle:32},
  'Simulazione':{muF:0.88,muR:0.88,loadSens:0.15,tSlide:0.70,tDrop:12,steerFade:12,wtScale:1,spinGuard:0,spinAngle:32},
};
/* CHI BLOCCA PRIMA. Decelerazione (in g) a cui ogni assale esaurisce il suo grip, contando il carico che passa davanti:
   davanti  quota·a = μ·(peso davanti + a·h/passo)     dietro  (1−quota)·a = μ·(peso dietro − a·h/passo)
   È una stima sul dritto (non conta la sensibilità al carico). lim = Infinity: quell'assale non si blocca mai */
export function bloccaggio(){
  const k=P.wtScale*P.cgH/P.wb, mF=P.muF*P.tGrip*P.surface, mR=P.muR*P.tGrip*P.surface, dF=P.bias-mF*k, dR=1-P.bias+mR*k;
  return {ant:dF>0?mF*P.wf/dF:Infinity, post:dR>0?mR*(1-P.wf)/dR:Infinity};
}
export const PRESETS = {
  'Di serie':{},
  'Sottosterzante':{wf:0.62,arbF:45000,arbR:4000,drive:'fwd',muR:1.20},
  'Sovrasterzante':{wf:0.47,arbF:6000,arbR:28000,muR:1.06,drive:'rwd',cMax:247,tcCurva:0},
  'Da drift':{wf:0.50,arbR:30000,muR:0.92,drive:'rwd',cMax:395,springR:50000,tcCurva:0},
};
export const SURF = [['Asciutto',1.0],['Bagnato',0.7],['Ghiaccio',0.22]];

/* =====================================================================
   COSTANTI DEL MODELLO
   ===================================================================== */
export const g = 9.81;

/* AUTO: cambia SOLO la geometria (passo, carreggiata, sbalzi, larghezza) e l'aspetto.
   Massa, gomme, molle e tutto il resto restano i tuoi cursori: così vedi l'effetto della forma e basta.
   - passo corto: meno inerzia a girare (Izz ∝ a·b), l'auto ruota prima e più nervosa
   - carreggiata larga: meno trasferimento di carico laterale (ΔFz = m·ay·h/T), più grip totale in curva */
export const CARS={
  classica:{name:'Classica',L:2.5,T:1.5,set:{mass:1100,wf:0.55,cgH:0.50,cMax:181,drive:'rwd'},ovF:0.85,ovR:0.75,wid:1.62,col:'#ffd23f',acc:'#e4b500',roof:'#16171a',sh:0.6,cabL:1.9,cabH:0.5,cabX:-0.25,cabW:1.36,style:'stripe'},
  corta:{name:'Corta',L:2.1,T:1.5,set:{mass:900,wf:0.60,cgH:0.52,cMax:156,drive:'fwd'},ovF:0.62,ovR:0.55,wid:1.62,col:'#e2412f',acc:'#f4f2ec',roof:'#f4f2ec',sh:0.72,cabL:1.5,cabH:0.6,cabX:-0.2,cabW:1.3,style:'bonnet'},
  lunga:{name:'Lunga',L:2.9,T:1.65,set:{mass:1350,wf:0.52,cgH:0.45,cMax:362,rFin:3.40,drive:'rwd'},ovF:1.05,ovR:0.85,wid:1.80,col:'#2f6fe0',acc:'#f4f2ec',roof:'#16171a',sh:0.5,cabL:1.6,cabH:0.42,cabX:-0.6,cabW:1.4,style:'twin'},
};
/* la carrozzeria segue passo e carreggiata dei cursori: sbalzi e stile restano quelli del modello */
export const CAR=()=>{ const C=CARS[P.car]||CARS.classica; return {...C, L:P.wb, T:P.tr, wid:C.wid+(P.tr-C.T)}; };
export const carPreset=k=>{ const C=CARS[k]; return {car:k, wb:C.L, tr:C.T, ...Object.fromEntries(MOT_KEYS.map(q=>[q,DEF[q]])), ...C.set}; };

export const DT = 1/240;                          // passo fisso della simulazione

export const D2R=Math.PI/180;
/* Curva della gomma, a tre parametri leggibili (forza laterale / forza massima, in funzione della deriva):
   - fino al picco sale come un quarto di sinusoide: più il picco è vicino, più la gomma è "pronta"
   - dopo il picco scende verso l'aderenza in strisciamento, con una curva esponenziale:
     "distacco" piccolo = crolla di colpo (slick), grande = cala piano (gomma stradale) */
/* terra=true: stessa curva, con il picco più lontano e lo strisciamento della terra battuta */
export function tyre(alpha,terra){
  const x=Math.abs(alpha), ap=P.tPeak*D2R*(terra?P.tePk:1), tSlide=terra?P.teSl:P.tSlide;
  const f = x<=ap ? Math.sin(Math.PI/2*x/ap) : tSlide+(1-tSlide)*Math.exp(-(x-ap)/(P.tDrop*D2R));
  return alpha<0?-f:f;
}
/* CAMBER: cosa cambia per la gomma quando la ruota pende. gr = gradi di inclinazione, lato = quanto sta tirando di lato (−1…1, stesso verso di gr).
   - se pende VERSO il centro della curva l'impronta si appoggia meglio: il grip di lato sale, fino a +3% a 2,5 gradi, poi cala
   - se pende in fuori, o se l'auto va dritta, l'impronta si restringe e il grip cala col quadrato dell'angolo (−4% a 3 gradi in frenata dritta)
   Sono stime ragionevoli per una gomma stradale sportiva, non misure: per questo c'è il cursore "Quanto la gomma sente il camber" */
export const gripCamber=(gr,lato)=>Math.max(0.4,1+P.camS*(0.024*gr*lato-0.0048*gr*gr));
export const SPINTA_CAMBER=0.1;      // una ruota che pende tira da quella parte, come una moto in piega: 1 grado di camber vale 0,1 gradi di deriva
export const TYRES={ // tipi di gomma pronti
  'Slick':       {tGrip:1.65,tPeak:4.5,tSlide:0.55,tDrop:2.5},
  'Semi-slick':  {tGrip:1.48,tPeak:6,  tSlide:0.65,tDrop:6},
  'Sportive':    {tGrip:1.25,tPeak:7,  tSlide:0.70,tDrop:12},
  'Stradali':    {tGrip:1.10,tPeak:9.5,tSlide:0.86,tDrop:20},
};

/* =====================================================================
   COLPI SOTTO L'AUTO: da quale velocità verticale (m/s) scatta ogni livello
   Conta la velocità con cui si arriva al contatto, perché l'energia da smaltire è ½·m·v²: velocità doppia = botta quadrupla.
   Misurate sul salto: a 25 cm da terra 85 km/h → 0,8 m/s di fondocorsa; 100 → 2,3; 120 → 4,4 (e 2,7 di sottoscocca); 140 → 6,6.
   - fondocorsa (tampone di gomma): 5 livelli
   - sottoscocca (lamiera sull'asfalto): 3 livelli, sempre più forte di qualsiasi fondocorsa. Lo stesso livello decide le scintille.
   ===================================================================== */
export const URTI={ fondocorsa:[0,1,2,3.5,6], sottoscocca:[0,1.5,4] };
export const livello=(v,soglie)=>{ let n=0; for(const s of soglie) if(v>s) n++; return n; };   // 0 = nessun colpo
