/* DI SERIE: QUELLO CON CUI LE AUTO USCIRANNO NEL GIOCO PER I GIOCATORI
   Lo scrivono i pulsanti della sezione «Di serie» del pannello, passando da avvia.py: solo col gioco acceso sul Mac. Si può anche correggere a mano.
   ASSETTI_SERIE  per ogni auto speciale: quando e i valori dell'assetto (chiavi FAB_KEYS di parametri.js: molle, barre, ammortizzatori, altezze, tamponi,
                  gomma, freni, camber, convergenza, Ackermann, terra, ali). Prendono il posto di CARS[...].fabbrica; quello scritto resta in parametri.js.
   STILE_SERIE    lo stile di guida di serie, uguale per tutte le auto: i 13 cursori di un modello di guida (CHIAVI_GUIDA), grip dietro al netto delle gomme larghe.
                  null = vale la «Versione 3».
   CRONOLOGIA     ogni salvataggio, dal primo: chi (auto o «stile»), versione, quando, cosa (salvato, ripreso una versione vecchia, tornato all'originale),
                  valori e nota. Serve a sapere da dove viene quello che c'è adesso e a riprendere una versione vecchia. */
export const ASSETTI_SERIE = {};
export const STILE_SERIE = null;
export const CRONOLOGIA = [];
