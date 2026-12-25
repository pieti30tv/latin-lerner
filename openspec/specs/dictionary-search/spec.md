# dictionary-search Specification

## Purpose

Ermöglicht es, lateinische und deutsche Wörter über ein einziges Suchfeld zu finden, auch ohne Kenntnis der Grundform oder der exakten Schreibweise.

## Requirements

### Requirement: Suche in beiden Sprachen
Das System SHALL lateinische und deutsche Eingaben in demselben Suchfeld annehmen und passende Einträge beider Richtungen finden, ohne dass eine Sprache gewählt werden muss.

#### Scenario: Lateinische Eingabe
- **WHEN** jemand `rex` sucht
- **THEN** erscheint der Eintrag `rēx` mit der deutschen Übersetzung „König“

#### Scenario: Deutsche Eingabe
- **WHEN** jemand `König` sucht
- **THEN** erscheint `rēx` unter den Treffern

#### Scenario: Wort existiert in beiden Sprachen
- **WHEN** eine Eingabe sowohl ein lateinisches Wort als auch eine deutsche Übersetzung trifft
- **THEN** zeigt das System beide Treffergruppen, nach Suchrichtung beschriftet

### Requirement: Gebeugte Formen finden
Das System SHALL von einer gebeugten lateinischen Form zur Grundform führen und angeben, um welche Form es sich handelt.

#### Scenario: Gebeugtes Nomen
- **WHEN** jemand `regis` sucht
- **THEN** erscheint der Eintrag `rēx` mit dem Hinweis, dass `rēgis` der Genitiv Singular ist

#### Scenario: Konjugiertes Verb
- **WHEN** jemand `amo` oder `amare` sucht
- **THEN** erscheint in beiden Fällen der Eintrag zum Verb „lieben“

#### Scenario: Mehrdeutige Form
- **WHEN** eine Form zu mehreren Grundformen gehört
- **THEN** zeigt das System alle passenden Einträge

### Requirement: Tolerante Schreibweise
Das System SHALL Gross- und Kleinschreibung, Längenzeichen, `u`/`v`, `i`/`j`, `ß`/`ss` sowie ausgeschriebene Umlaute (`ae`, `oe`, `ue`) bei der Suche als gleichwertig behandeln.

#### Scenario: Längenzeichen
- **WHEN** jemand `rēx`, `REX` oder `rex` sucht
- **THEN** sind die Treffer identisch

#### Scenario: Umlaut ausgeschrieben
- **WHEN** jemand `Koenig` sucht
- **THEN** sind die Treffer dieselben wie bei `König`

### Requirement: Reihenfolge der Treffer
Das System SHALL exakte Treffer vor Teiltreffern und häufige Wörter vor seltenen anzeigen.

#### Scenario: Exakter Treffer zuerst
- **WHEN** jemand ein Wort sucht, das genau so im Wörterbuch steht
- **THEN** steht dieser Eintrag vor Wörtern, die nur damit beginnen

### Requirement: Vorschläge beim Tippen
Das System SHALL ab zwei Zeichen passende Vorschläge anzeigen, die per Maus, Touch und Tastatur auswählbar sind.

#### Scenario: Auswahl per Tastatur
- **WHEN** Vorschläge sichtbar sind und jemand mit den Pfeiltasten wählt und Enter drückt
- **THEN** öffnet sich der gewählte Eintrag

#### Scenario: Vorschläge schliessen
- **WHEN** Vorschläge sichtbar sind und jemand Escape drückt
- **THEN** schliesst sich die Liste und die Eingabe bleibt stehen

### Requirement: Teilbare Suchadresse
Das System SHALL die aktuelle Suche in der Webadresse abbilden.

#### Scenario: Link öffnen
- **WHEN** jemand die Adresse einer Suche neu lädt oder auf einem anderen Gerät öffnet
- **THEN** erscheint dasselbe Ergebnis

#### Scenario: Zurück im Browser
- **WHEN** jemand nach zwei Suchen die Zurück-Funktion nutzt
- **THEN** erscheint die vorherige Suche

### Requirement: Verständliche Rückmeldung ohne Ergebnis
Das System SHALL bei leerer Eingabe, fehlenden Treffern und Ladefehlern jeweils eine verständliche deutsche Meldung zeigen.

#### Scenario: Kein Treffer
- **WHEN** eine Suche nichts findet
- **THEN** erscheint ein Hinweis mit ähnlich geschriebenen Wörtern, sofern vorhanden

#### Scenario: Ladefehler
- **WHEN** die Wörterbuchdaten nicht geladen werden können
- **THEN** erscheint eine Fehlermeldung mit der Möglichkeit, es erneut zu versuchen
