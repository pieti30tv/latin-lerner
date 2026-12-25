// Dekliniert Musterwörter, Adjektive und Pronomen. "|" trennt Stamm und Endung.

export const FAELLE = ["Nominativ", "Genitiv", "Dativ", "Akkusativ", "Vokativ", "Ablativ"];

// je Typ: Endungen Singular und Plural in der Reihenfolge von FAELLE.
// null = Nominativform des Wortes, Mehrfachformen mit "/"
const N = null;
const MUSTER = {
  a: [["a", "ae", "ae", "am", "a", "ā"], ["ae", "ārum", "īs", "ās", "ae", "īs"]],
  o: [["us", "ī", "ō", "um", "e", "ō"], ["ī", "ōrum", "īs", "ōs", "ī", "īs"]],
  oEr: [[N, "ī", "ō", "um", N, "ō"], ["ī", "ōrum", "īs", "ōs", "ī", "īs"]],
  oN: [["um", "ī", "ō", "um", "um", "ō"], ["a", "ōrum", "īs", "a", "a", "īs"]],
  k: [[N, "is", "ī", "em", N, "e"], ["ēs", "um", "ibus", "ēs", "ēs", "ibus"]],
  kN: [[N, "is", "ī", N, N, "e"], ["a", "um", "ibus", "a", "a", "ibus"]],
  misch: [[N, "is", "ī", "em", N, "e"], ["ēs", "ium", "ibus", "ēs", "ēs", "ibus"]],
  i: [["is", "is", "ī", "im", "is", "ī"], ["ēs", "ium", "ibus", "īs/ēs", "ēs", "ibus"]],
  iN: [[N, "is", "ī", N, N, "ī"], ["ia", "ium", "ibus", "ia", "ia", "ibus"]],
  u: [["us", "ūs", "uī", "um", "us", "ū"], ["ūs", "uum", "ibus", "ūs", "ūs", "ibus"]],
  uN: [["ū", "ūs", "ū", "ū", "ū", "ū"], ["ua", "uum", "ibus", "ua", "ua", "ibus"]],
  e: [["ēs", "eī", "eī", "em", "ēs", "ē"], ["ēs", "ērum", "ēbus", "ēs", "ēs", "ēbus"]],
  // Adjektive der 3. Deklination: Ablativ auf -ī
  adj3: [[N, "is", "ī", "em", N, "ī"], ["ēs", "ium", "ibus", "ēs", "ēs", "ibus"]],
  adj3N: [[N, "is", "ī", N, N, "ī"], ["ia", "ium", "ibus", "ia", "ia", "ibus"]],
};

/** @returns {{ singular: string[], plural: string[] }} */
export function dekliniere(typ, stamm, nominativ) {
  const form = (endung) =>
    endung === null ? nominativ : endung.split("/").map((e) => `${stamm}|${e}`).join(" / ");
  const [singular, plural] = MUSTER[typ].map((reihe) => reihe.map(form));
  if (typ === "e" && /[aeiouāēīōū]$/.test(stamm)) singular[1] = singular[2] = `${stamm}|ēī`;
  return { singular, plural };
}

/**
 * Adjektiv aus den drei Nominativformen, bei einendigen mit Genitiv.
 * @returns {{ m, f, n }} je { singular, plural }
 */
export function dekliniereAdjektiv({ m, f, n, genitiv }) {
  if (f.endsWith("a") && n.endsWith("um")) {
    const stamm = f.slice(0, -1);
    const formen = {
      m: m.endsWith("us") ? dekliniere("o", stamm, m) : dekliniere("oEr", stamm, m),
      f: dekliniere("a", stamm),
      n: dekliniere("oN", stamm),
    };
    // Pronominaladjektive: tōtus, tōtīus, tōtī
    if (genitiv?.endsWith("īus")) {
      for (const g of Object.values(formen)) {
        g.singular[1] = genitiv.replace(/īus$/, "|īus");
        g.singular[2] = genitiv.replace(/īus$/, "|ī");
      }
    }
    return formen;
  }
  if (n.endsWith("ius") && m.endsWith("ior")) {
    const stamm = m.slice(0, -2) + "ōr";
    return { m: dekliniere("k", stamm, m), f: dekliniere("k", stamm, m), n: dekliniere("kN", stamm, n) };
  }
  let stamm;
  if (f.endsWith("is") && n.endsWith("e")) stamm = f.slice(0, -2);
  else if (genitiv?.endsWith("is")) stamm = genitiv.slice(0, -2);
  else return null;
  // wenige Adjektive beugen sich wie konsonantische Nomen: vetus, veteris
  if (["veter", "pauper", "dīvit"].includes(stamm)) {
    return { m: dekliniere("k", stamm, m), f: dekliniere("k", stamm, f), n: dekliniere("kN", stamm, n) };
  }
  const teile = (x) => (x.startsWith(stamm) && x !== stamm ? `${stamm}|${x.slice(stamm.length)}` : x);
  return {
    m: dekliniere("adj3", stamm, teile(m)),
    f: dekliniere("adj3", stamm, teile(f)),
    n: dekliniere("adj3N", stamm, teile(n)),
  };
}

const t = (s) => s.split(" ").map((x) => x.replaceAll("_", " "));
const dreiGenera = (zeilen) => ({ spalten: ["Maskulinum", "Femininum", "Neutrum"], zeilen });
const F5 = ["Nominativ", "Genitiv", "Dativ", "Akkusativ", "Ablativ"];
const reihen = (sg, pl) => [
  { titel: "Singular", ...dreiGenera(sg.map((z, i) => [F5[i], ...t(z)])) },
  ...(pl ? [{ titel: "Plural", ...dreiGenera(pl.map((z, i) => [F5[i], ...t(z)])) }] : []),
];

const ILLE = (s) =>
  reihen(
    [`${s}|e ${s}|a ${s === "ips" ? "ips|um" : s + "|ud"}`, `${s}|īus ${s}|īus ${s}|īus`, `${s}|ī ${s}|ī ${s}|ī`, `${s}|um ${s}|am ${s === "ips" ? "ips|um" : s + "|ud"}`, `${s}|ō ${s}|ā ${s}|ō`],
    [`${s}|ī ${s}|ae ${s}|a`, `${s}|ōrum ${s}|ārum ${s}|ōrum`, `${s}|īs ${s}|īs ${s}|īs`, `${s}|ōs ${s}|ās ${s}|a`, `${s}|īs ${s}|īs ${s}|īs`],
  );

/** Pronomen und Zahlwörter: Schlüssel = normalisierte Grundform. */
export const PRONOMEN = {
  ego: [{ titel: "1. Person", spalten: ["ich", "wir"], zeilen: [["Nominativ", "ego", "nōs"], ["Genitiv", "meī", "nostrī / nostrum"], ["Dativ", "mihi", "nōbīs"], ["Akkusativ", "mē", "nōs"], ["Ablativ", "mē", "nōbīs"]] }],
  tu: [{ titel: "2. Person", spalten: ["du", "ihr"], zeilen: [["Nominativ", "tū", "vōs"], ["Genitiv", "tuī", "vestrī / vestrum"], ["Dativ", "tibi", "vōbīs"], ["Akkusativ", "tē", "vōs"], ["Ablativ", "tē", "vōbīs"]] }],
  se: [{ titel: "Reflexivpronomen (sich)", spalten: ["Singular und Plural"], zeilen: [["Genitiv", "suī"], ["Dativ", "sibi"], ["Akkusativ", "sē"], ["Ablativ", "sē"]] }],
  is: reihen(
    ["is ea id", "eius eius eius", "eī eī eī", "eum eam id", "eō eā eō"],
    ["eī_/_iī eae ea", "eōrum eārum eōrum", "eīs_/_iīs eīs_/_iīs eīs_/_iīs", "eōs eās ea", "eīs_/_iīs eīs_/_iīs eīs_/_iīs"],
  ),
  hic: reihen(
    ["hic haec hoc", "huius huius huius", "huic huic huic", "hunc hanc hoc", "hōc hāc hōc"],
    ["hī hae haec", "hōrum hārum hōrum", "hīs hīs hīs", "hōs hās haec", "hīs hīs hīs"],
  ),
  ille: ILLE("ill"),
  iste: ILLE("ist"),
  ipse: ILLE("ips"),
  idem: reihen(
    ["īdem eadem idem", "eiusdem eiusdem eiusdem", "eīdem eīdem eīdem", "eundem eandem idem", "eōdem eādem eōdem"],
    ["eīdem_/_īdem eaedem eadem", "eōrundem eārundem eōrundem", "eīsdem_/_īsdem eīsdem_/_īsdem eīsdem_/_īsdem", "eōsdem eāsdem eadem", "eīsdem_/_īsdem eīsdem_/_īsdem eīsdem_/_īsdem"],
  ),
  qui: reihen(
    ["quī quae quod", "cuius cuius cuius", "cui cui cui", "quem quam quod", "quō quā quō"],
    ["quī quae quae", "quōrum quārum quōrum", "quibus quibus quibus", "quōs quās quae", "quibus quibus quibus"],
  ),
  quis: [{ titel: "Fragepronomen", spalten: ["wer?", "was?"], zeilen: [["Nominativ", "quis", "quid"], ["Genitiv", "cuius", "cuius"], ["Dativ", "cui", "cui"], ["Akkusativ", "quem", "quid"], ["Ablativ", "quō", "quō"]] }],
  alius: reihen(
    ["ali|us ali|a ali|ud", "alterīus alterīus alterīus", "ali|ī ali|ī ali|ī", "ali|um ali|am ali|ud", "ali|ō ali|ā ali|ō"],
    ["ali|ī ali|ae ali|a", "ali|ōrum ali|ārum ali|ōrum", "ali|īs ali|īs ali|īs", "ali|ōs ali|ās ali|a", "ali|īs ali|īs ali|īs"],
  ),
  aliquis: [{ titel: "Singular", spalten: ["jemand", "etwas"], zeilen: [["Nominativ", "aliquis", "aliquid"], ["Genitiv", "alicuius", "alicuius"], ["Dativ", "alicui", "alicui"], ["Akkusativ", "aliquem", "aliquid"], ["Ablativ", "aliquō", "aliquō"]] }],
  quisque: [{ titel: "Singular", spalten: ["jeder", "jedes"], zeilen: [["Nominativ", "quisque", "quidque"], ["Genitiv", "cuiusque", "cuiusque"], ["Dativ", "cuique", "cuique"], ["Akkusativ", "quemque", "quidque"], ["Ablativ", "quōque", "quōque"]] }],
  quisquam: [{ titel: "Singular", spalten: ["jemand", "etwas"], zeilen: [["Nominativ", "quisquam", "quicquam / quidquam"], ["Genitiv", "cuiusquam", "cuiusquam"], ["Dativ", "cuiquam", "cuiquam"], ["Akkusativ", "quemquam", "quicquam / quidquam"], ["Ablativ", "quōquam", "quōquam"]] }],
  quisquis: [{ titel: "Gebräuchliche Formen", spalten: ["wer auch immer", "was auch immer"], zeilen: [["Nominativ", "quisquis", "quidquid / quicquid"], ["Akkusativ", "quemquem", "quidquid / quicquid"], ["Ablativ", "quōquō", "quōquō"]] }],
  quicumque: reihen(
    ["quīcumque quaecumque quodcumque", "cuiuscumque cuiuscumque cuiuscumque", "cuicumque cuicumque cuicumque", "quemcumque quamcumque quodcumque", "quōcumque quācumque quōcumque"],
    ["quīcumque quaecumque quaecumque", "quōrumcumque quārumcumque quōrumcumque", "quibuscumque quibuscumque quibuscumque", "quōscumque quāscumque quaecumque", "quibuscumque quibuscumque quibuscumque"],
  ),
  plerusque: reihen(
    ["plērusque plēraque plērumque", "plērīque plēraeque plērīque", "plērōque plēraeque plērōque", "plērumque plēramque plērumque", "plērōque plērāque plērōque"],
    ["plērīque plēraeque plēraque", "plērōrumque plērārumque plērōrumque", "plērīsque plērīsque plērīsque", "plērōsque plērāsque plēraque", "plērīsque plērīsque plērīsque"],
  ),
  quidam: reihen(
    ["quīdam quaedam quoddam", "cuiusdam cuiusdam cuiusdam", "cuidam cuidam cuidam", "quendam quandam quoddam", "quōdam quādam quōdam"],
    ["quīdam quaedam quaedam", "quōrundam quārundam quōrundam", "quibusdam quibusdam quibusdam", "quōsdam quāsdam quaedam", "quibusdam quibusdam quibusdam"],
  ),
  nemo: [{ titel: "", spalten: ["niemand"], zeilen: [["Nominativ", "nēmō"], ["Genitiv", "nūllīus"], ["Dativ", "nēminī"], ["Akkusativ", "nēminem"], ["Ablativ", "nūllō"]] }],
  uterque: reihen(["uterque utraque utrumque", "utrīusque utrīusque utrīusque", "utrīque utrīque utrīque", "utrumque utramque utrumque", "utrōque utrāque utrōque"]),
  unus: reihen(["ūn|us ūn|a ūn|um", "ūn|īus ūn|īus ūn|īus", "ūn|ī ūn|ī ūn|ī", "ūn|um ūn|am ūn|um", "ūn|ō ūn|ā ūn|ō"]),
  duo: [{ titel: "Plural", ...dreiGenera([["Nominativ", "duo", "duae", "duo"], ["Genitiv", "duōrum", "duārum", "duōrum"], ["Dativ", "duōbus", "duābus", "duōbus"], ["Akkusativ", "duōs / duo", "duās", "duo"], ["Ablativ", "duōbus", "duābus", "duōbus"]]) }],
  tres: [{ titel: "Plural", ...dreiGenera([["Nominativ", "tr|ēs", "tr|ēs", "tr|ia"], ["Genitiv", "tr|ium", "tr|ium", "tr|ium"], ["Dativ", "tr|ibus", "tr|ibus", "tr|ibus"], ["Akkusativ", "tr|ēs", "tr|ēs", "tr|ia"], ["Ablativ", "tr|ibus", "tr|ibus", "tr|ibus"]]) }],
};
