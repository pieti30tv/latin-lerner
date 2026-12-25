// Lädt die Wörterbuchdateien und merkt sie sich. Fehlgeschlagene Anfragen werden beim nächsten Mal wiederholt.
import { erstelleWoerterbuch } from "./suche.js";
import { formen, version } from "./version.json";

const speicher = new Map();

export function lade(pfad) {
  // Für seltene Anfangsbuchstaben gibt es keine Formendatei
  if (pfad.startsWith("forms/") && !formen.includes(pfad.slice(6, -5))) return Promise.resolve({});
  if (!speicher.has(pfad)) {
    const anfrage = fetch(`${import.meta.env.BASE_URL}data/${pfad}?v=${version}`).then((antwort) => {
      if (!antwort.ok) throw new Error(`${pfad}: HTTP ${antwort.status}`);
      return antwort.json();
    });
    anfrage.catch(() => speicher.delete(pfad));
    speicher.set(pfad, anfrage);
  }
  return speicher.get(pfad);
}

let woerterbuch;
export function ladeWoerterbuch() {
  woerterbuch ??= lade("index.json").then((index) => erstelleWoerterbuch(index, lade));
  woerterbuch.catch(() => (woerterbuch = undefined));
  return woerterbuch;
}
