const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const core=require('../japanese/core.js');
function appFixture(mode){
 const nodes=new Map();function element(){return {hidden:false,disabled:false,value:'',textContent:'',dataset:{},children:[],classList:{toggle(){},add(){},remove(){}},setAttribute(k,v){this[k]=v;},querySelector(){return element();},querySelectorAll(){return this.children;},append(...items){this.children.push(...items);},replaceChildren(...items){this.children=items;},addEventListener(k,f){this[k]=f;},focus(){}};}
 const $=id=>{if(!nodes.has(id))nodes.set(id,element());return nodes.get(id);};
 const w={id:'a',kana:'ねこ',romaji:'neko',english:'cat',lesson:1,type:'noun',answers:['ねこ']};
 const context=vm.createContext({$,document:{querySelector:()=>element(),querySelectorAll:()=>[],createElement:element},session:new core.Session([w,{...w,id:'b',kana:'いぬ',english:'dog',answers:['いぬ']}],()=>.3,false),activeMode:mode,activeDirection:'english',activePrompt:'english',flipped:false,checked:false,hiddenPrompt:false,feedbackKey:'',autoSpeak:true,speechCount:0,stopCount:0,words:[w],lang:'en',favorites:{ids:new Set()},JapaneseCore:core,t:k=>k,typeName:x=>x,folderTitle:()=>'',selected:()=>[],favoriteButton(){},paintWordAudio(){},stopWordAudio(){this.stopCount++;},audioMode:()=>['listenWrite','listenMeaning'].includes(mode)});
 vm.runInContext('function speakCurrent(){speechCount++;}',context);
 const source=fs.readFileSync('japanese/app.js','utf8');vm.runInContext(source.slice(source.indexOf('  function paintStudy(){'),source.indexOf('  function clearCardMotion(){')),context);
 return {context,$,run:s=>vm.runInContext(s,context)};
}
test('card changes speak once, while flipping and repainting never retrigger speech',()=>{
 const f=appFixture('cards');f.run('renderNewWord()');assert.equal(f.context.speechCount,1);
 f.run('flipped=true;paintStudy();paintStudy()');assert.equal(f.context.speechCount,1);
 f.run('session.navigate(1);renderNewWord()');assert.equal(f.context.speechCount,2);
 f.run('autoSpeak=false;session.navigate(-1);renderNewWord()');assert.equal(f.context.speechCount,2);
});
test('listening writing conceals answers before grading and plays even with card auto-play off',()=>{
 const f=appFixture('listenWrite');f.run('autoSpeak=false;renderNewWord()');assert.equal(f.context.speechCount,1);assert.equal(f.$('spelling-word').textContent,'♫');assert.equal(f.$('spelling-meaning').textContent,'listenReplayHint');assert.equal(f.$('preview-text').textContent,'—');assert.equal(f.$('hide-word').hidden,true);
 f.$('answer').value='ね';f.run('paintAnswerPreview()');assert.equal(f.$('preview-text').textContent,'ね');
 f.run("checked=true;feedbackKey='incorrect';paintStudy()");assert.equal(f.$('preview-text').textContent,'ねこ');assert.equal(f.$('answer-preview').dataset.state,'correction');
});
test('reviewed flashcards show their grade, prevent double scoring and leave arrows enabled',()=>{
 const f=appFixture('cards');f.run('renderNewWord();session.grade(true);renderNewWord();session.navigate(-1);renderNewWord()');
 assert.equal(f.$('known').disabled,true);assert.equal(f.$('unknown').disabled,true);
 assert.equal(f.$('card-review-state').hidden,false);assert.equal(f.$('card-review-state').textContent,'reviewedKnown');
 assert.equal(f.$('previous-card').disabled,false);assert.equal(f.$('next-card').disabled,false);
 f.run('session.navigate(1);renderNewWord()');assert.equal(f.$('known').disabled,false);assert.equal(f.$('unknown').disabled,false);assert.equal(f.$('card-review-state').hidden,true);
});
test('katakana spelling shows English alone, previews typing and reveals correction after checking',()=>{
 const f=appFixture('katakana'),word=require('../japanese/vocabulary.js').words.find(w=>w.kana==='コーヒー');
 f.context.session=new core.Session([word],()=>.5,false);f.run('renderNewWord()');
 assert.equal(f.$('spelling-word').textContent,'coffee');assert.equal(f.$('spelling-meaning').textContent,'');assert.equal(f.$('prompt-label').textContent,'katakanaPrompt');
 assert.equal(f.$('hide-word').hidden,true);assert.equal(f.$('card-stage').hidden,true);assert.equal(f.$('answer-preview').hidden,false);assert.equal(f.$('preview-text').textContent,'—');assert.equal(f.context.speechCount,0);
 f.$('answer').value='コヒ';f.run('paintAnswerPreview()');assert.equal(f.$('preview-text').textContent,'コヒ');
 f.run("checked=true;feedbackKey='incorrect';paintStudy()");assert.equal(f.$('preview-text').textContent,'コーヒー');assert.equal(f.$('answer-preview').dataset.state,'correction');
});
