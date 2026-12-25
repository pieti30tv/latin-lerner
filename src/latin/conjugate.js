// Bildet Verbformen aus Stammformen. In jeder Form trennt "|" den Stamm von der Endung.

const SUM = {
  praesens: ["sum", "es", "est", "sumus", "estis", "sunt"],
  imperfekt: ["eram", "erās", "erat", "erāmus", "erātis", "erant"],
  futur: ["erō", "eris", "erit", "erimus", "eritis", "erunt"],
  kPraesens: ["sim", "sīs", "sit", "sīmus", "sītis", "sint"],
  kImperfekt: ["essem", "essēs", "esset", "essēmus", "essētis", "essent"],
};

const w = (text) => text.split(" ");

// Endungen des Präsensstamms je Konjugation
const ENDUNGEN = {
  a: {
    aktiv: {
      praesens: w("ō ās at āmus ātis ant"),
      imperfekt: w("ābam ābās ābat ābāmus ābātis ābant"),
      futur: w("ābō ābis ābit ābimus ābitis ābunt"),
      kPraesens: w("em ēs et ēmus ētis ent"),
      kImperfekt: w("ārem ārēs āret ārēmus ārētis ārent"),
    },
    passiv: {
      praesens: w("or āris ātur āmur āminī antur"),
      imperfekt: w("ābar ābāris ābātur ābāmur ābāminī ābantur"),
      futur: w("ābor āberis ābitur ābimur ābiminī ābuntur"),
      kPraesens: w("er ēris ētur ēmur ēminī entur"),
      kImperfekt: w("ārer ārēris ārētur ārēmur ārēminī ārentur"),
    },
    infinitiv: ["āre", "ārī"],
    imperativ: ["ā", "āte"],
    ppa: ["āns", "antis"],
    gerundium: "and",
  },
  e: {
    aktiv: {
      praesens: w("eō ēs et ēmus ētis ent"),
      imperfekt: w("ēbam ēbās ēbat ēbāmus ēbātis ēbant"),
      futur: w("ēbō ēbis ēbit ēbimus ēbitis ēbunt"),
      kPraesens: w("eam eās eat eāmus eātis eant"),
      kImperfekt: w("ērem ērēs ēret ērēmus ērētis ērent"),
    },
    passiv: {
      praesens: w("eor ēris ētur ēmur ēminī entur"),
      imperfekt: w("ēbar ēbāris ēbātur ēbāmur ēbāminī ēbantur"),
      futur: w("ēbor ēberis ēbitur ēbimur ēbiminī ēbuntur"),
      kPraesens: w("ear eāris eātur eāmur eāminī eantur"),
      kImperfekt: w("ērer ērēris ērētur ērēmur ērēminī ērentur"),
    },
    infinitiv: ["ēre", "ērī"],
    imperativ: ["ē", "ēte"],
    ppa: ["ēns", "entis"],
    gerundium: "end",
  },
  i: {
    aktiv: {
      praesens: w("iō īs it īmus ītis iunt"),
      imperfekt: w("iēbam iēbās iēbat iēbāmus iēbātis iēbant"),
      futur: w("iam iēs iet iēmus iētis ient"),
      kPraesens: w("iam iās iat iāmus iātis iant"),
      kImperfekt: w("īrem īrēs īret īrēmus īrētis īrent"),
    },
    passiv: {
      praesens: w("ior īris ītur īmur īminī iuntur"),
      imperfekt: w("iēbar iēbāris iēbātur iēbāmur iēbāminī iēbantur"),
      futur: w("iar iēris iētur iēmur iēminī ientur"),
      kPraesens: w("iar iāris iātur iāmur iāminī iantur"),
      kImperfekt: w("īrer īrēris īrētur īrēmur īrēminī īrentur"),
    },
    infinitiv: ["īre", "īrī"],
    imperativ: ["ī", "īte"],
    ppa: ["iēns", "ientis"],
    gerundium: "iend",
  },
  k: {
    aktiv: {
      praesens: w("ō is it imus itis unt"),
      imperfekt: w("ēbam ēbās ēbat ēbāmus ēbātis ēbant"),
      futur: w("am ēs et ēmus ētis ent"),
      kPraesens: w("am ās at āmus ātis ant"),
      kImperfekt: w("erem erēs eret erēmus erētis erent"),
    },
    passiv: {
      praesens: w("or eris itur imur iminī untur"),
      imperfekt: w("ēbar ēbāris ēbātur ēbāmur ēbāminī ēbantur"),
      futur: w("ar ēris ētur ēmur ēminī entur"),
      kPraesens: w("ar āris ātur āmur āminī antur"),
      kImperfekt: w("erer erēris erētur erēmur erēminī erentur"),
    },
    infinitiv: ["ere", "ī"],
    imperativ: ["e", "ite"],
    ppa: ["ēns", "entis"],
    gerundium: "end",
  },
};
// gemischte Konjugation: capiō, capere
ENDUNGEN.g = {
  aktiv: {
    ...ENDUNGEN.i.aktiv,
    praesens: w("iō is it imus itis iunt"),
    kImperfekt: ENDUNGEN.k.aktiv.kImperfekt,
  },
  passiv: {
    ...ENDUNGEN.i.passiv,
    praesens: w("ior eris itur imur iminī iuntur"),
    kImperfekt: ENDUNGEN.k.passiv.kImperfekt,
  },
  infinitiv: ["ere", "ī"],
  imperativ: ["e", "ite"],
  ppa: ["iēns", "ientis"],
  gerundium: "iend",
};
// dare hat fast überall kurzes a
ENDUNGEN.d = {
  aktiv: {
    praesens: w("ō ās at amus atis ant"),
    imperfekt: w("abam abās abat abāmus abātis abant"),
    futur: w("abō abis abit abimus abitis abunt"),
    kPraesens: ENDUNGEN.a.aktiv.kPraesens,
    kImperfekt: w("arem arēs aret arēmus arētis arent"),
  },
  passiv: {
    praesens: w("or aris atur amur aminī antur"),
    imperfekt: w("abar abāris abātur abāmur abāminī abantur"),
    futur: w("abor aberis abitur abimur abiminī abuntur"),
    kPraesens: ENDUNGEN.a.passiv.kPraesens,
    kImperfekt: w("arer arēris arētur arēmur arēminī arentur"),
  },
  infinitiv: ["are", "arī"],
  imperativ: ["ā", "ate"],
  ppa: ["āns", "antis"],
  gerundium: "and",
};

export const KLASSEN = {
  a: "a-Konjugation",
  d: "a-Konjugation (mit kurzem a)",
  e: "e-Konjugation",
  i: "i-Konjugation",
  k: "konsonantische Konjugation",
  g: "gemischte Konjugation",
};

// Präsensformen der unregelmässigen Verben. Der Perfektteil ist regelmässig.
const ES = {
  praesens: w("sum es est sumus estis sunt"),
  imperfekt: SUM.imperfekt,
  futur: SUM.futur,
  kPraesens: SUM.kPraesens,
  kImperfekt: SUM.kImperfekt,
};
const abbilden = (tabelle, f) =>
  Object.fromEntries(Object.entries(tabelle).map(([k, v]) => [k, v.map(f)]));
// prōdesse: prōd- vor Vokal, prō- vor Konsonant
const mitProd = (form) => (/^[eē]/.test(form) ? "prōd" : "prō") + form;

const FIERI = {
  praesens: w("fī|ō fī|s fi|t fī|mus fī|tis fī|unt"),
  imperfekt: w("fī|ēbam fī|ēbās fī|ēbat fī|ēbāmus fī|ēbātis fī|ēbant"),
  futur: w("fī|am fī|ēs fī|et fī|ēmus fī|ētis fī|ent"),
  kPraesens: w("fī|am fī|ās fī|at fī|āmus fī|ātis fī|ant"),
  kImperfekt: w("fi|erem fi|erēs fi|eret fi|erēmus fi|erētis fi|erent"),
};

export const UNREGELMAESSIG = {
  esse: { aktiv: ES, infinitiv: "esse", imperativ: ["es", "este"], perfekt: "fu", supin: "fut", nurPfa: true },
  posse: {
    aktiv: {
      praesens: w("possum potes potest possumus potestis possunt"),
      imperfekt: SUM.imperfekt.map((f) => "pot" + f),
      futur: SUM.futur.map((f) => "pot" + f),
      kPraesens: SUM.kPraesens.map((f) => "pos" + f),
      kImperfekt: w("possem possēs posset possēmus possētis possent"),
    },
    infinitiv: "posse",
    perfekt: "potu",
  },
  prodesse: {
    aktiv: abbilden(ES, mitProd),
    infinitiv: "prōdesse",
    imperativ: ["prōdes", "prōdeste"],
    perfekt: "prōfu",
    supin: "prōfut",
    nurPfa: true,
  },
  ire: {
    aktiv: {
      praesens: w("e|ō ī|s i|t ī|mus ī|tis e|unt"),
      imperfekt: w("ī|bam ī|bās ī|bat ī|bāmus ī|bātis ī|bant"),
      futur: w("ī|bō ī|bis ī|bit ī|bimus ī|bitis ī|bunt"),
      kPraesens: w("e|am e|ās e|at e|āmus e|ātis e|ant"),
      kImperfekt: w("ī|rem ī|rēs ī|ret ī|rēmus ī|rētis ī|rent"),
    },
    passiv: {
      praesens: w("e|or ī|ris ī|tur ī|mur ī|minī e|untur"),
      imperfekt: w("ī|bar ī|bāris ī|bātur ī|bāmur ī|bāminī ī|bantur"),
      futur: w("ī|bor ī|beris ī|bitur ī|bimur ī|biminī ī|buntur"),
      kPraesens: w("e|ar e|āris e|ātur e|āmur e|āminī e|antur"),
      kImperfekt: w("ī|rer ī|rēris ī|rētur ī|rēmur ī|rēminī ī|rentur"),
    },
    infinitiv: "ī|re",
    infinitivPassiv: "ī|rī",
    imperativ: ["ī", "ī|te"],
    ppa: ["i|ēns", "e|untis"],
    gerundium: "e|und",
    perfekt: "i",
    supin: "it",
  },
  ferre: {
    aktiv: {
      praesens: w("fer|ō fer|s fer|t fer|imus fer|tis fer|unt"),
      imperfekt: ENDUNGEN.k.aktiv.imperfekt.map((e) => "fer|" + e),
      futur: ENDUNGEN.k.aktiv.futur.map((e) => "fer|" + e),
      kPraesens: ENDUNGEN.k.aktiv.kPraesens.map((e) => "fer|" + e),
      kImperfekt: w("fer|rem fer|rēs fer|ret fer|rēmus fer|rētis fer|rent"),
    },
    passiv: {
      praesens: w("fer|or fer|ris fer|tur fer|imur fer|iminī fer|untur"),
      imperfekt: ENDUNGEN.k.passiv.imperfekt.map((e) => "fer|" + e),
      futur: ENDUNGEN.k.passiv.futur.map((e) => "fer|" + e),
      kPraesens: ENDUNGEN.k.passiv.kPraesens.map((e) => "fer|" + e),
      kImperfekt: w("fer|rer fer|rēris fer|rētur fer|rēmur fer|rēminī fer|rentur"),
    },
    infinitiv: "fer|re",
    infinitivPassiv: "fer|rī",
    imperativ: ["fer", "fer|te"],
    ppa: ["fer|ēns", "fer|entis"],
    gerundium: "fer|end",
    perfekt: "tul",
    supin: "lāt",
  },
  velle: {
    aktiv: {
      praesens: w("volō vīs vult volumus vultis volunt"),
      imperfekt: ENDUNGEN.k.aktiv.imperfekt.map((e) => "vol|" + e),
      futur: ENDUNGEN.k.aktiv.futur.map((e) => "vol|" + e),
      kPraesens: w("vel|im vel|īs vel|it vel|īmus vel|ītis vel|int"),
      kImperfekt: w("vel|lem vel|lēs vel|let vel|lēmus vel|lētis vel|lent"),
    },
    infinitiv: "velle",
    ppa: ["vol|ēns", "vol|entis"],
    perfekt: "volu",
  },
  nolle: {
    aktiv: {
      praesens: ["nōlō", "nōn vīs", "nōn vult", "nōlumus", "nōn vultis", "nōlunt"],
      imperfekt: ENDUNGEN.k.aktiv.imperfekt.map((e) => "nōl|" + e),
      futur: ENDUNGEN.k.aktiv.futur.map((e) => "nōl|" + e),
      kPraesens: w("nōl|im nōl|īs nōl|it nōl|īmus nōl|ītis nōl|int"),
      kImperfekt: w("nōl|lem nōl|lēs nōl|let nōl|lēmus nōl|lētis nōl|lent"),
    },
    infinitiv: "nōlle",
    imperativ: ["nōlī", "nōlīte"],
    ppa: ["nōl|ēns", "nōl|entis"],
    perfekt: "nōlu",
  },
  malle: {
    aktiv: {
      praesens: w("mālō māvīs māvult mālumus māvultis mālunt"),
      imperfekt: ENDUNGEN.k.aktiv.imperfekt.map((e) => "māl|" + e),
      futur: ENDUNGEN.k.aktiv.futur.map((e) => "māl|" + e),
      kPraesens: w("māl|im māl|īs māl|it māl|īmus māl|ītis māl|int"),
      kImperfekt: w("māl|lem māl|lēs māl|let māl|lēmus māl|lētis māl|lent"),
    },
    infinitiv: "mālle",
    perfekt: "mālu",
  },
  fieri: {
    aktiv: FIERI,
    infinitiv: "fi|erī",
    imperativ: ["fī", "fī|te"],
    supin: "fact",
    semi: true,
  },
};

const PERFEKT_AKTIV = {
  perfekt: w("ī istī it imus istis ērunt"),
  plusquamperfekt: w("eram erās erat erāmus erātis erant"),
  futur2: w("erō eris erit erimus eritis erint"),
  kPerfekt: w("erim eris erit erimus eritis erint"),
  kPlusquamperfekt: w("issem issēs isset issēmus issētis issent"),
};

function perfektAktiv(stamm) {
  if (!stamm) return {};
  // abiī + istī wird zu abīstī
  const kontrakt = /[^aeouāēīōūq]i$|^i$/.test(stamm);
  return Object.fromEntries(
    Object.entries(PERFEKT_AKTIV).map(([zeit, endungen]) => [
      zeit,
      endungen.map((e) => (kontrakt && e.startsWith("is") ? `${stamm.slice(0, -1)}|ī${e.slice(1)}` : `${stamm}|${e}`)),
    ]),
  );
}

function perfektPassiv(stamm) {
  if (!stamm) return {};
  const mit = (formen) => formen.map((f, i) => `${stamm}|${i < 3 ? "us" : "ī"} ${f}`);
  return {
    perfekt: mit(SUM.praesens),
    plusquamperfekt: mit(SUM.imperfekt),
    futur2: mit(SUM.futur),
    kPerfekt: mit(SUM.kPraesens),
    kPlusquamperfekt: mit(SUM.kImperfekt),
  };
}

const nurDritte = (tabelle, alle) =>
  Object.fromEntries(
    Object.entries(tabelle).map(([zeit, formen]) => [zeit, formen.map((f, i) => (alle.includes(i) ? f : null))]),
  );

/**
 * @param {object} v
 * @param {string} [v.klasse]  a, d, e, i, k, g
 * @param {string} [v.praesens] Präsensstamm ohne Kennvokal: am-, mon-, reg-, cap-
 * @param {string} [v.perfekt]  Perfektstamm: amāv-
 * @param {string} [v.supin]    Supinstamm: amāt-
 * @param {"deponens"|"semi"} [v.art]
 * @param {"voll"|"dritte"|"nein"} [v.passiv]
 * @param {string} [v.unregelmaessig] Schlüssel aus UNREGELMAESSIG
 * @param {string} [v.vorsilbe]  bei Komposita: ab- in abīre
 * @param {boolean} [v.unpersoenlich]
 */
export function konjugiere(v) {
  const u = v.unregelmaessig ? UNREGELMAESSIG[v.unregelmaessig] : null;
  const vor = v.vorsilbe ?? "";
  const mitVorsilbe = (form) => (form === undefined ? undefined : vor + form);
  const e = v.klasse ? ENDUNGEN[v.klasse] : null;
  const perfekt = v.perfekt ?? (u?.perfekt && vor + u.perfekt);
  const supin = v.supin ?? (u?.supin && vor + u.supin);
  const deponens = v.art === "deponens";
  const semi = v.art === "semi" || u?.semi;
  const passivErlaubt = deponens || v.passiv === "voll" || v.passiv === "dritte";
  const stamm = v.praesens;
  const regel = (gruppe) => (e && stamm !== undefined ? abbilden(e[gruppe], (x) => `${stamm}|${x}`) : {});
  // facere bildet das Passiv im Präsensstamm mit fierī
  const fio = v.klasse === "g" && /fac$/.test(stamm ?? "");

  let aktiv = null;
  if (!deponens) {
    aktiv = {
      ...(u ? abbilden(u.aktiv, mitVorsilbe) : regel("aktiv")),
      ...(semi ? perfektPassiv(supin) : perfektAktiv(perfekt)),
    };
  }
  let passiv = null;
  if (passivErlaubt && !semi) {
    const praesensteil = u
      ? u.passiv && abbilden(u.passiv, mitVorsilbe)
      : fio
        ? abbilden(FIERI, (f) => stamm.slice(0, -3) + f)
        : regel("passiv");
    if (praesensteil) passiv = { ...praesensteil, ...perfektPassiv(supin) };
  }
  if (v.unpersoenlich) {
    if (aktiv) aktiv = nurDritte(aktiv, [2]);
    if (passiv) passiv = nurDritte(passiv, [2]);
  }
  const unpersoenlichesPassiv = v.passiv === "dritte" && passiv && !deponens;
  if (unpersoenlichesPassiv) passiv = nurDritte(passiv, [2]);
  const neutrum = (tabelle) =>
    abbilden(tabelle, (f) => f && f.replace(/\|us /, "|um "));
  if (unpersoenlichesPassiv || (v.unpersoenlich && passiv)) passiv = neutrum(passiv);
  if (v.unpersoenlich && semi) aktiv = neutrum(aktiv);

  // Nominalformen und Imperativ
  const inf = (i) => (e && stamm !== undefined ? `${stamm}|${e.infinitiv[i]}` : undefined);
  const infAktiv = u ? mitVorsilbe(u.infinitiv) : inf(0);
  const infPassiv = u ? mitVorsilbe(u.infinitivPassiv) : fio ? stamm.slice(0, -3) + "fi|erī" : inf(1);
  const infPerfekt = perfekt && perfektAktiv(perfekt).perfekt[1].replace(/tī$/, "se");
  const nominal = {};
  const setze = (name, wert) => {
    if (wert) nominal[name] = wert;
  };
  setze("infPraesensAktiv", deponens ? infPassiv : infAktiv);
  setze("infPerfektAktiv", deponens || semi ? supin && `${supin}|um esse` : infPerfekt);
  if (!v.unpersoenlich && !(semi && u)) setze("infFuturAktiv", supin && `${supin}|ūrum esse`);
  if (passiv && !deponens) {
    setze("infPraesensPassiv", infPassiv);
    setze("infPerfektPassiv", supin && `${supin}|um esse`);
  }
  if (!v.unpersoenlich) {
    const ppa = u ? u.ppa?.map(mitVorsilbe) : e && stamm !== undefined && e.ppa.map((x) => `${stamm}|${x}`);
    setze("ppa", ppa || undefined);
    if (passiv || deponens || semi) setze("ppp", supin && `${supin}|us`);
    if (!(semi && u)) setze("pfa", supin && `${supin}|ūrus`);
    const gerund = u ? mitVorsilbe(u.gerundium) : e && stamm !== undefined && `${stamm}|${e.gerundium}`;
    setze("gerundium", gerund ? `${gerund}ī` : undefined);
    if (v.passiv === "voll" || deponens) setze("gerundivum", gerund ? `${gerund}us` : undefined);
  }

  let imperativ = null;
  if (!v.unpersoenlich) {
    if (u) imperativ = u.imperativ?.map(mitVorsilbe) ?? null;
    else if (e && stamm !== undefined) {
      if (deponens) imperativ = [`${stamm}|${e.infinitiv[0]}`, passiv.praesens[4]];
      else {
        const kurz = v.klasse === "k" && /(?:dīc|dūc)$/.test(stamm);
        imperativ = [kurz || fio ? stamm : `${stamm}|${e.imperativ[0]}`, `${stamm}|${e.imperativ[1]}`];
      }
    }
  }
  return { aktiv, passiv, nominal, imperativ };
}

export const ohneTrenner = (form) => form.replaceAll("|", "");
