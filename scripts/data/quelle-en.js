// Englisches Wiktionary: nur Formen und Vokallängen, keine Bedeutungen.
import { normLatein } from "../../src/latin/normalize.js";

const FAELLE = [
  "nominative",
  "genitive",
  "dative",
  "accusative",
  "vocative",
  "ablative",
];
const KURZZEICHEN = /\u0306/g;

/** "ē̆" (Länge unsicher) wird zum schlichten Vokal, sonst bleibt das Längenzeichen. */
export const saubern = (text) =>
  text
    .normalize("NFD")
    .replace(/\u0304\u0306|\u0306\u0304/g, "")
    .replace(KURZZEICHEN, "")
    .normalize("NFC")
    .trim();

/** Eine Zeile des Exports auf das Nötige verkleinern, oder null. */
export function verkleinern(zeile) {
  if (!zeile.includes('"glosses"')) return null;
  const e = JSON.parse(zeile);
  if (!e.senses?.some((s) => s.glosses && !s.form_of)) return null;
  const kopf = e.head_templates?.[0]?.expansion;
  if (!kopf) return null;
  const r = { w: e.word, p: e.pos, x: kopf };
  const tags = new Set(e.senses.flatMap((s) => s.tags ?? []));
  if (tags.has("transitive")) r.tr = 1;
  if (e.pos === "noun" || e.pos === "name") {
    const formen = Array(12).fill("");
    for (const f of e.forms ?? []) {
      if (f.source !== "declension" || !f.tags) continue;
      const fall = FAELLE.findIndex((x) => f.tags.includes(x));
      const plural = f.tags.includes("plural");
      if (fall < 0 || (!plural && !f.tags.includes("singular"))) continue;
      const i = fall + (plural ? 6 : 0);
      const form = saubern(f.form);
      if (
        form &&
        form !== "-" &&
        form !== "—" &&
        !formen[i].split("/").includes(form)
      )
        formen[i] = formen[i] ? `${formen[i]}/${form}` : form;
    }
    if (formen.some(Boolean)) r.f = formen;
  }
  return r;
}

const erste = (text) => text?.split(/ or |, /)[0].trim();

/** Kopfzeile lesen: "amō (present infinitive amāre, …); first conjugation" */
export function kopfzeile(r) {
  const x = saubern(r.x);
  const [, vorne, klammer = "", art = ""] =
    /^([^(;]*)(?:\((.*?)\))?(?:;\s*(.*))?$/s.exec(x) ?? [null, x];
  const angabe = (name) => {
    const m = new RegExp(`(?:^|, )${name} ([^,]+)`).exec(klammer);
    return m ? m[1].split(" or ").map((s) => s.trim()) : [];
  };
  const genus = /\s((?:[mfn]|or|pl|sg|\s)+)$/.exec(vorne)?.[1] ?? "";
  return {
    grundform: vorne
      .replace(/\s(?:[mfn?]|pl|sg)(?:\s.*)?$/, "")
      .split(" or ")[0]
      .trim(),
    genus: ["m", "f", "n"].filter((g) => new RegExp(`\\b${g}\\b`).test(genus)),
    angabe,
    art,
  };
}

const KLASSE = [
  [/^first conjugation/, "a"],
  [/^second conjugation/, "e"],
  [/^third \(-iō variant\)/, "g"],
  [/^third conjugation/, "k"],
  [/^fourth conjugation/, "i"],
];

/** Stammformen eines Verbs aus der Kopfzeile. */
export function verbAusEn(r) {
  const k = kopfzeile(r);
  const infinitiv = k.angabe("present infinitive")[0];
  if (!infinitiv) return null;
  const v = {
    ich: k.grundform,
    infinitiv,
    klasse: KLASSE.find(([re]) => re.test(k.art))?.[1],
  };
  const perfekt = k.angabe("perfect active")[0];
  const supin = k.angabe("supine")[0];
  if (/ s(?:um|unt|it|est)$/.test(perfekt ?? ""))
    v.supin = perfekt.split(" ")[0].replace(/u[sm]$/, "");
  else if (perfekt?.endsWith("ī")) v.perfekt = perfekt.slice(0, -1);
  else if (perfekt?.endsWith("it")) v.perfekt = perfekt.slice(0, -2); // unpersönlich: oportuit
  if (supin?.endsWith("um")) v.supin ??= supin.slice(0, -2);
  // "placuī or placitus sum": ob das Verb als Semideponens gilt, entscheidet die deutsche Quelle
  if (/optionally semi-deponent/.test(k.art)) v.vielleichtSemi = true;
  else if (/semi-deponent/.test(k.art)) v.art = "semi";
  else if (/deponent/.test(k.art)) v.art = "deponens";
  v.passiv = /no passive|(?<!optionally )semi-deponent/.test(k.art) ? "nein"
    : /impersonal in the passive/.test(k.art)
      ? "dritte"
      : "voll";
  if (
    /(?:^|, )impersonal(?:,|$)/.test(k.art) ||
    /mostly impersonal/.test(k.art)
  )
    v.unpersoenlich = true;
  // "oportet" steht in der 3. Person: zur 1. Person ergänzen, damit der Stamm bestimmbar ist
  if (v.unpersoenlich && v.ich.endsWith("t") && v.klasse) {
    const ich = { a: "ō", e: "eō", k: "ō", g: "iō", i: "iō" }[v.klasse];
    v.ich = v.ich.slice(0, -2) + ich;
  }
  return v;
}

/** Adjektivformen aus der Kopfzeile. */
export function adjektivAusEn(r) {
  const k = kopfzeile(r);
  const m = [k.grundform];
  if (/\(indeclinable/.test(r.x)) return { m, f: m, n: m, unveraenderlich: true };
  const f = k.angabe("feminine");
  const n = k.angabe("neuter");
  const g = k.angabe("genitive");
  let a = null;
  if (f.length && n.length) a = { m, f, n };
  else if (n.length && m[0].endsWith("is")) a = { m, f: m, n };
  else if (n.length && m[0].endsWith("or")) a = { m, f: m, n };
  else if (g.length) a = { m, f: m, n: m, genitiv: g[0] };
  else if (f.length && /three-termination/.test(k.art))
    a = { m, f, n: f.map((x) => x.replace(/is$/, "e")) };
  if (!a) return null;
  if (/pronominal/.test(k.art) && a.f[0].endsWith("a"))
    a.genitiv = a.f[0].slice(0, -1) + "īus";
  const komparativ = erste(k.angabe("comparative")[0]);
  const superlativ = erste(k.angabe("superlative")[0]);
  const adverb = k.angabe("adverb")[0];
  if (komparativ) a.komparativ = komparativ;
  if (superlativ) a.superlativ = superlativ;
  if (adverb) a.adverb = adverb;
  return a;
}

/** Schlüssel, unter dem das deutsche Wiktionary das Wort führt (Verben: Infinitiv). */
export function schluesselEn(r) {
  if (r.p === "verb") {
    const infinitiv =
      kopfzeile(r).angabe("present infinitive")[0] ??
      kopfzeile(r).angabe("perfect infinitive")[0];
    if (infinitiv) return `${normLatein(infinitiv)}|verb`;
    // sānctus, sapiēns: als Partizip eingetragen, im Deutschen ein Adjektiv
    return /participle/.test(r.x) ? `${normLatein(r.w)}|adj` : null;
  }
  return `${normLatein(r.w)}|${r.p}`;
}
