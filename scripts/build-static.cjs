const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const output=path.join(root,'dist');
const files=['index.html','japanese.html','_redirects','japanese/style.css','japanese/vocabulary.js','japanese/core.js','japanese/speech.js','japanese/i18n.js','japanese/favorites.js','japanese/config.js','japanese/app.js','japanese/listening-extra.js','japanese/listening-more.js','japanese/grammar.js','japanese/navigation-language.js'];
files.push('japanese/word-audio.js');
fs.mkdirSync(output,{recursive:true});
for(const file of files){const target=path.join(output,file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(path.join(root,file),target);}
const audioFiles=new Set();
for(const pack of fs.readdirSync(path.join(root,'japanese/audio-data')).filter(name=>/^pack-\d+\.json$/.test(name))){
  for(const [name,base64] of Object.entries(JSON.parse(fs.readFileSync(path.join(root,'japanese/audio-data',pack),'utf8')))){
    if(!/^[a-z0-9]+(?:-[a-z0-9]+)+\.mp3$/.test(name)||audioFiles.has(name))throw Error('Invalid or duplicate audio entry: '+name);
    const target=path.join(output,'japanese/audio',name);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,Buffer.from(base64,'base64'));audioFiles.add(name);
  }
}
for(const clip of Object.values(require('../japanese/word-audio.js').clips))if(!audioFiles.has(path.basename(clip.file)))throw Error('Missing audio: '+clip.file);
console.log(`Prepared ${files.length+audioFiles.size} website assets in dist/`);