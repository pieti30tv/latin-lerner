# Julis Latein Trainer

Lateinisch-deutsches Wörterbuch mit Aussprache und Formen, dazu Flexionstabellen und eine einfach erklärte Grammatik. Plain HTML, CSS und JavaScript, ohne Server und ohne Datenbank.

## Entwickeln

Benötigt Node.js 22.12 oder neuer.

```bash
npm ci            # Pakete installieren
npm run dev       # Entwicklungsserver
npm test          # Tests
npm run build     # fertige Website in dist/
npm run preview   # fertige Website lokal ansehen
```

## Aufbau

| Ordner | Inhalt |
|---|---|
| `src/latin/` | Sprachlogik: Schreibweise, Aussprache, Konjugation, Deklination |
| `src/dict/` | Suche, Laden der Daten, Formen und Tabellen eines Eintrags |
| `src/ansicht/` | Darstellung der Einträge |
| `seiten/` | Kopf, Fuss und Tabellenseite, beim Build in die HTML-Seiten eingesetzt |
| `scripts/data/` | Aufbereitung der Wörterbuchdaten |
| `data/` | Grundwortschatz und eigene Ergänzungen |
| `public/data/` | fertige Wörterbuchdateien, **nicht von Hand ändern** |

## Veröffentlichen

**Netlify:** Repository verbinden. `netlify.toml` enthält bereits alle Einstellungen (Befehl `npm run build`, Ordner `dist`).

**Cloudflare Pages:** Befehl `npm run build`, Ausgabeordner `dist`.

Die Website muss unter der obersten Adresse einer Domain liegen, nicht in einem Unterordner.

## Wörterbuch ändern

Eigene Übersetzungen und Korrekturen stehen in `data/overrides.json` und haben Vorrang vor Wiktionary. Der Schlüssel ist das Wort ohne Längenzeichen und mit `u` statt `v`, dazu die Wortart. Verben stehen im Infinitiv:

```json
"credere|verb": {"bedeutungen":["glauben","vertrauen","anvertrauen"]}
```

Danach die Dateien neu erzeugen:

```bash
npm run data
```

Beim ersten Mal lädt der Befehl die Rohdaten nach `data/.cache/` (rund 1,3 GB, das dauert). Danach geht es in Sekunden. Für einen neueren Wiktionary-Stand `data/.cache/` löschen.

Der Lauf bricht ab und nennt die Wörter, wenn einem Wort aus `data/core.json` die Übersetzung oder eine Pflichtangabe fehlt. Widersprüche zwischen den Quellen stehen in `data/.cache/bericht.txt`.

## Kontrolle auf iPhone und iPad

- [ ] Suchfeld antippen: Die Seite zoomt nicht heran.
- [ ] `ama` tippen und einen Vorschlag antippen: Der Eintrag öffnet sich.
- [ ] `König` und `regis` suchen: `rēx` erscheint.
- [ ] iPhone: Menü öffnen. Aus den drei Strichen wird ein Buch, das Menü füllt den ganzen Bildschirm, die Seite dahinter schimmert durch und scrollt nicht.
- [ ] iPhone: Menü mit „Schliessen“ wieder zuklappen. Die Bewegung läuft flüssig zurück.
- [ ] iPad: Die drei Links stehen direkt in der Kopfzeile.
- [ ] Zu „Tabellen“ wechseln, eine breite Tabelle seitlich schieben.
- [ ] In den Einstellungen „Bewegung reduzieren“ einschalten: Das Menü erscheint sofort, ohne Bewegung.
- [ ] Bei `rex` auf „3. Deklination“ tippen: Die richtige Tabelle ist im Bild.
- [ ] Gerät drehen: Nichts ist abgeschnitten.

## Quellen und Lizenzen

Der Code steht unter der MIT-Lizenz. Die Dateien in `data/` und `public/data/` stehen unter [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.de) und beruhen auf:

- [deutsches Wiktionary](https://de.wiktionary.org/) (Bedeutungen und Formen) und [englisches Wiktionary](https://en.wiktionary.org/) (Formen und Vokallängen), CC BY-SA 4.0, aufbereitet von [Kaikki/Wiktextract](https://kaikki.org/)
- [DCC Latin Core Vocabulary](https://dcc.dickinson.edu/vocab/core-vocabulary) von Dickinson College Commentaries, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/deed.de) (Wortliste und Häufigkeitsrang in `data/core.json`)

Die Daten wurden zusammengeführt, gekürzt, korrigiert und um eigene Übersetzungen ergänzt.
