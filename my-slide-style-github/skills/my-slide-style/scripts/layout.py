"""Return V8 coordinates in design pixels, PPT points or inches."""
import argparse,json
from pathlib import Path
layouts=json.loads((Path(__file__).resolve().parents[1]/'assets/layouts.json').read_text())
p=argparse.ArgumentParser()
p.add_argument('ids',nargs='*',choices=None)
p.add_argument('--unit',choices=['px','pt','in'],default='px')
a=p.parse_args()
if not a.ids:
 for k,v in layouts.items():print(k,v['group'],v['name'])
else:
 div={'px':1,'pt':2,'in':144}[a.unit]
 result={'unit':a.unit,'canvas':[1920/div,1080/div],'pages':{}}
 for key in a.ids:
  key=key.zfill(2)
  if key not in layouts:p.error('未选用此编号。无参数运行可查看全部可用版式。')
  page=layouts[key]
  if key in result['pages']:continue
  for s in page['slots']:
   if 'box' in s:s['box']=[round(v/div,5) for v in s['box']]
   for name in ['x','y','step','radius']:
    if name in s:s[name]=round(s[name]/div,5)
   if 'size' in s and a.unit!='px':s['fontPt']=s.pop('size')/2
  result['pages'][key]=page
 print(json.dumps(result,ensure_ascii=False,indent=2))
