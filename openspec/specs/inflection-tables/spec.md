# inflection-tables Specification

## Purpose

Bietet die wichtigsten lateinischen Flexionstabellen an einem Ort zum schnellen Nachschlagen, sofort verfügbar und auf jedem Gerät lesbar.

## Requirements

### Requirement: Umfang der Tabellen
Das System SHALL Tabellen für die fünf Deklinationen, die Adjektive, die Steigerung, die wichtigsten Pronomen, die Konjugationen und die wichtigsten unregelmässigen Verben anbieten.

#### Scenario: Nomen
- **WHEN** jemand die Tabellenseite öffnet
- **THEN** findet sich für jede der fünf Deklinationen ein Beispielwort in allen Fällen, einschliesslich der Neutra und der i-Stämme

#### Scenario: Verben
- **WHEN** jemand den Abschnitt der Verben öffnet
- **THEN** sind a-, e-, i-, konsonantische und gemischte Konjugation in Indikativ und Konjunktiv, Aktiv und Passiv enthalten

#### Scenario: Unregelmässige Verben
- **WHEN** jemand die unregelmässigen Verben öffnet
- **THEN** sind `esse`, `posse`, `īre`, `ferre`, `velle`, `nōlle`, `mālle` und `fierī` enthalten

### Requirement: Sofort verfügbar
Das System SHALL die Tabellen als festen Bestandteil der Seite ausliefern, ohne sie nachzuladen.

#### Scenario: Ohne JavaScript
- **WHEN** jemand die Tabellenseite mit deaktiviertem JavaScript öffnet
- **THEN** sind alle Tabellen lesbar

### Requirement: Hervorgehobene Endungen
Das System SHALL die Endungen in den Tabellen vom Stamm unterscheidbar hervorheben, und zwar nicht allein durch Farbe.

#### Scenario: Endung erkennen
- **WHEN** jemand die Tabelle der a-Deklination ansieht
- **THEN** ist bei `puellae` die Endung `ae` farblich und durch die Schriftstärke abgesetzt

### Requirement: Direkt ansteuerbare Abschnitte
Das System SHALL ein Inhaltsverzeichnis und für jede Tabelle eine eigene, verlinkbare Adresse anbieten.

#### Scenario: Direktlink
- **WHEN** jemand den Link zur 3. Deklination öffnet
- **THEN** steht diese Tabelle sichtbar im Bild und wird nicht von der Navigation verdeckt

### Requirement: Lesbar auf kleinen Bildschirmen
Das System SHALL Tabellen auf schmalen Bildschirmen lesbar halten, ohne dass die ganze Seite horizontal scrollt.

#### Scenario: Handy
- **WHEN** die Seite 320 Pixel breit ist
- **THEN** scrollt höchstens die einzelne Tabelle horizontal und ihre Zeilenbeschriftung bleibt sichtbar
