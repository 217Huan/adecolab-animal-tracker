const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),v=require('../japanese/vocabulary.js'),core=require('../japanese/core.js'),i18n=require('../japanese/i18n.js'),{FavoriteStore}=require('../japanese/favorites.js');
test('all referenced page controls exist with both vocabulary views',()=>{
 const source=fs.readFileSync('japanese/app.js','utf8'),html=fs.readFileSync('japanese.html','utf8');
 for(const [,id] of source.matchAll(/\$\('([^']+)'\)/g))assert.ok(html.includes('id="'+id+'"'),id);
 assert.ok(html.includes('class="table-scroll"'));assert.match(html,/id="vocabulary-tab"/);
});
function fixture(){
 const nodes=new Map(),classes=new Set(),words=[...v.words,...v.specialWords];
 function element(){return {children:[],events:{},dataset:{},hidden:true,value:'',textContent:'',append(...items){this.children.push(...items);},replaceChildren(...items){this.children=items;},setAttribute(k,value){this[k]=value;},addEventListener(k,fn){this.events[k]=fn;}};}
 const $=id=>{if(!nodes.has(id))nodes.set(id,element());return nodes.get(id);};
 const favorites=new FavoriteStore({getItem:()=>null,setItem(){}},words.map(w=>w.id));
 const context=vm.createContext({$,words,lessons:v.lessons,favoriteMessage:"",lesson:6,vocabularyLesson:'all',vocabularyActive:false,lang:'en',specialGroups:v.specialGroups,selectWords:core.selectWords,favorites,document:{createElement:element,querySelector:()=>({classList:{toggle:(key,on)=>on?classes.add(key):classes.delete(key)}})},Option:function(text,value){this.text=text;this.value=value;},stopWordAudio(){},showFavorites(){},showGrammar(){},showListening(){},paintFolders(){}});
 context.t=(key,values)=>i18n.t(context.lang,key,values);context.typeName=(type)=>i18n.typeName(type,context.lang);context.scopeTitle=value=>v.specialGroups.some(g=>g.id===value)?i18n.t(context.lang,v.specialGroups.find(g=>g.id===value).key):value==='all'?context.t('allLessons'):context.t('lesson',{n:value});
 context.favoriteButton=(button,w)=>{button.setAttribute('aria-pressed',String(favorites.ids.has(w.id)));button.disabled=favorites.saving;};
 context.toggleFavorite=async id=>{await favorites.toggle(id);};
 const source=fs.readFileSync('japanese/app.js','utf8'),run=text=>vm.runInContext(text,context);
 run(source.slice(source.indexOf('  function paintVocabulary(){'),source.indexOf('  function resetSelection(){')));
 favorites.changed=()=>run('paintVocabulary()');
 const rows=()=>$("vocabulary-words").children.flatMap(group=>group.children[1].children); return {$,context,classes,run,favorites,words,rows};
}
test('complete vocabulary opens at the current lesson and ignores practice filters',()=>{
 const f=fixture();f.$('vocabulary-tab').events.click();assert.equal(f.$('vocabulary-panel').hidden,false);assert.ok(f.classes.has('vocabulary-view'));
 assert.equal(f.$('vocabulary-scope').value,'6');assert.equal(f.rows().length,v.words.filter(w=>w.lesson===6).length);
 f.$('vocabulary-scope').value='1';f.$('vocabulary-scope').events.change();assert.equal(f.rows().length,v.words.filter(w=>w.lesson===1).length);
 f.$('vocabulary-scope').value='all';f.$('vocabulary-scope').events.change();assert.equal(f.rows().length,668);
 f.$('vocabulary-scope').value='months';f.$('vocabulary-scope').events.change();assert.equal(f.rows().length,12);
 f.context.lang='zh';f.run('paintVocabulary()');assert.match(f.$('vocabulary-title').textContent,/月份/);assert.equal(f.$('vocabulary-scope').value,'months');
});
test('each lesson groups every word exactly once under its part of speech',()=>{
 const f=fixture();f.$('vocabulary-tab').events.click();
 for(let lesson=1;lesson<=12;lesson++){
  f.$('vocabulary-scope').value=String(lesson);f.$('vocabulary-scope').events.change();
  const groups=f.$('vocabulary-words').children,expected=v.words.filter(w=>w.lesson===lesson),types=['noun','verb','adjective','other'].filter(pos=>expected.some(w=>w.pos===pos));
  assert.deepEqual(groups.map(g=>g.dataset.pos),types);
  const actual=groups.flatMap(g=>g.children[1].children.map(row=>({id:row.dataset.wordId,pos:g.dataset.pos})));
  assert.equal(actual.length,expected.length);assert.equal(new Set(actual.map(w=>w.id)).size,expected.length);
  for(const word of expected)assert.ok(actual.some(row=>row.id===word.id&&row.pos===word.pos));
 }
});
test('complete vocabulary supports saving and unsaving without losing its scope or rows',async()=>{
 const f=fixture();f.$('vocabulary-tab').events.click();const rows=f.rows,id=v.words.find(w=>w.lesson===6).id,count=rows().length;
 await rows()[0].children[2].events.click();assert.ok(f.favorites.ids.has(id));assert.equal(rows()[0].children[2]['aria-pressed'],'true');
 await rows()[0].children[2].events.click();assert.ok(!f.favorites.ids.has(id));assert.equal(rows()[0].children[2]['aria-pressed'],'false');assert.equal(rows().length,count);assert.equal(f.$('vocabulary-scope').value,'6');
 f.run('showVocabulary(false)');assert.equal(f.$('vocabulary-panel').hidden,true);assert.ok(!f.classes.has('vocabulary-view'));
});
