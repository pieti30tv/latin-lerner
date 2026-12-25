import { describe, expect, test } from "vitest";
import { konjugiere, ohneTrenner } from "../src/latin/conjugate.js";

const zeile = (formen) => formen.map((f) => (f === null ? "–" : ohneTrenner(f))).join(" ");
const AMO = { klasse: "a", praesens: "am", perfekt: "amāv", supin: "amāt", passiv: "voll" };
const MONEO = { klasse: "e", praesens: "mon", perfekt: "monu", supin: "monit", passiv: "voll" };
const AUDIO = { klasse: "i", praesens: "aud", perfekt: "audīv", supin: "audīt", passiv: "voll" };
const REGO = { klasse: "k", praesens: "reg", perfekt: "rēx", supin: "rēct", passiv: "voll" };
const CAPIO = { klasse: "g", praesens: "cap", perfekt: "cēp", supin: "capt", passiv: "voll" };

describe("regelmässige Verben", () => {
  test.each([
    ["amō", AMO, "aktiv", {
      praesens: "amō amās amat amāmus amātis amant",
      imperfekt: "amābam amābās amābat amābāmus amābātis amābant",
      futur: "amābō amābis amābit amābimus amābitis amābunt",
      kPraesens: "amem amēs amet amēmus amētis ament",
      kImperfekt: "amārem amārēs amāret amārēmus amārētis amārent",
      perfekt: "amāvī amāvistī amāvit amāvimus amāvistis amāvērunt",
      plusquamperfekt: "amāveram amāverās amāverat amāverāmus amāverātis amāverant",
      futur2: "amāverō amāveris amāverit amāverimus amāveritis amāverint",
      kPerfekt: "amāverim amāveris amāverit amāverimus amāveritis amāverint",
      kPlusquamperfekt: "amāvissem amāvissēs amāvisset amāvissēmus amāvissētis amāvissent",
    }],
    ["amor", AMO, "passiv", {
      praesens: "amor amāris amātur amāmur amāminī amantur",
      imperfekt: "amābar amābāris amābātur amābāmur amābāminī amābantur",
      futur: "amābor amāberis amābitur amābimur amābiminī amābuntur",
      kPraesens: "amer amēris amētur amēmur amēminī amentur",
      kImperfekt: "amārer amārēris amārētur amārēmur amārēminī amārentur",
      perfekt: "amātus sum amātus es amātus est amātī sumus amātī estis amātī sunt",
      plusquamperfekt: "amātus eram amātus erās amātus erat amātī erāmus amātī erātis amātī erant",
      futur2: "amātus erō amātus eris amātus erit amātī erimus amātī eritis amātī erunt",
      kPerfekt: "amātus sim amātus sīs amātus sit amātī sīmus amātī sītis amātī sint",
      kPlusquamperfekt: "amātus essem amātus essēs amātus esset amātī essēmus amātī essētis amātī essent",
    }],
    ["moneō", MONEO, "aktiv", {
      praesens: "moneō monēs monet monēmus monētis monent",
      imperfekt: "monēbam monēbās monēbat monēbāmus monēbātis monēbant",
      futur: "monēbō monēbis monēbit monēbimus monēbitis monēbunt",
      kPraesens: "moneam moneās moneat moneāmus moneātis moneant",
      kImperfekt: "monērem monērēs monēret monērēmus monērētis monērent",
    }],
    ["moneor", MONEO, "passiv", {
      praesens: "moneor monēris monētur monēmur monēminī monentur",
      imperfekt: "monēbar monēbāris monēbātur monēbāmur monēbāminī monēbantur",
      futur: "monēbor monēberis monēbitur monēbimur monēbiminī monēbuntur",
      kPraesens: "monear moneāris moneātur moneāmur moneāminī moneantur",
      kImperfekt: "monērer monērēris monērētur monērēmur monērēminī monērentur",
    }],
    ["audiō", AUDIO, "aktiv", {
      praesens: "audiō audīs audit audīmus audītis audiunt",
      imperfekt: "audiēbam audiēbās audiēbat audiēbāmus audiēbātis audiēbant",
      futur: "audiam audiēs audiet audiēmus audiētis audient",
      kPraesens: "audiam audiās audiat audiāmus audiātis audiant",
      kImperfekt: "audīrem audīrēs audīret audīrēmus audīrētis audīrent",
      perfekt: "audīvī audīvistī audīvit audīvimus audīvistis audīvērunt",
    }],
    ["audior", AUDIO, "passiv", {
      praesens: "audior audīris audītur audīmur audīminī audiuntur",
      imperfekt: "audiēbar audiēbāris audiēbātur audiēbāmur audiēbāminī audiēbantur",
      futur: "audiar audiēris audiētur audiēmur audiēminī audientur",
      kPraesens: "audiar audiāris audiātur audiāmur audiāminī audiantur",
      kImperfekt: "audīrer audīrēris audīrētur audīrēmur audīrēminī audīrentur",
    }],
    ["regō", REGO, "aktiv", {
      praesens: "regō regis regit regimus regitis regunt",
      imperfekt: "regēbam regēbās regēbat regēbāmus regēbātis regēbant",
      futur: "regam regēs reget regēmus regētis regent",
      kPraesens: "regam regās regat regāmus regātis regant",
      kImperfekt: "regerem regerēs regeret regerēmus regerētis regerent",
    }],
    ["regor", REGO, "passiv", {
      praesens: "regor regeris regitur regimur regiminī reguntur",
      imperfekt: "regēbar regēbāris regēbātur regēbāmur regēbāminī regēbantur",
      futur: "regar regēris regētur regēmur regēminī regentur",
      kPraesens: "regar regāris regātur regāmur regāminī regantur",
      kImperfekt: "regerer regerēris regerētur regerēmur regerēminī regerentur",
    }],
    ["capiō", CAPIO, "aktiv", {
      praesens: "capiō capis capit capimus capitis capiunt",
      imperfekt: "capiēbam capiēbās capiēbat capiēbāmus capiēbātis capiēbant",
      futur: "capiam capiēs capiet capiēmus capiētis capient",
      kPraesens: "capiam capiās capiat capiāmus capiātis capiant",
      kImperfekt: "caperem caperēs caperet caperēmus caperētis caperent",
    }],
    ["capior", CAPIO, "passiv", {
      praesens: "capior caperis capitur capimur capiminī capiuntur",
      imperfekt: "capiēbar capiēbāris capiēbātur capiēbāmur capiēbāminī capiēbantur",
      futur: "capiar capiēris capiētur capiēmur capiēminī capientur",
      kPraesens: "capiar capiāris capiātur capiāmur capiāminī capiantur",
      kImperfekt: "caperer caperēris caperētur caperēmur caperēminī caperentur",
    }],
  ])("%s", (_, verb, seite, soll) => {
    const ist = konjugiere(verb)[seite];
    for (const [zeit, formen] of Object.entries(soll)) expect(zeile(ist[zeit]), zeit).toBe(formen);
  });

  test("Nominalformen und Imperativ", () => {
    const { nominal, imperativ } = konjugiere(REGO);
    expect(Object.fromEntries(Object.entries(nominal).map(([k, v]) => [k, ohneTrenner([v].flat().join(", "))]))).toEqual({
      infPraesensAktiv: "regere", infPerfektAktiv: "rēxisse", infFuturAktiv: "rēctūrum esse",
      infPraesensPassiv: "regī", infPerfektPassiv: "rēctum esse",
      ppa: "regēns, regentis", ppp: "rēctus", pfa: "rēctūrus", gerundium: "regendī", gerundivum: "regendus",
    });
    expect(zeile(imperativ)).toBe("rege regite");
    expect(zeile(konjugiere({ klasse: "k", praesens: "dīc" }).imperativ)).toBe("dīc dīcite");
  });
  test("ohne Perfektstamm werden keine Perfektformen geraten", () => {
    const k = konjugiere({ klasse: "a", praesens: "am", passiv: "voll" });
    expect(k.aktiv.perfekt).toBeUndefined();
    expect(k.passiv.perfekt).toBeUndefined();
    expect(k.nominal.infPerfektAktiv).toBeUndefined();
  });
  test("ohne belegtes Passiv keine Passivtabelle", () => {
    expect(konjugiere({ klasse: "a", praesens: "am" }).passiv).toBeNull();
  });
});

describe("Besonderheiten", () => {
  test("Deponens hat keine Aktivtabelle", () => {
    const k = konjugiere({ klasse: "a", praesens: "hort", supin: "hortāt", art: "deponens" });
    expect(k.aktiv).toBeNull();
    expect(zeile(k.passiv.praesens)).toBe("hortor hortāris hortātur hortāmur hortāminī hortantur");
    expect(zeile(k.passiv.perfekt.slice(0, 1))).toBe("hortātus sum");
    expect(zeile(k.imperativ)).toBe("hortāre hortāminī");
    expect(ohneTrenner(k.nominal.infPraesensAktiv)).toBe("hortārī");
  });
  test("Semideponens", () => {
    const k = konjugiere({ klasse: "e", praesens: "gaud", supin: "gāvīs", art: "semi" });
    expect(zeile(k.aktiv.praesens.slice(0, 2))).toBe("gaudeō gaudēs");
    expect(ohneTrenner(k.aktiv.perfekt[0])).toBe("gāvīsus sum");
    expect(k.passiv).toBeNull();
  });
  test("unpersönliches Verb", () => {
    const k = konjugiere({ klasse: "e", praesens: "oport", perfekt: "oportu", unpersoenlich: true });
    expect(zeile(k.aktiv.praesens)).toBe("– – oportet – – –");
    expect(k.imperativ).toBeNull();
  });
  test("unpersönliches Passiv", () => {
    const k = konjugiere({ klasse: "i", praesens: "ven", perfekt: "vēn", supin: "vent", passiv: "dritte" });
    expect(zeile(k.passiv.praesens)).toBe("– – venītur – – –");
    expect(ohneTrenner(k.passiv.perfekt[2])).toBe("ventum est");
  });
  test("dare mit kurzem a", () => {
    const k = konjugiere({ klasse: "d", praesens: "d", perfekt: "ded", supin: "dat", passiv: "voll" });
    expect(zeile(k.aktiv.praesens)).toBe("dō dās dat damus datis dant");
    expect(zeile(k.imperativ)).toBe("dā date");
  });
  test("facere bildet das Passiv mit fierī", () => {
    const k = konjugiere({ klasse: "g", praesens: "fac", perfekt: "fēc", supin: "fact", passiv: "voll" });
    expect(zeile(k.passiv.praesens)).toBe("fīō fīs fit fīmus fītis fīunt");
    expect(zeile(k.imperativ)).toBe("fac facite");
  });
});

describe("unregelmässige Verben", () => {
  test.each([
    ["esse", "sum es est sumus estis sunt", "sim sīs sit sīmus sītis sint", "essem essēs esset essēmus essētis essent", "fuī"],
    ["posse", "possum potes potest possumus potestis possunt", "possim possīs possit possīmus possītis possint", "possem possēs posset possēmus possētis possent", "potuī"],
    ["ire", "eō īs it īmus ītis eunt", "eam eās eat eāmus eātis eant", "īrem īrēs īret īrēmus īrētis īrent", "iī"],
    ["ferre", "ferō fers fert ferimus fertis ferunt", "feram ferās ferat ferāmus ferātis ferant", "ferrem ferrēs ferret ferrēmus ferrētis ferrent", "tulī"],
    ["velle", "volō vīs vult volumus vultis volunt", "velim velīs velit velīmus velītis velint", "vellem vellēs vellet vellēmus vellētis vellent", "voluī"],
    ["nolle", "nōlō nōn vīs nōn vult nōlumus nōn vultis nōlunt", "nōlim nōlīs nōlit nōlīmus nōlītis nōlint", "nōllem nōllēs nōllet nōllēmus nōllētis nōllent", "nōluī"],
    ["malle", "mālō māvīs māvult mālumus māvultis mālunt", "mālim mālīs mālit mālīmus mālītis mālint", "māllem māllēs māllet māllēmus māllētis māllent", "māluī"],
    ["fieri", "fīō fīs fit fīmus fītis fīunt", "fīam fīās fīat fīāmus fīātis fīant", "fierem fierēs fieret fierēmus fierētis fierent", "factus sum"],
  ])("%s", (schluessel, praesens, kPraesens, kImperfekt, perfekt) => {
    const k = konjugiere({ unregelmaessig: schluessel });
    expect(zeile(k.aktiv.praesens)).toBe(praesens);
    expect(zeile(k.aktiv.kPraesens)).toBe(kPraesens);
    expect(zeile(k.aktiv.kImperfekt)).toBe(kImperfekt);
    expect(ohneTrenner(k.aktiv.perfekt[0])).toBe(perfekt);
    expect(k.passiv).toBeNull();
  });
  test("Komposita", () => {
    const abire = konjugiere({ unregelmaessig: "ire", vorsilbe: "ab" });
    expect(zeile(abire.aktiv.praesens)).toBe("abeō abīs abit abīmus abītis abeunt");
    expect(zeile(abire.aktiv.perfekt)).toBe("abiī abīstī abiit abiimus abīstis abiērunt");
    expect(ohneTrenner(abire.nominal.infPerfektAktiv)).toBe("abīsse");
    const prodesse = konjugiere({ unregelmaessig: "prodesse" });
    expect(zeile(prodesse.aktiv.praesens)).toBe("prōsum prōdes prōdest prōsumus prōdestis prōsunt");
    const adesse = konjugiere({ unregelmaessig: "esse", vorsilbe: "ad" });
    expect(zeile(adesse.aktiv.imperfekt.slice(0, 1))).toBe("aderam");
  });
});
