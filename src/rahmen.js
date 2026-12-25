// Auf jeder Seite: Handy-Menü und Jahreszahl.
import { buchSymbol } from "./ansicht/buch.js";

document.getElementById("copyright").textContent = new Date().getFullYear();

const taste = document.querySelector(".menutaste");
const text = taste.querySelector("span");
const striche = taste.querySelectorAll("path");
const menu = document.getElementById("hauptmenu");
const dahinter = document.querySelectorAll(".sprung, main, .fuss");
const wenigBewegung = matchMedia("(prefers-reduced-motion: reduce)");

const bewegeSymbol = buchSymbol((pfade) => pfade.forEach((d, i) => striche[i].setAttribute("d", d)), { ruhig: () => wenigBewegung.matches });
const istOffen = () => taste.getAttribute("aria-expanded") === "true";

function setze(offen) {
  if (offen === istOffen()) return;
  taste.setAttribute("aria-expanded", String(offen));
  text.textContent = offen ? "Schliessen" : "Menü";
  menu.classList.toggle("offen", offen);
  document.documentElement.classList.toggle("menu-offen", offen);
  for (const teil of dahinter) teil.inert = offen;
  bewegeSymbol(offen ? 1 : 0);
}

taste.addEventListener("click", () => setze(!istOffen()));
menu.addEventListener("click", (e) => e.target.closest("a") && setze(false));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && istOffen()) {
    setze(false);
    taste.focus();
  }
});
matchMedia("(max-width: 640px)").addEventListener("change", (e) => !e.matches && setze(false));
