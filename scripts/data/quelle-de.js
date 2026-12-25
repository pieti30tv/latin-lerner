// Deutsches Wiktionary: Bedeutungen, Nomenformen, Stammformen.
const FAELLE = [
  "nominative",
  "genitive",
  "dative",
  "accusative",
  "vocative",
  "ablative",
];
const FORM = new Set([
  "Deklinierte Form",
  "Konjugierte Form",
  "Komparativ",
  "Superlativ",
  "Partizip",
  "Partizip I",
  "Partizip II",
  "Supinum",
  "Gerundium",
  "Buchstabe",
  "Infinitiv",
]);

const ETIKETT = {
  transitive: "transitiv",
  intransitive: "intransitiv",
  plural: "im Plural",
  singular: "im Singular",
  figurative: "übertragen",
  poetic: "dichterisch",
  reflexive: "reflexiv",
  impersonal: "unpersönlich",
  "Classical Latin": "klassisch",
  "Medieval Latin": "mittellateinisch",
  "Late Latin": "spätlateinisch",
  "New Latin": "neulateinisch",
  "with-accusative": "mit Akkusativ",
  "with-ablative": "mit Ablativ",
  "with-dative": "mit Dativ",
  "with-genitive": "mit Genitiv",
  passive: "im Passiv",
  active: "im Aktiv",
};

export function istGrundform(e) {
  if (FORM.has(e.pos_title)) return false;
  return e.senses?.some((s) => s.glosses?.length && !s.form_of) ?? false;
}

const LEER = new Set(["", "—", "-", "–", "?"]);
const form = (text) => {
  const t = text.normalize("NFC").replace(/[*!]/g, "").trim();
  return LEER.has(t) ? "" : t;
};

export function bedeutungen(e) {
  const gesehen = new Set();
  const liste = [];
  for (const s of e.senses) {
    if (!s.glosses || s.form_of) continue;
    const text = s.glosses
      .join(": ")
      .replace(/\s+/g, " ")
      .replace(/^\W*:\s*/, "")
      .trim();
    // Zwischenüberschriften wie "Maskulinum:" oder "transitiv" sind keine Bedeutungen
    if (!text || gesehen.has(text) || /^\[?\d*\]?$|:$|^(?:in)?transitiv$/.test(text)) continue;
    gesehen.add(text);
    const etikett = [
      ...(s.raw_tags ?? []),
      ...(s.tags ?? []).map((t) => ETIKETT[t]).filter(Boolean),
    ];
    liste.push(
      etikett.length
        ? { t: text, e: [...new Set(etikett)].join(", ") }
        : { t: text },
    );
  }
  return liste;
}

/** Zwölf Formen: sechs Fälle Singular, sechs Fälle Plural. */
export function nomenAusDe(e) {
  const formen = Array(12).fill("");
  for (const f of e.forms ?? []) {
    const fall = FAELLE.findIndex((x) => f.tags?.includes(x));
    const plural = f.tags?.includes("plural");
    if (fall < 0 || (!plural && !f.tags.includes("singular"))) continue;
    const i = fall + (plural ? 6 : 0);
    const t = form(f.form);
    if (t && !formen[i].split("/").includes(t))
      formen[i] = formen[i] ? `${formen[i]}/${t}` : t;
  }
  const genus = [
    ["masculine", "m"],
    ["feminine", "f"],
    ["neuter", "n"],
  ].flatMap(([t, g]) => (e.tags?.includes(t) ? [g] : []));
  return { genus, formen: formen.some(Boolean) ? formen : null };
}

const KLASSE_AUS_DU = [
  [/eō$/, /ēs$/, "e"],
  [/ō$/, /[aā]s$/, "a"],
  [/iō$/, /īs$/, "i"],
  [/iō$/, /is$/, "g"],
  [/ō$/, /is$/, "k"],
];
const KLASSE_AUS_DU_DEP = [
  [/eor$/, /ēris$/, "e"],
  [/or$/, /āris$/, "a"],
  [/ior$/, /īris$/, "i"],
  [/ior$/, /eris$/, "g"],
  [/or$/, /eris$/, "k"],
];

/** Stammformen aus der Verbtabelle. Zellen sind nur über "pronouns" beschriftet. */
export function verbAusDe(e) {
  const zelle = {};
  for (const f of e.forms ?? []) {
    const name = f.pronouns?.[0];
    if (!name || /^(?:\d\. Person|Singular|Plural)/.test(f.form)) continue;
    zelle[name] ??= form(f.form);
  }
  const ich = zelle["Präsens"]?.split(/[,/]/)[0].trim();
  const du = zelle["2. Person Singular"]?.split(/[,/]/)[0].trim();
  if (!ich) return null;
  const v = { ich, imperfekt: zelle["Imperfekt"] || undefined };
  const deponens = /r$/.test(ich);
  const treffer = (deponens ? KLASSE_AUS_DU_DEP : KLASSE_AUS_DU).find(
    ([a, b]) => a.test(ich) && b.test(du ?? ""),
  );
  if (treffer) v.klasse = treffer[2];
  if (deponens) v.art = "deponens";
  const perfekt = zelle["Perfekt"]?.split(/[,/]/)[0].trim();
  if (/u[sm] (?:sum|est)$/.test(perfekt ?? "")) {
    v.supin = perfekt.split(" ")[0].slice(0, -2);
    if (!deponens) v.art = "semi";
  } else if (perfekt && /ī$/.test(perfekt)) v.perfekt = perfekt.slice(0, -1);
  const ppp = zelle["PPP"]?.split(/[,/]/)[0].trim();
  // "valitūrus" ist ein Partizip Futur und kein Beleg für ein Perfektpartizip
  if (/u[sm]$/.test(ppp ?? "") && !/[uū]rus$/.test(ppp)) v.supin ??= ppp.slice(0, -2);
  return v;
}

/**
 * Adjektivformen. Achtung: Im Export sind die Genus-Angaben um eine Spalte verschoben:
 * "Steigerungsstufe" = Maskulinum, "masculine" = Femininum, "feminine" = Neutrum, "neuter" = Adverb.
 */
export function adjektivAusDe(e) {
  const stufen = {};
  let stufe = null;
  for (const f of e.forms ?? []) {
    if (["Positiv", "Komparativ", "Superlativ"].includes(f.form)) {
      stufe = stufen[f.form] = { m: [], f: [], n: [], adverb: [] };
      continue;
    }
    if (!stufe || f.form.startsWith("Alle weiteren")) continue;
    const spalte = f.raw_tags?.includes("Steigerungsstufe")
      ? "m"
      : f.tags?.includes("masculine")
        ? "f"
        : f.tags?.includes("feminine")
          ? "n"
          : f.tags?.includes("neuter")
            ? "adverb"
            : null;
    const t = form(f.form);
    if (spalte && t) stufe[spalte].push(t);
  }
  const p = stufen.Positiv;
  if (!p?.m.length || !p.f.length || !p.n.length) return null;
  const a = { m: p.m, f: p.f, n: p.n };
  if (p.adverb.length) a.adverb = p.adverb[0];
  if (stufen.Komparativ?.m.length) a.komparativ = stufen.Komparativ.m[0];
  if (stufen.Superlativ?.m.length) a.superlativ = stufen.Superlativ.m.at(-1);
  return a;
}

/** Fall bei Präpositionen. */
export function kasusAusDe(e) {
  const text = [
    ...(e.raw_tags ?? []),
    ...(e.tags ?? []),
    ...e.senses.flatMap((s) => [...(s.raw_tags ?? []), ...(s.tags ?? [])]),
  ].join(" ");
  return [
    [/Akkusativ|with-accusative/, "Akkusativ"],
    [/Ablativ|with-ablative/, "Ablativ"],
    [/Genitiv|with-genitive/, "Genitiv"],
  ]
    .filter(([re]) => re.test(text))
    .map(([, n]) => n);
}
