import { expect, test } from "vitest";
import { aussprache, lautschrift } from "../src/latin/pronounce.js";

test.each([
  ["amāre", "[aˈmaːrɛ]"],
  ["rēx", "[reːks]"],
  ["puella", "[pʊˈɛlla]"],
  ["Caesar", "[ˈkae̯sar]"],
  ["dominus", "[ˈdɔmɪnʊs]"],
  ["vīnum", "[ˈwiːnʊm]"],
  ["aqua", "[ˈakʷa]"],
  ["lingua", "[ˈlɪŋɡʷa]"],
  ["māgnus", "[ˈmaːŋnʊs]"],
  ["iūstus", "[ˈjuːstʊs]"],
  ["maior", "[ˈmajjɔr]"],
  ["philosophia", "[pʰɪlɔˈsɔpʰɪa]"],
  ["dexter", "[ˈdɛkstɛr]"],
  ["tenebrae", "[ˈtɛnɛbrae̯]"],
  ["cui", "[kui̯]"],
  ["coniungō", "[kɔnˈjʊŋɡoː]"],
  ["iniūria", "[ɪnˈjuːrɪa]"],
  ["suāvis", "[ˈswaːwɪs]"],
  ["deus", "[ˈdɛʊs]"],
  ["audīre", "[au̯ˈdiːrɛ]"],
  ["incipere", "[ɪŋˈkɪpɛrɛ]"],
  ["genius", "[ˈɡɛnɪʊs]"],
])("%s klingt wie %s", (wort, ipa) => expect(lautschrift(wort)).toBe(ipa));

test("betonte Silbe", () => {
  const [a] = aussprache("amāre");
  expect(a.silben).toEqual(["a", "mā", "re"]);
  expect(a.betont).toBe(1);
});
test("Silben ergeben zusammen wieder das Wort", () => {
  for (const x of ["dexter", "maior", "quattuor", "exīstimāre", "scīlicet"])
    expect(aussprache(x)[0].silben.join("")).toBe(x);
});
