const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const v=require('../japanese/vocabulary.js'),core=require('../japanese/core.js'),i18n=require('../japanese/i18n.js'),{FavoriteStore}=require('../japanese/favorites.js');
test('the selected-word summary remains below cards alongside the independent full vocabulary view',()=>{
 const html=fs.readFileSync('japanese.html','utf8');assert.ok(html.indexOf('id="selected-word-summary"')>html.indexOf('class="panel study"'));assert.match(html,/id="word-list"/);assert.match(html,/id="vocabulary-panel"/);
});
test('selected-word rows follow study filters and share save and unsave state',async()=>{
 const nodes=new Map(),words=[...v.words,...v.specialWords];
 function element(){return {children:[],events:{},dataset:{},textContent:'',value:'',append(...items){this.children.push(...items);},replaceChildren(...items){this.children=items;},addEventListener(key,fn){this.events[key]=fn;},setAttribute(key,value){this[key]=value;}};}
 const $=id=>{if(!nodes.has(id))nodes.set(id,element());return nodes.get(id);};$('mode').value='cards';
 const favorites=new FavoriteStore({getItem:()=>null,setItem(){}},words.map(w=>w.id));
 const context=vm.createContext({$,document:{createElement:element},favorites,session:null,scope:6,pos:'verb',lang:'en',fullPaints:0,topic:()=>null,paintVocabulary(){this.fullPaints++;}});
 context.paintVocabulary=()=>{context.fullPaints++;};context.t=(key,values)=>i18n.t(context.lang,key,values);context.typeName=type=>i18n.typeName(type,context.lang);context.scopeTitle=value=>context.t('lesson',{n:value});context.lesson=6;
 context.selected=()=>core.selectWords(words,context.scope,context.pos);context.favoriteButton=(button,w)=>button.setAttribute('aria-pressed',String(favorites.ids.has(w.id)));
 context.toggleFavorite=id=>favorites.toggle(id);
 const source=fs.readFileSync('japanese/app.js','utf8');vm.runInContext(source.slice(source.indexOf('  function paintList(){'),source.indexOf('  function paintVocabulary(){')),context);
 const paint=()=>vm.runInContext('paintList()',context);favorites.changed=paint;paint();const expected=core.selectWords(words,6,'verb');
 assert.equal($('word-list').children.length,expected.length);assert.equal($('list-count').textContent,'('+expected.length+')');assert.equal($('word-list').children[0].children[1].textContent,expected[0].kana);
 const button=()=>$('word-list').children[0].children[5].children[0];await button().events.click();assert.ok(favorites.ids.has(expected[0].id));assert.equal(button()['aria-pressed'],'true');await button().events.click();assert.equal(button()['aria-pressed'],'false');
 context.scope='directions';context.pos='all';paint();assert.equal($('word-list').children.length,10);assert.ok($('word-list').children.some(row=>row.children[1].textContent==='うしろ'));
 assert.ok(context.fullPaints>0);
});
