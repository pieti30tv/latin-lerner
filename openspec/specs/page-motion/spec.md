# page-motion Specification

## Purpose

Legt fest, wie sich Inhalte auf der Website bewegen, damit alles zusammenpasst, ruhig wirkt und niemanden behindert.

## Requirements

### Requirement: Einheitliche Bewegungen
Das System SHALL für alle Bewegungen genau zwei Geschwindigkeiten und eine gemeinsame Bewegungskurve verwenden: höchstens 0,2 Sekunden für Reaktionen und höchstens 0,4 Sekunden für Inhalte, die sich öffnen.

#### Scenario: Menü und Vorschläge
- **WHEN** jemand das Menü und danach die Vorschläge öffnet
- **THEN** öffnen sich beide gleich schnell und mit derselben Kurve

### Requirement: Inhalte öffnen sich wie ein Buch
Das System SHALL Seitenkopf, Ergebnisse, Vorschläge und vom Nutzer aufgeklappte Tabellen von einer Kante aus öffnen, statt sie schlagartig zu zeigen.

#### Scenario: Suchergebnis
- **WHEN** ein Ergebnis erscheint
- **THEN** legt es sich als Ganzes wie eine umgeblätterte Seite hin, ohne dass Zeilen einzeln einfliegen

#### Scenario: Weitertippen
- **WHEN** Vorschläge sichtbar sind und jemand weitertippt
- **THEN** ändert sich der Inhalt, ohne dass die Liste erneut aufklappt

#### Scenario: Tabelle aufklappen
- **WHEN** jemand eine Tabelle aufklappt
- **THEN** öffnet sie sich von oben nach unten

### Requirement: Bewegung nur mit Anlass
Das System SHALL Inhalte nur bei Seitenaufruf oder als Reaktion auf eine Eingabe bewegen und die Bedienung dabei nie blockieren.

#### Scenario: Ruhende Seite
- **WHEN** eine Seite geladen ist und niemand etwas eingibt
- **THEN** bewegt sich nichts

#### Scenario: Kein seitliches Verrutschen
- **WHEN** sich Inhalte auf einem 320 Pixel breiten Bildschirm öffnen
- **THEN** entsteht dabei kein horizontales Scrollen der Seite

### Requirement: Reduzierte Bewegung
Das System SHALL alle Bewegungen weglassen, wenn im Betriebssystem reduzierte Bewegung eingestellt ist.

#### Scenario: Menü ohne Bewegung
- **WHEN** reduzierte Bewegung eingestellt ist und jemand das Menü öffnet
- **THEN** erscheinen Menü und Buch sofort im Endzustand
