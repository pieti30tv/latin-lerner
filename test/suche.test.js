import { beforeAll, describe, expect, test } from "vitest";
import { bestimme, distanz, erstelleWoerterbuch, suchbegriffe } from "../src/dict/suche.js";
import { woerterbuch } from "./hilfe.js";

let wb;
beforeAll(async () => (wb = await woerterbuch()));
const woerter = (liste) => liste.map((e) => e.l);
const erster = async (q) => wb.eintrag((await wb.suche(q)).latein[0].id);

describe("lateinische Suche", () => {
  test.each(["rex", "REX", "rēx", " rex "])("%j findet rēx", async (q) => {
    expect(woerter((await wb.suche(q)).latein)[0]).toBe("rēx");
  });
  test("gebeugtes Nomen führt zur Grundform und wird bestimmt", async () => {
    const e = await erster("regis");
    expect(e.l).toBe("rēx");
    expect(bestimme(e, "regis")).toEqual([{ form: "rēgis", als: ["Genitiv Singular"] }]);
  });
  test.each(["amo", "amare", "amaverunt", "amabatur"])("%s führt zu amāre", async (q) => {
    expect(woerter((await wb.suche(q)).latein)).toContain("amāre");
  });
  test("u/v und i/j", async () => {
    expect(woerter((await wb.suche("uinum")).latein)).toEqual(woerter((await wb.suche("vinum")).latein));
    expect(woerter((await wb.suche("judex")).latein)).toEqual(woerter((await wb.suche("iudex")).latein));
  });
  test("mehrdeutige Form zeigt alle Einträge", async () => {
    // "parere" gibt es zweimal: gehorchen und gebären
    expect(woerter((await wb.suche("parere")).latein).sort()).toEqual(["parere", "pārēre"]);
    const l = woerter((await wb.suche("regi")).latein);
    expect(l).toContain("rēx");
    expect(l).toContain("regere");
  });
  test("exakter Treffer steht vor Wortanfängen", async () => {
    const r = await wb.suche("mare");
    expect(r.latein[0].l).toBe("mare");
    expect(woerter(r.beginn)).not.toContain("mare");
  });
});

describe("deutsche Suche", () => {
  test("König und Koenig liefern rēx zuerst", async () => {
    const a = woerter((await wb.suche("König")).deutsch);
    expect(a[0]).toBe("rēx");
    expect(woerter((await wb.suche("Koenig")).deutsch)).toEqual(a);
  });
  test.each([["rechts", "dexter"], ["Haus", "domus"], ["lieben", "amāre"], ["schön", "pulcher"], ["glauben", "crēdere"], ["gross", "magnus"], ["der Krieg", "bellum"]])(
    "%s findet %s unter den ersten Treffern",
    async (q, l) => expect(woerter((await wb.suche(q)).deutsch).slice(0, 8)).toContain(l),
  );
  test("Wort in beiden Sprachen", async () => {
    const r = await wb.suche("arm");
    expect(r.deutsch.length).toBeGreaterThan(0);
    const beide = await wb.suche("alter");
    expect(beide.latein.length).toBeGreaterThan(0);
    expect(beide.deutsch.length).toBeGreaterThan(0);
  });
});

describe("Vorschläge und Rückmeldung", () => {
  test("ab zwei Zeichen, höchstens acht", () => {
    expect(wb.vorschlaege("r")).toEqual([]);
    const v = wb.vorschlaege("re");
    expect(v.length).toBeGreaterThan(0);
    expect(v.length).toBeLessThanOrEqual(8);
  });
  test("kein Treffer, aber ähnliche Wörter", async () => {
    const r = await wb.suche("amarre");
    expect(r.latein.length + r.beginn.length + r.deutsch.length).toBe(0);
    expect(woerter(wb.aehnliche("amarre"))).toContain("amāre");
  });
  test("Namen von Objekteigenschaften sind keine Treffer", async () => {
    expect((await wb.suche("constructor")).latein).toEqual([]);
    expect((await wb.suche("toString")).latein).toEqual([]);
  });
  test("Ladefehler wird weitergegeben", async () => {
    const kaputt = erstelleWoerterbuch([["rēx", "noun", "König"]], async () => {
      throw new Error("offline");
    });
    await expect(kaputt.suche("rex")).rejects.toThrow("offline");
  });
});

test("Suchbegriffe und Distanz", () => {
  expect(suchbegriffe("Gegenteil von links: rechts, auf der rechten Seite (gelegen)")).toEqual(["gegenteil von links", "rechts", "auf der rechten seite"]);
  expect(distanz("amare", "amarre", 2)).toBe(1);
  expect(distanz("a", "abcdef", 2)).toBe(3);
});
