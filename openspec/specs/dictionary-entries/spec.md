# dictionary-entries Specification

## Purpose

Legt fest, welche Angaben ein Wörterbucheintrag je nach Wortart zeigt und wie sie übersichtlich im Stil von duden.de dargestellt werden.

## Requirements

### Requirement: Aufbau eines Eintrags
Das System SHALL jeden Eintrag in beschriftete Abschnitte gliedern: Kopf mit Stichwort und Wortart, Bedeutungen, Aussprache und Grammatik. Abschnitte ohne Daten MUST entfallen.

#### Scenario: Mehrere Bedeutungen
- **WHEN** ein Wort mehrere Bedeutungen hat
- **THEN** erscheinen sie als nummerierte Liste

#### Scenario: Fehlende Angabe
- **WHEN** zu einem Abschnitt keine Daten vorliegen
- **THEN** erscheint weder eine leere Überschrift noch ein Platzhalter

### Requirement: Ausgeschriebene Fachbegriffe
Das System SHALL grammatische Angaben ausschreiben, zum Beispiel „Genitiv“ statt „Gen.“, und das Stichwort mit Längenzeichen zeigen, soweit bekannt.

#### Scenario: Angaben beim Nomen
- **WHEN** der Eintrag `rēx` angezeigt wird
- **THEN** stehen dort „Genitiv“ und „Maskulinum“ ausgeschrieben

### Requirement: Angaben bei Nomen
Das System SHALL bei Nomen Genitiv Singular, Genus und Deklination sowie eine Tabelle aller Fälle in Singular und Plural zeigen.

#### Scenario: Nomen der 3. Deklination
- **WHEN** der Eintrag `rēx` angezeigt wird
- **THEN** zeigt er den Genitiv `rēgis`, das Genus Maskulinum, die 3. Deklination und die Falltabelle

#### Scenario: Nomen nur im Plural
- **WHEN** ein Nomen nur im Plural vorkommt
- **THEN** zeigt der Eintrag den Genitiv Plural und weist darauf hin

### Requirement: Angaben bei Verben
Das System SHALL bei Verben die Stammformen, die Konjugationsklasse und Konjugationstabellen für Aktiv und Passiv zeigen.

#### Scenario: Regelmässiges Verb
- **WHEN** der Eintrag `amāre` angezeigt wird
- **THEN** zeigt er `amō, amāre, amāvī, amātum`, die a-Konjugation und Tabellen für Aktiv und Passiv

#### Scenario: Deponens
- **WHEN** der Eintrag `hortārī` angezeigt wird
- **THEN** erklärt ein Hinweis, dass das Verb passive Formen, aber aktive Bedeutung hat, und es erscheint keine Aktivtabelle

#### Scenario: Unregelmässiges Verb
- **WHEN** der Eintrag `esse` angezeigt wird
- **THEN** zeigt er die korrekten unregelmässigen Formen und keine erfundenen Passivformen

### Requirement: Angaben bei Adjektiven
Das System SHALL bei Adjektiven die Nominativformen für Maskulinum, Femininum und Neutrum, den Genitiv Singular, die Steigerung und das Adverb zeigen, soweit sie gebräuchlich sind.

#### Scenario: Adjektiv mit Nebenformen
- **WHEN** der Eintrag `dexter` angezeigt wird
- **THEN** zeigt er `dexter` als Maskulinum, `dextra` und `dextera` als Femininum sowie `dextrum` und `dexterum` als Neutrum

#### Scenario: Einendiges Adjektiv
- **WHEN** der Eintrag `ingēns` angezeigt wird
- **THEN** zeigt er dieselbe Form für alle drei Genera und den Genitiv `ingentis`

### Requirement: Angaben bei anderen Wortarten
Das System SHALL bei Präpositionen den verlangten Fall und bei Pronomen und veränderlichen Zahlwörtern die Formen zeigen. Bei Konjunktionen SHALL es den verlangten Modus zeigen, soweit bekannt.

#### Scenario: Präposition
- **WHEN** der Eintrag `ab` angezeigt wird
- **THEN** steht dort, dass die Präposition mit dem Ablativ steht

#### Scenario: Unveränderliches Wort
- **WHEN** ein Adverb angezeigt wird
- **THEN** erscheinen weder Genus noch Genitiv

### Requirement: Aussprache
Das System SHALL zu jedem lateinischen Stichwort mit bekannten Vokallängen die klassische Aussprache als Lautschrift und die betonte Silbe zeigen.

#### Scenario: Betonung
- **WHEN** der Eintrag `amāre` angezeigt wird
- **THEN** ist die Silbe `mā` als betont erkennbar und die Lautschrift lautet `[aˈmaːrɛ]`

#### Scenario: Unbekannte Vokallängen
- **WHEN** die Vokallängen eines Wortes nicht bekannt sind
- **THEN** entfällt die Lautschrift, statt eine möglicherweise falsche zu zeigen

### Requirement: Verknüpfung mit den Tabellen
Das System SHALL von der Deklination oder Konjugation eines Eintrags direkt zur passenden allgemeinen Tabelle verlinken.

#### Scenario: Link zur Deklination
- **WHEN** jemand beim Eintrag `rēx` auf „3. Deklination“ tippt
- **THEN** öffnet sich die Tabellenseite an der Stelle der 3. Deklination
