# Wave 2 Loop 1 — reproduction evidence

Run date: 2026-12-11 UTC. Input: ECHO LOOP v2.3, before any initial commit.

The endless generator did not need a fix. The key already awarded points and absorbed a spike, but its inventory was absent from the HUD. This run adds that missing count and repairs a stale browser test harness.

## Reproduction commands

Run from the repository root. Browser scripts require `/opt/meta-chromium/chrome` and Puppeteer Core 26.1.0. This environment requires browser launch outside the filesystem sandbox. No website was deployed or accessed; the tests load the local game with `file://`.

```sh
npm install --prefix /tmp/echo-loop-wave2 puppeteer-core@26.1.0 --no-audit --no-fund
node tests/verify-endless.js
ECHO_EVIDENCE_DIR="$PWD/evidence/wave2-loop1" node tests/solve-v23.js
node evidence/wave2-loop1/harness/reproduce-endless.js
ECHO_EVIDENCE_DIR="$PWD/evidence/wave2-loop1" node tests/sim-freeze.js
python3 evidence/wave2-loop1/harness/run-suite.py
STAGE=after node evidence/wave2-loop1/harness/key-check.js
```

The matching `.log` files contain command output; browser JSON files contain individual assertions. `run-suite.py` checks exit codes, expected assertion counts, failed assertions, and reported browser errors. It stops on failure.

## Endless

The existing evaluation-reproduction harness specifies 9×7 maps and independent seeds `1000 + i * 7919`, for `i=0..29`. Those are the conditions used here; the original evaluator's standalone code is not present. The raw generator reproduces the 15/30 ratio, with v2.3 failure indices `1,2,4,5,8,12,13,14,16,17,18,21,22,25,27`. Warp placement changed the old random stream, so these are not all the v2.1 failing indices.

`genLevelSafe`: **30/30**, independently checked with the route-producing BFS from `solve-v23.js`: **30/30**. Fallback branch entries: **0/30**. Maximum raw attempts: **5**. `endless-30.json` saves every seed, resulting map, attempt count, and solution length. The actual fallback branch was also forced by replacing the raw generator with an always-unwinnable stub; its returned map is independently solvable.

The existing larger checks pass **100/100 sequential sectors**, **100/100 independent seeds**, and **12/12 fixed levels**. Reproduction result: **no fix needed** for the generator or its spike-avoiding, core-mask BFS.

## Fixed levels

Measured warp-aware, spike-avoiding shortest move counts:

| Level | Moves | Par |
|---|---:|---:|
| 1 | 8 | 12 |
| 2 | 15 | 19 |
| 3 | 11 | 16 |
| 4 | 19 | 24 |
| 5 | 23 | 30 |
| 6 | 17 | 22 |
| 7 | 17 | 22 |
| 8 | 18 | 23 |
| 9 | 22 | 27 |
| 10 | 31 | 36 |
| 11 | 17 | 22 |
| 12 | 21 | 27 |

The **8–31** range holds. These routes avoid spikes; they are not an unrestricted search over key-shield shortcuts. RESEARCH's L5 par example was stale (28); it now says 30. L9 requires warps, and L9/L11/L12 use a warp in the measured optimal route. The freeze simulation also completed; its recovery totals remain unchanged with versus without freeze.

## Key reproduction and fix

On L6, keyboard route `Right, Right, Right, Down, Down, Down, Down, Left` picks up the key at `(4,1)` then enters the spike at `(3,5)`. Before the fix, all mechanic checks passed, but `hudKey` was null. See `key-before.json` and `key-before.png`.

The only gameplay-file change adds `KEYS` to the HUD and updates it from `keys` inside `updateHUD()`. Afterward the count reads **0 → 1 → 0**; score reads **0 → 100 → 100**; pickup invokes `sfx.key` once; the pickup and absorption toast texts match; attempt stays 1, with no death or Echo. See `key-after.json` and `key-after.png`. Sound verification observes the actual sound function invocation, not a subjective listening test.

## Harness repair and count accounting

Browser scripts were recovered from `/home/hatch/workspace/.og-tmp/og-test/`; they were missing from `tests/`. Copies live in `harness/`, with output redirected here and profiles/policy/dependencies under `/tmp/echo-loop-wave2`. The Node solver and freeze simulation now accept `ECHO_EVIDENCE_DIR`, defaulting to their own directory, instead of writing outside the repository to the old temporary workspace.

The recovered v2.1 harness initially reported **9/10**, stopped before the eleventh check, and falsely accepted the sector-1 card as a sector-2 clear. `playtest-v21-first.log` and `playtest-v21-first.json` preserve that failure. Its solver ignored warps. The repaired v2.1/v2.2 harnesses use the v2.3 warp-aware solver; the v2.1 clear assertion now requires a visible card, the correct HUD sector, and that sector's clear text.

During harness restoration, a duplicate `LEVELS` declaration caused a syntax error; it was removed and syntax-checked before resuming. `full-suite.log` retains the interrupted run as well as the resumed results; `suite-summary.json` is the final per-suite accounting.

The historical **115** is a cumulative execution count: `29 + 14 + 11 + 16 + 14 + 16 + 15`. It includes the same legacy 14-check playthrough twice, once for each prior wave; it is not 115 distinct tests, and it excludes the generator checks. The rerun uses current v2.3 routes for both legacy runs. `full-suite.log` and `suite-summary.json` record the fresh totals.


## Final result

**115/115 browser check executions passed** after the harness repairs: 29 + 14 + 11 + 16 + 14 + 16 + 15. The v2.3 playthrough explicitly asserts **36/36 stars and 23,625 points**, with every level at ★★★ and no browser errors. The focused key check passes **8/8** separately. JavaScript syntax checks pass **12/12**. PHASE2 contains the append-only Loop 1 record; PLAN-RERUN is unchanged and HEAD remains unborn.
