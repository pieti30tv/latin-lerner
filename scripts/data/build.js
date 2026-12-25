// npm run data: erzeugt die Wörterbuchdateien in public/data.
//   --en=<datei.jsonl.gz>  vorhandenen englischen Export verwenden statt 1,2 GB zu laden
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { alleFormen } from "../../src/dict/formen.js";
import { normLatein, teildatei } from "../../src/latin/normalize.js";
import { baueEintrag, maengel } from "./eintraege.js";
import { istGrundform } from "./quelle-de.js";
import { schluesselEn, verkleinern } from "./quelle-en.js";

const WURZEL = fileURLToPath(new URL("../../", import.meta.url));
const CACHE = path.join(WURZEL, "data/.cache");
const ZIEL = path.join(WURZEL, "public/data");
const URL_DE = "https://kaikki.org/dewiktionary/Latein/kaikki.org-dictionary-Latein.jsonl";
const URL_EN = "https://kaikki.org/dictionary/Latin/kaikki.org-dictionary-Latin.jsonl";
const MINDESTENS = 14000;
const GRENZE_ERSTE_SUCHE = 1.5e6;
const NICHT = new Set(["unknown", "character", "symbol"]);

const json = (datei) => JSON.parse(fs.readFileSync(path.join(WURZEL, datei), "utf8"));
const vergleiche = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

async function hole(url) {
  console.log(`Lade ${url} …`);
  const antwort = await fetch(url);
  if (!antwort.ok) throw new Error(`${url}: HTTP ${antwort.status}`);
  return Readable.fromWeb(antwort.body);
}

async function ladeDe() {
  const datei = path.join(CACHE, "de.jsonl");
  if (!fs.existsSync(datei)) {
    await pipeline(await hole(URL_DE), fs.createWriteStream(datei + ".teil"));
    fs.renameSync(datei + ".teil", datei);
  }
  return fs.readFileSync(datei, "utf8").trim().split("\n").map((z) => JSON.parse(z)).filter(istGrundform);
}

async function ladeEn() {
  const datei = path.join(CACHE, "en-klein.jsonl");
  if (!fs.existsSync(datei)) {
    const lokal = process.argv.find((a) => a.startsWith("--en="))?.slice(5);
    const strom = lokal ? fs.createReadStream(lokal).pipe(zlib.createGunzip()) : await hole(URL_EN);
    const aus = fs.createWriteStream(datei + ".teil");
    for await (const zeile of readline.createInterface({ input: strom, crlfDelay: Infinity })) {
      const r = verkleinern(zeile);
      if (r && !aus.write(JSON.stringify(r) + "\n")) await new Promise((ok) => aus.once("drain", ok));
    }
    await new Promise((ok) => aus.end(ok));
    fs.renameSync(datei + ".teil", datei);
  }
  const index = new Map();
  for (const zeile of fs.readFileSync(datei, "utf8").trim().split("\n")) {
    const r = JSON.parse(zeile);
    const key = schluesselEn(r);
    if (!key) continue;
    if (!index.has(key)) index.set(key, []);
    index.get(key).push(r);
  }
  return index;
}

export function sammle({ de, enIndex, ergaenzungen, kern }) {
  const bericht = { widersprueche: [], ohneFormen: [] };
  const rang = new Map(kern.map((k) => [`${k.wort}|${k.art}`, k.rang]));
  const eintraege = [];
  const benutzt = new Set();
  const aufnehmen = (key, art, e, ergaenzung) => {
    const r = baueEintrag({ key, art, e, enIndex, ergaenzung, bericht });
    if (!r) return;
    const k = `${key}|${art}`;
    // Eigennamen wie "Dominus" teilen den Schlüssel, gehören aber nicht zum Grundwortschatz
    if (rang.has(k) && r.l === r.l.toLowerCase()) r.r = rang.get(k);
    if (["noun", "verb", "adj"].includes(art) && !r.f && !r.v && !r.adj && !r.tab && !r.indekl) bericht.ohneFormen.push(k);
    eintraege.push([k, r]);
  };
  for (const e of de) {
    if (NICHT.has(e.pos)) continue;
    const key = normLatein(e.word);
    const k = `${key}|${e.pos}`;
    const ergaenzung = ergaenzungen[k];
    if (ergaenzung?.bedeutungen && benutzt.has(k)) continue;
    benutzt.add(k);
    aufnehmen(key, e.pos, e, ergaenzung);
  }
  for (const [k, ergaenzung] of Object.entries(ergaenzungen)) {
    if (benutzt.has(k)) continue;
    const [key, art] = k.split("|");
    if (!ergaenzung.bedeutungen) throw new Error(`Ergänzung ${k} hat weder Bedeutung noch Eintrag in der Quelle`);
    aufnehmen(key, art, null, ergaenzung);
  }
  eintraege.sort(([a, x], [b, y]) => vergleiche(a, b) || vergleiche(JSON.stringify(x), JSON.stringify(y)));

  const fehler = [];
  const vorhanden = new Map();
  for (const [k, r] of eintraege) vorhanden.set(k, [...(vorhanden.get(k) ?? []), r]);
  for (const { wort, art } of kern) {
    const liste = vorhanden.get(`${wort}|${art}`);
    if (!liste) fehler.push(`${wort} (${art}): fehlt`);
    else {
      const beste = liste.map(maengel).sort((a, b) => a.length - b.length)[0];
      if (beste.length) fehler.push(`${wort} (${art}): ${beste.join(", ")}`);
    }
  }
  return { eintraege: eintraege.map(([, r]) => r), fehler, bericht };
}

/** Dateien im Speicher erzeugen: { pfad: inhalt } */
export function dateien(eintraege) {
  const kurz = (r) => {
    let text = "";
    for (const { t } of r.b) {
      if (text && text.length + t.length > 150) break;
      text += (text ? "; " : "") + t;
    }
    return text.length > 220 ? text.slice(0, 217).replace(/\s\S*$/, "") + " …" : text;
  };
  const index = eintraege.map((r) => (r.r ? [r.l, r.a, kurz(r), r.r] : [r.l, r.a, kurz(r)]));
  const inhalt = {};
  const formen = {};
  eintraege.forEach((r, id) => {
    ((inhalt[teildatei(normLatein(r.l).replace(/^-/, ""))] ??= {})[id] = r);
    const eigene = new Set();
    for (const [form] of alleFormen(r)) eigene.add(normLatein(form));
    eigene.delete(normLatein(r.l));
    for (const f of eigene) if (/^[a-z]/.test(f)) ((formen[teildatei(f)] ??= {})[f] ??= []).push(id);
  });
  const aus = { "index.json": JSON.stringify(index) };
  for (const [name, x] of Object.entries(inhalt)) aus[`entries/${name}.json`] = JSON.stringify(x);
  for (const [name, x] of Object.entries(formen))
    aus[`forms/${name}.json`] = JSON.stringify(Object.fromEntries(Object.entries(x).sort(([a], [b]) => vergleiche(a, b))));
  return aus;
}

async function haupt() {
  fs.mkdirSync(CACHE, { recursive: true });
  const [de, enIndex] = [await ladeDe(), await ladeEn()];
  const { eintraege, fehler, bericht } = sammle({ de, enIndex, ergaenzungen: json("data/overrides.json"), kern: json("data/core.json") });
  fs.writeFileSync(
    path.join(CACHE, "bericht.txt"),
    `WIDERSPRÜCHE (${bericht.widersprueche.length})\n${bericht.widersprueche.join("\n")}\n\nOHNE FORMEN (${bericht.ohneFormen.length})\n${bericht.ohneFormen.join("\n")}\n`,
  );
  console.log(`${eintraege.length} Einträge, ${bericht.widersprueche.length} Widersprüche, ${bericht.ohneFormen.length} ohne Formen (data/.cache/bericht.txt)`);
  if (eintraege.length < MINDESTENS) fehler.push(`nur ${eintraege.length} Einträge statt mindestens ${MINDESTENS}`);

  const aus = dateien(eintraege);
  const gz = (name) => zlib.gzipSync(aus[name]).length;
  const groesste = (ordner) => Math.max(...Object.keys(aus).filter((n) => n.startsWith(ordner)).map(gz));
  const ersteSuche = gz("index.json") + groesste("forms/") + groesste("entries/");
  console.log(`Komprimiert: Index ${gz("index.json")} B, grösste Formendatei ${groesste("forms/")} B, grösste Eintragsdatei ${groesste("entries/")} B`);
  if (ersteSuche > GRENZE_ERSTE_SUCHE) fehler.push(`erste Suche überträgt bis zu ${ersteSuche} Bytes`);
  if (fehler.length) {
    console.error(`\nDatenprüfung fehlgeschlagen (${fehler.length}):\n  ${fehler.join("\n  ")}`);
    process.exit(1);
  }
  const version = crypto.createHash("sha256").update(JSON.stringify(aus)).digest("hex").slice(0, 10);
  fs.rmSync(ZIEL, { recursive: true, force: true });
  for (const [name, text] of Object.entries(aus)) {
    const datei = path.join(ZIEL, name);
    fs.mkdirSync(path.dirname(datei), { recursive: true });
    fs.writeFileSync(datei, text);
  }
  fs.writeFileSync(path.join(WURZEL, "src/dict/version.json"), JSON.stringify({ version, anzahl: eintraege.length, formen: Object.keys(aus).filter((n) => n.startsWith("forms/")).map((n) => n.slice(6, -5)).sort() }) + "\n");
  console.log(`Geschrieben: public/data, Version ${version}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await haupt();
