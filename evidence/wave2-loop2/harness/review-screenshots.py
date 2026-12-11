from pathlib import Path
from PIL import Image,ImageDraw
import hashlib,json,shutil
out=Path(__file__).resolve().parents[1];root=out.parents[1]
original=json.loads((out/'screenshots-original.json').read_text());rows=[]
for name,old in original.items():
 p=out/name
 assert p.exists(),name
 new=hashlib.sha256(p.read_bytes()).hexdigest()
 rows.append({'file':name,'originalSha256':old,'currentSha256':new,'changed':old!=new,'reason':('Current KEYS HUD field in every capture; '+('updated help includes warp/FREEZE and at-or-under-par wording' if name.startswith('05-') else 'revised L12 par 26 and total score 23550' if name.startswith(('11-','20-')) else 'current seeded warp layout and route result' if name.startswith(('06-','07-','13-','15-','18-')) else 'current menu text, controls and canvas artwork')),'replacement':'tests/'+name})
 shutil.copyfile(p,root/'tests'/name)
for start in range(0,20,4):
 sheet=Image.new('RGB',(1280,850),'#ddd');d=ImageDraw.Draw(sheet)
 for j,row in enumerate(rows[start:start+4]):
  im=Image.open(out/row['file']);im.thumbnail((640,400));x=(j%2)*640;y=(j//2)*425
  sheet.paste(im,(x,y));d.text((x+4,y+403),row['file'],fill='black')
 sheet.save(out/f'screenshots-current-{start//4+1}.jpg')
(out/'screenshot-comparison.json').write_text(json.dumps(rows,indent=2))
print('Refreshed',len(rows),'screenshots; changed',sum(r['changed'] for r in rows))
