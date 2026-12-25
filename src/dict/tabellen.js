// Baut Tabellen als einfaches Modell { titel, spalten, zeilen }, für Einträge und Tabellenseite.
import { konjugiere } from "../latin/conjugate.js";
import { FAELLE } from "../latin/decline.js";

const PERSON = ["ich", "du", "er, sie, es", "wir", "ihr", "sie"];
const BLOECKE = [
  ["Indikativ", [["praesens", "Präsens"], ["imperfekt", "Imperfekt"], ["futur", "Futur I"]]],
  ["Indikativ, Perfektstamm", [["perfekt", "Perfekt"], ["plusquamperfekt", "Plusquamperfekt"], ["futur2", "Futur II"]]],
  ["Konjunktiv", [["kPraesens", "Präsens"], ["kImperfekt", "Imperfekt"]]],
  ["Konjunktiv, Perfektstamm", [["kPerfekt", "Perfekt"], ["kPlusquamperfekt", "Plusquamperfekt"]]],
];

/** Tabellen einer Seite (Aktiv oder Passiv). Zeiten ohne gesicherte Formen entfallen. */
export function zeitTabellen(seite) {
  if (!seite) return [];
  return BLOECKE.flatMap(([titel, zeiten]) => {
    const da = zeiten.filter(([z]) => seite[z]?.some(Boolean));
    if (!da.length) return [];
    const zeilen = PERSON.map((p, i) => [p, ...da.map(([z]) => seite[z][i])]).filter(([, ...f]) => f.some(Boolean));
    return [{ titel, spalten: da.map(([, name]) => name), zeilen }];
  });
}

const NAMEN = [
  ["Infinitiv Präsens", "infPraesensAktiv", "infPraesensPassiv"],
  ["Infinitiv Perfekt", "infPerfektAktiv", "infPerfektPassiv"],
  ["Infinitiv Futur", "infFuturAktiv", null],
  ["Partizip Präsens", "ppa", null],
  ["Partizip Perfekt", null, "ppp"],
  ["Partizip Futur", "pfa", null],
  ["Gerundium, Genitiv", "gerundium", null],
  ["Gerundivum", null, "gerundivum"],
];

export function verbTabellen(v) {
  const k = konjugiere(v);
  const deponens = v.art === "deponens";
  const text = (x) => (Array.isArray(x) ? x.join(", ") : x);
  const n = (name) => (name && k.nominal[name] ? text(k.nominal[name]) : null);
  const einspaltig = !k.passiv || deponens;
  const zeilen = NAMEN.map(([titel, a, p]) => (einspaltig ? [titel, n(a) ?? n(p)] : [titel, n(a), n(p)])).filter(([, ...f]) => f.some(Boolean));
  if (k.imperativ) {
    zeilen.push(["Imperativ Singular", k.imperativ[0], ...(einspaltig ? [] : [null])]);
    zeilen.push(["Imperativ Plural", k.imperativ[1], ...(einspaltig ? [] : [null])]);
  }
  return {
    aktiv: zeitTabellen(k.aktiv),
    passiv: zeitTabellen(k.passiv),
    weitere: { titel: "Infinitive, Partizipien und Imperativ", spalten: einspaltig ? ["Form"] : ["Aktiv", "Passiv"], zeilen },
  };
}

/** Falltabelle aus { singular, plural }. */
export function fallTabelle({ singular, plural }, titel = "") {
  const sg = singular.some(Boolean);
  const pl = plural.some(Boolean);
  return {
    titel,
    spalten: [...(sg ? ["Singular"] : []), ...(pl ? ["Plural"] : [])],
    zeilen: FAELLE.map((fall, i) => [fall, ...(sg ? [singular[i] || null] : []), ...(pl ? [plural[i] || null] : [])]),
  };
}

/** Trennt bei Nomen die Endung ab, wenn der Stamm aus dem Genitiv eindeutig ist. */
export function nomenMitEndung(e) {
  const endung = /(?:ārum|ōrum|ērum|uum|ium|um|ae|ēī|eī|is|ūs|ī)$/.exec(e.gen ?? "")?.[0];
  const stamm = endung && e.dk ? e.gen.slice(0, -endung.length) : null;
  const teile = (zelle) =>
    zelle
      .split("/")
      .map((f) => (stamm && f.startsWith(stamm) && f !== stamm ? `${stamm}|${f.slice(stamm.length)}` : f))
      .join(" / ");
  const formen = e.f.map((z) => (z ? teile(z) : ""));
  return { singular: formen.slice(0, 6), plural: formen.slice(6) };
}
