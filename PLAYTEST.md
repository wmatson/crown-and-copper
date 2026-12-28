# Winter Commission playtest

The question for this pass was whether the same steamworks could reward a careful small operator, an inventive builder and a reliable relief crew while still letting a player overreach. A second question was whether putting a mistake right could change the outcome of an already imperfect year.

## Results across 128 city surveys

The table comes from **2,304 simulated years** using `RUNS=128 node playtest.mjs`. Each strategy played the same 128 starting map numbers. **Finish** includes everyone who reached the thaw. **Win** includes both Commission fulfilled and A flourishing city. **Flourish** is the subset that earned the higher ending. The three columns overlap. The last column averages missed orders per attempt, including runs that ended early.

| Strategy | What the operator does | Finish | Win | Flourish | Misses |
| --- | --- | ---: | ---: | ---: | ---: |
| spectator | Leave every control untouched | 0 | 0 | 0 | 9.7 |
| novice | Learn the first timetable, keep a fixed fire and switch train heat | 0 | 0 | 0 | 8.0 |
| reactive | Adjust to average demand, fix trouble as it arrives and sign immediately at the thaw | 128 | 0 | 0 | 5.1 |
| restitution | Follow the same operating decisions, then pay claims and tune the spring main | 128 | 106 | 0 | 5.1 |
| returned | Take the guild advance without expanding and repay it at the thaw | 128 | 106 | 0 | 5.1 |
| apprentice | Estimate two turns ahead, use the cylinder in a pinch and keep the original lines | 128 | 128 | 0 | 0.0 |
| forewoman | Use the two-turn estimate with a new district, public works and selective calls | 128 | 128 | 77 | 0.0 |
| generous | Use the two-turn estimate and attempt every relief call | 128 | 115 | 103 | 0.0 |
| cautious | Plan up to six turns ahead and avoid expansion, public works and telegrams | 128 | 128 | 0 | 0.2 |
| impresario | Power every fair possible and invest its proceeds | 128 | 128 | 0 | 0.0 |
| steward | Use spare steam for relief and a fair while keeping four stations | 128 | 128 | 114 | 0.0 |
| neighbour | Take one extra district and pledge a festival | 128 | 128 | 125 | 0.0 |
| gala | Combine the festival pledge and a new district with workshop inventions | 128 | 128 | 126 | 0.0 |
| inventor | Take one new district and workshop inventions, declining the grant | 128 | 128 | 128 | 0.0 |
| partner | Accept two new lines for the guild, then take supplies | 128 | 128 | 123 | 0.2 |
| rescuer | Attempt every relief call while planning up to six turns ahead | 128 | 128 | 127 | 0.0 |
| industrialist | Accept three additional districts with public works and mixed calls | 128 | 127 | 109 | 0.8 |
| speculator | Sign all six contracts and respond to current trouble | 0 | 0 | 0 | 7.6 |
| engineer | Sign all six with advance planning, works and selective calls | 12 | 0 | 0 | 9.7 |

These are deterministic tests of opportunity, failure and recovery. The operators have exact access to the timetable, the topology and the simulation rules. Several can search firing sequences and identify the necessary detour rotations directly. A player has to recognise those opportunities. These percentages cannot estimate human win rates, enjoyment or changes in character. A displayed mean of 0.0 can include a small number of misses.

## What changed and why

**The first train teaches the tank. The second teaches timing.** A first-turn route and a single governor solve the railway’s valve schedule. That alone leaves a novice in difficulty around the second train. The opening coach now follows actual queued orders and warns when turn 7 must prepare for turn 8. The stoker’s table tests how a setting interacts with the rest of the shift. The emergency cylinder gives a last chance with a known cost on the following turn.

**There is a reason to compare two good plans.** The flood ward on map 1893 can receive both deliveries with no lost ordinary orders. A simple schedule gives up a £16 prize, ends one steam lower and reduces unguarded strain from three turns to two. Players can keep a copy, try different orders and compare the consequences before committing. [Watch that decision on a phone](https://wmatson.github.io/crown-and-copper/recordings/compare-plans.mp4).

**Survival is distinct from service.** The reactive operator arrived at every inspection with money and survived all 128 winters. It left open claims on all 128 maps. Of the 106 victories obtained by the paired restitution strategy, 39 required settling claims alone and 67 also needed the spring trial corrected. In the other 22 years, 18 failed an individual contract floor and four left too little reserve. Those problems require earlier choices. Selecting a customer now shows how many deliveries are still needed.

**Recovery should be worth playing.** On map 1893 the returning operator ended turn 48 with £367, five steam, two public outages, a missed mill delivery, two missed trains and an unkept £60 pledge. It paid £36 in claims, returned the grant and lowered the settled fire from 16 to 7. Brick Row could take the spring heat. The result was Commission fulfilled and £271 remaining. The service record preserved all five misses. [Watch the handover from 1m17s](https://wmatson.github.io/crown-and-copper/recordings/mobile-recovery.mp4#t=77).

**Generosity requires preparation.** The short-horizon relief operator survived all maps, but on 13 it left fewer than four steam for the incoming crew. The longer-horizon relief operator won all maps and earned the highest ending on 127. The reserve requirement gives tomorrow’s users a claim on today’s planning. A separate exhibition-focused operator won every year and never met the relief requirement for the top ending.

**Growth has a cost.** One to three extra districts can be sustained, with added wages after setup. Blindly accepting all six is punishing even for the longer-horizon operator. This does not establish that signing all six is impossible. The quotation shows the combined peak, setup period, wages, full term, service minimum and overlap with trains before the player signs.

**There are limits to the challenge.** The inventor found a reliable route to the top on this sample. A practiced player who learns the timetable may find that strategy repeatable. The guild and festival seals ask for different routes. A future difficulty pass should first observe actual players choosing among these offers.

## Reproduce the checks

```sh
node test.mjs
RUNS=128 node playtest.mjs
TRACE=restitution RUNS=1 SEED=3668341880 node playtest.mjs
TRACE=returned RUNS=1 SEED=1893 node playtest.mjs
TRACE=gala RUNS=1 SEED=1893 node playtest.mjs
node build.mjs
cmp docs/index.html play.html
```

[The operators](tests/operators.mjs) use the game’s public order, turn, offer, pledge, settlement and filing functions. Starting with 1893, each survey number increases by 2654435761 modulo 2³². Only the map number repeats across strategies. Adding districts can change where future scale is deposited. The inspector evaluates outcomes after the last maintenance orders.

The simulation suite includes 500 opening maps, physical detours, real demand and heat, seed-dependent winter peaks, claims and remedies, all eight patents, all three pledges, the cylinder, trial and four endings. It also checks that running a scheduled year reproduces individual turn execution and that comparison leaves the live city untouched.

### Browser checks

The browser scripts use an installed Playwright with its matching browser engines. Set `PLAYWRIGHT` to an absolute path to its `index.mjs` if the package is outside Node’s lookup path. `BROWSER_BIN` can override an executable. No automation library is shipped in the game.

```sh
ROLE=layout BROWSER=chromium node tests/browser.mjs
ROLE=layout BROWSER=webkit node tests/browser.mjs
ROLE=practice WIDTH=390 HEIGHT=844 node tests/browser.mjs
ROLE=private LOCAL=1 WIDTH=1366 HEIGHT=768 node tests/browser.mjs
ROLE=compare WIDTH=375 HEIGHT=812 node tests/browser.mjs
ROLE=partner BROWSER=webkit WIDTH=375 HEIGHT=812 AUTO=1 CHECK_ALL=1 node tests/browser.mjs
ROLE=gala WIDTH=1440 HEIGHT=960 AUTO=1 node tests/browser.mjs
ROLE=cautious BROWSER=firefox WIDTH=1280 HEIGHT=860 node tests/browser.mjs
ROLE=returned WIDTH=390 HEIGHT=844 AUTO=1 node tests/browser.mjs
```

The layout sweep serves the source modules and measures seven game surfaces at 20 viewport sizes from 320 × 568 through 1920 × 1080. It includes short landscape screens, tablets and the desktop breakpoint. Other roles serve the standalone Pages bundle on a local project path. Set `LOCAL=1` to open the offline copy directly. The `private` check simulates denied storage and reduced motion, then exercises keyboard controls. To test the published release, use `GAME_URL=https://wmatson.github.io/crown-and-copper/ ROLE=compare node tests/browser.mjs`. This checks the response bytes against the local bundle before playing. `SNAPS=1` writes screenshots to `OUT` or the temporary directory. Chromium can capture the same user flows with `RECORD=1` and a short `DWELL` in milliseconds.

The browser runs choose a survey from the cover, tap or click visible controls and read the resulting save. They never load a prepared save. Full runs compare the final city against the simulation, including funds, incidents, orders, works and individual pipes. The phone checks cover reload, order conflicts, pausing, comparison, optional notes, replacement delivery, a deliberate rupture and an early loss. These are emulated touch viewports. Physical phone ergonomics still need a human check.

### Published release

The 0.3 game served by GitHub Pages matched the 2,410,911-byte standalone file. These additional checks used the public site in fresh browser contexts.

| Engine and viewport | Route | Check |
| --- | --- | --- |
| Chromium, 390 × 844 | Brassmere, survey 1893 | Both plans survived reload. The flood ward got both deliveries, with £141 and seven steam remaining. |
| Chromium, 1366 × 768 | Relief crew, survey 1893 | A flourishing city, seven relief calls, £39 left, 204 interactions. |
| WebKit, 390 × 844 | Guild partners, survey 0 | A flourishing city, two extra districts on opposite banks, 233 interactions. |

The [first-watch recording](https://wmatson.github.io/crown-and-copper/recordings/first-watch.mp4) follows the highlighted hints on the public site. Its taps are marked, and the sound comes from the game’s optional mechanical effects. The remaining walkthroughs are captioned silent recordings of local play. The longer recordings condense some turns.
