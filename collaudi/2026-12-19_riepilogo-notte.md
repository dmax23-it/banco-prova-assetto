# Riepilogo della notte, 18-19 dicembre 2026

**In una riga:** la **Versione 9** è pronta sul Mac, **non pubblicata**. Contiene la 7 più bordi 3D rifiniti, avversari che non escono più nelle curve lunghe, Dune senza cielo e ghiaccio di Vetro Nero più leggibile. La fisica della tua auto è identica alla 7. In più ci sono la prova di tutte le auto su tutte le piste e il rapporto sulle tue registrazioni.

## Come provarla
Il gioco è già acceso: **http://localhost:8025**. Se il Mac si è riavviato:
```
cd "/Users/lorenzo/Documents/Giochino Auto/banco-prova-assetto/.claude/worktrees/notte-18" && python3 avvia.py 8025
```
Porta nuova, quindi regolazioni e registrazioni separate dalle altre prove. Online c'è sempre la 6.

## Cosa è stato fatto
| Lavoro | Chi | Esito | Dove guardare |
|---|---|---|---|
| Chiudere la 7 | Guido | tecnicamente pubblicabile, ma **cambia la guida di tutte le auto**, Classica compresa (il retro parte togliendo il gas nel 47% dei casi invece del 24%; Catorcham da 1,57 a 1,41 g, Porchetta da 1,43 a 1,25 g) | scheda della 7 nel diario, `collaudi/2026-12-18_0103_versione-7.md` |
| Bordi 3D (voci 36-37) | Tre Dino | promosso al 2° giro del giudice: niente triangolini verdi, gomme regolari, varco alla Source | Originale, Acqua Rossa (Source), Dossi; foto in `foto-notte-18/bordi/` |
| Avversari (voce 27) | agente avversari | uscite in 2 giri: Generale al Muggito da 69,5 a 3,5, Porchetta da 62 a 4; Acqua Rossa ancora 10-12 per 4 auto. Cursore nuovo «Grip che usano gli avversari», di serie 80% | una gara al Muggito o ad Acqua Rossa con Generale o Porchetta |
| Piste (voce 28) | Edi | promosso al 2° giro: Dune senza cielo, ghiaccio grigio acciaio, Due Cavilli staccata. La Porchetta sul bagnato **non è colpa della pista** | Dune (ultima curva), Vetro Nero con la Due Cavilli; foto in `foto-notte-18/piste/` |
| Registrazioni | io | il «Retro progressivo» dimezza i passaggi bruschi da muso a retro che scivola (dati pochi) | `collaudi/2026-12-18_rapporto-registrazioni.md` |
| Tutte le auto su tutte le piste | io | 254 su 280 con giri validi; i giri annullati sono il pilota simulato che taglia, non le auto | `collaudi/2026-12-19_tutte-auto-piste.md` |

## Cosa ti chiedo, dopo averla guidata
1. **Avversari all'80%:** troppo prudenti o ancora spericolati? Il cursore è nel pannello Gara.
2. **Varco nella barriera alla Source di Acqua Rossa:** va bene?
3. **Tacca del cordolo dell'Originale** (metri 612 e 784): la lasciamo o Edi unisce i due cordoli (cambia un po' anche la fisica)?
4. **Taglio all'interno senza cordolo** (voce 46, Guadi metro 812 soprattutto): cordolo o lasciamo così?
5. **7 e 9:** si pubblicano insieme? Ricorda che la 7 cambia la guida rispetto alla 6 approvata.

## Cosa non è stato fatto o verificato
- Nessun push, niente online, nessun modello di guida toccato, voce 20 (controsterzo assistito) non applicata.
- Il Garage (8) è ancora a parte: parte dalla 5 e va unito.
- iPhone vero mai provato; il bagnato nella prova completa nemmeno.
- La Porchetta sul bagnato alle Dune resta aperta: è auto o pilota, non pista.
- Acqua Rossa: Generale, Porchetta, Merenders e Dieta (avversari) escono ancora 10-12 volte in 2 giri.
