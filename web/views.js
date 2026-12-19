// Supply positions in the four-by-four CYD atlas, followed by chapter accent.
const supplies={
 prologue:[0,1,2,3,'#d5b568'],interlude:[4,1,2,5,'#b0ca78'],
 colona:[6,7,8,9,'#e0b680'],road:[6,7,8,11,'#d0bc70'],
 'high-water':[6,7,8,10,'#98b488'],postlog:[4,7,2,11,'#c89868']
};
$('household').onclick=()=>{
 const s=get(), panel=$('panel'), content=$('panel-content');
 panel.className='household-panel';
 $('panel-title').textContent='Household';
 content.replaceChildren();
 const style=supplies[s.chapterId]||supplies['high-water'];
 content.style.setProperty('--accent',style[4]);
 function add(parent,tag,text){
  const el=document.createElement(tag);
  if(text!==undefined)el.textContent=text;
  parent.append(el);
  return el;
 }
 add(content,'p',`Day ${s.day} · ${s.route[s.routeIndex]?.miles||0} / ${s.route.at(-1)?.miles||0} mi`);
 const legacy=s.chapterId==='1864';
 const icons=[...style.slice(0,4),s.stats[4].name==='Oxen'?13:12,15,14];
 const stock=add(content,'div'), condition=add(content,'div');
 stock.className='stock';condition.className='condition';
 for(const i of [0,1,2,3,4,6,5]){
  const {name,value}=s.stats[i], cell=add(i<4?stock:condition,'div');
  const limit=i>=4?100:Math.max(1,s.stock[i]||(i===3?10:1));
  const icon=add(cell,'div'), id=icons[i];
  icon.className='icon';
  icon.style.backgroundPosition=(id%4*100/3)+'% '+(Math.floor(id/4)*100/3)+'%';
  if(!value&&i<4)icon.style.opacity='.29';
  add(cell,'div',name);
  add(cell,'strong',value+(i>=4?'%':legacy&&i===0?' lb':''));
  if(value<=[25,3,0,legacy?0:-1,30,30,30][i])cell.className='low';
  const bar=add(cell,'div');bar.className='gauge';
  add(bar,'div').style.width=Math.max(0,Math.min(100,value*100/limit))+'%';
  if(value>limit)bar.style.borderRight='3px solid white';
 }
 add(content,'h3','Standing');
 const reps=add(content,'div');reps.className='condition';
 for(const [name,value] of s.standing)add(add(reps,'div',''+name),'strong',value);
 panel.showModal();
};
$('panel').addEventListener('click',e=>{
 if(e.currentTarget.classList.contains('household-panel'))e.currentTarget.close();
});

const viewer=document.createElement('dialog'), painting=new Image();
viewer.id='painting';
viewer.setAttribute('aria-label','Painting. Tap to zoom, drag to pan, hold or press Escape to exit.');
painting.draggable=false;
painting.alt='';
viewer.append(painting);
document.body.append(viewer);
let zoom=1,x=0,y=0,press,timer;
function position(){
 const bound=(d,n)=>Math.max(0,Math.min(d,n));
 x=bound(x,(painting.width*zoom-viewer.clientWidth)/2);
 y=bound(y,(painting.height*zoom-viewer.clientHeight)/2);
 painting.style.transform=`translate(${x}px,${y}px) scale(${zoom})`;
}
function togglePainting(){
 if(viewer.open)return viewer.close();
 if(!state||$('panel').open)return;
 painting.src='assets/scenes/'+scene(state)+'.jpg';
 zoom=1;x=y=0;
 viewer.showModal();position();
}
$('art').onclick=togglePainting;
painting.onload=position;
window.addEventListener('resize',position);
function cancelPress(){clearTimeout(timer);press=null}
viewer.onclose=cancelPress;
viewer.onkeydown=e=>{
 if(e.key==='Enter'||e.key===' '){e.preventDefault();cycle(0,0)}
};
function cycle(px,py){
 const next=zoom===4?1:zoom*2;
 x=px-(px-x)*next/zoom;y=py-(py-y)*next/zoom;
 zoom=next;position();
}
for(const surface of [document.querySelector('main'),viewer]){
 surface.oncontextmenu=e=>{if(!e.target.closest('button,a'))e.preventDefault()};
 surface.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||e.target.closest('button,a'))return;
  cancelPress();
  if(viewer.open)surface.setPointerCapture(e.pointerId);
  press={id:e.pointerId,px:e.clientX,py:e.clientY,x,y};
  timer=setTimeout(()=>{cancelPress();togglePainting()},600);
 };
 surface.onpointermove=e=>{
  if(press?.id!==e.pointerId)return;
  const dx=e.clientX-press.px,dy=e.clientY-press.py;
  if(Math.hypot(dx,dy)>9){clearTimeout(timer);press.drag=true}
  if(press.drag&&viewer.open){x=press.x+dx;y=press.y+dy;position()}
 };
 surface.onpointerup=e=>{
  if(press?.id!==e.pointerId)return;
  if(viewer.open&&!press.drag)cycle(e.clientX-viewer.clientWidth/2,e.clientY-viewer.clientHeight/2);
  cancelPress();
 };
 surface.onpointercancel=surface.onpointerleave=cancelPress;
}
