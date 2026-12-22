const {test}=require('node:test'),assert=require('node:assert/strict');
const v=require('../japanese/vocabulary.js'),core=require('../japanese/core.js'),{FavoriteStore,favoriteGroups}=require('../japanese/favorites.js');
test('Lessons 9 through 12 include both vocabulary pages and Lesson 11 occupations',()=>{
 assert.equal(v.lessons.length,12);assert.deepEqual([9,10,11,12].map(n=>v.words.filter(w=>w.lesson===n).length),[55,56,62,53]);
 assert.equal(v.words.filter(w=>w.lesson<=8).length,442);
 for(let lesson=1;lesson<=8;lesson++)v.words.filter(w=>w.lesson===lesson).forEach((w,i)=>assert.equal(w.id,lesson+'-'+(i+1)));
 for(const word of v.words.filter(w=>w.lesson>8)){assert.match(word.id,/^8-2[0-3][0-9]{2}$/);assert.ok(word.kana&&word.romaji&&word.english);}
 assert.ok(v.words.some(w=>w.lesson===11&&w.kana==='うちゅうひこうし'));assert.ok(v.words.some(w=>w.lesson===12&&w.kana==='しんぱいする'));
});
test('new lessons support favorites, correct lesson grouping and missed-word rounds',async()=>{
 const word=v.words.find(w=>w.lesson===10&&w.kana==='おそい'),store=new FavoriteStore({getItem:()=>null,setItem(){}},v.words.map(w=>w.id));await store.toggle(word.id);assert.ok(store.ids.has(word.id));
 const selected=core.selectWords(v.words,10,'adjective');assert.ok(selected.includes(word));assert.ok(core.isCorrect(word,'おそい。'));
 const groups=favoriteGroups(v.words,new Set(v.words.map(w=>w.id)),'lesson');assert.deepEqual(groups.map(g=>g.key),Array.from({length:12},(_,i)=>String(i+1)));
 const session=new core.Session([word],()=>.5,false);session.grade(false);assert.equal(session.round,2);assert.equal(session.current,word);session.grade(true);assert.ok(session.done);
});
