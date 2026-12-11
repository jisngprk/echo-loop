# Wave 2 재검토 — Loop 3 (2026-12-11)

The first-run gap was concrete: L1 has no spikes or initial Echo, so a fresh player cannot die before using R. No map or mechanic was changed. HOW TO PLAY now starts with “When you die, your path becomes the enemy” and gives an optional L1 experiment: Right, Right, R, Right, Space ×3. The ghost then catches the player. Death feedback names the replay and its three safe moves; removed the misleading “learned your route” claim.

`judge.js` follows menu → HOW TO PLAY → L1 → R-created Echo → actual collision death → second Echo → detour clear → Next level → L2. It uses mouse/keyboard input, clears storage for a fresh start, and only reads game state for assertions. It verifies the first Echo's path equals the recorded two steps, death adds the four-position waiting route, and the player respawns before avoiding both replays. Nine screenshots and `judge.json` preserve the flow. This is a first-run simulation, not evidence of a human judge's feelings or measured ten-second comprehension. Literal fresh-L1 death without R remains impossible under the unchanged mechanics.

README, submission description, menu and help lead with the same mechanic sentence. Removed generic “memory, prediction and second chances,” the demo's one-minute-learning promise and stale file sizes. Help has plain controls rather than repeated icons/bold labels; the freeze counter spells out remaining moves. Retained useful control symbols and star counts. Submission prose ties each sentence to recorded routes, collisions, replay controls, gate replay, or measured content/generator limits. Listed cliché/unsupported-guarantee scan: zero matches. Spoken-cadence text review was performed; actual audio read-aloud was not available/performed.

All PNGs are actual Chromium captures. No synthetic mockup, AI key art or video was produced. DEMO-SCRIPT is still a recording script, not a completed demo. Current submission-facing screenshots in `tests/` are refreshed from this run. Historical evidence directories remain unchanged.

## Reproduce

From the repo root, with the existing Puppeteer dependency at `/tmp/echo-loop-wave2/node_modules/puppeteer-core` and Chromium at `/opt/meta-chromium/chrome`:

```sh
ECHO_EVIDENCE_DIR="$PWD/evidence/wave2-loop3" node tests/solve-v23.js
node tests/verify-endless.js
node evidence/wave2-loop3/harness/reproduce-endless.js
python3 evidence/wave2-loop3/harness/run-suite.py
node evidence/wave2-loop3/harness/judge.js
```

Chromium requires permission to create local sockets; the sandboxed launch initially failed with `setsockopt: Operation not permitted`, then the authorized local run succeeded. Suite scripts are retained from Loop 2 with only their output directory changed. The 115 count includes the same 14-check legacy playthrough twice; generator checks and the judge experiment are separate.

## Final results

Full suite **115/115**; final v2.3 playthrough **15/15**, **36/36 stars, 23,550 points**, no JS/page errors. Warp **16/16**, FREEZE **16/16**. Endless **30/30**, **0 fallbacks**, maximum **5 attempts**, forced fallback independently solved; both additional 100-seed batches pass. Judge flow completed in **22.221 seconds** of automation, not human reading time. Syntax and whitespace checks pass.
