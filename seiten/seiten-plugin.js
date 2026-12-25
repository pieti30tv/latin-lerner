// Setzt Kopf, Fuss und die erzeugten Tabellen in die HTML-Seiten ein.
import { pfade } from "../src/ansicht/buch.js";
import { tabellenSeite } from "./tabellen-seite.js";

const SEITEN = [
  ["/index.html", "/", "Suchen", "quaerō, quaerere", "Wörter auf Latein und Deutsch nachschlagen"],
  ["/tabellen.html", "/tabellen.html", "Tabellen", "tabula, tabulae", "Alle Formen von Nomen, Adjektiven, Pronomen und Verben"],
  ["/grammatik.html", "/grammatik.html", "Grammatik", "grammatica, grammaticae", "Regeln einfach erklärt, mit Beispielen"],
];

const LOGO = `<svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#ebd367"/><path d="M10 5h12v3H10zM11 11h4.5v12H23v4H11z" fill="#232323"/></svg>`;

const SYMBOL = `<svg width="32" height="26" viewBox="0 0 32 26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pfade(0).map((d) => `<path d="${d}"/>`).join("")}</svg>`;

// Das Skript steht vor dem Menü, damit es beim Laden nicht kurz aufblitzt
const kopf = (aktuell) => `<script>document.documentElement.classList.add("js")</script>
<a class="sprung" href="#inhalt">Zum Inhalt springen</a>
<header class="leiste">
  <div class="leiste-innen">
    <a class="logo" href="/">${LOGO}<span>Latein Trainer</span></a>
    <button class="menutaste" type="button" aria-expanded="false" aria-controls="hauptmenu">${SYMBOL}<span>Menü</span></button>
    <nav id="hauptmenu" class="menu" aria-label="Hauptmenü">
      <ul>${SEITEN.map(([pfad, href, name, latein, erklaerung]) => `<li><a href="${href}"${pfad === aktuell ? ' aria-current="page"' : ""}><b>${name}</b> <i lang="la">${latein}</i> <span>${erklaerung}</span></a></li>`).join("")}</ul>
    </nav>
  </div>
</header>`;

const FUSS = `<footer class="fuss">
  <div class="fuss-innen">
    <p>Copyright <span id="copyright">2026</span> by Julian Clement</p>
    <p>Die Wörterbuchdaten stammen aus dem <a href="https://de.wiktionary.org/">deutschen</a> und <a href="https://en.wiktionary.org/">englischen Wiktionary</a> (Lizenz <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.de">CC BY-SA 4.0</a>), aufbereitet von <a href="https://kaikki.org/">Kaikki</a>. Die Wendungen und ausführlichen Artikel stammen aus Karl Ernst Georges, <a href="http://www.zeno.org/Georges-1913">Ausführliches lateinisch-deutsches Handwörterbuch</a> (1913, gemeinfrei), in der <a href="https://github.com/Poliorcetes/Georges-Lateinisch-Deutsch">Datenfassung von Poliorcetes</a>. Der Grundwortschatz beruht auf dem <a href="https://dcc.dickinson.edu/vocab/core-vocabulary">Latin Core Vocabulary</a> der Dickinson College Commentaries (<a href="https://creativecommons.org/licenses/by-sa/3.0/deed.de">CC BY-SA 3.0</a>). Die Daten wurden für diese Website bearbeitet und ergänzt und stehen ebenfalls unter CC BY-SA 4.0.</p>
  </div>
</footer>`;

export function seiten() {
  return {
    name: "latein-seiten",
    transformIndexHtml: {
      order: "pre",
      handler: (html, { path }) =>
        html
          .replace("<!--KOPF-->", () => kopf(path === "/" ? "/index.html" : path))
          .replace("<!--FUSS-->", () => FUSS)
          .replace("<!--TABELLEN-->", () => tabellenSeite()),
    },
  };
}
