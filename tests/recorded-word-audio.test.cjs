const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {RecordedWordSpeaker}=require('../japanese/speech.js');
function fixture(){
 const instances=[],states=[],deviceCalls=[];
 class Audio{constructor(src){this.src=src;instances.push(this);}play(){return Promise.resolve();}pause(){this.paused=true;}removeAttribute(){this.src='';}load(){}}
 const device={stop(){},setVoice(uri){deviceCalls.push(['voice',uri]);},speak(text,rate){deviceCalls.push(['speak',text,rate]);}};
 return {speaker:new RecordedWordSpeaker(Audio,{'1-1':{file:'japanese/audio/1-1.mp3'}},device,s=>states.push(s)),instances,states,deviceCalls};
}
test('recorded audio is the default, uses the selected rate and cancels the old word',()=>{
 const f=fixture(),w={id:'1-1',kana:'だいがく'};f.speaker.speakWord(w,.75);const first=f.instances[0];assert.equal(first.src,'japanese/audio/1-1.mp3');assert.equal(first.playbackRate,.75);assert.equal(first.preservesPitch,true);assert.equal(f.deviceCalls.length,0);
 f.speaker.speakWord(w,1);assert.equal(first.paused,true);first.onerror();assert.notEqual(f.states.at(-1),'recordingError');f.instances[1].onplaying();assert.equal(f.states.at(-1),'speechPlaying');f.instances[1].onended();assert.equal(f.states.at(-1),'');
});
test('recording failures never silently revert to mechanical speech; device voices are opt-in',()=>{
 const f=fixture(),w={id:'1-1',kana:'だいがく'};f.speaker.speakWord(w);f.instances[0].onerror();assert.equal(f.states.at(-1),'recordingError');assert.equal(f.deviceCalls.length,0);
 f.speaker.setVoice('Google 日本語');f.speaker.speakWord(w,.75);assert.deepEqual(f.deviceCalls.at(-1),['speak','だいがく',.75]);
 f.speaker.setVoice('');f.speaker.speakWord(w);assert.equal(f.instances.length,2);
});
test('every vocabulary entry has a nonempty local MP3 with a measured duration and voice credit',()=>{
 const v=require('../japanese/vocabulary.js'),words=[...v.words,...v.specialWords],data=require('../japanese/word-audio.js');assert.equal(Object.keys(data.clips).length,words.length);assert.equal(data.credit,'VOICEVOX:四国めたん');
 const audio=new Map();for(const name of fs.readdirSync('japanese/audio-data'))for(const [file,base64] of Object.entries(JSON.parse(fs.readFileSync('japanese/audio-data/'+name,'utf8'))))audio.set(file,Buffer.from(base64,'base64'));
 for(const word of words){const clip=data.clips[word.id];assert.ok(clip,word.id);assert.match(clip.file,/^japanese\/audio\/[a-z0-9]+(?:-[a-z0-9]+)+\.mp3$/);assert.ok(clip.duration>.15&&clip.duration<12,word.id);const bytes=audio.get(clip.file.split('/').pop());assert.ok(bytes&&bytes.length>500);assert.ok(bytes.subarray(0,3).toString()==='ID3'||bytes[0]===255);}
});