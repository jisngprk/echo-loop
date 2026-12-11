# ECHO LOOP — outwit your own past

When you die, your path becomes the enemy. Your exact route returns as an Echo,
replaying your steps after three grace moves. Collect every core and reach the exit
while avoiding the route you left behind. Built for OpenGame Game Jam #1.

- **Play it:** open `game/index.html` in any desktop browser. No install, no login, no server.
  Or serve it locally: `cd game && python3 -m http.server` → http://localhost:8000
- **Single HTML file, zero dependencies, zero network calls.** Works fully offline; first frame
  renders with no server at all.
- **Genre:** Puzzle & casual. **Players:** 1, desktop mouse + keyboard.

## How to play

| Goal | Collect all ◆ cores, then reach the ▲ exit. |
|---|---|
| Move | Arrow keys / WASD, or **click any tile** (auto-walk pathfinding steers around spikes) |
| Wait | `Space` (or click your own tile) — Echoes advance too, so waiting is risky |
| Undo | `U` — rewinds one move; Echoes step back as well |
| Freeze | `F` — freeze all Echoes for 2 moves. 2 charges per loop attempt (refill on death/restart), costs 1 move, undoable |
| Warp gates | Step on a numbered gate (⤳) to teleport instantly to its twin — same move, same cost. Two-way: step on the twin to jump back. Click-to-move pathfinding routes through gates |
| Restart loop | `R` — your route so far becomes an Echo |
| Pause | `P` or `Esc` |
| Sound | 🔊 toggle in the header (persisted); ♪ toggles a quiet ambient drone |

### The Echo rule (the whole game)

L1 has no spikes or starting Echoes. To try the rule there, move right twice, press
`R`, then move right and wait three times with `Space`: your replay catches you.
On the next attempt, take a different route.

- Die (spikes, or an Echo touching you) and **your whole route becomes an Echo** that replays it,
  starting 3 moves behind you. Maximum 2 Echoes — the oldest is replaced.
- A new Echo fades in for 3 moves and is harmless while faded (it spawns on your start tile,
  so walking back onto your start is safe). Once solid, touching it kills you.
- **Freeze (`F`)** stops every Echo for 2 moves — your escape tool when a ghost is closing in.
  2 charges per attempt; spending one costs a move, and `U` refunds it.
- **Warp gates** come in numbered pairs (matching number and color). Stepping on one teleports
  you to its twin for the same move — and your Echoes teleport exactly like you do, because they
  replay your post-warp positions. Some cores and exits are only reachable through a gate
  (L9's exit chamber is sealed except through its gate); in L11/L12 gates are long shortcuts
  that change the optimal route. Generated endless sectors attempt to place a pair; the open-room fallback has none.
- An Echo replays your route after a three-move grace period. Take a detour, wait a beat,
  grab a key first. Your past self is predictable — use that.
- **Keys absorb one spike hit each** (+100 pts on pickup). Each collected key is a one-time shield.

### Scoring

- Clear: 1,000 + 200/core + up to 25/move under par + 300 first-try bonus. Keys: +100 each.
- Stars: 3★ at or under par, 2★ within par+6, else 1★. 12 levels, 36 stars total.
- Progress (unlocked levels, stars, best score, mute setting) is stored in `localStorage` only —
  no account, no tracking, no data leaves the browser.

## Content

- **12 hand-built levels** — First Signal → Last Broadcast. Difficulty ramps: open rooms, mazes,
  spike alleys, key routes, echo chambers, and — from level 9 — warp gates. Every level is
  verified solvable by BFS and by a full real-browser playthrough (see `tests/`).
- **Endless mode** — seeded procedural sectors that grow (9×7 → 12×9).
  **BFS-verified, regenerate up to 40 times, then open-room fallback.** Verified
  100/100 sequential sectors and 100/100 independent seeds (see `PHASE2.md`, Evaluation Loop).
  Generated sectors attempt to place a warp pair; the open-room fallback has none.
  The solvability check includes warp transitions.

## Why this game (judging criteria)

| OpenGame criterion | How ECHO LOOP answers it |
|---|---|
| Creativity & originality | Your own past is the enemy. Death is not a reset — it is a new opponent built from your exact mistakes. |
| Depth | Echoes stack (up to 2), keys change risk math, undo rewinds ghosts too, warp gates add routing puzzles and shortcuts, par/star chasing rewards replays, seeded sectors grow from 9×7 to 12×9. |
| Fun | After three grace moves, an Echo advances along your recorded route; FREEZE stops it for two moves. |
| Performance | Single HTML file, Canvas 2D, synthesized audio, no external assets or network requests. |
| Visual fidelity | Neon grid, path trail, particles, screen shake, exit that lights up when unlocked, ghost shimmer. Cohesive, readable, no stock assets. |

## Tech notes (honest)

- Echoes are **exact path replays**, not a learning AI — they replay what you did, nothing more.
  The game calls them ghosts on purpose; there is no model, no server, no randomness in their behavior.
- No external assets: all sound is synthesized with WebAudio (no audio files), all art is drawn
  on canvas (no images, no fonts fetched, no emoji icons — key, ghost, padlock and warp gates
  are drawn shapes).
- Works at 1024×640, 1366×768, 1920×1080 and ultrawide — canvas rescales to the window.

## Testing (evidence, not claims)

Wave 2 Loop 3 (2026-12-11): the first-run simulation uses menu → HOW TO PLAY →
L1 → R-created Echo → collision death → dodge both replays → L2. L1 has no initial
hazard, so the help now explains how to try an Echo with R; no mechanics changed.
README, submission copy and help lead with the path-becomes-enemy rule.
See [Loop 3 evidence](evidence/wave2-loop3/README.md) for browser captures, copy audit
and final regression results. Automated input confirms the rule works; human
first-time comprehension and audio read-aloud were not measured.

Wave 2 Loop 2 (2026-12-11): real Chromium keyboard play cleared all 12 levels in order
and 12 consecutive endless sectors. L5 par is now **28** (was 30), L12 **26** (was 27);
L9 remains **27**, L11 **22**. Final suite: **115/115 check executions**, **36/36 stars,
23,550 points**, zero JS/page errors. All 20 screenshots were refreshed. The corrected
one-death FREEZE simulation still gives equal best totals with/without FREEZE.
Endless: **30/30 independent seeds, zero fallbacks**, plus both **100/100** batches.
See [Loop 2 evidence](evidence/wave2-loop2/README.md) for per-level scores, screenshot
comparison, input timing and the limits of automated difficulty checks.

Wave 2 Loop 1 reproduction (2026-12-11): the safe generator passed 30/30 independent
9×7 seeds with **0 fallbacks** (at most 5 attempts), plus 100/100 sequential and
100/100 independent mixed-size sectors. Spike-avoiding BFS routes for L1–L12 are
**8, 15, 11, 19, 23, 17, 17, 18, 22, 31, 17, 21 moves** (range 8–31).
The key already granted +100 points and absorbed a spike; the missing HUD counter
now shows **0 → 1 → 0**. Commands, maps, before/after key checks, recovered browser
harnesses, and fresh suite results are in [the Loop 1 evidence](evidence/wave2-loop1/README.md).
The rerun passed **115/115 browser check executions**, including warp **16/16**
and v2.3 playthrough **15/15** (all ★★★, **36/36 stars, 23,625 points**).
That cumulative count includes two executions of the same 14-check legacy
playthrough; generator checks are separate.

The following records describe the earlier versioned runs:

- **Real headless-Chromium playtests** (Puppeteer, 2026-12-11): 29/29 checks pass — menu, keyboard
  play, L1 clear (8 moves, par 12, ★★★, +1,800 pts), R-restart Echo, undo, wait, wall bump,
  sound/mute persistence, How to Play, endless start, resizes, progress persistence after reload.
- **Full 12-level playthrough in the browser**: 14/14 — every level cleared with its BFS-optimal
  key sequence, all ★★★, total 36/36 stars, 23,400 pts, zero JS errors.
- **v2.1 evaluation-loop tests**: 11/11 — key shield survival, death-animation input lock,
  endless sectors 1–3 cleared in the browser from predicted maps.
- **v2.2 FREEZE tests**: 16/16 — freeze charges/timer/refund/exhaustion, echo freeze + resume,
  endless sector 1 clear.
- **v2.3 WARP tests**: 16/16 — gate teleport both ways, click-to-move routing through gates
  (L9 sealed chamber, L11 exit in 9 moves), Echo replaying a warp (teleports at i=13), endless
  sector 1 with a warp pair cleared in the browser, FREEZE regression intact.
- **Full 12-level playthrough in the browser (v2.3)**: 15/15 — every level cleared with its
  BFS-optimal key sequence, all ★★★, total 36/36 stars, 23,625 pts, zero JS errors.
  (v2.0: 14/14, 23,400 pts; v2.3 total differs because L9/L11/L12 pars and key bonuses changed.)
- **Generator verification (Node)**: old raw generator 15/30 solvable (reproduces the independent
  evaluation's finding); fixed generator **100/100 sequential + 100/100 independent seeds**;
  forced-failure fallback verified solvable. Fixed levels 12/12.
- **FREEZE par simulation (v2.3, Node)**: a one-death recovery model (die once on a spike, win
  attempt 2 with/without FREEZE) shows FREEZE never changes the best recovery total — it rescues
  mistakes, it does not ease par. No par change made. See `PHASE2.md` §2.6.
- Test scripts + screenshots: `tests/` (browser scripts live in `~/.og-tmp/og-test` during
  development; the dependency-free Node verifiers are copied into `tests/`; results are
  recorded in `PHASE2.md`).

Current submission preparation: [status](SUBMIT-STATUS.md), [Park browser handoff](BROWSER-HANDOFF.md), and [150-second screenshot slideshow](demo/echo-loop-demo.mp4) ([narration and limitations](demo/NARRATION.md)).

## Project structure

```
echo-loop/
├── game/
│   └── index.html        # the entire game — one file, no build step
├── tests/                # browser-test screenshots + JSON results
├── README.md             # this file (judge / player guide)
├── DEMO-SCRIPT.md        # ≤3 min demo video script
├── SUBMIT.md             # OpenGame submission guide (account, CLI deploy, Published check)
├── RESEARCH.md           # jam rules, prizes, eligibility, schedule (Korean)
├── EVALUATION.md         # independent evaluation of the v1 snapshot (36/60)
└── PHASE2.md             # phase-2 work log + evaluation-loop record
```

## Credits & license

- Built 2026-12-11 during OpenGame Game Jam #1 by Jisung Park, with AI-assisted coding.
  All code, levels and audio are original for this jam; no third-party assets are used.
- License: MIT — see `LICENSE`. You may play, fork and modify; attribution appreciated.
