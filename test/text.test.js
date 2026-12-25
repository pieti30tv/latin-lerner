import { afterAll, beforeAll, describe, expect, test, vi } from "vitest";
import { artikelText, eintragAnsicht, onlineLinks, wortAnsicht } from "../src/ansicht/eintrag.js";
import { bestimme, ersatzformen, zerlegeText } from "../src/dict/suche.js";
import { falschesDom, woerterbuch } from "./hilfe.js";

let wb;
beforeAll(async () => {
  globalThis.document = falschesDom();
  wb = await woerterbuch();
});
afterAll(() => delete globalThis.document);
const erster = async (q) => {
  const r = await wb.suche(q);
  return { ...r, e: await wb.eintrag(r.latein[0].id) };
};

describe("grosser Wortschatz", () => {
  test.each(["faustus", "tunc", "triginta", "semen", "misericordia"])("%s hat eine deutsche Bedeutung", async (q) => {
    const { e } = await erster(q);
    expect(e.b[0].t).toMatch(/\p{L}{3}/u);
    expect(e.b[0].t).not.toMatch(/^siehe/);
  });
  test("Barmherzigkeit findet misericordia", async () => {
    expect((await wb.suche("Barmherzigkeit")).deutsch.map((t) => t.l)).toContain("misericordia");
  });
  test("direkte Treffer stehen vor miterklärten Ableitungen", async () => {
    expect((await erster("Troiae")).e.l).toBe("Troia");
  });
});

describe("Wörter, wie sie im Text stehen", () => {
  test("virumque", async () => {
    const { e, silbe, wort, bedeutung } = await erster("virumque");
    expect([e.l, silbe, bedeutung]).toEqual(["vir", "-que", "und"]);
    expect(bestimme(e, wort)[0].als).toContain("Akkusativ Singular");
  });
  test.each(["quoque", "itaque"])("%s wird nicht zerlegt", async (q) => {
    const { e, silbe } = await erster(q);
    expect([e.l, silbe]).toEqual([q, undefined]);
  });
  test.each([
    ["audisset", "audīre", /Plusquamperfekt Konjunktiv Aktiv \(Kurzform\)/], ["amavere", "amāre", /3\. Person Plural Perfekt/], ["amasse", "amāre", /Infinitiv Perfekt/],
    ["audierunt", "audīre", /3\. Person Plural Perfekt/], ["milibus", "mīlle", /Plural/], ["conloquio", "colloquium", /Singular/],
  ])("%s führt zu %s", async (q, l, als) => {
    const r = await wb.suche(q);
    const e = await wb.eintrag(r.latein.find((t) => t.l === l).id);
    expect(bestimme(e, r.wort).flatMap((f) => f.als).join()).toMatch(als);
  });
  test("Ersatzformen", () => {
    expect(ersatzformen("arma")).toEqual([]);
    expect(ersatzformen("inlustrisque").map((x) => x.wort)).toContain("illustris");
  });
});

describe("ganze Sätze", () => {
  test("Arma virumque cano", async () => {
    const { zeilen, weggelassen } = await wb.text("Arma virumque cano,");
    expect(zeilen.map((z) => [z.eingabe, z.eintraege[0].l])).toEqual([["Arma", "arma"], ["virumque", "vir"], ["cano", "canere"]]);
    expect(weggelassen).toBe(0);
    const text = zeilen.map((z) => wortAnsicht(z).textContent).join(" ");
    expect(text).toContain("bedeutet „und“");
    expect(text).toContain("1. Person Singular Präsens Indikativ Aktiv");
  });
  test("passende Wendung auch in gebeugter Form", async () => {
    expect((await wb.text("gratias egit")).wendungen[0][0]).toBe("gratias agere");
  });
  test("lange Texte werden begrenzt, unbekannte Wörter bleiben stehen", async () => {
    const r = await wb.text(`qqxx ${"rex ".repeat(50)}`);
    expect([r.zeilen.length, r.weggelassen]).toEqual([40, 11]);
    expect(wortAnsicht(r.zeilen[0]).textContent).toMatch(/Nicht gefunden/);
  });
  test("Satzzeichen und Ziffern", () => expect(zerlegeText("Rēx, 12 «venit»!")).toEqual(["Rēx", "venit"]));
});

describe("Ansicht", () => {
  test("Wendungen und ganzer Artikel", async () => {
    const { e } = await erster("faustus");
    const a = eintragAnsicht(e, "faustus");
    expect(a.alle("h3").map((h) => h.textContent)).toContain("Wendungen");
    expect(a.alle("summary").map((s) => s.textContent)).toContain("Ganzer Artikel im Georges (1913)");
    expect(a.alle("a").map((x) => x.attribute.href)).toContain("http://www.zeno.org/Georges-1913/A/faustus");
    const ohneMarken = e.x.join("").replace(/<[^>]+>/g, "").replace(/\s/g, "");
    expect(e.x.flatMap(artikelText).map((p) => p.textContent).join("").replace(/\s/g, "")).toBe(ohneMarken);
  });
  test("Verweis ist ein Link", async () => {
    const { e } = await erster("similago");
    expect(eintragAnsicht(e).alle("a").map((x) => x.attribute.href)).toContain("/?q=simila");
  });
  test("Online-Links enthalten das Wort und lösen keine Anfrage aus", () => {
    const abruf = vi.spyOn(globalThis, "fetch");
    const links = onlineLinks("Quārē x").map((a) => a.attribute.href);
    expect(links).toHaveLength(3);
    for (const l of links) expect(l).toContain("quare%20x");
    expect(abruf).not.toHaveBeenCalled();
    abruf.mockRestore();
  });
});
