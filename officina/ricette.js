/* RICETTE: una ricetta = tutti i numeri che fanno un suono. CURSORI dice quali sono, i limiti e cosa fanno. Niente valori nascosti */
export const CURSORI=[
  ['Motore','Cosa scoppia, quando e quanto regolare.',[
    ['cil','Cilindri',1,12,1,'','Più cilindri = più scoppi al giro = suono più acuto e liscio.'],
    ['scoppio','Durata dello scoppio',0.8,5,0.1,'%','Quanto del ciclo dura la spinta. Breve = secco e metallico, lungo = morbido.'],
    ['zoppia','Scoppi zoppi',0,100,1,'%','0 = scoppi a intervalli uguali. Al 50% con 2 cilindri hai un bicilindrico a V di 90°.'],
    ['sfasa','Scoppi sfalsati',0,25,0.5,'%','Ogni cilindro ritarda sul precedente di questa parte del ciclo. 0 = motore regolare. Il motore del gioco è a 12,5%.'],
    ['diversi','Cilindri diversi tra loro',0,80,1,'%','Ogni cilindro spinge un po\' più o un po\' meno degli altri: il motore borbotta.'],
    ['irreg','Irregolarità',0,150,1,'%','L\'istante dello scoppio balla a caso. Troppo poco suona finto, troppo suona rotto.']]],
  ['Tubi','Ogni tubo è una canna d\'organo: più è lungo, più la sua nota è grave.',[
    ['aspir','Condotto di aspirazione',10,150,1,'cm','Dal filtro dell\'aria alla valvola.'],
    ['coll','Collettore',10,150,1,'cm','Il primo tratto di scarico, uno per cilindro.'],
    ['estr','Raccordo',10,200,1,'cm','Dal collettore al punto in cui i tubi si uniscono.'],
    ['tubo','Tubo di scarico',20,400,1,'cm','Il tratto unico fino alla marmitta.'],
    ['marm','Grandezza della marmitta',30,300,1,'%','100% = quattro camere da 8 a 19 cm.'],
    ['rimbalzo','Rimbalzo in marmitta',0,22,1,'%','Quanta onda torna indietro invece di uscire. Più alto = più risonante.']]],
  ['Volumi','Da dove arriva il suono.',[
    ['vAsp','Volume aspirazione',0,300,1,'%','Il ruggito davanti, quando apri il gas.'],
    ['vBlo','Volume blocco motore',0,300,1,'%','La vibrazione grave del metallo.'],
    ['vSca','Volume scarico',0,300,1,'%','Il suono dietro.'],
    ['soffio','Soffio dell\'aria',0,300,1,'%','Il fruscio dell\'aria aspirata.']]],
  ['Scoppi nello scarico','La benzina che brucia fuori dal cilindro: in rilascio e al limitatore. Risuonano nei tubi e passano dagli effetti di questo motore.',[
    ['botD','Durata dello scoppio in scarico',4,40,1,'ms','Corto = secco, una fucilata. Lungo = cupo, un tonfo.'],
    ['botA','Asprezza',0,100,1,'%','Quanta parte strappata c\'è nello scoppio. A 0 è solo un colpo sordo.'],
    ['botC','Borbottio',0,100,1,'%','Scoppietti più piccoli che seguono il primo, come benzina che finisce di bruciare.']]],
  ['Effetti','Lavorano in fila, in quest\'ordine. Hz = quanto un suono è acuto. dB = quanto è forte: 6 in più è circa il doppio dell\'ampiezza.',[
    ['bassi','Bassi',-18,18,0.5,'dB','Il rombo che senti nella pancia, sotto i 140 Hz circa. Le casse piccole quasi non lo fanno sentire.'],
    ['medi','Medi',-18,18,0.5,'dB','Il corpo del suono, la parte che si sente anche dal telefono. Intorno a 900 Hz.'],
    ['alti','Alti',-18,18,0.5,'dB','Il metallico e il fruscio, sopra i 3500 Hz circa.'],
    ['risG','Risonanza: forza',0,24,0.5,'dB','Esalta una nota fissa, come la lamiera di uno scarico che vibra.'],
    ['risF','Risonanza: nota',60,2000,5,'Hz','Quale nota esaltare.'],
    ['risQ','Risonanza: strettezza',0.5,12,0.5,'','Bassa = fascia larga. Alta = una nota precisa, che fischia.'],
    ['grinta','Grinta',0,100,1,'%','Schiaccia le creste e aggiunge armoniche, come un amplificatore tirato.'],
    ['taglio','Taglio degli acuti',500,16000,50,'Hz','Passa solo quello che sta sotto.'],
    ['chiudi','Chiusura senza gas',0,90,1,'%','Di quanto scende il taglio quando molli il gas: il suono diventa cupo.'],
    ['comp','Compressore',0,100,1,'%','Avvicina i suoni forti a quelli deboli: più denso, meno vivo.'],
    ['vol','Volume',-24,12,0.5,'dB','Volume finale. Se il livello tocca 0 dB, abbassalo.']]],
];
const B={cil:4,scoppio:1.6,zoppia:0,sfasa:12.5,diversi:0,irreg:25,aspir:78,coll:78,estr:78,tubo:100,marm:100,rimbalzo:10,vAsp:100,vBlo:100,vSca:100,soffio:100,
  botD:14,botA:60,botC:50,
  bassi:0,medi:0,alti:0,risG:0,risF:300,risQ:3,grinta:0,taglio:16000,chiudi:0,comp:0,vol:-3};
export const PRONTE={
  'Come nel gioco':B,
  'Quattro grintoso':{...B,sfasa:0,diversi:15,irreg:35,bassi:4,medi:2,risG:6,risF:420,risQ:2,grinta:55,taglio:7000,chiudi:55,comp:30,vol:-5},
  'Bicilindrico a V':{...B,cil:2,sfasa:0,zoppia:50,diversi:20,irreg:45,scoppio:2.2,tubo:70,bassi:6,grinta:45,taglio:6000,chiudi:50,comp:25,vol:-7},
  'Sei in linea':{...B,cil:6,sfasa:0,diversi:6,irreg:4,coll:60,estr:60,tubo:130,vAsp:90,soffio:25,medi:3,grinta:30,taglio:10000,chiudi:55,comp:20,vol:-5},
  'V8 borbottone':{...B,cil:8,sfasa:0,zoppia:45,diversi:35,irreg:40,coll:90,estr:110,tubo:200,marm:160,bassi:7,alti:-3,grinta:50,taglio:5500,chiudi:50,comp:30,vol:-7},
};
const tutti=CURSORI.flatMap(s=>s[2]);
/* una ricetta salvata mesi prima può non avere i cursori nuovi, o averne di fuori scala: si completa con quella di base */
export const sana=r=>Object.fromEntries(tutti.map(([k,,min,max])=>[k,Number.isFinite(r?.[k])?Math.min(max,Math.max(min,r[k])):B[k]]));
