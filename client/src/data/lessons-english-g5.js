// 人教版（PEP）英语五年级上册 Unit 1、4、5 及五年级下册 Unit 1、2、4
export const ENGLISH_PRIMARY_G5 = [
  {
    id: 'english-primary-g5a-whats-he-like',
    subjectId: 'english',
    grade: '五年级',
    title: 'Unit 1 What\'s he like?',
    tagline: '认识性格各异的老师，用 What\'s he like? 学会询问和描述人物。',
    knowledge: [
      {
        term: '性格与外貌词汇',
        text: 'old（年老的）、young（年轻的）、funny（滑稽可笑的）、kind（友善的）、strict（严厉的）、polite（有礼貌的）、hard-working（工作努力的）、helpful（乐于助人的）、clever（聪明的）、shy（害羞的）。strict 强调对规则要求严格，kind 强调待人友善；hard-working 中间有连字符，拼写不要漏。',
      },
      {
        term: '询问人物性格',
        text: '询问某人的性格或外貌用 What\'s he like?，回答用 He is kind. / He\'s very funny.。注意不要和 What does he like? 混淆，后者问的是“他喜欢什么”。主语不同，be 动词也要变化：I am shy. He is clever. They are helpful.',
      },
      {
        term: '一般疑问句与称呼',
        text: '确认某人的特点用一般疑问句，把 Is 提到主语前：Is he young? Yes, he is. / No, he isn\'t. He\'s old.。否定回答用 isn\'t = is not，不能说 No, he doesn\'t.。回答时用 he 或 she 代替人名。Mr 意为“先生”，Miss 指未婚小姐，Mrs 指太太，Ms 指女士，后接姓氏。',
      },
    ],
    tips: [
      '把性格词和对应的人物照片配对，用 He is... / She is... 各说一句话。',
      '区分 What\'s he like?（他是什么样的人）和 What does he like?（他喜欢什么）。',
    ],
    quizzes: [
      {
        stem: '— ______ your music teacher like? — He is very kind.',
        options: ['Who\'s', 'What\'s', 'What does', 'How'],
        answer: 1,
        explanation: '答语 He is very kind. 是在描述音乐老师的性格，询问“他是什么样的人”要用固定句型 What\'s ... like?，其中 What\'s = What is。Who\'s 用来询问“谁”，What does 后面应接动词原形 like，How 不能与 like 搭配表示“什么样”。kind 意为“友善的、体贴的”，所以问的不是身份或喜好，应该选 What\'s。',
      },
      {
        stem: '— Is your sister shy? — No, she ______. She ______ very funny.',
        options: ['isn\'t; isn\'t', 'is; is', 'isn\'t; is', 'is; isn\'t'],
        answer: 2,
        explanation: '问句 Is your sister shy? 用 be 动词 Is 提问，否定回答是 No, she isn\'t.，所以第一空填 isn\'t；后句说“她非常滑稽”，表示肯定，主语 she 后用 is，因此第二空填 is。isn\'t = is not，不能选 is；后句若填 isn\'t 则前后矛盾。问句中 your sister 是第三人称单数，答语用 she 指代。完整句子是 No, she isn\'t. She is very funny.，所以选 isn\'t; is。',
      },
    ],
  },
  {
    id: 'english-primary-g5a-what-can-you-do',
    subjectId: 'english',
    grade: '五年级',
    title: 'Unit 4 What can you do?',
    tagline: '唱歌、弹琵琶、练功夫、画漫画——用 can 展示自己的本领。',
    knowledge: [
      {
        term: '才艺与活动短语',
        text: 'sing English songs（唱英文歌）、play the pipa（弹琵琶）、do kung fu（练功夫）、draw cartoons（画漫画）、play basketball（打篮球）、play ping-pong（打乒乓球）、speak English（说英语）、swim（游泳）。play 与乐器连用要加 the；与球类连用不加 the。',
      },
      {
        term: 'can 的用法',
        text: 'can 是情态动词，表示“能、会”，后面必须接动词原形，没有人称和数的变化，不能加 -s，也不能在 can 后加 to。如：I can swim. She can play the piano.。否定形式是 can\'t = cannot，如：I can\'t play the pipa.。把 can 提到主语前就变成一般疑问句，回答用 can 或 can\'t。',
      },
      {
        term: '询问才艺与活动安排',
        text: '询问会做什么用 What can you do for the party?，回答 I can sing English songs.。询问会不会某项才艺用 Can you...? / Can he...?，肯定回答 Yes, I can.，否定回答 No, I can\'t.。We\'ll = We will，后接动词原形。',
      },
    ],
    tips: [
      '列出自己会做的三件事和不会做的一件事，用 I can... / I can\'t... 写下来。',
      '记住 play the pipa 与 play basketball 的区别：乐器前用 the，球类前不用 the。',
    ],
    quizzes: [
      {
        stem: '— Can you play ______ pipa? — No, I ______. But I can play ______ basketball.',
        options: ['the; can\'t; /', 'the; can\'t; the', '/; can\'t; /', 'the; can; /'],
        answer: 0,
        explanation: 'play 与乐器名称连用时，乐器前要加定冠词 the，所以第一空填 the，play the pipa 表示“弹琵琶”。问句 Can you...? 的否定回答是 No, I can\'t.，第二空填 can\'t。play 与球类运动连用时，球类前不加冠词，所以第三空用 /，play basketball 表示“打篮球”。can 表示肯定不符合 No，故排除含 can 的选项；球类前加 the 也不对，因此选 the; can\'t; /。',
      },
      {
        stem: '— What ______ she do for the party? — She can ______ English songs.',
        options: ['does; sing', 'can; sing', 'can; sings', 'is; sing'],
        answer: 1,
        explanation: '问句问“她为聚会能做什么”，用 What can she do...?，can 是情态动词，提前构成特殊疑问句，后面用动词原形 do，所以第一空填 can，不能填 does 或 is。答语中 can 后也必须接动词原形，sing 不能加 -s，所以第二空填 sing，不能填 sings。完整问句是 What can she do for the party?，因此选 can; sing。',
      },
    ],
  },
  {
    id: 'english-primary-g5a-there-is-a-big-bed',
    subjectId: 'english',
    grade: '五年级',
    title: 'Unit 5 There is a big bed',
    tagline: '用 There be 和方位介词介绍房间，让每件物品都有自己的位置。',
    knowledge: [
      {
        term: '房间物品词汇',
        text: 'clock（时钟）、plant（植物）、bottle（瓶子）、bike（自行车）、photo（照片）、bed（床）、desk（书桌）、computer（电脑）、bedroom（卧室）、house（房子）、garden（花园）。photo 的复数是 photos，不要写成 photoes；常与 There is / There are 连用。',
      },
      {
        term: 'There be 句型',
        text: 'There be 表示“某处有某物”。There is 后接单数名词或不可数名词，如 There is a big bed.；There are 后接复数名词。否定句在 be 后加 not，如 There isn\'t a clock.；疑问句把 be 提前，如 Is there a bike? Yes, there is.。',
      },
      {
        term: '方位介词',
        text: 'in front of 表示“在……前面”；behind 表示“在……后面”；above 表示“在……上方”，如 above the bed；beside 表示“在……旁边”；between...and... 表示“在……和……之间”。这些介词后接名词或代词宾格。单数回答用 It\'s...，复数用 They\'re...。',
      },
    ],
    tips: [
      '用 There is / There are 描述自己的卧室，至少写出五句话。',
      '画一张房间简图，用 in front of、behind、above、beside、between 标出物品位置。',
    ],
    quizzes: [
      {
        stem: 'There ______ a clock above the bed, and there ______ two photos on the wall.',
        options: ['are; is', 'is; is', 'is; are', 'are; are'],
        answer: 2,
        explanation: 'There be 句型中，be 动词由后面的名词决定。第一空后是 a clock，单数名词，所以用 is；第二空后是 two photos，复数名词，所以用 are。不能说 There are a clock，也不能因为前面用了 is 就让后面的 be 跟着用 is。句中有两个并列的 there be 结构，要分别根据后面的主语选择，因此答案是 is; are，选第三项。',
      },
      {
        stem: 'The bike is ______ the house. We can see it when we stand in front of the house.',
        options: ['behind', 'in front of', 'above', 'between'],
        answer: 1,
        explanation: '句意是“自行车在房子前面，当我们站在房子前面时能看到它”。in front of 表示“在……前面”，符合语境。behind 表示“在……后面”，那样站在前面就看不到；above 表示“在……上方”，自行车通常不悬在房子上方；between 表示“在……之间”，后面通常要接 and 连接两个对象，不能直接接 the house。因此选 in front of。',
      },
    ],
  },
  {
    id: 'english-primary-g5b-my-day',
    subjectId: 'english',
    grade: '五年级',
    title: 'Unit 1 My day',
    tagline: '从起床到睡觉，用频率副词和时间表达介绍自己充实的一天。',
    knowledge: [
      {
        term: '日常活动短语',
        text: 'do morning exercises（做早操）、eat breakfast（吃早饭）、have English class（上英语课）、play sports（做运动）、eat dinner（吃晚饭）、clean my room（打扫房间）、go for a walk（散步）。这些短语常用来描述一天的安排，注意动词与名词的固定搭配。',
      },
      {
        term: '频率副词',
        text: 'always（总是）、usually（通常）、often（经常）、sometimes（有时）是频率副词。它们通常放在实义动词前，如 I usually get up at seven o\'clock.。但在 be 动词后要放在 be 后面，如 He is always busy.。提问频率可用 How often...?。注意不能把 usually 放在句末。',
      },
      {
        term: 'When 与 What 疑问句',
        text: 'When do you get up? I usually get up at 7 o\'clock.；What do you do on the weekend? I often go for a walk.。主语是第三人称单数时用 When does she finish class? She finishes class at 1 o\'clock.。',
      },
    ],
    tips: [
      '用 usually、often、sometimes、always 各写一句自己的日常作息。',
      '采访一位家人，用 When do you...? 和 What do you do...? 记录他的一天。',
    ],
    quizzes: [
      {
        stem: '— When ______ your mother get up? — She ______ gets up at six o\'clock.',
        options: ['do; usually', 'does; usually', 'does; usual', 'is; usually'],
        answer: 1,
        explanation: '主语 your mother 是第三人称单数，特殊疑问句要借助助动词 does，且后面的实义动词 get 用原形，所以第一空填 does，不能填 do；is 不能与实义动词原形 get 构成疑问句。第二空修饰动词 gets up，要用频率副词 usually，不能用人称代词或形容词 usual。完整句子是 When does your mother get up? She usually gets up at six o\'clock.，因此选 does; usually。',
      },
      {
        stem: 'My father ______ busy on weekdays, so he has little time to play sports.',
        options: ['is always', 'always is', 'always', 'does always'],
        answer: 0,
        explanation: '句中 busy 是形容词，前面需要 be 动词 is 构成系表结构。always 是频率副词，放在 be 动词后、行为动词前，所以正确语序是 is always，不能写成 always is。always 单独不能充当谓语，does 也不能直接与形容词 busy 搭配。完整句子是 My father is always busy on weekdays.，因此选 is always。',
      },
    ],
  },
  {
    id: 'english-primary-g5b-favourite-season',
    subjectId: 'english',
    grade: '五年级',
    title: 'Unit 2 My favourite season',
    tagline: '春夏秋冬各有风景，用 Which season do you like best? 说出你最爱的一季。',
    knowledge: [
      {
        term: '季节与天气词汇',
        text: 'spring（春天）、summer（夏天）、autumn（秋天）、winter（冬天）、season（季节）；autumn 和 fall 都表示“秋天”。描述天气可用 warm（温暖的）、hot（炎热的）、cool（凉爽的）、cold（寒冷的）、windy（多风的）、sunny（晴朗的）。如 In spring, it is warm and windy.',
      },
      {
        term: '询问最喜欢的季节',
        text: 'Which season do you like best? I like spring best.；What\'s your favourite season? My favourite season is autumn.。询问原因用 Why? 回答用 Because...。回答 Why 的问题时用 because 说明原因。',
      },
      {
        term: '季节活动与 because',
        text: 'go on a picnic（去野餐）、go swimming（去游泳）、pick apples（摘苹果）、make a snowman（堆雪人）是季节活动。表达原因常用 because：I like autumn best because I can pick apples.。because 后接完整句子，不能与 so 连用。',
      },
    ],
    tips: [
      '制作一张四季卡片，写出每个季节的天气、活动和喜欢的原因。',
      '用 Which season do you like best? 调查三位同学最喜欢的季节及原因。',
    ],
    quizzes: [
      {
        stem: '— ______ do you like spring best? — Because the weather is warm and there are beautiful flowers.',
        options: ['How', 'When', 'Why', 'Which'],
        answer: 2,
        explanation: '答语 Because the weather is warm and there are beautiful flowers. 用 because 说明喜欢春天的原因，因此问句要用 Why 提问原因。How 询问方式或状况，When 询问时间，Which 询问“哪一个”，都不能与 because 答语形成合理的问答。答语中的 because 是判断问句的关键提示。问句意为“你为什么最喜欢春天？”，所以选 Why。',
      },
      {
        stem: 'I like summer best ______ I can go swimming with my friends.',
        options: ['because', 'so', 'but', 'or'],
        answer: 0,
        explanation: '前半句说“我最喜欢夏天”，后半句“我可以和朋友去游泳”是喜欢夏天的原因，需要用 because 引导原因状语从句，意为“因为”。so 表示结果，but 表示转折，or 表示选择，都不符合这里的因果关系。还要注意 because 不能和 so 同时使用，不能说 Because..., so...。因此选 because。',
      },
    ],
  },
  {
    id: 'english-primary-g5b-when-is-art-show',
    subjectId: 'english',
    grade: '五年级',
    title: 'Unit 4 When is the art show?',
    tagline: '学会序数词和日期表达，用 When is...? 询问活动与生日的时间。',
    knowledge: [
      {
        term: '序数词与缩写',
        text: 'first（第一）、second（第二）、third（第三）、fifth（第五）、twelfth（第十二）、twentieth（第二十）。规则：一般加 -th；five→fifth，twelve→twelfth，twenty→twentieth，几十几只变个位。缩写 1st、2nd、3rd 特殊。',
      },
      {
        term: '询问日期与介词',
        text: '询问日期用 When is...?，如 When is the art show? It\'s on May 1st.。When is your birthday? My birthday is on April 4th.。具体日期前用 on，只提月份或年份时用 in，如 The school trip is in October.。',
      },
      {
        term: '活动与 will 表达',
        text: '常见活动：art show（艺术展）、reading festival（阅读节）、sports meet（运动会）。will 是情态助动词，表示将来，后接动词原形，如 I will cook noodles for her.，I will 可缩写为 I\'ll。疑问句把 will 提前，否定形式为 won\'t。',
      },
    ],
    tips: [
      '把 first 到 thirtieth 的序数词做成卡片，重点记 fifth、twelfth、twentieth 的拼写。',
      '用 When is...? 和 It\'s on... 编写三组关于学校活动日期的问答。',
    ],
    quizzes: [
      {
        stem: '— When is the art show? — It\'s ______ May 1st.',
        options: ['in', 'at', 'for', 'on'],
        answer: 3,
        explanation: 'May 1st 是具体的日期，表示“在具体某一天”要用介词 on，所以 It\'s on May 1st. 表示“它在五月一日”。in 用于月份、年份等较长时间，如 in May；at 用于具体钟点；for 表示“为了”或一段时间，不能表示日期。具体日期前不能用 in、at 或 for，因此选 on。',
      },
      {
        stem: 'My birthday is on June ______.',
        options: ['twenty-three', 'twentieth-three', 'twenty-third', 'twenty-threeth'],
        answer: 2,
        explanation: '表示日期要用序数词。23 的基数词是 twenty-three，变序数词时只把个位数 three 变成 third，其他部分不变，所以是 twenty-third，缩写为 23rd。twenty-three 是基数词，twentieth-three 和 twenty-threeth 拼写错误，都不能用于日期。序数词前常加 the，但日期缩写前可以省略。因此选 twenty-third。',
      },
    ],
  },
]
