const fs=require('fs'),vm=require('vm'),assert=require('assert');
class Element{constructor(){this.style={setProperty:(k,v)=>{this.style[k]=v}};this.children=[];this.listeners={};this.dataset={};this.attrs={};this.clientWidth=800;this.clientHeight=600;this.captures=new Set()} set innerHTML(v){this.html=v} set textContent(v){this.text=v} append(x){this.children.push(x)} replaceChildren(){this.children=[]} setAttribute(k,v){this.attrs[k]=v} addEventListener(k,f){(this.listeners[k]??=[]).push(f)} fire(k,e){for(const f of this.listeners[k]||[])f(e)} setPointerCapture(i){this.captures.add(i)} hasPointerCapture(i){return this.captures.has(i)} getBoundingClientRect(){return {left:0,top:0}} showModal(){} close(){} querySelector(s){if(!this.nodes)this.nodes={};return this.nodes[s]??=new Element()}}
let panel=new Element(), content=new Element(),title=new Element(), shell;
const document={getElementById(id){return id==='panel'?panel:id==='panel-content'?content:title},createElement(){const e=new Element();if(!shell)shell=e;return e}};
const ctx={document,sceneIndex:new Set(['20-trail-map','20-trail-map+roads-1862']),ResizeObserver:class{observe(){}disconnect(){}},console,Math,Map,Number,String,choose(){}};vm.createContext(ctx);vm.runInContext(fs.readFileSync('web/map.js','utf8'),ctx);assert.equal(ctx.mapAssetForDate('Sep 15, 1836',ctx.sceneIndex),'20-trail-map');assert.equal(ctx.mapAssetForDate('Jan 1, 1862',ctx.sceneIndex),'20-trail-map+roads-1862');assert.equal(ctx.mapAssetForDate('May 12, 1864',new Set()),'20-trail-map');ctx.openTrailMap({route:[{name:'A',x:30,y:40,miles:0},{name:'B',x:60,y:60,miles:5}],routeIndex:0,mode:0});
const viewport=shell.querySelector('.map-viewport'),stage=shell.querySelector('.map-stage');
const route=shell.querySelector('.map-route'), markers=shell.querySelector('.map-markers');
function assertAlignment(){const first=route.attrs.points.split(' ')[0].split(',').map(Number); assert(Math.abs(parseFloat(markers.children[0].style.left)-first[0])<0.001);assert(Math.abs(parseFloat(markers.children[0].style.top)-first[1])<0.001)}
assertAlignment();
// Close stops must not overlap; hidden labels leave their markers available.
const crowded=[{x:100,y:100},{x:105,y:103},{x:170,y:100},{x:195,y:100}];
const result=ctx.layoutMapLabels(crowded,crowded.map(()=>({width:90,height:22})),260,190,0,1);
assert(result[0], 'selected stop has a label when space is available');
for(let a=0;a<result.length;a++)for(let b=a+1;b<result.length;b++)if(result[a]&&result[b]){
 const x=result[a],y=result[b];assert(!(x.left<y.right&&x.right>y.left&&x.top<y.bottom&&x.bottom>y.top),'labels do not overlap');
}
const ev=(id,x,y)=>({pointerId:id,clientX:x,clientY:y,target:{closest(){return true}}});
viewport.fire('pointerdown',ev(1,300,300));viewport.fire('pointerdown',ev(2,400,300));viewport.fire('pointermove',ev(2,500,300));
assert.match(stage.style.transform,/scale\(2\)/);assertAlignment();assert(viewport.hasPointerCapture(1)&&viewport.hasPointerCapture(2));viewport.fire('pointerup',ev(1,300,300));viewport.fire('pointerup',ev(2,500,300));
console.log('Simulated two-pointer pinch starting on markers: scale 1 -> 2, both pointers captured');
