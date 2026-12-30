// 人教版新目标（Go for it）英语八年级上册 Unit 1、3、6 及八年级下册 Unit 1、4、6
export const ENGLISH_JUNIOR_G8 = [
  {
    id: 'english-junior-g8a-where-did-you-go',
    subjectId: 'english',
    grade: '八年级',
    title: 'Unit 1 Where did you go on vacation?',
    tagline: '回忆假期足迹，用一般过去时和不定代词讲述旅行见闻与感受。',
    knowledge: [
      {
        term: '假期活动与一般过去时',
        text: 'go on vacation（去度假）、go to the mountains（去山区）、go to summer camp（参加夏令营）、go to the beach（去海滩）。描述假期用一般过去时：规则动词加 -ed，如 stayed、visited；不规则动词如 go→went，do→did，take→took，buy→bought。',
      },
      {
        term: '一般过去时的疑问与否定',
        text: 'Where did you go on vacation?；Did you go out with anyone? Yes, I did. / No, I didn\'t.。否定句用 didn\'t + 动词原形。助动词 did 后动词要还原，be 动词用 was / were，如 How was the food? It was delicious.。',
      },
      {
        term: '不定代词与评价形容词',
        text: 'anyone、someone、everyone、no one 指人；anything、something、nothing、everything 指物。形容词修饰不定代词要后置，如 anything special。不定代词作主语时谓语用单数，如 Everyone was on vacation.。评价词：wonderful、boring、terrible。',
      },
    ],
    tips: [
      '用一般过去时写五句话，记录一次假期去了哪里、做了什么、感受如何。',
      '区分 anything special（特别的东西）与 something interesting（有趣的事），注意形容词后置。',
    ],
    quizzes: [
      {
        stem: '— Did you buy ______ for your parents? — Yes, I bought ______ for them.',
        options: ['something; anything', 'anything; something', 'anything; anything', 'something; something'],
        answer: 1,
        explanation: 'anything 和 something 都表示“某物”。一般疑问句 Did you buy...? 中表示“任何东西”常用 anything；肯定答语中表示“某物”用 something。something 一般用于肯定句，anything 一般用于疑问句和否定句。答语是肯定，所以第二空用 something；问句是疑问，所以第一空用 anything。因此选 anything; something。',
      },
      {
        stem: '— How ______ your vacation in Beijing? — It ______ wonderful, and the food ______ delicious.',
        options: ['were; was; were', 'was; were; was', 'was; was; was', 'were; were; were'],
        answer: 2,
        explanation: '问句主语 your vacation 是单数，be 动词用 was，不能用 were；答语主语 It 指 vacation，是单数，用 was；the food 是不可数名词，作主语也看作单数，用 was。虽然 and 连接了两个内容，但两个分句各有自己的主语和 be 动词，要根据各自主语选择。完整句子是 How was your vacation in Beijing? It was wonderful, and the food was delicious.，因此选 was; was; was。',
      },
    ],
  },
  {
    id: 'english-junior-g8a-more-outgoing',
    subjectId: 'english',
    grade: '八年级',
    title: 'Unit 3 I\'m more outgoing than my sister',
    tagline: '比较性格与能力，用比较级说出你和朋友之间的相同与不同。',
    knowledge: [
      {
        term: '比较级的构成',
        text: '比较级用于两者比较。单音节词一般加 -er，如 tall→taller，smart→smarter；辅音字母加 y 结尾变 y 为 i 加 -er，如 funny→funnier；重读闭音节双写末尾字母加 -er，如 big→bigger。多音节词前加 more，如 more outgoing、more hard-working。',
      },
      {
        term: '比较级句型',
        text: '基本句型：A + be / 动词 + 比较级 + than + B，如 Tina is taller than Tara.。much、a little 可修饰比较级。疑问句把 be 动词提前，否定句在 be 后加 not。as...as 中间用原级，如 I work as hard as Tina.，否定式是 not as...as...。',
      },
      {
        term: '朋友异同与短语',
        text: 'be different from（与……不同）、be similar to（与……相似）、the same as（与……相同）、both（两者都）、bring out the best in me（激发我最好的一面）。A true friend reaches for your hand and touches your heart.',
      },
    ],
    tips: [
      '用比较级写三组句子，比较你和好朋友的外貌、性格和爱好。',
      '整理比较级变化表，重点记忆 funny→funnier、big→bigger、outgoing→more outgoing。',
    ],
    quizzes: [
      {
        stem: 'Tina is ______ than Tara, and she is also ______ hard-working.',
        options: ['outgoing; more', 'more outgoing; most', 'outgoinger; more', 'more outgoing; more'],
        answer: 3,
        explanation: 'than 提示要用比较级。outgoing 是多音节形容词，比较级要在前面加 more，不能直接加 -er，也不能写成 outgoinger，所以第一空用 more outgoing。hard-working 也是多音节词，比较级用 more hard-working，most 是最高级，不能与 than 搭配。因此两空分别填 more outgoing 和 more，选最后一项。',
      },
      {
        stem: '— Is Tom ______ than Sam? — No, he isn\'t. Sam is ______ than Tom and works ______.',
        options: ['smart; smarter; harder', 'smarter; smarter; hard', 'smarter; smarter; harder', 'smarter; more smarter; harder'],
        answer: 2,
        explanation: 'smart 是单音节形容词，比较级直接加 -er，所以问句和答语都用 smarter；more smarter 属于双重比较，是错误的。hard 在这里修饰动词 works，是副词，比较级为 harder，表示“更努力地”，不能用原级 hard。答语用 Sam 作主语，比较级同样用 smarter。因此三空依次填 smarter、smarter、harder，选第三项。',
      },
    ],
  },
  {
    id: 'english-junior-g8a-be-going-to-be',
    subjectId: 'english',
    grade: '八年级',
    title: 'Unit 6 I\'m going to study computer science',
    tagline: '谈理想职业与新年决心，用 be going to 规划未来要做什么、怎么做。',
    knowledge: [
      {
        term: '职业词汇与理想',
        text: 'grow up（长大）、computer programmer（程序员）、engineer（工程师）、violinist（小提琴手）、pilot（飞行员）、scientist（科学家）。询问理想：What do you want to be when you grow up? 回答：I want to be an engineer.',
      },
      {
        term: 'be going to 将来时',
        text: 'be going to 表示打算、计划做某事，结构：主语 + am / is / are + going to + 动词原形。如 I\'m going to study computer science. 疑问句把 be 提前，否定句在 be 后加 not，常与 tomorrow、next year 等时间状语连用。',
      },
      {
        term: '新年决心与相关表达',
        text: 'make a resolution 意为“下决心”，常见决心有：take up a new hobby（培养新爱好）、improve my physical health（改善身体健康）。可用 be going to 表达，如 I\'m going to take up a new hobby.；hobby 的复数是 hobbies。',
      },
    ],
    tips: [
      '列出自己的三个新年决心，用 I\'m going to... 写出具体做法。',
      '用 What do you want to be when you grow up? 调查同学的理想职业及打算。',
    ],
    quizzes: [
      {
        stem: '— What do you want to be when you grow up? — I want to be ______ engineer, so I\'m going to ______ math really hard.',
        options: ['an; study', 'a; study', 'an; studying', 'a; studying'],
        answer: 0,
        explanation: 'engineer 意为“工程师”，以元音音素开头，前面用不定冠词 an，不用 a；a 用于辅音音素开头的词前。be going to 后面必须接动词原形，所以第二空用 study，不能用 studying；studying 是动名词，不能直接放在 be going to 后。完整回答是 I want to be an engineer, so I\'m going to study math really hard.，因此选 an; study。',
      },
      {
        stem: 'My cousin ______ a pilot when he grows up. He ______ take flying lessons next year.',
        options: ['is going to be; is going', 'is going to be; is going to', 'are going to be; is going to', 'is going to be; going to'],
        answer: 1,
        explanation: '主语 My cousin 是第三人称单数，be 动词用 is，所以第一空用 is going to be，不能用 are going to be；表示将来会成为飞行员，be going to 后接动词原形 be。第二空主语 He 仍是第三人称单数，be going to 后接动词原形 take，不能省略 is，也不能写成 is going 或 going to。完整句子是 My cousin is going to be a pilot when he grows up. He is going to take flying lessons next year.，因此选 is going to be; is going to。',
      },
    ],
  },
  {
    id: 'english-junior-g8b-whats-the-matter',
    subjectId: 'english',
    grade: '八年级',
    title: 'Unit 1 What\'s the matter?',
    tagline: '描述身体不适、给出合理建议，学会关心自己和他人的健康。',
    knowledge: [
      {
        term: '身体不适的表达',
        text: '询问病情用 What\'s the matter?，意为“你怎么了？”。常见回答：I have a stomachache. / I have a cold. / I have a fever. / I have a sore throat.。have a cold 表示“感冒”，have a fever 表示“发烧”。',
      },
      {
        term: 'should 与健康建议',
        text: 'should 是情态动词，表示“应该”，后接动词原形，没有人称和数的变化；shouldn\'t = should not，表示“不应该”。如：You should lie down and rest. You shouldn\'t eat so much.。疑问句把 should 提到主语前。',
      },
      {
        term: '意外伤害与反身代词',
        text: 'hurt oneself 表示“伤到自己”，如 He hurt himself.；get hit on the head 表示“头部被击中”。反身代词要与主语一致，如 I hurt myself. / She cut herself.。常见反身代词还有 himself、herself、themselves。',
      },
    ],
    tips: [
      '把疾病名称与相应建议连线：have a fever—take your temperature，have a cold—rest。',
      '记住 hurt oneself、cut oneself 中反身代词与主语保持一致，should 后接动词原形。',
    ],
    quizzes: [
      {
        stem: '— I have a bad toothache. What should I do? — You ______ see a dentist and you ______ eat too much sweet food.',
        options: ['should; shouldn\'t', 'shouldn\'t; should', 'should; should', 'shouldn\'t; shouldn\'t'],
        answer: 0,
        explanation: 'should 表示“应该”，shouldn\'t 表示“不应该”，两者后面都接动词原形。牙疼应该去看牙医，所以第一空用 should；吃太多甜食对牙齿不好，应该建议不要吃，所以第二空用 shouldn\'t。若两空都用 should，会变成建议多吃甜食；若用 shouldn\'t，则与看牙医的建议矛盾。因此选 should; shouldn\'t。',
      },
      {
        stem: '— What\'s the matter with Ben? — He ______ on the head and hurt ______.',
        options: ['hit; him', 'got hit; him', 'hit; himself', 'got hit; himself'],
        answer: 3,
        explanation: 'get hit on the head 表示“头部被击中”，句子描述过去发生的事，用过去式 got hit；hurt oneself 表示“伤到自己”，主语 He 对应的反身代词是 himself，不能用宾格 him。He hit on the head 缺少宾语，结构不完整，也不能用 him 与主语 He 指同一人。完整句子是 He got hit on the head and hurt himself.，因此选 got hit; himself。',
      },
    ],
  },
  {
    id: 'english-junior-g8b-why-not-talk-to-parents',
    subjectId: 'english',
    grade: '八年级',
    title: 'Unit 4 Why don\'t you talk to your parents?',
    tagline: '面对家庭与学习压力，学会用 Why don\'t you...? 提出建议、沟通解决。',
    knowledge: [
      {
        term: '成长烦恼与沟通短语',
        text: 'get on with 表示“与……和睦相处”，argue with sb. 表示“与某人争吵”，allow sb. to do sth. 表示“允许某人做某事”，communicate with sb. 表示“与某人沟通”。如 My parents don\'t allow me to hang out with my friends.',
      },
      {
        term: '给出建议的句型',
        text: 'Why don\'t you...? 是提建议句型，后接动词原形，如 Why don\'t you talk to your parents?。还可以用 Maybe you should... / You should... / Why not...?，它们后面也接动词原形。回答时可用 That sounds good. 表示同意。',
      },
      {
        term: 'although, so that 与 until',
        text: 'although 表示“虽然”，引导让步状语从句，不能与 but 或 so 连用。so that 表示“以便、为了”，引导目的状语从句。until 表示“直到”，常用于 not...until... 结构，如 I didn\'t go to bed until he came back.。',
      },
    ],
    tips: [
      '用 Why don\'t you...? 或 Maybe you should... 给遇到烦恼的同学提三条建议。',
      '注意 although 不能与 but 或 so 连用，not...until... 表示“直到……才……”。',
    ],
    quizzes: [
      {
        stem: 'I didn\'t go to bed ______ I finished my homework last night.',
        options: ['although', 'so that', 'until', 'because'],
        answer: 2,
        explanation: 'not...until... 是固定结构，表示“直到……才……”，句意是“昨晚我直到完成作业才上床睡觉”。although 表示“虽然”，so that 表示“以便”，都不能与 didn\'t go to bed 构成“直到……才”的意思；because 表示“因为”，但“因为完成作业”与“没有上床睡觉”逻辑不通，通常应是 because 引导原因说明为什么晚睡。因此选 until。',
      },
      {
        stem: '— I can\'t get on with my parents. They don\'t allow me ______ out with my friends. — Why ______ talk to them?',
        options: ['hang; don\'t you', 'to hang; not you', 'hanging; don\'t you', 'to hang; don\'t you'],
        answer: 3,
        explanation: 'allow sb. to do sth. 是固定搭配，表示“允许某人做某事”，所以第一空用 to hang，不能用动词原形 hang 或动名词 hanging。Why don\'t you...? 是提建议的固定句型，后接动词原形，表示“你为什么不……呢？”，所以第二空用 don\'t you，不能写成 not you。完整句子是 They don\'t allow me to hang out with my friends. Why don\'t you talk to them?，因此选 to hang; don\'t you。',
      },
    ],
  },
  {
    id: 'english-junior-g8b-move-the-mountains',
    subjectId: 'english',
    grade: '八年级',
    title: 'Unit 6 An old man tried to move the mountains.',
    tagline: '走进中国神话与西方童话，用一般过去时和连词讲述故事的起承转合。',
    knowledge: [
      {
        term: '故事词汇与一般过去时',
        text: 'once upon a time（从前）、shoot（射）、remind（提醒）、silly（愚蠢的）、turn into（变成）、hide（隐藏）。这些词常用于神话和童话故事中，讲故事常用一般过去时，如 tell→told，hide→hid，shoot→shot。',
      },
      {
        term: 'so...that..., unless 与 as soon as',
        text: 'so...that... 表示“如此……以至于……”，that 引导结果状语从句，如 The mountains were so big that it took a long time to walk there.。unless 表示“除非；如果不”。as soon as 表示“一……就……”。',
      },
      {
        term: '故事表达与常用短语',
        text: 'remind sb. that... 表示“提醒某人……”，如 This story reminds us that we should never give up.。try to do sth. 表示“努力做某事”，instead of 表示“代替；而不是”，后接名词、代词或动名词。turn into 表示“变成”，give up 表示“放弃”。',
      },
    ],
    tips: [
      '用一般过去时和 so...that...、unless、as soon as 复述愚公移山的故事。',
      '整理故事中的不规则动词过去式：tell→told、make→made、hide→hid、shoot→shot。',
    ],
    quizzes: [
      {
        stem: '______ the Monkey King can hide his tail, he cannot turn himself into a man.',
        options: ['If', 'Although', 'Because', 'Unless'],
        answer: 3,
        explanation: 'unless 表示“除非；如果不”，相当于 if...not，句意是“除非孙悟空能藏起尾巴，否则他不能把自己变成人”。If 表示“如果”，与后半句 cannot 逻辑矛盾；Although 表示“虽然”，代入后句意不通；Because 表示“因为”，也不能表达“除非”的条件关系。因此选 Unless。',
      },
      {
        stem: 'The mountains were ______ big ______ it took a long time to walk to the other side.',
        options: ['so; that', 'such; that', 'too; to', 'so; as'],
        answer: 0,
        explanation: 'so...that... 表示“如此……以至于……”，so 修饰形容词或副词 big，that 引导结果状语从句，符合句意和结构。such...that... 中 such 修饰名词短语，不能直接修饰形容词 big；too...to... 表示“太……而不能……”，to 后接动词原形，不能接句子；so...as... 只用于否定句的比较结构，不表示结果。因此选 so; that。',
      },
    ],
  },
]
