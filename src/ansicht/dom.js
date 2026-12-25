/** Kleiner Helfer: el("p", { class: "x" }, "Text", kind). Text wird nie als HTML gelesen. */
export function el(name, eigenschaften = {}, ...kinder) {
  const knoten = document.createElement(name);
  for (const [k, w] of Object.entries(eigenschaften)) {
    if (w === undefined || w === null || w === false) continue;
    if (k.startsWith("on")) knoten.addEventListener(k.slice(2), w);
    else knoten.setAttribute(k, w === true ? "" : w);
  }
  knoten.append(...kinder.flat().filter((k) => k !== null && k !== undefined && k !== false));
  return knoten;
}

/** "puell|ae" wird zu puell + hervorgehobener Endung. */
export function form(text) {
  if (!text) return ["–"];
  return text.split(/\|([^\s,/]+)/).map((teil, i) => (i % 2 ? el("b", { class: "endung" }, teil) : teil)).filter(Boolean);
}

export function tabelle({ titel, spalten, zeilen }, name = titel) {
  return el(
    "div",
    { class: "tabelle", tabindex: "0", role: "region", "aria-label": name },
    el(
      "table",
      {},
      titel && el("caption", {}, titel),
      el("thead", {}, el("tr", {}, el("td"), spalten.map((s) => el("th", { scope: "col" }, s)))),
      el("tbody", {}, zeilen.map(([kopf, ...zellen]) => el("tr", {}, el("th", { scope: "row" }, kopf), zellen.map((z) => el("td", { lang: "la" }, form(z)))))),
    ),
  );
}
