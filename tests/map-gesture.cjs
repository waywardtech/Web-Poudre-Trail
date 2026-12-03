const fs=require('fs'),vm=require('vm'),assert=require('assert');
class Element{constructor(){this.style={setProperty:(k,v)=>{this.style[k]=v}};this.children=[];this.listeners={};this.dataset={};this.attrs={};this.clientWidth=800;this.clientHeight=600;this.captures=new Set()} set innerHTML(v){this.html=v} set textContent(v){this.text=v} append(x){this.children.push(x)} replaceChildren(){this.children=[]} setAttribute(k,v){this.attrs[k]=v} addEventListener(k,f){(this.listeners[k]??=[]).push(f)} fire(k,e){for(const f of this.listeners[k]||[])f(e)} setPointerCapture(i){this.captures.add(i)} hasPointerCapture(i){return this.captures.has(i)} getBoundingClientRect(){return {left:0,top:0}} showModal(){} close(){} querySelector(s){if(!this.nodes)this.nodes={};return this.nodes[s]??=new Element()}}
let panel=new Element(), content=new Element(),title=new Element(), shell;
const document={getElementById(id){return id==='panel'?panel:id==='panel-content'?content:title},createElement(){const e=new Element();if(!shell)shell=e;return e}};
const ctx={document,ResizeObserver:class{observe(){}disconnect(){}},console,Math,Map,Number,String,choose(){}};vm.createContext(ctx);vm.runInContext(fs.readFileSync('web/map.js','utf8'),ctx);ctx.openTrailMap({route:[{name:'A',x:30,y:40,miles:0},{name:'B',x:60,y:60,miles:5}],routeIndex:0,mode:0});
const viewport=shell.querySelector('.map-viewport'),stage=shell.querySelector('.map-stage');
const route=shell.querySelector('.map-route'), markers=shell.querySelector('.map-markers');
function assertAlignment(){const first=route.attrs.points.split(' ')[0].split(',').map(Number); assert(Math.abs(parseFloat(markers.children[0].style.left)-first[0])<0.001);assert(Math.abs(parseFloat(markers.children[0].style.top)-first[1])<0.001)}
assertAlignment();
const ev=(id,x,y)=>({pointerId:id,clientX:x,clientY:y,target:{closest(){return true}}});
viewport.fire('pointerdown',ev(1,300,300));viewport.fire('pointerdown',ev(2,400,300));viewport.fire('pointermove',ev(2,500,300));
assert.match(stage.style.transform,/scale\(2\)/);assertAlignment();assert(viewport.hasPointerCapture(1)&&viewport.hasPointerCapture(2));viewport.fire('pointerup',ev(1,300,300));viewport.fire('pointerup',ev(2,500,300));
console.log('Simulated two-pointer pinch starting on markers: scale 1 -> 2, both pointers captured');
