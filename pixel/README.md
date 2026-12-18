# Grand Theft Auto Glass: Pixel Edition

A separate pixel-art version of the game. Same story, dialogue and gameplay as the original in the repo root, with a new look and a few gameplay changes:

- Insurance suspicion climbs faster up to 50%. At 50%, Doug the Stapler calls Dad and one of their joke exchanges plays as a full dialogue screen.
- Only Dad can get Doug the Stapler to staple. Every staple plays another Dad and Doug exchange.
- Doug the Stapler's first scene: Dad claims him as his son, Doug denies it.

## Play
Open `pixel/index.html` in a browser (on GitHub Pages: `/pixel/`).

## Edit and build
The source is in `pixel/src/`. The original game's files plus `px_base.js`, `px_sprites.js` and `px_render.js`, which redraw everything in pixel art. Run `pixel/build.sh` to rebuild `pixel/index.html`.

## Tests
`pixel/test/px*.js` are Playwright checks for the pixel edition (screenshots, the 50% scene, staple rules, ending, sound). `t26`, `t30`, `t32` and `t34` are the original story and gameplay tests, run against the pixel build.
