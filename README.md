# Grand Theft Auto Glass

A funny 2D top-down driving game about the family glass shop, **Mobile Glass**. Charlie "sources" windshields, Dad fixes them in Installation Mode, Ray (the cop) takes Blu-ray bribes, Bino runs the schedule, Emily dares Dad to eat hot muffins, and Doug the Stapler handles the paperwork. Reach $10,000 to uncover the Retirement Con.

Plays in any browser, on iPhone and PC.

## Play
Open `index.html` in a browser. The whole game is in that one file.

There's also a separate **Pixel Edition** in [`pixel/`](pixel/) (pixel-art look, same story).

## Edit and build
The source is in `src/`. Run `./build.sh` to put the files together into `index.html`. It also checks the result for syntax errors.

## Tests
`test/` holds headless Playwright checks (for example, `t9.js` for the tutorial, `t2.js` for frame rate and `t26.js` for the story ending) and `sim.js`, a bot that plays the game by itself.
