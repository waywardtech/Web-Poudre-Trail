const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let pending,frames=0,flakes=0,modal=false, reduced=false;
const ctx2d={setTransform(){},clearRect(){},save(){},restore(){},translate(){},scale(){},drawImage(){frames++},fillRect(){},beginPath(){},arc(){},fill(){},moveTo(){},quadraticCurveTo(){},stroke(){},ellipse(){flakes++}};
const canvas={className:'',width:0,height:0,getContext(){return ctx2d}};
const document={hidden:false,createElement(){return canvas},querySelector(s){return s==='dialog[open]'&&modal?{}:null}};
const window={devicePixelRatio:2,matchMedia(){return {get matches(){return reduced}}}};
class Image{constructor(){this.complete=true;this.naturalWidth=128}}
const context={document,window,Image,Math,requestAnimationFrame(fn){pending=fn;return 1}};
vm.createContext(context);vm.runInContext(fs.readFileSync('web/effects.js','utf8'),context);
const manifest=JSON.parse(fs.readFileSync('web/loops.json','utf8'));
assert.equal(Object.keys(manifest).length,11);
for(const entries of Object.values(manifest))for(const loop of entries){assert(fs.existsSync('web/'+loop.file));assert(loop.frames>=1&&loop.fps>=1)}
const scene={clientWidth:820,clientHeight:1180,append(){}};const effects=context.createSceneEffects(scene,manifest);
effects.show('21-p-canyon-fall','v2:21-p-canyon-fall|04-canyon');pending(1000);assert(frames>0,'painted loops draw');
frames=0;modal=true;pending(1100);assert.equal(frames,0,'modal pauses loops');modal=false;
effects.show('24-p-cache','v2:24-p-cache|15-stone-point');pending(1200);assert(flakes>0,'cache scene renders falling snow');
flakes=0;reduced=true;pending(1300);assert.equal(flakes,0,'reduced motion disables snow');
console.log('Painted loops, scene snow, modal pause and reduced motion passed; all sprite assets present.');
