# ECHO LOOP — narration (150-second screenshot slideshow)

Exact VO from DEMO-SCRIPT.md, burned into the video as English captions. No audio narration or music track.

## Shot 1 — 0:00–0:15

ECHO LOOP. Every death turns your route into an Echo that replays it and hunts you. Collect the cores, then reach the exit.

Screenshots: tests/01-menu-1280.png.

## Shot 2 — 0:15–0:45

Level one takes eight moves. The exit only opens when every core is collected. Clean runs pay a first-try bonus — and par is the difference between two stars and three.

Screenshots: tests/02-level1-start.png, tests/03-level1-clear.png.

## Shot 3 — 0:45–1:20

Die, and your route becomes an Echo. After three grace moves, it replays your recorded steps. A collision sends you back to the start. Wait with Space or take a detour to avoid it.

Screenshots: tests/10-spike-death-echo.png.

## Shot 4 — 1:20–1:45

Keys are shields — one spike hit each. Undo rewinds your ghosts too. Click anywhere and the game walks there for you.

Screenshots: tests/12-key-shield.png, tests/09-v2-pause.png, tests/08-v2-pathfind.png.

## Shot 5 — 1:45–2:10

Twelve levels, 36 stars, then seeded sectors. They are BFS-verified: regenerate up to 40 times, then use an open-room fallback.

Screenshots: tests/18-endless-v23.png, tests/20-all-clear.png.

## Shot 6 — 2:10–2:30

ECHO LOOP. Outwit your own past. Play it in your browser — no login, no download.

Screenshots: tests/19-menu-v23.png.

## LIMITATIONS

This video is a slideshow of real gameplay screenshots, not a continuous screen recording. No new live play session was recorded. The game itself is verified separately by the test suite; see ../evidence/submit-prep/README.md for fresh Node results and the explicitly historical browser evidence.

Static frames cannot show movement, the instant of spike death, Echo replay, shield absorption, undo rewind, or sector transition continuously. The L6 shield screenshot is followed by existing pause and click-to-move screenshots from L1; there is no dedicated undo screenshot. Endless shows a sector-clear card, followed by the all-level-clear card and menu; it does not record the transition to sector 2. Captions describe the mechanics from the exact approved script, not new actions recorded for this video.

All source frames are existing tests/01-menu-1280.png through tests/20-all-clear.png Chromium captures; no AI or mock images. Source hashes, order and caption durations are in manifest.json. Rebuild with `python3 demo/build-demo.py` (ffmpeg + DejaVu Sans required).
