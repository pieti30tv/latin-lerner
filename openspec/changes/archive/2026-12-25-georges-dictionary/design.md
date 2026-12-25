# Design

## Context

17'200 Einträge stammen aus dem deutschen Wiktionary und eigenen Ergänzungen, Formen meist aus dem englischen Wiktionary. Die Einträge liegen in Dateien nach zwei Anfangsbuchstaben. Mit dem Georges würden einzelne davon über 600 kB gross.

## Goals / Non-Goals

**Goals:** hohe Abdeckung, unveränderte bestehende Einträge, weiterhin rein statische Website.

**Non-Goals:** Live-Abfragen fremder Wörterbücher, englische Bedeutungen, maschinelle Übersetzung ganzer Sätze.

## Decisions

### Georges mitliefern statt live abfragen
Gemessen an acht Texten mit rund 70'000 Wörtern steigt die Abdeckung von 83 % auf über 96 %. Die geprüften deutschen Online-Wörterbücher erlauben keine Abfrage aus dem Browser. Ein Zwischenserver wäre von fremden Seiten abhängig.

### Herkunft
Als Quelle dient die JSON-Fassung `Poliorcetes/Georges-Lateinisch-Deutsch`. Der Text ist gemeinfrei. Weil die Fassung selbst keine Lizenz und Herkunft nennt, wird sie an einer Zufallsstichprobe mit zeno.org verglichen und auf einen festen Stand per Prüfsumme festgelegt.

### Zuordnung
Ein Artikel gehört zu einem bestehenden Eintrag, wenn Grundform (bei Verben die 1. Person) und Wortart passen. Bei gleich geschriebenen Wörtern entscheiden Genitiv und Längenzeichen. Sonst entsteht ein neuer Eintrag. Formen und Längen kommen, wo vorhanden, aus dem englischen Wiktionary.

### Auszeichnung nutzen
Im Georges ist Deutsch kursiv und Latein normal gesetzt. Bedeutungen sind die kursiven Stellen direkt nach dem Kopf oder einer Gliederungsnummer. Eine Wendung ist ein lateinisches Stück aus mindestens zwei Wörtern mit direkt folgender kursiver Übersetzung. Unklares fällt weg, der ganze Artikel bleibt ja verfügbar.

### Dateien nach Nummer
Je 64 Einträge samt Artikel liegen in einer Datei. Damit bleibt jede klein, und es braucht kein Nachladen beim Aufklappen.

### Darstellung ohne innerHTML
Die Auszeichnung besteht nur aus `<i>` und `<b>`. Sie wird zerlegt und als DOM-Knoten aufgebaut.

## Risks / Trade-offs

- [Automatisch gewonnene Bedeutungen sind unsauber] → Stichprobe von Hand geprüft, ganzer Artikel immer dabei
- [Altmodisches Deutsch von 1913] → häufige Abkürzungen ausgeschrieben, Quelle und Jahr genannt
- [Grösserer Index bremst alte Handys] → Grenze von 2 MB, Aufbauzeit gemessen
