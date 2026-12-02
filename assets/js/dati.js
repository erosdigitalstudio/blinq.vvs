/*
  DATI DEL NEGOZIO
  Unico file da modificare per prezzi, disponibilità e link.

  Quando vendi un orologio, togli 1 dalla cassa e 1 dal colore venduti
  (campo "disponibili"). A 0 il sito mostra "esaurito momentaneamente".
*/
window.BLINQ = {
  prezzo: 229,
  // Link di pagamento SumUp da 229 €. Finché è vuoto, gli ordini passano da Telegram.
  linkPagamento: "https://pay.sumup.com/p/s/XYADSH7N43",

  telegram: "blinqvvs",
  email: "info@blinqvvs.com",

  // Casse a magazzino. A 0 il modello appare come "esaurito momentaneamente".
  casse: {
    halo: { nome: "halo", disponibili: 5 },
    fang: { nome: "fang", disponibili: 5 }
  },

  // Colori dell'orologio a magazzino. A 0 il colore appare come esaurito.
  colori: {
    nero:   { it: "Nero total",  en: "All black",  cinturino: "#151618", quadrante: "#22252a", disponibili: 4 },
    bianco: { it: "Bianco",      en: "White",      cinturino: "#e8e9eb", quadrante: "#f6f6f4", disponibili: 4 },
    blu:    { it: "Blu navy",    en: "Navy blue",  cinturino: "#1d2a47", quadrante: "#202c4a", disponibili: 4 },
    verde:  { it: "Verde oliva", en: "Olive green", cinturino: "#4b5137", quadrante: "#3f4530", disponibili: 4 },
    rosso:  { it: "Rosso",       en: "Red",        cinturino: "#96182a", quadrante: "#841420", disponibili: 4 }
  }
};
