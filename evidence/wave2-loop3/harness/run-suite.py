from pathlib import Path
import subprocess,json,os,sys
root=Path(__file__).resolve().parents[3]; out=root/'evidence/wave2-loop3';os.chdir(root)
tmp=Path('/tmp/echo-loop-wave2');tmp.mkdir(exist_ok=True)
for name in ['solutions.json','solutions-v23.json']:(tmp/name).write_bytes((out/'solutions-v23.json').read_bytes())
results=[]
previous=json.loads((out/'suite-summary.json').read_text()) if '--resume' in sys.argv else []
# The historical 115 includes the same 14-check legacy playthrough in two waves.
for script,label,artifact,expected in [
 ('playtest.js','playtest','playtest-v1.json',29),
 ('playthrough.js','playthrough-v2','playthrough-v2.json',14),
 ('playtest-v21.js','playtest-v21','playtest-v21.json',11),
 ('playtest-v22.js','playtest-v22','playtest-v22.json',16),
 ('playthrough.js','playthrough-v22','playthrough-v2.json',14),
 ('playtest-v23.js','playtest-v23','playtest-v23.json',16),
 ('playthrough-v23.js','playthrough-v23','playthrough-v23.json',15)]:
 if any(r['suite']==label and r['ok'] for r in previous):
  results.append(next(r for r in previous if r['suite']==label));continue
 with (out/(label+'.log')).open('w') as f:
  process=subprocess.run(['node',str(out/'harness'/script)],stdout=f,stderr=subprocess.STDOUT,timeout=180)
 data=json.loads((out/artifact).read_text()) if process.returncode==0 and (out/artifact).exists() else {'results':[]}
 if label=='playthrough-v22':(out/'playthrough-v22.json').write_text(json.dumps(data,indent=2))
 passed=sum(r['ok'] for r in data['results']);total=len(data['results']);ok=process.returncode==0 and passed==total==expected and not data.get('errors')
 results.append(dict(suite=label,passed=passed,total=total,expected=expected,exit=process.returncode,ok=ok))
 print(label,passed,total,'PASS' if ok else 'FAIL',flush=True)
 (out/'suite-summary.json').write_text(json.dumps(results,indent=2))
 if not ok:raise SystemExit(1)
print('TOTAL',sum(r['passed'] for r in results),'/',sum(r['total'] for r in results),flush=True)
