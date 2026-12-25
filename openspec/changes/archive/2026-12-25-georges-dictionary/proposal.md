# Proposal

## Why

Beim Übersetzen echter Texte findet das Wörterbuch nur rund 83 % der Wörter. Es fehlen auch geläufige Wörter wie `faustus`, `tunc` oder `misericordia`, weil das deutsche Wiktionary sie nicht enthält. Als Übersetzungshilfe ist die Website so nicht brauchbar.

## What Changes

- Das „Ausführliche lateinisch-deutsche Handwörterbuch“ von Karl Ernst Georges (1913, gemeinfrei) kommt vollständig dazu, mit rund 41'000 neuen Wörtern.
- Bestehende Einträge behalten alle Angaben und bekommen Wendungen und den ganzen Georges-Artikel zum Aufklappen dazu.
- Neue Einträge erscheinen im gleichen Aufbau wie die bisherigen.
- Die Suche erkennt angehängtes `-que`, `-ne` und `-ve` sowie Kurzformen des Perfekts wie `audisset`.
- Mehrere Wörter oder ein ganzer Satz lassen sich auf einmal nachschlagen.
- Ohne Treffer führen Links zu Online-Wörterbüchern, mit dem Wort schon eingesetzt.

## Capabilities

### New Capabilities
- `full-dictionary`: Vollständiger Wortschatz aus dem Georges mit Bedeutungen, Wendungen und ganzem Artikel
- `text-lookup`: Nachschlagen von Wörtern und Sätzen, wie sie in echten Texten stehen

### Modified Capabilities

Keine. Der Change ergänzt `dictionary-data`, `dictionary-search` und `dictionary-entries` aus dem noch nicht archivierten Change `latin-dictionary-app`.

## Impact

- `scripts/data/`, `src/dict/`, `src/ansicht/eintrag.js`, `src/index.js`, `src/style.css`, Tests, README, Quellenangabe im Fuss
- `public/data/` wächst auf rund 10 MB komprimiert, pro Suche wird weiterhin nur ein kleiner Teil geladen
- Keine neuen npm-Pakete und keine laufenden Kosten
