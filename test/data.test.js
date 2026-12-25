import fs from "node:fs";
import { describe, expect, test } from "vitest";
import { dateien, sammle } from "../scripts/data/build.js";
import { adjektivAusDe, bedeutungen, istGrundform, nomenAusDe, verbAusDe } from "../scripts/data/quelle-de.js";
import { adjektivAusEn, saubern, schluesselEn, verbAusEn, verkleinern } from "../scripts/data/quelle-en.js";

const lies = (name) => fs.readFileSync(new URL(`fixtures/${name}`, import.meta.url), "utf8").trim().split("\n").map((z) => JSON.parse(z));
const DE = lies("de.jsonl").filter(istGrundform);
const EN = lies("en-klein.jsonl");
const de = (wort) => DE.find((e) => e.word === wort);
const en = (wort, art) => EN.find((e) => e.w === wort && e.p === art);
const enIndex = () => {
  const m = new Map();
  for (const r of EN) m.set(schluesselEn(r), [...(m.get(schluesselEn(r)) ?? []), r]);
  return m;
};

describe("deutsche Quelle", () => {
  test("rex: Genus und Fälle", () => {
    const n = nomenAusDe(de("rex"));
    expect(n.genus).toEqual(["m"]);
    expect(n.formen[0]).toBe("rēx");
    expect(n.formen[1]).toBe("rēgis");
    expect(n.formen[7]).toBe("rēgum");
    expect(bedeutungen(de("rex"))[0].t).toMatch(/^König/);
  });
  test("amare, hortari, audere: Stammformen", () => {
    expect(verbAusDe(de("amare"))).toMatchObject({ ich: "amō", klasse: "a", perfekt: "amāv", supin: "amāt" });
    expect(verbAusDe(de("hortari"))).toMatchObject({ ich: "hortor", klasse: "a", art: "deponens", supin: "hortāt" });
    expect(verbAusDe(de("audere"))).toMatchObject({ klasse: "e", art: "semi", supin: "aus" });
    expect(verbAusDe(de("esse")).ich).toBe("sum");
  });
  test("dexter: verschobene Genus-Angaben werden richtig gelesen", () => {
    expect(adjektivAusDe(de("dexter"))).toMatchObject({ m: ["dexter"], f: ["dextra", "dextera"], n: ["dextrum", "dexterum"], komparativ: "dexterior" });
    expect(adjektivAusDe(de("acer"))).toMatchObject({ m: ["ācer"], f: ["ācris"], n: ["ācre"], adverb: "ācriter" });
  });
});

describe("englische Quelle", () => {
  test("Verben", () => {
    expect(verbAusEn(en("amo", "verb"))).toMatchObject({ ich: "amō", infinitiv: "amāre", klasse: "a", perfekt: "amāv", supin: "amāt", passiv: "voll" });
    expect(verbAusEn(en("venio", "verb"))).toMatchObject({ klasse: "i", passiv: "dritte" });
    expect(verbAusEn(en("hortor", "verb"))).toMatchObject({ klasse: "a", art: "deponens", supin: "hortāt" });
    expect(verbAusEn(en("oportet", "verb"))).toMatchObject({ ich: "oporteō", klasse: "e", unpersoenlich: true });
  });
  test("Adjektive", () => {
    expect(adjektivAusEn(en("ingens", "adj"))).toMatchObject({ m: ["ingēns"], f: ["ingēns"], n: ["ingēns"], genitiv: "ingentis", superlativ: "ingentissimus" });
    expect(adjektivAusEn(en("dexter", "adj")).f).toEqual(["dextra", "dextera"]);
    expect(adjektivAusEn(en("neuter", "adj")).genitiv).toBe("neutrīus");
  });
  test("unsichere Längen und reine Formverweise", () => {
    expect(saubern("illē̆xī")).toBe("illexī");
    expect(verkleinern(JSON.stringify({ word: "x", pos: "noun", senses: [{ glosses: ["y"], form_of: [{ word: "z" }] }] }))).toBeNull();
  });
});

describe("Zusammenführung", () => {
  const ergaenzungen = { "ingens|adj": { bedeutungen: ["ungeheuer, riesig"] }, "ab|prep": { kasus: ["Ablativ"] } };
  const kern = [{ wort: "rex", art: "noun", rang: 1 }, { wort: "ingens", art: "adj", rang: 2 }];
  const bau = (k = kern) => sammle({ de: DE, enIndex: enIndex(), ergaenzungen, kern: k });

  test("Ergänzung bekommt ihre Formen aus der englischen Quelle", () => {
    const { eintraege, fehler } = bau();
    expect(fehler).toEqual([]);
    const ingens = eintraege.find((e) => e.l === "ingēns");
    expect(ingens).toMatchObject({ a: "adj", r: 2, en: "ingens" });
    expect(ingens.w).toBeUndefined();
    expect(ingens.adj.genitiv).toBe("ingentis");
  });
  test("ein fehlendes Grundwort wird mit Namen gemeldet", () => {
    expect(bau([...kern, { wort: "tempus", art: "noun", rang: 3 }]).fehler).toEqual(["tempus (noun): fehlt"]);
  });
  test("zwei Läufe ergeben dieselben Dateien", () => {
    expect(dateien(bau().eintraege)).toEqual(dateien(bau().eintraege));
  });
  test("gebeugte Formen verweisen auf den Eintrag", () => {
    const { eintraege } = bau();
    const aus = dateien(eintraege);
    const id = eintraege.findIndex((e) => e.l === "rēx");
    expect(JSON.parse(aus["forms/re.json"]).regis).toEqual([id]);
  });
});
