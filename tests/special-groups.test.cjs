const {test}=require('node:test'),assert=require('node:assert/strict');
const vocabulary=require('../japanese/vocabulary.js'),{selectWords,combineGroups,isCorrect,Session}=require('../japanese/core.js');
test('four supplementary topics cover all months, calendar dates, weekdays and ten directions',()=>{
 const {specialWords,specialGroups}=vocabulary;assert.equal(specialGroups.length,4);assert.equal(specialWords.length,60);
 const all=[...vocabulary.words,...specialWords];assert.equal(new Set(all.map(w=>w.id)).size,728);
 for(const [id,n] of [['months',12],['dates',31],['weekdays',7],['directions',10]])assert.equal(selectWords(all,id).length,n);
 assert.equal(selectWords(all,'all').length,668);assert.ok(selectWords(all,4).every(w=>w.lesson===4&&!w.specialGroup));
 for(const w of specialWords)assert.ok(w.romaji&&w.answers.length&&/^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u.test(w.kana));
 // Reserved IDs remain compatible with the deployed favorites-table constraint.
 for(const w of specialWords)assert.match(w.id,/^[1-8]-[1-9][0-9]*$/);
});
test('special calendar readings and directional readings are spelled precisely',()=>{
 const get=(group,n)=>vocabulary.specialWords.find(w=>w.specialGroup===group&&w.number===n);
 for(const [n,kana] of [[4,'しがつ'],[7,'しちがつ'],[9,'くがつ']])assert.equal(get('months',n).kana,kana);
 for(const [n,kana] of [[1,'ついたち'],[4,'よっか'],[8,'ようか'],[10,'とおか'],[14,'じゅうよっか'],[19,'じゅうくにち'],[20,'はつか'],[24,'にじゅうよっか'],[29,'にじゅうくにち']])assert.equal(get('dates',n).kana,kana);
 assert.ok(isCorrect(get('dates',20),'は つか。'));assert.ok(!isCorrect(get('dates',1),'いちにち'));
 assert.ok(!isCorrect(get('months',4),'4月'));assert.ok(!isCorrect(get('dates',20),'20日'));
 assert.deepEqual(vocabulary.specialWords.filter(w=>w.specialGroup==='directions').map(w=>w.kana),['うえ','した','ひだり','みぎ','ひがし','みなみ','にし','きた','まえ','うしろ']);
 assert.equal(get('directions',9).id,'8-1309');assert.equal(get('directions',9).romaji,'mae');assert.match(get('directions',9).english,/in front/);
 assert.equal(get('directions',10).id,'8-1310');assert.equal(get('directions',10).romaji,'ushiro');assert.match(get('directions',10).english,/behind/);
 assert.ok(isCorrect(get('directions',9),'まえ。'));assert.ok(isCorrect(get('directions',10),'うしろ'));assert.ok(!isCorrect(get('directions',10),'うろし'));
});
test('topics combine with lesson selections, shuffle once and retain missed-only rounds',()=>{
 const all=[...vocabulary.words,...vocabulary.specialWords],groups=[{lesson:'months',pos:'all',type:'all'},{lesson:'directions',pos:'noun',type:'all'},{lesson:6,pos:'verb',type:'る动词'}];
 const selected=combineGroups(all,groups);assert.ok(selected.some(w=>w.specialGroup==='months'));assert.ok(selected.some(w=>w.specialGroup==='directions'));assert.ok(selected.some(w=>w.lesson===6));
 const session=new Session(selected,()=>.2),first=session.current,order=[...session.queue];session.navigate(1);session.navigate(-1);assert.equal(session.current,first);assert.deepEqual(session.queue,order);
 session.grade(false);while(session.round===1)session.grade(true);assert.equal(session.queue.length,1);assert.equal(session.current,first);
});
