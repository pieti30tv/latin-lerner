import fs from "node:fs";
import { expect, test } from "vitest";
import { buchSymbol, DAUER, pfade } from "../src/ansicht/buch.js";
import { seiten } from "../seiten/seiten-plugin.js";

const lies = (datei) => fs.readFileSync(new URL(`../${datei}`, import.meta.url), "utf8");
const css = lies("src/style.css");
const zahlen = (d) => d.match(/-?[\d.]+/g).map(Number);

/** Lässt Bilder von Hand ablaufen. */
function buehne(optionen) {
  const bilder = [];
  const staende = [];
  const bewege = buchSymbol((p) => staende.push(p), { naechstesBild: (f) => bilder.push(f), ...optionen });
  return { bewege, staende, bild: (zeit) => bilder.splice(0).forEach((f) => f(zeit)) };
}

test("Bewegungszeiten stehen nur in :root und stimmen mit dem Symbol überein", () => {
  const [root] = /:root \{[\s\S]*?\n\}/.exec(css);
  expect(root).toContain(`--lang: ${DAUER}ms`);
  expect(css.replace(root, "")).not.toMatch(/\d(?:ms|s)\b|\bease\b|cubic-bezier/);
});

test("drei waagrechte Striche werden zum Buch", () => {
  for (const d of pfade(0)) expect(new Set(zahlen(d).filter((_, i) => i % 2)).size).toBe(1);
  const [oben, ruecken, unten] = pfade(1).map(zahlen);
  expect(new Set(ruecken.filter((_, i) => i % 2 === 0))).toEqual(new Set([16]));
  expect(oben.slice(0, 2)).toEqual(unten.slice(0, 2));
  expect(oben.slice(-2)).toEqual(unten.slice(-2));
  expect(ruecken.slice(-2)).toEqual(unten.slice(6, 8));
  pfade(0).forEach((d, i) => expect(zahlen(d)).toHaveLength(zahlen(pfade(1)[i]).length));
});

test("Umkehr mitten in der Bewegung springt nicht", () => {
  const { bewege, staende, bild } = buehne();
  bewege(1);
  bild(0);
  bild(100);
  const mitte = staende.at(-1);
  bewege(0);
  bild(110);
  expect(staende.at(-1)).toEqual(mitte);
  bild(110 + DAUER);
  expect(staende.at(-1)).toEqual(pfade(0));
});

test("reduzierte Bewegung: sofort im Endzustand", () => {
  const { bewege, staende } = buehne({ ruhig: () => true });
  bewege(1);
  expect(staende).toEqual([pfade(1)]);
});

test("Menüpunkte sind Wörterbucheinträge", () => {
  const html = seiten().transformIndexHtml.handler(lies("index.html"), { path: "/" });
  const punkte = [...html.matchAll(/<b>(.+?)<\/b> <i lang="la">(.+?)<\/i> <span>(.+?)<\/span>/g)].map((m) => m[1]);
  expect(punkte).toEqual(["Suchen", "Tabellen", "Grammatik"]);
  expect(html).toContain("quaerō, quaerere");
});
