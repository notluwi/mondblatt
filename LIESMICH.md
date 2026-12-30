# Mondblatt als Web-App

Statische Seite ohne Build-Schritt und ohne Abhängigkeiten.

## Lokal starten

    python3 -m http.server 4173 --bind 127.0.0.1 --directory Web

Dann http://localhost:4173 öffnen.

## Nach jeder Änderung

    python3 Web/tests/version.py

Das setzt die Version in `sw.js`. Ohne neue Version zeigen installierte Apps weiter die alten Dateien.
`tests/abgleich.js` vergleicht die Berechnung mit Werten aus der iOS-App.

## Aufs iPhone

1. Den Inhalt von `Web/` auf einen Webspace mit https legen. Ohne https gibt es keinen Offline-Betrieb.
2. Die Adresse in Safari öffnen, dann Teilen > Zum Home-Bildschirm.

## Orakel

Ohne Schlüssel erkennt das Orakel Stichworte und berechnet die Tage selbst. Mit eigenem Claude-Schlüssel (Einstellungen im Orakel) liest Claude die Frage und formuliert die Antwort.
Der Schlüssel liegt unverschlüsselt im Browserspeicher des Geräts und geht nur an api.anthropic.com. Andere Seiten unter derselben Domain könnten ihn lesen, deshalb eine eigene Domain oder Subdomain verwenden. Den Schlüssel nie in die Dateien schreiben.
