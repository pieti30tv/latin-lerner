import { expect, test } from "vitest";
import { normDeutsch, normLatein, teildatei } from "../src/latin/normalize.js";

test("Längenzeichen und Grossschreibung sind egal", () => {
  for (const x of ["rēx", "REX", "rex", " Rex "]) expect(normLatein(x)).toBe("rex");
});
test("u/v und i/j sind gleichwertig", () => {
  expect(normLatein("vivus")).toBe(normLatein("uiuus"));
  expect(normLatein("jūdex")).toBe(normLatein("iudex"));
});
test("Umlaute und ß", () => {
  expect(normDeutsch("König")).toBe(normDeutsch("Koenig"));
  expect(normDeutsch("groß")).toBe(normDeutsch("gross"));
  expect(normDeutsch("Ko\u0308nig")).toBe("koenig");
});
test("Teildatei", () => {
  expect(teildatei("rex")).toBe("re");
  expect(teildatei("a")).toBe("a");
  expect(teildatei("-que")).toBe("0");
});
