"""Regenerate the local-file fallback from every JSON subject in data/."""
from pathlib import Path
import json
root=Path(__file__).resolve().parent
files=sorted(f for f in (root/'data').glob('*.json') if f.name!='manifest.json')
order=['finance','sys','soc','robo','law','eco','security']
subjects=[json.loads(f.read_text(encoding='utf-8')) for f in files]
subjects.sort(key=lambda s:order.index(s['id']) if s['id'] in order else len(order))
(root/'data/offline.js').write_text('window.QUIZ_OFFLINE_DATA = '+json.dumps(subjects,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
(root/'data/manifest.json').write_text(json.dumps([f.name for f in files if f.name!='manifest.json'])+'\n',encoding='utf-8')
