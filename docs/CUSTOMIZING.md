# Customising the game

All editable files are in the `src` folder. After any change, commit and push, and the site rebuilds by itself.

## Change the colours

Open `src/css/style.css`. At the top, the blocks named `:root` and `:root[data-theme="dark"]` hold every colour. The main ones are:

- `--primary`: violet used for highlights and buttons
- `--accent`: amber used for the main button and matched cards
- `--card-back-1` and `--card-back-2`: the card back gradient

If you change a text or background colour, check that the pair is still easy to read in both themes.

## Change the card themes

Open `src/js/app.js`. Near the top, `PACKS` lists each theme as pairs of an emoji and its spoken name, for example `['🐶', 'dog']`. Every theme needs at least 18 entries so the Hard level can fill its board. To add a theme:

1. Add a new list inside `PACKS`.
2. Add a matching `<option>` in `src/index.html` inside the `pack` select, using the same key as its `value`.

## Change the text

Edit the words directly in `src/index.html`. The page title, description and sharing text are in the `<head>` at the top.

## Change the level sizes

In `src/js/app.js`, `LEVELS` sets columns and rows for each level. Columns times rows must be an even number, and the number of pairs must not be more than the number of entries in a theme.

## Replace the app icon

1. Edit `src/icons/icon.svg` (normal icon) and `src/icons/icon-maskable.svg` (the same artwork with extra space around it, used by Android).
2. Edit `src/icons/og.svg` for the picture shown when the link is shared.
3. Commit and push. GitHub Actions creates all the PNG sizes for you.

## Change the font

The display font is Fredoka. To use another Fontsource font, change the package name in `package.json` and the font path in `scripts/build.mjs`, then update the `font-family` in `src/css/style.css`.
