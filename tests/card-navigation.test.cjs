const {test}=require('node:test');
const assert=require('node:assert/strict');
const {Session}=require('../japanese/core.js');
const words=Array.from({length:4},(_,id)=>({id}));
test('a shuffled round has a fixed queue and navigation only moves the cursor',()=>{
 let calls=0;const s=new Session(words,()=>{calls++;return .3;});const order=[...s.queue],initialCalls=calls;
 for(let n=0;n<20;n++){
  const current=s.current;s.navigate(1);assert.deepEqual(s.queue,order);s.navigate(-1);assert.equal(s.current,current);assert.deepEqual(s.queue,order);
 }
 for(let n=0;n<order.length;n++){assert.equal(s.current,order[n]);assert.equal(s.index,n);s.navigate(1);}
 assert.equal(calls,initialCalls);assert.equal(s.mastered,0);
});
test('browsing forward and backward preserves mastery and returns to the same word',()=>{
  const session=new Session(words,()=>.5),original=session.current;
  session.navigate(1);assert.notEqual(session.current,original);
  session.navigate(-1);assert.equal(session.current,original);
  assert.equal(session.mastered,0);assert.equal(session.index,0);assert.equal(session.round,1);
  assert.deepEqual(session.missed,[]);
});
test('Got it then back returns to the same graded card in shuffled and list order',()=>{
 for(const shuffled of [false,true]){
  const s=new Session(words,()=>.3,shuffled),order=[...s.queue],a=s.current;
  s.grade(true);const b=s.current;assert.notEqual(a,b);s.navigate(-1);assert.equal(s.current,a);assert.equal(s.currentResult,true);
  s.grade(false);assert.equal(s.mastered,1);assert.equal(s.remaining,3);assert.deepEqual(s.missed,[]);
  s.navigate(1);assert.equal(s.current,b);assert.equal(s.currentResult,null);assert.deepEqual(s.queue,order);
 }
});
test('graded cards remain browsable with only one pending card and never count twice',()=>{
 const s=new Session(words,()=>.5),order=[...s.queue];s.grade(false);s.grade(true);s.grade(true);
 assert.equal(s.remaining,1);s.navigate(-1);assert.equal(s.current,order[2]);assert.equal(s.currentResult,true);
 s.navigate(-1);s.navigate(-1);assert.equal(s.current,order[0]);assert.equal(s.currentResult,false);
 s.grade(true);assert.equal(s.mastered,2);assert.equal(s.remaining,1);assert.equal(s.missed.length,1);
 s.navigate(-1);assert.equal(s.current,order[3]);s.grade(true);
 assert.equal(s.round,2);assert.deepEqual(s.queue,[order[0]]);assert.equal(s.currentResult,null);s.grade(true);assert.equal(s.done,true);assert.equal(s.mastered,4);
});
test('grading advances one fixed position even if the adjacent card was already graded',()=>{
 const s=new Session(words,()=>.5,false);s.navigate(1);s.grade(true);s.navigate(-1);s.navigate(-1);
 s.grade(false);assert.equal(s.current,words[1]);s.navigate(-1);assert.equal(s.current,words[0]);assert.equal(s.currentResult,false);
});
