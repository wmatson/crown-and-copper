# Crown & Copper · balance playtest

## What changed the experience

The biggest problem was that trust worked like a budget for broken promises. A player could deliberately ignore every train and finish with three trust. Meanwhile, signing a new customer could consume the entire turn before there was time to warm the line. Accepting the same kind of job also meant solving the same vertical pipe every time.

The revised game asks the player to recover service after a miss, compare two routes during construction, then plan the end of each shift. The £24 exhibition prize makes spare capacity useful even on a small network. Finishing a shift almost empty can be the goal, so the most productive setting is sometimes a liability.

The opening still has a repeatable solution. I would keep that as a teaching opportunity. Try the first six turns with the fire left at seven, the railway governor fitted, and the mill valve at five on turns three and four only. Check the reserve after the first train. You can win the first prize with no extra fuel. Later, try to hit a high reserve target while a train and two new customers draw together.

## Matched simulation results

Nine scripted playing styles used the same 40 starting seeds on each version. A finish means reaching turn 36 with positive trust and nonnegative funds. Figures count completed runs, out of 40. These are automated strategy probes, not ratings from human players. The touch recordings separately exercise the actual interface.

| Style | Policy | Original | Revised |
|---|---|---:|---:|
| Spectator | Advance and take equipment without operating anything | 0 | 0 |
| Skip trains | Serve the mill and infirmary, clear scale, leave the railway disconnected | 40 | 0 |
| Newcomer | Follow the two opening hints, then react to current valve and repair needs | 40 | 39 |
| Caretaker | Use the same careful valve, heat and scale routine each run | 40 | 40 |
| Mechanic | Prefer governors and fittings, adjust fire using average demand | 40 | 40 |
| Builder | Take up to two lower-temperature contracts | 37 | 39 |
| Tycoon | Take every contract and use simple average demand and branch fittings | 0 | 0 |
| Dispatcher | Take the first two contracts, compare routes and simulate fire settings | 14 | 39 |
| Foreman | Use the dispatcher strategy but accept every contract | 0 | 5 |

The cautious routine still misses two trains per run through fuel shortages. The growing dispatcher averaged 3.3 misses across five customers, down from 9.6. Its results reward adapting the network. The foreman outcome also shows how little room for error remains when accepting every contract. The tycoon policy never switches to the new temperature loops. It is intentionally a test of growth without adapting to those tools.

I also tried three trust lost per repeat miss. The reactive newcomer finished only 29 of 40. Reducing this to two preserved the incentive to restore railway service and left more room to learn.

## Limits and reproduction

A policy that wins frequently can still be tedious. The tests measure survival, missed service, pressure failures, idle turns and finances. They cannot measure enjoyment. Later layouts still extend predominantly downwards, and changing targets are optional. A seasoned player can still play conservatively. Test the full eight-customer network with people before tuning its difficulty further.

Run from the project directory with Node.

```sh
git show 192f3ed:engine.mjs > /tmp/crown-original.mjs
node playtest.mjs /tmp/crown-original.mjs
node playtest.mjs
TRACE=foreman RUNS=1 node playtest.mjs
```

The dispatcher and foreman estimate future demand assuming valves will be set correctly. All actions in the scored run consume the ordinary action budget. The report shows mean results across all runs including failed attempts. The win column is a percentage. A first miss value of 37 represents no misses.

## Interaction and presentation pass

In the original forecast, seeing two future problems meant remembering two future chores. The new version lets the player solve both now. Test this by setting the mill to five on turn three and restoring it to three on turn five. Cancel the first adjustment. The turn-five command becomes redundant, so it turns red. Restore turn three and both commands work again.

The illustration doubles as feedback. The mill goes dark in an under-supplied preview. With a connected railway, enough steam, and the right temperature, the train crosses the viaduct. The highlighted route includes the actual supply path, even when it takes the steel bypass. Red remains reserved for faults on the selected line.

The browser check covered planning, reload, cancellation, conflict recovery, manual pause, automatic stops, prize settlement and expansion in Chromium and WebKit. Phone layouts used emulated touch. The price of the new planner is a shorter forecast near the draft. The last turn only projects itself, since a new branch can change the next shift's network. The strategy comparison above predates this interaction change and measures balance rather than interface quality.
