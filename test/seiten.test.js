import fs from "node:fs";
import { expect, test } from "vitest";
import { seiten } from "../seiten/seiten-plugin.js";

const NAMEN = ["index.html", "tabellen.html", "grammatik.html"];
const html = Object.fromEntries(
  NAMEN.map((n) => [n, seiten().transformIndexHtml.handler(fs.readFileSync(new URL(`../${n}`, import.meta.url), "utf8"), { path: `/${n}` })]),
);
const ids = (text) => [...text.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);

test("jede Seite hat dieselbe Navigation und kennzeichnet sich selbst", () => {
  const nav = (n) => /<nav id="hauptmenu"[\s\S]*?<\/nav>/.exec(html[n])[0];
  const ohne = NAMEN.map((n) => nav(n).replace(' aria-current="page"', ""));
  expect(new Set(ohne).size).toBe(1);
  for (const n of NAMEN) expect(nav(n).match(/aria-current/g)).toHaveLength(1);
});
test("keine toten internen Links, keine doppelten ids", () => {
  for (const n of NAMEN) {
    expect(new Set(ids(html[n])).size, n).toBe(ids(html[n]).length);
    for (const [, href] of html[n].matchAll(/href="((?:\/[a-z]+\.html)?#[^"]+)"/g)) {
      const [seite, anker] = href.split("#");
      expect(ids(html[seite ? seite.slice(1) : n]), href).toContain(anker);
    }
  }
});
test("jedes Grammatikthema hat Erklärung, Merkhilfe und übersetztes Beispiel", () => {
  const themen = html["grammatik.html"].split('<section class="thema">').slice(1);
  expect(themen.length).toBe(11);
  for (const t of themen) {
    const titel = /<h3[^>]*>([^<]+)/.exec(t)[1];
    expect(t, titel).toMatch(/<\/h3>\s*<p>/);
    expect(t, titel).toContain('class="merke"');
    expect(t, titel).toMatch(/class="beispiel"\s*>\s*<span lang="la">[\s\S]+?<\/span\s*>\s*[^\s<]/);
  }
});
test("die Tabellenseite enthält alle verlangten Abschnitte", () => {
  const da = ids(html["tabellen.html"]);
  for (const x of ["deklination-1", "deklination-2", "deklination-3", "deklination-4", "deklination-5", "adjektive-1-2", "adjektive-3", "steigerung", "konjugation-a", "konjugation-e", "konjugation-i", "konjugation-k", "konjugation-g", "verb-esse", "verb-posse", "verb-ire", "verb-ferre", "verb-velle", "verb-nolle", "verb-malle", "verb-fieri"])
    expect(da).toContain(x);
  expect(html["tabellen.html"]).toContain('puell<b class="endung">ae</b>');
});
