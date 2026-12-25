// Alle Formen eines Eintrags mit Bestimmung. Dient der Anzeige UND dem Suchindex.
import { konjugiere, ohneTrenner } from "../latin/conjugate.js";
import { dekliniereAdjektiv, FAELLE, PRONOMEN } from "../latin/decline.js";

export const GENERA = { m: "Maskulinum", f: "Femininum", n: "Neutrum" };
export const ZEITEN = {
  praesens: "Präsens Indikativ",
  imperfekt: "Imperfekt Indikativ",
  futur: "Futur I",
  perfekt: "Perfekt Indikativ",
  plusquamperfekt: "Plusquamperfekt Indikativ",
  futur2: "Futur II",
  kPraesens: "Präsens Konjunktiv",
  kImperfekt: "Imperfekt Konjunktiv",
  kPerfekt: "Perfekt Konjunktiv",
  kPlusquamperfekt: "Plusquamperfekt Konjunktiv",
};
export const PERSONEN = [
  "1. Person Singular", "2. Person Singular", "3. Person Singular",
  "1. Person Plural", "2. Person Plural", "3. Person Plural",
];
export const NOMINAL = {
  infPraesensAktiv: "Infinitiv Präsens Aktiv",
  infPraesensPassiv: "Infinitiv Präsens Passiv",
  infPerfektAktiv: "Infinitiv Perfekt Aktiv",
  infPerfektPassiv: "Infinitiv Perfekt Passiv",
  infFuturAktiv: "Infinitiv Futur Aktiv",
  ppa: "Partizip Präsens Aktiv",
  ppp: "Partizip Perfekt Passiv",
  pfa: "Partizip Futur Aktiv",
  gerundium: "Gerundium (Genitiv)",
  gerundivum: "Gerundivum",
};

const varianten = (form) => ohneTrenner(form ?? "").split("/").map((x) => x.trim()).filter(Boolean);

function* ausTabelle({ singular, plural }, zusatz) {
  for (const [zahl, reihe] of [["Singular", singular], ["Plural", plural]])
    for (const [i, zelle] of reihe.entries())
      for (const f of varianten(zelle)) yield [f, `${FAELLE[i]} ${zahl}${zusatz}`];
}

function* ausAdjektiv(formen, zusatz) {
  const tabellen = dekliniereAdjektiv(formen);
  if (!tabellen) {
    for (const g of ["m", "f", "n"]) yield [formen[g], `Nominativ Singular ${GENERA[g]}${zusatz}`];
    return;
  }
  for (const g of ["m", "f", "n"]) yield* ausTabelle(tabellen[g], ` ${GENERA[g]}${zusatz}`);
}

const usAUm = (stamm) => ({ m: stamm + "us", f: stamm + "a", n: stamm + "um" });
export const komparativFormen = (k) => ({ m: k, f: k, n: k.replace(/or$/, "us") });
const superlativFormen = (s) => usAUm(s.replace(/us$/, ""));

/** Tabellen eines Pronomens oder Zahlworts: Verweis auf PRONOMEN oder eigene Tabellen. */
export const tabellenVon = (eintrag) =>
  typeof eintrag.tab === "string" ? PRONOMEN[eintrag.tab] : (eintrag.tab ?? null);

/** @yields {[form: string, bestimmung: string]} */
export function* alleFormen(e) {
  yield [e.l, "Grundform"];
  if (e.f)
    for (const [i, zelle] of e.f.entries())
      for (const f of varianten(zelle)) yield [f, `${FAELLE[i % 6]} ${i < 6 ? "Singular" : "Plural"}`];

  if (e.adj) {
    const { m, f, n, genitiv, komparativ, superlativ, adverb, unveraenderlich, nurNominativ } = e.adj;
    if (nurNominativ || unveraenderlich) for (const x of [...m, ...n]) yield [x, "Nominativ"];
    else if (f[0].endsWith("ae")) {
      // paucī, paucae, pauca: nur Plural
      const stamm = f[0].slice(0, -2);
      for (const [g, tabelle] of Object.entries(dekliniereAdjektiv(usAUm(stamm))))
        yield* ausTabelle({ singular: [], plural: tabelle.plural }, ` ${GENERA[g]}`);
    } else
      for (let i = 0; i < Math.max(m.length, f.length, n.length); i++)
        yield* ausAdjektiv({ m: m[i] ?? m[0], f: f[i] ?? f[0], n: n[i] ?? n[0], genitiv }, "");
    if (komparativ?.endsWith("ior")) yield* ausAdjektiv(komparativFormen(komparativ), ", Komparativ");
    if (superlativ?.endsWith("us")) yield* ausAdjektiv(superlativFormen(superlativ), ", Superlativ");
    if (adverb) yield [adverb, "Adverb"];
  }

  if (e.v) {
    const k = konjugiere(e.v);
    const deponens = e.v.art === "deponens";
    for (const seite of ["aktiv", "passiv"]) {
      const art = seite === "aktiv" ? " Aktiv" : deponens ? "" : " Passiv";
      for (const [zeit, formen] of Object.entries(k[seite] ?? {}))
        for (const [i, f] of formen.entries())
          // zusammengesetzte Formen (amātus sum) sind über das Partizip auffindbar
          if (f && !/ (?:s|e)/.test(f)) yield [ohneTrenner(f), `${PERSONEN[i]} ${ZEITEN[zeit]}${art}`];
    }
    for (const [i, f] of (k.imperativ ?? []).entries()) yield [ohneTrenner(f), `Imperativ ${i ? "Plural" : "Singular"}`];
    const { ppa, ppp, pfa, gerundivum, gerundium } = k.nominal;
    for (const name of ["infPraesensAktiv", "infPraesensPassiv", "infPerfektAktiv"])
      if (k.nominal[name] && !k.nominal[name].includes(" ")) yield [ohneTrenner(k.nominal[name]), NOMINAL[name].replace(" Aktiv", deponens ? "" : " Aktiv")];
    if (ppa) yield* ausAdjektiv({ m: ohneTrenner(ppa[0]), f: ohneTrenner(ppa[0]), n: ohneTrenner(ppa[0]), genitiv: ohneTrenner(ppa[1]) }, ", Partizip Präsens Aktiv");
    if (ppp) yield* ausAdjektiv(usAUm(ohneTrenner(ppp).slice(0, -2)), deponens ? ", Partizip Perfekt" : ", Partizip Perfekt Passiv");
    if (pfa) yield* ausAdjektiv(usAUm(ohneTrenner(pfa).slice(0, -2)), ", Partizip Futur Aktiv");
    if (gerundivum) yield* ausAdjektiv(usAUm(ohneTrenner(gerundivum).slice(0, -2)), ", Gerundivum");
    else if (gerundium) {
      const stamm = ohneTrenner(gerundium).slice(0, -1);
      yield [stamm + "ī", "Gerundium, Genitiv"];
      yield [stamm + "um", "Gerundium, Akkusativ"];
      yield [stamm + "ō", "Gerundium, Dativ oder Ablativ"];
    }
  }

  for (const t of tabellenVon(e) ?? [])
    for (const [zeile, ...zellen] of t.zeilen)
      for (const [i, zelle] of zellen.entries())
        for (const f of varianten(zelle)) if (f !== "–") yield [f, [zeile, t.titel, t.spalten[i]].filter(Boolean).join(" ")];
}
