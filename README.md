# Pepe & the Chicken Chaos

A 2D jump and run for the browser, written in vanilla JavaScript with HTML5 Canvas. Pepe runs, jumps and throws chilis through twelve levels full of angry chickens, with an endboss waiting at the end of each level.

The game was built as a project in the web development bootcamp of the Developer Akademie (module 11).

![Game scene in the desert in the cartoon style](docs/screenshot.png)

## Contents

- [Features](#features)
- [Getting started](#getting-started)
- [Controls](#controls)
- [How to play](#how-to-play)
- [Project structure](#project-structure)
- [Code conventions](#code-conventions)
- [Graphics, fonts and sounds](#graphics-fonts-and-sounds)

## Features

- 12 levels in 3 chapters: desert, hills and the moon with lower gravity
- 5 types of enemies: chickens, chicks, hunters, vultures and the endboss
- 4 texture styles: pixel art, cartoon, El Pollo Loco and Sharkie
- Shop with skins and weapons that are bought with collected coins
- 3 levels of difficulty
- Music and sound effects with separate volume sliders and a mute button
- German and English
- Touch controls for phones and tablets in landscape format
- The progress, language and settings are saved in the `localStorage`

## Getting started

The game needs no installation and no build step:

1. Download or clone the repository.
2. Open `index.html` in the browser.

```bash
git clone https://github.com/shofficodes/pepe-and-the-chicken-chaos.git
```

## Controls

| Key | Action |
| --- | --- |
| Arrow left / arrow right | Walk |
| Arrow up / space | Jump |
| D | Throw a chili |
| Escape / backspace | Pause |
| M | Sound on / off |

On touch devices, buttons for these actions appear on the screen.

## How to play

- Chickens and chicks are defeated by jumping on them from above or with a chili.
- The endboss can only be defeated with chilis.
- Once all coins of a level are saved, a MasterCoin appears there.
- MasterCoins unlock skins and weapons in the shop, coins are used to buy them.

## Project structure

```
pepe-and-the-chicken-chaos/
├── index.html              Game and menus (entry point)
├── imprint.html            Imprint
├── style.css               Imports all files from src/styles
├── assets/                 Graphics, fonts and sounds, one folder per texture style
├── docs/                   Screenshot for this README
└── src/
    ├── styles/             Stylesheets, split by area and texture style
    └── scripts/
        ├── config/         Values that several files share, levels and sounds
        ├── levels/         Levels 1 to 12 and the functions that build them
        ├── menu/           Menus, shop, options and translations
        ├── models/         Classes for figures, enemies, items and the game world
        ├── templates/      Functions that return HTML
        └── *.js            Game flow, saving, scaling, sound and touch controls
```

## Code conventions

- Every function and class is documented with JSDoc
- Functions have at most 14 lines, files at most 400 lines
- Functions and variables in English and camelCase, classes in PascalCase, constants in UPPER_CASE
- File names in kebab-case, one class per file with the ending `.class.js`
- Large classes are split into a chain, e.g. `CharacterBase` → `CharacterPhysics` → `Character`
- Fixed values are stored as named constants: shared ones in `src/scripts/config`, all others at the top of their file
- No inline event handlers: events are registered with `addEventListener`
- CSS classes and custom properties in camelCase

## Graphics, fonts and sounds

- Pixel art: self-made
- Cartoon graphics: created with ChatGPT
- El Pollo Loco and Sharkie: Developer Akademie, extended with ChatGPT
- Music and sound effects: created with ChatGPT
- Fonts: Balsamiq Sans, Bungee, Damion, Jersey 10, Nunito and Silkscreen (SIL Open Font License), Luckiest Guy (Apache License 2.0)

This game is a non-commercial learning project.
