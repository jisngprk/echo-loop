#!/usr/bin/env python3
"""Build a labelled slideshow from real, existing Chromium captures; no new play."""
from pathlib import Path
import hashlib,json,re,subprocess,tempfile,textwrap
ROOT=Path(__file__).resolve().parents[1]
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
rows=[line.split('|')[1:-1] for line in (ROOT/'DEMO-SCRIPT.md').read_text().splitlines() if re.match(r'\| \d+:',line)]
durations=[15,30,35,25,25,20]
images=[['01-menu-1280.png'],['02-level1-start.png','03-level1-clear.png'],['10-spike-death-echo.png'],['12-key-shield.png','09-v2-pause.png','08-v2-pathfind.png'],['18-endless-v23.png','20-all-clear.png','19-menu-v23.png'],['19-menu-v23.png']]
manifest=[];clock=0
with tempfile.TemporaryDirectory(prefix='echo-demo-') as tmp:
 tmp=Path(tmp);clips=[]
 for i,(row,duration,shots) in enumerate(zip(rows,durations,images)):
  vo=row[2].strip().strip('"')
  sentences=re.split(r'(?<=[.!?]) ',vo)
  # Allocate captions by word count, preserving every original VO character.
  weights=[len(s.split()) for s in sentences];frames_total=duration*2;allocated=0
  shot={'shot':i+1,'start':clock,'end':clock+duration,'narration':vo,'frames':[]}
  for j,sentence in enumerate(sentences):
   frames=frames_total-allocated if j==len(sentences)-1 else round(frames_total*weights[j]/sum(weights));allocated+=frames
   source=ROOT/'tests'/shots[min(j*len(shots)//len(sentences),len(shots)-1)]
   caption=tmp/f'caption-{i}-{j}.txt';caption.write_text('\n'.join(textwrap.wrap(sentence,94,break_long_words=False,break_on_hyphens=False)))
   badge=tmp/'badge.txt';badge.write_text('REAL GAME SCREENSHOTS | SLIDESHOW | NO NEW LIVE RECORDING')
   filters=f"scale=1280:590:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:0:color=0x080d18,setsar=1,drawtext=fontfile={FONT}:textfile={badge}:expansion=none:fontcolor=0x8aabba:fontsize=14:x=(w-tw)/2:y=598,drawtext=fontfile={FONT}:textfile={caption}:expansion=none:fontcolor=white:fontsize=22:line_spacing=8:x=(w-tw)/2:y=630"
   if i==5:
    tagline=tmp/'tagline.txt';tagline.write_text('ECHO LOOP — outwit your own past.\nOpenGame Game Jam #1 · Puzzle & casual\nplays in your browser, no login.')
    filters+=f",drawtext=fontfile={FONT}:textfile={tagline}:expansion=none:fontcolor=white:fontsize=23:line_spacing=8:box=1:boxcolor=0x080d18@0.95:boxborderw=12:x=(w-tw)/2:y=460"
   clip=tmp/f'{i}-{j}.mp4'
   subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-filter_threads','1','-threads','1','-loop','1','-framerate','2','-i',str(source),'-vf',filters,'-frames:v',str(frames),'-an','-c:v','libx264','-preset','ultrafast','-crf','20','-pix_fmt','yuv420p','-threads','2',str(clip)],check=True)
   clips.append(clip)
   shot['frames'].append({'source':str(source.relative_to(ROOT)),'sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'caption':sentence,'duration':frames/2})
  manifest.append(shot);clock+=duration
 playlist=tmp/'concat.txt';playlist.write_text(''.join(f"file '{p}'\n" for p in clips))
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',str(playlist),'-c','copy','-movflags','+faststart',str(ROOT/'demo/echo-loop-demo.mp4')],check=True)
(ROOT/'demo/manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
notes=['# ECHO LOOP — narration (150-second screenshot slideshow)','', 'Exact VO from DEMO-SCRIPT.md, burned into the video as English captions. No audio narration or music track.','']
for s,row in zip(manifest,rows):notes += [f"## Shot {s['shot']} — {row[0].strip()}",'',s['narration'],'','Screenshots: '+', '.join(dict.fromkeys(f['source'] for f in s['frames']))+'.','']
notes += ['## LIMITATIONS','','This video is a slideshow of real gameplay screenshots, not a continuous screen recording. No new live play session was recorded. The game itself is verified separately by the test suite; see ../evidence/submit-prep/README.md for fresh Node results and the explicitly historical browser evidence.','','Static frames cannot show movement, the instant of spike death, Echo replay, shield absorption, undo rewind, or sector transition continuously. The L6 shield screenshot is followed by existing pause and click-to-move screenshots from L1; there is no dedicated undo screenshot. Endless shows a sector-clear card, followed by the all-level-clear card and menu; it does not record the transition to sector 2. Captions describe the mechanics from the exact approved script, not new actions recorded for this video.','','All source frames are existing tests/01-menu-1280.png through tests/20-all-clear.png Chromium captures; no AI or mock images. Source hashes, order and caption durations are in manifest.json. Rebuild with `python3 demo/build-demo.py` (ffmpeg + DejaVu Sans required).']
(ROOT/'demo/NARRATION.md').write_text('\n'.join(notes)+'\n')
print('Built 150-second slideshow')
