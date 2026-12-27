# Crown & Copper 0.2 · The Grand Exhibition

Operate a Victorian municipal steam main through six shifts of six turns. Keep the city's trust above zero and the treasury solvent. The richest surviving run wins your personal record.

Open **play.html** in a modern browser on desktop or mobile. The game runs offline. Progress and the best finishing treasury are stored in the browser. Local files and hosted copies have separate saves. Version 0.2 has its own save slot. It leaves old match-3 saves untouched.

## Playing on a phone

Tap **Zoom +** to enlarge the network and drag to pan. **Fit board** returns to ten columns. Larger districts scroll vertically. Use **Ledger** to jump directly to any station and **Forecast** to see five upcoming deliveries. On taller screens the customer shortcuts below the board slide sideways as the city grows.

The brass dials show current fire output and stored steam. Tap **Fire** to set the target or vent steam. Each action updates the forecast immediately. Use **Undo** before advancing to take back an adjustment.

[Watch a mobile shift](mobile-brass.mp4)

## Starting the works

- Select the vertical pipe at **G9** and rotate it to link the railway. Select the locomotive at **J9** and fit the governor. Check the five-turn forecast and advance.
- Each turn allows two changes. Signing a fifth customer adds a third action every turn. Selecting, inspecting, and undoing are free. Check the mill before turn three. A valve setting stays in place until changed.
- The governor tracks a customer's minimum delivery. You still manage heat. The first train is cool. The second needs a reheater on the railway branch. Manage the heater as trains alternate.
- Select the firebox at **A5** to adjust the fire or vent after deliveries. Changes in boiler output take time. Stored steam covers peaks, but overflow adds pressure across the main.
- Select pipes to inspect temperature and flow. Reconfigure junctions to reroute steam. A steel bypass runs below the boiler. You can lay new pipe on empty sites. Steam takes the shortest connected path, breaking ties north, east, south, west.
- Each customer draws in ledger order. A missed range or temperature costs £6 and one trust. From the third consecutive missed order for a customer, the penalty rises to two trust. A successful order resets that streak. Closed turns do not. Copper tolerates 8 flow at up to 185°, steel 16 at up to 220°. Scale lowers flow capacity by six. A stressed pipe gains a dot each turn and loses one each safe turn. On the third strike one pipe bursts, draining storage and costing £10 and one trust. Select it to repair.
- After each of the first five shifts pick one of three offers. A contract expands the network by three rows. The first two turns are for setup. Keep its valve shut while you choose a direct route or a heated or cooled loop at the new G junction. Machine draws give stock to install with an action. Existing promises continue throughout the run.
- Earn £24 for each six-turn shift with no misses or bursts and the requested ending reserve. The first target is 4–6. Later targets vary by run. A forecast star indicates a projected prize.
- The forecast includes already queued actions. Future columns assume unchanged settings and no new draft picks. Inspect customer tiles for exact delivery ranges. A dash in the demand column means the valve should be shut.

[Balance playtest results](PLAYTEST.md) · [Watch the revised game](balance-playtest.mp4)

## Development

No dependencies. Run `node test.mjs` to exercise the simulation, then `node build.mjs` to regenerate both standalone copies. Serve the root over HTTP to work on the modules in index.html. GitHub Pages serves **docs/index.html** from main. Commit both generated files with source changes.

The previous match-3 game and its recordings are preserved in commit `a129a70`.
