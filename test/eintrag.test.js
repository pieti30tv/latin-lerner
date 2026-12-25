import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { eintragAnsicht, tabellenZiel } from "../src/ansicht/eintrag.js";
import { tabellenSeite } from "../seiten/tabellen-seite.js";
import { falschesDom, lade, woerterbuch } from "./hilfe.js";

let wb;
beforeAll(async () => {
  globalThis.document = falschesDom();
  wb = await woerterbuch();
});
afterAll(() => delete globalThis.document);

async function zeige(q, art) {
  const t = (await wb.suche(q)).latein.filter((x) => !art || x.a === art);
  const e = await wb.eintrag(t[0].id);
  const a = eintragAnsicht(e, q);
  const angaben = Object.fromEntries(a.alle("dl").flatMap((dl) => dl.alle("div").map((d) => [d.kinder[0].textContent, d.kinder[1].textContent])));
  return { e, a, angaben, titel: a.alle("h3").map((h) => h.textContent), auf: a.alle("summary").map((s) => s.textContent), text: a.textContent };
}

describe("Nomen", () => {
  test("rēx", async () => {
    const { angaben, titel, a, auf } = await zeige("rex");
    expect(titel).toEqual(["Bedeutungen", "Wendungen", "Aussprache", "Grammatik"]);
    expect(angaben).toMatchObject({ "Genitiv Singular": "rēgis", Genus: "Maskulinum", Deklination: "3. Deklination", Lautschrift: "[reːks]" });
    expect(auf).toEqual(["Alle Fälle", "Ganzer Artikel im Georges (1913)"]);
    expect(a.alle("a").find((x) => x.textContent === "3. Deklination").attribute.href).toBe("/tabellen.html#deklination-3");
    expect(a.alle("a").some((x) => x.attribute.href.startsWith("https://de.wiktionary.org/wiki/rex#"))).toBe(true);
  });
  test("Pluralwort", async () => {
    const { angaben } = await zeige("moenia");
    expect(angaben["Genitiv Plural"]).toBe("moenium");
    expect(angaben.Hinweis).toMatch(/nur im Plural/);
  });
});

describe("Adjektive", () => {
  test("dexter mit Nebenformen", async () => {
    expect((await zeige("dexter")).angaben).toMatchObject({ Maskulinum: "dexter", Femininum: "dextra oder dextera", Neutrum: "dextrum oder dexterum" });
  });
  test("ingēns", async () => {
    expect((await zeige("ingens")).angaben).toMatchObject({ Maskulinum: "ingēns", Femininum: "ingēns", Neutrum: "ingēns", "Genitiv Singular": "ingentis" });
  });
});

describe("Verben", () => {
  test("amāre", async () => {
    const { angaben, auf } = await zeige("amare");
    expect(angaben).toMatchObject({ Stammformen: "amō, amāre, amāvī, amātum", Konjugation: "a-Konjugation", Passiv: "amor", Lautschrift: "[aˈmaːrɛ]" });
    expect(auf.slice(0, 2)).toEqual(["Alle Formen im Aktiv", "Alle Formen im Passiv"]);
  });
  test("hortārī ist ein Deponens ohne Aktivtabelle", async () => {
    const { angaben, auf } = await zeige("hortari");
    expect(angaben.Besonderheit).toMatch(/passive Formen, aber aktive Bedeutung/);
    expect(auf).not.toContain("Alle Formen im Aktiv");
  });
  test("esse ohne Passiv", async () => {
    const { angaben, auf, text } = await zeige("esse", "verb");
    expect(angaben.Passiv).toBe("Dieses Verb bildet kein Passiv.");
    expect(auf).not.toContain("Alle Formen im Passiv");
    expect(text).toContain("sumus");
  });
  test("Verb ohne Perfektstamm zeigt keine Perfektformen", () => {
    const a = eintragAnsicht({ l: "amāre", a: "verb", b: [{ t: "x" }], q: 1, v: { klasse: "a", praesens: "am" }, sf: ["amō", "amāre"] });
    expect(a.textContent).not.toMatch(/Perfekt|undefined|null/);
  });
});

describe("andere Wortarten", () => {
  test.each([
    ["ab", "prep", (x) => expect(x.angaben["Verlangter Fall"]).toBe("Ablativ")],
    ["ut", "conj", (x) => expect(x.angaben.Modus).toMatch(/Konjunktiv/)],
    ["hic", "pron", (x) => expect(x.text).toContain("huius")],
    ["duo", "num", (x) => expect(x.text).toContain("duōbus")],
    ["semper", "adv", (x) => expect(Object.keys(x.angaben).filter((k) => /Genus|Genitiv/.test(k))).toEqual([])],
  ])("%s", async (q, art, pruefe) => pruefe(await zeige(q, art)));
});

test("Abschnitte ohne Daten entfallen", () => {
  const a = eintragAnsicht({ l: "x", a: "adv", b: [{ t: "<b>y</b>" }] });
  expect(a.alle("h3").map((h) => h.textContent)).toEqual(["Bedeutung"]);
  expect(a.alle("b")).toEqual([]);
  expect(a.textContent).toContain("<b>y</b>");
});

test("alle Einträge lassen sich darstellen, alle Tabellenlinks haben ein Ziel", async () => {
  const anker = new Set([...tabellenSeite().matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  const index = await lade("index.json");
  const fehlend = new Set();
  for (let id = 0; id < index.length; id++) {
    const e = await alleEintraege(id);
    const text = eintragAnsicht(e).textContent;
    // "nullā" ist Latein: \b kennt keine Längenzeichen
    const falsch = /.{0,30}(?:undefined|(?<!\p{L})null(?!\p{L})|NaN|\[object).{0,10}/u.exec(text);
    if (falsch) fehlend.add(`${e.l}: ${falsch[0]}`);
    const ziel = tabellenZiel(e);
    if (ziel && !anker.has(ziel[1])) fehlend.add(ziel[1]);
  }
  expect([...fehlend]).toEqual([]);
}, 60000);

const dateien = new Map();
async function alleEintraege(id) {
  if (!dateien.size) {
    const fs = await import("node:fs");
    const ordner = new URL("../public/data/entries/", import.meta.url);
    for (const f of fs.readdirSync(ordner)) for (const [k, e] of Object.entries(JSON.parse(fs.readFileSync(new URL(f, ordner), "utf8")))) dateien.set(Number(k), e);
  }
  return dateien.get(id);
}
