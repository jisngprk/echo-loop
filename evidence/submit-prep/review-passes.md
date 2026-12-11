# Check–fix–recheck passes

1. **Verification and evidence:** read the five requested source documents,
   including all Wave 2 records. Ran direct HTML syntax command; corrected the
   invocation by extracting inline JS (pass). Ran all three Node verifiers (exit
   0); compared every optimal length and current par. HTTP sandbox bind failed;
   authorized retry returned 200 with identical content and stopped its server.
   Browser launch failed before tests; classified historical results explicitly.
   Inspected Git: the reported dirty solution files were absent. Fresh output
   differs from historical Loop 1 only in two pars, so retained historical records
   and stored current output separately. Commit: 8828a77.

2. **Demo and handoff review:** built the six-shot plan from DEMO-SCRIPT.md rather
   than retyping VO. Inspected a contact sheet of all 20 real source screenshots.
   Documented missing continuous action/undo/sector transition, and that pause
   and click-to-move captures are L1, not L6. Added a persistent slideshow label.
   Switched static-frame encoding to 2 fps and bounded FFmpeg filter threads to
   reduce render cost. Measured longest wrapped caption: 985.02 px within 1280.
   Corrected the scan artifact name because the repository ignores names matching
   its broad secret-file exclusion. Confirmed source game and historical evidence
   are unchanged. Public jam/rules read; CLI commands remain unverified live.

3. **Final recheck:** ffprobe reports exactly 150.000000 seconds, H.264,
   1280×720, 2 fps, 300 frames; full decode exits 0 with no errors. Compared
   all six VO passages and concatenated captions byte-for-byte with the script,
   verified every source hash and shot duration, and compared the handoff
   description with SUBMIT.md. Inspected exported frames at 5, 35, 60, 85, 115
   and 140 seconds (demo-review.jpg): readable captions/label, visible HUD,
   L1 clear card, L3 aftermath, L6 shield and outro. MP4 secret-value pattern
   scan: zero matches. No further content fixes required. Exact audit in
   final-audit.json; final Git status/commit recorded in SUBMIT-STATUS.md.
