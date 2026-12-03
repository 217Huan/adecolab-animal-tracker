"""Generate static Japanese word audio with official VOICEVOX CORE 0.17.1.

Run with a project-local Python environment containing voicevox_core.
Requires the official 0.vvm, CPU ONNX runtime and Open JTalk dictionary in
tmp/voicevox; nothing in that directory is published. Audio credit is
VOICEVOX:四国めたん (normal, style 2). See japanese/WORD_AUDIO_SOURCES.md.
"""
import io
import json
import re
import subprocess
import wave
from pathlib import Path
from voicevox_core.blocking import Onnxruntime, OpenJtalk, Synthesizer, VoiceModelFile

ROOT = Path(__file__).resolve().parent.parent
TOOLS = ROOT / 'tmp/voicevox'
OUTPUT = ROOT / 'japanese/audio'
FFMPEG = Path('C:/Program Files/ffmpeg/bin/ffmpeg.exe')


def plain(text):
    return re.sub(r'[〜~]', '', text).replace('／', '、').replace('/', '、')


def reading_key(text):
    hira = ''.join(chr(ord(c)-0x60) if 'ァ' <= c <= 'ヶ' else c for c in text)
    vowels = {c: v for chars, v in [('あかがさざただなはばぱまやらわぁゃ', 'あ'),
              ('いきぎしじちぢにひびぴみりぃ', 'い'), ('うくぐすずつづぬふぶぷむゆるゔぅゅ', 'う'),
              ('えけげせぜてでねへべぺめれぇ', 'え'), ('おこごそぞとどのほぼぽもよろをぉょ', 'お')] for c in chars}
    result = ''
    last = ''
    for c in hira:
        if not ('ぁ' <= c <= 'ゖ' or c == 'ー'):
            continue
        if c == 'ー':
            result += last
            continue
        if c == 'う' and last == 'お':
            c = 'お'
        if c == 'い' and last == 'え':
            c = 'え'
        result += c
        last = vowels.get(c, '')
    return result


def main():
    words = json.loads((ROOT / 'tmp/vocabulary-audio-input.json').read_text(encoding='utf-8-sig'))
    OUTPUT.mkdir(parents=True, exist_ok=True)
    ort = Onnxruntime.load_once(filename=str(next(TOOLS.rglob('voicevox_onnxruntime.dll'))))
    synth = Synthesizer(ort, OpenJtalk(str(TOOLS / 'open_jtalk_dic_utf_8-1.11')),
                        acceleration_mode='CPU', cpu_num_threads=2)
    with VoiceModelFile.open(str(TOOLS / '0.vvm')) as model:
        synth.load_voice_model(model)
    cache_file=ROOT / 'tmp/existing-word-audio.json'
    existing=json.loads(cache_file.read_text(encoding='utf-8-sig'))['clips'] if cache_file.exists() else {}
    log_file=TOOLS / 'generation.json'
    records=json.loads(log_file.read_text(encoding='utf-8')) if existing and log_file.exists() else []
    clips, reused = {}, {}
    for index, word in enumerate(words):
        kana = plain(word['kana'])
        text = kana if '〜' in word['kana'] else plain(word['written'])
        key = (text, kana)
        if word['id'] in existing and (ROOT / existing[word['id']]['file']).exists():
            clips[word['id']]=reused[key]=existing[word['id']]
            continue
        if key in reused:
            clips[word['id']] = reused[key]
            continue
        query = synth.create_audio_query(text, 2)
        original = query.kana
        # Isolated written forms can have another dictionary reading (e.g. counters).
        if reading_key(query.kana) != reading_key(kana):
            text = kana
            query = synth.create_audio_query(kana, 2)
        query.pre_phoneme_length = .08
        query.post_phoneme_length = .12
        audio = synth.synthesis(query, 2)
        with wave.open(io.BytesIO(audio)) as wav:
            duration = wav.getnframes() / wav.getframerate()
        filename = word['id'] + '.mp3'
        result = subprocess.run([str(FFMPEG), '-hide_banner', '-loglevel', 'error', '-y',
                                 '-i', 'pipe:0', '-codec:a', 'libmp3lame', '-b:a', '48k',
                                 '-ar', '24000', '-map_metadata', '-1', str(OUTPUT / filename)],
                                input=audio, capture_output=True, check=True)
        clip = {'file': 'japanese/audio/' + filename, 'duration': round(duration, 4)}
        clips[word['id']] = reused[key] = clip
        records.append({'id': word['id'], 'text': text, 'kana': word['kana'],
                        'originalReading': original, 'reading': query.kana, **clip})
        if (index+1) % 25 == 0:
            print(f'{index+1}/{len(words)} words generated', flush=True)
    data = {'credit': 'VOICEVOX:四国めたん', 'style': 2, 'version': '0.17.1', 'clips': clips}
    (ROOT / 'japanese/word-audio.js').write_text(
        '(function(root){const data=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) +
        ";if(typeof module!=='undefined')module.exports=data;else root.JapaneseWordAudio=data;})(globalThis);\n",
        encoding='utf-8')
    (ROOT / 'tmp/voicevox/generation.json').write_text(json.dumps(records, ensure_ascii=False, indent=2), encoding='utf-8')
    import base64
    packs = ROOT / 'japanese/audio-data'
    packs.mkdir(parents=True, exist_ok=True)
    paths = sorted({clip['file'] for clip in clips.values()})
    for start in range(0, len(paths), 8):
        content = {Path(p).name: base64.b64encode((ROOT / p).read_bytes()).decode('ascii') for p in paths[start:start+8]}
        (packs / f'pack-{start//8+1:02d}.json').write_text(json.dumps(content, separators=(',', ':')), encoding='utf-8')
    print(f'Complete: {len(words)} entries, {len(records)} unique MP3s', flush=True)


if __name__ == '__main__':
    main()