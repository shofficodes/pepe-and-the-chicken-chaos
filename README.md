# Pepe & the Chicken Chaos

Ein 2D-Jump-and-Run im Browser, geschrieben in reinem JavaScript mit HTML5 Canvas. Pepe läuft, springt und wirft sich durch zwölf Level voller angriffslustiger Hühner, am Ende jedes Levels wartet ein Endboss.

![Spielszene in der Wüste im Cartoon-Stil](docs/screenshot.png)

## Funktionen

- 12 Level in 3 Kapiteln: Wüste, Hügel und Mond mit geringerer Schwerkraft
- 5 Gegnertypen: Hühner, Küken, Jäger, Geier und Endboss
- 4 Grafikstile: Pixel-Art, Cartoon, El Pollo Loco und Sharkie
- Shop mit Skins und Waffen, die mit gesammelten Coins gekauft werden
- 3 Schwierigkeitsgrade
- Deutsch und Englisch
- Touch-Steuerung für Handy und Tablet im Querformat
- Spielstand, Sprache, Schwierigkeit und Grafikstil werden im Browser gespeichert

## Spiel starten

Eine Installation ist nicht nötig:

1. Repository herunterladen oder klonen
2. `index.html` im Browser öffnen

```bash
git clone https://github.com/shofficodes/pepe-and-the-chicken-chaos.git
```

## Steuerung

| Taste | Aktion |
| --- | --- |
| Pfeil links / Pfeil rechts | Laufen |
| Pfeil hoch / Leertaste | Springen |
| D | Chili werfen |
| Esc / Backspace | Pause |

Auf Touch-Geräten erscheinen dafür Buttons auf dem Bildschirm.

## Spielziel

- Hühner und Küken besiegst du, indem du von oben auf sie springst, oder mit einer Chili.
- Der Endboss lässt sich nur mit Chilis besiegen.
- Hast du alle Coins eines Levels gesichert, erscheint dort ein MasterCoin.
- MasterCoins schalten Skins und Waffen im Shop frei, mit Coins kaufst du sie.

## Projektstruktur

```
index.html          Spiel und Menüs
imprint.html        Impressum
style.css           lädt alle Dateien aus src/styles
assets/             Grafiken und Schriften, ein Ordner je Grafikstil
src/scripts/
  config/           Einstellungen für Spielwelt, Figuren und Gegner
  levels/           Level 1 bis 12
  menu/             Menüs, Shop, Optionen und Übersetzungen
  models/           Klassen für Figuren, Gegner, Gegenstände und Spielwelt
  templates/        HTML-Vorlagen
src/styles/         Styles, nach Bereich und Grafikstil getrennt
```

## Grafiken und Schriften

- Pixel-Art: selbst erstellt
- Cartoon-Grafiken: mit ChatGPT erstellt
- El Pollo Loco und Sharkie: Developer Akademie, ergänzt mit ChatGPT
- Schriften: Balsamiq Sans, Bungee, Damion, Jersey 10, Nunito und Silkscreen (SIL Open Font License), Luckiest Guy (Apache License 2.0)

Dieses Spiel ist ein nicht-kommerzielles Lernprojekt, entstanden im Rahmen einer Weiterbildung bei der Developer Akademie.
