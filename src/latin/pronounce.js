// Klassische Aussprache aus der Schreibweise mit Längenzeichen.

const LANG = { ā: "a", ē: "e", ī: "i", ō: "o", ū: "u", ȳ: "y" };
const KURZ_IPA = { a: "a", e: "ɛ", i: "ɪ", o: "ɔ", u: "ʊ", y: "ʏ" };
const DIPHTHONG_IPA = { ae: "ae̯", au: "au̯", oe: "oe̯", eu: "eu̯", ui: "ui̯" };
const KONSONANT_IPA = { c: "k", k: "k", v: "w", ph: "pʰ", th: "tʰ", ch: "kʰ", z: "z", g: "ɡ" };
const VOKALE = "aeiouyāēīōūȳ";
const istVokal = (z) => z !== undefined && z !== "" && VOKALE.includes(z);

const MUTA = new Set(["p", "b", "t", "d", "c", "g", "ph", "th", "ch", "f"]);
const LIQUIDA = new Set(["l", "r"]);

/** Zerlegt ein Wort in Laute: { s: Schreibung, ipa, vokal, lang } */
function laute(wort) {
  const w = wort.normalize("NFC").toLowerCase();
  const liste = [];
  const konsonant = (s, ipa) => liste.push({ s, ipa: ipa ?? KONSONANT_IPA[s] ?? s, vokal: false });
  const vokal = (s, ipa, lang) => liste.push({ s, ipa, vokal: true, lang });
  // Vorsilbe + i als Konsonant: con-iungō, ad-iuvō, in-iūria
  const vorsilbe = /^(?:ad|con|dis|in|inter|ob|per|sub|ab)(?=i[uūa][bcdgnrstv])/.exec(w)?.[0].length ?? -1;
  // su vor Vokal als [sw]: suāvis, suādeō, suēscō
  const suW = /^(?:per|ad|dis|cōn|īn)?su(?=ā[vds]|ē[stv])/.exec(w)?.[0].length ?? -1;

  for (let i = 0; i < w.length; ) {
    const z = w[i];
    const zwei = w.slice(i, i + 2);
    const danach = w[i + 1];
    if (istVokal(z)) {
      const vorher = w[i - 1];
      if ((z === "i" || z === "j") && istVokal(danach) && (i === 0 || i === vorsilbe)) {
        konsonant("i", "j");
        i += 1;
      } else if (z === "i" && istVokal(vorher) && istVokal(danach) && !"iīuū".includes(vorher)) {
        konsonant("i", "j");
        konsonant("", "j");
        i += 1;
      } else if (z === "u" && i + 1 === suW) {
        konsonant("u", "w");
        i += 1;
      } else if (["ae", "au", "oe"].includes(zwei) || (zwei === "eu" && /^(?:heu|eheu|seu|ceu|neu|eu)$|^eur/.test(w)) || (zwei === "ui" && /^(?:cui|huic)/.test(w))) {
        vokal(zwei, DIPHTHONG_IPA[zwei], true);
        i += 2;
      } else {
        const kurz = LANG[z];
        vokal(z, kurz ? kurz + "ː" : KURZ_IPA[z], Boolean(kurz));
        i += 1;
      }
    } else if (z === "j") {
      konsonant("j", "j");
      i += 1;
    } else if (zwei === "qu") {
      konsonant("qu", "kʷ");
      i += 2;
    } else if (zwei === "gu" && w[i - 1] === "n" && istVokal(w[i + 2])) {
      konsonant("gu", "ɡʷ");
      i += 2;
    } else if (["ph", "th", "ch"].includes(zwei)) {
      konsonant(zwei);
      i += 2;
    } else if (z === "x") {
      konsonant("x", "k");
      konsonant("", "s");
      i += 1;
    } else if (z === "n" && /[cgqx]/.test(danach ?? "")) {
      konsonant("n", "ŋ");
      i += 1;
    } else if (zwei === "gn" && i > 0) {
      konsonant("g", "ŋ");
      i += 1;
    } else {
      konsonant(z);
      i += 1;
    }
  }
  return liste;
}

/** Silben eines einzelnen Wortes als Listen von Lauten. */
function silbenAus(liste) {
  const kerne = liste.flatMap((l, i) => (l.vokal ? [i] : []));
  if (kerne.length === 0) return [liste];
  const grenzen = [0];
  for (let k = 1; k < kerne.length; k++) {
    const von = kerne[k - 1] + 1;
    const bis = kerne[k];
    const anzahl = bis - von;
    const muta = anzahl >= 2 && MUTA.has(liste[bis - 2].s) && LIQUIDA.has(liste[bis - 1].s);
    grenzen.push(anzahl === 0 ? bis : muta ? bis - 2 : bis - 1);
  }
  return grenzen.map((g, i) => liste.slice(g, grenzen[i + 1] ?? liste.length));
}

function betonteSilbe(silben) {
  if (silben.length <= 2) return 0;
  const vorletzte = silben[silben.length - 2];
  const schwer = vorletzte.some((l) => l.vokal && l.lang) || !vorletzte.at(-1).vokal;
  return silben.length - (schwer ? 2 : 3);
}

/**
 * @returns {{ silben: string[], betont: number, ipa: string }[]} je Wort ein Eintrag
 */
export function aussprache(text) {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((wort) => {
      const silben = silbenAus(laute(wort));
      const betont = betonteSilbe(silben);
      return {
        silben: silben.map((s) => s.map((l) => l.s).join("")),
        betont,
        ipa: silben
          .map((s, i) => (i === betont && silben.length > 1 ? "ˈ" : "") + s.map((l) => l.ipa).join(""))
          .join(""),
      };
    });
}

/** Lautschrift in eckigen Klammern, z. B. [aˈmaːrɛ]. */
export function lautschrift(text) {
  return `[${aussprache(text).map((w) => w.ipa).join(" ")}]`;
}
