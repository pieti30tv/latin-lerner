# site-shell Specification

## Purpose

Beschreibt den gemeinsamen Rahmen aller Seiten: Navigation, Erscheinungsbild, Bedienbarkeit auf allen Geräten und Unterstützung der gängigen Browser.

## Requirements

### Requirement: Gemeinsame Navigation
Das System SHALL auf jeder Seite dieselbe Navigation mit den Punkten Suchen, Tabellen und Grammatik zeigen und die aktuelle Seite kennzeichnen.

#### Scenario: Aktuelle Seite
- **WHEN** jemand die Tabellenseite öffnet
- **THEN** ist „Tabellen“ sichtbar und für Screenreader als aktuelle Seite markiert

### Requirement: Navigation auf dem Handy
Das System SHALL die Navigation auf schmalen Bildschirmen hinter einer Menütaste anbieten, die per Touch und Tastatur bedienbar ist.

#### Scenario: Menü öffnen und schliessen
- **WHEN** jemand die Menütaste betätigt und danach Escape drückt oder einen Punkt wählt
- **THEN** öffnet sich das Menü und schliesst sich wieder

### Requirement: Erkennbarer eigener Stil
Das System SHALL den bisherigen Stil beibehalten: cremefarbener Hintergrund, gelber Akzent, dunkle Navigationsleiste, Schrift Libre Franklin und abgerundete Formen.

#### Scenario: Einheitliches Aussehen
- **WHEN** jemand zwischen den drei Seiten wechselt
- **THEN** sind Farben, Schrift und Abstände einheitlich

### Requirement: Darstellung auf allen Geräten
Das System SHALL von 320 Pixel Breite bis zu grossen Desktop-Bildschirmen ohne horizontales Scrollen der Seite nutzbar sein.

#### Scenario: Handy, Tablet und PC
- **WHEN** eine Seite bei 320, 390, 768, 1024 und 1440 Pixel Breite geöffnet wird
- **THEN** ist der gesamte Inhalt erreichbar und nichts überlappt

#### Scenario: Eingabe auf dem iPhone
- **WHEN** jemand auf dem iPhone in das Suchfeld tippt
- **THEN** zoomt Safari die Seite nicht automatisch heran

### Requirement: Browser-Unterstützung
Das System SHALL in den jeweils zwei neuesten Hauptversionen von Safari (macOS, iOS, iPadOS), Firefox, Chrome und Edge vollständig funktionieren.

#### Scenario: Safari und Firefox
- **WHEN** Suche, Einträge, Tabellen und Menü in Safari und Firefox benutzt werden
- **THEN** verhalten sie sich gleich wie in Chrome

### Requirement: Barrierefreie Bedienung
Das System SHALL vollständig per Tastatur bedienbar sein, einen sichtbaren Fokus zeigen, die Kontraste der WCAG 2.1 Stufe AA einhalten und reduzierte Bewegung respektieren.

#### Scenario: Reduzierte Bewegung
- **WHEN** im Betriebssystem reduzierte Bewegung eingestellt ist
- **THEN** erscheinen Inhalte ohne Einblendanimation

### Requirement: Keine externen Ressourcen
Das System SHALL Schriften, Logo und Bilder selbst ausliefern.

#### Scenario: Seite laden
- **WHEN** eine Seite geladen wird
- **THEN** werden keine Ressourcen von Google Fonts oder anderen fremden Adressen angefordert
