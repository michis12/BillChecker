# BillChecker

Ausgaben-App fürs Handy mit Rechnungsscan.

- Rechnung fotografieren → Betrag, Datum, Händler, Kategorie und Zahlungsmittel werden per Texterkennung (Tesseract.js, direkt im Browser) erkannt
- Übersicht nach Zahlungsmittel (Bar, Bankomatkarte, Kreditkarte, PayPal, Überweisung) und Kategorie
- Monatsbudget, Tagesverlauf, Suche
- CSV-Export (Monat / alles) und JSON-Backup
- Daten bleiben nur auf dem Gerät (IndexedDB), keine Datenbank
- Als App installierbar (PWA), funktioniert offline

Gehostet über GitHub Pages.

## Avocounto (Unterordner `avocounto/`)

Kindergeld-Ausgaben-App – eigene Daten (IndexedDB `avocounto`), eigener Offline-Cache, eigenes Icon. Beeinflusst BillChecker nicht.
Link: https://michis12.github.io/BillChecker/avocounto/

## Stokkie (Unterordner `afrikaans/`)

Afrikaans-Sprachlern-App mit Erdmännchen Stokkie. Eigene Daten (`localStorage` `stokkie-v1`), eigener Offline-Cache, eigenes Icon. Beeinflusst die anderen Apps nicht.
Link: https://michis12.github.io/BillChecker/afrikaans/

- `kurs.json`: 6 Abschnitte, 48 Einheiten, 579 Wörter, 432 Sätze, 24 Geschichten
- `engine.js`: Lernpfad, Wiederholung nach Halbwertszeit, Übungen, Antwortprüfung
- `speech.js`: Aussprache-Prüfung am Gerät (MFCC + Dynamic Time Warping), keine KI, kein Server
- `social.js`: Freunde per Link/QR/Code, freiwilliger Abgleich über offene Nostr-Relays
- `meerkat.js`: Maskottchen als SVG mit Gefühlen und Outfits
- `audio/`: vorab erzeugte Aufnahmen

Stimme: Mimic 3 `af_ZA/google-nwu_low` (Mycroft AI), trainiert mit Afrikaans-Daten von Google und der North-West University (CC BY-SA 4.0). Bibliotheken in `vendor/`: noble-curves, noble-hashes, qrcode-generator (MIT), Schrift Rubik (OFL).
