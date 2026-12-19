/* Render CYD scene effects in master-image coordinates, behind the reading UI. */
function createSceneEffects(sceneElement, manifest) {
  const canvas=document.createElement('canvas');canvas.className='scene-effects';sceneElement.append(canvas);
  const ctx=canvas.getContext('2d');const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  let current='',wanted='',generation=0,loops=[],lastFrame=0,frameId=0;
  const images=new Map();
  function load(path){if(!images.has(path)){const image=new Image();image.src=path;images.set(path,image)}return images.get(path)}
  function show(slug,request){
    const base=slug.split('+')[0], want=(request||'').startsWith('v2:')?request.slice(3).split('|')[0]:slug;
    if(base===current && want===wanted)return;
    images.clear(); // Keep decoded sprites only for the active painting.
    current=base;wanted=want;generation++;loops=(manifest[base]||[]).map(entry=>({...entry,image:load(entry.file),index:0,direction:1,next:0,alpha:1,offset:0,tick:0}));
    lastFrame=0; if(!frameId)frameId=requestAnimationFrame(draw);
  }
  function tick(loop,now){
    if(now<loop.next)return;
    loop.next=now+1000/loop.fps;loop.tick++;
    if(loop.mode==='pingpong' && loop.frames>1){if(loop.index+loop.direction<0||loop.index+loop.direction>=loop.frames)loop.direction*=-1;loop.index+=loop.direction}
    else if(loop.mode==='random' && loop.frames>1)loop.index=(loop.index+1+Math.floor(Math.random()*(loop.frames-1)))%loop.frames;
    else if(loop.mode==='code-sway')loop.offset=8*Math.sin(loop.tick*2*Math.PI/(3*loop.fps));
    else if(loop.mode==='code-flicker')loop.alpha=Math.max(.55,Math.min(1,loop.alpha+(Math.random()-.5)*.3));
    else if(loop.frames>1)loop.index=(loop.index+1)%loop.frames;
  }
  function laporte(t){
    // Device prototype's chimney, window and bird coordinates (320 x 240).
    ctx.save();ctx.scale(4,4);
    ctx.fillStyle=`rgba(255,190,70,${.14+.08*Math.sin(t/400)})`;ctx.fillRect(103,129,6,5);
    for(let i=0;i<7;i++){const life=((t/1000*.2+i/7)%1);ctx.beginPath();ctx.fillStyle=`rgba(220,218,210,${(1-life)*.18})`;ctx.arc(93+life*5,112-life*45,2+life*5,0,Math.PI*2);ctx.fill()}
    ctx.strokeStyle='rgba(27,31,30,.8)';ctx.lineWidth=.8;
    for(let i=0;i<3;i++){const x=140+((t*.017+i*22)%190),y=12+i*7+Math.sin(t/700+i)*2;ctx.beginPath();ctx.moveTo(x-3,y);ctx.quadraticCurveTo(x-1,y-2,x,y);ctx.quadraticCurveTo(x+1,y-2,x+3,y);ctx.stroke()}
    ctx.restore();
  }
  function snow(t){
    ctx.save();for(let i=0;i<220;i++){
      const speed=18+(i%5)*5;const y=(i*137+t*.001*speed)%1030-35;
      const x=((i*197-y*.43+Math.sin(y/32+i)*3)%1400+1400)%1400-60;
      ctx.globalAlpha=.28+(i%4)*.12;ctx.fillStyle='#f7f4e9';ctx.beginPath();ctx.ellipse(x,y,1.5+(i%3)*.55,3+(i%3),0,0,Math.PI*2);ctx.fill();
    }ctx.restore();
  }
  function draw(now){
    frameId=0;const dpr=Math.min(2,window.devicePixelRatio||1),w=sceneElement.clientWidth,h=sceneElement.clientHeight;
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    if(!w||!h||document.hidden||document.querySelector('dialog[open]')||media.matches){lastFrame=now;frameId=requestAnimationFrame(draw);return}
    if(now-lastFrame<1000/30){frameId=requestAnimationFrame(draw);return}lastFrame=now;
    const scale=Math.max(w/1280,h/960),left=(w-1280*scale)/2;
    // The gradient and text are painted above this canvas. Keeping the full
    // scene animated avoids hiding every loop behind a long phone layout.
    ctx.save();ctx.translate(left,0);ctx.scale(scale,scale);
    for(const loop of loops){tick(loop,now);if(!loop.image.complete||!loop.image.naturalWidth)continue;ctx.save();ctx.globalAlpha=loop.alpha;ctx.drawImage(loop.image,loop.index*loop.width,0,loop.width,loop.height,loop.x+loop.offset,loop.y,loop.width,loop.height);ctx.restore()}
    if(current==='02-laporte')laporte(now);
    if(wanted.startsWith('24-p-cache'))snow(now);
    ctx.restore();frameId=requestAnimationFrame(draw);
  }
  return {show};
}
