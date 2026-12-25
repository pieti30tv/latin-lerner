# Proposal

## Why

Die Website ist ein Geschenk für einen Verwandten, der Latein früher in der Schule hatte und wieder hineinfinden möchte. Bisher gibt es nur ein Grundgerüst (Navigation, Titel, Suchfeld ohne Funktion). Es fehlen das Wörterbuch, die Tabellen und verständliche Grammatikerklärungen.

## What Changes

- Die Suche funktioniert für Latein und Deutsch in einem gemeinsamen Feld, auch ohne Längenzeichen und mit gebeugten Formen (`regis` führt zu `rex`).
- Wörterbucheinträge erscheinen in klaren Abschnitten im Stil von duden.de, mit Angaben passend zur Wortart (z. B. Genitiv und Genus, Stammformen, Passiv, m/f/n).
- Die Wörterbuchdaten stammen aus Wiktionary, werden vorab aufbereitet und mit der Website ausgeliefert. Es gibt weder API noch Datenbank oder Server.
- Neue Seite **Tabellen** mit Deklinationen, Konjugationen, Adjektiven und Pronomen.
- Neue Seite **Grammatik** mit kurzen Erklärungen und Beispielen.
- Navigation und Layout werden professioneller und für Handy, Tablet und PC gestaltet. Farben, Schrift und Charakter des bisherigen Stils bleiben erhalten.
- Die Platzhalter „Pricing“, „Docs“, der Lorem-ipsum-Text und das extern geladene Platzhalter-Logo entfallen.

Nicht Teil dieser Version: Offline-App, Vokabeltrainer, Wort des Tages, Audio und seltene Wörter mit nur englischer Übersetzung.

## Capabilities

### New Capabilities

- `dictionary-search`: Wörter auf Latein und Deutsch finden, inklusive gebeugter Formen und toleranter Schreibweise.
- `dictionary-entries`: Inhalt und Darstellung eines Eintrags je nach Wortart.
- `dictionary-data`: Umfang, Qualität, Herkunft und Auslieferung der Wörterbuchdaten.
- `inflection-tables`: Nachschlageseite mit den Flexionstabellen.
- `grammar-guide`: Erklärte Grammatikregeln zum Lernen und Nachschlagen.
- `site-shell`: Navigation, Erscheinungsbild, Responsivität, Barrierefreiheit und Browser-Unterstützung.

### Modified Capabilities

Keine.

## Impact

- **Code:** `index.html`, `src/index.js`, `src/style.css` und `vite.config.js` werden überarbeitet. Neu sind zwei Seiten, JS-Module, Tests und ein Skript zur Datenaufbereitung.
- **Abhängigkeiten:** neu `vitest` und `@fontsource-variable/libre-franklin`. `vite` wandert nach `devDependencies`.
- **Daten:** aufbereitete Wiktionary-Daten im Repo. Sie stehen unter CC BY-SA und brauchen eine Quellenangabe. Der Code bleibt unter MIT.
- **Hosting:** statischer Build für Netlifys kostenlosen Plan, ebenso auf Cloudflare nutzbar.
