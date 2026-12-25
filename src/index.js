import "./rahmen.js";
import { el } from "./ansicht/dom.js";
import { eintragAnsicht, kurzeListe, onlineLinks, silbenText, trefferZeile, wendungsZeile, wortAnsicht, WORTARTEN } from "./ansicht/eintrag.js";
import { ladeWoerterbuch } from "./dict/laden.js";
import { zerlegeText } from "./dict/suche.js";

const formular = document.getElementById("suche");
const feld = document.getElementById("suchfeld");
const liste = document.getElementById("vorschlaege");
const ergebnis = document.getElementById("ergebnis");
const status = document.getElementById("status");
const TITEL = document.title;
const MAX_EINTRAEGE = 6;
const MAX_ZEILEN = 12;

/* ---------- Ergebnis ---------- */

let laufend = 0;

function melde(text, ...inhalt) {
  status.textContent = text;
  ergebnis.replaceChildren(el("div", { class: "umblaettern" }, inhalt));
}

function trefferListe(titel, treffer) {
  return el("section", { class: "gruppe" }, el("h2", {}, titel), kurzeListe("treffer", treffer.slice(0, 100), trefferZeile, MAX_ZEILEN));
}

function startseite() {
  const beispiel = (wort, sprache) => el("a", { href: `/?q=${encodeURIComponent(wort)}`, lang: sprache }, wort);
  melde("", el("p", { class: "beispiele" }, "Zum Ausprobieren: ", beispiel("rex", "la"), ", ", beispiel("amare", "la"), ", ", beispiel("dexter", "la"), ", ", beispiel("Haus", "de"), " oder eine gebeugte Form wie ", beispiel("regis", "la"), " und ganze Sätze wie ", beispiel("Arma virumque cano", "la"), "."));
}

function zeigeText({ zeilen, wendungen, weggelassen }) {
  const gefunden = zeilen.filter((z) => z.eintraege.length || z.deutsch.length).length;
  melde(`${gefunden} von ${zeilen.length} Wörtern gefunden`,
    wendungen.length > 0 && el("section", { class: "gruppe" }, el("h2", {}, "Passende Wendungen"), el("ul", { class: "wendungen" }, wendungen.map(wendungsZeile))),
    el("section", { class: "gruppe" }, el("h2", {}, "Wort für Wort"), zeilen.map(wortAnsicht)),
    weggelassen > 0 && el("p", { class: "hinweis" }, `Es werden höchstens ${zeilen.length} Wörter auf einmal nachgeschlagen. ${weggelassen} weitere wurden weggelassen.`));
}

async function zeige(eingabe) {
  const nummer = ++laufend;
  const veraltet = () => nummer !== laufend;
  const q = eingabe.trim().replace(/\s+/g, " ");
  document.title = q ? `${q} – ${TITEL}` : TITEL;
  if (!q) return startseite();
  const warten = setTimeout(() => {
    if (veraltet()) return;
    status.textContent = "Wird geladen";
    ergebnis.replaceChildren(el("p", {}, "Wörterbuch wird geladen …"));
  }, 250);
  try {
    const wb = await ladeWoerterbuch();
    const { latein, beginn, deutsch, wort, silbe, bedeutung } = await wb.suche(q);
    if (!latein.length && !deutsch[0]?.genau && zerlegeText(q).length > 1) {
      const text = await wb.text(q);
      if (veraltet()) return;
      clearTimeout(warten);
      return zeigeText(text);
    }
    // Ohne lateinischen Treffer wird das beste deutsche Ergebnis ganz gezeigt
    const direkt = !latein.length && deutsch[0]?.genau ? deutsch[0] : null;
    const voll = await Promise.all((direkt ? [direkt] : latein.slice(0, MAX_EINTRAEGE)).map((t) => wb.eintrag(t.id)));
    if (veraltet()) return;
    clearTimeout(warten);
    const rest = deutsch.filter((t) => t !== direkt);
    const teile = [];
    if (latein.length) {
      teile.push(el("section", { class: "gruppe" }, el("h2", {}, "Latein – Deutsch"), silbe && el("p", { class: "form silbe" }, ...silbenText({ silbe, bedeutung })), voll.map((e) => eintragAnsicht(e, wort))));
      if (latein.length > MAX_EINTRAEGE) teile.push(trefferListe("Weitere lateinische Treffer", latein.slice(MAX_EINTRAEGE)));
    }
    if (direkt) teile.push(el("section", { class: "gruppe" }, el("h2", {}, "Deutsch – Latein"), eintragAnsicht(voll[0])));
    if (rest.length) teile.push(trefferListe(direkt ? "Weitere Übersetzungen" : "Deutsch – Latein", rest));
    if (beginn.length) teile.push(trefferListe(`Lateinische Wörter, die mit „${q}“ beginnen`, beginn));
    const anzahl = latein.length + deutsch.length + beginn.length;
    if (anzahl) return melde(`${anzahl} Treffer für ${q}`, ...teile);

    const aehnlich = wb.aehnliche(q);
    melde(`Kein Treffer für ${q}`, el("div", { class: "hinweis" }, el("h2", {}, `Kein Treffer für „${q}“`), el("p", {}, "Prüfe die Schreibweise oder versuche die Grundform des Wortes."), el("p", {}, "Nachschlagen bei ", ...onlineLinks(q).flatMap((a, i) => (i ? [", ", a] : [a])), ".")), ...(aehnlich.length ? [trefferListe("Meintest du?", aehnlich)] : []));
  } catch (fehler) {
    clearTimeout(warten);
    if (veraltet()) return;
    console.error(fehler);
    melde("Das Wörterbuch konnte nicht geladen werden", el("div", { class: "hinweis" }, el("h2", {}, "Das Wörterbuch konnte nicht geladen werden"), el("p", {}, "Prüfe deine Internetverbindung und versuche es noch einmal."), el("button", { type: "button", onclick: () => zeige(eingabe) }, "Erneut versuchen")));
  }
}

function geheZu(q) {
  const wort = q.trim();
  const adresse = wort ? `${location.pathname}?q=${encodeURIComponent(wort)}` : location.pathname;
  if (adresse !== location.pathname + location.search) history.pushState(null, "", adresse);
  feld.value = wort;
  schliesse();
  if (!wort) {
    laufend++;
    document.title = TITEL;
    feld.focus();
    return melde("Bitte gib ein Wort ein", el("p", { class: "hinweis" }, "Bitte gib ein lateinisches oder deutsches Wort ein."));
  }
  return zeige(wort);
}

function ausAdresse() {
  const q = new URLSearchParams(location.search).get("q") ?? "";
  feld.value = q;
  schliesse();
  return zeige(q);
}

/* ---------- Vorschläge ---------- */

let gewaehlt = -1;
let abfrage = 0;

function schliesse() {
  abfrage++;
  gewaehlt = -1;
  liste.hidden = true;
  liste.replaceChildren();
  feld.setAttribute("aria-expanded", "false");
  feld.removeAttribute("aria-activedescendant");
}

function markiere(i) {
  const optionen = [...liste.children];
  gewaehlt = (i + optionen.length + 1) % (optionen.length + 1);
  if (gewaehlt === optionen.length) gewaehlt = -1;
  optionen.forEach((o, j) => o.setAttribute("aria-selected", String(j === gewaehlt)));
  if (gewaehlt < 0) feld.removeAttribute("aria-activedescendant");
  else {
    feld.setAttribute("aria-activedescendant", optionen[gewaehlt].id);
    optionen[gewaehlt].scrollIntoView({ block: "nearest" });
  }
}

async function schlageVor() {
  const nummer = ++abfrage;
  const text = feld.value.trim();
  if (text.length < 2) return schliesse();
  let treffer;
  try {
    treffer = (await ladeWoerterbuch()).vorschlaege(text);
  } catch {
    return; // Die Suche selbst meldet Ladefehler
  }
  if (nummer !== abfrage) return;
  if (!treffer.length) return schliesse();
  gewaehlt = -1;
  feld.removeAttribute("aria-activedescendant");
  liste.replaceChildren(...treffer.map((t, i) => el("li", { id: `vorschlag-${i}`, role: "option", "aria-selected": "false", "data-wort": t.l }, el("b", { lang: "la" }, t.l), " ", el("span", { class: "wortart" }, WORTARTEN[t.a] ?? ""), el("span", { class: "kurz" }, t.kurz))));
  liste.hidden = false;
  feld.setAttribute("aria-expanded", "true");
}

feld.addEventListener("focus", () => ladeWoerterbuch().catch(() => {}), { once: true });
feld.addEventListener("input", schlageVor);
feld.addEventListener("blur", schliesse);
feld.addEventListener("keydown", (e) => {
  if (e.isComposing) return;
  if (e.key === "Escape" && !liste.hidden) {
    e.preventDefault(); // sonst leert der Browser das Suchfeld
    schliesse();
  } else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !liste.hidden) {
    e.preventDefault();
    markiere(gewaehlt + (e.key === "ArrowDown" ? 1 : gewaehlt < 0 ? 0 : -1));
  }
});
// pointerdown würde das Feld verlassen und die Liste schliessen, bevor der Klick ankommt
liste.addEventListener("pointerdown", (e) => e.preventDefault());
liste.addEventListener("mousedown", (e) => e.preventDefault());
liste.addEventListener("click", (e) => {
  const option = e.target.closest("[role=option]");
  if (option) geheZu(option.dataset.wort);
});
formular.addEventListener("submit", (e) => {
  e.preventDefault();
  geheZu(gewaehlt >= 0 ? liste.children[gewaehlt].dataset.wort : feld.value);
});

/* ---------- Navigation ---------- */

ergebnis.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="/?q="]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  geheZu(new URL(a.href).searchParams.get("q"));
  window.scrollTo(0, 0);
});
window.addEventListener("popstate", ausAdresse);
ausAdresse();
