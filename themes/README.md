# Theme files

These 12 files hold the plugin's named themes. Each file has a `cssVars.light` and a `cssVars.dark` set of colors, fonts, radius and shadow.

The file name is the theme's name in the plugin, for example `deep-tech.json` is Deep Tech.

The files are not edited by hand. `npm run themes` (`scripts/build-themes.mjs`) reads them and writes one CSS file per theme into `src/theme/themes/`, which is what the plugin loads. `npm test` fails when a written file no longer matches its theme file. Every value the script changes is listed in `docs/theme-adjustments.md`, and the values the files lack are in `scripts/theme-additions.json`.
