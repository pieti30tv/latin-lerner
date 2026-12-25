// node scripts/data/abdeckung.js <textdatei …>: misst, wie viele Wörter lateinischer Texte die Suche findet.
import fs from "node:fs";
import { ersatzformen } from "../../src/dict/suche.js";
import { normLatein, teildatei } from "../../src/latin/normalize.js";

const daten = new URL("../../public/data/", import.meta.url);
const lies = (pfad) => JSON.parse(fs.readFileSync(new URL(pfad, daten), "utf8"));
const grund = new Set(lies("index.json").map(([l]) => normLatein(l)));
const formen = new Map();
const bekannt = (w) => {
  if (grund.has(w)) return true;
  const name = teildatei(w);
  if (!formen.has(name)) formen.set(name, fs.existsSync(new URL(`forms/${name}.json`, daten)) ? lies(`forms/${name}.json`) : {});
  return Object.hasOwn(formen.get(name), w);
};
const summe = [0, 0];
const fehlt = new Map();
for (const datei of process.argv.slice(2)) {
  const text = fs.readFileSync(datei, "latin1")
    .replace(/<(style|script|title)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ")
    .replace(/&aelig;/gi, "ae").replace(/&oelig;/gi, "oe").replace(/&[#\w]+;/g, " ")
    .replace(/\b[IVXLCDM]+\b/g, " ");
  // Kopf- und Fusszeile der Webseiten auslassen
  const woerter = (text.match(/[\p{L}]{2,}/gu) ?? []).slice(20, -20).map(normLatein);
  let gefunden = 0;
  for (const w of woerter) {
    if (bekannt(w) || ersatzformen(w).some((e) => bekannt(e.wort))) gefunden++;
    else fehlt.set(w, (fehlt.get(w) ?? 0) + 1);
  }
  if (!woerter.length) continue;
  summe[0] += woerter.length;
  summe[1] += gefunden;
  console.log(`${((100 * gefunden) / woerter.length).toFixed(1)} %  ${woerter.length} Wörter  ${datei.split("/").at(-1)}`);
}
console.log(`${((100 * summe[1]) / summe[0]).toFixed(1)} %  insgesamt`);
console.log("Häufigste Lücken:", [...fehlt].sort((a, b) => b[1] - a[1]).slice(0, 70).map(([w, n]) => `${w} ${n}`).join(", "));
