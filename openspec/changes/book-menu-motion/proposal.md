# Proposal

## Why

Die Animationen wirken uneinheitlich: Titel und Suchfeld gleiten langsam ein, Menü, Vorschläge, Ergebnisse und Tabellen erscheinen schlagartig. Das Handy-Menü ist ausserdem nur eine einfache Liste und passt nicht zu einem persönlichen Geschenk rund um ein Wörterbuch.

## What Changes

- Auf dem Handy ersetzt ein Burger-Symbol die Textschaltfläche. Beim Öffnen verwandelt es sich in ein aufgeschlagenes Buch, beim Schliessen wieder zurück.
- Das Handy-Menü nimmt die ganze Seite ein und ist leicht durchsichtig. Die Menüpunkte sind wie Wörterbucheinträge gestaltet.
- Tablet und PC behalten die drei sichtbaren Links.
- Alle Bewegungen folgen derselben Sprache: zwei Geschwindigkeiten, eine Kurve, Öffnen von einer Kante aus wie bei einem Buch.
- Ergebnisse, Vorschläge und aufklappbare Tabellen bekommen passende Übergänge.
- Kein Glaseffekt, kein Leuchten, kein Federn, keine Farbverläufe und keine Dauerbewegung.

## Capabilities

### New Capabilities
- `phone-menu`: Ganzseitiges Handy-Menü mit Buch-Symbol, Bedienung und Inhalt
- `page-motion`: Einheitliche Bewegungen der Website und deren Grenzen

### Modified Capabilities

Keine. Das Verhalten baut auf `site-shell` aus dem noch nicht archivierten Change `latin-dictionary-app` auf und widerspricht ihm nicht.

## Impact

- `src/style.css`, `src/rahmen.js`, `src/index.js`, `src/ansicht/eintrag.js`, `seiten/seiten-plugin.js`, `index.html`, `tabellen.html`, `grammatik.html`
- Neues Modul für das Buch-Symbol, dazu Tests
- Keine neuen Abhängigkeiten
- `latin-dictionary-app` muss vor diesem Change archiviert werden
