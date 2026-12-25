# dictionary-data Specification

## Purpose

Sichert Umfang, Korrektheit, Herkunftsangabe und schnelle, kostenlose Auslieferung der Wörterbuchdaten, auf denen Suche und Einträge beruhen.

## Requirements

### Requirement: Mitgelieferte Daten
Das System SHALL alle Wörterbuchdaten mit der Website selbst ausliefern und zur Laufzeit keine fremden Dienste aufrufen.

#### Scenario: Suche ohne Drittanbieter
- **WHEN** jemand ein Wort sucht
- **THEN** gehen alle Netzwerkanfragen an die Adresse der Website selbst

### Requirement: Vollständiger Grundwortschatz
Das System SHALL für jedes Wort einer festgelegten Grundwortschatzliste mit mindestens 900 Wörtern einen Eintrag mit deutscher Übersetzung und den Pflichtangaben seiner Wortart enthalten.

#### Scenario: Bekannte Lücken geschlossen
- **WHEN** jemand `ingens`, `mori`, `credere` oder `ab` sucht
- **THEN** erscheint jeweils ein Eintrag mit deutscher Übersetzung

#### Scenario: Prüfung der Daten
- **WHEN** die Daten neu aufbereitet werden und ein Grundwort oder eine Pflichtangabe fehlt
- **THEN** schlägt die Aufbereitung fehl und nennt die betroffenen Wörter

### Requirement: Breiter Wortschatz
Das System SHALL zusätzlich zum Grundwortschatz die brauchbaren Einträge des deutschen Wiktionary enthalten, insgesamt mindestens 14'000.

#### Scenario: Wort ausserhalb des Grundwortschatzes
- **WHEN** ein Wort mit deutscher Bedeutung im verwendeten Wiktionary-Stand steht, aber nicht zum Grundwortschatz gehört
- **THEN** ist es über die Suche auffindbar

### Requirement: Keine geratenen Formen
Das System SHALL nur Formen anzeigen, die aus der Quelle stammen, von Hand gepflegt oder aus gesicherten Stammformen nach festen Regeln gebildet sind.

#### Scenario: Unvollständige Stammformen
- **WHEN** von einem Verb kein Perfektstamm bekannt ist
- **THEN** fehlen die Perfektformen, statt geraten zu werden

### Requirement: Quellenangabe
Das System SHALL Wiktionary als Quelle, die Lizenz CC BY-SA und den Hinweis auf vorgenommene Änderungen auf der Website nennen und von jedem übernommenen Eintrag zur Originalseite verlinken.

#### Scenario: Quelle am Eintrag
- **WHEN** ein aus Wiktionary übernommener Eintrag angezeigt wird
- **THEN** enthält er einen Link zur zugehörigen Wiktionary-Seite

### Requirement: Sparsames Laden
Das System SHALL bis zum ersten Suchergebnis höchstens 1,5 MB Wörterbuchdaten in komprimierter Form übertragen.

#### Scenario: Erste Suche
- **WHEN** jemand die Website erstmals öffnet und ein Wort sucht
- **THEN** bleiben die übertragenen Wörterbuchdaten unter 1,5 MB
