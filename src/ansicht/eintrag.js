// Stellt einen Wörterbucheintrag dar.
import { bestimme } from "../dict/suche.js";
import { GENERA, komparativFormen, tabellenVon } from "../dict/formen.js";
import { nomenMitEndung, fallTabelle, verbTabellen } from "../dict/tabellen.js";
import { KLASSEN } from "../latin/conjugate.js";
import { aussprache, lautschrift } from "../latin/pronounce.js";
import { el, tabelle } from "./dom.js";

export const WORTARTEN = {
  noun: "Nomen", verb: "Verb", adj: "Adjektiv", adv: "Adverb", name: "Eigenname", phrase: "Wendung",
  prep: "Präposition", postp: "Postposition", conj: "Konjunktion", pron: "Pronomen", num: "Zahlwort",
  particle: "Partikel", intj: "Ausruf", prefix: "Vorsilbe", suffix: "Nachsilbe", abbrev: "Abkürzung",
};
const UNREGELMAESSIG_ZIEL = { prodesse: "esse" };
const PRONOMEN_ZIEL = {
  ego: "pronomen-person", tu: "pronomen-person", se: "pronomen-person", is: "pronomen-is", hic: "pronomen-hic",
  ille: "pronomen-ille", iste: "pronomen-ille", ipse: "pronomen-ipse", idem: "pronomen-idem", qui: "pronomen-qui",
  quis: "pronomen-quis", unus: "zahlwoerter", duo: "zahlwoerter", tres: "zahlwoerter",
};

/** Abschnitt der Tabellenseite, der zu einem Eintrag passt: [Text, Anker] oder null. */
export function tabellenZiel(e) {
  if (e.f && e.dk) return [`${e.dk}. Deklination`, `deklination-${e.dk}`];
  if (e.v?.unregelmaessig) {
    const u = e.v.unregelmaessig;
    return ["unregelmässiges Verb", `verb-${UNREGELMAESSIG_ZIEL[u] ?? u}`];
  }
  if (e.v?.klasse) return [KLASSEN[e.v.klasse], `konjugation-${e.v.klasse === "d" ? "a" : e.v.klasse}`];
  if (typeof e.tab === "string" && PRONOMEN_ZIEL[e.tab]) return ["Tabelle der Pronomen und Zahlwörter", PRONOMEN_ZIEL[e.tab]];
  if (e.adj?.nurNominativ) return null;
  if (e.adj?.f?.[0].endsWith("a") && e.adj.n[0].endsWith("um")) return ["1. und 2. Deklination", "adjektive-1-2"];
  if (e.adj?.genitiv?.endsWith("is")) return ["3. Deklination", "adjektive-3"];
  return null;
}

const latein = (text) => el("span", { lang: "la" }, text);
const oder = (liste) => liste.flatMap((x, i) => (i ? [" oder ", latein(x)] : [latein(x)]));
const zeile = (name, ...wert) => el("div", {}, el("dt", {}, name), el("dd", {}, ...wert));
const link = ([text, anker]) => el("a", { href: `/tabellen.html#${anker}` }, text);
// Bewegt wird nur, was jemand selbst aufklappt, nicht was schon offen erscheint
function ausklappen(titel, offen, ...inhalt) {
  const tabellen = el("div", { class: "tabellen" }, ...inhalt);
  return el("details", { open: offen }, el("summary", { onclick: () => tabellen.classList.add("aufklappen") }, titel), tabellen);
}

function nomen(e) {
  const zeilen = [];
  if (e.g) zeilen.push(zeile("Genus", e.g.map((g) => GENERA[g]).join(" oder ")));
  if (e.gen) zeilen.push(zeile(e.np ? "Genitiv Plural" : "Genitiv Singular", latein(e.gen)));
  const ziel = tabellenZiel(e);
  if (ziel) zeilen.push(zeile("Deklination", link(ziel)));
  if (e.np) zeilen.push(zeile("Hinweis", "Dieses Wort kommt nur im Plural vor."));
  if (e.indekl) zeilen.push(zeile("Hinweis", "Dieses Wort wird nicht dekliniert, es bleibt in allen Fällen gleich."));
  return { zeilen, tabellen: e.f ? [ausklappen("Alle Fälle", true, tabelle(fallTabelle(nomenMitEndung(e)), `Fälle von ${e.l}`))] : [] };
}

function verb(e) {
  const { v } = e;
  const deponens = v.art === "deponens";
  const t = verbTabellen(v);
  const zeilen = [];
  if (e.sf?.length > 1) zeilen.push(zeile("Stammformen", latein(e.sf.join(", "))));
  const ziel = tabellenZiel(e);
  if (ziel) zeilen.push(zeile("Konjugation", link(ziel)));
  if (deponens) zeilen.push(zeile("Besonderheit", "Deponens: Das Verb hat passive Formen, aber aktive Bedeutung. ", el("a", { href: "/grammatik.html#deponentien" }, "Mehr dazu")));
  else if (v.art === "semi") zeilen.push(zeile("Besonderheit", "Semideponens: Im Perfekt hat das Verb passive Formen, aber aktive Bedeutung. ", el("a", { href: "/grammatik.html#deponentien" }, "Mehr dazu")));
  if (!v.klasse && !v.unregelmaessig) zeilen.push(zeile("Besonderheit", "Dieses Verb kommt fast nur im Perfekt vor. Die Perfektformen haben die Bedeutung der Gegenwart oder eines abgeschlossenen Beginns."));
  if (v.unpersoenlich) zeilen.push(zeile("Besonderheit", "Unpersönliches Verb: Es steht nur in der 3. Person Singular (es …)."));
  if (!deponens && v.art !== "semi" && v.unregelmaessig !== "fieri" && !v.unpersoenlich) {
    if (v.passiv === "voll" && t.passiv.length) zeilen.push(zeile("Passiv", latein(t.passiv[0].zeilen[0][1].replaceAll("|", ""))));
    else if (v.passiv === "dritte") zeilen.push(zeile("Passiv", "Nur unpersönlich, in der 3. Person Singular."));
    else if (v.passiv === "nein" || (v.unregelmaessig && v.unregelmaessig !== "ferre")) zeilen.push(zeile("Passiv", "Dieses Verb bildet kein Passiv."));
    else zeilen.push(zeile("Passiv", "In den Quellen ist nicht angegeben, ob dieses Verb ein Passiv bildet."));
  }
  const baue = (liste, seite) => liste.map((x) => tabelle(x, `${seite}: ${x.titel}`));
  const tabellen = [];
  if (t.aktiv.length) tabellen.push(ausklappen("Alle Formen im Aktiv", true, baue(t.aktiv, "Aktiv")));
  if (t.passiv.length) tabellen.push(ausklappen(deponens ? "Alle Formen" : "Alle Formen im Passiv", deponens, baue(t.passiv, deponens ? "Formen" : "Passiv")));
  if (t.weitere.zeilen.length) tabellen.push(ausklappen("Infinitive, Partizipien und Imperativ", false, tabelle({ ...t.weitere, titel: "" }, "Weitere Formen")));
  return { zeilen, tabellen };
}

function adjektiv(e) {
  const a = e.adj;
  if (a.unveraenderlich) return { zeilen: [zeile("Hinweis", "Dieses Wort wird nicht dekliniert, es bleibt in allen Formen gleich.")], tabellen: [] };
  const nurPlural = a.f[0].endsWith("ae");
  const zeilen = [
    zeile("Maskulinum", oder(a.m)),
    zeile("Femininum", oder(a.f)),
    zeile("Neutrum", oder(a.n)),
  ];
  if (a.genitiv) zeilen.push(zeile(nurPlural ? "Genitiv Plural" : "Genitiv Singular", latein(a.genitiv)));
  const ziel = tabellenZiel(e);
  if (ziel) zeilen.push(zeile("Deklination", link(ziel)));
  if (a.nurNominativ) zeilen.push(zeile("Hinweis", "Dieses Wort kommt fast nur im Nominativ vor."));
  if (nurPlural) zeilen.push(zeile("Hinweis", "Dieses Wort kommt nur im Plural vor."));
  if (a.komparativ) {
    const k = a.komparativ.endsWith("ior") ? komparativFormen(a.komparativ) : null;
    zeilen.push(zeile("Komparativ", latein(k ? `${k.m}, ${k.n}` : a.komparativ)));
  }
  if (a.superlativ) zeilen.push(zeile("Superlativ", latein(a.superlativ)));
  if (a.adverb) zeilen.push(zeile("Adverb", latein(a.adverb)));
  return { zeilen, tabellen: [] };
}

function grammatik(e) {
  if (e.v) return verb(e);
  if (e.a === "noun" || e.a === "name") return nomen(e);
  const teil = e.adj ? adjektiv(e) : { zeilen: [], tabellen: [] };
  if (e.kasus) teil.zeilen.push(zeile("Verlangter Fall", e.kasus.join(" oder ")));
  if (e.modus) teil.zeilen.push(zeile("Modus", e.modus));
  if (e.indekl) teil.zeilen.push(zeile("Hinweis", "Dieses Wort bleibt in allen Fällen gleich."));
  const tabellen = tabellenVon(e);
  if (tabellen) {
    const ziel = tabellenZiel(e);
    if (ziel) teil.zeilen.push(zeile("Übersicht", link(ziel)));
    teil.tabellen.push(ausklappen("Alle Formen", true, tabellen.map((t) => tabelle(t, t.titel || `Formen von ${e.l}`))));
  }
  return teil;
}

function sprechweise(e) {
  if (!e.q || ["prefix", "suffix", "abbrev", "phrase"].includes(e.a) || !/^-?[a-zāēīōūȳ]+(?: [a-zāēīōūȳ]+)*$/i.test(e.l)) return null;
  const wort = e.l.replace(/^-/, "");
  const silben = aussprache(wort).map((w, i) => [i ? " " : "", w.silben.map((s, j) => [j ? "·" : "", j === w.betont && w.silben.length > 1 ? el("strong", {}, s) : s])]);
  const mehrsilbig = aussprache(wort).some((w) => w.silben.length > 1);
  return el("section", {}, el("h3", {}, "Aussprache"), el("dl", {},
    mehrsilbig && zeile("Betonung", el("span", { lang: "la", class: "silben" }, silben.flat(3))),
    zeile("Lautschrift", el("span", { class: "ipa" }, lautschrift(wort)))));
}

const wiki = (sprache, wort, abschnitt) => `https://${sprache}.wiktionary.org/wiki/${encodeURIComponent(wort.replaceAll(" ", "_"))}#${encodeURIComponent(abschnitt)}`;

const MAX_WENDUNGEN = 8;
export const wendungsZeile = ([la, de]) => el("li", {}, el("b", { lang: "la" }, la), el("p", {}, de));

/** Liste, deren Rest sich mit einer Taste anzeigen lässt. */
export function kurzeListe(klasse, liste, zeilenAnsicht, anzahl) {
  const rest = liste.slice(anzahl);
  const mehr = rest.length > 0 && el("button", { type: "button", class: "zweitrangig", onclick: () => {
    const zeilen = rest.map(zeilenAnsicht);
    mehr.replaceWith(el("ul", { class: `${klasse} aufklappen` }, zeilen));
    const ziel = zeilen[0].querySelector("a") ?? zeilen[0];
    if (ziel === zeilen[0]) ziel.tabIndex = -1;
    ziel.focus();
  } }, `${rest.length} weitere anzeigen`);
  return [el("ul", { class: klasse }, liste.slice(0, anzahl).map(zeilenAnsicht)), mehr];
}

const GLIEDERUNG = /(?<!no\.\s?)(?<=^|[\s–])((?:[IVX]+|[A-H]|\d{1,2}|[a-z]|[α-ω])\)\s*)$/;

/** Artikeltext mit <i> (Deutsch) und <b> (Stichwörter), ein Absatz je Gliederungspunkt. */
export function artikelText(html) {
  const absaetze = [[]];
  let art = null;
  for (const stueck of html.split(/(<\/?[ib]>)/)) {
    const marke = /^<(\/?)([ib])>$/.exec(stueck);
    if (marke) art = marke[1] ? null : marke[2];
    else if (art) absaetze.at(-1).push(art === "b" ? el("b", { lang: "la" }, stueck) : el("span", { class: "deutsch" }, stueck));
    else if (stueck) {
      const punkt = GLIEDERUNG.exec(stueck);
      absaetze.at(-1).push(punkt ? stueck.slice(0, punkt.index) : stueck);
      if (punkt) absaetze.push([punkt[1]]);
    }
  }
  return absaetze.map((a) => el("p", {}, a));
}

function georges(e) {
  if (!e.x) return null;
  const adresse = `http://www.zeno.org/Georges-1913/A/${encodeURIComponent(e.gl.normalize("NFD").replace(/\p{M}/gu, ""))}`;
  return el("section", {}, ausklappen("Ganzer Artikel im Georges (1913)", false, el("div", { class: "artikel" }, e.x.map((html) => el("div", {}, artikelText(html))), el("p", {}, el("a", { href: adresse }, "Artikel auf zeno.org ansehen")))));
}

/** @param {string} [eingabe] gesuchtes Wort, um eine gebeugte Form zu erklären */
export function eintragAnsicht(e, eingabe = "") {
  const g = grammatik(e);
  const funde = eingabe ? bestimme(e, eingabe) : [];
  const quellen = [];
  if (e.x) quellen.push("Georges 1913");
  if (e.w) quellen.push(el("a", { href: wiki("de", e.w, `${e.w} (Latein)`) }, "deutsches Wiktionary"));
  if (e.en) quellen.push(el("a", { href: wiki("en", e.en, "Latin") }, e.w || e.x ? "englisches Wiktionary (Formen)" : "englisches Wiktionary (Formen, Übersetzung ergänzt)"));
  return el(
    "article",
    { class: "eintrag" },
    el("header", {},
      el("h2", { lang: "la" }, e.l),
      el("p", { class: "wortart" }, [WORTARTEN[e.a] ?? "Wort", ...(e.g ?? []).map((x) => GENERA[x])].join(", ")),
      funde.map(({ form, als }) => el("p", { class: "fund" }, el("b", { lang: "la" }, form), " ist hier: ", als.slice(0, 6).join("; "), als.length > 6 ? " und weitere" : ""))),
    el("section", {}, el("h3", {}, e.b.length > 1 ? "Bedeutungen" : "Bedeutung"),
      e.b.length > 1 ? el("ol", {}, e.b.map(bedeutung)) : el("p", {}, ...(e.s ? ["siehe ", el("a", { href: `/?q=${encodeURIComponent(e.s)}`, lang: "la" }, e.s)] : inhaltVon(e.b[0])))),
    e.z ? el("section", {}, el("h3", {}, "Wendungen"), kurzeListe("wendungen", e.z, wendungsZeile, MAX_WENDUNGEN)) : null,
    sprechweise(e),
    (g.zeilen.length || g.tabellen.length) ? el("section", {}, el("h3", {}, "Grammatik"), g.zeilen.length ? el("dl", {}, g.zeilen) : null, g.tabellen) : null,
    georges(e),
    quellen.length ? el("p", { class: "quelle" }, "Quelle: ", quellen.flatMap((q, i) => (i ? [", ", q] : [q]))) : null,
  );
}
const inhaltVon = (b) => [b.e ? el("span", { class: "etikett" }, `${b.e}: `) : null, b.t];
const bedeutung = (b) => el("li", {}, ...inhaltVon(b));

/** Kurzer Treffer in einer Liste. */
export function trefferZeile(t) {
  return el("li", {}, el("a", { href: `/?q=${encodeURIComponent(t.l)}` }, el("b", { lang: "la" }, t.l), " ", el("span", { class: "wortart" }, WORTARTEN[t.a] ?? "")), el("p", {}, t.kurz));
}

/** Ein Wort eines nachgeschlagenen Satzes mit seinen besten Treffern. */
export function wortAnsicht(z) {
  const treffer = z.eintraege.map((e) => {
    const als = bestimme(e, z.wort).flatMap((f) => f.als);
    return el("li", {},
      el("a", { href: `/?q=${encodeURIComponent(e.l)}` }, el("b", { lang: "la" }, e.l)), " ", el("span", { class: "wortart" }, WORTARTEN[e.a] ?? ""),
      el("p", {}, e.b.slice(0, 3).map((b) => b.t).join("; ")),
      als.length ? el("p", { class: "form" }, als.slice(0, 3).join("; "), als.length > 3 ? " und weitere" : "") : null);
  });
  return el("section", { class: "wort" },
    el("h3", { lang: "la" }, z.eingabe),
    z.silbe && el("p", { class: "form" }, ...silbenText(z)),
    treffer.length || z.deutsch.length
      ? el("ul", { class: "treffer" }, treffer.length ? treffer : z.deutsch.map(trefferZeile))
      : el("p", {}, "Nicht gefunden. Nachschlagen bei ", ...onlineLinks(z.eingabe).flatMap((a, i) => (i ? [", ", a] : [a])), "."));
}

export const silbenText = (z) => ["Die angehängte Silbe ", el("b", { lang: "la" }, z.silbe), z.silbe === "-ne" ? " zeigt eine Frage an." : ` bedeutet „${z.bedeutung}“.`];

/** Links mit eingesetztem Wort. Erst beim Anklicken geht eine Anfrage hinaus. */
export function onlineLinks(wort) {
  const w = encodeURIComponent(wort.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase());
  return [
    ["Frag Caesar", `https://www.frag-caesar.de/lateinwoerterbuch/${w}-uebersetzung.html`],
    ["PONS", `https://de.pons.com/%C3%BCbersetzung/latein-deutsch/${w}`],
    ["englisches Wiktionary", `https://en.wiktionary.org/wiki/${w}#Latin`],
  ].map(([name, href]) => el("a", { href, rel: "noreferrer" }, name));
}
