import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import os from 'node:os';
const serif='Source Han Serif CN',sans='Source Han Sans CN';
const bounds=(left,top,width,height)=>({left,top,width,height});
const pt=x=>Math.round(x*1.5)/2+'pt';
function findSlots(){
 const base=path.join(process.env.CODEX_HOME||path.join(os.homedir(),'.codex'),'plugins/cache/openai-primary-runtime/presentations');
 const dirs=fs.existsSync(base)?fs.readdirSync(base).sort((a,b)=>b.localeCompare(a,undefined,{numeric:true})).map(v=>path.join(base,v,'skills/presentations')):[];
 return [process.env.PRESENTATIONS_SKILL_DIR,...dirs].filter(Boolean).map(x=>path.join(x,'container_tools/native_layout_slots.mjs')).find(f=>fs.existsSync(f));
}
export async function pptx(doc,out,{root,names,req}){
 const tool=req.resolve('@oai/artifact-tool');
 const {Presentation,PresentationFile}=await import(pathToFileURL(tool));
 const {FontLibrary,Canvas}=createRequire(tool)('skia-canvas');
 for(const n of ['Sans','Serif'])FontLibrary.use(path.join(root,'fonts','SourceHan'+n+'CN-Regular.otf'));
 const ctx=new Canvas(32,32).getContext('2d');
 const measure=(txt,px)=>{ctx.font=px+'px "'+serif+'"';return ctx.measureText(String(txt)).width};
 const helpers=findSlots();
 const slots=helpers?await import(pathToFileURL(helpers)):null;
 const deck=Presentation.create({slideSize:{width:1280,height:720}});
 const master=deck.masters.add('影像专刊');
 const layouts=new Map();
 const style=(size,alignment='left',font=serif,color='#171717')=>({typeface:font,fontSize:pt(size),bold:false,italic:false,alignment,verticalAlignment:'middle',color,wrap:'square',autoFit:'none',insets:0});
 const none={style:'solid',width:0,fill:'none'};
 for(const s of doc.slides){
  const k=s.layout;
  const planWidth=k===7?Math.ceil(Math.max(...s.items.map(pair=>measure(pair[1],20))))+12:0;
  const key=[k,planWidth,!!s.light,s.items?.length,s.rows?.length,!!s.total,!!s.sub,!!s.source,!!s.note,!!s.caption].join('_');
  if(!layouts.has(key)){
   const layout=deck.layouts.add(names[k]);
   layout.setParentLayoutId(master.id);
   layouts.set(key,{layout,used:new Map()});
  }
  const {layout,used}=layouts.get(key);
  const page=deck.slides.add({layoutId:layout.id});page.background.fill='#FFFFFF';
  const put=(name,t,x,y,w,h,size,align='left',font=serif,color='#171717')=>{
   if(t==null||String(t)==='')return;
   const position=bounds(x,y,w,h),appearance=style(size,align,font,color);
   if(['左栏','右栏','正文','引文'].includes(name))appearance.lineSpacing=name==='引文'?1.5:1.24;
   const type=name==='Title'?'title':name==='Subtitle'?'subtitle':'body';
   if(slots){
    if(!used.has(name))used.set(name,slots.defineLayoutSlot(layout,{name,type,index:type==='title'?0:1+used.size,position,style:appearance,bodySubtitle:false}));
    slots.fillLayoutSlot(page,used.get(name),String(t));
   }else{
    const box=page.shapes.add({geometry:'textbox',name,position,line:none,fill:'none'});
    box.text=String(t);box.text.style=appearance;
   }
  };
  const pic=(i,x,y)=>{const p=s.pics[i];page.images.add({blob:p.bytes,contentType:p.mime,alt:p.alt,fit:'contain',position:bounds(x,y,p.w,p.h)})};
  const title=(y,size=39)=>put('Title',s.title,120,y,1040,56,size,'center',serif,s.light?'#FFFFFF':'#171717');
  const body=t=>t.replace(/\n/g,'\n　　');
  const center='center',left='left';
  switch(k){
   case 1:
    title(s.sub?50:68,40);
    put('Subtitle',s.sub,140,110,1000,26,16,center);
    pic(0,300,168);put('刊期',s.issue,120,640,1040,32,15,center,sans);break;
   case 2:
    title(152);put('Subtitle',s.sub,120,216,1040,28,17,center);
    s.columns.forEach((t,i)=>put(i?'右栏':'左栏',body(t),120+i*540,308,500,218,20));break;
   case 3:
    pic(0,120,110);put('Title',s.title,720,258,400,48,32);
    put('正文',s.body,720,316,400,142,20);break;
   case 4:
    pic(0,160,s.caption?60:90);put('图注',s.caption,100,612,1080,40,17,center);break;
   case 5:
    pic(0,480,120);put('Title',s.title,120,160,320,64,32);
    put('正文',body(s.body),120,234,320,180,20);
    put('说明',s.note,120,428,320,82,16,left,sans,'#484848');break;
   case 6:{
    title(104);put('Subtitle',s.sub,120,176,1040,44,20,center,sans);
    const values=[s.headers,...s.rows,...(s.total?[s.total]:[])].map(r=>r.map(String));
    const rows=values.length,columns=s.headers.length,y=s.sub?264:212,h=48+56*(rows-1);
    const table=page.tables.add({rows,columns,values,left:120,top:y,width:1040,height:h});
    table.styleOptions={headerRow:false,firstColumn:false,bandedRows:false,bandedColumns:false};
    const rule=dark=>({style:'solid',fill:dark?'#333333':'#ADADAD',width:dark?1:.65});
    for(let r=0;r<rows;r++){
     table.rows[r].height=r?56:48;
     for(let c=0;c<columns;c++){
      const cell=table.getCell(r,c);
      cell.fill='#FFFFFF';cell.margins={left:0,right:0,top:0,bottom:0};
      cell.borders={left:none,right:none,top:rule(!r),bottom:rule(r===rows-1)};
      cell.text.style=style(r?20:16,c?'right':'left',sans);
     }
    }
    put('表注',s.note,120,y+h+12,1040,48,15,left,sans,'#555555');break;
   }
   case 7:{
    const top=344-(120+s.items.length*64-32)/2, start=(1280-144-planWidth)/2;
    title(top);s.items.forEach(([a,b],i)=>{
     const y=top+120+i*64;
     put('时间'+i,a,start,y,136,36,16,left,sans,'#545454');
     put('日程'+i,b,start+144,y,planWidth,36,20);
    });break;
   }
   case 8:pic(0,0,0);title(192,34);break;
   case 9:
    pic(0,120,s.caption?78:110);pic(1,660,s.caption?78:110);put('图注',s.caption,120,606,1040,44,18,center);break;
   case 10:title(124,32);[0,1,2].forEach(i=>pic(i,120+360*i,224));break;
   case 11:put('引文',s.quote,156,s.source?236:280,968,156,32,center);put('出处',s.source,120,410,1040,36,16,center,sans,'#555555');break;
   case 12:pic(0,60,100);put('Title',s.title,840,286,380,48,30,center);put('正文',s.body,854,350,352,104,18,center);break;
   case 13:{
    const y=352-42*s.items.length;
    put('Title',s.title,145,y,320,56,36);
    s.items.forEach(([a,b],i)=>{
     if(i>0)page.shapes.add({name:'分隔线'+i,geometry:'line',position:bounds(545,y+84*i-14,590,0),line:{style:'solid',fill:'#AAAAAA',width:0.75}});
     put('项目'+i,a,545,y+84*i,146,56,18,left,sans);
     put('内容'+i,b,699,y+84*i,436,56,20);
    });break;
   }
   case 14:pic(0,480,104);title(460,31.25);put('正文',s.body,200,520,880,84,18,center,sans);break;
  }
 }
 const file=await PresentationFile.exportPptx(deck);
 fs.writeFileSync(out,file.data,{flag:'wx'});
}
