# OpenGame Game Jam #1 — Submission Guide (ECHO LOOP)

- **Game:** ECHO LOOP — `game/index.html` (single static HTML file, no build step)
- **Deadline:** **2026-12-19 (Sat) 16:59 KST** (= 2026-12-18 23:59 PT). Target: published by **12-18**.
- **Prize track:** Best Game Overall (auto-entry) + **Puzzle & casual** genre Top 3.
  No sponsor track (the build uses no ElevenLabs / fal / Meshy tools).
- **Repo (push-ready, NOT pushed yet):** https://github.com/jisngprk/echo-loop
  (remote configured; see "Push" below — auth still needed from Park.)

## Park must do (agent cannot do these)

### 1. OpenGame account + handle (5 min, do first)
1. Go to https://opengame.io and sign in / create an account with your email.
   This email becomes the organiser's contact for winner verification.
2. Pick your **handle** (public profile name) on the jam page: https://opengame.io/jam
3. Tell the agent the handle — it goes in the submission description if needed.

### 2. CLI deploy — 2 approvals
The agent prepares the deploy; Park approves twice when prompted:
- **(a) Login approval** — the CLI asks to sign in to your OpenGame account.
- **(b) Deploy approval** — the CLI asks to publish this build.
- Deploy source: the `game/` folder (`index.html` at its root). Nothing else is needed.
- Exact CLI commands come from the jam page / `opengame --help` at deploy time — the CLI is
  the organiser's own tool, so follow its on-screen prompts and do not paste secrets anywhere.

### 3. Submit the jam entry (Park clicks)
1. On the jam entry page, select the deployed release.
2. **Genre: Puzzle & casual** (1 genre only).
3. **Sponsor tracks: none.**
4. Paste the description below (English).
5. Submit → **verify the status says Published.** A private preview is NOT an entry.
6. If the automated review fails, an email explains why — forward it to the agent for a fix.

### 4. Final check before the deadline
- By **2026-12-18**, confirm the latest published version is live and playable.
- Do not change the build on 12-19 (deadline day) — only check status.
- Winners announced **2026-12-30**. If you win, reply within **14 days** with the eligibility
  declaration + IRS Form W-8BEN + payment details.

### 5. (Optional) Chroma Awards cross-entry — by 2027-01-07
- Submit the game link at submit.chromaawards.com, note "OpenGame" in Community Awards
  (game category, $20,500 pool). Separate from the jam; same game is eligible.

## Description to paste (English, ~600 characters)

> ECHO LOOP — outwit your own past. A puzzle-strategy game where every death becomes your
> enemy: your exact route returns as an Echo ghost that replays it and hunts you. Collect all
> cores and reach the exit. 12 levels · 36 stars · endless sectors: BFS-verified, regenerate
> up to 40 times, then open-room fallback. Undo rewinds ghosts; keys absorb one spike hit;
> paired gates teleport you; FREEZE stops Echoes for two moves. One file, no login, no server — it plays in
> your browser.

## Push (repo) — status: READY, NOT PUSHED

- Local repo: `~/workspace/hackathons/opengame/` — `git init` done, one commit,
  remote `origin` = https://github.com/jisngprk/echo-loop (verified with `git remote -v`).
- **Not pushed yet — Park has not provided push auth.** To push, ONE of:
  - **Option A (simplest):** Park creates the empty repo `echo-loop` on github.com/jisngprk,
    then provides a Personal Access Token (classic, `repo` scope) — agent runs
    `git push -u origin main` with the token via the secure credential flow.
  - **Option B:** Park runs `gh auth login` on his own machine and pushes from there.
- Secret scan before push: **clean** — no API keys, tokens, passwords, `.env`, private keys
  or credentials anywhere in the repo (single-file game has no network calls at all).
  `.gitignore` excludes `.env*`, `*.pem`, `*.key`, credentials and OS junk.
