const {test}=require('node:test'),assert=require('node:assert/strict');
const {favoriteGroups}=require('../japanese/favorites.js');
const v=require('../japanese/vocabulary.js'),words=[...v.words,...v.specialWords];
const fs=require('node:fs'),vm=require('node:vm'),{FavoriteStore}=require('../japanese/favorites.js'),i18n=require('../japanese/i18n.js');
function viewFixture(){
 const nodes=new Map(),stored=new Map(),chosen=[words.find(w=>w.lesson===1),words.find(w=>w.lesson===6&&w.pos==='verb'),v.specialWords[0]];
 stored.set('adecolab.guestFavorites.v1',JSON.stringify(chosen.map(w=>w.id)));
 const storage={getItem:k=>stored.get(k)||null,setItem:(k,value)=>stored.set(k,value)},favorites=new FavoriteStore(storage,words.map(w=>w.id));
 function element(tag='div'){return {tag,children:[],events:{},dataset:{},value:'',hidden:false,textContent:'',className:'',classList:{toggle(){}},append(...items){this.children.push(...items);},replaceChildren(...items){this.children=items;},querySelectorAll(){const collect=node=>node.children.flatMap(child=>[...(child.dataset.favoriteRemove?[child]:[]),...collect(child)]);return collect(this);},addEventListener(k,fn){this.events[k]=fn;},setAttribute(k,val){this[k]=val;}};}
 const $=id=>{if(!nodes.has(id))nodes.set(id,element());return nodes.get(id);};$('favorites-sort').value='lesson';$('favorites-pos').value='all';
 const context=vm.createContext({showVocabulary(){},paintVocabulary(){},$,words,favorites,favoritesAPI:require('../japanese/favorites.js'),lang:'en',favoriteMessage:'',favoritesActive:false,document:{createElement:element,querySelector:()=>element()},stopWordAudio(){},showListening(){},showGrammar(){},paintFolders(){},syncUser(){}});
 context.t=(key,values)=>i18n.t(context.lang,key,values);context.typeName=(type,lang)=>i18n.typeName(type,lang);context.scopeTitle=key=>key==='months'?context.t('specialMonths'):context.t('lesson',{n:key});
 const source=fs.readFileSync('japanese/app.js','utf8'),run=text=>vm.runInContext(text,context);
 run(source.slice(source.indexOf('  function paintSavedWords(){'),source.indexOf('  const verbMode=')));
 run(source.slice(source.indexOf('  async function toggleFavorite('),source.indexOf('  function paintList(){')));
 favorites.changed=()=>run('paintSavedWords()');
 const rows=()=>$('saved-groups').children.flatMap(section=>section.children[1].children);
 return {$,context,favorites,storage,chosen,run,rows};
}
test('all favorites are grouped across lessons and topics, independently of study filters',()=>{
 const chosen=[words.find(w=>w.lesson===8&&w.pos==='verb'),words.find(w=>w.lesson===1),v.specialWords[0],words.find(w=>w.lesson===4&&w.pos==='noun')];
 const ids=new Set(chosen.map(w=>w.id)),groups=favoriteGroups(words,ids,'lesson');
 assert.deepEqual(groups.map(g=>g.key),['1','4','8','months']);assert.equal(groups.flatMap(g=>g.words).length,4);
 assert.deepEqual(favoriteGroups(words,new Set(),'lesson'),[]);assert.equal(ids.size,4);
});
test('part-of-speech grouping uses noun, verb, adjective and other order and preserves the source',()=>{
 const chosen=['other','adjective','verb','noun'].map(pos=>words.find(w=>w.pos===pos));
 const source=[...words],ids=new Set(chosen.map(w=>w.id)),groups=favoriteGroups(words,ids,'pos');
 assert.deepEqual(groups.map(g=>g.key),['noun','verb','adjective','other']);assert.deepEqual(words,source);
 ids.delete(chosen[0].id);assert.equal(favoriteGroups(words,ids,'pos').flatMap(g=>g.words).length,3);
});
test('favorites can show just nouns or verbs with either grouping order',()=>{
 const ids=new Set(words.map(w=>w.id));
 for(const by of ['lesson','pos'])for(const pos of ['noun','verb','adjective','other']){
  const filtered=favoriteGroups(words,ids,by,pos).flatMap(g=>g.words);assert.ok(filtered.length);assert.ok(filtered.every(w=>w.pos===pos));
 }
 assert.equal(favoriteGroups(words,ids,'lesson','all').flatMap(g=>g.words).length,728);
});
test('removing the last visible verb preserves noun favorites and the active filter',async()=>{
 const f=viewFixture();f.run('paintSavedWords()');f.$('favorites-pos').value='verb';f.$('favorites-pos').events.change();
 assert.equal(f.rows().length,1);assert.match(f.$('favorites-total').textContent,/1.*3/);
 await f.rows()[0].children[2].events.click();assert.equal(f.rows().length,0);assert.equal(f.$('all-favorite-count').textContent,2);assert.equal(f.$('favorites-pos').value,'verb');assert.match(f.$('favorites-state').textContent,/No saved words match/);
 f.$('favorites-pos').value='noun';f.$('favorites-pos').events.change();assert.equal(f.rows().length,2);
});
test('favorites collection opens directly, changes grouping and persists removal without changing the sort',async()=>{
 const f=viewFixture();f.$('favorites-tab').events.click();assert.equal(f.$('favorites-panel').hidden,false);assert.equal(f.rows().length,3);assert.equal(f.$('all-favorite-count').textContent,3);
 f.$('favorites-sort').value='pos';f.$('favorites-sort').events.change();assert.deepEqual(f.$('saved-groups').children.map(g=>g.children[0].textContent),['Nouns · 2','Verbs · 1']);
 const row=f.rows().find(row=>row.children[2].dataset.favoriteRemove===f.chosen[1].id);await row.children[2].events.click();
 assert.equal(f.rows().length,2);assert.equal(f.favorites.ids.has(f.chosen[1].id),false);assert.equal(f.$('favorites-sort').value,'pos');assert.equal(f.$('all-favorite-count').textContent,2);
 assert.ok(!JSON.parse(f.storage.getItem('adecolab.guestFavorites.v1')).includes(f.chosen[1].id));
 f.context.lang='zh';f.run('paintSavedWords()');assert.match(f.$('saved-groups').children[0].children[0].textContent,/名词/);
});
test('failed cloud removal keeps the word, and account changes or load failures never show the old collection',async()=>{
 const f=viewFixture(),ids=f.chosen.map(w=>w.id);f.favorites.remote={load:async user=>user==='a'?ids:[],write:async()=>{throw Error('offline');}};
 await f.favorites.switchUser({id:'a'});await f.rows()[0].children[2].events.click();assert.equal(f.rows().length,3);assert.match(f.$('favorites-message').textContent,/Could not save/);
 await f.favorites.switchUser({id:'b'});assert.equal(f.rows().length,0);assert.match(f.$('favorites-state').textContent,/No saved words/);
 f.favorites.remote.load=async()=>{throw Error('offline');};await assert.rejects(()=>f.favorites.switchUser({id:'c'}));assert.equal(f.rows().length,0);assert.match(f.$('favorites-state').textContent,/Could not load/);assert.equal(f.$('favorites-retry').hidden,false);
});
test('pending cloud removal keeps the row stable and prevents overlapping removal clicks',async()=>{
 const f=viewFixture();let finish;
 f.favorites.remote={load:async()=>f.chosen.map(w=>w.id),write:()=>new Promise(resolve=>{finish=resolve;})};
 await f.favorites.switchUser({id:'a'});const row=f.rows()[0],button=row.children[2],request=button.events.click();
 assert.equal(f.rows()[0],row);assert.equal(button.disabled,true);assert.equal(f.$('favorites-sort').disabled,true);assert.equal(f.favorites.ids.size,3);
 finish();await request;assert.equal(f.rows().length,2);assert.equal(f.$('favorites-sort').disabled,false);
});
