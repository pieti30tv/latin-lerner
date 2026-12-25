# Design

## Context

Das Projekt nutzt reines HTML, CSS und JavaScript. Kopf und Menü setzt `seiten/seiten-plugin.js` beim Build ein, `src/rahmen.js` steuert sie. Die einzige Animation ist `fadeIn`. Ziele sind Safari ab 16.4 und Firefox ab 115.

## Goals / Non-Goals

**Goals:**
- Eine kleine, wiederverwendbare Bewegungssprache in CSS
- Ein Buch-Symbol, das wirklich aus den drei Strichen entsteht

**Non-Goals:**
- Animationsbibliothek
- Übergänge zwischen den drei Seiten
- Animiertes Zuklappen der Tabellen: Das geht noch nicht in allen Zielbrowsern

## Decisions

### Gemeinsame Werte
`--kurz` (150 ms), `--lang` (350 ms) und `--kurve` stehen einmal in `:root`. Es gibt zwei Bewegungen: `umblaettern` dreht Seitenkopf und Ergebnis leicht um die linke Kante, `aufklappen` öffnet Listen und Tabellen per `clip-path` von oben. Das Menü öffnet sich per `clip-path` von der Mitte, dem Buchrücken. Verworfen: zeitversetztes Einfliegen einzelner Zeilen, das wirkt schnell nach Baukasten und bremst.

Auf Tabellen- und Grammatikseite bewegt sich nur der Kopf. Eine sehr lange Seite perspektivisch zu drehen, würde bei Direktlinks sichtbar springen.

### Symbol per Punkt-Interpolation
Jeder Strich ist ein SVG-Pfad, der in beiden Zuständen gleich viele Punkte hat. JavaScript mischt die Koordinaten:

- oberer Strich: Seitenoberkanten, seine Enden klappen als Aussenkanten nach unten
- mittlerer Strich: Buchrücken
- unterer Strich: Unterkante

Alternativen: Die CSS-Eigenschaft `d` fehlt in Safari. Zwei überblendete Symbole wären keine echte Verwandlung. Die Umkehr startet beim aktuellen Stand.

### Menü
`position: fixed` im Kopf, Hintergrund `rgb(35 35 35 / 0.94)` ohne Unschärfe. Logo und Taste liegen darüber. `inert` sperrt Hauptteil und Fuss, `overflow: hidden` das Scrollen. Eine Medienabfrage schliesst das Menü über 640 Pixel.

Die Klasse `js` setzt ein kleines Skript direkt vor dem Kopf. Sonst würde das Menü beim Laden kurz aufblitzen.

Neben dem Symbol steht „Menü“ oder „Schliessen“, weil das Symbol allein nicht allen geläufig ist. Unter 360 Pixel ist der Text nur für Screenreader da.

### Reduzierte Bewegung
Eine globale CSS-Regel schaltet Animationen und Übergänge ab. Das Symbol springt dann direkt in den Endzustand.

## Risks / Trade-offs

- [Durchscheinender Text stört beim Lesen] → hohe Deckkraft, Kontrast für den hellsten und dunkelsten Hintergrund berechnet
- [Drehung erzeugt seitliches Scrollen] → die rechte Kante kippt nach hinten, geprüft bei 320 Pixel während der Bewegung
- [Suchvorschläge wirken träge] → die Liste ist sofort bedienbar und klappt nur beim ersten Erscheinen auf
