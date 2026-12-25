# phone-menu Specification

## Purpose

Beschreibt das Menü auf dem Handy: ein Symbol, das zum Buch wird, und eine ganzseitige, leicht durchsichtige Übersicht der drei Seiten.

## Requirements

### Requirement: Buch-Menü nur auf dem Handy
Das System SHALL das Buch-Menü bis 640 Pixel Breite anbieten und auf breiteren Bildschirmen stattdessen die drei Links direkt zeigen.

#### Scenario: Handy
- **WHEN** die Seite 390 Pixel breit ist
- **THEN** ist die Menütaste sichtbar und die Links sind bis zum Öffnen verborgen

#### Scenario: Tablet und PC
- **WHEN** die Seite 768 Pixel oder breiter ist
- **THEN** sind die drei Links sichtbar und es gibt keine Menütaste

#### Scenario: Breiter gezogenes Fenster
- **WHEN** das Menü offen ist und die Seite breiter als 640 Pixel wird
- **THEN** schliesst sich das Menü und die Seite ist normal bedienbar

### Requirement: Burger wird zum Buch
Das System SHALL das Symbol mit drei Strichen beim Öffnen fliessend in ein aufgeschlagenes Buch und beim Schliessen zurück verwandeln.

#### Scenario: Öffnen
- **WHEN** jemand die Menütaste betätigt
- **THEN** werden aus denselben drei Strichen Seiten, Buchrücken und Unterkante eines Buches

#### Scenario: Schnelles Umschalten
- **WHEN** jemand die Taste während der Verwandlung erneut betätigt
- **THEN** kehrt die Bewegung vom aktuellen Stand aus um, ohne zu springen

### Requirement: Ganzseitig und leicht durchsichtig
Das System SHALL das geöffnete Menü über die ganze Seite legen, sodass die Seite dahinter schwach erkennbar bleibt und der Menütext die Kontraste der WCAG 2.1 Stufe AA einhält.

#### Scenario: Menü offen
- **WHEN** das Menü geöffnet ist
- **THEN** bedeckt es den ganzen Bildschirm, die Seite schimmert durch und scrollt nicht mit

### Requirement: Menüpunkte als Wörterbucheinträge
Das System SHALL jeden Menüpunkt mit deutschem Namen, lateinischer Entsprechung und kurzer Erklärung zeigen, wobei der deutsche Name am auffälligsten ist.

#### Scenario: Eintrag lesen
- **WHEN** das Menü geöffnet ist
- **THEN** steht bei „Suchen“ die lateinische Entsprechung `quaerō, quaerere` und was man auf der Seite findet

### Requirement: Bedienung ohne Hürden
Das System SHALL das Menü per Touch, Tastatur und Screenreader bedienbar machen und die Seite dahinter währenddessen sperren.

#### Scenario: Tastatur
- **WHEN** das Menü offen ist und jemand mit Tab weitergeht
- **THEN** erreicht der Fokus nur Kopfzeile und Menü, nicht die verdeckte Seite

#### Scenario: Escape
- **WHEN** das Menü offen ist und jemand Escape drückt
- **THEN** schliesst es sich und der Fokus steht auf der Menütaste

#### Scenario: Ohne JavaScript
- **WHEN** JavaScript deaktiviert ist
- **THEN** sind alle drei Links auch auf dem Handy sichtbar
