/* DI SERIE: QUELLO CON CUI LE AUTO USCIRANNO NEL GIOCO PER I GIOCATORI
   Lo scrivono i pulsanti della sezione «Di serie» del pannello, passando da avvia.py: solo col gioco acceso sul Mac. Si può anche correggere a mano.
   ASSETTI_SERIE  per ogni auto speciale: quando e i valori dell'assetto (chiavi FAB_KEYS di parametri.js: molle, barre, ammortizzatori, altezze, tamponi,
                  gomma, freni, camber, convergenza, Ackermann, terra, ali). Prendono il posto di CARS[...].fabbrica; quello scritto resta in parametri.js.
   STILE_SERIE    lo stile di guida di serie, uguale per tutte le auto: i 13 cursori di un modello di guida (CHIAVI_GUIDA), grip dietro al netto delle gomme larghe.
                  null = vale la «Versione 3».
   CRONOLOGIA     ogni salvataggio, dal primo: chi (auto o «stile»), versione, quando, cosa (salvato, ripreso una versione vecchia, tornato all'originale),
                  valori e nota. Serve a sapere da dove viene quello che c'è adesso e a riprendere una versione vecchia. */
export const ASSETTI_SERIE = {
  porchetta: {"quando": "2026-12-18T11:08:27.833Z", "valori": {"springF": 44000, "springR": 54000, "arbF": 40000, "arbR": 22000, "dampF": 4000, "dampR": 4700, "clr": 0.2, "travF": 0.2, "travR": 0.2, "bsLF": 0.06, "bsLR": 0.06, "bsKF": 110000, "bsKR": 140000, "tGrip": 1.18, "tPeak": 7, "brkP": 1.7, "bias": 0.55, "camF": -2.4, "camR": -2.2, "recF": 0.7, "recR": 0.7, "convF": 0, "convR": 0.05, "ack": 0.6, "teMu": 0.68, "tePk": 2, "alaF": 0, "alaR": 0}}
};
export const STILE_SERIE = null;
export const CRONOLOGIA = [
  {"chi": "porchetta", "versione": 1, "quando": "2026-12-18T09:54:00.328Z", "cosa": "salvato", "valori": {"springF": 44000, "springR": 54000, "arbF": 40000, "arbR": 44000, "dampF": 4000, "dampR": 4700, "clr": 0.2, "travF": 0.2, "travR": 0.2, "bsLF": 0.06, "bsLR": 0.06, "bsKF": 110000, "bsKR": 140000, "tGrip": 1.18, "tPeak": 7, "brkP": 1.7, "bias": 0.55, "camF": -2.4, "camR": -2.2, "recF": 0.7, "recR": 0.7, "convF": 0, "convR": 0.05, "ack": 0.6, "teMu": 0.68, "tePk": 2, "alaF": 0, "alaR": 0}, "nota": "buon equilibrio, guidabile anche da tastiera"},
  {"chi": "porchetta", "versione": 2, "quando": "2026-12-18T11:08:27.833Z", "cosa": "salvato", "valori": {"springF": 44000, "springR": 54000, "arbF": 40000, "arbR": 22000, "dampF": 4000, "dampR": 4700, "clr": 0.2, "travF": 0.2, "travR": 0.2, "bsLF": 0.06, "bsLR": 0.06, "bsKF": 110000, "bsKR": 140000, "tGrip": 1.18, "tPeak": 7, "brkP": 1.7, "bias": 0.55, "camF": -2.4, "camR": -2.2, "recF": 0.7, "recR": 0.7, "convF": 0, "convR": 0.05, "ack": 0.6, "teMu": 0.68, "tePk": 2, "alaF": 0, "alaR": 0}, "nota": "barra dietro 22000, proposta di Guido: meno retro al rilascio"}
];
