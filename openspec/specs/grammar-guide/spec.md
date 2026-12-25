# grammar-guide Specification

## Purpose

Erklärt die wichtigsten Grammatikregeln so, dass jemand mit vergessenem Schullatein sie wieder versteht und später schnell nachschlagen kann.

## Requirements

### Requirement: Themen der Grammatik
Das System SHALL Aussprache und Betonung, die Fälle, die Zeiten, Indikativ und Konjunktiv, Aktiv und Passiv, Deponentien, Partizipien, AcI und Ablativus absolutus erklären.

#### Scenario: Themenübersicht
- **WHEN** jemand die Grammatikseite öffnet
- **THEN** zeigt ein Inhaltsverzeichnis alle Themen, geordnet von den Grundlagen zu den schwierigeren

### Requirement: Verständlich für Wiedereinsteiger
Das System SHALL jedes Thema mit einer kurzen Erklärung in einfacher Sprache beginnen und mindestens ein lateinisches Beispiel mit deutscher Übersetzung zeigen. Fachbegriffe MUST beim ersten Auftreten erklärt werden.

#### Scenario: Thema AcI
- **WHEN** jemand das Thema AcI liest
- **THEN** wird die Abkürzung ausgeschrieben und erklärt, gefolgt von einem übersetzten Beispielsatz

### Requirement: Schnelles Nachschlagen
Das System SHALL jedes Thema mit einer kurzen Merkhilfe versehen und über eine eigene Adresse verlinkbar machen.

#### Scenario: Merkhilfe
- **WHEN** jemand zu einem Thema springt
- **THEN** ist die Kernregel optisch hervorgehoben, ohne dass der ganze Text gelesen werden muss

### Requirement: Verbindung zu den Tabellen
Das System SHALL aus Grammatikthemen zu den passenden Tabellen verlinken.

#### Scenario: Von den Fällen zur Tabelle
- **WHEN** jemand im Thema Fälle dem Link zu den Deklinationen folgt
- **THEN** öffnet sich der entsprechende Abschnitt der Tabellenseite

### Requirement: Fest eingebaut
Das System SHALL die Grammatikinhalte als festen Bestandteil der Seite ausliefern, ohne sie nachzuladen.

#### Scenario: Ohne JavaScript
- **WHEN** jemand die Grammatikseite mit deaktiviertem JavaScript öffnet
- **THEN** sind alle Erklärungen lesbar
