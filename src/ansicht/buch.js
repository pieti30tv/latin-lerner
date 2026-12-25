// Das Menüsymbol: drei Striche, die sich in ein aufgeschlagenes Buch verwandeln.

/** Gleich lang wie --lang in style.css. */
export const DAUER = 350;

// Jeder Strich hat in beiden Zuständen gleich viele Punkte: Startpunkt, danach je drei pro Kurve.
const BUCH = [
  // Oberer Strich: Seitenoberkanten, die Enden klappen als Aussenkanten nach unten
  [[3, 18.5], [3, 13], [3, 8], [3, 4], [8, 3], [13, 3.5], [16, 6.5], [19, 3.5], [24, 3], [29, 4], [29, 8], [29, 13], [29, 18.5]],
  // Mittlerer Strich: Buchrücken
  [[16, 6.5], [16, 11], [16, 16], [16, 21]],
  // Unterer Strich: Unterkanten
  [[3, 18.5], [8, 17.5], [13, 18], [16, 21], [19, 18], [24, 17.5], [29, 18.5]],
];
const STRICHE = BUCH.map((punkte, i) => punkte.map((_, j) => [4 + (24 * j) / (punkte.length - 1), 5 + i * 7]));

const zahl = (x) => String(Math.round(x * 100) / 100);

/** Pfade für den Stand t: 0 = drei Striche, 1 = Buch. */
export function pfade(t) {
  return STRICHE.map((strich, i) => {
    const [start, ...rest] = strich.map(([x, y], j) => `${zahl(x + (BUCH[i][j][0] - x) * t)} ${zahl(y + (BUCH[i][j][1] - y) * t)}`);
    return `M${start}C${rest.join(" ")}`;
  });
}

/** Liefert eine Funktion, die das Symbol zum Ziel (0 oder 1) bewegt, immer vom aktuellen Stand aus. */
export function buchSymbol(zeichne, { ruhig = () => false, naechstesBild = requestAnimationFrame } = {}) {
  let stand = 0;
  let lauf = 0;
  return (ziel) => {
    const nummer = ++lauf;
    const von = stand;
    const dauer = DAUER * Math.abs(ziel - von);
    const setze = (t) => zeichne(pfade((stand = t)));
    if (ruhig() || !dauer) return setze(ziel);
    let beginn;
    const bild = (zeit) => {
      if (nummer !== lauf) return;
      beginn ??= zeit;
      const anteil = Math.min((zeit - beginn) / dauer, 1);
      setze(anteil === 1 ? ziel : von + (ziel - von) * (1 - (1 - anteil) ** 3));
      if (anteil < 1) naechstesBild(bild);
    };
    naechstesBild(bild);
  };
}
