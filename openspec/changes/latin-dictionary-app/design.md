# Design

## Context

Motivation: siehe proposal.md. Ausgangslage im Code:

- Eine Seite (`index.html`) mit Vite 8, einem Stylesheet und wenigen Zeilen JS. Es gibt keine Tests.
- `src/index.js` wird ohne `type="module"` eingebunden und kann deshalb keine Module importieren.
- Das Burger-Menü ist eine unsichtbare Checkbox. `position: flex` im CSS ist ungültig und wirkungslos.
- Schrift und Logo kommen von fremden Servern.

Geprüfte Datenquelle: der Kaikki-Export des deutschen Wiktionary (Dump vom 2026-12-01, 54 MB JSONL).

- Rund 17'000 Grundwörter, davon 8'557 Nomen, 3'758 Adjektive und 1'374 Verben.
- Nomen haben zu etwa 99 % Genus und Genitiv.
- Verben stehen unter dem Infinitiv (`amare`), nicht unter `amo`.
- Verbformen sind nur über das Feld `pronouns` beschriftet, vermischt mit Überschriften wie „1. Person Singular“.
- Nur 544 Adjektive haben Formen, und deren Genus-Angaben sind um eine Spalte verschoben (`dextra` als `masculine`).
- Lautschrift fehlt fast immer. Vorhandene ist teils unbrauchbar (`ordo` mit deutschem `ʁ`).

## Goals / Non-Goals

**Goals:**
- Statischer Build ohne Laufzeitdienste
- Reproduzierbare Datenaufbereitung mit automatischer Prüfung
- Sprachlogik (Normalisierung, Flexion, Aussprache) als reine, testbare Funktionen

**Non-Goals:**
- Kein Framework, kein TypeScript, keine Suchbibliothek
- Kein Zerlegen angehängter Partikel (`-que`, `-ne`, `-ve`)
- Keine Volltextsuche in Beispielsätzen oder Grammatiktexten

## Decisions

### 1. Daten vorab aufbereiten statt live abfragen
`npm run data` erzeugt die JSON-Dateien. Sie werden eingecheckt, damit der Netlify-Build nur `vite build` ausführt. Rohdaten liegen in einem von Git ignorierten Cache.

Alternativen: Die Live-Abfrage der Wiktionary-API erlaubt CORS, liefert aber Wikitext, hat Lücken und kann ausfallen. Supabase brächte ein Konto und einen Dienst zum Pflegen ohne Nutzen für unveränderliche Daten.

### 2. Drei Quellen mit klarer Rangfolge
1. `data/overrides.json`: von Hand gepflegte Ergänzungen und Korrekturen, gewinnt immer
2. Deutsches Wiktionary: Bedeutungen, Nomenformen, Stammformen
3. Englisches Wiktionary: nur Formen und Vokallängen, wo die deutsche Quelle nichts hat

Englische Bedeutungen werden nicht übernommen. Der englische Export ist 1,25 GB gross und wird deshalb einmal gestreamt und auf benötigte Wörter gefiltert, statt tausende Einzelabfragen zu stellen. Der reduzierte Auszug wird gecacht.

Der Parser liest Adjektivformen des deutschen Exports wegen der verschobenen Angaben nicht über `tags`, sondern über die Reihenfolge der Zellen. Bei Formen gilt im Widerspruch die englische Quelle, weil Stichproben in der deutschen viele Tippfehler zeigten. Jeder Widerspruch erscheint im Prüfbericht. Bedeutungen stammen immer aus der deutschen Quelle oder aus `overrides.json`. Vorhandene Lautschrift wird ignoriert.

### 3. Grundwortschatzliste als Qualitätsschranke
`data/core.json` enthält mindestens 900 häufige Wörter mit Rang. Naheliegende Vorlage ist der Latin Core des Dickinson College. Seine Lizenz ist geprüft (CC BY-SA 3.0), die Liste umfasst 993 Wörter. Die Aufbereitung bricht ab, wenn einem Grundwort Übersetzung oder Pflichtangaben fehlen. Der Rang steuert auch die Trefferreihenfolge.

### 4. Aufgeteilte Dateien

```
public/data/
  index.json        Grundwörter, Kurzbedeutung, Rang, deutsche Suchbegriffe
  forms/<xx>.json   gebeugte Form --> Grundform + Bestimmung
  entries/<xx>.json vollständige Einträge
```

Der Index lädt beim ersten Fokus des Suchfelds oder bei einer Adresse mit Suche. Die anderen Dateien laden nach den ersten zwei Buchstaben der normalisierten Form. Das hält die erste Suche unter der Grenze aus der Spec. Die Dateien tragen eine Versionsangabe in der Adresse, damit ein Update nicht mit alten Dateien aus dem Browser-Cache gemischt wird.

Alternative: eine einzige Datei wäre einfacher, wächst mit allen gebeugten Formen aber deutlich über die Grenze.

### 5. Verbformen berechnen, Nomenformen übernehmen
Nomentabellen kommen direkt aus der Quelle. Verbtabellen erzeugt `src/latin/conjugate.js` aus Stammformen und Konjugationsklasse. Dasselbe Modul liefert die Formen für den Suchindex, damit Anzeige und Suche nie auseinanderlaufen. Die acht unregelmässigen Verben und ihre Komposita nutzen feste Tabellen.

Passiv wird nur gebildet, wenn die Quelle das Verb als transitiv ausweist oder eine Ergänzung es erlaubt. Sonst steht dort ein kurzer Hinweis.

### 6. Aussprache aus Regeln
`src/latin/pronounce.js` berechnet Silben, Betonung und klassische Lautschrift aus der Schreibweise mit Längenzeichen. Fehlen diese, bleibt der Abschnitt weg.

### 7. Drei echte HTML-Seiten
`index.html`, `tabellen.html` und `grammatik.html` als Vite-Einstiege. So bleiben Tabellen und Grammatik ohne JS lesbar, und es braucht keinen Router und keine Weiterleitungsregeln. Kopf und Fuss stehen einmal als Vorlage und werden beim Build durch ein kleines eigenes Vite-Plugin im Ordner `seiten/` eingesetzt.

Die Tabellen erzeugt dasselbe Plugin aus den Flexionsmodulen. Damit stimmen sie mit den Wörterbucheinträgen überein. Die Suche steht in der Adresse als `/?q=rex`.

### 8. Stil weiterentwickeln
Die bisherigen Farben werden CSS-Variablen: Creme `hsl(40 100% 97%)`, Gelb `hsl(49 77% 66%)`, Dunkel `#232323`. Gelb dient nur als Fläche oder Markierung. Text und Endungen nutzen das dunklere `hsl(49 77% 25%)`, weil Gelb auf Creme zu wenig Kontrast hat. Das Menü wird ein echter Button mit `aria-expanded`. Das Logo wird ein eigener SVG-Schriftzug.

### 9. Sichere Ausgabe
Suchbegriffe und Wörterbuchtexte werden mit `textContent` und DOM-Methoden eingesetzt, nie mit `innerHTML`.

### 10. Sprache der Oberfläche
`lang="de"`, lateinische Teile mit `lang="la"`. Eigene Texte verwenden die Schweizer Schreibweise mit `ss`. Texte aus Wiktionary bleiben unverändert.

## Risks / Trade-offs

- [Falsche Formen durch Fehler in Quelle oder Regeln] → Tests gegen bekannte Paradigmen, Abgleich berechneter Verbformen mit der Quelle und ein Prüfbericht zu Abweichungen
- [Von Hand ergänzte Übersetzungen enthalten Fehler] → getrennt in `overrides.json`, damit Julian sie gezielt durchsehen kann
- [Das Format des Kaikki-Exports ändert sich] → die fertigen Daten sind eingecheckt, die Website läuft unabhängig weiter
- [Das Repo wächst durch Datenupdates] → Aktualisierung nur bei Bedarf und stabile Sortierung für kleine Diffs
- [Deutsch → Latein beruht auf Bedeutungstexten und trifft nicht immer das beste Wort] → exakte Übersetzungen und Grundwortschatz zuerst
- [Safari lässt sich im Entwicklungscontainer nicht prüfen] → Test mit WebKit über Playwright, falls lauffähig, und eine kurze Kontrolle auf einem echten iPhone durch Julian

## Migration Plan

1. `netlify.toml` legt Build-Befehl `npm run build` und Ausgabeordner `dist` fest.
2. Julian verbindet das GitHub-Repo mit Netlify.
3. Rückweg: in Netlify einen früheren Deploy wieder veröffentlichen.
