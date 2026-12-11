# Japanese word audio

The default word pronunciation is pre-generated neural speech, not live device
speech synthesis or a recording of a human teacher. There are no paid speech API
calls, accounts or keys. The MP3s are ordinary static website assets on the same
hosting as the existing site. Device Japanese voices remain an optional choice.

Credit: **VOICEVOX:四国めたん** (normal style, ID 2).

- Official software: https://voicevox.hiroshiba.jp/
- Core version 0.17.1: https://github.com/VOICEVOX/voicevox_core/releases/tag/0.17.1
- Official voice model 0.17.1, 0.vvm: https://github.com/VOICEVOX/voicevox_vvm/releases/tag/0.17.1
- Software terms: https://voicevox.hiroshiba.jp/term/
- Voice library terms: https://zunko.jp/con_ongen_kiyaku.html
- Terms reviewed 2026-11-28. The educational vocabulary use is free with credit.
  Anyone reusing these files must also comply with the software and voice library
  terms and include the required credit. No character illustrations are used.

The 2026-12-02 expansion covers the 58 supplementary calendar/direction entries
as well as the original 442 words. Seven weekday clips are reused, resulting in
500 word-ID mappings and 483 unique MP3s. Supplementary readings use the same
voice, attribution, speed controls and no-fee playback as the original entries.

The front/back addition extends the direction topic to 10 entries, with 502
word-ID mappings and 485 unique MP3s. The new まえ and うしろ clips use the
same VOICEVOX voice and are packaged in audio-data/pack-62.json.

Generation uses the official CPU runtime and Open JTalk dictionary, with two CPU
threads. Source text comes from the existing Lessons 1–8 vocabulary bank. Written
forms provide dictionary context when their reading matches the listed kana;
otherwise the listed kana is used. Suffix markers are not spoken. Entries with
identical written text and reading share one file. The manifest maps every word ID
to its file and measured PCM duration. Output is mono MP3 at 24 kHz / 48 kbps.
Source MP3s are stored as base64 JSON packs in `audio-data/` for repository
transport. The static build decodes them to separate MP3 files; browsers do not
download the packs or load the entire audio collection at once.

Reproduction script: `scripts/generate-word-audio.py`. Model, dictionary, Python
environment, temporary WAVs and generation logs are kept in ignored `tmp/` and
are not distributed with the website. The browser downloads only the selected
word's small MP3. Playback preserves pitch when changing speed. New card playback
cancels the preceding clip; repainting or flipping does not repeat it. Loading
failures are shown rather than silently switching to an older device voice.
