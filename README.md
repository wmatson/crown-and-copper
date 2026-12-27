# Crown & Copper

Open **play.html** in a modern browser. It contains the complete game and runs offline. Progress is saved in local storage. Reset clears the current campaign.

## First shift

1. For a forgiving start, sign the 40–50 steam commission. The default valve sends up to six steam each turn, or 48 over a full shift.
2. Click pipe sections to connect the left and right arrows. Mint pipes carry steam. Pipe changes and valve settings cost no turns.
3. Click a tile, then a highlighted neighbour. Match the numbered square within four turns to remove scale. Watch the incoming row and the heat forecast.
4. Cool when you have steam in reserve. Cooling still sends steam. Shut the valve if another delivery would exceed your promise.
5. After settlement, open another district. Each swap or cooling action advances every district. Select an older district in the ledger to intervene. The governor can play unattended boards but cannot repair their pipes.

Three districts unlock over three shifts. From shift four onward, a pressure surge disturbs a district's pipes each shift. The campaign is open-ended. Treasury is a running score. The opening boards and refill sequences are seeded for repeatable play.

## Development

No dependencies. Run `node test.mjs` to check the simulation and `node build.mjs` to rebuild the portable game after editing source files. For live source development serve this directory with a static HTTP server and open index.html.

- engine.mjs handles matches, district state, hazards and settlement.
- game.mjs handles controls, local saves and rendering.
- art.mjs and style.css provide the SVG artwork and styling.

## Phones and tablets

Tap **Pipes** to connect the manifold and **Boiler** to return to the board. Tap a tile to see the forecasts for each legal direction, then tap a highlighted neighbour to swap. Use **Ledger** to switch districts or toggle the governor. The game also supports landscape play. Saves are local to the browser and site, so an offline game won't transfer automatically to the hosted copy.

## GitHub Pages

The generated `docs/index.html` is a self-contained copy of the game. It works under a project path such as `/crown-and-copper/` and requires no server-side code.

1. Use this project directory as the repository root. Commit the generated `docs/index.html` with the source.
2. In the repository's **Settings → Pages**, choose **Deploy from a branch** and select the branch containing the game and the **/docs** folder. Save the settings.
3. For updates, run `node test.mjs` and `node build.mjs` and commit the regenerated files.

See [GitHub's publishing source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
