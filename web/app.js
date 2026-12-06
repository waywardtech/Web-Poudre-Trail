/* CYD engine is compiled to WebAssembly; the browser owns presentation and storage. */
let sceneIndex=new Set(),effects;
async function ensureEffects(){if(typeof createSceneEffects==='function')return;await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='effects.js?v=20261206a';script.onload=resolve;script.onerror=()=>reject(Error('Animation module unavailable'));document.head.append(script)})}
var Module={async onRuntimeInitialized(){try{await ensureEffects();const [response,loopResponse]=await Promise.all([fetch('scene-index.json?v=20261206a'),fetch('loops.json?v=20261206a')]);if(!response.ok||!loopResponse.ok)throw Error('Game artwork data unavailable');sceneIndex=new Set(await response.json());effects=createSceneEffects(document.getElementById('scene'),await loopResponse.json());Module._init_game();render()}catch(e){document.getElementById('headline').textContent='Unable to start';document.getElementById('body').textContent=e.message;}}};
const get=()=>JSON.parse(Module.UTF8ToString(Module._snapshot()));
const $=id=>document.getElementById(id); let state;
const scenes={'janis':'03-janis','willow':'05-willow','friday':'07-friday','virginia.png':'09-virginia','mason.png':'11-mason','map_table':'14-map','old_point':'15-stone-point','trail_road':'16-trail','river_ford':'17-ford','high_water':'18-high-water','night_camp':'19-night-camp','title':'01-cover','laporte':'02-laporte','canyon_mouth':'04-canyon','council_tree':'06-council-tree','virginia_dale':'08-virginia-dale','mason_claim':'10-mason-claim','fort_collins':'12-fort-collins'};
function scene(s){
 if(s.mode===0)return '01-cover';let img=s.image||'';
 if(img.startsWith('v2:')){let [wanted,fallback]=img.slice(3).split('|');if(sceneIndex.has(wanted))return wanted;let base=wanted.split('+')[0];if(sceneIndex.has(base))return base;if(fallback&&sceneIndex.has(fallback))return fallback;}
 if(s.headline==='A Map With Blanks'||s.headline==='The Survey')return '13-ames';
 for(const [k,v] of Object.entries(scenes))if(img.includes(k))return v;
 return scenes[s.locationId]||'01-cover';
}
function chapterStart(index,carry=false){if(!Module._begin_chapter(index,carry?1:0,crypto.getRandomValues(new Uint32Array(1))[0])){render('Unable to load that chapter.');return}render();window.scrollTo(0,0)}
function render(message=''){
 state=get();$('headline').textContent=state.headline||'Poudre Trail';
 const outcome=state.mode===3?[state.outcomeSupplies,state.outcomeStanding,state.outcomeTime,state.outcomeRemembered?'This will be remembered.':''].filter(Boolean):[];
 const body=state.mode===3 ? state.body.replace(/\n[^\n]* [+-]\d+(?:, [^\n]* [+-]\d+)*$/, '') : state.body;
 $('body').textContent=[body,...outcome].filter(Boolean).join('\n\n');$('footer').textContent=message||state.travelNote||state.footer;
 $('place').textContent=[state.location,state.date].filter(Boolean).join(' · ');
 const slug=scene(state);$('scene').style.backgroundImage=`url("assets/scenes/${slug}.jpg")`;effects.show(slug,state.image);
 let options=$('options');options.replaceChildren();
 const button=(label,fn)=>{let b=document.createElement('button');b.textContent=label;b.onclick=fn;options.append(b)};
 if(state.mode===0){state.chapters.forEach((c,i)=>button('Begin in '+c.label,()=>chapterStart(i)));button('Load saved journey',()=>loadSave());return}
 if(state.mode===6&&state.chapterIndex>=0&&state.chapterIndex+1<state.chapters.length)button('Go on to '+state.chapters[state.chapterIndex+1].label,()=>chapterStart(state.chapterIndex+1,true));
 state.options.forEach((label,i)=>{if(state.mode===5&&i===1)label=`Hunt (${state.huntAmmo} ${state.ammoName})`;button(label,()=>choose(i))});
}
function loadSave(){try{let save=localStorage.getItem('poudre-save');if(!save){render('No saved journey found.');return}const ok=Module.ccall('load_game','number',['string'],[save]);render(ok?'Journey loaded.':'Could not load this save.');if(ok)window.scrollTo(0,0)}catch(e){render('Storage is unavailable: '+e.message)}}
function choose(i){try{if((state.mode===0||state.mode===6||state.mode===7)&&i===1 || state.mode===5&&i===2){loadSave();return}if(state.mode===1&&i===3){localStorage.setItem('poudre-save',Module.UTF8ToString(Module._save_game()));render('Journey saved on this device.');return}Module._select_option(i,crypto.getRandomValues(new Uint32Array(1))[0]);render();window.scrollTo(0,0)}catch(e){render('Unable to continue: '+e.message)}}
$('close').onclick=()=>$('panel').close();
$('household').onclick=()=>{state=get();$('panel').className='household-panel';$('panel-title').textContent='Household';let c=$('panel-content');c.replaceChildren();let grid=document.createElement('div');grid.className='stats';state.stats.forEach(x=>{let p=document.createElement('p');p.textContent=`${x.name}: ${x.value}`;grid.append(p)});c.append(grid);$('panel').showModal()};
$('map').onclick=()=>{state=get();openTrailMap(state)};
