---
name: audio-mix
description: >
  Volume e mix dell'audio del Banco prova assetto: quanto suona forte il gioco (LUFS, picco vero), equilibrio tra motore,
  gomme, colpi, scoppi e avversari (MIX in sintesi.js), cursore Volume, suono che non deve gracchiare né ripetersi uguale,
  audio nel browser (contesto sospeso, pagina nascosta, riavvii). Usala quando si tocca un volume del MIX, si aggiunge un suono,
  si cambia il cursore Volume, o Lorenzo dice «troppo piano», «troppo forte», «gracchia», «sempre lo stesso colpo».
  Per i clic resta tests/audio_clic.py (regola 4); per costruire la voce di un motore c'è officina/.
---

# Mix audio

Adattata dalla skill pubblica `audio-design` (raccolta `gamedev-skills/awesome-gamedev-agent-skills`, dicembre 2026). Di quella teniamo le idee.
Il resto non ci serve: gruppi di volume di Godot e Unity, abbassare la musica sotto le voci (non abbiamo musica né voci), musica che cambia col gioco.

## Com'è fatto il nostro audio (in breve)
`sintesi.js` calcola tutto su un filo a parte (AudioWorklet), con un volume per ogni suono in **`MIX`**.
`audio.js` lo manda in `bus` → `master` (il cursore «Volume», `AU.vol`) → altoparlanti, più un `AnalyserNode` dopo il master (`AU.an`), che i test usano per sentire se c'è suono.
**Nessun compressore e nessun limitatore, per scelta** (commento in `audio.js`: abbasserebbe tutto a ogni colpo). Quindi i picchi vanno controllati a mano: se la somma supera il limite, gracchia.

## 1. Misurare quanto suona forte: LUFS e picco vero
Il picco (il punto più alto dell'onda) non dice quanto *sembra* forte un suono: un colpo secco ha un picco alto e dura un attimo.
L'orecchio sente la media pesata, e per questo TV e console usano i **LUFS** (norma ITU-R BS.1770): più il numero è vicino a 0, più il suono è forte.
Il **picco vero** (dBTP) è il punto più alto dopo la conversione per gli altoparlanti, che può superare quello dei campioni. Sopra −1 dBTP rischia di gracchiare.

Si procede così:
```bash
PY="/Users/lorenzo/Documents/Giochino Auto/banco-prova-assetto/.venv/bin/python"
$PY tests/audio_clic.py index.html 128                 # 25 s di giro col motore fisico → tests/output/render_128.wav
cp tests/output/render_128.wav tests/output/render_fisico.wav
BANCO_MOTORE=quattro $PY tests/audio_clic.py index.html 128 && cp tests/output/render_128.wav tests/output/render_quattro.wav
$PY .claude/skills/audio-mix/scripts/misura_volume.py tests/output/render_fisico.wav tests/output/render_quattro.wav
```
Per sentire un fondo diverso: `BANCO_PISTA=guadi BANCO_SECONDI=80`. Per togliere un suono e sentire quanto pesa: il terzo argomento di `audio_clic.py` (es. `engine`, oppure una chiave del MIX).

**Riferimenti** (Sony ASWG-R001, gli unici pubblici per i giochi):
- −24 LUFS ±2 per TV e console;
- −18 LUFS ±2 per gli apparecchi portatili;
- picco vero sotto −1 dBTP.

Noi suoniamo da telefono e Mac, quindi −18 è il riferimento più vicino: è **una stima**, non una regola del gioco. I −14 della musica in streaming non valgono per i giochi.
**Attenzione:** `audio_clic.py` prende il suono **prima** del cursore Volume, quindi il file è il gioco al 100%. Con il cursore all'80% di serie si tolgono 1,9 dB.

### Misura del 18 dicembre 2026 (Versione 13, Originale, 25 s)
| Motore | LUFS (al 100%) | variazione LRA | picco vero | campioni tagliati |
|---|---|---|---|---|
| fisico | −22,2 | 3,5 | −3,2 dBTP | 0 |
| a campioni «quattro» | −21,5 | 4,1 | −2,3 dBTP | 0 |

Col cursore di serie all'80% siamo a circa −24 LUFS: livello da TV, **4-6 dB più piano** del riferimento per i portatili. I picchi hanno margine.
Alzare il master di 3-4 dB è possibile, ma prima vanno misurati i colpi forti (sottoscocca, muro) su una pista che li provoca (Guadi, Sala Torture): senza limitatore sono quelli che gracchiano per primi.

## 2. Il cursore Volume
Oggi il guadagno è il valore del cursore (`AU.master.gain = AU.vol`, lineare).
L'orecchio però ragiona in decibel: −6 dB sembrano poco, −10 dB sembrano «la metà». Col cursore a metà si toglie solo −6 dB, e quasi tutta la discesa avviene nell'ultimo quarto.
La skill consiglia di elevare il cursore **al quadrato** (o al cubo) prima di usarlo come guadagno, e di mettere il silenzio vero a 0.
`misura_volume.py` stampa la tabella: oggi «la metà del volume» sta al 32% del cursore, al quadrato al 56%.
È **una modifica al gioco**: va fatta col sì di Lorenzo, poi va provata con `tests/audio_clic.py` e `tests/pausa_e_riquadri.py` (audio muto in pausa).
Chi ha un volume salvato nel browser lo sentirà cambiare: 0,8 diventerebbe −3,9 dB invece di −1,9. Si può compensare portando il valore di serie a 0,9.

## 3. Suoni che non si ripetono uguali
Un colpo che suona identico ogni volta suona «finto», come una mitragliatrice.
- **Scoppi**: variano già (`passo 0,93-1,07` e pezzo scelto con un po' di caso, `sintesi.js`).
- **Tampone e lamiera** (`voceTampone`, `voceLamiera`): la forma è fissa, cambia solo il rumore e il livello. Candidati per una variazione di ±5% sull'altezza e ±1-2 dB sul volume.
  È **casualità nell'audio**: la regola 10 vuole la casualità ripetibile solo nella fisica, quindi qui va bene, ma non deve mai tornare indietro verso la fisica.
- Per ogni variazione nuova: un cursore visibile per quanto varia (regola 1), e il test dei clic.

## 4. Audio nel browser: controlli già coperti e trappole
- **Contesto sospeso**: il browser tiene l'audio spento fino al primo tocco o tasto. Nei test si apre con `--autoplay-policy=no-user-gesture-required`, quindi i test **non** provano il primo avvio vero: va provato a mano sul telefono.
- **Pagina nascosta e pausa**: già provate in `tests/pausa_e_riquadri.py` (audio sospeso e poi di nuovo acceso).
- **Riavvii** (cambio pista, cambio motore, uscita dal garage): il rischio è un secondo suono acceso sopra il primo (motore doppio). Si controlla col livello di `AU.an` prima e dopo: lo stesso giro non deve suonare 6 dB più forte.
- **Volume del MIX da cambiare**: si cambia un solo numero alla volta, si rimisura con lo stesso giro e si riportano i LUFS prima e dopo. Una differenza sotto 0,5 LU è rumore della misura.

## Limiti onesti
- I LUFS misurano il segnale digitale, non come suona su un altoparlante piccolo: un telefono non riproduce i bassi sotto ~150 Hz, quindi il «toc» del tampone esiste apposta (commento in `sintesi.js`). Si chiude sempre ascoltando.
- La misura è di un solo giro dell'Originale, senza avversari: in gara, con 7 motori in più, il volume sale. Da misurare quando si tocca `MIX.rivali`.
