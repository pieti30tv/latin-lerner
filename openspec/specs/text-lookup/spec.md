# text-lookup Specification

## Purpose

Hilft beim Übersetzen, indem Wörter so gefunden werden, wie sie im Text stehen: gebeugt, verkürzt, mit angehängten Silben oder als ganzer Satz.

## Requirements

### Requirement: Abdeckung echter Texte
Das System SHALL in Prosatexten von Caesar, Cicero, Livius und Seneca mindestens 95 % und bei Vergil und Ovid mindestens 90 % der Wörter finden.

#### Scenario: Messung
- **WHEN** die Abdeckung an je einem Buch oder Brief dieser Autoren gemessen wird
- **THEN** werden die Werte erreicht und im README dokumentiert

### Requirement: Angehängte Silben
Das System SHALL `-que`, `-ne` und `-ve` am Wortende abtrennen, wenn das Wort sonst nicht gefunden wird, und die Silbe erklären.

#### Scenario: Wort mit -que
- **WHEN** jemand `virumque` sucht
- **THEN** erscheint `vir` mit dem Hinweis, dass `-que` „und“ bedeutet

#### Scenario: Wort, das nur so aussieht
- **WHEN** jemand `quoque` sucht
- **THEN** erscheint `quoque` ohne Abtrennung

### Requirement: Kurzformen des Perfekts
Das System SHALL verkürzte Perfektformen und die 3. Person Plural auf `-ēre` zum Verb führen.

#### Scenario: Verkürzte Form
- **WHEN** jemand `audisset` oder `amavere` sucht
- **THEN** erscheint `audīre` beziehungsweise `amāre` mit der passenden Bestimmung

### Requirement: Mehrere Wörter nachschlagen
Das System SHALL bei mehreren eingegebenen Wörtern ohne gemeinsamen Treffer jedes Wort einzeln nachschlagen, in der Reihenfolge der Eingabe.

#### Scenario: Satz
- **WHEN** jemand `Arma virumque cano` sucht
- **THEN** erscheinen nacheinander Treffer zu allen drei Wörtern mit Bedeutung und Bestimmung der Form

#### Scenario: Wendung
- **WHEN** die eingegebenen Wörter zusammen in einer Wendung eines gefundenen Eintrags vorkommen
- **THEN** erscheint diese Wendung mit ihrer Übersetzung zuoberst

### Requirement: Weiter zu Online-Wörterbüchern
Das System SHALL bei einem unbekannten Wort Links zu Online-Wörterbüchern anbieten, in die das Wort schon eingesetzt ist, ohne selbst Daten an sie zu senden.

#### Scenario: Unbekanntes Wort
- **WHEN** eine Suche nichts findet
- **THEN** erscheinen die Links und beim blossen Anzeigen geht keine Anfrage an fremde Adressen
