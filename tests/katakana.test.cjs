const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const core=require('../japanese/core.js'),v=require('../japanese/vocabulary.js');
test('katakana spelling has a direct sidebar entry that opens and starts the practice',()=>{
 const html=fs.readFileSync('japanese.html','utf8'),source=fs.readFileSync('japanese/app.js','utf8');assert.match(html,/id="katakana-tab"/);
 const nodes={},context=vm.createContext({$:id=>nodes[id]??=( {value:'',events:{},addEventListener(key,fn){this.events[key]=fn;}}),lesson:6,words:v.words,selectWords:core.selectWords,JapaneseCore:core,showVocabulary(){},showFavorites(){},showGrammar(){},showListening(){},updateTypes(){},started:0});
 vm.runInContext('function start(){started++;}',context);
 vm.runInContext(source.slice(source.indexOf('  function openKatakana(){'),source.indexOf('  function paintStudy(){')),context);
 nodes['katakana-tab'].events.click();assert.equal(nodes.mode.value,'katakana');assert.equal(context.started,1);assert.equal(context.lesson,6);
 context.lesson='months';nodes['katakana-tab'].events.click();assert.equal(context.lesson,'all');assert.equal(context.started,2);
 for(const asset of ['core','i18n','app'])assert.match(html,new RegExp('japanese/'+asset+'\\.js\\?v=[^" ]+'));
});
test('katakana mode selects only katakana vocabulary from the current lesson or custom set',()=>{
 const source=fs.readFileSync('japanese/app.js','utf8'),nodes={mode:{value:'katakana'},pos:{value:'verb'},subtype:{value:'う动词'},'use-groups':{checked:false},'only-favorites':{checked:false}};
 const context=vm.createContext({$:id=>nodes[id],JapaneseCore:core,selectWords:core.selectWords,words:[...v.words,...v.specialWords],specialGroups:v.specialGroups,lesson:'all',customGroups:[],favorites:{ids:new Set()}});
 vm.runInContext(source.slice(source.indexOf('  const verbMode='),source.indexOf('  const folderTitle=')),context);
 const selected=()=>vm.runInContext('selected()',context);
 assert.equal(selected().length,76);assert.ok(selected().every(w=>core.isKatakanaWord(w)));
 context.lesson=6;assert.equal(selected().length,4);
 nodes['only-favorites'].checked=true;context.favorites.ids.add('6-7');assert.deepEqual(Array.from(selected(),w=>w.kana),['パソコン']);
 nodes['only-favorites'].checked=false;nodes['use-groups'].checked=true;context.customGroups=[{lesson:3,pos:'noun',type:'all'},{lesson:8,pos:'noun',type:'all'}];assert.ok(selected().length>4);assert.ok(selected().every(w=>[3,8].includes(w.lesson)&&core.isKatakanaWord(w)));
});
test('katakana answers tolerate punctuation and width, but preserve script, long vowels and small kana',()=>{
 assert.ok(core.isKatakanaWord({kana:'コーヒー'}));assert.ok(!core.isKatakanaWord({kana:'べんきょうする'}));assert.ok(!core.isKatakanaWord({kana:'アメリカじん'}));
 const coffee=v.words.find(w=>w.kana==='コーヒー'),shirt=v.words.find(w=>w.kana==='ティーシャツ');
 assert.ok(core.isCorrect(coffee,' コー ヒー。'));assert.ok(core.isCorrect(coffee,'ｺｰﾋｰ'));assert.ok(!core.isCorrect(coffee,'こーひー'));assert.ok(!core.isCorrect(coffee,'コヒー'));
 assert.ok(core.isCorrect(shirt,'ティーシャツ'));assert.ok(core.isCorrect(shirt,'Tシャツ'));assert.ok(!core.isCorrect(shirt,'テイーシヤツ'));
 const session=new core.Session([coffee,shirt],()=>.5,false);session.grade(false);session.grade(true);assert.equal(session.current.id,coffee.id);assert.equal(session.round,2);session.grade(true);assert.ok(session.done);
});
