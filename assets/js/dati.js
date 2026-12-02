/*
  DATI DEL NEGOZIO
  Questo è l'unico file da modificare per aggiornare disponibilità, pezzi venduti e certificati.
*/
window.BLINQ = {
  drop: "001",
  totalePezzi: 10,
  prezzo: 229,
  rate: 3,

  // Link di pagamento Stripe (Payment Link). Finché è vuoto il sito invita a prenotare su Telegram.
  stripeLink: "",

  telegram: "blinqvvs",
  email: "info@blinqvvs.com",

  // Numeri dei pezzi già venduti, es. ["01", "02"]
  venduti: [],

  // Casse disponibili (10 in tutto). Quando vendi un pezzo, togli 1 dalla cassa scelta. A 0 il modello appare come "esaurito momentaneamente".
  casse: {
    halo: {
      nome: "halo",
      descrizione: "Una corona di moissaniti grandi intorno al quadrante, pavé su lati e anse.",
      disponibili: 5,
      foto: "assets/img/cassa-halo"
    },
    fang: {
      nome: "fang",
      descrizione: "Spine in pavé rivolte verso il quadrante. Il modello che non passa inosservato.",
      disponibili: 5,
      foto: "assets/img/cassa-fang"
    }
  },

  // Colori dell orologio (GA-2100): 20 orologi, 5 per colore. Quando vendi un pezzo, togli 1 dal colore scelto.
  colori: {
    nero:  { nome: "Nero total",  cinturino: "#151618", quadrante: "#22252a", disponibili: 5 },
    bianco:{ nome: "Bianco",      cinturino: "#e8e9eb", quadrante: "#f6f6f4", disponibili: 5 },
    blu:   { nome: "Blu navy",    cinturino: "#1d2a47", quadrante: "#202c4a", disponibili: 5 },
    verde: { nome: "Verde oliva", cinturino: "#4b5137", quadrante: "#3f4530", disponibili: 5 }
  },

  // Registro dei pezzi venduti: modello e colore di ogni numero, mostrati nella pagina del pezzo.
  // Esempio: "01": { cassa: "halo", colore: "nero", gra: "GRA123456789", spedito: "2027-01-15" }
  pezzi: {}
};
