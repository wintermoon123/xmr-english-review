window.XMR = window.XMR || {};

XMR.KNOWLEDGE_POINTS = [
  { id: 'starter-basics', name: 'Starter 课堂用语与数字星期', category: '句型', term: '4A上', tip: '课堂请求用 May I ...?；回答 Here you are.；Tuesday 之后是 Wednesday。' },
  { id: 'u1-school', name: 'U1 校园场所词汇', category: '词汇', term: '4A上', tip: 'library 图书馆，sports field 操场，hall 礼堂，art room 美术室。' },
  { id: 'u1-have-no', name: 'U1 have no = don’t have any', category: '语法', term: '4A上', tip: '三单用 has no = doesn’t have any；复数用 have no = don’t have any。' },
  { id: 'u1-suggest', name: 'U1 建议表达 Shall we...?', category: '句型', term: '4A上', tip: 'Shall we + 动词原形？；How about + 名词/动名词？用来提建议。' },
  { id: 'u2-traits', name: 'U2 同学品质形容词', category: '词汇', term: '4A上', tip: 'polite 有礼貌的，helpful 乐于助人的，interesting 有趣的，different 不同的。' },
  { id: 'u2-help', name: 'U2 help ... (do) ...', category: '语法', term: '4A上', tip: 'help sb. (to) do sth.；often/always 后接动词原形或三单形式。' },
  { id: 'u3-animals', name: 'U3 动物与家园词汇', category: '词汇', term: '4A上', tip: 'panda, monkey, elephant, polar bear, hometown, baby elephant。' },
  { id: 'u3-doing', name: 'U3 ... (doing) ...', category: '语法', term: '4A上', tip: '描述正在发生的动作：be 动词 + 动词 -ing，不能漏掉 be。' },
  { id: 'u4-birthday', name: 'U4 生日活动与食物', category: '词汇', term: '4A上', tip: 'invitation, party, activity, share a cake, letter, noodles, egg。' },
  { id: 'u4-tradition', name: 'U4 It’s a tradition to (do) ...', category: '句型', term: '4A上', tip: '表示“做某事是传统”：It’s a tradition to + 动词原形。' },
  { id: 'u5-places', name: 'U5 社区场所词汇', category: '词汇', term: '4A上', tip: 'neighbourhood, park, bakery, museum, cinema, supermarket, bridge, shop。' },
  { id: 'u5-there-be', name: 'U5 Is/Are there ...?', category: '语法', term: '4A上', tip: 'Is there + 单数？Are there + 复数？回答 Yes, there is/are. No, there isn’t/aren’t.' },
  { id: 'u6-autumn', name: 'U6 秋天与季节词汇', category: '词汇', term: '4A上', tip: 'autumn, farm, fall, leaf, fruit, fly south, apple。' },
  { id: 'u6-how', name: 'U6 How ...! 感叹句', category: '句型', term: '4A上', tip: 'How + 形容词/副词 + 主语 + 谓语！如 How lovely the days are!' },
  { id: 'u7-breakfast', name: 'U7 早餐食物词汇', category: '词汇', term: '4A上', tip: 'breakfast, bread, porridge, juice, milk, banana。' },
  { id: 'u7-frequency', name: 'U7 How often ...? 频率表达', category: '语法', term: '4A上', tip: 'How often 问频率；once/twice/three times a week 回答。' },
  { id: 'u8-honesty', name: 'U8 诚实主题词汇', category: '词汇', term: '4A上', tip: 'keep one’s word, give ... back, trust each other, tell the truth, never tell a lie。' },
  { id: 'u8-should', name: 'U8 should 提建议', category: '语法', term: '4A上', tip: 'should + 动词原形；shouldn’t 表示“不应该”。' },
  { id: 'u9-time', name: 'U9 时间表达', category: '语法', term: '4A上', tip: 'seven o’clock, half past eleven, ten to four；What time is it? It’s ...' },
  { id: 'u10-weather', name: 'U10 天气词汇与问答', category: '句型', term: '4A上', tip: 'sunny, rainy, cloudy, windy, snowy；How’s the weather? It’s ...' },
  { id: 'phonics', name: '语音：字母与字母组合', category: '语音', term: '4A上', tip: '教材 Sound 栏目：w, x, v, e, z, y, sh, ie/igh/i_e, qu。' },
  { id: 'reading', name: '阅读细节理解', category: '阅读', term: '4A上', tip: '带着问题回到原文找关键词，如 bamboo school、polar bears、weather report。' }
];

XMR.QUESTION_BANK = [
  { id: 'q-starter-1', tags: ['starter-basics'], type: 'choice', prompt: '— May I use your red crayon? — ___', options: ['Here you are.', 'Thank you.', 'Good night.', 'See you.'], answer: 0, explanation: '请求借用文具，同意时说 Here you are.', difficulty: 1 },
  { id: 'q-starter-2', tags: ['starter-basics'], type: 'fill', prompt: 'Please ___ quiet. (be)', answer: 'be', explanation: 'Please 后接动词原形，be quiet 表示“安静”。', difficulty: 1 },
  { id: 'q-starter-3', tags: ['starter-basics'], type: 'choice', prompt: 'What day is after Tuesday?', options: ['Monday', 'Wednesday', 'Friday', 'Sunday'], answer: 1, explanation: 'Tuesday 之后是 Wednesday。', difficulty: 1 },
  { id: 'q-starter-4', tags: ['starter-basics'], type: 'choice', prompt: 'twenty-five 的数字是 ___', options: ['20', '25', '35', '52'], answer: 1, explanation: 'twenty-five = 25。', difficulty: 1 },

  { id: 'q-u1-school-1', tags: ['u1-school'], type: 'choice', prompt: 'We read books in the ___.', options: ['library', 'sports field', 'hall', 'art room'], answer: 0, explanation: 'library 是图书馆，读书的地方。', difficulty: 1 },
  { id: 'q-u1-school-2', tags: ['u1-school'], type: 'fill', prompt: 'We have PE on the ___ field. (sport)', answer: 'sports', explanation: 'sports field 是教材中的“操场”。', difficulty: 1 },
  { id: 'q-u1-school-3', tags: ['u1-school'], type: 'choice', prompt: 'We sing songs in the ___.', options: ['computer room', 'hall', 'library', 'school building'], answer: 1, explanation: 'hall 是礼堂，适合唱歌、集会。', difficulty: 1 },

  { id: 'q-u1-hn-1', tags: ['u1-have-no'], type: 'choice', prompt: 'The reading room has no computers. = The reading room ___ have any computers.', options: ['don’t', 'doesn’t', 'isn’t', 'aren’t'], answer: 1, explanation: '三单主语用 doesn’t have any。', difficulty: 2 },
  { id: 'q-u1-hn-2', tags: ['u1-have-no'], type: 'fill', prompt: 'These bamboo buildings ___ no walls. (have)', answer: 'have', explanation: '复数主语用 have no。', difficulty: 2 },
  { id: 'q-u1-hn-3', tags: ['u1-have-no'], type: 'choice', prompt: 'The room doesn’t have ___ chairs.', options: ['some', 'any', 'a', 'much'], answer: 1, explanation: '否定句中用 any。', difficulty: 2 },

  { id: 'q-u1-sug-1', tags: ['u1-suggest'], type: 'choice', prompt: '___ we begin with our project?', options: ['Shall', 'Do', 'Are', 'Will'], answer: 0, explanation: 'Shall we ...? 用来礼貌提建议。', difficulty: 2 },
  { id: 'q-u1-sug-2', tags: ['u1-suggest'], type: 'choice', prompt: '___ the computer room?', options: ['How about', 'What’s about', 'How many', 'Where’s'], answer: 0, explanation: 'How about + 名词，表示“……怎么样？”', difficulty: 2 },
  { id: 'q-u1-sug-3', tags: ['u1-suggest'], type: 'fill', prompt: 'Shall we ___ in the library? (meet)', answer: 'meet', explanation: 'Shall we 后接动词原形。', difficulty: 1 },

  { id: 'q-u2-traits-1', tags: ['u2-traits'], type: 'choice', prompt: 'Yaoyao always says “please”. She is ___.', options: ['polite', 'silly', 'lazy', 'shy'], answer: 0, explanation: '总说“请”说明有礼貌 polite。', difficulty: 1 },
  { id: 'q-u2-traits-2', tags: ['u2-traits'], type: 'fill', prompt: 'Minmin is good ___ football. (at/in/on)', answer: 'at', explanation: 'be good at 表示“擅长”。', difficulty: 2 },
  { id: 'q-u2-traits-3', tags: ['u2-traits'], type: 'choice', prompt: 'He often tells interesting stories. He is ___.', options: ['interesting', 'quiet', 'strict', 'young'], answer: 0, explanation: '经常讲有趣故事，说明他 interesting。', difficulty: 1 },

  { id: 'q-u2-help-1', tags: ['u2-help'], type: 'choice', prompt: 'Xiaopu always helps teachers ___ the blackboard.', options: ['clean', 'cleans', 'cleaning', 'cleaned'], answer: 0, explanation: 'help sb. (to) do sth.，用动词原形 clean。', difficulty: 2 },
  { id: 'q-u2-help-2', tags: ['u2-help'], type: 'fill', prompt: 'James often helps other students ___ English. (learn)', answer: 'learn', explanation: 'help ... (do) ...，这里填 learn。', difficulty: 2 },
  { id: 'q-u2-help-3', tags: ['u2-help'], type: 'choice', prompt: 'She ___ helps her mum clean the room.', options: ['always', 'is', 'does', 'are'], answer: 0, explanation: 'always 是频率副词，放在实义动词前。', difficulty: 1 },

  { id: 'q-u3-an-1', tags: ['u3-animals'], type: 'choice', prompt: 'The ___ is white and lives in the Arctic.', options: ['panda', 'polar bear', 'monkey', 'elephant'], answer: 1, explanation: 'polar bear 北极熊，生活在北极。', difficulty: 1 },
  { id: 'q-u3-an-2', tags: ['u3-animals'], type: 'fill', prompt: 'The panda’s ___ is Sichuan. (hometown)', answer: 'hometown', explanation: 'hometown 表示“家乡”。', difficulty: 2 },
  { id: 'q-u3-an-3', tags: ['u3-animals'], type: 'choice', prompt: 'Which animal is black and white?', options: ['panda', 'polar bear', 'monkey', 'elephant'], answer: 0, explanation: 'panda 熊猫是黑白相间的。', difficulty: 1 },

  { id: 'q-u3-doing-1', tags: ['u3-doing'], type: 'choice', prompt: 'Look! The elephants ___ water.', options: ['drink', 'are drinking', 'drinks', 'drank'], answer: 1, explanation: 'Look! 提示正在发生，用 are drinking。', difficulty: 2 },
  { id: 'q-u3-doing-2', tags: ['u3-doing'], type: 'fill', prompt: 'The baby elephant is ___ with its family. (play)', answer: 'playing', explanation: 'is 后接动词 -ing 形式。', difficulty: 2 },
  { id: 'q-u3-doing-3', tags: ['u3-doing'], type: 'choice', prompt: 'Polar bears ___ fish now.', options: ['catch', 'are catching', 'catches', 'caught'], answer: 1, explanation: 'now 提示现在进行时：are catching。', difficulty: 2 },

  { id: 'q-u4-bd-1', tags: ['u4-birthday'], type: 'choice', prompt: 'We have a birthday ___ and share a cake.', options: ['party', 'park', 'part', 'present'], answer: 0, explanation: 'birthday party 生日聚会。', difficulty: 1 },
  { id: 'q-u4-bd-2', tags: ['u4-birthday'], type: 'fill', prompt: 'We eat noodles and ___ at the birthday party. (egg)', answer: 'eggs', explanation: '泛指鸡蛋，用复数 eggs。', difficulty: 2 },
  { id: 'q-u4-bd-3', tags: ['u4-birthday'], type: 'choice', prompt: 'This is an ___ card for your birthday.', options: ['invitation', 'invite', 'inviting', 'invited'], answer: 0, explanation: 'invitation card 邀请卡。', difficulty: 2 },

  { id: 'q-u4-trad-1', tags: ['u4-tradition'], type: 'choice', prompt: 'It’s a tradition ___ birthday noodles in China.', options: ['to eat', 'eat', 'eating', 'eats'], answer: 0, explanation: 'It’s a tradition to + 动词原形。', difficulty: 2 },
  { id: 'q-u4-trad-2', tags: ['u4-tradition'], type: 'fill', prompt: 'It’s a tradition to ___ a cake on birthdays. (share)', answer: 'share', explanation: 'to 后接动词原形 share。', difficulty: 1 },
  { id: 'q-u4-trad-3', tags: ['u4-tradition'], type: 'choice', prompt: '— It’s a tradition to give red eggs. — ___', options: ['How interesting!', 'I’m sorry.', 'Never mind.', 'Not at all.'], answer: 0, explanation: '听到有趣的习俗，可回应 How interesting!', difficulty: 2 },

  { id: 'q-u5-pl-1', tags: ['u5-places'], type: 'choice', prompt: 'We buy bread in the ___.', options: ['bakery', 'museum', 'cinema', 'bridge'], answer: 0, explanation: 'bakery 面包店。', difficulty: 1 },
  { id: 'q-u5-pl-2', tags: ['u5-places'], type: 'fill', prompt: 'There is a new ___ near my home. We see films there. (cinema)', answer: 'cinema', explanation: 'see films 看电影的地方是 cinema。', difficulty: 1 },
  { id: 'q-u5-pl-3', tags: ['u5-places'], type: 'choice', prompt: 'You can cross the river on the ___.', options: ['bridge', 'shop', 'park', 'supermarket'], answer: 0, explanation: 'bridge 桥，用来过河。', difficulty: 1 },

  { id: 'q-u5-tb-1', tags: ['u5-there-be'], type: 'choice', prompt: '___ a bakery in your neighbourhood?', options: ['Is there', 'Are there', 'There is', 'There are'], answer: 0, explanation: 'a bakery 是单数，一般疑问句用 Is there。', difficulty: 2 },
  { id: 'q-u5-tb-2', tags: ['u5-there-be'], type: 'choice', prompt: '— Are there any shops near the park? — Yes, ___.', options: ['there are', 'there is', 'they are', 'it is'], answer: 0, explanation: 'Are there ...? 的肯定回答是 Yes, there are.', difficulty: 2 },
  { id: 'q-u5-tb-3', tags: ['u5-there-be'], type: 'fill', prompt: 'No, there ___ a museum here. (is not)', answer: 'isn’t', explanation: '单数否定回答用 there isn’t。', difficulty: 2 },

  { id: 'q-u6-au-1', tags: ['u6-autumn'], type: 'choice', prompt: 'In ___, leaves fall from trees.', options: ['autumn', 'spring', 'summer', 'winter'], answer: 0, explanation: 'autumn 秋天，树叶落下。', difficulty: 1 },
  { id: 'q-u6-au-2', tags: ['u6-autumn'], type: 'fill', prompt: 'Birds fly ___ in autumn. (south)', answer: 'south', explanation: 'fly south 飞往南方。', difficulty: 1 },
  { id: 'q-u6-au-3', tags: ['u6-autumn'], type: 'choice', prompt: 'We pick ___ on the farm in autumn. (apple)', options: ['apples', 'apple', 'apple’s', 'apples’'], answer: 0, explanation: 'pick apples 摘苹果，用复数。', difficulty: 2 },

  { id: 'q-u6-how-1', tags: ['u6-how'], type: 'choice', prompt: '___ lovely the autumn days are!', options: ['How', 'What', 'Where', 'Who'], answer: 0, explanation: 'How + 形容词 + 主语 + 谓语！', difficulty: 2 },
  { id: 'q-u6-how-2', tags: ['u6-how'], type: 'fill', prompt: '___ beautiful the leaves are! (How/What)', answer: 'How', explanation: '空格后是形容词 beautiful，用 How。', difficulty: 2 },
  { id: 'q-u6-how-3', tags: ['u6-how'], type: 'choice', prompt: '___ a wonderful outing! — Yes!', options: ['How', 'What', 'Where', 'When'], answer: 1, explanation: 'What a + 形容词 + 可数名词单数！', difficulty: 2 },

  { id: 'q-u7-bf-1', tags: ['u7-breakfast'], type: 'choice', prompt: 'I drink ___ for breakfast.', options: ['milk', 'bread', 'banana', 'egg'], answer: 0, explanation: 'drink 后面接饮品 milk。', difficulty: 1 },
  { id: 'q-u7-bf-2', tags: ['u7-breakfast'], type: 'fill', prompt: 'We eat ___ and porridge in the morning. (bread)', answer: 'bread', explanation: 'bread 是不可数名词，不加 -s。', difficulty: 1 },
  { id: 'q-u7-bf-3', tags: ['u7-breakfast'], type: 'choice', prompt: 'I have ___ banana every morning.', options: ['a', 'an', 'the', '/'], answer: 0, explanation: 'banana 以辅音音素开头，用 a。', difficulty: 1 },

  { id: 'q-u7-freq-1', tags: ['u7-frequency'], type: 'choice', prompt: '— ___ do you have milk? — Once a week.', options: ['How often', 'How many', 'How much', 'How long'], answer: 0, explanation: '回答是频率，用 How often 提问。', difficulty: 2 },
  { id: 'q-u7-freq-2', tags: ['u7-frequency'], type: 'fill', prompt: 'I have breakfast ___ a week. (两次)', answer: 'twice', explanation: '“两次”是 twice。', difficulty: 2 },
  { id: 'q-u7-freq-3', tags: ['u7-frequency'], type: 'choice', prompt: 'She eats fruit ___ times a week. (3)', options: ['three', 'third', 'threeth', 'three’s'], answer: 0, explanation: '三次用 three times。', difficulty: 1 },

  { id: 'q-u8-hon-1', tags: ['u8-honesty'], type: 'choice', prompt: 'We should keep our ___.', options: ['word', 'words', 'a word', 'word’s'], answer: 0, explanation: 'keep one’s word 表示“信守诺言”。', difficulty: 2 },
  { id: 'q-u8-hon-2', tags: ['u8-honesty'], type: 'fill', prompt: 'Please give the wallet ___ to its owner. (back)', answer: 'back', explanation: 'give ... back 表示“归还”。', difficulty: 1 },
  { id: 'q-u8-hon-3', tags: ['u8-honesty'], type: 'choice', prompt: 'An honest child never tells a ___.', options: ['lie', 'truth', 'story', 'secret'], answer: 0, explanation: 'tell a lie 说谎；never tell a lie 从不说谎。', difficulty: 1 },

  { id: 'q-u8-sh-1', tags: ['u8-should'], type: 'choice', prompt: 'You ___ tell the truth.', options: ['should', 'shouldn’t', 'don’t', 'aren’t'], answer: 0, explanation: 'should + 动词原形，表示“应该”。', difficulty: 1 },
  { id: 'q-u8-sh-2', tags: ['u8-should'], type: 'fill', prompt: 'We ___ keep our word. (should)', answer: 'should', explanation: 'should 后接动词原形 keep。', difficulty: 1 },
  { id: 'q-u8-sh-3', tags: ['u8-should'], type: 'choice', prompt: '— I broke the cup. — You ___ say sorry.', options: ['should', 'shouldn’t', 'don’t', 'won’t'], answer: 0, explanation: '做错事应该道歉，用 should。', difficulty: 1 },

  { id: 'q-u9-time-1', tags: ['u9-time'], type: 'choice', prompt: '— What time is it? — It’s seven ___.', options: ['o’clock', 'clock', 'hour', 'time'], answer: 0, explanation: '整点用 o’clock。', difficulty: 1 },
  { id: 'q-u9-time-2', tags: ['u9-time'], type: 'fill', prompt: 'It’s half ___ eleven. (past)', answer: 'past', explanation: 'half past eleven 表示 11:30。', difficulty: 2 },
  { id: 'q-u9-time-3', tags: ['u9-time'], type: 'choice', prompt: 'ten to four means ___.', options: ['3:50', '4:10', '10:04', '4:50'], answer: 0, explanation: 'ten to four = 差十分四点 = 3:50。', difficulty: 3 },

  { id: 'q-u10-w-1', tags: ['u10-weather'], type: 'choice', prompt: '— How’s the weather? — It’s ___.', options: ['sunny', 'sun', 'shine', 'sunny day'], answer: 0, explanation: 'It’s 后接天气形容词 sunny。', difficulty: 1 },
  { id: 'q-u10-w-2', tags: ['u10-weather'], type: 'fill', prompt: 'It’s ___ today. Take an umbrella. (rain)', answer: 'rainy', explanation: 'rain 的形容词是 rainy。', difficulty: 2 },
  { id: 'q-u10-w-3', tags: ['u10-weather'], type: 'choice', prompt: 'The weather report says it’s 20 ___.', options: ['degrees', 'degree', 'degrees’', 'a degree'], answer: 0, explanation: '20 度用复数 degrees。', difficulty: 2 },

  { id: 'q-ph-1', tags: ['phonics'], type: 'choice', prompt: 'Which word has the /w/ sound?', options: ['wall', 'excited', 'very', 'she'], answer: 0, explanation: 'wall 中的 w 发 /w/。', difficulty: 1 },
  { id: 'q-ph-2', tags: ['phonics'], type: 'choice', prompt: 'Which word has the /ʃ/ sound?', options: ['shout', 'question', 'year', 'amazing'], answer: 0, explanation: 'shout 中的 sh 发 /ʃ/。', difficulty: 1 },
  { id: 'q-ph-3', tags: ['phonics'], type: 'choice', prompt: 'Which word has the long /aɪ/ sound like “time”?', options: ['lie', 'sit', 'big', 'pig'], answer: 0, explanation: 'lie 中的 ie 发 /aɪ/，和 time 中的 i_e 同音。', difficulty: 2 },

  { id: 'q-read-1', tags: ['reading'], type: 'choice', prompt: 'Green School Bali’s school buildings are made of bamboo. What are they made of?', options: ['Wood.', 'Bamboo.', 'Stone.', 'Paper.'], answer: 1, explanation: '原文 are made of bamboo，直接找关键词 bamboo。', difficulty: 1 },
  { id: 'q-read-2', tags: ['reading'], type: 'choice', prompt: 'Polar bears live in the Arctic. Where do polar bears live?', options: ['In the Arctic.', 'In Yunnan.', 'At school.', 'In a bakery.'], answer: 0, explanation: '原文 live in the Arctic。', difficulty: 1 },
  { id: 'q-read-3', tags: ['reading'], type: 'choice', prompt: 'It’s sunny in Beijing and rainy in Shanghai. How’s the weather in Shanghai?', options: ['Sunny.', 'Rainy.', 'Cloudy.', 'Snowy.'], answer: 1, explanation: '问题问 Shanghai，原文对应 rainy。', difficulty: 2 }
];

XMR.DEMO_OCR_SAMPLES = [
  {
    prompt: 'The reading room has no computers.',
    studentAnswer: 'have no',
    correctAnswer: 'has no',
    reason: '语法句型',
    tags: ['u1-have-no'],
    semester: '4A上',
    source: '课堂练习',
    note: '演示识别结果：三单主语误用 have no。'
  },
  {
    prompt: '___ there any shops near the park?',
    studentAnswer: 'Is',
    correctAnswer: 'Are',
    reason: '语法句型',
    tags: ['u5-there-be'],
    semester: '4A上',
    source: '回家作业',
    note: '演示识别结果：shops 是复数，要用 Are there。'
  },
  {
    prompt: 'It’s half ___ eleven. (11:30)',
    studentAnswer: 'to',
    correctAnswer: 'past',
    reason: '语法句型',
    tags: ['u9-time'],
    semester: '4A上',
    source: '小测',
    note: '演示识别结果：半点表达用 past。'
  },
  {
    prompt: 'It’s ___ today. Take an umbrella. (rain)',
    studentAnswer: 'rain',
    correctAnswer: 'rainy',
    reason: '词汇拼写',
    tags: ['u10-weather'],
    semester: '4A上',
    source: '单元练习',
    note: '演示识别结果：It’s 后要用天气形容词。'
  }
];

XMR.SEED_WRONG_QUESTIONS = [
  {
    id: 'seed-w-1',
    prompt: 'The reading room ___ no computers.',
    studentAnswer: 'have',
    correctAnswer: 'has',
    reason: '语法句型',
    tags: ['u1-have-no'],
    semester: '4A上',
    source: '课堂练习',
    note: 'reading room 是三单，用 has no。',
    status: 'review',
    correctStreak: 0,
    createdAt: new Date(Date.now() - 6 * 86400000).toISOString()
  },
  {
    id: 'seed-w-2',
    prompt: 'Xiaopu always helps teachers ___ the blackboard.',
    studentAnswer: 'cleans',
    correctAnswer: 'clean',
    reason: '语法句型',
    tags: ['u2-help'],
    semester: '4A上',
    source: '回家作业',
    note: 'help sb. (to) do sth.，用动词原形。',
    status: 'review',
    correctStreak: 1,
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString()
  },
  {
    id: 'seed-w-3',
    prompt: '___ there any shops near the park?',
    studentAnswer: 'Is',
    correctAnswer: 'Are',
    reason: '语法句型',
    tags: ['u5-there-be'],
    semester: '4A上',
    source: '单元练习',
    note: 'shops 是复数，用 Are there。',
    status: 'review',
    correctStreak: 0,
    createdAt: new Date(Date.now() - 4 * 86400000).toISOString()
  },
  {
    id: 'seed-w-4',
    prompt: '— ___ do you have milk? — Once a week.',
    studentAnswer: 'How many',
    correctAnswer: 'How often',
    reason: '句型理解',
    tags: ['u7-frequency'],
    semester: '4A上',
    source: '小测',
    note: '回答是频率，要用 How often。',
    status: 'review',
    correctStreak: 0,
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString()
  },
  {
    id: 'seed-w-5',
    prompt: 'You ___ tell the truth.',
    studentAnswer: 'shouldn’t',
    correctAnswer: 'should',
    reason: '句型理解',
    tags: ['u8-should'],
    semester: '4A上',
    source: '课堂练习',
    note: '诚实主题应表达“应该说真话”。',
    status: 'mastered',
    correctStreak: 2,
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString()
  },
  {
    id: 'seed-w-6',
    prompt: 'It’s half ___ eleven. (11:30)',
    studentAnswer: 'to',
    correctAnswer: 'past',
    reason: '语法句型',
    tags: ['u9-time'],
    semester: '4A上',
    source: '口语练习',
    note: '半点用 half past。',
    status: 'review',
    correctStreak: 0,
    createdAt: new Date(Date.now() - 1 * 86400000).toISOString()
  }
];
