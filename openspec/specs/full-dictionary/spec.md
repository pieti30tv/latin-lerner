# full-dictionary Specification

## Purpose

Sorgt dafür, dass praktisch jedes Wort klassischer lateinischer Texte mit deutscher Bedeutung, Wendungen und Belegen nachgeschlagen werden kann.

## Requirements

### Requirement: Wortschatz des Georges
Das System SHALL alle Stichwörter des Georges von 1913 über die Suche auffindbar machen, mit deutscher Bedeutung oder einem Verweis auf das gemeinte Stichwort.

#### Scenario: Bisher fehlende Wörter
- **WHEN** jemand `faustus`, `tunc`, `triginta`, `semen` oder `misericordia` sucht
- **THEN** erscheint jeweils ein Eintrag mit deutscher Bedeutung

#### Scenario: Deutsche Suche
- **WHEN** jemand `Barmherzigkeit` sucht
- **THEN** erscheint `misericordia` unter den Treffern

### Requirement: Bestehende Angaben bleiben
Das System SHALL bei Wörtern, die schon vorhanden waren, Bedeutungen, Aussprache, Grammatik und Tabellen unverändert zeigen und den Georges nur ergänzen.

#### Scenario: Vorhandenes Wort
- **WHEN** der Eintrag `rēx` angezeigt wird
- **THEN** sind die bisherigen Angaben gleich, und der Georges-Artikel lässt sich zusätzlich aufklappen

### Requirement: Wendungen mit Übersetzung
Das System SHALL lateinische Wendungen, die der Georges übersetzt, als eigene Liste mit ihrer deutschen Bedeutung zeigen.

#### Scenario: Wendung im Eintrag
- **WHEN** ein Artikel eine lateinische Wendung mit direkt folgender Übersetzung enthält
- **THEN** steht sie unter „Wendungen“ mit dieser Übersetzung

### Requirement: Ganzer Artikel
Das System SHALL den ungekürzten Georges-Artikel zum Aufklappen anbieten, mit unterscheidbarem Latein und Deutsch und ausgeschriebenen häufigen Abkürzungen.

#### Scenario: Artikel aufklappen
- **WHEN** jemand bei `faustus` den ganzen Artikel aufklappt
- **THEN** erscheint der vollständige Text samt Belegen und ein Link zum Artikel auf zeno.org

### Requirement: Formen nur aus belegten Angaben
Das System SHALL Formen neuer Wörter nur aus belegten Formen oder aus den Stammformen, dem Genitiv und dem Genus im Georges bilden und Unsicheres weglassen.

#### Scenario: Unsicherer Genitiv Plural
- **WHEN** aus den Angaben nicht hervorgeht, ob ein Wort den Genitiv Plural auf `-um` oder `-ium` bildet
- **THEN** bleibt diese Zelle leer

### Requirement: Sparsames Laden trotz grossem Wortschatz
Das System SHALL bei der ersten Suche höchstens 2 MB und beim Nachschlagen jedes weiteren Wortes höchstens 300 kB komprimierte Wörterbuchdaten übertragen.

#### Scenario: Erste Suche
- **WHEN** die Daten aufbereitet werden und diese Grenze überschritten wäre
- **THEN** schlägt die Aufbereitung fehl
