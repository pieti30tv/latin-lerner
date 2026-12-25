// Georges 1913: liest Kopf, Bedeutungen, Wendungen und Ableitungen aus den ausgezeichneten Artikeln.
// Im Artikel ist Deutsch kursiv (<i>), Latein normal und jedes Stichwort fett (<b>) gesetzt.
import { normLatein } from "../../src/latin/normalize.js";
import { saubern } from "./quelle-en.js";

const L = "a-zA-ZāēīōūȳĀĒĪŌŪȲäöüëï";
const VOKAL = "aeiouyāēīōūȳ";

const ABKUERZUNGEN = [
  ["m. obj.", "mit objektivem"], ["m. subj.", "mit subjektivem"], ["mit folg.", "mit folgendem"], ["m. folg.", "mit folgendem"], ["im allg.", "im Allgemeinen"],
  ["u. dgl.", "und dergleichen"], ["u.a.", "und andere"], ["u. a.", "und andere"], ["u. ä.", "und ähnlich"], ["d.i.", "das ist"], ["d. i.", "das ist"], ["d.h.", "das heisst"], ["z.B.", "zum Beispiel"],
  ["a. E.", "am Ende"], ["v. Pers.", "von Personen"], ["v. Lebl.", "von Leblosem"], ["m. Ang.", "mit Angabe"], ["im Ggstz.", "im Gegensatz"], ["m. bl.", "mit blossem"],
  ["eig.", "eigentlich"], ["übtr.", "übertragen"], ["insbes.", "insbesondere"], ["bes.", "besonders"], ["dah.", "daher"], ["gew.", "gewöhnlich"], ["gewöhnl.", "gewöhnlich"],
  ["poet.", "poetisch"], ["meton.", "metonymisch"], ["prägn.", "prägnant"], ["subst.", "substantivisch"], ["konkr.", "konkret"], ["abstr.", "abstrakt"], ["absol.", "absolut"], ["spätlat.", "spätlateinisch"],
  ["jmd.", "jemand"], ["jmdm.", "jemandem"], ["jmdn.", "jemanden"], ["jmds.", "jemandes"], ["etw.", "etwas"], ["u.", "und"], ["od.", "oder"], ["bl.", "bloss"], ["gleichs.", "gleichsam"],
  ["Ggstz.", "Gegensatz"], ["griech.", "griechisch"], ["röm.", "römisch"], ["lat.", "lateinisch"], ["personif.", "personifiziert"], ["v.", "von"], ["m.", "mit"], ["b.", "bei"], ["vgl.", "vergleiche"], ["Vgl.", "Vergleiche"], ["s.", "siehe"],
  ["Kompar.", "Komparativ"], ["Superl.", "Superlativ"], ["Akk.", "Akkusativ"], ["Abl.", "Ablativ"], ["Genet.", "Genitiv"], ["Dat.", "Dativ"], ["Plur.", "Plural"], ["Sing.", "Singular"], ["Infin.", "Infinitiv"], ["Konj.", "Konjunktiv"], ["Pers.", "Person"], ["Nbf.", "Nebenform"], ["Dav.", "Davon"], ["scherzh.", "scherzhaft"], ["scherzw.", "scherzweise"], ["bildl.", "bildlich"], ["milit.", "militärisch"], ["jurist.", "juristisch"], ["sprichw.", "sprichwörtlich"], ["vorzugsw.", "vorzugsweise"], ["urspr.", "ursprünglich"], ["verb.", "verbunden"], ["gen.", "genannt"], ["übh.", "überhaupt"], ["entspr.", "entsprechend"],
];
const LANG = new Map(ABKUERZUNGEN);
const AB_RE = new RegExp(`(?<![${L}.])(?:${[...LANG.keys()].sort((a, b) => b.length - a.length).map((k) => k.replace(/\./g, "\\.").replace(/ /g, "\\s")).join("|")})`, "g");
const LATEIN_AB = { alqd: "aliquid", alqm: "aliquem", alqam: "aliquam", alqa: "aliqua", alqo: "aliquo", alqā: "aliquā", alqos: "aliquos", alqas: "aliquas", alci: "alicui", alcis: "alicuius", alcjs: "alicuius", alqs: "aliquis", alqui: "aliqui" };

export const ausschreiben = (deutsch) => deutsch.replace(AB_RE, (x) => LANG.get(x.replace(/\s/g, " ")));
const lateinAus = (latein) => latein.replace(/(?<!\p{L})alq?[a-zā]{1,3}(?!\p{L})/gu, (x) => LATEIN_AB[x] ?? x);

/** "<b>x</b>, a <i>y</i>" → [["b", "x"], ["t", ", a "], ["i", "y"]] */
export function zerlege(html) {
  const teile = [];
  let art = "t";
  for (const stueck of html.replace(/<\/?p>/g, " ").split(/(<\/?[ib]>)/)) {
    const marke = /^<(\/?)([ib])>$/.exec(stueck);
    if (marke) art = marke[1] ? "t" : marke[2];
    else if (stueck) teile.push([art, stueck]);
  }
  return teile;
}

/** Artikel mit ausgeschriebenen Abkürzungen, weiterhin nur mit <i> und <b>. */
export const artikel = (html) => {
  const teile = zerlege(html).map(([art, s]) => (art === "i" ? `<i>${ausschreiben(s)}</i>` : art === "b" ? `<b>${s}</b>` : lateinAus(s)));
  return teile.join("").replace(/<\/i>(\s*)<i>/g, "$1").replace(/\s+/g, " ").trim();
};

/** Endungsangabe an das Stichwort setzen: semen + inis → seminis, ob-ses + sidis → obsidis */
export function ergaenze(wort, endung) {
  const e = endung.replace(/^-/, "");
  const anfang = normLatein(e[0]);
  const flach = [...wort].map((x) => normLatein(x) || x).join("");
  let schnitt = -1;
  if (/[aeiouy]/.test(anfang) && !/^[iu][aeou]/.test(normLatein(e))) {
    const m = /(?:ae|oe|au|[aeiouy])[^aeiouy]*$/.exec(flach);
    if (m) schnitt = m.index;
  } else for (let i = flach.length - 2; i >= 0; i--) if (flach[i] === anfang && /[aeiouylr]/.test(flach[i + 1])) { schnitt = i; break; }
  return schnitt < 0 ? null : wort.slice(0, schnitt) + e;
}

const F = `[${L}-]`;
const KLASSE = { āre: "a", ēre: "e", ere: "k", īre: "i", ire: "i", ārī: "a", ērī: "e", ī: "k", īrī: "i" };

/** Wortart und Formenangaben aus dem Text direkt nach dem Stichwort. */
export function kopf(wort, rest) {
  const eigen = /^\p{Lu}/u.test(wort);
  const t = rest.replace(/^[\s,]*(?:\([^)]*\))?[\s,]*/, "").replace(/\([^)]*\)/g, "").replace(/\s+/g, " ").replace(/ ,/g, ",").slice(0, 160);
  let m;
  if ((m = new RegExp(`^(${F}*[aā]), (${F}*um)(?![${L}])`).exec(t))) {
    const voll = (e) => (e === "a" || e === "um") ? (/us$/.test(wort) ? wort.slice(0, -2) + e : /er$/.test(wort) ? wort + e : null) : ergaenze(wort, e);
    const f = voll(m[1]), n = voll(m[2]);
    return f && n ? { art: "adj", adj: { m: [wort], f: [f], n: [n] } } : { art: "adj" };
  }
  if (/^e(?![\p{L}])/u.test(t) && /is$/.test(wort)) return { art: "adj", adj: { m: [wort], f: [wort], n: [wort.slice(0, -2) + "e"] } };
  // Zwischen Genitiv und Genus stehen manchmal einzelne Formen: "partis, Akk. partim u. partem, f."
  if ((m = new RegExp(`^(${F}*(?:[iī]s|ī|ae|[uū]s|um|ōs|ēs|ei|i))(?![${L}])[^:;\\d]{0,60}?[,.]? ?(?<![${L}])(masc|fem|neutr|[mfnc])\\.(?: u\\. ([mfn])\\.)?`).exec(t)) && !/\bI\)/.test(m[0]))
    return { art: eigen ? "name" : "noun", endung: m[1], genus: [...new Set([m[2], m[3]].filter(Boolean).flatMap((g) => (g === "c" ? ["m", "f"] : [g[0]])))] };
  if ((m = /^([mfn])\. /.exec(t))) return { art: eigen ? "name" : "noun", genus: [m[1]] };
  const oder = `(?: (?:u|od)\\. ${F}+)?`;
  if (/or$/.test(wort) && (m = new RegExp(`^(?:(${F}+)us sum${oder}, )?${F}*?(ārī|ērī|īrī|ī)(?![${L}])`).exec(t))) return { art: "verb", verb: { deponens: true, supin: m[1], klasse: KLASSE[m[2]] } };
  if (/[oō]$/.test(wort) && (m = new RegExp(`^(?:(${F}+ī)${oder}, )?(?:(${F}+)um${oder}, )?(?!fer|es)${F}*?(āre|ēre|ere|īre|ire)(?![${L}])`).exec(t))) return { art: "verb", verb: { perfekt: m[1]?.slice(0, -1), supin: m[2], klasse: /e[oō]$/.test(wort) && KLASSE[m[3]] === "k" ? "e" : KLASSE[m[3]] } };
  if (/(?:[oōīi]|or|t|m)$/.test(wort) && /^[^:;\d]{0,60}?(?:re|rī|sse|sequī|gredī)(?!\p{L})/u.test(t)) return { art: "verb" };
  const w = /(?<!\p{L})(Adv|Praep|Präp|Coni|Conj|Konj|Interi|Interj|Numer|Pron|PAdi|Partic|Adi|Indecl|indecl)(?!\p{Ll}{3})/u.exec(t.slice(0, 90))?.[1];
  const art = { Adv: "adv", Praep: "prep", Präp: "prep", Coni: "conj", Conj: "conj", Konj: "conj", Interi: "intj", Interj: "intj", Numer: "num", Pron: "pron" }[w];
  if (art) return { art };
  if ((m = new RegExp(`^(${F}*[iī]s)(?![${L}])`).exec(t))) {
    const g = ergaenze(wort, m[1]);
    return { art: "adj", ...(g && { adj: { m: [wort], f: [wort], n: [wort], genitiv: g } }) };
  }
  return { art: eigen ? "name" : w ? "adj" : "x" };
}

const ETIKETT = /^(?:(eigentlich|übertragen|metonymisch|poetisch|bildlich|im Allgemeinen|insbesondere|besonders|konkret|abstrakt|prägnant|substantivisch|persönlich|passiv|aktiv|daher|absolut|und|oder|nun|dann aber|zunächst|transitiv|intransitiv|militärisch|juristisch|scherzhaft|sprichwörtlich|personifiziert|vorzugsweise|zugleich|ferner|bisweilen|häufig|gewöhnlich|wie|griechisch|arch\.|altind\.|überhaupt|subjektiv|objektiv|von Personen|von Leblosem|von Sachen|im Raume|im Singular|im Plural|im engern Sinne|im weitern Sinne|im weiteren Sinne|im engeren Sinne|als Substantiv|attribut\.|viell\.)(?:[\s,:=]+|$))/;
const ZEIGEN = new Set(["übertragen", "metonymisch", "poetisch", "bildlich", "militärisch", "juristisch", "scherzhaft", "sprichwörtlich"]);
const LEER = /^(?:zu|aus|von|bei|in|im|mit|der|die|das|den|dem|ein|eine|siehe|vergleiche|statt|für|Nebenform|Komparativ|Superlativ|Plural|Singular|Genitiv|Dativ|Akkusativ|Ablativ|Handschriften|griechisch|Spätere?|Eccl|Dichter|Komiker|Davon|Adverb|ebenso|desgleichen|passim|Person|Personen|Gegensatz|Leblosem|Sachen)$/i;

function saubereBedeutung(roh) {
  let t = ausschreiben(roh.replace(/\s+/g, " ").trim()).replace(/\([^)]*\)/g, " ").replace(/^[^(]*\)/, " ").replace(/\(.*$/, " ").replace(/\s+/g, " ").replace(/ ([,;:.])/g, "$1");
  t = t.replace(/,? (?:nur )?(?:\S+ )?ohne Beleg.*$/, "");
  if (/^(?:An vielen Stellen )?(?:falsche|schlechte|unsichere|abweichende) Lesart|Hdschrn|^ohne Beleg/.test(t)) return null;
  const etikett = [];
  for (let m; (t = t.replace(/^[\s,:;=.–-]+/, "")) && (m = ETIKETT.exec(t)); ) {
    if (ZEIGEN.has(m[1])) etikett.push(m[1]);
    t = t.slice(m[0].length);
  }
  t = t.replace(/ Gegensatz\b.*$/, "").replace(/^(?:verwandt mit|zsgzg\.|zsgz\.|zusammengez|Nebenform|Aktive Nebenform|Parag\.|abweichende Lesart|kontr\.).*$/i, "").replace(/viell\./g, "vielleicht").replace(/zuw\./g, "zuweilen").replace(/[\s,:;=–-]+$/, "").replace(/(?:[\s,]+(?:und|oder|mit|von|bei|insbesondere|besonders|übertragen))+$/, "").trim();
  if (t.length < 3 || LEER.test(t) || /^(?:mit|von|bei|siehe|vergleiche|nur|so auch|vielleicht|zur|als)\s(?:folgendem|\S+\.|und|dem? \S+$|siehe)/i.test(t) || !/\p{L}{3}/u.test(t)) return null;
  if (t.length > 170) t = t.slice(0, 170).replace(/[,;\s][^,;]*$/, "") + " …";
  return etikett.length ? { e: [...new Set(etikett)].join(", "), t } : { t };
}

const MARKE = /(?:^|[\s–/])(?:([IVX]+)|([A-H])|(\d{1,2})|([a-z])|([α-ω]))\)\s*$/;

/** Kursive Stellen direkt nach dem Kopf oder einer Gliederungsnummer sind Bedeutungen. */
function bedeutungen(teile) {
  const funde = [];
  let offen = true, stufe = 0, tiefe = 0, text = "";
  const schliesse = () => {
    const b = text && saubereBedeutung(text);
    if (b) funde.push({ ...b, stufe });
    text = "";
  };
  for (const [art, s] of teile) {
    const vorher = tiefe;
    for (const z of s) tiefe = Math.max(0, tiefe + (z === "(" ? 1 : z === ")" ? -1 : 0));
    if (art === "i") {
      const nach = vorher ? (tiefe ? "" : s.slice(s.lastIndexOf(")") + 1)) : s;
      if (offen && nach) text += (text ? " " : "") + nach;
      continue;
    }
    if (vorher && tiefe) continue;
    const m = art === "t" && MARKE.exec(s);
    if (m) {
      schliesse();
      stufe = m.slice(1).findIndex(Boolean) + 1;
      offen = true;
    } else if (/^[\s,;:=–.)(]*$/.test(s)) text += text && /=/.test(s) ? " = " : "";
    else if (funde.length || text) {
      schliesse();
      if (funde.length) offen = false;
    } else if (/[:;–]/.test(s) && /\p{L}{3}.*[:;–]/u.test(s)) offen = false;
  }
  if (offen) schliesse();
  const klar = funde.filter((f) => !/^zur Bezeichnung/.test(f.t));
  const einmalig = [...new Map((klar.length ? klar : funde).map((f) => [f.t.toLowerCase(), f])).values()];
  const wahl = new Set([...einmalig].sort((a, b) => a.stufe - b.stufe).slice(0, 6));
  return einmalig.filter((f) => wahl.has(f)).map(({ e, t }) => (e ? { e, t } : { t }));
}

const KEINE_UEBERSETZUNG = /^(?:mit|von|bei|siehe|vergleiche|und|oder|nach|aus|auch|wie|statt|absolut|ebenso|häufig|selten|klassisch|nachaug|Komiker|Spät|Dicht|zum Beispiel|das heisst|das ist|Gegensatz|im Gegensatz|besonders|insbesondere|Passiv|Partizip|Genitiv|Dativ|Akkusativ|Ablativ|Infinitiv|Plural|Singular|verbunden|substantivisch|übertragen|eigentlich|in den|in der bekannten|als|so|dann|daher|ohne|dagegen|parallel|unpersönlich|personifiziert|metonymisch|poetisch|Handschr)(?:$|[\s,.:](?!\S+ \S+ \S+))/i;

/** Lateinisches Stück aus mehreren Wörtern mit direkt folgender kursiver Übersetzung. */
function wendungen(teile, grundform, staemme) {
  const funde = new Map();
  let tiefe = 0;
  for (const [i, [art, s]] of teile.entries()) {
    const vorher = tiefe;
    for (const z of s) tiefe = Math.max(0, tiefe + (z === "(" ? 1 : z === ")" ? -1 : 0));
    if (art !== "t" || tiefe || !/[,=]\s*$/.test(s) || teile[i + 1]?.[0] !== "i") continue;
    if (vorher && !s.includes(")")) continue;
    let la = s.replace(/[\s,=]+$/, "").split(/[:;–—()/]|\.\.\.|(?<=\s|^)\p{L}{1,3}\)/u).at(-1).trim();
    // Angabe des Autors vor der nächsten Wendung: "Cic., mandare terrae"
    la = la.split(/\p{Lu}[\p{L}]*\.(?:\s\p{L}+\.?)?,?\s/u).at(-1);
    la = lateinAus(la).replace(/(?<!\p{L})(\p{Ll}{1,3})\.(?=\s)/gu, (x, a) => (normLatein(grundform).startsWith(normLatein(a)) ? grundform : x)).trim();
    const istVerb = staemme.verb;
    let mitWort = normLatein(la).split(/[^a-z]+/).some((w) => staemme.liste.some((x) => w.startsWith(x)));
    if (!/\s/.test(la) || la.split(/\s+/).length > 10 || !/^\p{L}[\p{L}\s,?!]*$/u.test(la) || /(?<!\p{L})(?:Adv|Genet|Dat|Acc|Abl|Plur|Compar|Superl)(?!\p{L})/.test(la)) continue;
    let de = "";
    for (let j = i + 1; j < teile.length && (teile[j][0] === "i" || /^\s*$/.test(teile[j][1])); j++) de += teile[j][1];
    de = ausschreiben(de).replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").replace(/ ([,;:.])/g, "$1").replace(/^[\s,=:]+|[\s,=:;(–]+$/g, "");
    // Bei Verben lässt der Georges das Stichwort weg: "captivos sub curribus, im Triumph aufführen"
    if (!mitWort && istVerb && /(?:en|ern|eln|tun|sein)$/.test(de) && !/(?:re|ri|isse)$/.test(normLatein(la))) {
      la += ` ${grundform}`;
      mitWort = true;
    }
    if (!mitWort || (!/\s/.test(de) && la.split(/\s+/).length > 2 && !istVerb)) continue;
    if (de.length < 3 || de.length > 160 || /[()]/.test(de) || KEINE_UEBERSETZUNG.test(de)) continue;
    if (!funde.has(la)) funde.set(la, de);
  }
  return [...funde].slice(0, 60);
}

/** Fehlende Leerzeichen der Vorlage: "flumine,<i>schlagen" und "u.v. Tieren" */
const mitAbstand = (html) => html
  .replace(/([,;:\d])(<i>)(?=\p{L})/gu, "$1 $2")
  .replace(/([,;:])(<\/i>)(?=\p{L})/gu, "$1$2 ")
  .replace(/(?<![\p{L}.])(u|od)\.(?=\p{L})/gu, "$1. ");

/** Alle Angaben eines Georges-Artikels. */
export function lies({ lemma_sauber, html }) {
  const roh = { lemma_sauber: lemma_sauber.normalize("NFC"), html: mitAbstand(html.normalize("NFC")) };
  const teile = zerlege(roh.html);
  const erstes = teile.findIndex(([art]) => art === "b");
  const wort = saubern((erstes < 0 ? roh.lemma_sauber : teile[erstes][1]).split(/,| u\. | od\. /)[0].replace(/[*†?\[\]()]/g, "").replace(/^\s*\d+\.?\s*/, "").replace(/(?<=\p{L})-(?=\p{L})/gu, "").trim());
  const danach = teile.slice(erstes + 1);
  const plain = danach.map(([, s]) => s).join("");
  const k = kopf(wort, plain);
  // Angaben im Kopf sind normal gesetzt, die erste Bedeutung kursiv
  const g = { wort, key: normLatein(wort), ...k, html: artikel(roh.html) };
  g.b = bedeutungen(danach);
  const verweis = /(?:^|[\s,)>])(?:s\.|=)\s*(?:\d\.?\s*)?(?:<\/i>)?\s*(?:\d\.\s*)?([\p{L}-]{2,})/u.exec(roh.html.replace(/^.*?<\/b>/, ""));
  if (!g.b.length && verweis) g.verweis = saubern(verweis[1].replaceAll("-", ""));
  g.neben = [];
  const klammer = /^\s*\(([^)=.]+)\)/.exec(plain);
  if (klammer) g.neben.push(...klammer[1].split(/,/));
  for (const [art, s] of danach) if (art === "b") g.neben.push(...s.split(/,| u\. | od\. /));
  g.neben = [...new Set(g.neben.map((x) => saubern(x.replace(/(?<=\p{L})-(?=\p{L})/gu, "").trim())))].filter((x) => /^\p{L}{3,}$/u.test(x) && normLatein(x) !== g.key);
  const formen = [wort, k.endung && ergaenze(wort, k.endung), k.verb?.perfekt && perfektstamm(wort, k.verb), k.verb?.supin && perfektstamm(wort, k.verb, "supin")].filter(Boolean).map(normLatein);
  const liste = formen.map((f) => f.slice(0, f.length > 6 ? f.length - 3 : f.length > 4 ? f.length - 2 : Math.min(f.length, 2)));
  g.wendungen = wendungen(danach, k.art === "verb" ? infinitiv(wort, k.verb?.klasse, k.verb?.deponens) ?? wort : wort, { verb: k.art === "verb", liste });
  return g;
}

/** Perfekt- oder Supinstamm: amo + āv → amāv, concutio + cuss → concuss */
export function perfektstamm(ich, v, welcher = "perfekt") {
  const teil = v[welcher];
  if (!teil) return null;
  if (teil.length < 2 && teil !== "u") return null;
  const praesens = ich.replace(v.deponens ? /[ei]?or$/ : /[ei]?[oō]$/, "");
  if (v.klasse === "a" && /ā[vt]$/.test(teil)) return praesens + teil.slice(-2);
  // Reine Endung: am|āv, mon|u, vesper(āsc)|āv
  if (/^(?:[āēīiu][vt]?|ut|ūt|ū)$/.test(teil) && praesens.length > 2) return praesens.replace(/[āēīi]sc$/, "").replace(/i$/, /^[iī]/.test(teil) ? "" : "i") + teil;
  if (/fac$/.test(praesens) && /^f/.test(teil)) return praesens.slice(0, -3) + teil;
  if (/^i[ēe]?c/.test(teil)) return praesens.replace(/i?ic$/, "") + teil;
  // Sonst die Stelle mit der grössten Übereinstimmung: super|stringo + strīnx
  const flach = [...praesens].map((x) => normLatein(x) || x).join(""), t = normLatein(teil);
  let stelle = -1, laenge = 0;
  // Ein gleicher Anlaut zählt nur bei ganzen Formen (fēc), nicht bei Schlussteilen (re-cor|rēx)
  for (let i = praesens.length > teil.length + 2 ? 1 : 0; i < flach.length; i++) {
    let n = 0;
    while (n < t.length && flach[i + n] === t[n]) n++;
    if (n && n >= laenge) [stelle, laenge] = [i, n];
  }
  if (/[aeiouyāēīōū]/.test(teil[0]) && laenge < 2) stelle = /(?:ae|oe|au|[aeiouy])[^aeiouy]*$/.exec(flach)?.index ?? -1;
  return stelle < 0 ? null : praesens.slice(0, stelle) + teil;
}

/** Infinitiv aus 1. Person und Konjugation. */
export function infinitiv(ich, klasse, deponens) {
  if (!klasse) return null;
  const stamm = ich.replace(deponens ? { a: /or$/, e: /eor$/, k: /i?or$/, i: /ior$/ }[klasse] : { a: /[oō]$/, e: /e[oō]$/, k: /i?[oō]$/, i: /i[oō]$/ }[klasse], "");
  return stamm + (deponens ? { a: "ārī", e: "ērī", k: "ī", i: "īrī" } : { a: "āre", e: "ēre", k: "ere", i: "īre" })[klasse];
}
