"""Smoke tests for the packaged resources."""
import json, subprocess, sys, tempfile
from pathlib import Path
from xml.etree import ElementTree as ET

root = Path(__file__).resolve().parents[1]
scripts = root / 'skills/my-slide-style/scripts'
def run(name, *args):
    return subprocess.check_output([sys.executable, scripts / (name + '.py'), *args])

ids = [str(i).zfill(2) for i in range(1,32) if i not in (4,6)]
for unit in ('in','pt','px'):
    result = json.loads(run('layout', *ids, '--unit', unit))
    assert list(result['pages']) == ids
    for page in result['pages'].values():
        for slot in page['slots']:
            if slot['kind'] in ('photo','video'):
                x,y,w,h = slot['box']
                assert abs(w*9-h*16)<.01
                assert x>=0 and y>=0 and x+w<=result['canvas'][0]+.01 and y+h<=result['canvas'][1]+.01
for svg in root.rglob('*.svg'):
    ET.parse(svg)
wave = run('wave','01','spring')
ET.fromstring(wave)
assert wave == run('wave','01','spring') and wave != run('wave','01','winter')
with tempfile.TemporaryDirectory() as tmp:
    path = Path(tmp)/'index.html'
    run('web',root/'examples/project.json',path)
    html = path.read_text(encoding='utf-8')
    assert html.count('data-image=')==2 and 'data:image/svg+xml;base64,' in html
    assert 'https://' not in html and '粒子的方向' in html
print('OK: 29 layouts, media ratios, particle seeds and standalone HTML')
