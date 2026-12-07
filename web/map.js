/* The illustrated map uses CYD's placement rectangle; this is not a geographic GPS map. */
function mapAssetForDate(date,assets){const match=String(date||'').match(/(\d{4})(?!.*\d)/);const year=match?Number(match[1]):1864;return year>=1862&&assets.has('20-trail-map+roads-1862')?'20-trail-map+roads-1862':'20-trail-map';}
// Place labels around fixed marker dots. When space is tight, leave lower-priority
// labels hidden; the marker and its accessible name remain available.
function layoutMapLabels(points,sizes,width,height,selected,current){
 const visible=points.map(p=>p.x>=0&&p.x<=width&&p.y>=0&&p.y<=height);
 const markerBoxes=points.filter((_,i)=>visible[i]).map(p=>({left:p.x-12,top:p.y-12,right:p.x+12,bottom:p.y+12}));
 const labels=points.map(()=>null),placed=[];
 const overlaps=(a,b)=>a.left<b.right+3&&a.right+3>b.left&&a.top<b.bottom+3&&a.bottom+3>b.top;
 const order=points.map((_,i)=>i).sort((a,b)=>((a===selected?2:a===current?1:0)-(b===selected?2:b===current?1:0))*-1||a-b);
 for(const i of order){
  if(!visible[i])continue;
  const p=points[i], w=sizes[i].width,h=sizes[i].height,gap=16;
  const positions=[{left:p.x+gap,top:p.y-h/2},{left:p.x-gap-w,top:p.y-h/2},{left:p.x-w/2,top:p.y-gap-h},{left:p.x-w/2,top:p.y+gap},{left:p.x+gap,top:p.y-gap-h},{left:p.x-gap-w,top:p.y-gap-h},{left:p.x+gap,top:p.y+gap},{left:p.x-gap-w,top:p.y+gap}];
  for(const a of positions){
   a.right=a.left+w;a.bottom=a.top+h;
   if(a.left<4||a.top<4||a.right>width-4||a.bottom>height-4)continue;
   if(markerBoxes.some(b=>overlaps(a,b))||placed.some(b=>overlaps(a,b)))continue;
   labels[i]=a;placed.push(a);break;
  }
 }
 return labels;
}
function openTrailMap(snapshot) {
  const dialog=document.getElementById('panel');
  dialog.className='map-dialog';
  document.getElementById('panel-title').textContent='Journey map';
  const content=document.getElementById('panel-content');
  content.replaceChildren();
  const shell=document.createElement('div'); shell.className='map-shell';
  const mapImage=mapAssetForDate(snapshot.date,sceneIndex);
  shell.innerHTML='<div class="map-viewport" aria-label="Illustrated journey map. Drag to pan, pinch or use buttons to zoom."><div class="map-stage"><img src="assets/scenes/'+mapImage+'.jpg" alt="" draggable="false"></div><svg class="map-overlay" aria-hidden="true"><polyline class="map-route"></polyline></svg><div class="map-markers"></div></div><div class="map-controls"><button class="map-zoom-in" aria-label="Zoom in">+</button><button class="map-zoom-out" aria-label="Zoom out">−</button><button class="map-reset" aria-label="Show entire route">⌖</button></div><div class="map-hint">Tap a stop · drag to pan · pinch or use + / − to zoom</div><section class="map-details" aria-live="polite"></section>';
  content.append(shell);
  const viewport=shell.querySelector('.map-viewport'), stage=shell.querySelector('.map-stage'), markers=shell.querySelector('.map-markers'), details=shell.querySelector('.map-details');
  const points=snapshot.route.map(p=>({x:6.25+p.x*.875,y:18.75+p.y*(175/240)}));
  const routeLine=shell.querySelector('.map-route');
  let selected=snapshot.routeIndex;
  function select(index){
    selected=index; const stop=snapshot.route[index];
    for(const b of markers.children) b.setAttribute('aria-pressed',String(Number(b.dataset.index)===index));
    details.replaceChildren();
    const label=document.createElement('div');label.className='map-kicker';label.textContent=index===snapshot.routeIndex?'YOUR HOUSEHOLD':index<snapshot.routeIndex?'VISITED':'AHEAD';
    const title=document.createElement('h3');title.textContent=stop.name;
    const miles=document.createElement('p');miles.textContent=`${stop.miles} miles from journey start`;
    details.append(label,title,miles);
    if(baseWidth)draw();
    if(snapshot.mode===1 && index>snapshot.routeIndex){
      const action=document.createElement('button');action.className='map-travel';
      action.textContent=index===snapshot.routeIndex+1?'Travel here':`Travel toward ${stop.name}`;
      action.addEventListener('click',()=>{dialog.close();choose(0)});details.append(action);
      if(index>snapshot.routeIndex+1){const note=document.createElement('p');note.textContent=`Your next stop is ${snapshot.route[snapshot.routeIndex+1].name}.`;details.append(note)}
    }
  }
  snapshot.route.forEach((stop,i)=>{
    const b=document.createElement('button');b.className='map-marker'+(i===snapshot.routeIndex?' current':'')+(points[i].x>70?' label-left':'');b.dataset.index=i;b.setAttribute('aria-label',`${stop.name}${i===snapshot.routeIndex?', current stop':''}`);b.innerHTML='<span class="map-dot"></span><span class="map-label"></span>';b.querySelector('.map-label').textContent=stop.name;b.addEventListener('click',e=>{if(moved){e.preventDefault();return}select(i)});markers.append(b);
  });
  let scale=1,x=0,y=0,baseWidth=0,baseHeight=0; const active=new Map();let gesture=null,moved=false;
  function bounds(){const w=viewport.clientWidth,h=viewport.clientHeight;const fit=Math.min(w/1280,h/960);baseWidth=1280*fit;baseHeight=960*fit;}
  function clamp(){let w=viewport.clientWidth,h=viewport.clientHeight;let maxX=Math.max(0,(baseWidth*scale-w)/2),maxY=Math.max(0,(baseHeight*scale-h)/2);x=Math.max(-maxX,Math.min(maxX,x));y=Math.max(-maxY,Math.min(maxY,y));}
  function draw(){
    clamp();
    const w=viewport.clientWidth,h=viewport.clientHeight;
    const mapWidth=baseWidth*scale,mapHeight=baseHeight*scale;
    const left=(w-mapWidth)/2+x,top=(h-mapHeight)/2+y;
    stage.style.width=baseWidth+'px';stage.style.height=baseHeight+'px';
    stage.style.transform=`translate(-50%, -50%) translate(${x}px, ${y}px) scale(${scale})`;
    // Draw the vector line and HTML labels directly in viewport coordinates.
    // They never inherit the painting's scaled compositing layer.
    const screenPoints=points.map(p=>({x:left+mapWidth*p.x/100,y:top+mapHeight*p.y/100}));
    routeLine.setAttribute('points',screenPoints.map(p=>`${p.x},${p.y}`).join(' '));
    screenPoints.forEach((p,i)=>{markers.children[i].style.left=p.x+'px';markers.children[i].style.top=p.y+'px'});
    const sizes=snapshot.route.map((stop,i)=>{const label=markers.children[i].querySelector('.map-label');return {width:label.offsetWidth||Math.min(200,stop.name.length*7+12),height:label.offsetHeight||22}});
    const labels=layoutMapLabels(screenPoints,sizes,w,h,selected,snapshot.routeIndex);
    labels.forEach((box,i)=>{const label=markers.children[i].querySelector('.map-label');label.style.visibility=box?'visible':'hidden';if(box){label.style.left=(box.left-screenPoints[i].x+10)+'px';label.style.top=(box.top-screenPoints[i].y+22)+'px';label.style.right='auto'}});
  }
  function zoom(factor,cx=viewport.clientWidth/2,cy=viewport.clientHeight/2){let old=scale;scale=Math.max(1,Math.min(5,scale*factor));let ratio=scale/old; x=cx-viewport.clientWidth/2-(cx-viewport.clientWidth/2-x)*ratio;y=cy-viewport.clientHeight/2-(cy-viewport.clientHeight/2-y)*ratio;draw();}
  shell.querySelector('.map-zoom-in').onclick=()=>zoom(1.5);shell.querySelector('.map-zoom-out').onclick=()=>zoom(1/1.5);shell.querySelector('.map-reset').onclick=()=>{scale=1;x=y=0;draw()};
  viewport.addEventListener('wheel',e=>{e.preventDefault();const r=viewport.getBoundingClientRect();zoom(e.deltaY<0?1.2:1/1.2,e.clientX-r.left,e.clientY-r.top)},{passive:false});
  function measure(){const p=[...active.values()];if(p.length===1)return {x:p[0].x,y:p[0].y,d:0};return {x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2,d:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)}}
  // Track gestures beginning on markers as well as on the map. A short tap is
  // still delivered to its marker; capture only once the gesture actually moves.
  viewport.addEventListener('pointerdown',e=>{
    if(!active.size)moved=false;
    active.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY});
    gesture=measure();
    if(active.size>1){moved=true;for(const id of active.keys())viewport.setPointerCapture(id)}
  });
  viewport.addEventListener('pointermove',e=>{
    if(!active.has(e.pointerId))return;
    const old=active.get(e.pointerId);
    active.set(e.pointerId,{...old,x:e.clientX,y:e.clientY});
    const next=measure();if(!gesture){gesture=next;return}
    const dx=next.x-gesture.x,dy=next.y-gesture.y;
    if(!moved && Math.hypot(e.clientX-old.startX,e.clientY-old.startY)<6){gesture=next;return}
    moved=true;for(const id of active.keys())if(!viewport.hasPointerCapture(id))viewport.setPointerCapture(id);
    x+=dx;y+=dy;
    if(next.d&&gesture.d){const rect=viewport.getBoundingClientRect();zoom(next.d/gesture.d,next.x-rect.left,next.y-rect.top)}else draw();
    gesture=next;
  });
  function end(e){active.delete(e.pointerId);gesture=active.size?measure():null}
  viewport.addEventListener('pointerup',end);viewport.addEventListener('pointercancel',end);
  dialog.showModal();bounds();draw();select(selected);
  if(document.fonts)document.fonts.ready.then(()=>{if(dialog.open)draw()});
  const ro=new ResizeObserver(()=>{bounds();draw()});ro.observe(viewport);dialog.addEventListener('close',()=>ro.disconnect(),{once:true});
}
