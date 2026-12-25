// Vereinheitlicht Schreibweisen, damit "rēx", "REX" und "rex" dasselbe Wort sind.

const ohneZeichen = (text) => text.normalize("NFD").replace(/\p{M}/gu, "");

/** Lateinisch: ohne Längenzeichen, v = u, j = i. */
export function normLatein(text) {
  return ohneZeichen(text.toLowerCase())
    .replace(/æ/g, "ae")
    .replace(/œ/g, "oe")
    .replace(/ß/g, "ss")
    .replace(/v/g, "u")
    .replace(/j/g, "i")
    .replace(/\s+/g, " ")
    .trim();
}

/** Deutsch: ä = ae, ö = oe, ü = ue, ß = ss. */
export function normDeutsch(text) {
  const umlaute = text
    .normalize("NFC")
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss");
  return ohneZeichen(umlaute).replace(/\s+/g, " ").trim();
}

/** Name der Datei mit einem vollständigen Eintrag: je 16 Einträge zusammen. */
export const eintragsdatei = (id) => String(id >> 4);

/** Name der Teildatei, in der ein normalisiertes lateinisches Wort liegt. */
export function teildatei(norm) {
  const treffer = /^[a-z]{1,2}/.exec(norm);
  return treffer ? treffer[0] : "0";
}
