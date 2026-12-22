(function(root){
  const pairs={
    pageTitle:['日语学习 · AdecoLab','Japanese Study · AdecoLab'],tracker:['动物轨迹与热力图 ↗','Animal tracker & heatmap ↗'],
    headline:['每天多记住一点。','A few more words, every day.'],intro:['按单元开始，用卡片熟悉词汇，再用拼写巩固。不会的词，下一轮继续。','Pick a lesson, explore flashcards, then practice spelling. Missed words return in the next round.'],
    folders:['词汇文件夹','Vocabulary folders'],folderHelp:['选择「全部单元」与一种词性，即可跨单元复习。','Choose All lessons and a word type to practice across lessons.'],allLessons:['全部单元','All lessons'],lesson:['第 {n} 单元','Lesson {n}'],wordCount:['{n} 个词条','{n} entries'],total:['12 个单元 · {n} 个词条','12 lessons · {n} entries'],
    settings:['练习设置','Practice settings'],pos:['词性','Word type'],allTypes:['全部词性','All word types'],noun:['名词','Nouns'],verb:['动词','Verbs'],adjective:['形容词','Adjectives'],other:['其他 / 表达','Other / expressions'],subtype:['细分类','Category'],allCategories:['全部分类','All categories'],mode:['学习模式','Practice mode'],cards:['翻转卡片','Flashcards'],spelling:['拼写练习','Spelling'],front:['卡片正面','Card front'],english:['英文释义','English meaning'],japanese:['日语词汇','Japanese word'],prompt:['拼写提示','Spelling prompt'],copy:['日语词汇（看词后默写）','Japanese (look, then recall)'],recall:['英文释义（回忆日语）','English (recall Japanese)'],start:['开始 / 重新开始','Start / restart'],
    choose:['选择文件夹和模式，然后开始。更改设置会重新开始本次练习。','Choose a folder and mode, then start. Changing settings restarts this practice.'],running:['本次练习进行中。不会或写错的词会进入下一轮。','Practice in progress. Unknown or misspelled words repeat next round.'],study:['学习区','Study area'],ready:['准备开始','Ready'],waiting:['等待开始','Not started'],mastery:['已掌握 {n} / {total}','Mastered {n} / {total}'],progress:['本次掌握进度','Mastery this session'],welcomeTitle:['选好范围，就从第一张开始。','Choose your words. Start with one.'],welcomeText:['每轮只重复「不知道」或拼写错误的词，直到这一组全部掌握。','Each round repeats only unknown or misspelled words, until you master this set.'],round:['第 {n} 轮','Round {n}'],position:['本轮 {n} / {total} · 待重练 {missed}','This round: {n} / {total} · To repeat: {missed}'],flip:['点击卡片翻面 ↻','Select the card to flip ↻'],flipLabel:['{text}。点击翻面','{text}. Select to flip'],unknown:['不知道 · 再练一次','Not yet · practice again'],known:['知道 · 已掌握','Got it · mastered'],look:['先看日语，再隐藏提示默写','Look at the word, then hide it and write it'],fromEnglish:['根据英文写出日语','Write the Japanese word for this meaning'],hide:['隐藏日语提示','Hide Japanese hint'],show:['显示日语提示','Show Japanese hint'],answer:['输入日语答案','Your Japanese answer'],placeholder:['日语假名或汉字','Japanese kana or kanji'],check:['检查答案','Check answer'],inputHelp:['可使用设备的日语键盘或手写输入法。接受列明的假名 / 汉字；な形容词可带「な」。后缀的「〜」可省略。','Use a Japanese keyboard or your device’s handwriting input. Listed kana / kanji are accepted; na-adjectives may include な. The suffix marker 〜 is optional.'],enterAnswer:['请先输入日语答案。','Enter a Japanese answer first.'],correct:['✓ 正确！','✓ Correct!'],incorrect:['再记一次：{word}（{reading}） · {meaning}。下一轮会再次出现。','Review: {word} ({reading}) · {meaning}. This word will return next round.'],next:['下一词 →','Next word →'],done:['本次完成','Session complete'],completeTitle:['这一组，全部掌握。','You mastered this set.'],completeText:['{total} 个词条已全部通过，共练习 {round} 轮。','You passed all {total} entries in {round} round(s).'],again:['再练一遍','Practice again'],empty:['当前范围没有词汇。试试其他分类，或先收藏一些单词。','No words in this selection. Try another category or save some favorites first.'],list:['查看所选词汇','Browse selected words'],reading:['读音','Reading'],scope:['范围：第 1–12 单元 Vocabulary 词汇表，含第 1 单元 Additional Vocabulary。搭配括号简化为独立词条；不包含后续单元、课后阅读及独立 Useful Expressions 栏目。','Scope: Lessons 1–12 Vocabulary tables, including Lesson 1 Additional Vocabulary. Usage notes are simplified into entries. Later lessons, reading sections and separate Useful Expressions pages are excluded.'],enableJS:['请启用 JavaScript 后使用词汇学习功能。','Enable JavaScript to use Japanese study.'],
    favorites:['我的收藏','My favorites'],onlyFavorites:['只练收藏词','Favorites only'],save:['☆ 收藏单词','☆ Save word'],saved:['★ 已收藏','★ Saved'],saveLabel:['收藏：{word}','Save: {word}'],removeLabel:['取消收藏：{word}','Unsave: {word}'],favoriteHelp:['可在卡片或词表中收藏。练习中的词组保持不变，重新开始后应用新的收藏范围。','Save words on a card or in the word list. An active practice set stays unchanged; restart to apply changes to favorites.'],guest:['访客 · 收藏保存在此浏览器','Guest · favorites saved in this browser'],signedIn:['已登录：{email} · 收藏云端同步','Signed in: {email} · cloud favorites'],loading:['正在载入个人收藏…','Loading your favorites…'],saving:['正在保存…','Saving…'],saveError:['保存失败，收藏未更改。请检查网络或浏览器存储后重试。','Could not save. Favorites were not changed. Check your connection or browser storage and try again.'],loadError:['个人收藏载入失败。请重试；当前不会显示其他账号的收藏。','Could not load your favorites. Retry to load this account’s collection.'],retry:['重试同步','Retry sync'],
    account:['个人账号','Your account'],email:['邮箱','Email'],password:['密码（至少 8 位）','Password (at least 8 characters)'],login:['登录','Sign in'],signup:['注册','Create account'],logout:['退出登录','Sign out'],forgot:['忘记密码','Reset password'],updatePassword:['设置新密码','Set new password'],accountHelp:['注册后请查收确认邮件。登录后每个账号单独保存收藏；访客收藏不会自动并入账号。','After signing up, check your confirmation email. Each account has its own favorites; guest favorites are kept separate.'],notConfigured:['账号服务尚未启用。你仍可使用访客收藏和收藏练习。','Accounts are not enabled yet. Guest favorites and favorites practice are available.'],connecting:['正在连接账号服务…','Connecting to account service…'],authUnavailable:['账号服务连接失败。请检查网络后重试。','Could not connect to accounts. Check your connection and retry.'],authError:['操作未完成。请检查邮箱、密码、邮件确认状态和网络后重试。','Could not complete the request. Check your email, password, email confirmation and connection, then retry.'],confirmEmail:['注册请求已提交，请查收确认邮件后登录。','Sign-up request submitted. Check your email to confirm your account, then sign in.'],resetSent:['若该邮箱已注册，你将收到重置密码邮件。','If an account exists for that email, you will receive a password reset message.'],passwordUpdated:['密码已更新。','Password updated.'],working:['正在处理…','Working…'],recovery:['请在密码框中输入新密码，再点击「设置新密码」。','Enter a new password below, then select Set new password.']
  };
  pairs.teMode=['动词て形练习','Verb te-form'];
  pairs.katakanaMode=['片假名拼写','Katakana spelling'];
  pairs.katakanaPrompt=['根据英文写出片假名单词','Write the katakana word for this meaning'];
  pairs.katakanaPlaceholder=['输入片假名答案','Enter the word in katakana'];
  pairs.katakanaHelp=['只抽查所选范围内的片假名单词，给出英文释义。可选择全部单元、单个单元、收藏词或自定义词组；答错的词会在下一轮重练。','Practice only katakana words in your selection, using English meanings. Choose all lessons, a lesson, favorites or a custom set. Missed words repeat next round.'];
  pairs.katakanaInputHelp=['请用片假名拼写。忽略空格和标点，但长音「ー」、小假名和字符顺序必须正确。','Write in katakana. Spaces and punctuation are ignored; long vowels (ー), small kana and character order must be correct.'];
  pairs.vocabularyTitle=['完整词表','Full vocabulary'];
  pairs.vocabularyHelp=['选择单元或专题，直接查看全部词汇。点击收藏按钮即可添加或取消收藏；这里不受练习设置影响。','Choose a lesson or topic to see every word. Save or unsave words directly; practice settings do not filter this list.'];
  pairs.favoritesManageHelp=['选择要查看的词性，再按单元或词性分组。点击「取消收藏」即可移除，登录后的修改会同步到个人账号。','Choose which word type to show, then group by lesson or word type. Select Remove favorite to remove a word. Changes sync to your account when signed in.'];
  pairs.favoritesFilter=['筛选词性','Show word type'];
  pairs.favoritesShown=['显示 {n} / {total} 个收藏词','Showing {n} of {total} saved words'];
  pairs.favoritesFilterEmpty=['当前词性没有收藏词，请选择其他词性或「全部词性」。','No saved words match this word type. Choose another type or All word types.'];
  pairs.favoritesSort=['收藏排列方式','Group favorites by'];
  pairs.favoritesByLesson=['按照单元 / 专题','Lesson / topic'];
  pairs.favoritesByPos=['按照词性','Word type'];
  pairs.favoritesEmpty=['还没有收藏单词。在卡片或词汇列表中点击星标，即可在这里查看。','No saved words yet. Select the star on a flashcard or in the word list to add favorites here.'];
  pairs.unfavorite=['取消收藏','Remove favorite'];
  pairs.specialFolders=['专题词汇','Special word groups'];
  pairs.specialMonths=['月份读法','Months'];
  pairs.specialDates=['日期读法','Calendar dates'];
  pairs.specialWeekdays=['星期读法','Weekdays'];
  pairs.specialDirections=['上下左右前后 · 东南西北','Position & compass directions'];
  pairs.specialReading=['重点读法','Reading to remember'];
  pairs.monthsNote=['月份专题：1–12月。特别留意4、7、9月的读法；这里练习的是月份名称，不是持续几个月。','Months 1–12. Pay special attention to months 4, 7 and 9. These are calendar month names, not durations.'];
  pairs.datesNote=['日期专题：1–31日。重点记忆1–10、14、20、24日，并留意7、9相关的读法。这里表示几号，不是持续几天。','Calendar dates 1–31. Focus on days 1–10, 14, 20 and 24, and readings involving 7 and 9. These mean dates of the month, not durations in days.'];
  pairs.weekdaysNote=['星期专题：周一至周日，可按列表顺序学习，也可打乱抽测。','Monday through Sunday. Study in list order or shuffle for a quiz.'];
  pairs.directionsNote=['方位专题：上、下、左、右、前、后，以及东、南、西、北。这里练习位置和方向的名词读法。','Up, down, left, right, in front of, behind, east, south, west and north. Practice the noun readings for positions and directions.'];
  pairs.listenWrite=['听音写日语','Listen & write Japanese'];
  pairs.listenMeaning=['听音选英文释义','Listen & choose English'];
  pairs.listenWritePrompt=['听发音，写出日语词汇','Listen and write the Japanese word'];
  pairs.listenMeaningPrompt=['听发音，选择英文意思','Listen and choose the English meaning'];
  pairs.listenReplayHint=['每轮随机出题 · 可重复播放，答题后显示词汇','Shuffled each round · Replay as needed; the word appears after you answer'];
  pairs.wordReplay=['♫ 播放日语发音','♫ Play Japanese pronunciation'];
  pairs.autoSpeak=['换卡自动发音','Auto-play on card change'];
  pairs.voiceChoice=['日语声线','Japanese voice'];
  pairs.automaticVoice=['自动选择','Automatic'];
  pairs.recordedVoice=['免费日语音频 · 四国めたん','Free Japanese audio · Shikoku Metan'];
  pairs.speechNote=['默认播放预先生成的日语音频，无需付费账号。也可切换到设备声线。','Plays pre-generated Japanese audio by default, with no paid account needed. Device voices are also available.'];
  pairs.recordingError=['单词音频未能播放，请点击播放重试、检查网络，或切换到设备声线。','Word audio could not play. Select Play to retry, check your connection, or choose a device voice.'];
  pairs.speechUnsupported=['此浏览器不支持朗读，请使用支持语音播放的浏览器。','Speech is unavailable in this browser. Try a browser with speech support.'];
  pairs.speechLoading=['正在载入日语语音…','Loading Japanese voice…'];
  pairs.speechMissing=['未找到日语语音。请在设备语音设置中安装日语语音，刷新后重试。','No Japanese voice found. Install a Japanese voice in your device’s speech settings, then reload.'];
  pairs.speechError=['发音未能播放，请点击播放按钮重试，并检查设备音量和日语语音设置。','Could not play pronunciation. Select Play to retry and check your volume and Japanese voice settings.'];
  pairs.speechPlaying=['正在播放日语…','Playing Japanese…'];
  pairs.verbTypeMode=['动词分类选择题','Verb type quiz'];
  pairs.tePrompt=['写出这个动词的て形','Write the te-form of this verb'];
  pairs.typePrompt=['选择动词类别','Choose the verb type'];
  pairs.verbReview=['正确答案：{word}。下一轮再练。','Correct answer: {word}. Try again next round.'];
  pairs.addGroup=['＋ 将当前范围加入自选词表','＋ Add current selection to custom set'];
  pairs.useGroups=['使用自选词表','Use custom set'];
  pairs.groupHelp=['选择左侧单元及练习设置中的词性／分类，点击加入；可合并多组词汇。勾选后使用合并词表，抽测顺序仍可选随机。词表仅保留在本次页面中。','Choose a lesson and word type/category, then add it. Combine multiple groups and enable the custom set to study them together. Choose Shuffle in settings for random order. This set lasts for this page session.'];
  pairs.customTitle=['自选词表','Custom study set'];
  pairs.removeGroup=['移除这组词汇','Remove this group'];
  pairs.liveAnswer=['你的答案 · 实时预览','Your answer · live preview'];
  pairs.correctAnswer=['正确答案','Correct answer'];
  pairs.lightMode=['浅色模式','Light mode'];
  pairs.darkMode=['深色模式','Dark mode'];
  pairs.listeningTitle=['♫ 听力练习','♫ Listening practice'];
  pairs.listeningIntro=['43段多人情景对话：自我介绍、点餐、住房、休息日、邀约、交通、购物与旅行等。每段约16–81秒。以 GENKI 第1–8单元水平为基础，部分材料含拓展表达。录音来自《いろどり》，并非 GENKI 原音；日语字幕使用假名。','43 multi-turn conversations on introductions, food, housing, days off, invitations, transport, shopping and travel. About 16–81 seconds each. Built around a GENKI Lessons 1–8 foundation, with some additional expressions. Recordings are from Irodori, not GENKI; Japanese transcripts use kana.'];
  pairs.listeningScriptSource=['官方课文脚本','Official lesson script'];
  pairs.listeningClip=['选择音频','Choose a clip'];
  pairs.listeningSpeed=['播放速度','Playback speed'];
  pairs.listeningReplay=['↻ 从头重播','↻ Replay from start'];
  pairs.listeningSubtitles=['显示日语字幕和翻译','Show Japanese transcript and translation'];
  pairs.listeningTip=['先隐藏字幕听一遍，再打开核对，最后跟读。字幕展示整段对话，不逐字滚动。','Listen first with the transcript hidden, reveal it to check, then shadow the speakers. The transcript shows the full conversation, without word-by-word highlighting.'];
  pairs.listeningError=['音频暂时无法播放，请检查网络，或使用下方官方来源链接。','Audio could not play. Check your connection or open the official source below.'];
  pairs.listeningSource=['官方音频与课文','Official audio and lesson'];
  pairs.listeningTerms=['使用说明','Usage guidelines'];
  pairs.grammarTitle=['▤ 语法','▤ Grammar'];
  pairs.grammarIntro=['按课本第1–8单元的53个编号语法点整理。点击单元，再展开句型。说明为本站重新整理，例句为自编；不包含后续单元及独立表达笔记。N表示名词，V表示动词。','Study notes for the 53 numbered grammar points in GENKI I Lessons 1–8. Choose a lesson and expand a topic. Explanations are independently summarized and examples are original. Later lessons and separate Expression Notes are excluded. N means noun; V means verb.'];
  pairs.grammarSource=['本单元语法章节起始页：课本 p.{page} · 所提供PDF第 {pdf} 页（从1计数）。可按同名编号回查原文。','Grammar section begins at textbook p.{page} · page {pdf} in your supplied PDF (counting from 1). Match the numbered topic to consult the textbook.'];
  pairs.order=['抽测顺序','Study order'];
  pairs.randomOrder=['随机打乱','Shuffle'];
  pairs.listOrder=['按词汇列表顺序','Word list order'];
  pairs.reading=['读音（罗马字）','Pronunciation (romaji)'];
  pairs.start=['开始学习 ↗','Start studying ↗'];
  pairs.flip=['点击翻面 ↻','Click to flip ↻'];
  pairs.previousCard=['浏览上一张卡片','Browse previous card'];
  pairs.nextCard=['浏览下一张卡片','Browse next card'];
  pairs.browseHint=['左右浏览本轮卡片 · 已评分卡片可回看，不重复计分','Browse this round · graded cards stay available without counting twice'];
  pairs.reviewedKnown=['本轮已标记「知道」，可回看，不重复计分。','Already marked Got it this round. Review without counting twice.'];
  pairs.reviewedUnknown=['本轮已标记「不知道」，可回看，下一轮会再练。','Already marked Not yet this round. Review now; this word repeats next round.'];
  pairs.placeholder=['输入平假名或片假名','Enter hiragana or katakana'];
  pairs.inputHelp=['请用平假名或片假名拼写，可使用日语键盘或设备的手写输入法。な形容词可带「な」；后缀的「〜」可省略。罗马字用于辅助发音。空格、标点和符号（包括 〜、～、~）不影响判分；日语字符及顺序必须正确。','Write the answer in hiragana or katakana, using a Japanese keyboard or your device’s handwriting input. Na-adjectives may include な. The suffix marker 〜 is optional. Romaji is a pronunciation aid. Spaces, punctuation and symbols (including 〜, ～ and ~) are ignored; Japanese characters and their order must still be correct.'];
  pairs.scope[0]+=' 另设月份、日期、星期及方位专题；这些补充词条不计入原单元词表。';
  pairs.scope[1]+=' Separate supplementary topics cover months, calendar dates, weekdays and directions; these entries are outside the original lesson lists.';
  pairs.scope=['范围：GENKI I 第1–12单元词汇表，含第1、11单元补充词汇。释义为学习用途精简；不包含独立阅读词表。另设月份、日期、星期及方位专题。','Scope: GENKI I Lessons 1–12 vocabulary tables, including Lessons 1 and 11 additional vocabulary. Meanings are condensed for study; separate reading vocabulary is excluded. Supplementary calendar and direction topics are available.'];
  const messages={zh:{},en:{}};for(const [key,[zh,en]] of Object.entries(pairs)){messages.zh[key]=zh;messages.en[key]=en;}
  const types={ '名词':'Noun','代词 / 疑问词':'Pronoun / question word','后缀 / 计数':'Suffix / counter','表达':'Expression','指示词 / 疑问词':'Demonstrative / question word','い形容词':'い-adjective','表达 / 后缀':'Expression / suffix','う动词':'う-verb','る动词':'る-verb','不规则动词':'Irregular verb','副词 / 表达':'Adverb / expression','代词 / 副词 / 表达':'Pronoun / adverb / expression','な形容词':'な-adjective','动词表达':'Verb expression','副词 / 表达 / 计数':'Adverb / expression / counter'};
  function t(lang,key,values={}){let result=messages[lang]?.[key]||messages.en[key]||key;for(const [k,v] of Object.entries(values))result=result.replaceAll('{'+k+'}',String(v));return result;}
  function typeName(type,lang){return lang==='en'?(types[type]||type):type;}
  const api={messages,t,typeName};if(typeof module!=='undefined')module.exports=api;else root.JapaneseI18n=api;
})(globalThis);
