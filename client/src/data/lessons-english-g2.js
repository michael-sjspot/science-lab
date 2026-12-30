// 小学英语二年级上册、下册核心主题：家人、学习用品、动物、天气、饮食与数字
export const ENGLISH_PRIMARY_G2 = [
  {
    id: 'english-primary-g2a-my-family',
    subjectId: 'english',
    grade: '二年级',
    title: 'Unit 1 My family',
    tagline: '介绍爸爸、妈妈、哥哥、姐姐，用 he 和 she 说说你的家人。',
    knowledge: [
      {
        term: '家庭成员词汇',
        text: 'father（爸爸）、mother（妈妈）、brother（哥哥/弟弟）、sister（姐姐/妹妹）、grandfather（爷爷/外公）、grandmother（奶奶/外婆）、uncle（叔叔/舅舅）、aunt（姑姑/阿姨）、cousin（堂/表兄弟姐妹）。father、mother 口语中常说 dad、mum。',
      },
      {
        term: '介绍家人',
        text: 'This is my father. 意思是“这是我的爸爸”。男性用 he，女性用 she，如 He is a doctor. She is my sister. 介绍多个人说 These are my grandparents. this、that 作主语时用 is，these、those 作主语时用 are。',
      },
      {
        term: '一般疑问句',
        text: '— Is she your mother? — Yes, she is. / No, she isn\'t. — Are they your grandparents? — Yes, they are. / No, they aren\'t. 注意问句和答句的人称要保持一致，不能答非所问。',
      },
    ],
    tips: [
      '带一张全家福照片，用 This is my... He is... She is... 向同学介绍家人。',
      '把家庭成员的单词做成卡片，配对 father—mother、brother—sister 等对应词。',
    ],
    quizzes: [
      {
        stem: '— Is she your sister? — Yes, ____ is.',
        options: ['he', 'she', 'it', 'they'],
        answer: 1,
        explanation: '问句开头用 Is she...? 问的是女性，肯定回答要保持人称一致，用 Yes, she is. 所以选 she。he 指男性，it 指物或动物，they 是复数，都不能代替问句中的 she，答句的人称要和问句对应。',
      },
      {
        stem: 'This is my father. ____ is a teacher.',
        options: ['He', 'She', 'They', 'It'],
        answer: 0,
        explanation: '前一句说 This is my father.，father 是男性，下一句用代词指代他时要用 he，所以 He is a teacher. 意思是“他是一位老师”。She 指女性，They 指复数的人或物，It 指物，都不能用来指代父亲。',
      },
    ],
  },
  {
    id: 'english-primary-g2a-school-things',
    subjectId: 'english',
    grade: '二年级',
    title: 'Unit 2 My school things',
    tagline: 'pen、pencil、ruler、eraser，用 What\'s this? 认识你的学习用品。',
    knowledge: [
      {
        term: '学习用品词汇',
        text: 'pen（钢笔）、pencil（铅笔）、ruler（尺子）、eraser（橡皮）、crayon（蜡笔）、pencil case（铅笔盒）、book（书）、notebook（笔记本）、schoolbag（书包）。注意 eraser 以元音音素开头，前面用 an，如 an eraser；其他多接 a，如 a ruler。',
      },
      {
        term: '询问物品',
        text: '— What\'s this? — It\'s a pencil. — What\'s that? — It\'s an eraser. 问近处单数物品用 this，问远处用 that，回答都用 It\'s...。问多个用 — What are these? — They\'re rulers. 复数回答用 They\'re...。',
      },
      {
        term: '形容词性物主代词',
        text: 'my（我的）、your（你的/你们的）、his（他的）、her（她的）。如 This is my schoolbag. That is her pencil case. 问东西是谁的说 Whose book is this? 回答 It\'s my book. 物主代词后要接名词，如 my pen，不能说 I pen。',
      },
    ],
    tips: [
      '整理书包，把学习用品摆出来，用 This is a... / This is an... 逐一介绍。',
      '和同学玩“猜物品”游戏：一人问 What\'s this?，另一人用 It\'s a... 回答。',
    ],
    quizzes: [
      {
        stem: '— What\'s that? — ____ an eraser.',
        options: ['It\'s', 'They\'re', 'I\'m', 'These are'],
        answer: 0,
        explanation: '问句 What\'s that? 问的是远处的一件物品，是单数，回答用 It\'s...，It\'s an eraser. 意思是“它是一块橡皮”。They\'re 和 These are 用于复数，不能回答单数的 that；I\'m 意思是“我是”，不能用来指物品。',
      },
      {
        stem: 'This is my sister. That is ____ pencil case.',
        options: ['he', 'she', 'her', 'I'],
        answer: 2,
        explanation: '前一句说 my sister，pencil case 是她的铅笔盒，名词前要用形容词性物主代词 her，意思是“她的”，所以选 her。he 和 she 是人称代词主格，不能直接修饰名词；I 是主格，也不能放在名词前表示“我的”。',
      },
    ],
  },
  {
    id: 'english-primary-g2a-at-the-zoo',
    subjectId: 'english',
    grade: '二年级',
    title: 'Unit 3 At the zoo',
    tagline: '走进动物园，用 big、tall、long、cute 描述可爱的动物们。',
    knowledge: [
      {
        term: '动物词汇',
        text: 'panda（熊猫）、monkey（猴子）、elephant（大象）、tiger（老虎）、lion（狮子）、giraffe（长颈鹿）、zebra（斑马）、bear（熊）、duck（鸭子）、bird（鸟）。注意 elephant 以元音音素开头，前面用 an，如 an elephant；其余多接 a。',
      },
      {
        term: '描述动物的形容词',
        text: 'big（大的）、small（小的）、tall（高的）、short（矮的/短的）、long（长的）、fat（胖的）、thin（瘦的）、cute（可爱的）。如 The elephant is big. It has a long nose. The giraffe is tall. 形容词可以放在 be 动词后面描述动物。',
      },
      {
        term: '询问与描述动物',
        text: '— What\'s this? — It\'s a monkey. — What are they? — They\'re pandas. 描述“它有……”用 It has...。has 是 have 的第三人称单数形式，主语是 it、he、she 等单数时用 has，I、you、we、they 后用 have。',
      },
    ],
    tips: [
      '画出你最喜欢的动物，用 It\'s... / It has... 向同学描述它的样子。',
      '比较两种动物，用 The... is big. The... is small. 说一句话。',
    ],
    quizzes: [
      {
        stem: 'The elephant ____ a long nose.',
        options: ['have', 'has', 'is', 'are'],
        answer: 1,
        explanation: '句意是“大象有一个长鼻子”，表示“有”要用 have 或 has。主语 The elephant 是第三人称单数，所以用 has，选 has。have 用于 I、you、we、they 等主语，is 和 are 是 be 动词，不能表示“有”，后面也不能直接接 a long nose 作宾语。',
      },
      {
        stem: '— What are they? — ____ pandas.',
        options: ['It\'s', 'They', 'They\'re', 'Are'],
        answer: 2,
        explanation: '问句 What are they? 中的 they 是复数，回答要用 They\'re...，They\'re pandas. 意思是“它们是熊猫”。It\'s 用于单数，They 后面缺少 be 动词，Are 是疑问句开头的 be 动词，不能直接用来回答，注意问答的人称和数要一致。',
      },
    ],
  },
  {
    id: 'english-primary-g2b-weather',
    subjectId: 'english',
    grade: '二年级',
    title: 'Unit 1 Weather',
    tagline: 'sunny、rainy、snowy、windy，学会用 It\'s... 谈论今天的天气。',
    knowledge: [
      {
        term: '天气词汇',
        text: 'sunny（晴朗的）、cloudy（多云的）、windy（有风的）、rainy（下雨的）、snowy（下雪的）、hot（热的）、cold（冷的）、warm（温暖的）、cool（凉爽的）。这些词多在名词后加 y 构成，如 sun—sunny、rain—rainy、snow—snowy、wind—windy。',
      },
      {
        term: '询问天气',
        text: 'How\'s the weather today? 和 What\'s the weather like today? 都是问“今天天气怎么样？”，回答用 It\'s sunny and warm. 谈论天气时主语用 it，答句用 It\'s + 天气词。How\'s 是 How is 的缩写。',
      },
      {
        term: '天气与活动',
        text: '不同天气可以做不同的事：It\'s hot. Let\'s go swimming.（去游泳吧。）It\'s rainy. We can stay at home and read books. It\'s snowy. Let\'s make a snowman. 建议用 Let\'s + 动词原形，表示“让我们……吧”。',
      },
    ],
    tips: [
      '当一当“小小天气预报员”，用 It\'s... today. 播报今天的天气。',
      '把天气词和活动图配对，用 Let\'s... 说出适合的天气活动。',
    ],
    quizzes: [
      {
        stem: '— How\'s the weather today? — ____ rainy.',
        options: ['He\'s', 'It\'s', 'They\'re', 'I\'m'],
        answer: 1,
        explanation: '问句 How\'s the weather today? 是问今天的天气，谈论天气时主语用 it，回答用 It\'s rainy. 意思是“今天下雨”。He\'s 指男性，They\'re 指复数，I\'m 指说话人自己，都不能用来指代天气，所以只能选 It\'s。',
      },
      {
        stem: 'It\'s snowy. Let\'s ____ a snowman.',
        options: ['make', 'makes', 'making', 'made'],
        answer: 0,
        explanation: 'Let\'s 是 Let us 的缩写，表示“让我们……吧”，后面要接动词原形，所以用 make，Let\'s make a snowman. 意思是“我们堆雪人吧”。makes 是第三人称单数形式，making 是现在分词，made 是过去式，都不能直接跟在 Let\'s 后面。',
      },
    ],
  },
  {
    id: 'english-primary-g2b-food-drink',
    subjectId: 'english',
    grade: '二年级',
    title: 'Unit 2 Food and drink',
    tagline: 'noodles、rice、milk、juice，用 Would you like...? 礼貌地询问饮食。',
    knowledge: [
      {
        term: '食物词汇',
        text: 'rice（米饭）、noodles（面条）、bread（面包）、egg（鸡蛋）、meat（肉）、fish（鱼）、chicken（鸡肉）、vegetables（蔬菜）、fruit（水果）、soup（汤）。noodles、vegetables 常用复数，rice、bread、meat 一般不可数。',
      },
      {
        term: '饮料词汇与量词',
        text: 'water（水）、milk（牛奶）、juice（果汁）、tea（茶）。这些饮料多为不可数名词，可以说 some water、some juice，不能说 a juice。表示数量时可用量词：a glass of water（一杯水）、a cup of tea（一杯茶）。',
      },
      {
        term: '询问饮食',
        text: '— What do you like? — I like noodles. — Would you like some rice? — Yes, please. / No, thanks. like 接名词；询问用 Would you like...? 肯定回答 Yes, please.，否定用 No, thanks.',
      },
    ],
    tips: [
      '画一张“我的一日三餐”图，用 I like... 写出每餐想吃的食物和饮料。',
      '和家人玩“小主人待客”游戏，用 Would you like some...? 礼貌询问并回答。',
    ],
    quizzes: [
      {
        stem: '— Would you like some tea? — ____',
        options: ['Yes, I do.', 'No, I don\'t.', 'Yes, please.', 'Here you are.'],
        answer: 2,
        explanation: 'Would you like...? 是礼貌地询问对方要不要某物，肯定回答用 Yes, please.，意思是“好的，谢谢”，所以选它。Yes, I do. 和 No, I don\'t. 用来回答 Do you...? 的问句；Here you are. 是递东西时说“给你”，不是对询问的应答。',
      },
      {
        stem: 'I like ____. They are delicious.',
        options: ['noodle', 'noodles', 'a noodle', 'some noodle'],
        answer: 1,
        explanation: 'noodles 意思是“面条”，通常用复数形式，后面的 They are delicious. 也提示主语是复数，所以选 noodles。noodle 和 a noodle 都是单数形式，与 They are 不一致；some noodle 搭配错误，some 后面应接复数 noodles。',
      },
    ],
  },
  {
    id: 'english-primary-g2b-numbers',
    subjectId: 'english',
    grade: '二年级',
    title: 'Unit 3 Numbers',
    tagline: '从 one 到 twenty，用 How many...? 数一数身边有多少物品。',
    knowledge: [
      {
        term: '数字 1—10',
        text: 'one（1）、two（2）、three（3）、four（4）、five（5）、six（6）、seven（7）、eight（8）、nine（9）、ten（10）。注意 three 的拼写是 t-h-r-e-e，eight 里有字母组合 gh 不发音，不要漏写或者多写字母。',
      },
      {
        term: '数字 11—20',
        text: '数字 11—20：eleven、twelve、thirteen、fourteen、fifteen、sixteen、seventeen、eighteen、nineteen、twenty。13—19 多以 -teen 结尾，注意 thirteen、fifteen 的拼写变化。',
      },
      {
        term: '询问数量',
        text: '— How many pencils do you have? — I have six pencils. 用 How many 询问可数名词的数量，后接名词复数；回答可直接说数字，也可说 I have + 数字 + 名词复数。问年龄说 How old are you? 回答 I\'m nine.',
      },
    ],
    tips: [
      '一边拍手一边数数，从 one 数到 twenty，再倒着数回来。',
      '数一数自己文具盒里的文具，用 I have... 说出数量，如 I have six pencils.',
    ],
    quizzes: [
      {
        stem: '— How many apples do you have? — I have ____.',
        options: ['nine apples', 'nine apple', 'a nine apple', 'nine the apples'],
        answer: 0,
        explanation: 'How many 后面的可数名词要用复数，回答时数量大于一，名词也要用复数，所以 nine apples 正确，意思是“九个苹果”。nine apple 名词没有变复数，a nine apple 多了冠词且用法错误，nine the apples 语序和冠词都不对。',
      },
      {
        stem: '“15”的英文是哪一个？',
        options: ['five', 'fifteen', 'fifty', 'fourteen'],
        answer: 1,
        explanation: '15 的英文是 fifteen，属于 13 到 19 这一组，以 -teen 结尾，但拼写时 five 要变成 fif- 再加 -teen。five 是 5，fifty 是 50，fourteen 是 14，它们表示的都不是 15，要注意十几和几十的拼写区别。',
      },
    ],
  },
]
