import { expect, test } from "vitest";
import { dekliniere, dekliniereAdjektiv, PRONOMEN } from "../src/latin/decline.js";

const alle = ({ singular, plural }) => [singular, plural].map((r) => r.join(" ").replaceAll("|", ""));

test.each([
  ["a", "puell", undefined, "puella puellae puellae puellam puella puellā", "puellae puellārum puellīs puellās puellae puellīs"],
  ["o", "domin", undefined, "dominus dominī dominō dominum domine dominō", "dominī dominōrum dominīs dominōs dominī dominīs"],
  ["oEr", "agr", "ager", "ager agrī agrō agrum ager agrō", "agrī agrōrum agrīs agrōs agrī agrīs"],
  ["oN", "bell", undefined, "bellum bellī bellō bellum bellum bellō", "bella bellōrum bellīs bella bella bellīs"],
  ["k", "rēg", "rēx", "rēx rēgis rēgī rēgem rēx rēge", "rēgēs rēgum rēgibus rēgēs rēgēs rēgibus"],
  ["kN", "corpor", "corpus", "corpus corporis corporī corpus corpus corpore", "corpora corporum corporibus corpora corpora corporibus"],
  ["misch", "urb", "urbs", "urbs urbis urbī urbem urbs urbe", "urbēs urbium urbibus urbēs urbēs urbibus"],
  ["i", "turr", undefined, "turris turris turrī turrim turris turrī", "turrēs turrium turribus turrīs / turrēs turrēs turribus"],
  ["iN", "mar", "mare", "mare maris marī mare mare marī", "maria marium maribus maria maria maribus"],
  ["u", "frūct", undefined, "frūctus frūctūs frūctuī frūctum frūctus frūctū", "frūctūs frūctuum frūctibus frūctūs frūctūs frūctibus"],
  ["uN", "corn", undefined, "cornū cornūs cornū cornū cornū cornū", "cornua cornuum cornibus cornua cornua cornibus"],
  ["e", "r", undefined, "rēs reī reī rem rēs rē", "rēs rērum rēbus rēs rēs rēbus"],
  ["e", "di", undefined, "diēs diēī diēī diem diēs diē", "diēs diērum diēbus diēs diēs diēbus"],
])("Typ %s: %s-", (typ, stamm, nom, sg, pl) => expect(alle(dekliniere(typ, stamm, nom))).toEqual([sg, pl]));

test("Adjektive", () => {
  const pulcher = dekliniereAdjektiv({ m: "pulcher", f: "pulchra", n: "pulchrum" });
  expect(alle(pulcher.m)[0]).toBe("pulcher pulchrī pulchrō pulchrum pulcher pulchrō");
  const acer = dekliniereAdjektiv({ m: "ācer", f: "ācris", n: "ācre" });
  expect(alle(acer.n)).toEqual(["ācre ācris ācrī ācre ācre ācrī", "ācria ācrium ācribus ācria ācria ācribus"]);
  const ingens = dekliniereAdjektiv({ m: "ingēns", f: "ingēns", n: "ingēns", genitiv: "ingentis" });
  expect(alle(ingens.m)[0]).toBe("ingēns ingentis ingentī ingentem ingēns ingentī");
  expect(alle(ingens.n)[1]).toBe("ingentia ingentium ingentibus ingentia ingentia ingentibus");
  const longior = dekliniereAdjektiv({ m: "longior", f: "longior", n: "longius" });
  expect(alle(longior.m)[0]).toBe("longior longiōris longiōrī longiōrem longior longiōre");
  expect(alle(longior.n)[1]).toBe("longiōra longiōrum longiōribus longiōra longiōra longiōribus");
  const totus = dekliniereAdjektiv({ m: "tōtus", f: "tōta", n: "tōtum", genitiv: "tōtīus" });
  expect(alle(totus.f)[0]).toBe("tōta tōtīus tōtī tōtam tōta tōtā");
});

test("jede Pronomentabelle ist vollständig", () => {
  for (const [name, tabellen] of Object.entries(PRONOMEN))
    for (const t of tabellen)
      for (const z of t.zeilen) {
        expect(z.length, `${name} ${z[0]}`).toBe(t.spalten.length + 1);
        expect(z.every(Boolean), name).toBe(true);
      }
});
