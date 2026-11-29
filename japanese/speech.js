(function(root){
  'use strict';
  function voiceScore(voice){const name=voice.name||'';return (/neural|natural|enhanced|premium|online|高品質|拡張/i.test(name)?100:0)+(/google/i.test(name)?50:0)+(/^ja[-_]jp$/i.test(voice.lang)?10:0);}
  function japaneseVoices(voices){return voices.filter(v=>/^ja(?:[-_]|$)/i.test(v.lang)).sort((a,b)=>voiceScore(b)-voiceScore(a));}
  function japaneseVoice(voices,preferred=''){const ja=japaneseVoices(voices);return ja.find(v=>preferred&&v.voiceURI===preferred)||ja[0]||null;}
  function spokenKana(text){return String(text).normalize('NFKC').replace(/[〜~]/g,'').split(/[／/]/).map(s=>s.trim()).filter(Boolean).join('、');}
  class WordSpeaker{
    constructor(synth,Utterance,onState=()=>{},timers=root){this.synth=synth;this.Utterance=Utterance;this.onState=onState;this.timers=timers;this.version=0;this.pending=null;this.timer=null;this.utterance=null;this.refresh=()=>{if(this.pending&&japaneseVoice(this.synth.getVoices())){const pending=this.pending;this.pending=null;this.clearTimer();this.say(...pending);}};synth?.addEventListener?.('voiceschanged',this.refresh);}
    clearTimer(){if(this.timer!==null)this.timers.clearTimeout(this.timer);this.timer=null;}
    setVoice(uri){this.stop();this.voiceURI=uri;}
    stop(){this.version++;this.pending=null;this.clearTimer();this.utterance=null;this.synth?.cancel();}
    speak(text,rate=1){this.stop();if(!this.synth||!this.Utterance){this.onState('speechUnsupported');return;}const version=this.version;if(japaneseVoice(this.synth.getVoices())){this.say(text,rate,version);return;}this.pending=[text,rate,version];this.onState('speechLoading');this.timer=this.timers.setTimeout(()=>{if(version!==this.version)return;this.pending=null;this.timer=null;this.onState('speechMissing');},2000);}
    say(text,rate,version){if(version!==this.version)return;const voice=japaneseVoice(this.synth.getVoices(),this.voiceURI);if(!voice){this.onState('speechMissing');return;}const utterance=new this.Utterance(spokenKana(text));utterance.voice=voice;utterance.lang='ja-JP';utterance.rate=rate;utterance.pitch=1;utterance.volume=1;this.utterance=utterance;utterance.onstart=()=>{if(version===this.version)this.onState('speechPlaying');};utterance.onend=()=>{if(version===this.version){this.utterance=null;this.onState('');}};utterance.onerror=event=>{if(version===this.version&&!['canceled','interrupted'].includes(event.error)){this.utterance=null;this.onState('speechError');}};try{this.synth.speak(utterance);}catch{this.onState('speechError');}}
  }
  class RecordedWordSpeaker{
    constructor(AudioConstructor,clips,device,onState=()=>{}){this.AudioConstructor=AudioConstructor;this.clips=clips;this.device=device;this.onState=onState;this.voiceURI='';this.version=0;this.audio=null;}
    stop(){this.version++;if(this.audio){this.audio.pause();this.audio.removeAttribute?.('src');this.audio.load?.();this.audio=null;}this.device.stop();}
    setVoice(uri){this.stop();this.voiceURI=uri;this.device.setVoice(uri);}
    speakWord(word,rate=1){
      this.stop();if(this.voiceURI){this.device.speak(word.kana,rate);return;}
      const clip=this.clips[word.id],version=this.version;
      if(!clip||!this.AudioConstructor){this.onState('recordingError');return;}
      const audio=new this.AudioConstructor(clip.file);this.audio=audio;audio.playbackRate=rate;audio.preservesPitch=true;
      audio.onloadedmetadata=()=>{if(version===this.version)audio.playbackRate=rate;};
      audio.onplaying=()=>{if(version===this.version)this.onState('speechPlaying');};
      audio.onended=()=>{if(version===this.version)this.onState('');};
      audio.onerror=()=>{if(version===this.version)this.onState('recordingError');};
      this.onState('speechLoading');try{audio.play()?.catch(()=>{if(version===this.version)this.onState('recordingError');});}catch{if(version===this.version)this.onState('recordingError');}
    }
  }
  const api={WordSpeaker,RecordedWordSpeaker,japaneseVoice,japaneseVoices,spokenKana};if(typeof module!=='undefined')module.exports=api;else root.JapaneseSpeech=api;
})(typeof globalThis!=='undefined'?globalThis:this);
