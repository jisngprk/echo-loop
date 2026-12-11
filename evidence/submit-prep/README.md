# Submission preparation verification — 2026-12-11

Fresh Node results are in solve-v23.txt, verify-endless.txt and sim-freeze.txt (each exit 0).
BFS moves: 8,15,11,19,23,17,17,18,22,31,17,21. Safe endless: 100/100 sequential,
100/100 independent; raw baseline 15/30; fallback shape solvable; fixed maps 12/12.
FREEZE and no-FREEZE one-death totals agree: L3 15, L5 33, L6 23, L8 21,
L9 28, L10 35, L11 23, L12 26; other levels have no spikes.

Commands (from repo root):
```sh
ECHO_EVIDENCE_DIR="$PWD/evidence/submit-prep" node tests/solve-v23.js
node tests/verify-endless.js
ECHO_EVIDENCE_DIR="$PWD/evidence/submit-prep" node tests/sim-freeze.js
```
Direct `node --check game/index.html` exits 1 because Node v24 rejects the HTML
extension. Extracting its inline script and piping it to `node --check` exits 0;
see syntax.txt. This is a command-format limitation, not a game defect.
HTTP initially hit sandbox socket restrictions; the authorized local retry returned
200 with byte-identical index.html and shut the server down (http.json).

Browser re-verification was not re-run successfully: the relocated first harness
failed to launch Chromium on sandbox `setsockopt: Operation not permitted` before
any checks (browser-attempt.txt). The earlier default launch probe also required
Hatch domain-policy arguments; the retained harness supplies those correctly.
No continuous recording was feasible in this run. Prior evidence only:
[Wave 2 Loop 3](../wave2-loop3/README.md), 115/115 check executions, 36/36 stars,
23,550 points, zero JS/page errors; 115 includes a repeated 14-check suite.

No game defects found by the completed checks; game code unchanged. Pattern scan
found only four historical documentation lines quoting search patterns, no secret
values; game network indicators: zero (scan-report.json). This is a pattern-based
working-tree file scan (including binary assets), not proof against every possible secret format.
Git starting state and solution comparison: git-review.json. Current solution data
differs from historical Loop 1 only in L5 par 30→28 and L12 par 27→26.
