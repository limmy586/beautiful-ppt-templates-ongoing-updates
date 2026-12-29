// Schema and layout limits are in references/layouts.md. All input paths are local.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const root=fileURLToPath(new URL('../assets/',import.meta.url));
const req=createRequire(path.resolve(process.execPath,'../../runtime.cjs'));
const text=f=>fs.readFileSync(path.join(root,f),'utf8');
const [input,out]=process.argv.slice(2);
function check(ok,msg){if(!ok)throw Error(msg)}
check(input && /\.(html|pptx)$/i.test(out||''),'用法：node render.mjs deck.json output.html 或 output.pptx');
check(!fs.existsSync(out),'目标已存在，请换一个文件名。');
const doc=JSON.parse(fs.readFileSync(input,'utf8').replace(/^\uFEFF/,''));
const names=['','封面','双栏文章','单栏图文','单幅作品','图文分析','数据表','日程','满版章节图','双图对照','三图组照','引文','作品展示','交付清单','末页'];
const allowed=['','title sub issue','title sub columns','title body','caption','title body note','title sub headers rows total note','title items','title light','caption','title','quote source','title body','title items','title body'];
const sizes={1:[680,448],3:[500,500],4:[960,540],5:[680,454],8:[1280,720],9:[500,500],10:[320,360],12:[780,520],14:[320,320]};
const literal=x=>typeof x==='string'&&!!x.trim();
const scalar=x=>typeof x==='string'||Number.isFinite(x);
const matrix=(r,w)=>Array.isArray(r)&&r.length===w&&r.every(scalar);
check(literal(doc.title)&&Array.isArray(doc.slides)&&doc.slides.length,'请提供 title 和非空 slides 数组');
const sharp=req('sharp');
for(const [index,s] of doc.slides.entries()){
 const line=(ok,m)=>check(ok,'第 '+(index+1)+' 页，'+m);
 const k=s.layout;
 line(Number.isInteger(k)&&names[k],'layout 应为 1 到 14 的整数');
 const fields=allowed[k].split(' ');
 for(const key of Object.keys(s))line(['layout','images',...fields].includes(key),'此版式没有字段 '+key);
 for(const key of fields){
  if(['headers','rows','total','items','columns','light'].includes(key))continue;
  if(['title','quote'].includes(key)||(key==='body'&&[3,5].includes(k)))line(literal(s[key]),'缺少 '+key);
  if(s[key]!=null)line(typeof s[key]==='string',key+' 应为文本');
 }
 if(k===8&&s.light!=null)line(typeof s.light==='boolean','light 应是布尔值');
 if(k===2)line(matrix(s.columns,2)&&s.columns.every(literal),'columns 应为两栏正文');
 if(k===6){
  let n=s.headers?.length;
  line(n>=2&&n<=6&&matrix(s.headers,n)&&Array.isArray(s.rows)&&s.rows.length&&s.rows.every(r=>matrix(r,n)),'表头需 2–6 列，各行等宽');
  if(s.total!=null)line(matrix(s.total,n),'合计列数不符');
  line(s.rows.length+Number(!!s.total)<=5,'表格数据含合计最多五行，请拆页');
 }
 if(k===7||k===13)line(Array.isArray(s.items)&&s.items.length>0&&s.items.length<=3&&s.items.every(r=>matrix(r,2)),'items 应为一至三组 [标签,内容]');
 const count=k===9?2:k===10?3:sizes[k]?1:0;
 line(Array.isArray(s.images??[])&&(s.images?.length??0)===count,'需要 '+count+' 张图片');
 s.pics=[];
 for(let item of s.images||[]){
  if(typeof item==='string')item={src:item};
  line(literal(item?.src)&&!/^\w+:\/\//.test(item.src),'请提供本地图片路径');
  line(item.fit==null||['cover','contain'].includes(item.fit),'fit 应为 cover 或 contain');
  const file=path.resolve(path.dirname(input),item.src);
  const data=await sharp(file).rotate().toBuffer();
  const {width:w,height:h,hasAlpha}=await sharp(data).metadata();
  let im=sharp(data);
  if(item.crop){
   line(Array.isArray(item.crop)&&item.crop.length===4&&item.crop.every(Number.isFinite),'crop 需要 4 个数');
   const [x,y,u,v]=item.crop;
   line(x>=0&&y>=0&&u>0&&v>0&&x+u<=1&&y+v<=1,'crop 越界');
   const left=Math.floor(w*x),top=Math.floor(h*y);
   im=im.extract({left,top,width:Math.max(1,Math.floor(w*u)),height:Math.max(1,Math.floor(h*v))});
  }
  const [a,b]=sizes[k],fit=item.fit||'cover';
  const png=hasAlpha||fit==='contain'||/\.png$/i.test(file);
  im=im.resize(a*2,b*2,{fit,background:{r:255,g:255,b:255,alpha:0}});
  const bytes=await (png?im.png():im.jpeg({quality:95,chromaSubsampling:'4:4:4'})).toBuffer();
  s.pics.push({bytes,mime:png?'image/png':'image/jpeg',alt:item.alt||s.title||s.caption||names[k],w:a,h:b});
 }
}
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const br=t=>esc(t).replace(/\r?\n/g,'<br>');
function article(s){
 const k=s.layout,cl=['','cover','essay','feature','plate','study','report','plan','seascape','paired','series','pull','book','outputs','end'][k];
 const pic=i=>{const p=s.pics[i];return '<img alt="'+esc(p.alt)+'" src="data:'+p.mime+';base64,'+p.bytes.toString('base64')+'">'};
 const fig=i=>'<figure>'+pic(i)+'</figure>';
 const tag=(n,c,t)=>t?'<'+n+(c?' class="'+c+'"':'')+'>'+br(t)+'</'+n+'>':'';
 const title=tag('h2',s.light?'light':'',s.title);
 const paras=t=>'<div class="bodytext">'+t.split(/\r?\n/).map(p=>tag('p','',p)).join('')+'</div>';
 const head='<div class="heading">'+title+tag(k===2?'div':'p',k===2?'eng':'lead',s.sub)+'</div>';
 const items=()=>'<dl>'+s.items.map(([a,b])=>{const r='<dt>'+br(a)+'</dt><dd>'+br(b)+'</dd>';return k===7?r:'<div>'+r+'</div>'}).join('')+'</dl>';
 const row=(r,n='td')=>'<tr>'+r.map(v=>'<'+n+'>'+br(v)+'</'+n+'>').join('')+'</tr>';
 let h;
 switch(k){
 case 1:h='<div class="center">'+tag('h1',s.title.length>10?'compact':'',s.title)+tag('span','eng',s.sub)+'</div>'+fig(0)+tag('div','issue',s.issue);break;
 case 2:h=head+'<div class="pair">'+s.columns.map(paras).join('')+'</div>';break;
 case 3:case 12:h=fig(0)+'<section>'+title+tag('p','',s.body)+'</section>';break;
 case 4:h='<figure>'+pic(0)+tag('figcaption','',s.caption)+'</figure>';break;
 case 5:h='<div class="toptext">'+title+paras(s.body)+tag('p','note',s.note)+'</div>'+fig(0);break;
 case 6:h=head+'<div class="matrix"><table><thead>'+row(s.headers,'th')+'</thead><tbody>'+s.rows.map(r=>row(r)).join('')+'</tbody>'+(s.total?'<tfoot>'+row(s.total)+'</tfoot>':'')+'</table>'+tag('p','note',s.note)+'</div>';break;
 case 7:case 13:h=title+items();break;
 case 8:h=fig(0)+title;break;
 case 9:h=fig(0)+fig(1)+tag('p','',s.caption);break;
 case 10:h=title+fig(0)+fig(1)+fig(2);break;
 case 11:h=tag('blockquote','',s.quote)+tag('p','',s.source);break;
 case 14:h=fig(0)+'<div class="center">'+title+tag('p','lead',s.body)+'</div>';break;
 }
 return '<article aria-label="'+names[k]+'"><div class="paper '+cl+'">'+h+'</div></article>';
}
fs.mkdirSync(path.dirname(path.resolve(out)),{recursive:true});
if(/\.html$/i.test(out)){
 const font=f=>fs.readFileSync(path.join(root,'fonts/SourceHan'+f+'CN-Regular.otf')).toString('base64');
 const args={hei:font('Sans'),song:font('Serif'),title:esc(doc.title),articles:doc.slides.map(article).join('\n'),sanslicense:esc(text('fonts/OFL-Sans.txt')),seriflicense:esc(text('fonts/OFL-Serif.txt'))};
 fs.writeFileSync(out,text('template.html').replace(/\{\{(\w+)\}\}/g,(_,k)=>args[k]),{flag:'wx'});
}else{
 const {pptx}=await import('./powerpoint.mjs');
 await pptx(doc,out,{root,names,req});
}
console.log(out+' · '+doc.slides.length+' 页');
