# Supplementary word groups

The original 442 vocabulary-table entries from GENKI Lessons 1–8 are unchanged.
Four supplementary groups add 60 entries: 12 month names, 31 calendar dates,
7 weekdays (Monday–Sunday), and 10 position/compass nouns (up, down, left, right,
east, south, west, north, in front of, behind). These are separate from the All lessons filter and can
be combined with lesson selections through the existing custom-set builder.

Main readings use kana; romaji follows the existing vocabulary converter.
Month names 4, 7 and 9 and notable date readings carry a reminder badge. Dates
mean days of the month, not durations; 1st is ついたち, not いちにち. Quiz prompts
never display the kana reading before grading. Supplementary spelling answers
require the kana reading rather than copying numbers such as 4月 or 20日.
English listening choices come
from the same topic to make the options relevant.

Sources checked 2026-12-02 (facts transcribed; no PDF scans are distributed):

- Japan Foundation month chart, p.11:
  https://ba.jpf.go.jp/wp-content/uploads/2022/03/Akiko2_bunpoo382002.pdf
- Agency for Cultural Affairs / MEXT, months and dates, appendix 1:
  https://www.bunka.go.jp/seisaku/kokugo_nihongo/kyoiku/seikatsusha/h25_nihongo_program_a/pdf/a_8.pdf
- Mie Prefecture Japanese-learning materials, month/date chart:
  https://www.pref.mie.lg.jp/common/content/001028283.pdf
- Weekday readings also appear in the existing GENKI vocabulary bank.

Every supplementary word has pre-generated VOICEVOX:四国めたん audio, using the
same free generation process and terms as WORD_AUDIO_SOURCES.md. Identical
weekday recordings are reused from the original audio collection.

Supplementary IDs use reserved ranges 8-1001–8-1012 (months), 8-1101–8-1131
(dates), 8-1201–8-1207 (weekdays), and 8-1301–8-1310 (directions). These IDs
are storage keys, not lesson assignments. They preserve compatibility with the
existing favorites database; actual topic membership is stored in specialGroup,
and lesson is null. Existing word IDs, account rows and security rules are not
changed. Future vocabulary additions must leave these reserved ranges intact.
