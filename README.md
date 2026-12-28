# Crown & Copper 0.3 · The Winter Commission

You have the keys to a Victorian steamworks. The infirmary needs hot water, Brick Row needs heat and the next train needs a cooler head of steam than the last one. Take the city through eight six-turn shifts. In spring, the next crew must be able to run what you leave behind.

**[Play Crown & Copper](https://wmatson.github.io/crown-and-copper/)** on desktop or phone. For offline play, [download play.html](https://github.com/wmatson/crown-and-copper/raw/refs/heads/main/play.html) and open it in a modern browser. The file includes the game and all its art. There is no install, account, timer or network dependency. It also runs from a static web server.

[Compare two plans on a phone · 46 seconds](https://wmatson.github.io/crown-and-copper/recordings/compare-plans.mp4) · [A full year in Brassmere · 97 seconds](https://wmatson.github.io/crown-and-copper/recordings/winter-commission.mp4) · [Recovering from mistakes on a phone · 98 seconds](https://wmatson.github.io/crown-and-copper/recordings/mobile-recovery.mp4)

## First watch

[Watch the first shift with tap indicators and sound · 39 seconds](https://wmatson.github.io/crown-and-copper/recordings/first-watch.mp4)

Choose **New map**, enter **1893**, choose **Use this map** and **Take the keys** to follow the recordings. Other surveys change the geography, contract offers, workshop inventions, reserve prizes and winter needs. Nell’s coaching and the handbook use the coordinates on your own map.

1. Rotate **H9** once to connect the railway. At **J9**, fit the free governor. It opens for trains and closes between them.
2. Select **turn 3** and set the cotton mill at **J5** to **5**. Choose **turn 5** and set it back to **3**. On that same turn, fit the reheater at **I9**. Train 4 needs cool steam. Train 8 needs hot steam.
3. Look at **Forecast**. The boiler makes seven steam per turn. On turn 4 the city needs fourteen. The steam stored earlier covers the difference.
4. Choose **Back to now** and **Run shift**. All 19 orders arrive on time. The tank ends at 2 and you earn the £16 reserve prize.
5. For a second puzzle, take the free governor and try to supply the flood ward. The next train runs on turn 8. Fire changes take effect **after** delivery. The [worked example](DESIGN.md#one-watch-in-brassmere) compares two ways to play the shift.

## Planning and controls

The selected turn shows the city after that turn’s planned actions and before its deliveries. The brass frame is the present. Blue marks a future turn. A dot under a turn is a queued action. A check means service is clear, a triangle warns of strain, an exclamation flags trouble and a cross warns of a rupture or loss.

| To do this | Use |
| --- | --- |
| Inspect an order | Tap its turn, then a station, a pipe or a cell in **Forecast**. A selected station highlights its route. |
| Try a different schedule | Open **Plans** below the board and pin a copy. Edit the current plan, then open **Compare** to inspect both or swap them. Only the current plan runs. The pinned copy expires on the next committed turn. |
| Correct a mistake | Tap an order under the board to cancel it. **Undo** removes the last action on the selected turn. A red order lost a prerequisite during an earlier edit. |
| Test the boiler | Tap **Fire** or **A5**, then **Compare fire settings**. Each row holds your other scheduled orders fixed. A replacement fire setting costs no additional action. |
| Read the whole year | Open **Forecast → Year ahead** for closures, weather, reserve targets and peak demand. |
| Execute a plan | **Run shift** pauses before missed service, a missed extra call, a burst, an invalid order or a loss. **Advance** commits one real turn. A terminal move asks for confirmation. |
| Play on a phone | Open **Town hall**, **Ledger** or **Forecast** above the board. Use **Zoom** to enlarge the main and drag to pan. Tap **Fit** to reset. On taller screens, scroll the station strip sideways as the city grows. |
| Play with a keyboard | Left and right select turns. Escape returns to the present or pauses a running shift. Ctrl or Cmd + Z undoes an order. The question mark opens the handbook. |
| Put the game away | Set a stopping point on the cover or in **Menu**, or select **Put away the keys**. Leave an optional note. Nothing advances while you are away. |

## Steam and promises

- **Plan the pressure.** The boiler moves up to three units towards its target after each turn. The cylinder can lend three immediately. It strains B5 and takes three back next turn. Leftover steam fills the tank. Excess pressure reaches every connected pipe.
- **Mind the metal.** Copper carries 8 at up to 185°. Steel carries 16 at up to 220°. A second sleeve raises its limit to 22. Deposits and ice lower capacity. A third strain mark ruptures a pipe, drains the reserve and costs £10 and one trust. A watch costs £4 and one action to hold a joint for a turn.
- **Keep the city connected.** Steam takes the shortest path, breaking ties north, east, south, west. Every pipe loses 2°. A reheater adds 40°, a radiator removes 35° and exposed river crossings lose more in cold weather. Prepare detours before the first closure on turns 21–22 and the second on 34–36.
- **Read before signing.** The infirmary and Brick Row draw first. Commercial orders follow in signing order. Each additional district adds three or four rows, two setup turns and £2 in crew wages every turn after setup. The fifth station gives you a third action every turn. Declining a contract keeps your current obligations intact. Free supplies and permanent workshop inventions offer other ways to grow.
- **Choose whom to help.** From the second shift, use the first three turns of a shift to allocate spare steam to a relief request or the Great Wheel. Either takes two extra deliveries through its host line, after regular service. Completed relief restores one trust. The Wheel pays £55 in summer and £34 otherwise. You can also keep the reserve.
- **Build for winter.** The night school adds crew time, covered bridges keep heat in, the washhouse expands storage and the repair yard fixes damage. A clean shift ending in the specified reserve range earns £16.
- **Make good a missed order.** A public outage costs two trust. A commercial miss forfeits the fee, costs trust and opens a claim. Pay £12 per claim or send the top of the range on a later order to replace one delivery and regain one trust. One replacement per contract can count toward its service minimum. The original miss remains on the record.

## How to win

The **Charter** shows the checks from the opening screen onwards. After turn 12 the council offers a voluntary £60 advance. Keep its pledge and win to collect a civic seal. Declining it leaves every ending open. After turn 48 you have three maintenance actions. Paying claims and returning an unearned grant cost no maintenance actions. Inspect the spring trial before signing.

| Ending | Conditions |
| --- | --- |
| **Charter revoked** | Trust reaches zero, the treasury goes into deficit, or either public line suffers three consecutive outages. |
| **Winter survived** | Reach the thaw but sign with an outstanding requirement. This is a partial finish. |
| **Commission fulfilled** | **Win.** Restore both public lines with at most four outages in total. Cover at least five in six orders for each contract and clear all claims. Keep or return any advance. Repair and connect the whole network, leave at least four steam and pass the spring trial without a miss, burst or reserve draw. |
| **A flourishing city** | Meet every win condition. Have at most two public outages and none in winter, 95% of commercial orders on time, two public works, two successful relief calls including one in winter, six steam left and a strain-free spring trial. Keep any voluntary pledge. |

The spring crew sets valves to opening minimums at your final settled fire. The trial uses mild weather and the actual pipes, fittings, deposits and strain you leave behind. It does not consume your reserve. Treasury size breaks no ties.

## Save and build

The browser saves one commission, both plans, preferences, seals and the optional note locally in `cc03`. Hosted copies and local files can have separate storage. If storage is unavailable, the game warns that progress lasts only for this tab. Old saves stay untouched. Sound is optional and consists of short mechanical effects. The game respects reduced motion.

Run the following from the project directory with a recent Node.js. Gameplay, tests and bundling use no external packages. Browser checks use Playwright separately.

```sh
node test.mjs
RUNS=128 node playtest.mjs
TRACE=gala RUNS=1 SEED=1893 node playtest.mjs
node build.mjs
cmp play.html docs/index.html
```

Serve the project root over HTTP to work on the source modules in `index.html`. The build bundles local CSS, JavaScript and WebP plates into identical standalone copies. The optional recordings under `docs/recordings` load only when opened separately. Keep module imports on a single line. The build checks for naming collisions after combining the modules. GitHub Pages uses `docs/index.html` on the published main branch.

[Playtest methods and results](PLAYTEST.md) · [Design and the four virtues](DESIGN.md) · [Art and generation prompts](ASSETS.md)

The original match-3 release is preserved in commit `a129a70`. The six-shift pipe game is preserved in `f415d5e`.
