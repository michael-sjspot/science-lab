// 小学英语一年级上册、下册核心主题：字母、问候、颜色、身体、教室、房间与衣物
export const ENGLISH_PRIMARY_G1 = [
  {
    id: 'english-primary-g1a-hello',
    subjectId: 'english',
    grade: '一年级',
    title: 'Unit 1 Hello!',
    tagline: '认识字母 Aa—Ee，学会用 Hello 和 Good morning 向老师同学问好。',
    knowledge: [
      {
        term: '字母 Aa—Ee',
        text: '认识字母 Aa、Bb、Cc、Dd、Ee 的大小写，如 A—apple（苹果）、B—book（书）、C—cat（猫）、D—dog（狗）、E—egg（鸡蛋）。字母书写要占格规范，注意 b 的肚子朝右、d 的肚子朝左，不要写反。',
      },
      {
        term: '问候与自我介绍',
        text: 'Hello! 和 Hi! 都是“你好”，用于见面打招呼；Good morning! 是“早上好”；Goodbye! 和 Bye! 是“再见”。介绍自己说 I\'m...，如 I\'m Lingling. 问对方名字说 What\'s your name? 回答用 My name is... 或 I\'m...。',
      },
      {
        term: '见面小对话',
        text: '— Hello! I\'m Amy. What\'s your name? — My name is Mike. — Goodbye, Amy! — Bye, Mike! 见面问好用 Hello 或 Good morning，分手时说 Goodbye。I\'m 是 I am 的缩写，My name is 后接自己的名字。',
      },
    ],
    tips: [
      '一边写字母一边大声读，给 Aa—Ee 各找一个以它开头的单词。',
      '和同桌用 Hello! I\'m... What\'s your name? 编一段见面对话，并加上动作表演。',
    ],
    quizzes: [
      {
        stem: '早上见到老师，你应该说：',
        options: ['Goodbye!', 'Good morning!', 'Good night!', 'Bye-bye!'],
        answer: 1,
        explanation: 'Good morning! 的意思是“早上好”，是早晨见面时的问候语，所以选它。Goodbye! 和 Bye-bye! 都是“再见”，用于分手时；Good night! 是“晚安”，用于晚上睡觉前，都不符合“早上见到老师”的情境。',
      },
      {
        stem: '— Hello! I\'m Amy. What\'s your name? — ____',
        options: ['Goodbye, Amy!', 'Yes, I am.', 'My name is Mike.', 'Good morning!'],
        answer: 2,
        explanation: '问句 What\'s your name? 是问“你叫什么名字？”，应答出自己的名字，My name is Mike. 意思是“我叫迈克”，符合问句。Goodbye 是道别，Yes, I am. 用于回答一般疑问句，Good morning 是问候语，都没有回答名字。',
      },
    ],
  },
  {
    id: 'english-primary-g1a-colours',
    subjectId: 'english',
    grade: '一年级',
    title: 'Unit 2 Colours',
    tagline: 'red、yellow、blue……用英语说出身边五彩缤纷的颜色。',
    knowledge: [
      {
        term: '颜色词汇',
        text: 'red（红色）、yellow（黄色）、green（绿色）、blue（蓝色）、black（黑色）、white（白色）、orange（橙色）、pink（粉色）。如 a red apple（一个红苹果）、a blue bag（一个蓝书包）。颜色词放在名词前面作定语，如 a green tree。',
      },
      {
        term: '字母 Ff—Jj',
        text: '认识字母 Ff、Gg、Hh、Ii、Jj，如 F—fish（鱼）、G—green（绿色）、H—hat（帽子）、I—ice cream（冰淇淋）、J—juice（果汁）。注意 Gg 的大写占上中两格，小写 g 占中下两格；Ii 的小写 i 上面有一点。',
      },
      {
        term: '询问颜色',
        text: '— What colour is it? — It\'s red. 问“它是什么颜色？”用 What colour is it? 回答用 It\'s + 颜色词。问复数物品说 What colour are they? 回答 They\'re green. 注意 colour 是英式拼写，美式写作 color。',
      },
    ],
    tips: [
      '找一找教室或家里有哪些颜色，用 It\'s red. 向家人介绍。',
      '把颜色词做成小卡片，玩“看颜色说单词”的游戏。',
    ],
    quizzes: [
      {
        stem: '“绿色”的英文是哪一个？',
        options: ['red', 'blue', 'green', 'yellow'],
        answer: 2,
        explanation: 'green 的意思是“绿色”，所以选它。red 是“红色”，blue 是“蓝色”，yellow 是“黄色”，这三个词虽然都是颜色词，但表示的都不是“绿色”，要注意把单词的拼写和意思对应起来记忆。',
      },
      {
        stem: '— What colour is your pencil? — ____',
        options: ['It\'s red.', 'It\'s a red.', 'I\'m red.', 'Yes, it is.'],
        answer: 0,
        explanation: '问句 What colour is your pencil? 是问铅笔的颜色，回答用 It\'s + 颜色词，It\'s red. 意思是“它是红色的”，简洁正确。It\'s a red. 多了一个 a，用法错误；I\'m red. 意思是“我是红色的”，不合句意；Yes, it is. 只用于回答一般疑问句。',
      },
    ],
  },
  {
    id: 'english-primary-g1a-look-at-me',
    subjectId: 'english',
    grade: '一年级',
    title: 'Unit 3 Look at me!',
    tagline: '指一指、说一说，用英语介绍自己的脸、眼睛、鼻子和嘴巴。',
    knowledge: [
      {
        term: '身体部位词汇',
        text: 'face（脸）、eye（眼睛）、ear（耳朵）、nose（鼻子）、mouth（嘴巴）、head（头）、arm（手臂）、hand（手）、leg（腿）、foot（脚）。介绍成双的部位时常用复数，如 two eyes（两只眼睛）、two ears（两只耳朵）、two hands（两只手）。',
      },
      {
        term: '字母 Kk—Oo',
        text: '认识字母 Kk、Ll、Mm、Nn、Oo，如 K—kite（风筝）、L—leg（腿）、M—mouth（嘴巴）、N—nose（鼻子）、O—orange（橙子）。注意 Kk 的大写和小写形状不同，Ll 的小写 l 是一竖，不要和数字 1 混淆。',
      },
      {
        term: '介绍自己的身体',
        text: 'Look at me! 意思是“看我！”。介绍单个部位说 This is my face. 介绍多个部位说 These are my eyes. 提醒别人当心说 Look out! 或 Be careful! 称赞别人说 Cool! Great! 注意 my 表示“我的”，后面要接名词。',
      },
    ],
    tips: [
      '玩“我说你指”的游戏：一人说 nose / eye / mouth，另一人快速指出相应部位。',
      '对着镜子用 This is my... 和 These are my... 介绍自己的身体部位。',
    ],
    quizzes: [
      {
        stem: '“鼻子”的英文是哪一个？',
        options: ['ear', 'eye', 'nose', 'mouth'],
        answer: 2,
        explanation: 'nose 的意思是“鼻子”，所以选它。ear 是“耳朵”，eye 是“眼睛”，mouth 是“嘴巴”，它们都是表示身体部位的单词，但意思和 nose 不同。记忆时可以指着自己的鼻子读 nose，把读音和部位对应起来。',
      },
      {
        stem: 'These ____ my hands.',
        options: ['is', 'are', 'am', 'be'],
        answer: 1,
        explanation: 'These 意思是“这些”，表示复数，后面的 be 动词要用 are，所以 These are my hands. 意思是“这些是我的手”。is 用于单数主语，am 只能和 I 连用，be 是动词原形，不能直接用在 These 后面作谓语。',
      },
    ],
  },
  {
    id: 'english-primary-g1b-classroom',
    subjectId: 'english',
    grade: '一年级',
    title: 'Unit 1 Classroom',
    tagline: '走进教室，认识课桌、椅子、黑板和窗户，学会课堂小指令。',
    knowledge: [
      {
        term: '教室物品词汇',
        text: 'classroom（教室）、desk（课桌）、chair（椅子）、blackboard（黑板）、door（门）、window（窗户）、book（书）、ruler（尺子）、pencil（铅笔）、schoolbag（书包）。如 a desk（一张课桌）、a chair（一把椅子）、a blackboard（一块黑板）。',
      },
      {
        term: '字母 Pp—Tt',
        text: '认识字母 Pp、Qq、Rr、Ss、Tt，如 P—pencil（铅笔）、Q—queen（女王）、R—ruler（尺子）、S—schoolbag（书包）、T—teacher（老师）。注意 Pp 的小写 p 占中下两格，大写 P 占上中两格，书写时不要写反。',
      },
      {
        term: '方位介词与课堂指令',
        text: 'in 表示“在……里面”，on 表示“在……上面”，under 表示“在……下面”，near 表示“在……附近”。如 The book is on the desk. 课堂指令：Open your book.（打开书。）Close the door.（关门。）Stand up.（起立。）Sit down.（坐下。）',
      },
    ],
    tips: [
      '指着教室里的物品，用 This is a... 说出它的英文名称。',
      '听老师或同学说 Open your book. Sit down. 等指令，做出相应动作。',
    ],
    quizzes: [
      {
        stem: 'The schoolbag is ____ the desk. 句意是“书包在课桌下面”，横线处应填：',
        options: ['on', 'in', 'under', 'near'],
        answer: 2,
        explanation: 'under 表示“在……下面”，The schoolbag is under the desk. 就是“书包在课桌下面”，符合中文提示。on 表示“在……上面”，in 表示“在……里面”，near 表示“在……附近”，这三个介词都不能表达“在下面”的意思。',
      },
      {
        stem: '“黑板”的英文是哪一个？',
        options: ['blackboard', 'schoolbag', 'window', 'chair'],
        answer: 0,
        explanation: 'blackboard 由 black（黑色的）和 board（板）组成，意思是“黑板”，所以选它。schoolbag 是“书包”，window 是“窗户”，chair 是“椅子”，它们都是教室里的物品，但都不是“黑板”，要注意区分拼写和词义。',
      },
    ],
  },
  {
    id: 'english-primary-g1b-room',
    subjectId: 'english',
    grade: '一年级',
    title: 'Unit 2 Room',
    tagline: '床、台灯、沙发、盒子——在房间里学会用 Where 问位置。',
    knowledge: [
      {
        term: '房间物品词汇',
        text: 'room（房间）、bed（床）、table（桌子）、sofa（沙发）、lamp（台灯）、TV（电视）、box（盒子）、clock（钟）、phone（电话）。如 a bed（一张床）、a lamp（一盏台灯）、a box（一个盒子）。注意 TV 是大写字母组成的缩写词。',
      },
      {
        term: '字母 Uu—Zz 与字母表',
        text: '认识字母 Uu、Vv、Ww、Xx、Yy、Zz，如 U—umbrella（雨伞）、V—van（面包车）、W—window（窗户）、X—fox（狐狸）、Y—yellow（黄色）、Z—zoo（动物园）。26 个字母按 Aa 到 Zz 的顺序排列，要能完整背诵。',
      },
      {
        term: '询问物品位置',
        text: 'Where is the ball? 是“球在哪里？”回答 It\'s on the bed. 问多个物品用 Where are the books? 回答 They\'re on the table. 单数用 is、It\'s，复数用 are、They\'re，in、on、under 要按位置选用。',
      },
    ],
    tips: [
      '按顺序背诵 26 个字母，再和家长玩“接龙说字母”的游戏。',
      '整理自己的房间，用 The... is on / in / under the... 说一说物品的位置。',
    ],
    quizzes: [
      {
        stem: '— Where are the books? — ____ on the desk.',
        options: ['It\'s', 'They\'re', 'I\'m', 'It'],
        answer: 1,
        explanation: '问句 Where are the books? 中的 books 是复数，回答要用 They\'re 开头，They\'re on the desk. 意思是“它们在书桌上”。It\'s 用于单数物品，I\'m 意思是“我是”，与物品位置无关，It 后面缺少 be 动词，不能单独作谓语。',
      },
      {
        stem: '“台灯”的英文是哪一个？',
        options: ['lamp', 'bed', 'sofa', 'clock'],
        answer: 0,
        explanation: 'lamp 的意思是“台灯”，所以选它。bed 是“床”，sofa 是“沙发”，clock 是“钟”，这些都是房间里常见的物品，但表示的都不是“台灯”。可以指着自己房间里的台灯反复读 lamp，把单词和实物联系起来记忆。',
      },
    ],
  },
  {
    id: 'english-primary-g1b-clothes',
    subjectId: 'english',
    grade: '一年级',
    title: 'Unit 3 Clothes',
    tagline: 'T-shirt、skirt、dress、shoes，学会用英语说衣物，复习 26 个字母。',
    knowledge: [
      {
        term: '衣物词汇',
        text: 'T-shirt（T恤衫）、shirt（衬衫）、skirt（短裙）、dress（连衣裙）、trousers（裤子）、shorts（短裤）、socks（袜子）、shoes（鞋）、coat（外套）、hat（帽子）。其中 trousers、shorts、socks、shoes 通常以复数形式出现。',
      },
      {
        term: '字母与元音字母',
        text: '26 个字母按顺序是 Aa、Bb、Cc……Zz。其中元音字母有 5 个：Aa、Ee、Ii、Oo、Uu，其余 21 个是辅音字母。常见单词首字母：apple—A，book—B，cat—C，dog—D，egg—E，fish—F，green—G，hat—H。',
      },
      {
        term: '穿着与称赞表达',
        text: 'I like my new dress. 是“我喜欢我的新连衣裙”。表示“穿、戴”用 wear，如 I wear a coat. 称赞衣物说 It\'s nice! 问“这是谁的短裙”说 Whose skirt is this? 回答 It\'s my skirt. this 指单数近处，these 指复数。',
      },
    ],
    tips: [
      '打开衣柜，用英语说出每件衣物的名称，并给它们分类。',
      '一边拍手一边按顺序唱字母歌，重点读准 Aa、Ee、Ii、Oo、Uu 五个元音字母。',
    ],
    quizzes: [
      {
        stem: '下列哪个单词通常以复数形式出现？',
        options: ['skirt', 'dress', 'coat', 'trousers'],
        answer: 3,
        explanation: 'trousers 意思是“裤子”，裤腿有两条，通常以复数形式出现，所以选它。skirt（短裙）、dress（连衣裙）、coat（外套）都是单数名词，前面可以加 a，如 a skirt、a dress、a coat，不需要用复数形式。',
      },
      {
        stem: '下列哪一组字母全部是元音字母？',
        options: ['A, B, C', 'A, E, I, O, U', 'B, C, D, F, G', 'A, B, C, D, E'],
        answer: 1,
        explanation: '英语的 26 个字母中有 5 个元音字母，分别是 Aa、Ee、Ii、Oo、Uu，所以 A, E, I, O, U 这一组全部是元音字母。其余三组都混有 B、C、D、F、G 等辅音字母，不是元音字母，要注意区分。',
      },
    ],
  },
]
