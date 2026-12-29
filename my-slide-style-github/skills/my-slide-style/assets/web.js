const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
for(const b of all('.options button'))b.onclick=()=>{
 for(const x of all('.options button'))x.setAttribute('aria-pressed',String(x===b))
 const id=b.dataset.image
 q('#scene').src=b.dataset.src;q('#scene').alt=b.dataset.alt;q('figcaption').textContent=b.querySelector('strong').textContent
}
function mark(){
 let sect=all('section').filter(s=>s.getBoundingClientRect().top<innerHeight*.4).pop()||q('#home')
 if(scrollY+innerHeight>=document.body.offsetHeight-2)sect=all("section").pop()
 for(const a of all('nav a'))if(a.hash==='#'+sect.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')
}
addEventListener('scroll',mark,{passive:true});mark()
const canvas=q('canvas'),ctx=canvas.getContext('2d'),toggle=q('#animation')
let w,h,t=Number(canvas.dataset.phase)||0,last=0,run=!matchMedia('(prefers-reduced-motion: reduce)').matches,visible=true,raf=0
function size(){
 w=canvas.clientWidth;h=canvas.clientHeight;const d=Math.min(2,devicePixelRatio||1)
 canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);paint()
}
function paint(){
 ctx.clearRect(0,0,w,h)
 const mobile=innerWidth<=760, cols=Math.round(w/(mobile?4.2:5.6)),rows=mobile?48:80
 ctx.fillStyle='#1255eb'
 for(let j=0;j<=rows;j++){
 const v=j/rows,k=v-.5,a=Math.sin(v*Math.PI)**1.4
 for(let i=0;i<=cols;i++){
 const u=i/cols,f=a*Math.min(1,u*1.68)**1.8
 let x=w*(.035+u*1.04+.053*k*Math.sin(6*u+2*v+t))
 let y=h*(.65-.27*u+Math.sin(7.25*u-1.14+1.85*k+t)*(.062+.182*u)+k*(.29+.2*u)+.1*Math.cos(7*u+5*v+t*.65))
 let r=(mobile?.57:.64)+.84*f
 ctx.globalAlpha=.49*f
 ctx.fillRect(x,y,2*r,2*r)
 }
 }
}
function tick(now){if(now-last>=40){t+=Math.min(now-last,60)*.00031;last=now;paint()}raf=requestAnimationFrame(tick)}
function sync(){
 cancelAnimationFrame(raf)
 if(run&&visible&&!document.hidden)raf=requestAnimationFrame(tick)
 toggle.title=run?'暂停粒子':'播放粒子';toggle.setAttribute('aria-label',toggle.title)
 toggle.querySelector('path').setAttribute('d',run?'M4 2h2.4v12H4zM9.6 2H12v12H9.6z':'M4 2L14 8L4 14Z')
}
toggle.onclick=()=>{run=!run;sync()}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(canvas)
addEventListener('resize',size);document.addEventListener('visibilitychange',sync);size();sync()
function fitOptions(){
 const o=q('.options')
 o.classList.toggle('long',o.children.length>4||all('.options strong').some(s=>s.textContent.length>5)||o.scrollWidth>o.clientWidth+1&&!o.classList.contains('long'))
 const d=o.querySelector('[aria-pressed=true] span')
 o.style.setProperty('--detail',Math.max(56,d.offsetHeight+22)+'px')
}
addEventListener('resize',fitOptions);q('.options').addEventListener('click',fitOptions);fitOptions()
