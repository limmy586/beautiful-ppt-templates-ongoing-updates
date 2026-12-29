"""Generate a standalone V8 project page. Assets are local relative to the input JSON."""
import sys,json,html,base64,mimetypes
from pathlib import Path
A=Path(__file__).resolve().parents[1]/'assets'
def asset(name):
 return (A/name).read_text(encoding='utf-8')
def esc(val):
 return html.escape(str(val),quote=True)
def media(name):
 f=base/name
 mime=mimetypes.guess_type(f.name)[0]
 if not mime or not mime.startswith(('image/','video/')):raise ValueError('Expected image or video')
 return 'data:'+mime+';base64,'+base64.b64encode(f.read_bytes()).decode()
def build(d):
 title=esc(d['title'])
 hero='<div class="kicker">'+esc(d['category'])+'</div><h1>'+title+'</h1><p>'+esc(d['intro'])+'</p>'
 if 'action' in d:hero+='<a id="listen" style="width:fit-content" href="#space">'+esc(d['action'])+'</a>'
 nav='<a href="#home" aria-current="location">'+esc(d.get('home','概览'))+'</a><a href="#space">'+esc(d.get('galleryLabel','图集'))+'</a>'
 choices=''
 for i,item in enumerate(d['items']):
  src=media(item['image'])
  name=esc(item['label'])
  alt=esc(item['alt'])
  choices+=f'<button data-image="{i}" aria-pressed="{str(i==0).lower()}" data-alt="{alt}" data-src="{src}"><strong>{name}</strong><span>{esc(item["text"])}</span></button>'
  if i==0:figure=f'<figure><img id="scene" alt="{alt}" src="{src}"><figcaption aria-live="polite">{name}</figcaption></figure>'
 if not choices:raise ValueError('Provide at least one item')
 block=f'<section class="w block" id="space"><h2>{esc(d["heading"])}</h2><div class="split"><div class="options">{choices}</div>{figure}</div></section>'
 if 'film' in d:
  f=d['film']
  nav+='<a href="#film">'+esc(f.get('nav','影像'))+'</a>'
  poster=' poster="'+media(f['poster'])+'"' if f.get('poster') else ''
  block+=f'<section class="w block" id="film"><h2>{esc(f["title"])}</h2><div class="filmhead"><h3>{esc(f["label"])}</h3><p>{esc(f["text"])}</p></div><video controls playsinline preload="metadata"{poster} src="{media(f["file"])}" aria-label="{esc(f["title"])}"></video></section>'
 phase=float(d.get('phase',sum(map(ord,d['title']))%628/100))
 return f'''<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title}</title><style>{asset('web.css')}</style><body>
<header><div class="w bar"><a class="brand" href="#home">{esc(d.get('brand',d['title']))}</a><nav aria-label="导航">{nav}</nav></div></header>
<main><section id="home" class="hero"><canvas id="water" aria-hidden="true" data-phase="{phase}"></canvas><div class="w intro">{hero}</div><button id="animation" aria-label="暂停粒子"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor"/></svg></button></section>{block}</main>
<footer class="w"><span>{esc(d.get('footer',''))}</span><a href="#home">回到顶部</a></footer><script>{asset('web.js')}</script></body></html>'''
if __name__=='__main__':
 src=Path(sys.argv[1]).resolve()
 base=src.parent
 Path(sys.argv[2]).write_text(build(json.loads(src.read_text(encoding='utf-8'))),encoding='utf-8')
