# ECHO LOOP — Demo Video Script (≤ 3 minutes)

- **Total: 2 min 30 sec.** Record at 1920×1080, desktop Chrome, game full-screen.
  Capture the game window only (no facecam). Narration is voice-over; the lines below are
  the exact VO script. If recording without a microphone, use the same lines as on-screen
  captions instead.
- **How to record:** open `game/index.html`, press F11 / full-screen the browser, start
  recording, play the shots below in order. No editing tricks needed — everything shown
  is real gameplay. Keep the mouse visible only when demonstrating click-to-move.

| Time | On screen | Voice-over (say exactly this) |
|---|---|---|
| 0:00–0:15 | Menu. Title ECHO LOOP, level grid, "Best score". Click **PLAY — LEVEL 1**. | "ECHO LOOP. Every death turns your route into an Echo that replays it and hunts you. Collect the cores, then reach the exit." |
| 0:15–0:45 | Level 1. Arrow-key moves, collect both cores (they chime), exit turns green, step in → **LEVEL CLEAR, 3 stars, +1,800**. | "Level one takes eight moves. The exit only opens when every core is collected. Clean runs pay a first-try bonus — and par is the difference between two stars and three." |
| 0:45–1:20 | Level 3, Spike Alley. Walk deliberately into the spikes → death burst, screen shake, toast: *"LOOP 2 · 1 echo hunting you"*. The pink ghost appears and replays the exact route. Player takes a different path, waits with Space, ghost passes by. | "Die, and your route becomes an Echo. After three grace moves, it replays your recorded steps. A collision sends you back to the start. Wait with Space or take a detour to avoid it." |
| 1:20–1:45 | Level 6, Locked Garden. Pick up the 🗝 key (+100), then step onto a spike on purpose — the key absorbs it, no death. Show `U` undo rewinding a move, `P` pause overlay, click a far tile and watch auto-walk pathfind around spikes. | "Keys are shields — one spike hit each. Undo rewinds your ghosts too. Click anywhere and the game walks there for you. Everything is built so a judge can learn it in one minute." |
| 1:45–2:10 | Endless mode. Click **ENDLESS MODE**, clear sector 1, sector counter advances to ∞ 2. Briefly show the level-select grid with stars filling in. | "Twelve levels, 36 stars, then seeded sectors. They are BFS-verified: regenerate up to 40 times, then use an open-room fallback." |
| 2:10–2:30 | Back to menu. Title card + tagline on screen: "ECHO LOOP — outwit your own past. OpenGame Game Jam #1 · Puzzle & casual · plays in your browser, no login." | "ECHO LOOP. Outwit your own past. Play it in your browser — no login, no download, twenty-six kilobytes." |

## Shot checklist (record in one session, in this order)

1. [ ] Menu → PLAY → L1 clear, 3 stars (keep the win card on screen 3 s)
2. [ ] L3 spike death → Echo appears → different route, Space wait, survive to exit
3. [ ] L6 key pickup (+100 visible in HUD) → spike step, key absorbs it
4. [ ] `U` undo once, `P` pause overlay, click far tile → auto-walk
5. [ ] Endless: sector 1 clear → sector 2 starts
6. [ ] Menu outro with tagline (hold 5 s)

## Notes for the editor

- Do **not** add background music over the game audio — the WebAudio chimes are part of the
  design. The ♪ ambient drone can be on for the menu shots.
- If a take goes wrong (death on camera is fine — it demonstrates the Echo), keep it; a
  failed run that becomes an Echo is the best demo of the mechanic.
- Export 1080p, ≤ 3 min, MP4. File name: `echo-loop-demo-150s.mp4`.
