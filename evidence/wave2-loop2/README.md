# Wave 2 Loop 2 — ECHO LOOP v2.3 (2026-12-11)

## Browser method and limits

Chromium 158.0.8127.123 ran on this VM through Puppeteer. `harness/direct-play.js` opened `game/index.html`, cleared local storage, clicked PLAY, and used real keyboard events plus the visible Next level button to finish L1–L12 in order. It then clicked ENDLESS MODE and played sectors 1–12 without injecting maps, positions, or wins. Routes came from warp-aware BFS over the actual browser map. This is automated real-browser play, not a human difficulty/fun study.

`direct-before.json` records all 24 maps, moves, clear cards, cumulative scores and dimensions. The fixed-level baseline was 36/36 stars and 23,625 points. All 437 movement inputs were accepted and their move increments asserted. Host-side key dispatch plus state readback took median 93 ms, p95 224 ms, maximum 818 ms. Those numbers include automation/VM overhead: they are not frame latency, and do not support a claim of zero input delay. No page JavaScript errors occurred. Initial harness startup needed the VM's Chromium domain-policy arguments and sandbox escalation for Chromium sockets; a clear-panel assertion was corrected from `over` to `card` before the successful run.

## Balance decision

All measured routes repeat Loop 1's spike-avoiding BFS lengths. These are known-route first-attempt clears, not novice samples. Retain a four-move tutorial allowance (L1–L2) and five moves for later levels; do not equate a three-star par with the absolute shortest path. Tighten the outliers L5 **30 → 28** and L12 **27 → 26**. L9 remains **27**, L11 **22**. The maps and movement rules are unchanged. HOW TO PLAY now correctly says **at or under par**, matching the star calculation.

`tests/sim-freeze.js` now matches three previously inaccurate transitions: waiting does not teleport/collect; absorbing a spike returns before Echo advancement/collision; the BFS state distinguishes the first three grace moves. The corrected shortest-spike-death recovery model returns equal totals with/without FREEZE on every tested level. L12 changes from the old modeled 25 to **26**; other totals are unchanged. The no-FREEZE-driven-par-adjustment conclusion still holds. This model tests one shortest route to each reachable death spike and one-death recovery, not every possible death history or human use of FREEZE. `sim-freeze-before.log` uses the old pars; `sim-freeze.log` and `sim-freeze.json` use the revised pars.

## Endless curve

Twelve consecutive sectors cleared in the actual browser, all on attempt 1. Map dimensions progress 9×7, 10×7, 10×8, 11×8, 11×9, 12×9. Moves: **12, 18, 17, 14, 19, 14, 13, 25, 21, 21, 21, 23**. First three vs last three:

| Measurement | Sectors 1–3 | Sectors 10–12 |
|---|---:|---:|
| Mean route moves | 15.67 | 21.67 |
| Interior wall density | 13.33% | 17.62% |
| Interior spike density | 16.19% | 14.29% |
| Combined wall + spike density | 29.52% | 31.90% |

More tiles and more total obstacles are visible later; wall density and combined density rise in this sample, but spike density does **not**. The placement rates are fixed and route difficulty is not monotonic (sector 7 is shorter than sector 2). Early maps still require three cores and hazard routing; late maps remain traversable, with 21–23-move routes at the size cap. No sample suggests an impossible late sector, and the evidence is insufficient to call early sectors too easy for a new player. Generator parameters are unchanged. Human first-time play remains useful; automated BFS success does not certify fun.

## Reproduction commands

Run from the repository root. Browser harnesses use the available `/opt/meta-chromium/chrome` and `/tmp/echo-loop-wave2/node_modules/puppeteer-core`; these are environment dependencies, not bundled game dependencies. Chromium needs its domain-policy arguments and permission to create local sockets.

```sh
node evidence/wave2-loop2/harness/direct-play.js
ECHO_EVIDENCE_DIR="$PWD/evidence/wave2-loop2" node tests/solve-v23.js
ECHO_EVIDENCE_DIR="$PWD/evidence/wave2-loop2" node tests/sim-freeze.js
node tests/verify-endless.js
node evidence/wave2-loop2/harness/reproduce-endless.js
python3 evidence/wave2-loop2/harness/run-suite.py
python3 evidence/wave2-loop2/harness/review-screenshots.py
```

`direct-before.json` is the successful run loaded before the two par edits. Re-running that harness now uses the revised pars. Final browser suite results are in `suite-summary.json`, individual JSON assertions and stdout logs. The cumulative historical 115-check count includes the same 14-check legacy playthrough twice; it is not 115 distinct tests.

## Copy review and scope

Touched game/help, README, RESEARCH, SUBMIT, DEMO-SCRIPT and this record use mechanic/number wording. Removed unsupported sector non-repetition, universal warp-pair, fixed ghost-distance, hardware-performance and stale file-size claims. Submission/demo copy explicitly describes **BFS-verified sectors, regenerate up to 40 times, then open-room fallback**. Historical records are labeled as such, not overwritten. No accounts, messages, payments, deployment, submission or push. PLAN-RERUN.md's hash is preserved; PHASE2.md is append-only.

## Final results

Full suite: **115/115** check executions; warp **16/16**, FREEZE **16/16**, v2.3 playthrough **15/15**. Final playthrough: **36/36 stars, 23,550 points**, zero JS/page errors. The 75-point reduction is the two par edits (2 + 1 fewer bonus moves × 25).

| Level | Moves | Par before → after | Stars | Points including keys |
|---|---:|---:|---:|---:|
| L1 | 8 | 12 → 12 | 3 | 1800 |
| L2 | 15 | 19 → 19 | 3 | 1800 |
| L3 | 11 | 16 → 16 | 3 | 1825 |
| L4 | 19 | 24 → 24 | 3 | 1925 |
| L5 | 23 | 30 → 28 | 3 | 2025 |
| L6 | 17 | 22 → 22 | 3 | 1925 |
| L7 | 17 | 22 → 22 | 3 | 2025 |
| L8 | 18 | 23 → 23 | 3 | 2025 |
| L9 | 22 | 27 → 27 | 3 | 1925 |
| L10 | 31 | 36 → 36 | 3 | 2025 |
| L11 | 17 | 22 → 22 | 3 | 2025 |
| L12 | 21 | 27 → 26 | 3 | 2225 |

Endless: **30/30** independent seeds, **0 fallbacks**, maximum **5 attempts**, forced 40-failure fallback verified by independent BFS; **100/100** sequential and **100/100** mixed-size independent sectors. Fixed maps **12/12** solvable.

The host terminated two suite commands (exit 143), first during FREEZE and later during the final playthrough. A resume first hit the surviving Chromium profile lock. Only each interrupted test browser was stopped; completed suites were retained and interrupted suites restarted. Logs preserve the interruption and profile-lock failure. The final summary contains completed passing suites, not inferred passes.

All **20/20** original screenshots differ: the current KEYS HUD field alone changes each frame. They were re-shot from actual Chromium and copied into `tests/` under the existing filenames. Original hashes/contact sheet and per-image comparisons are retained. Visual review covered the menu/help/clear panels, all 12 fixed boards, 12 endless boards, warp and frozen-Echo captures; no clipped board, missing tile/icon, or unreadable modal was observed at the captured 1280×800 viewport. HUD buttons wrap onto a second line without overlapping the board. Random animation frames and changed run state mean this is a semantic review, not a pixel-perfect regression test.
