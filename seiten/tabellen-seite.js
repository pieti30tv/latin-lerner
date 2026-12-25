// Inhalt der Seite "Tabellen", beim Build aus denselben Modulen erzeugt wie die Wörterbucheinträge.
import { fallTabelle, verbTabellen } from "../src/dict/tabellen.js";
import { dekliniere, dekliniereAdjektiv, PRONOMEN } from "../src/latin/decline.js";
import { sicher, tabelleHtml } from "./tabelle-html.js";

const nomen = (wort, genus, typ, stamm, nominativ) => fallTabelle(dekliniere(typ, stamm, nominativ), `${wort} (${genus})`);
const paar = (...t) => `<div class="tabellen">${t.map((x) => tabelleHtml(x)).join("\n")}</div>`;

const adjektiv = (formen, titel) => {
  const d = dekliniereAdjektiv(formen);
  return ["singular", "plural"].map((zahl) => ({
    titel: `${titel}, ${zahl === "singular" ? "Singular" : "Plural"}`,
    spalten: ["Maskulinum", "Femininum", "Neutrum"],
    zeilen: fallTabelle(d.m).zeilen.map(([fall], i) => [fall, d.m[zahl][i], d.f[zahl][i], d.n[zahl][i]]),
  }));
};

function verb(v) {
  const t = verbTabellen(v);
  const teil = (titel, liste) => (liste.length ? `<h4>${titel}</h4>${paar(...liste)}` : "");
  return `${teil("Aktiv", t.aktiv)}${teil("Passiv", t.passiv)}<h4>Weitere Formen</h4>${paar({ ...t.weitere, titel: "" })}`;
}
const unregelmaessig = (schluessel, passiv) => {
  const t = verbTabellen({ unregelmaessig: schluessel, ...(passiv && { passiv }) });
  return `${paar(...t.aktiv)}${t.passiv.length ? `<h4>Passiv</h4>${paar(...t.passiv)}` : ""}<h4>Weitere Formen</h4>${paar({ ...t.weitere, titel: "" })}`;
};
const pronomen = (schluessel) => paar(...PRONOMEN[schluessel]);

export const GRUPPEN = [
  {
    id: "nomen", titel: "Nomen",
    text: "Die Deklination erkennst du am Genitiv Singular. Er steht deshalb bei jedem Nomen im Wörterbuch.",
    teile: [
      { id: "deklination-1", titel: "1. Deklination (a-Deklination)", text: "Genitiv auf -ae. Fast alle Wörter sind Feminina.", html: () => paar(nomen("puella, das Mädchen", "Femininum", "a", "puell")) },
      { id: "deklination-2", titel: "2. Deklination (o-Deklination)", text: "Genitiv auf -ī. Wörter auf -us und -er sind meist Maskulina, Wörter auf -um sind Neutra.", html: () => paar(nomen("dominus, der Herr", "Maskulinum", "o", "domin"), nomen("ager, der Acker", "Maskulinum", "oEr", "agr", "ager"), nomen("bellum, der Krieg", "Neutrum", "oN", "bell")) },
      { id: "deklination-3", titel: "3. Deklination", text: "Genitiv auf -is. Den Stamm sieht man erst im Genitiv: rēx, rēg-is. Einige Wörter haben im Genitiv Plural -ium statt -um, die sogenannten i-Stämme und gemischten Stämme.", html: () => paar(nomen("rēx, der König", "Maskulinum", "k", "rēg", "rēx"), nomen("corpus, der Körper", "Neutrum", "kN", "corpor", "corpus"), nomen("urbs, die Stadt", "Femininum, gemischter Stamm", "misch", "urb", "urbs"), nomen("turris, der Turm", "Femininum, i-Stamm", "i", "turr"), nomen("mare, das Meer", "Neutrum, i-Stamm", "iN", "mar", "mar|e")) },
      { id: "deklination-4", titel: "4. Deklination (u-Deklination)", text: "Genitiv auf -ūs. Wörter auf -us sind meist Maskulina. Wichtige Ausnahme: manus, die Hand, ist ein Femininum.", html: () => paar(nomen("frūctus, die Frucht", "Maskulinum", "u", "frūct"), nomen("cornū, das Horn", "Neutrum", "uN", "corn")) },
      { id: "deklination-5", titel: "5. Deklination (e-Deklination)", text: "Genitiv auf -eī oder -ēī. Fast alle Wörter sind Feminina; diēs, der Tag, ist meist ein Maskulinum.", html: () => paar(nomen("rēs, die Sache", "Femininum", "e", "r"), nomen("diēs, der Tag", "Maskulinum", "e", "di")) },
    ],
  },
  {
    id: "adjektive", titel: "Adjektive",
    text: "Adjektive richten sich in Fall, Zahl und Genus nach ihrem Nomen.",
    teile: [
      { id: "adjektive-1-2", titel: "Adjektive der 1. und 2. Deklination", text: "Sie enden auf -us oder -er, -a, -um.", html: () => paar(...adjektiv({ m: "bon|us", f: "bona", n: "bonum" }, "bonus, gut"), ...adjektiv({ m: "pulcher", f: "pulchra", n: "pulchrum" }, "pulcher, schön")) },
      { id: "adjektive-3", titel: "Adjektive der 3. Deklination", text: "Es gibt sie mit drei, zwei oder nur einer Form im Nominativ. Der Ablativ Singular endet auf -ī.", html: () => paar(...adjektiv({ m: "ācer", f: "ācris", n: "ācre" }, "ācer, scharf (drei Formen)"), ...adjektiv({ m: "fortis", f: "fortis", n: "forte" }, "fortis, tapfer (zwei Formen)"), ...adjektiv({ m: "ingēns", f: "ingēns", n: "ingēns", genitiv: "ingentis" }, "ingēns, riesig (eine Form)")) },
      {
        id: "steigerung", titel: "Steigerung", text: "Der Komparativ endet auf -ior und -ius, der Superlativ auf -issimus. Wörter auf -er bilden den Superlativ mit -rimus.",
        html: () => paar(
          { titel: "Regelmässig", spalten: ["Positiv", "Komparativ", "Superlativ"], zeilen: [["lang", "long|us", "long|ior, long|ius", "long|issimus"], ["tapfer", "fort|is", "fort|ior, fort|ius", "fort|issimus"], ["schön", "pulcher", "pulchr|ior, pulchr|ius", "pulcher|rimus"], ["leicht", "facil|is", "facil|ior, facil|ius", "facil|limus"]] },
          { titel: "Unregelmässig", spalten: ["Positiv", "Komparativ", "Superlativ"], zeilen: [["gut", "bonus", "melior, melius", "optimus"], ["schlecht", "malus", "peior, peius", "pessimus"], ["gross", "magnus", "maior, maius", "maximus"], ["klein", "parvus", "minor, minus", "minimus"], ["viel", "multus", "plūs", "plūrimus"], ["viele", "multī", "plūrēs, plūra", "plūrimī"]] },
          ...adjektiv({ m: "longior", f: "longior", n: "longius" }, "longior, länger"),
        ),
      },
    ],
  },
  {
    id: "pronomen", titel: "Pronomen und Zahlwörter",
    text: "Die Genitive auf -īus oder -ius und die Dative auf -ī kommen bei fast allen Pronomen vor.",
    teile: [
      { id: "pronomen-person", titel: "Personalpronomen: ich, du, sich", html: () => paar(...PRONOMEN.ego, ...PRONOMEN.tu, ...PRONOMEN.se) },
      { id: "pronomen-is", titel: "is, ea, id: er, sie, es; dieser", html: () => pronomen("is") },
      { id: "pronomen-hic", titel: "hic, haec, hoc: dieser hier", html: () => pronomen("hic") },
      { id: "pronomen-ille", titel: "ille, illa, illud: jener", text: "Genauso geht iste, ista, istud: der da.", html: () => pronomen("ille") },
      { id: "pronomen-ipse", titel: "ipse, ipsa, ipsum: selbst", html: () => pronomen("ipse") },
      { id: "pronomen-idem", titel: "īdem, eadem, idem: derselbe", html: () => pronomen("idem") },
      { id: "pronomen-qui", titel: "quī, quae, quod: der, welcher", html: () => pronomen("qui") },
      { id: "pronomen-quis", titel: "quis, quid: wer, was", html: () => pronomen("quis") },
      { id: "zahlwoerter", titel: "Eins, zwei, drei", text: "Von den Grundzahlen bis hundert werden nur diese drei dekliniert.", html: () => paar(...PRONOMEN.unus.map((t) => ({ ...t, titel: "ūnus, eins" })), ...PRONOMEN.duo.map((t) => ({ ...t, titel: "duo, zwei" })), ...PRONOMEN.tres.map((t) => ({ ...t, titel: "trēs, drei" }))) },
    ],
  },
  {
    id: "verben", titel: "Verben",
    text: "Die Konjugation erkennst du am Infinitiv. Vom Perfekt an haben alle Verben dieselben Endungen.",
    teile: [
      { id: "konjugation-a", titel: "a-Konjugation: amāre, lieben", text: "Infinitiv auf -āre.", html: () => verb({ klasse: "a", praesens: "am", perfekt: "amāv", supin: "amāt", passiv: "voll" }) },
      { id: "konjugation-e", titel: "e-Konjugation: monēre, mahnen", text: "Infinitiv auf -ēre.", html: () => verb({ klasse: "e", praesens: "mon", perfekt: "monu", supin: "monit", passiv: "voll" }) },
      { id: "konjugation-i", titel: "i-Konjugation: audīre, hören", text: "Infinitiv auf -īre.", html: () => verb({ klasse: "i", praesens: "aud", perfekt: "audīv", supin: "audīt", passiv: "voll" }) },
      { id: "konjugation-k", titel: "Konsonantische Konjugation: regere, lenken", text: "Infinitiv auf -ere mit kurzem e.", html: () => verb({ klasse: "k", praesens: "reg", perfekt: "rēx", supin: "rēct", passiv: "voll" }) },
      { id: "konjugation-g", titel: "Gemischte Konjugation: capere, fangen", text: "Infinitiv auf -ere, aber die 1. Person endet auf -iō. In manchen Lehrbüchern heisst sie kurzvokalische i-Konjugation.", html: () => verb({ klasse: "g", praesens: "cap", perfekt: "cēp", supin: "capt", passiv: "voll" }) },
    ],
  },
  {
    id: "unregelmaessig", titel: "Unregelmässige Verben",
    text: "Unregelmässig ist nur der Präsensstamm. Die Perfektformen folgen den normalen Regeln.",
    teile: [
      ["esse", "esse, sein"], ["posse", "posse, können"], ["ire", "īre, gehen"], ["ferre", "ferre, tragen", "voll"],
      ["velle", "velle, wollen"], ["nolle", "nōlle, nicht wollen"], ["malle", "mālle, lieber wollen"], ["fieri", "fierī, werden, gemacht werden"],
    ].map(([schluessel, titel, passiv]) => ({ id: `verb-${schluessel}`, titel, html: () => unregelmaessig(schluessel, passiv) })),
  },
];

const gross = new Set(["verben", "unregelmaessig"]);

export function tabellenSeite() {
  const inhalt = GRUPPEN.map((g) => `<li><a href="#${g.id}">${sicher(g.titel)}</a><ul>${g.teile.map((t) => `<li><a href="#${t.id}">${sicher(t.titel)}</a></li>`).join("")}</ul></li>`).join("\n");
  const abschnitte = GRUPPEN.map((g) => `<section>
<h2 id="${g.id}">${sicher(g.titel)}</h2>
<p>${sicher(g.text)}</p>
${g.teile.map((t) => `<section class="thema${gross.has(g.id) ? " verbthema" : ""}"><h3 id="${t.id}">${sicher(t.titel)}</h3>${t.text ? `<p>${sicher(t.text)}</p>` : ""}${t.html()}</section>`).join("\n")}
</section>`).join("\n");
  return `<nav class="inhalt" aria-label="Inhalt"><h2>Inhalt</h2><ul>${inhalt}</ul></nav>\n<div class="abschnitte">${abschnitte}</div>`;
}
