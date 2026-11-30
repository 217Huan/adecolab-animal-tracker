const {test}=require('node:test'),assert=require('node:assert/strict');
const {isCorrect,normalize,teForm}=require('../japanese/core.js');
const {words}=require('../japanese/vocabulary.js');
test('spelling ignores incidental punctuation and spaces while retaining character order',()=>{
 const word=words.find(w=>w.kana==='かわいい');
 for(const answer of ['かわいい。','「かわいい！」','か わ、い い？','　かわいい，.！\n'])assert.ok(isCorrect(word,answer),answer);
 for(const answer of ['かわい','かわいあ','いかわい','かわいいね','、。！　',''])assert.ok(!isCorrect(word,answer),answer);
});
test('suffix markers and punctuation variants never affect spelling grades',()=>{
 const word=words.find(w=>w.kana==='〜ど');assert.ok(word);
 for(const answer of ['ど','〜ど','～ど','~ ど','〜 ど。','「ど！」','(ど)','ど…'])assert.ok(isCorrect(word,answer),answer);
 for(const suffix of words.filter(w=>w.kana.includes('〜')))assert.ok(isCorrect(suffix,suffix.kana.replaceAll('〜','')),suffix.kana);
 for(const answer of ['と','どど','〜~！　',''])assert.ok(!isCorrect(word,answer),answer);
});

test('long vowels, small kana, voicing and character order remain significant',()=>{
 assert.notEqual(normalize('コーヒー'),normalize('コヒ'));
 assert.notEqual(normalize('がっこう'),normalize('がつこう'));
 assert.notEqual(normalize('かき'),normalize('かぎ'));
 assert.equal(normalize('〜さん'),normalize('さん'));
 const verb=words.find(w=>w.kana==='たべる');assert.equal(normalize('た、べて。'),teForm(verb));assert.notEqual(normalize('べたて。'),teForm(verb));
});
