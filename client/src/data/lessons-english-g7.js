// 人教版新目标英语七年级上册、下册核心单元
export const ENGLISH_JUNIOR_G7 = [
  {
    id: 'english-g7-unit1-make-friends',
    subjectId: 'english',
    grade: '七年级',
    title: 'Unit 1 My name\'s Gina',
    tagline: '从自我介绍开始，用英语交到新朋友。',
    knowledge: [
      {
        term: '自我介绍',
        text: 'My name is Gina. / I\'m Gina. / What\'s your name? / Nice to meet you. / What\'s your phone number? — It\'s 281-9176. 介绍姓名时名在前、姓在后，如 Alan Miller。',
      },
      {
        term: '人称代词与物主代词',
        text: 'I — my, you — your, he — his, she — her, it — its。Her name is Mary. His telephone number is 123-4567. 形容词性物主代词后必须接名词。',
      },
      {
        term: 'be 动词的一般现在时',
        text: 'I am / He is / She is / You are。一般疑问句把 be 提前：Are you Helen? — Yes, I am. / Is he Jack? — No, he isn\'t. 否定句在 be 后加 not。',
      },
    ],
    tips: [
      '用英文制作一张个人信息卡，包括姓名、年龄、电话和爱好。',
      '与同伴结对练习打招呼和询问姓名、电话的对话。',
    ],
    quizzes: [
      {
        stem: '— What\'s ______ name? — Her name is Mary.',
        options: ['he', 'she', 'her', 'his'],
        answer: 2,
        explanation: '答语 Her name 说明问的是女孩的名字，用形容词性物主代词 her。',
      },
      {
        stem: '— ______ you Helen? — Yes, I am.',
        options: ['Am', 'Is', 'Are', 'Do'],
        answer: 2,
        explanation: '主语是 you，be 动词用 Are，一般疑问句把 Are 提前。',
      },
    ],
  },
  {
    id: 'english-g7-unit2-family-photo',
    subjectId: 'english',
    grade: '七年级',
    title: 'Unit 2 This is my sister',
    tagline: '介绍家人和照片，学会指示代词与名词复数。',
    knowledge: [
      {
        term: '家庭成员',
        text: 'sister（姐/妹）, brother（哥/弟）, mother（妈妈）, father（爸爸）, parent（父/母）, grandparent（祖父母）, cousin（堂/表兄弟姐妹）, aunt（姑/姨/婶）, uncle（叔/舅/伯）, son（儿子）, daughter（女儿）。',
      },
      {
        term: '指示代词',
        text: 'this（这个，近指单数）→ these（这些）；that（那个，远指单数）→ those（那些）。This is my sister. / These are my parents. / That is my brother. / Those are my friends.',
      },
      {
        term: '名词复数',
        text: '一般加 -s：sister → sisters；以 s, x, ch, sh 结尾加 -es：box → boxes, watch → watches；辅音字母 + y 变 y 为 i 加 -es：family → families；不规则：man → men, woman → women, child → children。',
      },
    ],
    tips: [
      '带一张全家福，用英文向同学介绍至少五位家人。',
      '把本单元名词变成复数形式，注意拼写规则。',
    ],
    quizzes: [
      {
        stem: '______ are my parents.',
        options: ['This', 'That', 'These', 'It'],
        answer: 2,
        explanation: 'parents 是复数，近指复数用 These。',
      },
      {
        stem: '“family”的复数形式是？',
        options: ['familys', 'families', 'familyes', 'family'],
        answer: 1,
        explanation: 'family 以辅音字母 + y 结尾，变复数把 y 改为 i 再加 -es，即 families。',
      },
    ],
  },
  {
    id: 'english-g7-unit3-school-things',
    subjectId: 'english',
    grade: '七年级',
    title: 'Unit 3 Is this your pencil?',
    tagline: '认领文具、寻找失主，学会一般疑问句和名词性物主代词。',
    knowledge: [
      {
        term: '学习用品词汇',
        text: 'pencil（铅笔）, book（书）, eraser（橡皮）, box（盒子）, schoolbag（书包）, dictionary（词典）, ruler（尺子）, pencil box（铅笔盒）, ID card（身份证件）, baseball（棒球）, watch（手表）, computer game（电脑游戏）。',
      },
      {
        term: '一般疑问句与答语',
        text: 'Is this your pencil? — Yes, it is. / No, it isn\'t. / Are these your books? — Yes, they are. / No, they aren\'t. 注意用 it / they 回答。',
      },
      {
        term: '物主代词',
        text: '名词性物主代词 = 形容词性物主代词 + 名词：mine = my + 名词, yours, his, hers, ours, theirs。It\'s mine. = It\'s my pencil. / The red pen is hers.',
      },
    ],
    tips: [
      '和同学玩“失物招领”游戏，用 Is this your...? 问答。',
      '整理形容词性物主代词和名词性物主代词对照表。',
    ],
    quizzes: [
      {
        stem: '— Is this your eraser? — Yes, ______.',
        options: ['it is', 'it isn\'t', 'they are', 'I am'],
        answer: 0,
        explanation: '问句主语 this 用 it 回答，肯定答语是 Yes, it is.。',
      },
      {
        stem: 'This is not my ruler. It\'s ______.',
        options: ['her', 'she', 'hers', 'her ruler\'s'],
        answer: 2,
        explanation: '空格后没有名词，要用名词性物主代词 hers，相当于 her ruler。',
      },
    ],
  },
  {
    id: 'english-g7-unit4-where-things-are',
    subjectId: 'english',
    grade: '七年级',
    title: 'Unit 4 Where\'s my schoolbag?',
    tagline: '用方位介词描述物品位置，让房间变得井井有条。',
    knowledge: [
      {
        term: '方位介词',
        text: 'in（在……里）, on（在……上）, under（在……下）, behind（在……后面）, near（在……附近）, next to（紧挨着）, between...and...（在……之间）。',
      },
      {
        term: '核心句型',
        text: 'Where\'s my pencil box? — It\'s in your schoolbag. / Where are my books? — They\'re on the sofa. / Is it on the table? — No, it isn\'t. 单数用 Where\'s ... It\'s，复数用 Where are ... They\'re。',
      },
      {
        term: '房间物品词汇',
        text: 'table（桌子）, bed（床）, bookcase（书柜）, sofa（沙发）, chair（椅子）, desk（书桌）, room（房间）, headphone（耳机）, radio（收音机）, clock（时钟）, model plane（飞机模型）。',
      },
    ],
    tips: [
      '用方位介词描述自己的书桌，至少说五句话。',
      '根据听力或图片，用 in / on / under 回答物品位置。',
    ],
    quizzes: [
      {
        stem: '— Where ______ my books? — They\'re on the table.',
        options: ['is', 'are', 'am', 'be'],
        answer: 1,
        explanation: '主语 books 是复数，be 动词用 are。',
      },
      {
        stem: 'The cat is ______ the table, so we can\'t see it.',
        options: ['on', 'under', 'in', 'near'],
        answer: 1,
        explanation: '看不见猫，说明它在桌子下面，用 under。',
      },
    ],
  },
  {
    id: 'english-g7-unit5-sports',
    subjectId: 'english',
    grade: '七年级',
    title: 'Unit 5 Do you have a soccer ball?',
    tagline: '聊运动、说爱好，学会 have / has 和形容词。',
    knowledge: [
      {
        term: 'have / has 的用法',
        text: 'I / You / We / They have...；He / She / It has...。一般疑问句用 Do you have...? / Does he have...? 否定句用 don\'t have / doesn\'t have。',
      },
      {
        term: '球类与运动',
        text: 'soccer ball（足球）, tennis ball（网球）, volleyball（排球）, basketball（篮球）, baseball bat（棒球棒）, ping-pong bat（乒乓球拍）, play soccer（踢足球）, play tennis（打网球）。球类前一般不加 the。',
      },
      {
        term: '形容词与评价',
        text: 'interesting（有趣的）, boring（无聊的）, fun（好玩的）, difficult（困难的）, relaxing（放松的）, easy（容易的）。That sounds good. / It\'s boring. / Let\'s play basketball. — That sounds great.',
      },
    ],
    tips: [
      '用 Do you have...? 调查三位同学拥有的体育用品。',
      '写一段话介绍你最喜欢的运动及原因，用上形容词。',
    ],
    quizzes: [
      {
        stem: '— ______ your brother have a soccer ball? — Yes, he does.',
        options: ['Do', 'Does', 'Is', 'Are'],
        answer: 1,
        explanation: '主语 your brother 是第三人称单数，一般疑问句借助助动词 Does。',
      },
      {
        stem: 'Let\'s play ______ basketball. — That sounds good.',
        options: ['a', 'the', 'an', '/'],
        answer: 3,
        explanation: 'play 与球类运动连用时，球类名词前不加冠词，play basketball 表示打篮球。',
      },
    ],
  },
  {
    id: 'english-g7-unit6-food',
    subjectId: 'english',
    grade: '七年级',
    title: 'Unit 6 Do you like bananas?',
    tagline: '谈食物偏好，学会可数名词与不可数名词。',
    knowledge: [
      {
        term: '食物词汇',
        text: 'banana（香蕉）, hamburger（汉堡包）, tomato（西红柿）, ice-cream（冰淇淋）, salad（沙拉）, strawberry（草莓）, pear（梨）, milk（牛奶）, bread（面包）, rice（米饭）, egg（鸡蛋）, apple（苹果）, carrot（胡萝卜）, chicken（鸡肉）。',
      },
      {
        term: 'like 的用法',
        text: 'Do you like salad? — Yes, I do. / No, I don\'t. / Does he like pears? — Yes, he does. / I like oranges, but I don\'t like bananas. 第三人称单数用 likes。',
      },
      {
        term: '可数名词与不可数名词',
        text: '可数名词有复数形式：tomato → tomatoes, strawberry → strawberries, egg → eggs；不可数名词没有复数：milk, bread, rice, chicken（鸡肉）。询问数量用 How much...? 或 How many...?',
      },
    ],
    tips: [
      '列出你早餐、午餐、晚餐常吃的食物，用英文写下来。',
      '与同学用 Do you like...? / Does she like...? 做调查表。',
    ],
    quizzes: [
      {
        stem: '“tomato”的复数形式是？',
        options: ['tomatos', 'tomatoes', 'tomatoies', 'tomato'],
        answer: 1,
        explanation: '以 o 结尾的部分名词变复数加 -es，tomato → tomatoes。',
      },
      {
        stem: '下列哪个是不可数名词？',
        options: ['apple', 'egg', 'milk', 'pear'],
        answer: 2,
        explanation: 'milk（牛奶）是不可数名词，没有复数形式，不能直接加 a 或数词。',
      },
    ],
  },
  {
    id: 'english-g7-unit7-can-you-play',
    subjectId: 'english',
    grade: '七年级',
    title: 'Unit 1 Can you play the guitar?',
    tagline: '谈才艺、加入社团，学会 can 表示能力。',
    knowledge: [
      {
        term: 'can 的用法',
        text: 'can 是情态动词，表示能力，后接动词原形，没有人称和数的变化：I can swim. / She can play the guitar. / Can you dance? — Yes, I can. / No, I can\'t.',
      },
      {
        term: '才艺与社团',
        text: 'play the guitar（弹吉他）, play the piano（弹钢琴）, play the drums（打鼓）, sing（唱歌）, dance（跳舞）, draw（画画）, swim（游泳）, speak English（说英语）, join the music club（加入音乐社团）。乐器前加 the，棋类、球类前不加。',
      },
      {
        term: '询问加入',
        text: 'What club do you want to join? — I want to join the swimming club. / What can you do? — I can play the piano. / Please call Mr. Brown at 555-1234. want to do sth. 表示想要做某事。',
      },
    ],
    tips: [
      '用 I can... / I can\'t... 各写三句话，介绍自己的才艺。',
      '设计一张社团招新海报，写出需要的能力和联系方式。',
    ],
    quizzes: [
      {
        stem: 'She can ______ the guitar.',
        options: ['play', 'plays', 'playing', 'played'],
        answer: 0,
        explanation: 'can 是情态动词，后面接动词原形 play。',
      },
      {
        stem: 'Tom can play ______ piano, but he can\'t play ______ soccer.',
        options: ['the; the', 'the; /', '/; the', '/; /'],
        answer: 1,
        explanation: '乐器名称前加定冠词 the，球类运动前不加冠词。',
      },
    ],
  },
  {
    id: 'english-g7-unit8-daily-routine',
    subjectId: 'english',
    grade: '七年级',
    title: 'Unit 2 What time do you go to school?',
    tagline: '描述一天的作息，掌握时间表达和一般现在时第三人称单数。',
    knowledge: [
      {
        term: '时间表达',
        text: '整点：six o\'clock；几点几分：six thirty / six fifteen；past 和 to：half past six（6:30）, a quarter to seven（6:45）。What time is it? — It\'s seven o\'clock.',
      },
      {
        term: '日常作息',
        text: 'get up（起床）, brush teeth（刷牙）, take a shower（洗澡）, eat breakfast（吃早饭）, go to school（去上学）, do homework（做作业）, go to bed（上床睡觉）, exercise（锻炼）。',
      },
      {
        term: '一般现在时第三人称单数',
        text: 'He gets up at six thirty. / She brushes teeth and eats breakfast. / What time does he go to school? — He goes to school at seven forty. 主语为第三人称单数时动词加 -s/-es，问句借助 does。',
      },
    ],
    tips: [
      '用英文写一份自己的周末作息表，注意时间表达。',
      '用 What time does your mother/father...? 采访家人的作息。',
    ],
    quizzes: [
      {
        stem: '— What time ______ she take a shower? — At eight o\'clock.',
        options: ['do', 'does', 'is', 'are'],
        answer: 1,
        explanation: '主语 she 是第三人称单数，特殊疑问句借助 does，后面动词用原形。',
      },
      {
        stem: 'He ______ to school at seven forty every day.',
        options: ['go', 'goes', 'going', 'went'],
        answer: 1,
        explanation: 'every day 表示一般现在时，主语 He 是第三人称单数，动词用 goes。',
      },
    ],
  },
  {
    id: 'english-g7-unit9-transportation',
    subjectId: 'english',
    grade: '七年级',
    title: 'Unit 3 How do you get to school?',
    tagline: '问出行方式、路程和时间，用 how / how far / how long 提问。',
    knowledge: [
      {
        term: '交通方式',
        text: 'by bike（骑自行车）, by bus（坐公交车）, by subway（坐地铁）, by train（坐火车）, on foot（步行）, ride a bike（骑车）, take the bus（坐公交）, walk to school（步行上学）。',
      },
      {
        term: '核心句型',
        text: 'How do you get to school? — I ride my bike. / How long does it take? — It takes about 15 minutes. / How far is it from your home to school? — It\'s about 2 kilometers.',
      },
      {
        term: '花费时间',
        text: 'It takes + 时间 + to do sth.：It takes me 20 minutes to get to school. 注意 take 的主语是 it，表示“花费时间”。问距离用 How far，回答用 kilometers / meters。',
      },
    ],
    tips: [
      '画一张从家到学校的路线图，用英文标出交通方式和所需时间。',
      '用 How long / How far 和同伴互相提问。',
    ],
    quizzes: [
      {
        stem: '— ______ is it from your home to school? — It\'s about three kilometers.',
        options: ['How long', 'How far', 'How often', 'How many'],
        answer: 1,
        explanation: '答语表示距离，问距离用 How far。',
      },
      {
        stem: 'It ______ me ten minutes to walk to school.',
        options: ['take', 'takes', 'taking', 'took'],
        answer: 1,
        explanation: '一般现在时中 it 为第三人称单数，动词用 takes。',
      },
    ],
  },
  {
    id: 'english-g7-unit10-school-rules',
    subjectId: 'english',
    grade: '七年级',
    title: 'Unit 4 Don\'t eat in class.',
    tagline: '谈校规与家规，学会祈使句和情态动词 must / have to。',
    knowledge: [
      {
        term: '祈使句',
        text: '表示命令、请求、禁止：Don\'t eat in class. / Don\'t run in the hallways. / Be quiet, please. / Listen to the teacher. 否定祈使句以 Don\'t + 动词原形开头。',
      },
      {
        term: 'must 与 have to',
        text: 'must 表示说话人主观要求“必须”：You must wear a uniform. have to 表示客观需要“不得不”：We have to be on time for class. 否定：mustn\'t 表示禁止，don\'t have to 表示不必。',
      },
      {
        term: '规则与建议',
        text: 'arrive late for class（上课迟到）, run in the hallways（在走廊奔跑）, listen to music（听音乐）, fight（打架）, wear a uniform（穿校服）, bring（带来）, practice（练习）。What are the rules? — We can\'t arrive late for class.',
      },
    ],
    tips: [
      '用英文写出五条班规，尽量使用祈使句或 must / can / can\'t。',
      '讨论：你认为哪条校规最重要？为什么？用英文说一句理由。',
    ],
    quizzes: [
      {
        stem: '______ run in the hallways.',
        options: ['Not', 'Don\'t', 'Doesn\'t', 'No'],
        answer: 1,
        explanation: '否定祈使句用 Don\'t + 动词原形开头。',
      },
      {
        stem: 'You mustn\'t ______ in the library.',
        options: ['talk loudly', 'to talk', 'talking', 'talks'],
        answer: 0,
        explanation: 'mustn\'t 表示禁止，后接动词原形。',
      },
    ],
  },
  {
    id: 'english-g7-unit11-animals',
    subjectId: 'english',
    grade: '七年级',
    title: 'Unit 5 Why do you like pandas?',
    tagline: '谈动物与它们的栖息地，学会用 why / because 说明原因。',
    knowledge: [
      {
        term: '动物与描述词',
        text: 'panda（熊猫）, tiger（老虎）, elephant（大象）, koala（考拉）, lion（狮子）, giraffe（长颈鹿）, cute（可爱的）, lazy（懒散的）, smart（聪明的）, beautiful（美丽的）, scary（吓人的）。',
      },
      {
        term: 'why 与 because',
        text: 'Why do you like pandas? — Because they\'re very cute. / Why does he like koalas? — Because they\'re kind of interesting. 注意 because 不能和 so 同时使用。',
      },
      {
        term: '来自与象征',
        text: 'Where are lions from? — They\'re from South Africa. / Pandas are a symbol of China. / Elephants are in great danger. be from 表示来自；a symbol of 表示……的象征。',
      },
    ],
    tips: [
      '选一种动物，用 4 句话介绍它来自哪里、外形特点和习性。',
      '和同学用 Why do you like...? / Because... 做对话练习。',
    ],
    quizzes: [
      {
        stem: '— Why do you like elephants? — ______ they are smart and friendly.',
        options: ['So', 'Because', 'And', 'But'],
        answer: 1,
        explanation: 'Why 提问原因，答语用 Because 引导。',
      },
      {
        stem: 'Pandas are a symbol ______ China.',
        options: ['of', 'for', 'in', 'to'],
        answer: 0,
        explanation: 'a symbol of... 表示“……的象征”，是固定搭配。',
      },
    ],
  },
  {
    id: 'english-g7-unit12-present-continuous',
    subjectId: 'english',
    grade: '七年级',
    title: 'Unit 6 I\'m watching TV.',
    tagline: '描述正在发生的事，掌握现在进行时和电话用语。',
    knowledge: [
      {
        term: '现在进行时的构成',
        text: 'be (am / is / are) + 动词的 -ing 形式：I\'m watching TV. / She is doing homework. / They are playing soccer. 表示说话时正在进行的动作。',
      },
      {
        term: '动词 -ing 的变化',
        text: '一般加 -ing：read → reading, watch → watching；以不发音的 e 结尾去 e 加 -ing：make → making, write → writing；重读闭音节双写末尾字母加 -ing：run → running, swim → swimming, shop → shopping。',
      },
      {
        term: '现在进行时的问句与电话用语',
        text: 'What are you doing? — I\'m reading a book. / Is he using the computer? — Yes, he is. / Hello? This is Jenny. / May I speak to Laura? 电话中介绍自己用 This is...。',
      },
    ],
    tips: [
      '观察教室里正在发生的事，用现在进行时写五句话。',
      '两人一组模拟打电话，询问对方正在做什么。',
    ],
    quizzes: [
      {
        stem: 'Listen! The birds ______ in the tree.',
        options: ['sing', 'sings', 'are singing', 'sang'],
        answer: 2,
        explanation: 'Listen! 提示动作正在进行，用现在进行时 are singing。',
      },
      {
        stem: 'Look! He ______ a bike.',
        options: ['ride', 'rides', 'is riding', 'rode'],
        answer: 2,
        explanation: 'Look! 提示此刻正在发生，主语 He，用 is riding。',
      },
    ],
  },
]
