# Tasks

## 1. Projektgrundlage

- [x] 1.1 `vitest` und `@fontsource-variable/libre-franklin` installieren, `vite` nach `devDependencies` verschieben, Skripte `test` und `data` anlegen; geprüft durch erfolgreiches `npm ci`, `npm test` und `npm run build`
- [x] 1.2 Drei HTML-Seiten als Vite-Einstiege mit gemeinsamer Vorlage für Kopf und Fuss einrichten; geprüft dadurch, dass `dist/` alle drei Seiten mit identischer Navigation enthält
- [x] 1.3 `netlify.toml` mit Build-Befehl und Ausgabeordner anlegen und im README beschreiben; geprüft durch `npm run build` und `npm run preview` nach frischem Klon

## 2. Seitenrahmen und Stil

- [x] 2.1 Farben, Abstände und Schrift als CSS-Variablen festlegen, ungültiges CSS entfernen und die Schrift selbst ausliefern; geprüft dadurch, dass die Netzwerkanalyse keine fremden Adressen zeigt
- [x] 2.2 Navigation mit eigenem SVG-Logo, aktueller Seite und zugänglichem Handy-Menü bauen; geprüft per Tastatur, inklusive Escape, bei 390 und 1440 Pixel
- [x] 2.3 Layout, Fuss, sichtbaren Fokus und reduzierte Bewegung umsetzen; geprüft durch Screenshots bei 320, 390, 768, 1024 und 1440 Pixel und Kontrastwerte nach WCAG AA

## 3. Lateinische Sprachlogik

- [x] 3.1 Normalisierung für Längenzeichen, `u`/`v`, `i`/`j`, `ß` und Umlaute schreiben; geprüft durch Unit-Tests mit allen Beispielen aus `dictionary-search`
- [x] 3.2 Silben, Betonung und Lautschrift berechnen; geprüft durch Unit-Tests mit mindestens 20 Wörtern, darunter `amāre`, `rēx` und `puella`
- [x] 3.3 Regelmässige Konjugationen in Aktiv und Passiv sowie Deponentien bilden; geprüft durch Tests gegen vollständige Paradigmen aller fünf Klassen
- [x] 3.4 Feste Tabellen für die acht unregelmässigen Verben und ihre Komposita anlegen; geprüft durch Tests für `esse`, `posse`, `īre`, `ferre`, `velle`, `nōlle`, `mālle` und `fierī`
- [x] 3.5 Deklination von Musterwörtern, Adjektiven und Pronomen sowie Steigerung bilden; geprüft durch Tests je Deklination, inklusive Neutra, i-Stämmen und einendiger Adjektive

## 4. Wörterbuchdaten

- [x] 4.1 Deutschen Export herunterladen, cachen und Nomen, Verben, Adjektive und übrige Wortarten einlesen; geprüft durch Tests mit gespeicherten Beispielen für `rex`, `amare`, `dexter`, `hortari` und `esse`
- [x] 4.2 Lizenz der Grundwortschatz-Vorlage prüfen und dokumentieren, dann `data/core.json` mit mindestens 900 Wörtern und Rang erstellen; geprüft durch Schema-Test und dokumentierte Quelle
- [x] 4.3 Englischen Export streamen und fehlende Formen und Vokallängen übernehmen; geprüft durch einen Test für `ingens` und einen Bericht der Widersprüche zwischen den Quellen
- [x] 4.4 Fehlende Grundwörter in `data/overrides.json` ergänzen; geprüft dadurch, dass kein Grundwort ohne deutsche Übersetzung oder Pflichtangabe bleibt
- [x] 4.5 Index-, Formen- und Eintragsdateien stabil sortiert und mit Versionsangabe schreiben; geprüft durch zwei identische Läufe, mindestens 14'000 Einträge und höchstens 1,5 MB komprimiert bis zum ersten Ergebnis
- [x] 4.6 Datenprüfung als harte Schranke einbauen und Quellen, Lizenz und `npm run data` dokumentieren; geprüft dadurch, dass ein absichtlich entferntes Grundwort den Lauf mit Namensnennung abbrechen lässt

## 5. Suche

- [x] 5.1 Suchlogik für Latein, Deutsch und gebeugte Formen mit Rangfolge schreiben; geprüft durch Tests für `rex`, `König`, `Koenig`, `rechts`, `regis`, `amo` und eine mehrdeutige Form
- [x] 5.2 Suchfeld mit Vorschlägen für Maus, Touch und Tastatur bauen; geprüft im Browser mit Pfeiltasten, Enter und Escape
- [x] 5.3 Suche mit der Adresse verbinden; geprüft durch Neuladen von `/?q=rex` und Zurück nach zwei Suchen
- [x] 5.4 Meldungen für leere Eingabe, keine Treffer mit ähnlichen Wörtern und Ladefehler umsetzen; geprüft durch Tests und eine blockierte Datendatei

## 6. Wörterbucheinträge

- [x] 6.1 Grundaufbau mit Kopf, Bedeutungen, Aussprache und Quellenlink ohne `innerHTML` bauen; geprüft durch Tests, inklusive fehlender Abschnitte und HTML in der Eingabe
- [x] 6.2 Grammatikteil für Nomen und Adjektive umsetzen; geprüft anhand von `rex`, `dexter`, `ingens` und einem Pluralwort
- [x] 6.3 Grammatikteil für Verben umsetzen; geprüft anhand von `amare`, `hortari`, `esse` und einem Verb ohne Perfektstamm
- [x] 6.4 Übrige Wortarten umsetzen; geprüft anhand von `ab`, `ut`, `hic`, `duo` und `semper`
- [x] 6.5 Links zu den passenden Tabellen setzen; geprüft durch einen Test, dass jedes Ziel auf der Tabellenseite existiert

## 7. Tabellen

- [x] 7.1 Tabellen für Nomen, Adjektive, Steigerung und Pronomen beim Build erzeugen, mit abgesetzten Endungen; geprüft mit deaktiviertem JavaScript
- [x] 7.2 Tabellen für alle Konjugationen und unregelmässigen Verben beim Build erzeugen; geprüft durch Abgleich mit den Tests aus Gruppe 3
- [x] 7.3 Inhaltsverzeichnis, Direktlinks und Darstellung auf kleinen Bildschirmen umsetzen; geprüft bei 320 Pixel und mit einem Direktlink zur 3. Deklination

## 8. Grammatik

- [x] 8.1 Grundlagenthemen schreiben: Aussprache, Fälle, Zeiten, Indikativ und Konjunktiv, Aktiv und Passiv; geprüft dadurch, dass jedes Thema Erklärung, Merkhilfe und übersetztes Beispiel hat
- [x] 8.2 Weiterführende Themen schreiben: Deponentien, Partizipien, AcI, Ablativus absolutus; geprüft nach denselben Kriterien
- [x] 8.3 Inhaltsverzeichnis, Direktlinks und Verweise auf Tabellen ergänzen; geprüft durch einen Test ohne tote Links und mit deaktiviertem JavaScript

## 9. Gesamtprüfung

- [x] 9.1 Produktions-Build in Chromium, Firefox und WebKit bei allen Breiten durchspielen; geprüft durch einen Durchlauf ohne Konsolenfehler, fremde Anfragen oder horizontales Scrollen. Nicht lauffähige Browser werden ausdrücklich gemeldet
- [ ] 9.2 Kurze Checkliste für echtes iPhone und iPad im README ergänzen; geprüft dadurch, dass Julian sie durchgeht und das Ergebnis bestätigt
