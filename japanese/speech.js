(function(root){
  'use strict';
  function japaneseVoice(voices){const ja=voices.filter(v=>/^ja(?:[-_]|$)/i.test(v.lang));return ja.find(v=>/^ja[-_]jp$/i.test(v.lang))||ja[0]||null;}
  function spokenKana(text){return String(text).normalize('NFKC').replace(/[〜~]/g,'').split(/[／/]/).map(s=>s.trim()).filter(Boolean).join('、');}
  class WordSpeaker{
    constructor(synth,Utterance,onState=()=>{},timers=root){this.synth=synth;this.Utterance=Utterance;this.onState=onState;this.timers=timers;this.version=0;this.pending=null;this.timer=null;this.utterance=null;this.refresh=()=>{if(this.pending&&japaneseVoice(this.synth.getVoices())){const pending=this.pending;this.pending=null;this.clearTimer();this.say(...pending);}};synth?.addEventListener?.('voiceschanged',this.refresh);}
    clearTimer(){if(this.timer!==null)this.timers.clearTimeout(this.timer);this.timer=null;}
    stop(){this.version++;this.pending=null;this.clearTimer();this.utterance=null;this.synth?.cancel();}
    speak(text,rate=1){this.stop();if(!this.synth||!this.Utterance){this.onState('speechUnsupported');return;}const version=this.version;if(japaneseVoice(this.synth.getVoices())){this.say(text,rate,version);return;}this.pending=[text,rate,version];this.onState('speechLoading');this.timer=this.timers.setTimeout(()=>{if(version!==this.version)return;this.pending=null;this.timer=null;this.onState('speechMissing');},2000);}
    say(text,rate,version){if(version!==this.version)return;const voice=japaneseVoice(this.synth.getVoices());if(!voice){this.onState('speechMissing');return;}const utterance=new this.Utterance(spokenKana(text));utterance.voice=voice;utterance.lang='ja-JP';utterance.rate=rate;utterance.pitch=1;utterance.volume=1;this.utterance=utterance;utterance.onstart=()=>{if(version===this.version)this.onState('speechPlaying');};utterance.onend=()=>{if(version===this.version){this.utterance=null;this.onState('');}};utterance.onerror=event=>{if(version===this.version&&!['canceled','interrupted'].includes(event.error)){this.utterance=null;this.onState('speechError');}};try{this.synth.speak(utterance);}catch{this.onState('speechError');}}
  }
  const api={WordSpeaker,japaneseVoice,spokenKana};if(typeof module!=='undefined')module.exports=api;else root.JapaneseSpeech=api;
})(typeof globalThis!=='undefined'?globalThis:this);
