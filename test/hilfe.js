// Lädt die echten Wörterbuchdateien von der Festplatte und ersetzt das DOM durch ein Minimum.
import fs from "node:fs";
import { erstelleWoerterbuch } from "../src/dict/suche.js";

const datei = (pfad) => new URL(`../public/data/${pfad}`, import.meta.url);
export const lade = async (pfad) =>
  fs.existsSync(datei(pfad)) ? JSON.parse(fs.readFileSync(datei(pfad), "utf8")) : {};
export const woerterbuch = async () => erstelleWoerterbuch(await lade("index.json"), lade);

class Knoten {
  constructor(name) {
    this.name = name;
    this.attribute = {};
    this.kinder = [];
  }
  setAttribute(k, w) {
    this.attribute[k] = String(w);
  }
  addEventListener() {}
  append(...k) {
    this.kinder.push(...k);
  }
  get textContent() {
    return this.kinder.map((k) => (k instanceof Knoten ? k.textContent : String(k))).join("");
  }
  alle(name) {
    return this.kinder.flatMap((k) => (k instanceof Knoten ? [...(k.name === name ? [k] : []), ...k.alle(name)] : []));
  }
}
export const falschesDom = () => ({ createElement: (name) => new Knoten(name) });
