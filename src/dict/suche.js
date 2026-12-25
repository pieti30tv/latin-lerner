// Suchlogik ohne Browser-Abhängigkeiten. "lade(pfad)" liefert eine Datendatei als Objekt.
import { eintragsdatei, normDeutsch, normLatein, teildatei } from "../latin/normalize.js";
import { alleFormen } from "./formen.js";

const OHNE_RANG = 100000;
const MAX_WOERTER = 40;
const VORSPANN = /^(?:(?:der|die|das|den|dem|des|ein|eine|einen|einem|einer|sich|etwas|jemanden|jemandem|zu|im|in)\s)+(?=\S)/;

/** Zerlegt eine Kurzbedeutung in Suchbegriffe: "König, Fürst; Leiter" */
export function suchbegriffe(kurz) {
  return kurz
    .replace(/\([^)]*\)/g, " ")
    .split(/[,;:/=]|\s–\s/)
    .map((t) => normDeutsch(t.replace(/[„“"»«….!?[\]]/g, " ")))
    .filter((t) => t.length > 1);
}

/** Editierdistanz mit Obergrenze. */
export function distanz(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let vorher = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const zeile = [i];
    let kleinste = i;
    for (let j = 1; j <= b.length; j++) {
      zeile[j] = Math.min(vorher[j] + 1, zeile[j - 1] + 1, vorher[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      kleinste = Math.min(kleinste, zeile[j]);
    }
    if (kleinste > max) return max + 1;
    vorher = zeile;
  }
  return vorher[b.length];
}

const ENKLITIKA = [
  { ende: "que", silbe: "-que", bedeutung: "und" },
  { ende: "ue", silbe: "-ve", bedeutung: "oder" },
  { ende: "ne", silbe: "-ne", bedeutung: "eine Frage anzeigt" },
];

/** "uirumque" → { wort: "uirum", silbe: "-que", bedeutung: "und" } */
export function trenneEnklitikon(norm) {
  const treffer = ENKLITIKA.find(({ ende }) => norm.endsWith(ende) && norm.length > ende.length + 1);
  return treffer ? { wort: norm.slice(0, -treffer.ende.length), silbe: treffer.silbe, bedeutung: treffer.bedeutung } : null;
}

// Unangeglichene Schreibung mancher Textausgaben: conloquium, adpello, inmitto
const ANGLEICHUNG = [[/^conl/, "coll"], [/^conr/, "corr"], [/^con(?=[mbp])/, "com"], [/^inl/, "ill"], [/^inr/, "irr"], [/^in(?=[mbp])/, "im"], [/^ad([cfglprt])/, "a$1$1"], [/^ads(?=[aeiou])/, "ass"], [/^ads(?=[cpt])/, "as"], [/^adque$/, "atque"], [/^sub([cfgp])/, "su$1$1"], [/^obp/, "opp"], [/^exs/, "ex"], [/^ex(?=[aeiout])/, "exs"]];

/** Andere Schreibweisen und abgetrennte Silben, der Reihe nach zu versuchen. */
export function ersatzformen(norm) {
  const angeglichen = (w) => ANGLEICHUNG.filter(([von]) => von.test(w)).map(([von, zu]) => w.replace(von, zu));
  const teil = trenneEnklitikon(norm);
  return [...angeglichen(norm).map((wort) => ({ wort })), ...(teil ? [teil, ...angeglichen(teil.wort).map((wort) => ({ ...teil, wort }))] : [])];
}

/** Wörter einer Eingabe ohne Satzzeichen und Ziffern. */
export const zerlegeText = (text) => text.normalize("NFC").match(/\p{L}[\p{L}\p{M}]*/gu) ?? [];

export const schluessel = (grundform) => normLatein(grundform).replace(/^-/, "");

export function erstelleWoerterbuch(index, lade) {
  const eintraege = index.map(([l, a, kurz, r], id) => ({ id, l, a, kurz, r: r ?? OHNE_RANG, norm: schluessel(l) }));
  // Suchbegriff -> [[id, Stelle in der Bedeutung]]
  const deutsch = new Map();
  for (const e of eintraege)
    (e.kurz.startsWith("siehe ") ? [] : suchbegriffe(e.kurz)).forEach((begriff, stelle) => {
      for (const b of new Set([begriff, begriff.replace(VORSPANN, "")])) {
        if (!deutsch.has(b)) deutsch.set(b, []);
        deutsch.get(b).push([e.id, stelle]);
      }
    });

  const nachNorm = new Map();
  for (const e of eintraege) nachNorm.set(e.norm, [...(nachNorm.get(e.norm) ?? []), e]);

  // Reine Verweise ("siehe …") stehen hinter Einträgen mit eigener Bedeutung
  const verweis = (e) => (e.kurz.startsWith("siehe ") ? 1 : 0);
  const nachRang = (x, y) => x.r - y.r || verweis(x) - verweis(y) || x.norm.length - y.norm.length || (x.norm < y.norm ? -1 : 1);

  function lateinisch(q) {
    const exakt = [];
    const beginn = [];
    for (const e of eintraege) {
      if (e.norm === q) exakt.push(e);
      else if (q.length > 1 && e.norm.startsWith(q)) beginn.push(e);
    }
    return { exakt: exakt.sort(nachRang), beginn: beginn.sort(nachRang) };
  }

  function ausDeutsch(q) {
    const ganz = VORSPANN.test(q) ? q.replace(VORSPANN, "") : q;
    const wert = new Map();
    const merke = (liste, stufe) => {
      for (const [id, stelle] of liste) {
        const neu = stufe * 100 + Math.min(stelle, 50);
        if (neu < (wert.get(id) ?? Infinity)) wert.set(id, neu);
      }
    };
    if (ganz.length < 2) return [];
    for (const [begriff, liste] of deutsch) {
      if (begriff === ganz) merke(liste, 0);
      else if (begriff.includes(ganz)) {
        if (` ${begriff} `.includes(` ${ganz} `)) merke(liste, 1);
        else if (begriff.startsWith(ganz)) merke(liste, 2);
      }
    }
    // Grundwortschatz zuerst innerhalb derselben Stufe, dann die Stelle in der Bedeutung
    const stufe = (id) => Math.floor(wert.get(id) / 100);
    return [...wert.keys()]
      .map((id) => eintraege[id])
      .sort((x, y) => {
        const gx = stufe(x.id), gy = stufe(y.id);
        if (gx !== gy) return gx - gy;
        const kx = x.r < OHNE_RANG, ky = y.r < OHNE_RANG;
        if (kx !== ky) return kx ? -1 : 1;
        return wert.get(x.id) - wert.get(y.id) || nachRang(x, y);
      })
      .map((e) => ({ ...e, genau: stufe(e.id) < 2 }));
  }

  /** Einträge zu einer lateinischen Grund- oder gebeugten Form. */
  async function finde(la) {
    const exakt = [...(nachNorm.get(la) ?? [])].sort(nachRang);
    if (!/^[a-z]+(?: [a-z]+)*$/.test(la)) return exakt;
    const datei = await lade(`forms/${teildatei(la)}.json`);
    const bekannt = new Set(exakt.map((e) => e.id));
    const gebeugt = (Object.hasOwn(datei, la) ? datei[la] : []).filter((id) => !bekannt.has(id < 0 ? ~id : id));
    // ~id: Das Wort wird in diesem Artikel nur miterklärt
    const eigene = gebeugt.filter((id) => id >= 0).map((id) => eintraege[id]);
    const erklaert = gebeugt.filter((id) => id < 0).map((id) => eintraege[~id]);
    return [...exakt, ...eigene.sort(nachRang), ...erklaert.sort(nachRang)];
  }

  /** Wie finde, versucht sonst andere Schreibweisen und trennt -que, -ne und -ve ab. */
  async function findeAuch(la) {
    const direkt = await finde(la);
    if (direkt.length) return { latein: direkt, wort: la };
    for (const ersatz of ersatzformen(la)) {
      const latein = await finde(ersatz.wort);
      if (latein.length) return { latein, ...ersatz };
    }
    return { latein: [], wort: la };
  }

  return {
    anzahl: eintraege.length,

    /** Sofortige Vorschläge aus dem Index, höchstens acht. */
    vorschlaege(eingabe) {
      const la = normLatein(eingabe);
      const de = normDeutsch(eingabe);
      if (la.length < 2) return [];
      const { exakt, beginn } = lateinisch(la);
      const deutscheTreffer = ausDeutsch(de);
      const genau = deutscheTreffer.filter((e) => e.genau);
      const liste = [...exakt, ...genau.slice(0, 4), ...beginn.slice(0, 5), ...genau.slice(4), ...deutscheTreffer, ...beginn];
      return [...new Map(liste.map((e) => [e.id, e])).values()].slice(0, 8);
    },

    /**
     * Vollständige Suche: lateinische Grund- und gebeugte Formen, deutsche Bedeutungen.
     * "wort" ist die gefundene Schreibweise, "silbe" eine abgetrennte Nachsilbe.
     */
    async suche(eingabe) {
      const la = schluessel(eingabe);
      const { beginn } = lateinisch(la);
      const deutsch = ausDeutsch(normDeutsch(eingabe));
      const treffer = beginn.length || deutsch.some((e) => e.genau) ? { latein: await finde(la), wort: la } : await findeAuch(la);
      return { ...treffer, beginn, deutsch };
    },

    /** Schlägt jedes Wort einzeln nach, in der Reihenfolge der Eingabe. */
    async text(eingabe) {
      const alle = zerlegeText(eingabe);
      const woerter = alle.slice(0, MAX_WOERTER);
      const zeilen = await Promise.all(woerter.map(async (wort) => {
        const fund = await findeAuch(normLatein(wort));
        const deutsch = fund.latein.length ? [] : ausDeutsch(normDeutsch(wort)).filter((e) => e.genau).slice(0, 3);
        const eintraege = await Promise.all(fund.latein.slice(0, 3).map((t) => this.eintrag(t.id)));
        return { eingabe: wort, ...fund, eintraege, deutsch };
      }));
      return { zeilen, wendungen: passendeWendungen(zeilen), weggelassen: alle.length - woerter.length };
    },

    /** Vollständigen Eintrag laden. */
    async eintrag(id) {
      const datei = await lade(`entries/${eintragsdatei(id)}.json`);
      return datei[id];
    },

    aehnliche(eingabe) {
      const la = normLatein(eingabe);
      const de = normDeutsch(eingabe);
      const max = la.length < 4 ? 1 : 2;
      const treffer = new Map();
      const merke = (e, d) => d <= max && d < (treffer.get(e.id) ?? 9) && treffer.set(e.id, d);
      for (const e of eintraege) merke(e, distanz(la, e.norm, max));
      for (const [begriff, liste] of deutsch) {
        const d = distanz(de, begriff, max);
        if (d <= max) for (const [id] of liste) merke(eintraege[id], d);
      }
      return [...treffer].sort(([a, x], [b, y]) => x - y || nachRang(eintraege[a], eintraege[b])).slice(0, 6).map(([id]) => eintraege[id]);
    },
  };
}

/** Wendungen, deren Wörter alle in der Eingabe stehen, auch gebeugt: "gratias egit" passt zu "gratias agere". */
function passendeWendungen(zeilen) {
  const vorhanden = new Set(zeilen.flatMap((z) => [z.wort, ...z.eintraege.flatMap((e) => [e.l, e.sf?.[0]])].filter(Boolean).map(schluessel)));
  const gesucht = zeilen.map((z) => new Set([z.wort, ...z.eintraege.flatMap((e) => [e.l, e.sf?.[0]])].filter(Boolean).map(schluessel)));
  const funde = new Map();
  for (const e of zeilen.flatMap((z) => z.eintraege))
    for (const [la, de] of e.z ?? []) {
      const teile = zerlegeText(la).map(normLatein);
      const enthalten = teile.length > 1 && teile.every((w) => vorhanden.has(w));
      const umfasst = zeilen.length > 1 && gesucht.every((g) => teile.some((w) => g.has(w)));
      if (enthalten || umfasst) funde.set(la, de);
    }
  return [...funde].slice(0, 8);
}

/** Bestimmungen der gesuchten Form: [{ form: "rēgis", als: ["Genitiv Singular"] }] */
export function bestimme(eintrag, eingabe) {
  const q = schluessel(eingabe);
  if (q === schluessel(eintrag.l)) return [];
  const nach = new Map();
  for (const [form, als] of alleFormen(eintrag))
    if (normLatein(form) === q) nach.set(form, (nach.get(form) ?? new Set()).add(als));
  return [...nach].map(([form, als]) => ({ form, als: [...als] }));
}
