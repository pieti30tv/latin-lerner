// Führt deutsche Quelle, englische Quelle und eigene Ergänzungen zu Einträgen zusammen.
import { konjugiere, ohneTrenner } from "../../src/latin/conjugate.js";
import { PRONOMEN } from "../../src/latin/decline.js";
import { normLatein } from "../../src/latin/normalize.js";
import { adjektivAusDe, bedeutungen, kasusAusDe, nomenAusDe, verbAusDe } from "./quelle-de.js";
import { adjektivAusEn, kopfzeile, verbAusEn } from "./quelle-en.js";

const LAENGE = /[āēīōūȳ]/;

const gleich = (a, b) => normLatein(a ?? "") === normLatein(b ?? "");


/** Deklination aus Nominativ und Genitiv: deus, deī ist die 2., rēs, reī die 5. */
export function deklination(nominativ, genitiv, nurPlural) {
  if (nurPlural) {
    const n = normLatein(nominativ);
    if (/ārum$|arum$/.test(genitiv) && n.endsWith("ae")) return 1;
    if (/[ōo]rum$/.test(genitiv) && /[ia]$/.test(n)) return 2;
    return /um$/.test(genitiv) ? 3 : undefined;
  }
  if (/ae$/.test(genitiv)) return 1;
  if (/[eē]ī$/.test(genitiv) && /ēs$/.test(nominativ)) return 5;
  if (/ūs$/.test(genitiv)) return 4;
  if (/ī$/.test(genitiv)) return 2;
  return /is$/.test(genitiv) ? 3 : undefined;
}

const KURZES_A = new Set(["dare", "circumdare", "satisdare", "uenumdare", "pessumdare"]);
const FERRE = /ferre$/;
const IRE = new Set("ire abire adire anteire circumire coire deperire exire inire interire introire obire perire praeire praeterire prodire redire subire transire ueneire nequire quire disperire".split(" "));
const ESSE = new Set("esse abesse adesse deesse inesse interesse obesse praeesse subesse superesse".split(" "));
const ALLEIN = { posse: "posse", prodesse: "prodesse", uelle: "velle", nolle: "nolle", malle: "malle", fieri: "fieri" };

/** Unregelmässiges Verb erkennen; die Vorsilbe kommt aus der 1. Person. */
function unregelmaessig(key, ich) {
  if (ALLEIN[key]) return { unregelmaessig: ALLEIN[key] };
  const muster = ESSE.has(key) ? ["esse", /sum$/] : IRE.has(key) ? ["ire", /eō$/] : FERRE.test(key) ? ["ferre", /ferō$/] : null;
  if (!muster || !muster[1].test(ich ?? "")) return null;
  const vorsilbe = ich.replace(muster[1], "");
  return { unregelmaessig: muster[0], ...(vorsilbe && { vorsilbe }) };
}

const STAMM = { a: /ō$|or$/, d: /ō$|or$/, e: /eō$|eor$/, i: /iō$|ior$/, g: /iō$|ior$/, k: /ō$|or$/ };

export function verb(key, de, en, ergaenzung, transitiv, bericht) {
  if (ergaenzung?.verb) de = en = null; // von Hand gepflegte Stammformen gelten allein
  const ich = en?.ich ?? de?.ich;
  const v = {};
  const u = ergaenzung?.verb ? null : unregelmaessig(key, ich);
  if (u) Object.assign(v, u);
  else {
    let klasse = de?.klasse ?? en?.klasse;
    if (de?.klasse && en?.klasse && de.klasse !== en.klasse) {
      bericht.widersprueche.push(`${key}: Konjugation ${de.klasse} (de) / ${en.klasse} (en)`);
      klasse = en.klasse;
    }
    if (KURZES_A.has(key)) klasse = "d";
    if (klasse && STAMM[klasse].test(ich)) {
      v.klasse = klasse;
      v.praesens = ich.replace(STAMM[klasse], "");
    }
  }
  const art = en && !en.vielleichtSemi ? en.art : de?.art;
  if (art) v.art = art;
  for (const name of ["perfekt", "supin"]) {
    const strittig = de?.[name] && en?.[name] && !gleich(de[name], en[name]);
    // Für Formen gilt die englische Quelle: Stichproben zeigten in der deutschen Tippfehler
    const wert = en?.[name] ?? de?.[name];
    if (wert) v[name] = wert;
    if (strittig)
      bericht.widersprueche.push(`${key}: ${name} ${de[name]}- (de) / ${en[name]}- (en)`);
  }
  if (art !== "deponens") {
    const passiv = en ? en.passiv : transitiv ? "voll" : undefined;
    if (passiv) v.passiv = passiv;
  }
  if (en?.unpersoenlich) v.unpersoenlich = true;
  Object.assign(v, ergaenzung?.verb);

  const { nominal, aktiv, passiv } = konjugiere(v);
  const infinitiv = nominal.infPraesensAktiv ?? nominal.infPerfektAktiv;
  if (!infinitiv || normLatein(ohneTrenner(infinitiv)) !== key) {
    bericht.widersprueche.push(`${key}: gebildeter Infinitiv ${infinitiv ? ohneTrenner(infinitiv) : "fehlt"}`);
    return null;
  }
  if (de?.imperfekt) {
    const ist = (aktiv ?? passiv)?.imperfekt?.[v.unpersoenlich ? 2 : 0];
    if (ist && !v.unpersoenlich && !gleich(ohneTrenner(ist), de.imperfekt.split(/[,/]/)[0]))
      bericht.widersprueche.push(`${key}: Imperfekt ${ohneTrenner(ist)} (berechnet) / ${de.imperfekt} (de)`);
  }
  const haupt = aktiv ?? passiv;
  const person = v.unpersoenlich ? 2 : 0;
  const supinum = v.supin && !v.unpersoenlich && v.art !== "deponens" && v.art !== "semi" && !["esse", "prodesse", "fieri"].includes(v.unregelmaessig) ? `${v.supin}um` : null;
  const sf = [haupt.praesens?.[person], infinitiv, haupt.perfekt?.[person], supinum].filter(Boolean).map(ohneTrenner);
  return { l: ohneTrenner(infinitiv), v, sf: [...new Set(sf)] };
}

function adjektiv(key, grund, de, en, ergaenzung, bericht) {
  let a = en ? { ...de, ...en } : de ? { ...de } : null;
  if (de && en) {
    if (!en.f.concat(de.f.slice(1)).some((x) => gleich(x, de.f[0])) || !en.n.some((x) => gleich(x, de.n[0]))) {
      bericht.widersprueche.push(`${key}: ${[de.m, de.f, de.n].join("/")} (de) / ${[en.m, en.f, en.n].join("/")} (en)`);
    }
  }
  if (ergaenzung?.adjektiv) a = { ...a, ...ergaenzung.adjektiv };
  // Ohne Quelle nur Muster, bei denen die Formen durch die Endung feststehen
  if (!a && /^[a-z]{3,}[a-z]us$/.test(key)) a = { m: [grund], f: [grund.slice(0, -2) + "a"], n: [grund.slice(0, -2) + "um"] };
  if (!a && /(?:ensis|alis|aris|ilis)$/.test(key)) a = { m: [grund], f: [grund], n: [grund.slice(0, -2) + "e"] };
  if (!a) return null;
  if (!a.genitiv && !a.unveraenderlich && !a.nurNominativ) {
    if (a.f[0].endsWith("a") && a.n[0].endsWith("um")) a.genitiv = a.f[0].slice(0, -1) + "ī";
    else if (a.f[0].endsWith("ae")) a.genitiv = a.m[0].replace(/ī$/, "ōrum");
    else if (a.f[0].endsWith("is") && a.n[0].endsWith("e")) a.genitiv = a.f[0];
    else if (/ior$/.test(a.m[0])) a.genitiv = a.m[0].slice(0, -2) + "ōris";
  }
  return a;
}

/** Passenden Eintrag der englischen Quelle wählen, bei Unklarheit keinen. */
function waehleEn(kandidaten, art, daten, ergaenzung) {
  if (!kandidaten?.length) return null;
  if (ergaenzung?.en) return kandidaten.find((r) => kopfzeile(r).grundform === ergaenzung.en) ?? null;
  // Nebenschreibungen (jugum, Tellus) und doppelte Einträge sind keine Mehrdeutigkeit
  const guete = (r) => (/[jJ]/.test(r.w) ? 0 : 2) + (r.w === r.w.toLowerCase() ? 1 : 0);
  const max = Math.max(...kandidaten.map(guete));
  kandidaten = [...new Map(kandidaten.filter((r) => art === "name" || guete(r) === max).map((r) => [r.x, r])).values()];
  if (art === "verb") {
    const passend = kandidaten.filter((r) => !daten?.ich || gleich(verbAusEn(r)?.ich, daten.ich));
    if (daten?.ich) {
      // Gleich geschriebene Verben (edō "essen" / ēdō "herausgeben") über den Perfektstamm trennen
      const punkte = (r) => {
        const v = verbAusEn(r);
        const stamm = ["perfekt", "supin"].filter((x) => v[x] && gleich(v[x], daten[x])).length;
        return stamm * 2 + (v.klasse === daten.klasse ? 1 : 0);
      };
      const beste = passend.sort((a, b) => punkte(b) - punkte(a))[0];
      if (!beste) return null;
      return passend.length > 1 && daten.perfekt && punkte(beste) < 2 ? null : beste;
    }
    return passend.length === 1 ? passend[0] : null;
  }
  if (art === "noun" || art === "name") {
    if (!daten?.formen) return kandidaten.length === 1 ? kandidaten[0] : null;
    const gen = (f) => normLatein((f[1] || f[7] || "").split("/")[0]);
    const nom = (f) => (f[0] || f[6]).split("/")[0];
    const genus = (r) => kopfzeile(r).genus.some((g) => daten.genus.includes(g));
    const mitFormen = kandidaten.filter((r) => r.f);
    // populus (Volk) und pōpulus (Pappel) unterscheiden sich nur in der Länge und im Genus
    const punkte = (r) => (nom(r.f) === nom(daten.formen) ? 2 : 0) + (genus(r) ? 1 : 0);
    const passend = mitFormen.filter((r) => gen(r.f) === gen(daten.formen)).sort((a, b) => punkte(b) - punkte(a));
    if (passend.length) return passend[0];
    // Tippfehler im deutschen Genitiv: nur bei einem einzigen Kandidaten mit gleichem Genus
    return mitFormen.length === 1 && kandidaten.length === 1 && genus(mitFormen[0]) ? mitFormen[0] : null;
  }
  return kandidaten.length === 1 ? kandidaten[0] : (kandidaten.find((r) => !/participle/.test(r.x)) ?? null);
}

/**
 * @param {object|null} e  Eintrag der deutschen Quelle, null bei eigenen Ergänzungen
 */
export function baueEintrag({ key, art, e, enIndex, ergaenzung, bericht }) {
  // Gleich geschriebene Wörter (levis "leicht", lēvis "glatt") über die Bedeutung zuordnen
  const homograph = ergaenzung?.homographen?.find((h) => e && bedeutungen(e).some((x) => x.t.includes(h.bedeutung)));
  if (homograph) ergaenzung = { ...ergaenzung, ...homograph };
  const b = ergaenzung?.bedeutungen?.map((t) => ({ t })) ?? (e ? bedeutungen(e) : []);
  if (!b.length) return null;
  const r = { l: e?.word ?? ergaenzung?.grundform ?? key, a: art, b };
  if (e) r.w = e.word;

  const daten = !e ? null : art === "verb" ? verbAusDe(e) : art === "noun" || art === "name" ? nomenAusDe(e) : null;
  let kandidaten = enIndex.get(`${key}|${art}`);
  if (!kandidaten && !["noun", "verb", "adj", "name"].includes(art))
    kandidaten = ["adv", "conj", "prep", "pron", "det", "num", "adj", "particle", "intj"].flatMap((p) => enIndex.get(`${key}|${p}`) ?? []).slice(0, 1);
  if (!kandidaten && art === "adj") kandidaten = ["det", "num", "pron"].flatMap((p) => enIndex.get(`${key}|${p}`) ?? []).slice(0, 1);
  const en = waehleEn(kandidaten, art, daten, ergaenzung);
  let ausEn = false;

  if (art === "noun" || art === "name") {
    const enFormen = en?.f ?? null;
    const f = ergaenzung?.formen ?? enFormen ?? daten?.formen ?? null;
    if (enFormen && !ergaenzung?.formen) ausEn = true;
    if (daten?.formen && enFormen && !gleich((daten.formen[1] || daten.formen[7]).split("/")[0], (enFormen[1] || enFormen[7]).split("/")[0]))
      bericht.widersprueche.push(`${key}: Genitiv ${daten.formen[1] || daten.formen[7]} (de) / ${enFormen[1] || enFormen[7]} (en)`);
    const enGenus = en ? kopfzeile(en).genus : [];
    if (daten?.genus.length && enGenus.length && !enGenus.some((g) => daten.genus.includes(g)))
      bericht.widersprueche.push(`${key}: Genus ${daten.genus} (de) / ${enGenus} (en)`);
    const genus = ergaenzung?.genus ?? (enGenus.length ? enGenus : (daten?.genus ?? []));
    if (genus.length) r.g = genus;
    if (f) {
      r.f = f;
      const singular = f.slice(0, 6).some(Boolean);
      if (!singular) r.np = 1;
      const nominativ = (f[0] || f[6]).split("/")[0];
      if (gleich(nominativ, key)) r.l = nominativ;
      const gen = (singular ? f[1] : f[7]).split("/")[0];
      if (gen) {
        r.gen = gen;
        const dk = deklination(nominativ, gen, !singular);
        if (dk) r.dk = dk;
      }
      if (LAENGE.test(f.join("")) || en) r.q = 1;
    } else if (en) {
      r.l = kopfzeile(en).grundform;
      r.q = 1;
      if (/indeclinable/.test(en.x)) r.indekl = 1;
    }
  } else if (art === "verb") {
    const enVerb = en ? verbAusEn(en) : null;
    const transitiv = e?.senses.some((s) => s.tags?.includes("transitive"));
    if (!ergaenzung?.tab && (daten || enVerb || ergaenzung?.verb)) {
      const v = verb(key, daten, enVerb, ergaenzung, transitiv, bericht);
      if (v) Object.assign(r, v, { q: 1 });
      ausEn = Boolean(enVerb);
    }
  } else {
    if (en) {
      const g = kopfzeile(en).grundform;
      if (gleich(g, key)) {
        r.l = g;
        r.q = 1;
        ausEn = true;
      }
    }
    if (art === "adj" || art === "pron" || art === "num") {
      const tab = ergaenzung?.tab ?? (art !== "adj" && PRONOMEN[key] ? key : null);
      if (tab) r.tab = tab;
      else {
        const a = (art === "adj" || en || ergaenzung?.adjektiv) && adjektiv(key, r.l, art === "adj" && e ? adjektivAusDe(e) : null, en ? adjektivAusEn(en) : null, ergaenzung, bericht);
        if (a) {
          r.adj = a;
          if (gleich(a.m[0], key)) r.l = a.m[0];
          if (LAENGE.test(JSON.stringify(a))) r.q = 1;
        }
      }
    }
  }
  if (ergaenzung?.tab) r.tab = ergaenzung.tab;
  if (ergaenzung?.indekl) r.indekl = 1;
  if (art === "prep") {
    const kasus = ergaenzung?.kasus ?? (e ? kasusAusDe(e) : []);
    if (kasus.length) r.kasus = kasus;
  }
  if (art === "conj" && ergaenzung?.modus) r.modus = ergaenzung.modus;
  if (ergaenzung?.grundform) {
    r.l = ergaenzung.grundform;
    r.q = 1;
  }
  if (en && ausEn) r.en = en.w;
  return r;
}

/** Fehlende Pflichtangaben eines Grundworts. */
export function maengel(r) {
  const m = [];
  if (!r.b?.length) m.push("Bedeutung");
  if (r.a === "noun" && !r.indekl) {
    if (!r.g) m.push("Genus");
    if (!r.gen) m.push("Genitiv");
  }
  if (r.a === "verb" && !r.v && !r.tab) m.push("Stammformen");
  if (r.a === "adj" && !r.tab && !(r.adj && (r.adj.genitiv || r.adj.unveraenderlich || r.adj.nurNominativ))) m.push("Adjektivformen");
  if (r.a === "prep" && !r.kasus) m.push("Fall");
  if (r.a === "pron" && !r.tab && !r.adj && !r.indekl) m.push("Pronomenformen");
  if (!r.q) m.push("Vokallängen");
  return m;
}
