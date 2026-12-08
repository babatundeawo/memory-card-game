<div align="center">

# Memory Card Game

**Flip cards and match pairs for fun!**

[![Deploy](https://github.com/babatundeawo/memory-card-game/actions/workflows/deploy.yml/badge.svg)](https://github.com/babatundeawo/memory-card-game/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-6d28d9.svg)](LICENSE)

[Play now](https://babatundeawo.github.io/memory-card-game/) · [Docs](docs/) · [Report an issue](https://github.com/babatundeawo/memory-card-game/issues)

</div>

## About

A fast, friendly memory game that runs in any modern browser and installs on your phone like an app. Flip two cards at a time, find every matching pair, and try to beat your best score. It works offline once it has loaded.

## Features

- Three levels: Easy (4×3), Medium (4×4) and Hard (6×6)
- Three card themes: Animals, STEM and Coding, and Nigerian Culture
- One player or two players taking turns on the same device
- Move counter, timer, star rating and a best score saved on your device for each level
- Flip, match and win sounds generated in the browser, with a mute switch and phone vibration
- Light and dark themes that follow your system setting
- Installable on Android, iPhone and desktop, and playable offline
- Keyboard and screen reader friendly, with reduced-motion support
- No accounts, no tracking and no third-party requests

## How to play

1. Pick a level, a card theme and the number of players.
2. Tap a card to flip it, then tap a second card.
3. Matching cards stay face up. Cards that do not match flip back.
4. In two-player mode, a match earns a point and another turn. A miss passes the turn.
5. Clear the board in as few moves as you can.

To install, use the install button in the header on Chrome or Edge, or on iPhone choose Share, then Add to Home Screen.

## Tech stack

- Hand-written HTML, CSS and JavaScript with no runtime dependencies
- A service worker for offline play and update prompts
- A small Node build step that renders PNG icons and the social image from SVG, run by GitHub Actions
- GitHub Pages for hosting

## Project structure

```
src/                 Site source
  index.html         The game page
  css/style.css      Design tokens and styles
  js/app.js          Game logic, sound, install and update flow
  js/theme-init.js   Applies the saved theme before first paint
  sw.js              Service worker
  manifest.webmanifest  Web app manifest
  icons/             SVG sources for icons and the social image
scripts/build.mjs    Build and validation script
.github/workflows/   Deploy and CodeQL workflows
docs/                Deployment and customising guides
```

## Contributing

Issues and pull requests are welcome. To work on the game locally you need Node.js 22 or newer:

```
npm install
npm run build
```

Then serve the `dist` folder with any static file server.

## License and credits

Released under the [MIT License](LICENSE).

- Display font: [Fredoka](https://fonts.google.com/specimen/Fredoka), SIL Open Font License 1.1, served through [Fontsource](https://fontsource.org/fonts/fredoka)
- Card artwork uses standard Unicode emoji drawn by your device
