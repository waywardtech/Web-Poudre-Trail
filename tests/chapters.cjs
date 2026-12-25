const assert=require('node:assert/strict');
const engine=require('../dist/engine.js');
engine.onRuntimeInitialized=()=>{
 const snapshot=()=>JSON.parse(engine.UTF8ToString(engine._snapshot()));
 const save=()=>engine.UTF8ToString(engine._save_game());
 engine._init_game();let state=snapshot();assert.equal(state.chapters.length,6);
 for(let i=0;i<state.chapters.length;i++){
  assert.equal(engine._begin_chapter(i,0,42),1);let s=snapshot();assert.equal(s.chapterIndex,i);assert(s.headline&&s.body&&s.options.length);
  assert.equal(s.stock.length,4);assert.equal(s.standing.length,3);assert(s.day>=1);assert(s.standing.every(([name,value])=>name&&value));
  let n=0;while(s.mode!==1 && s.mode!==6 && s.mode!==7 && n++<20){engine._select_option(0,42);s=snapshot()}
  assert.equal(s.mode,1,`chapter ${i} should reach travel`);const text=save();
  const beforeFailure = snapshot();
  for (const invalid of ['', 'no key value pairs', 'chapter=missing-chapter\n']) {
   assert.equal(engine.ccall('load_game','number',['string'],[invalid]),0);
   assert.deepEqual(snapshot(),beforeFailure,'failed load preserves the visible journey');
   assert.equal(save(),text,'failed load preserves the complete save and RNG');
  }
  assert.equal(engine._begin_chapter((i+1)%6,0,42),1);
  assert.equal(engine.ccall('load_game','number',['string'],[text]),1);
  assert.equal(snapshot().chapterIndex,i,`chapter ${i} save restores its chapter`);
 }
 // Play the prologue and verify its accumulated flags are carried into chapter two.
 assert.equal(engine._begin_chapter(0,0,42),1);let i=0;while(i++<200){let s=snapshot();if(s.mode===6)break;assert.notEqual(s.mode,7,'prologue failed on the test path');engine._select_option(0,42)}
 assert.equal(snapshot().mode,6,'prologue reaches victory');
 const before=save().match(/^flags=(.*)$/m)[1];assert(before,'prologue produces flags');
 assert.equal(engine._begin_chapter(1,1,42),1);const after=save().match(/^flags=(.*)$/m)[1];
 for(const flag of before.split(','))assert(after.split(',').includes(flag),`carried ${flag}`);
 for(let chapter=0;chapter<6;chapter++){
  assert.equal(engine._begin_chapter(chapter,0,42),1);let steps=0;
  while(snapshot().mode!==6 && snapshot().mode!==7 && steps++<200)engine._select_option(0,42);
  assert.equal(snapshot().mode,6,`chapter ${chapter} reaches its ending`);
 }
 console.log('All six chapters reach endings; saves restore and chapter flags carry forward.');
};
