// Ordnet Georges-Artikel den bestehenden Einträgen zu und baut Einträge für neue Wörter.
import { ohneTrenner } from "../../src/latin/conjugate.js";
import { dekliniere } from "../../src/latin/decline.js";
import { normLatein } from "../../src/latin/normalize.js";
import { deklination, verb } from "./eintraege.js";
import { adjektivAusEn, kopfzeile, verbAusEn } from "./quelle-en.js";
import { ergaenze, infinitiv, perfektstamm } from "./quelle-georges.js";

const GRUPPEN = {
  noun: "N", name: "N", verb: "V", adj: "A", num: "AF", pron: "AF", det: "AF", adv: "DF",
  prep: "FD", postp: "FD", conj: "FD", particle: "FD", intj: "F", x: "NVADF",
};
const vertraeglich = (a, b) => [...(GRUPPEN[a] ?? "F")].some((g) => (GRUPPEN[b] ?? "F").includes(g));
const passtGenitiv = (gen, endung) => !gen || !endung || normLatein(gen).endsWith(normLatein(endung.replace(/^-/, "")));
const laengen = (wort) => wort.toLowerCase().replace(/ō$/, "o");
const vokalSchluss = /[aeiouyāēīōūȳ]/;

/** Bei Gleichstand zählen die Längenzeichen: levis und lēvis. */
function engereWahl(liste, wort, wortVon) {
  if (liste.length < 2) return liste;
  const genau = liste.filter((x) => laengen(wortVon(x)) === laengen(wort));
  return genau.length ? genau : liste;
}

const zelle = (f) => ohneTrenner(f).replace(/\s*\/\s*/g, "/");

/** Genitiv und Fälle, soweit sie aus Genitiv und Genus sicher folgen. Leere Zellen sind unsicher. */
export function nomenFormen(wort, endung, genus, eigen) {
  const n = normLatein(wort), e = normLatein(endung);
  const aus = (typ, stamm, nominativ) => {
    const d = dekliniere(typ, stamm, nominativ);
    return [...d.singular, ...d.plural].map(zelle);
  };
  const nurSingular = (f) => (eigen ? f.map((x, i) => (i < 6 ? x : "")) : f);
  const nurPlural = (f) => f.map((x, i) => (i < 6 ? "" : x));
  if (e.endsWith("arum") && n.endsWith("ae")) return nurPlural(aus("a", wort.slice(0, -2)));
  if (e.endsWith("orum") && n.endsWith("i")) return nurPlural(aus("o", wort.slice(0, -1)));
  if (e.endsWith("orum") && n.endsWith("a")) return nurPlural(aus("oN", wort.slice(0, -1)));
  if (e.endsWith("um")) return null;
  if (e.endsWith("ae") && n.endsWith("a")) return nurSingular(aus("a", wort.slice(0, -1)));
  if (/ī$/.test(endung) && /ēs$/.test(wort) && /[eē]ī$/.test(endung)) return nurSingular(aus("e", wort.slice(0, -2)));
  if (/(?:^|[^u])i$|^ui$/.test(e)) {
    if (n.endsWith("us") && !genus.includes("n")) return nurSingular(aus("o", wort.slice(0, -2)));
    if (n.endsWith("um")) return nurSingular(aus("oN", wort.slice(0, -2)));
    if (n.endsWith("er")) return nurSingular(aus("oEr", (e === "i" ? wort : ergaenze(wort, endung)?.slice(0, -1)) ?? wort, wort));
    return null;
  }
  if (endung.endsWith("ūs") && n.endsWith("us")) return nurSingular(aus("u", wort.slice(0, -2)));
  if (!/is$/.test(e)) return null;
  const gen = e === "is" && /(?:[ie]s|e)$/.test(n) ? wort.replace(/(?:[ieēī]s|e)$/, "is") : e === "is" ? `${wort}is` : ergaenze(wort, endung);
  if (!gen) return null;
  const stamm = gen.slice(0, -2);
  const neutrum = genus.length === 1 && genus[0] === "n";
  const f = aus(neutrum ? "kN" : "k", stamm, wort);
  const gleichsilbig = gen.length <= wort.length;
  const zweiKonsonanten = !vokalSchluss.test(stamm.at(-1) ?? "") && !vokalSchluss.test(stamm.at(-2) ?? "");
  if (neutrum && /(?:al|ar|e)$/.test(n)) return f.map((x, i) => (i < 5 ? x : ""));
  if (gleichsilbig || zweiKonsonanten || stamm.length < 4) f[7] = "";
  return nurSingular(f);
}

function waehleEn(g, enNachWort) {
  const alle = enNachWort.get(g.key) ?? [];
  if (!alle.length) return null;
  if (g.art === "noun" || g.art === "name") {
    const mit = alle.filter((r) => ["noun", "name"].includes(r.p) && r.f && passtGenitiv((r.f[1] || r.f[7] || "").split("/").find((x) => passtGenitiv(x, g.endung)) ?? (r.f[1] || r.f[7]), g.endung));
    return engereWahl(mit, g.wort, (r) => kopfzeile(r).grundform)[0] ?? null;
  }
  if (g.art === "verb") {
    const klasse = g.verb?.klasse;
    const mit = alle.filter((r) => {
      const v = r.p === "verb" && verbAusEn(r);
      return v && normLatein(v.ich) === g.key && (!klasse || !v.klasse || v.klasse === klasse || (klasse === "k" && v.klasse === "g"));
    });
    return engereWahl(mit, g.wort, (r) => kopfzeile(r).grundform)[0] ?? null;
  }
  if (g.art === "adj") {
    const mit = alle.filter((r) => ["adj", "det", "num", "pron"].includes(r.p) || /participle/.test(r.x));
    return engereWahl(mit, g.wort, (r) => kopfzeile(r).grundform)[0] ?? null;
  }
  return alle.find((r) => r.p === g.art) ?? (g.art === "x" && alle.length === 1 ? alle[0] : null);
}

function neu(g, enNachWort, bericht) {
  const en = waehleEn(g, enNachWort);
  const b = g.b.length ? g.b : [{ t: g.verweis ? `siehe ${g.verweis}` : "siehe Artikel im Georges" }];
  const r = { l: g.wort, a: g.art === "x" && ["noun", "adj", "adv", "name"].includes(en?.p) ? en.p : g.art, b };
  if (!g.b.length && g.verweis) r.s = g.verweis;
  if (g.art !== "x" || en) r.q = 1;
  if (en) {
    const l = kopfzeile(en).grundform;
    if (normLatein(l) === g.key && g.art !== "verb") r.l = l;
  }
  if (r.a === "noun" || r.a === "name") {
    const genus = g.genus?.length ? g.genus : en ? kopfzeile(en).genus : [];
    if (genus.length) r.g = genus;
    if (/[^aeiou]o$/.test(r.l) || /io$/.test(r.l)) r.l = r.l.replace(/o$/, "ō");
    const f = en?.f ?? (g.endung ? nomenFormen(r.l, g.endung, genus, r.a === "name") : null);
    if (f) {
      r.f = f;
      const singular = f.slice(0, 6).some(Boolean);
      if (!singular) r.np = 1;
      const nominativ = (f[0] || f[6]).split("/")[0];
      if (normLatein(nominativ) === g.key) r.l = nominativ;
      const gen = (singular ? f[1] : f[7]).split("/")[0];
      if (gen) {
        r.gen = gen;
        const dk = deklination(nominativ, gen, !singular);
        if (dk) r.dk = dk;
      }
    }
  } else if (r.a === "verb") {
    const ich = g.wort.replace(/o$/, "ō");
    r.l = ich;
    const enVerb = en ? verbAusEn(en) : null;
    const k = g.verb;
    const eigen = !enVerb && k?.klasse && !(k.klasse === "a" && /e[oō]$/.test(ich))
      ? {
          ich, klasse: k.klasse === "k" && /i(?:ō|or)$/.test(ich) ? "g" : k.klasse,
          ...(k.perfekt && { perfekt: perfektstamm(ich, k) }), ...(k.supin && { supin: perfektstamm(ich, k, "supin") }),
          ...(k.deponens && { art: "deponens" }),
        }
      : null;
    const inf = enVerb?.infinitiv ?? (k?.klasse && infinitiv(ich, k.klasse, k.deponens));
    const v = (enVerb || eigen) && inf ? verb(normLatein(inf), eigen, enVerb, undefined, undefined, bericht) : null;
    if (v) Object.assign(r, v);
  } else if (r.a === "adj") {
    const a = (en && adjektivAusEn(en)) ?? (g.adj ? { ...g.adj } : null);
    if (a && a.m[0] && normLatein(a.m[0]) === g.key) {
      if (!a.genitiv && !a.unveraenderlich) {
        if (a.f[0].endsWith("a") && a.n[0].endsWith("um")) a.genitiv = a.f[0].slice(0, -1) + "ī";
        else if (a.f[0].endsWith("is") && a.n[0].endsWith("e")) a.genitiv = a.f[0];
        else if (/ior$/.test(a.m[0])) a.genitiv = a.m[0].slice(0, -2) + "ōris";
      }
      r.adj = a;
      r.l = a.m[0];
    }
  }
  if (en && (r.f === en.f || r.v || r.adj) && !(r.v && !verbAusEn(en))) r.en = en.w;
  return r;
}

/** Ergänzungen, die ein Eintrag aus seinen Artikeln bekommt. */
function anhang(liste) {
  const w = new Map(liste.flatMap((g) => g.wendungen));
  const u = [...new Set(liste.flatMap((g) => g.neben))];
  return { ...(w.size && { z: [...w] }), ...(u.length && { u }), x: liste.map((g) => g.html), gl: liste[0].wort };
}

/**
 * @param {object[]} eintraege bestehende Einträge
 * @param {object[]} artikel gelesene Georges-Artikel
 * @returns {{ eintraege: object[], neu: number, ergaenzt: number }}
 */
export function mitGeorges(eintraege, artikel, enNachWort) {
  const bericht = { widersprueche: [] };
  const nachWort = new Map();
  const merke = (key, id) => nachWort.set(key, [...(nachWort.get(key) ?? []), id]);
  eintraege.forEach((e, id) => {
    const ich = e.a === "verb" && e.sf ? normLatein(e.sf[0]) : null;
    for (const key of new Set([normLatein(e.l), ich].filter(Boolean))) merke(key, id);
  });
  const dazu = new Map();
  const neue = [];
  for (const g of artikel) {
    if (!g.key) continue;
    let ids = (nachWort.get(g.key) ?? []).filter((id) => {
      const e = eintraege[id];
      // Eigennamen und gleich geschriebene Wörter getrennt halten: Līber und liber
      if (/^\p{Lu}/u.test(e.l) !== /^\p{Lu}/u.test(g.wort)) return false;
      return vertraeglich(g.art, e.a) && passtGenitiv(e.gen, g.endung);
    });
    ids = engereWahl(ids, g.wort, (id) => (g.art === "verb" ? eintraege[id].sf?.[0] : null) ?? eintraege[id].l);
    if (ids.length) for (const id of ids) dazu.set(id, [...(dazu.get(id) ?? []), g]);
    else neue.push({ ...neu(g, enNachWort, bericht), ...anhang([g]) });
  }
  // Was so keinen Artikel fand, aber gleich geschrieben ist: barbarus steht im Georges nur als Adjektiv
  const nachKey = new Map();
  for (const g of artikel) if (g.key) nachKey.set(g.key, [...(nachKey.get(g.key) ?? []), g]);
  eintraege.forEach((e, id) => {
    if (dazu.has(id)) return;
    const ich = e.a === "verb" && e.sf ? normLatein(e.sf[0]) : normLatein(e.l);
    const liste = (nachKey.get(ich) ?? []).filter((g) => /^\p{Lu}/u.test(e.l) === /^\p{Lu}/u.test(g.wort) && (e.a !== "verb" || g.art === "verb" || g.art === "x"));
    if (liste.length) dazu.set(id, liste);
  });
  const alt = eintraege.map((e, id) => (dazu.has(id) ? { ...e, ...anhang(dazu.get(id)) } : e));
  return { eintraege: [...alt, ...neue], neu: neue.length, ergaenzt: dazu.size };
}
