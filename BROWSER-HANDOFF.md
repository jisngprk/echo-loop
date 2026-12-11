# ECHO LOOP v2.3 — Park browser handoff

Not deployed or submitted. Publish and finish the live check by **2026-12-18 (KST)**;
hard deadline **2026-12-19 16:59 KST** (07:59 UTC / December 18, 23:59 PST).
No build changes on December 19; status checks only.

## Park-only steps, in order

1. **Account + handle (~5 min):** create/sign in at https://opengame.io, then claim
   your public handle at https://opengame.io/jam. Your account email is the
   organiser contact. Share the handle with the agent, never your password.
   Review https://opengame.io/rules before submitting.
2. **CLI deployment:** use `/home/hatch/workspace/hackathons/opengame/game/` as the
   source folder. `index.html` must be at its root. Consult the jam page and
   `opengame --help` at deploy time for the exact commands; CLI installation,
   commands and flags are **not yet verified live**. Park must approve twice:
   first the account login, then the deployment. No deployment is authorized by
   this handoff alone.
3. **Jam entry:** return to https://opengame.io/jam, follow its entry flow, select
   the deployed release, choose **Puzzle & casual**, select **no sponsor track**,
   paste the description below, and submit yourself.
4. **Published verification:** wait for automated review. In the entry/release
   view, verify the status explicitly says **Published**, the selected release is
   the final build, and the genre is correct. Save its public game/entry URL and
   a status screenshot. Open the public URL in a signed-out/private browser,
   confirm it loads without player login, play L1 to three stars, test R/Echo,
   undo/pause and endless. A private preview, upload success, or playable local
   file alone is **not an entry**. No public game URL exists in this handoff yet.
5. **Review email + final check:** forward any automated-review failure mail to
   the agent. After a fix, repeat deployment approval and Published/live checks.
   Complete this by December 18; on December 19 only confirm status before the
   hard deadline. Account/handle, both approvals and entry submission remain Park's actions.
6. **Later:** winners are scheduled for **2026-12-30**; monitor the account email.
   Optional Chroma cross-entry: by **2027-01-07**, submit the public game link at
   https://submit.chromaawards.com and name OpenGame under Community Awards.

## Files to use

- Deployment: [game/index.html](game/index.html), deploy the `game/` folder only.
- Demo: [demo/echo-loop-demo.mp4](demo/echo-loop-demo.mp4), 1280×720, captioned
  real-screenshot slideshow. Do not describe it as continuous recorded gameplay.
- [Narration and limitations](demo/NARRATION.md), [verification evidence](evidence/submit-prep/README.md),
  [current status](SUBMIT-STATUS.md).

## Description — exact text from SUBMIT.md

When you die, your path becomes the enemy. In ECHO LOOP, your exact route returns
as a ghost after three grace moves; touching it kills you. Collect every core and
reach the exit while dodging up to two of your own replays. Undo rewinds ghosts;
FREEZE stops them for two moves. Numbered gates teleport you and your replay.
12 levels, 36 stars. Endless sectors are BFS-verified: regenerate up to 40 times,
then open-room fallback.

## GitHub — separate Park prerequisite, no push performed

No GitHub credential exists in Secure Vault according to the supplied handoff;
this session has no Secure Vault inspection tool, so that absence was not
independently checked. Push remains blocked until Park provides a PAT through
Secure Vault and authorizes its use through the secure credential flow. Never put
it in a command, URL, repository file or chat output. This task did not request it.

Park creates an **empty public** `jisngprk/echo-loop` repository (no README, license
or .gitignore initialization) at https://github.com/new. Alternatively, once `gh`
is securely authenticated as Park, the exact creation command is:

```sh
gh repo create jisngprk/echo-loop --public
```

Run creation only once; skip it if the empty repository already exists. After
creation and secure Git HTTPS authentication using the supplied PAT, Park runs:

```sh
cd /home/hatch/workspace/hackathons/opengame
git remote -v
git push -u origin main
```

The existing origin is `https://github.com/jisngprk/echo-loop`; do not add it again.
These are instructions, not executed commands. No account/repo creation, deploy,
submission, payment or push occurred in this task.

Sources: [SUBMIT.md](SUBMIT.md), [RESEARCH.md §§5–6](RESEARCH.md).
Public [jam page](https://opengame.io/jam) and [rules](https://opengame.io/rules)
were read on 2026-12-11; no authenticated CLI or entry flow was exercised.
