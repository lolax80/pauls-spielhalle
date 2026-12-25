# Pauls Spielhalle

Eine Spielhalle im Browser mit Bestenliste, Funken, Skins und Schulmodus. Alle Spiele haben die Stufen Leicht, Mittel und Schwer und laufen auch auf dem iPad.

Spiele: Hüpfkomet (12 Level, Raketenflug, Übungsmodus), Wurmi, Klötzchenregen, Kristallbrecher, Verdoppler, Paarsuche, Turbostraße, Sternen-Klicker, Kommando-Bot (Programmierspiel), Würfelsprung (Parkour), Würfelwelt (Bauen), Rundenrausch (Rennspiel), Sprungland (Jump-and-Run), Sternenwächter, Quaki Quer, Flatterfunke (Arcade, arcade2.js), Krümeljagd, Wühlmaus-Wirbel, Funkenflipper (arcade3.js). Elternbereich mit Sperre (Kinderschutz im Browser).

Schule: Rechenrakete, Latein-Tempel, English Express und der Prüfungstrainer.

Prüfungstrainer: Aufgabenpakete liegen als JSON in `pakete/` und sind in `pakete/index.json` eingetragen. Jedes Paket hat ein Lernspiel und eine Probe-Prüfung mit Auswertung nach Themen.

Spielen: https://lolax80.github.io/pauls-spielhalle/

Bestenliste, Funken und Skins werden im Browser des jeweiligen Geräts gespeichert.
Geräte koppeln (Elternbereich): lib/ enthält qrcode-generator (MIT) und jsQR (Apache-2.0), siehe lib/README.txt.
Koppeln: globale Verbindung SH.link (koppeln.js), Statussymbol in der Kopfleiste, Fernsperre (Elterngerät -> Pauls Gerät), Funken-Duell (duell.js).
Spiele zu zweit: duo.js (gemeinsame Hilfe: Einladung, Beenden von beiden Seiten, Verbindungsabbruch, Revanche), duell.js (Funken-Duell, Best of 5), duell2.js (Funken-Vier, Blitz-Duell, Tipp-Rennen).
Zu zweit, Etappen: duell3.js (Brettspiele, SH.duo.turnGame), duell4.js (Flotte, Nim, Insel, Kanone, Golf), duell5.js (Echtzeit-Duelle, SH.duo.rtGame: Gastgeber rechnet).
Weitere Zwei-Spieler-Spiele: duell6.js, duell7.js (abwechselnd), duell8.js (Echtzeit). Einzelspiele: solo1.js (SH.solo-Baukasten + 5 Puzzle), solo2.js (5 Geschick/Arcade).
Zu zweit an einem Gerät: tischtennis.js (Orange gegen Blau bis 5 Punkte, zwei Finger gleichzeitig, Musik per Web Audio erzeugt).
Spielmodus auf Handys (body.pfs, Menü-Knopf), Vollbild-Knopf, PWA (manifest.webmanifest, icons/).
