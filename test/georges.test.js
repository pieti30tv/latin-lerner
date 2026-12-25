import fs from "node:fs";
import { describe, expect, test } from "vitest";
import { mitGeorges, nomenFormen } from "../scripts/data/georges-eintraege.js";
import { artikel, ausschreiben, ergaenze, kopf, lies, perfektstamm } from "../scripts/data/quelle-georges.js";

const roh = fs.readFileSync(new URL("fixtures/georges.jsonl", import.meta.url), "utf8").trim().split("\n").map((z) => JSON.parse(z));
const g = (wort) => lies(roh.find((r) => r.lemma_sauber === wort));

describe("Artikel lesen", () => {
  test("Wortart, Formen und Bedeutung", () => {
    expect(g("faustus")).toMatchObject({ art: "adj", adj: { m: ["faustus"], f: ["fausta"], n: ["faustum"] } });
    expect(g("faustus").b[0].t).toMatch(/^günstig = glücklich/);
    expect(g("sēmen")).toMatchObject({ art: "noun", endung: "inis", genus: ["n"] });
    expect(g("tunc")).toMatchObject({ art: "adv" });
    expect(g("tunc").b[0].t).toMatch(/^dann/);
    expect(g("concutio")).toMatchObject({ art: "verb", verb: { perfekt: "cuss", supin: "cuss", klasse: "k" } });
    expect(g("hortor")).toMatchObject({ art: "verb", verb: { deponens: true, klasse: "a" } });
  });
  test("Angaben zwischen Genitiv und Genus", () => {
    expect(kopf("pars", ", partis, Akk. partim u. partem, f. (vgl. portio), der Teil")).toMatchObject({ art: "noun", endung: "partis", genus: ["f"] });
  });
  test("Wendungen mit direkt folgender Übersetzung", () => {
    const w = new Map(g("concutio").wendungen);
    expect(w.get("concussa fides")).toBe("erschütterte Treue");
    // Der Georges lässt das Stichwort beim Verb weg
    expect(w.get("arma manu concutere")).toBe("schleudern");
    expect([...w.keys()].every((k) => k.includes(" "))).toBe(true);
  });
  test("Ableitungen und Verweise", () => {
    expect(g("faustus").neben).toContain("Faustīna");
    expect(g("similāgo")).toMatchObject({ b: [], verweis: "simila" });
  });
  test("Abkürzungen nur im deutschen Text, Auszeichnung bleibt", () => {
    expect(ausschreiben("eig. jmdm. etw. u. bes.")).toBe("eigentlich jemandem etwas und besonders");
    expect(artikel("<p><b>x</b>, u. Cic. <i>bes. gut</i></p>")).toBe("<b>x</b>, u. Cic. <i>besonders gut</i>");
  });
});

describe("Formen ergänzen", () => {
  test.each([["sēmen", "inis", "sēminis"], ["obses", "sidis", "obsidis"], ["virgo", "inis", "virginis"], ["pater", "tris", "patris"], ["praeceps", "cipitis", "praecipitis"], ["mōns", "montis", "montis"]])("%s, %s", (w, e, soll) => expect(ergaenze(w, e)).toBe(soll));
  test.each([
    ["concutio", "cuss", "concuss"], ["superstringo", "strīnx", "superstrīnx"], ["facio", "fēc", "fēc"], ["dēvello", "vuls", "dēvuls"], ["redimo", "ēm", "redēm"],
    ["accipio", "cēp", "accēp"], ["adicio", "iēc", "adiēc"], ["vesperāsco", "āv", "vesperāv"], ["recorrigo", "rēx", "recorrēx"], ["dēfervefacio", "fēc", "dēfervefēc"],
  ])("%s, %s", (w, perfekt, soll) => expect(perfektstamm(w, { perfekt, klasse: "k" })).toBe(soll));
  test("unsicherer Genitiv Plural bleibt leer", () => {
    expect(nomenFormen("urbs", "urbis", ["f"])[7]).toBe("");
    expect(nomenFormen("epitasis", "is", ["f"])[7]).toBe("");
    expect(nomenFormen("ōrātor", "ōris", ["m"])[7]).toBe("ōrātōrum");
  });
  test("Eigennamen nur im Singular", () => {
    expect(nomenFormen("Iūlius", "ī", ["m"], true).slice(6).join("")).toBe("");
  });
});

describe("Zuordnung", () => {
  test("bestehende Angaben bleiben, fehlende Wörter kommen dazu", () => {
    const alt = { l: "misericordia", a: "noun", gen: "misericordiae", b: [{ t: "Mitleid" }], w: "misericordia" };
    const kopie = structuredClone(alt);
    const { eintraege, neu, ergaenzt } = mitGeorges([alt], [g("misericordia"), g("faustus")], new Map());
    expect(eintraege[0]).toMatchObject(kopie);
    expect(eintraege[0].x[0]).toContain("Barmherzigkeit");
    expect(alt).toEqual(kopie);
    expect({ neu, ergaenzt }).toEqual({ neu: 1, ergaenzt: 1 });
    expect(eintraege[1]).toMatchObject({ l: "faustus", a: "adj", adj: { genitiv: "faustī" } });
  });
});
