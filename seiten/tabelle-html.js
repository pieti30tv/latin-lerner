// Wandelt Tabellenmodelle beim Build in HTML um.
export const sicher = (t) => t.replace(/[&<>"]/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[z]);

/** "puell|ae" wird zu puell<b class="endung">ae</b>, auch mitten in "amāt|us sum". */
export const formHtml = (form) =>
  form === null || form === ""
    ? "–"
    : sicher(form).replace(/\|([^\s,/]+)/g, '<b class="endung">$1</b>');

export function tabelleHtml({ titel, spalten, zeilen }, name = titel) {
  return `<div class="tabelle" tabindex="0" role="region" aria-label="${sicher(name)}">
<table>${titel ? `<caption>${sicher(titel)}</caption>` : ""}
<thead><tr><td></td>${spalten.map((s) => `<th scope="col">${sicher(s)}</th>`).join("")}</tr></thead>
<tbody>${zeilen
    .map(([kopf, ...zellen]) => `<tr><th scope="row">${sicher(kopf)}</th>${zellen.map((z) => `<td lang="la">${formHtml(z)}</td>`).join("")}</tr>`)
    .join("\n")}</tbody>
</table></div>`;
}
