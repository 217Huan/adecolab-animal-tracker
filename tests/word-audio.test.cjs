const {test}=require('node:test'),assert=require('node:assert/strict');
const {WordSpeaker,japaneseVoice,spokenKana}=require('../japanese/speech.js');
const {meaningChoices,listeningCorrect,Session}=require('../japanese/core.js');
const {words}=require('../japanese/vocabulary.js');
function fixture(voices=[{lang:'en-US'},{lang:'ja-JP',name:'Japanese'}]){
 const states=[],spoken=[],events={},timers=new Map();let id=0;
 const synth={getVoices:()=>voices,cancel(){this.cancelCount=(this.cancelCount||0)+1;},speak(u){spoken.push(u);},addEventListener:(k,f)=>events[k]=f};
 const speaker=new WordSpeaker(synth,function(text){this.text=text;},s=>states.push(s),{setTimeout(fn){timers.set(++id,fn);return id;},clearTimeout:id=>timers.delete(id)});
 return {speaker,states,spoken,events,timers,synth,setVoices(v){voices=v;}};
}
test('pronunciation uses a Japanese voice, keeps long vowels, and cancels old cards',()=>{
 const f=fixture();f.speaker.speak('がっこう',.75);const first=f.spoken[0];assert.equal(first.text,'がっこう');assert.equal(first.lang,'ja-JP');assert.equal(first.voice.lang,'ja-JP');assert.equal(first.rate,.75);
 f.speaker.speak('コーヒー');assert.equal(f.spoken.length,2);first.onerror({error:'network'});assert.deepEqual(f.states,[]);
 f.spoken[1].onstart();assert.equal(f.states.at(-1),'speechPlaying');f.spoken[1].onend();assert.equal(f.states.at(-1),'');
 assert.equal(japaneseVoice([{lang:'en-US'}]),null);assert.equal(spokenKana('〜じ／〜ふん'),'じ、ふん');
});
test('automatic voice selection prefers enhanced or Google Japanese over legacy voices',()=>{
 const legacy={lang:'ja-JP',name:'Microsoft Haruka Desktop',voiceURI:'haruka'},google={lang:'ja-JP',name:'Google 日本語',voiceURI:'google'},enhanced={lang:'ja-JP',name:'Kyoko Enhanced',voiceURI:'enhanced'};
 assert.equal(japaneseVoice([legacy,google]),google);assert.equal(japaneseVoice([legacy,google,enhanced]),enhanced);
 assert.equal(japaneseVoice([legacy,google],'haruka'),legacy);assert.equal(japaneseVoice([legacy,google],'missing'),google);
 assert.equal(japaneseVoice([google,{lang:'en-US',name:'English Neural',voiceURI:'english'}],'english'),google);
 const f=fixture([legacy,google]);f.speaker.setVoice('haruka');f.speaker.speak('ねこ');assert.equal(f.spoken[0].voice,legacy);
 f.speaker.setVoice('google');f.speaker.speak('ねこ');assert.equal(f.spoken[1].voice,google);
});
test('late-loaded voices play only the latest word and leaving cancels pending speech',()=>{
 const f=fixture([]);f.speaker.speak('いぬ');f.speaker.speak('ねこ');f.setVoices([{lang:'ja-JP'}]);f.events.voiceschanged();assert.deepEqual(f.spoken.map(u=>u.text),['ねこ']);assert.equal(f.timers.size,0);
 f.setVoices([]);f.speaker.speak('いぬ');f.speaker.stop();f.setVoices([{lang:'ja-JP'}]);f.events.voiceschanged();assert.equal(f.spoken.length,1);assert.equal(f.timers.size,0);
});
test('missing or unsupported voices report an actionable state without speaking English',()=>{
 const f=fixture([{lang:'en-US'}]);f.speaker.speak('いぬ');[...f.timers.values()][0]();assert.equal(f.states.at(-1),'speechMissing');assert.equal(f.spoken.length,0);
 let state;new WordSpeaker(null,null,s=>state=s).speak('いぬ');assert.equal(state,'speechUnsupported');
});
test('meaning quizzes have one correct choice, unique English options and no homophone distractors',()=>{
 for(const w of words){const choices=meaningChoices(w,words,()=>.3);assert.equal(choices.length,4);assert.equal(new Set(choices.map(c=>c.text)).size,4);assert.equal(choices.filter(c=>c.correct).length,1);assert.equal(choices.find(c=>c.correct).text,w.english);}
 const sample=[{kana:'はし',english:'bridge'},{kana:'はし',english:'chopsticks'},{kana:'ねこ',english:'cat'}];assert.ok(!meaningChoices(sample[0],sample).some(c=>c.text==='chopsticks'));
});
test('listening spelling accepts listed homophones and punctuation without accepting reordered kana',()=>{
 const sample=[{kana:'きる',answers:['きる','着る']},{kana:'きる',answers:['きる','切る']}];
 assert.ok(listeningCorrect(sample[0],' 切る。 ',sample));assert.ok(listeningCorrect(sample[0],'き る！',sample));assert.ok(!listeningCorrect(sample[0],'るき',sample));
 const s=new Session(words.slice(0,5),()=>.3,true),order=[...s.queue];s.navigate(1);s.navigate(-1);assert.deepEqual(s.queue,order);
});
