// 语文生字词题库：按册次、单元整理六年级与七年级重点字词，并自动生成多种字词练习。
// 每个词条的 pinyin 按字以空格分隔，保证能出“词中某字读音”的题目。

export const CHINESE_WORD_BOOKS = [
  {
    id: 'g6a',
    grade: '六年级',
    name: '六年级上册',
    short: '六上',
    units: [
      {
        id: 'g6a-1',
        name: '第一单元 · 触摸自然',
        lessons: ['chinese-primary-g6-grassland', 'chinese-primary-g6-lilac-knot', 'chinese-primary-g6-three-poems', 'chinese-primary-g6-song-of-the-flower'],
        words: [
          { word: '绿毯', pinyin: 'lǜ tǎn', meaning: '绿色的毯子，文中形容草原一片碧绿。', tip: '“毯”是毛字旁，不要写成“谈”。' },
          { word: '渲染', pinyin: 'xuàn rǎn', meaning: '用水墨或色彩涂抹画面，也比喻夸大地形容。', tip: '“渲”读 xuàn，不读 xuān。' },
          { word: '勾勒', pinyin: 'gōu lè', meaning: '用线条画出轮廓，也指简要描写。', tip: '“勒”在这里读 lè，不读 lēi。' },
          { word: '骏马', pinyin: 'jùn mǎ', meaning: '跑得快的好马。', tip: '“骏”是马字旁，与“俊”“峻”区分。' },
          { word: '羞涩', pinyin: 'xiū sè', meaning: '难为情，态度不自然。', tip: '“涩”是三点水，读 sè。' },
          { word: '幽雅', pinyin: 'yōu yǎ', meaning: '幽静而雅致。', tip: '不要写成“优雅”，这里强调环境幽静。' },
          { word: '参差', pinyin: 'cēn cī', meaning: '长短、高低、大小不齐。', tip: '“参”是多音字，这里读 cēn，不读 cān。' },
          { word: '婆娑', pinyin: 'pó suō', meaning: '形容枝叶纷披、随风舞动的样子。', tip: '“娑”读 suō，不读 shā。' },
        ],
      },
      {
        id: 'g6a-2',
        name: '第二单元 · 革命岁月',
        lessons: ['chinese-primary-g6-long-march', 'chinese-primary-g6-langyashan', 'chinese-primary-g6-founding-ceremony'],
        words: [
          { word: '逶迤', pinyin: 'wēi yí', meaning: '形容道路、山脉等弯弯曲曲连续不断。', tip: '两个字都是“辶”旁，读 wēi yí。' },
          { word: '磅礴', pinyin: 'páng bó', meaning: '气势雄伟、盛大。', tip: '“磅”在这里读 páng，不读 bàng。' },
          { word: '岷山', pinyin: 'mín shān', meaning: '位于四川、甘肃交界一带的山脉。', tip: '“岷”是山字旁，读 mín。' },
          { word: '铁索', pinyin: 'tiě suǒ', meaning: '铁制的链子。', tip: '《七律·长征》中“大渡桥横铁索寒”写出了泸定桥的险。' },
          { word: '日寇', pinyin: 'rì kòu', meaning: '指日本侵略者。', tip: '“寇”是宝盖头，不要写成“冠”。' },
          { word: '崎岖', pinyin: 'qí qū', meaning: '山路不平，也比喻处境艰难。', tip: '两个字都是山字旁，读 qí qū。' },
          { word: '瞻仰', pinyin: 'zhān yǎng', meaning: '恭敬地看。', tip: '“瞻”是目字旁，与“檐”区分。' },
          { word: '屹立', pinyin: 'yì lì', meaning: '像山峰一样高耸而稳固地立着。', tip: '“屹”读 yì，不读 qǐ。' },
        ],
      },
      {
        id: 'g6a-3',
        name: '第三单元 · 有目的地阅读',
        lessons: ['chinese-primary-g6-bamboo-joint', 'chinese-primary-g6-life-on-other-planets'],
        words: [
          { word: '风靡', pinyin: 'fēng mǐ', meaning: '形容事物很风行。', tip: '“靡”读 mǐ，不读 mí。' },
          { word: '悻悻', pinyin: 'xìng xìng', meaning: '恼怒而怨恨的样子。', tip: '“悻”是竖心旁，读 xìng。' },
          { word: '沮丧', pinyin: 'jǔ sàng', meaning: '灰心失望。', tip: '“沮”读 jǔ，不读 zǔ。' },
          { word: '俨然', pinyin: 'yǎn rán', meaning: '形容很像；也形容整齐严肃。', tip: '“俨”读 yǎn。' },
          { word: '颓然', pinyin: 'tuí rán', meaning: '精神不振、失望的样子。', tip: '“颓”读 tuí。' },
          { word: '沧海一粟', pinyin: 'cāng hǎi yī sù', meaning: '大海里的一颗谷粒，比喻非常渺小。', tip: '“粟”是谷子，不要写成“栗”。' },
          { word: '矗立', pinyin: 'chù lì', meaning: '高耸地立着。', tip: '“矗”读 chù，不读 zhù。' },
          { word: '轮廓', pinyin: 'lún kuò', meaning: '物体的外缘线条或大致形状。', tip: '“廓”是广字头，读 kuò。' },
        ],
      },
      {
        id: 'g6a-4',
        name: '第四单元 · 小说天地',
        lessons: ['chinese-primary-g6-bridge-and-poor'],
        words: [
          { word: '咆哮', pinyin: 'páo xiào', meaning: '形容水流奔腾轰鸣，也形容人暴怒喊叫。', tip: '两个字都是口字旁，“咆”读 páo。' },
          { word: '狞笑', pinyin: 'níng xiào', meaning: '凶恶地笑。', tip: '“狞”是反犬旁，读 níng。' },
          { word: '放肆', pinyin: 'fàng sì', meaning: '不顾一切，任意妄为。', tip: '“肆”左边是“镸”，不要少写横。' },
          { word: '黎明', pinyin: 'lí míng', meaning: '天快要亮或刚亮的时候。', tip: '“黎”下部是“氺”，不要写成“水”。' },
          { word: '呻吟', pinyin: 'shēn yín', meaning: '因痛苦而发出声音。', tip: '两个字都是口字旁，读 shēn yín。' },
          { word: '黧黑', pinyin: 'lí hēi', meaning: '脸色黑。', tip: '“黧”下部是“黑”，读 lí。' },
          { word: '蜷缩', pinyin: 'quán suō', meaning: '弯曲身体缩在一起。', tip: '“蜷”是虫字旁，读 quán。' },
          { word: '祭奠', pinyin: 'jì diàn', meaning: '为死去的人举行仪式，表示追念。', tip: '“奠”读 diàn，下部是“大”。' },
        ],
      },
      {
        id: 'g6a-5',
        name: '第五单元 · 围绕中心意思写',
        lessons: ['chinese-primary-g6-grassland'],
        words: [
          { word: '苞蕾', pinyin: 'bāo lěi', meaning: '尚未开放的花苞。', tip: '“蕾”读 lěi，不读 léi。' },
          { word: '菜畦', pinyin: 'cài qí', meaning: '种菜的田地，因排列整齐而分畦。', tip: '“畦”是田字旁，读 qí。' },
          { word: '缝隙', pinyin: 'fèng xì', meaning: '裂开或自然露出的窄长空处。', tip: '“缝”在这里读 fèng，不读 féng。' },
          { word: '苔藓', pinyin: 'tái xiǎn', meaning: '生长在阴湿地方的一类小植物。', tip: '两个字都是草字头，读 tái xiǎn。' },
          { word: '斗篷', pinyin: 'dǒu peng', meaning: '披在肩上的无袖外衣。', tip: '“斗”读 dǒu；“篷”是竹字头。' },
          { word: '酱油', pinyin: 'jiàng yóu', meaning: '用豆类发酵制成的调味品。', tip: '“酱”下部是“酉”，不要写成“西”。' },
          { word: '嘴唇', pinyin: 'zuǐ chún', meaning: '口腔周围的肌肉组织。', tip: '“唇”是辰字头下加口，不要写成“晨”。' },
          { word: '浸湿', pinyin: 'jìn shī', meaning: '被水泡湿。', tip: '“浸”读 jìn，不读 qīn。' },
        ],
      },
      {
        id: 'g6a-6',
        name: '第六单元 · 保护环境',
        lessons: ['chinese-primary-g6-only-one-earth'],
        words: [
          { word: '晶莹', pinyin: 'jīng yíng', meaning: '光亮而透明。', tip: '“莹”是草字头下加“玉”，不要写成“萤”。' },
          { word: '摇篮', pinyin: 'yáo lán', meaning: '供婴儿睡的家具，文中比喻地球是人类的摇篮。', tip: '“篮”是竹字头，不要写成“蓝”。' },
          { word: '和蔼', pinyin: 'hé ǎi', meaning: '态度温和，容易接近。', tip: '“蔼”是草字头，不要写成“霭”。' },
          { word: '枯竭', pinyin: 'kū jié', meaning: '水源等干涸，也用尽、穷尽。', tip: '“竭”读 jié，不读 jiē。' },
          { word: '慷慨', pinyin: 'kāng kǎi', meaning: '大方、不吝惜；也指情绪激昂。', tip: '两个字都是竖心旁，读 kāng kǎi。' },
          { word: '滥用', pinyin: 'làn yòng', meaning: '胡乱、过度地使用。', tip: '“滥”是三点水，与“烂”区分。' },
          { word: '璀璨', pinyin: 'cuǐ càn', meaning: '形容珠玉等光彩鲜明。', tip: '两个字都是王字旁，读 cuǐ càn。' },
          { word: '目睹', pinyin: 'mù dǔ', meaning: '亲眼看到。', tip: '“睹”是目字旁，读 dǔ。' },
        ],
      },
      {
        id: 'g6a-7',
        name: '第七单元 · 艺术之美',
        lessons: ['chinese-primary-g6-classical-chinese', 'chinese-primary-g6-moonlight-sonata'],
        words: [
          { word: '鼓琴', pinyin: 'gǔ qín', meaning: '弹琴。', tip: '《伯牙鼓琴》中“善哉乎鼓琴”的“鼓”是弹的意思。' },
          { word: '巍巍', pinyin: 'wēi wēi', meaning: '形容高大。', tip: '“巍”是山字头，读 wēi。' },
          { word: '锦囊玉轴', pinyin: 'jǐn náng yù zhóu', meaning: '用锦缎做的袋子、玉石做的卷轴，形容书画装裱精美。', tip: '“轴”在这里读 zhóu。' },
          { word: '拊掌', pinyin: 'fǔ zhǎng', meaning: '拍手，表示高兴或赞同。', tip: '“拊”是提手旁，读 fǔ。' },
          { word: '谬矣', pinyin: 'miù yǐ', meaning: '错了。', tip: '“谬”读 miù；“矣”是文言语气词。' },
          { word: '谱写', pinyin: 'pǔ xiě', meaning: '写作（乐曲等）。', tip: '“谱”是言字旁，读 pǔ。' },
          { word: '蜡烛', pinyin: 'là zhú', meaning: '用蜡制成的照明物。', tip: '“蜡”是虫字旁，不要写成“腊”。' },
          { word: '陶醉', pinyin: 'táo zuì', meaning: '很满意地沉浸在某种境界里。', tip: '“醉”是酉字旁，读 zuì。' },
        ],
      },
      {
        id: 'g6a-8',
        name: '第八单元 · 走近鲁迅',
        lessons: ['chinese-primary-g6-lu-xun'],
        words: [
          { word: '潮汛', pinyin: 'cháo xùn', meaning: '一年中定期的大潮。', tip: '“汛”是三点水，读 xùn，不读 xìn。' },
          { word: '竹匾', pinyin: 'zhú biǎn', meaning: '用竹篾编成的圆形浅口器具。', tip: '“匾”是匚字框，读 biǎn。' },
          { word: '秕谷', pinyin: 'bǐ gǔ', meaning: '籽粒不饱满的谷子。', tip: '“秕”是禾木旁，读 bǐ，不要写成“批”。' },
          { word: '伶俐', pinyin: 'líng lì', meaning: '聪明、灵活。', tip: '两个字都是单人旁，读 líng lì。' },
          { word: '鹁鸪', pinyin: 'bó gū', meaning: '一种鸟，羽毛黑褐色。', tip: '两个字都是鸟字旁，读 bó gū。' },
          { word: '祭祀', pinyin: 'jì sì', meaning: '旧俗中用供品向神佛或祖先行礼。', tip: '“祀”是示字旁，读 sì。' },
          { word: '胯下', pinyin: 'kuà xià', meaning: '两腿之间。', tip: '“胯”是月字旁，读 kuà。' },
          { word: '明晃晃', pinyin: 'míng huǎng huǎng', meaning: '光亮闪烁的样子。', tip: '“晃”在这里读 huǎng，不读 huàng。' },
        ],
      },
    ],
  },
  {
    id: 'g6b',
    grade: '六年级',
    name: '六年级下册',
    short: '六下',
    units: [
      {
        id: 'g6b-1',
        name: '第一单元 · 民风民俗',
        lessons: ['chinese-primary-g6b-spring-festival', 'chinese-primary-g6b-laba-porridge'],
        words: [
          { word: '初旬', pinyin: 'chū xún', meaning: '每月的头十天。', tip: '“旬”是包字头，读 xún。' },
          { word: '蒜瓣', pinyin: 'suàn bàn', meaning: '大蒜的鳞茎分开后的小瓣。', tip: '“瓣”中间是“瓜”，不要写成“辩”。' },
          { word: '榛子', pinyin: 'zhēn zi', meaning: '一种坚果。', tip: '“榛”是木字旁，读 zhēn。' },
          { word: '翡翠', pinyin: 'fěi cuì', meaning: '一种绿色宝石，也形容绿色。', tip: '两个字都是羽字头，读 fěi cuì。' },
          { word: '通宵达旦', pinyin: 'tōng xiāo dá dàn', meaning: '整整一夜到天亮。', tip: '“宵”是宝盖头，不要写成“霄”。' },
          { word: '截然不同', pinyin: 'jié rán bù tóng', meaning: '界限分明，完全不同。', tip: '“截”读 jié，不读 zǎi。' },
          { word: '搅和', pinyin: 'jiǎo huo', meaning: '搅拌、混合。', tip: '“和”在这里读轻声 huo。' },
          { word: '嘟囔', pinyin: 'dū nang', meaning: '连续不断地小声自言自语。', tip: '两个字都是口字旁，“囔”读轻声 nang。' },
        ],
      },
      {
        id: 'g6b-2',
        name: '第二单元 · 外国文学名著',
        lessons: ['chinese-primary-g6b-robinson', 'chinese-primary-g6b-tom-sawyer'],
        words: [
          { word: '梗概', pinyin: 'gěng gài', meaning: '大略的内容或情节。', tip: '“梗”是木字旁，读 gěng。' },
          { word: '凄凉', pinyin: 'qī liáng', meaning: '寂寞冷落，凄惨。', tip: '“凄”是两点水，不要写成“妻”。' },
          { word: '褴褛', pinyin: 'lán lǚ', meaning: '衣服破烂。', tip: '两个字都是衣字旁，读 lán lǚ。' },
          { word: '处境', pinyin: 'chǔ jìng', meaning: '所处的境地。', tip: '“处”在这里读 chǔ，不读 chù。' },
          { word: '简陋', pinyin: 'jiǎn lòu', meaning: '简单粗陋，不完备。', tip: '“陋”是耳刀旁，读 lòu。' },
          { word: '栅栏', pinyin: 'zhà lán', meaning: '用竹木铁条等做成的阻拦物。', tip: '“栅”在这里读 zhà，不读 shān。' },
          { word: '诧异', pinyin: 'chà yì', meaning: '觉得奇怪。', tip: '“诧”是言字旁，读 chà。' },
          { word: '荒唐', pinyin: 'huāng táng', meaning: '不合情理，离奇。', tip: '“唐”里面是“肀”加“口”。' },
        ],
      },
      {
        id: 'g6b-3',
        name: '第三单元 · 真情流露',
        lessons: ['chinese-primary-g6b-hurry', 'chinese-primary-g6b-robinson'],
        words: [
          { word: '挪移', pinyin: 'nuó yí', meaning: '移动、挪动。', tip: '“挪”是提手旁，读 nuó。' },
          { word: '蒸融', pinyin: 'zhēng róng', meaning: '被蒸发融化。', tip: '“蒸”下部是四点底，读 zhēng。' },
          { word: '徘徊', pinyin: 'pái huái', meaning: '在一个地方来回地走。', tip: '两个字都是双人旁，读 pái huái。' },
          { word: '赤裸裸', pinyin: 'chì luǒ luǒ', meaning: '光着身子，也比喻毫无遮掩。', tip: '“裸”是衣字旁，读 luǒ。' },
          { word: '头涔涔', pinyin: 'tóu cén cén', meaning: '形容流汗不止的样子。', tip: '“涔”是三点水，读 cén。' },
          { word: '泪潸潸', pinyin: 'lèi shān shān', meaning: '形容流泪不止的样子。', tip: '“潸”是三点水，读 shān。' },
          { word: '明媚', pinyin: 'míng mèi', meaning: '景物鲜明可爱。', tip: '“媚”是女字旁，读 mèi。' },
          { word: '耽搁', pinyin: 'dān ge', meaning: '停留；拖延。', tip: '“搁”在这里读轻声 ge。' },
        ],
      },
      {
        id: 'g6b-4',
        name: '第四单元 · 理想信念',
        lessons: ['chinese-primary-g6b-serve-people'],
        words: [
          { word: '焚烧', pinyin: 'fén shāo', meaning: '烧毁。', tip: '“焚”下部是“火”，读 fén。' },
          { word: '千锤万凿', pinyin: 'qiān chuí wàn záo', meaning: '经过千万次锤打凿击，形容历经磨难。', tip: '“凿”读 záo，不读 zhuó。' },
          { word: '幼稚', pinyin: 'yòu zhì', meaning: '年纪小；形容头脑简单。', tip: '“稚”是禾木旁，读 zhì。' },
          { word: '严峻', pinyin: 'yán jùn', meaning: '严厉、严重。', tip: '“峻”是山字旁，不要写成“俊”。' },
          { word: '含糊', pinyin: 'hán hu', meaning: '不明确，不清晰。', tip: '“糊”在这里读轻声 hu。' },
          { word: '抽屉', pinyin: 'chōu ti', meaning: '家具中可以抽拉的匣子。', tip: '“屉”是尸字头，读轻声 ti。' },
          { word: '恐怖', pinyin: 'kǒng bù', meaning: '因受到威胁而害怕。', tip: '“怖”是竖心旁，读 bù。' },
          { word: '奄奄一息', pinyin: 'yǎn yǎn yī xī', meaning: '形容气息微弱，临近死亡。', tip: '“奄”读 yǎn，不读 yān。' },
        ],
      },
      {
        id: 'g6b-5',
        name: '第五单元 · 科学精神',
        lessons: ['chinese-primary-g6b-classical-two', 'chinese-primary-g6-moonlight-sonata'],
        words: [
          { word: '学弈', pinyin: 'xué yì', meaning: '学习下棋。', tip: '“弈”是弓字底，读 yì。' },
          { word: '鸿鹄', pinyin: 'hóng hú', meaning: '天鹅，比喻远大的志向。', tip: '“鹄”是鸟字旁，读 hú。' },
          { word: '专心致志', pinyin: 'zhuān xīn zhì zhì', meaning: '一心一意，集中精神。', tip: '“致”不要写成“至”。' },
          { word: '沧沧凉凉', pinyin: 'cāng cāng liáng liáng', meaning: '寒冷清凉的样子。', tip: '“沧”是三点水，读 cāng。' },
          { word: '诞生', pinyin: 'dàn shēng', meaning: '出生；产生。', tip: '“诞”是言字旁，不要写成“延”。' },
          { word: '机械', pinyin: 'jī xiè', meaning: '利用力学原理组成的装置。', tip: '“械”是木字旁，读 xiè，不读 jiè。' },
          { word: '司空见惯', pinyin: 'sī kōng jiàn guàn', meaning: '看惯了就不觉得奇怪。', tip: '“惯”是竖心旁，读 guàn。' },
          { word: '锲而不舍', pinyin: 'qiè ér bù shě', meaning: '不断地雕刻，比喻有恒心、有毅力。', tip: '“锲”是金字旁，读 qiè。' },
        ],
      },
      {
        id: 'g6b-6',
        name: '第六单元 · 难忘小学生活',
        lessons: ['chinese-primary-g6b-robinson', 'chinese-primary-g6b-tom-sawyer'],
        words: [
          { word: '懵懂', pinyin: 'měng dǒng', meaning: '糊涂，不明事理。', tip: '两个字都是竖心旁，读 měng dǒng。' },
          { word: '忐忑', pinyin: 'tǎn tè', meaning: '心神不定。', tip: '“忐”是上心下，读 tǎn；“忑”是下心，读 tè。' },
          { word: '斑斓', pinyin: 'bān lán', meaning: '色彩错杂灿烂。', tip: '两个字都是文字旁，读 bān lán。' },
          { word: '憧憬', pinyin: 'chōng jǐng', meaning: '向往。', tip: '“憧”是竖心旁，读 chōng，不读 tóng。' },
          { word: '眷恋', pinyin: 'juàn liàn', meaning: '深切地留恋。', tip: '“眷”是目字底，读 juàn。' },
          { word: '扉页', pinyin: 'fēi yè', meaning: '书刊封面后或封底前印有书名等的一页。', tip: '“扉”是户字头，读 fēi。' },
          { word: '朝夕相处', pinyin: 'zhāo xī xiāng chǔ', meaning: '天天在一起生活。', tip: '“朝”读 zhāo，“处”读 chǔ。' },
          { word: '戛然而止', pinyin: 'jiá rán ér zhǐ', meaning: '形容声音突然停止。', tip: '“戛”读 jiá，不读 gā。' },
        ],
      },
    ],
  },
  {
    id: 'g7a',
    grade: '七年级',
    name: '七年级上册（兼七下部分课文）',
    short: '七上',
    units: [
      {
        id: 'g7a-1',
        name: '第一单元 · 四季美景',
        lessons: ['chinese-g7-spring', 'chinese-g7-jinan-winter', 'chinese-g7-wisteria'],
        words: [
          { word: '酝酿', pinyin: 'yùn niàng', meaning: '本义是造酒发酵，文中指各种气息在空气里逐渐形成。', tip: '“酿”是酉字旁，读 niàng，不读 ràng。' },
          { word: '嘹亮', pinyin: 'liáo liàng', meaning: '声音清晰圆润而响亮。', tip: '“嘹”是口字旁，读 liáo。' },
          { word: '烘托', pinyin: 'hōng tuō', meaning: '陪衬、渲染，使主要事物更突出。', tip: '“烘”是火字旁，读 hōng。' },
          { word: '抖擞', pinyin: 'dǒu sǒu', meaning: '振作、奋发。', tip: '“擞”是提手旁，读 sǒu。' },
          { word: '花枝招展', pinyin: 'huā zhī zhāo zhǎn', meaning: '形容姿态优美，文中比喻春天景色妩媚。', tip: '“展”是尸字头，不要写成“辗”。' },
          { word: '贮蓄', pinyin: 'zhù xù', meaning: '储存，积聚。', tip: '“贮”是贝字旁，读 zhù，不读 chǔ。' },
          { word: '澄清', pinyin: 'chéng qīng', meaning: '清亮；使浑浊变清。', tip: '“澄”在这里读 chéng，不读 dèng。' },
          { word: '咄咄逼人', pinyin: 'duō duō bī rén', meaning: '形容气势汹汹，使人难堪。', tip: '“咄”是口字旁，读 duō，不读 chū。' },
        ],
      },
      {
        id: 'g7a-2',
        name: '第二单元 · 至爱亲情',
        lessons: ['chinese-g7-jinan-winter', 'chinese-g7-spring'],
        words: [
          { word: '瘫痪', pinyin: 'tān huàn', meaning: '身体一部分完全或部分丧失运动能力。', tip: '两个字都是病字旁，读 tān huàn。' },
          { word: '侍弄', pinyin: 'shì nòng', meaning: '经营照管。', tip: '“侍”是单人旁，读 shì，不要写成“待”。' },
          { word: '憔悴', pinyin: 'qiáo cuì', meaning: '形容人瘦弱、面色不好。', tip: '两个字都是竖心旁，读 qiáo cuì。' },
          { word: '絮絮叨叨', pinyin: 'xù xù dāo dāo', meaning: '形容说话啰嗦。', tip: '“絮”读 xù，“叨”读 dāo。' },
          { word: '诀别', pinyin: 'jué bié', meaning: '分别（多指不易再见的离别）。', tip: '“诀”是言字旁，不要写成“决”。' },
          { word: '分歧', pinyin: 'fēn qí', meaning: '思想、意见等不一致。', tip: '“歧”是止字旁，读 qí，不要写成“岐”。' },
          { word: '各得其所', pinyin: 'gè dé qí suǒ', meaning: '每个人或事物都得到合适的安排。', tip: '“得”读 dé，不读 děi。' },
          { word: '匿笑', pinyin: 'nì xiào', meaning: '偷偷地笑。', tip: '“匿”是匚字框，读 nì。' },
        ],
      },
      {
        id: 'g7a-3',
        name: '第三单元 · 学习生活',
        lessons: ['chinese-g7-baicaoyuan', 'chinese-g7-analects'],
        words: [
          { word: '确凿', pinyin: 'què záo', meaning: '非常确实。', tip: '“凿”读 záo，不读 zuò。' },
          { word: '轻捷', pinyin: 'qīng jié', meaning: '轻快敏捷。', tip: '“捷”是提手旁，读 jié。' },
          { word: '人迹罕至', pinyin: 'rén jì hǎn zhì', meaning: '少有人来。', tip: '“罕”读 hǎn，不读 hàn。' },
          { word: '人声鼎沸', pinyin: 'rén shēng dǐng fèi', meaning: '形容人声嘈杂喧闹。', tip: '“鼎”读 dǐng，“沸”读 fèi。' },
          { word: '倜傥', pinyin: 'tì tǎng', meaning: '洒脱，不拘束。', tip: '两个字都是单人旁，读 tì tǎng。' },
          { word: '小心翼翼', pinyin: 'xiǎo xīn yì yì', meaning: '形容谨慎小心，一点不敢疏忽。', tip: '“翼”是羽字头，读 yì。' },
          { word: '不求甚解', pinyin: 'bù qiú shèn jiě', meaning: '只求知道个大概，不求深入理解。', tip: '“甚”读 shèn，不读 shén。' },
          { word: '不亦说乎', pinyin: 'bù yì yuè hū', meaning: '不也是很愉快吗？', tip: '“说”是通假字，同“悦”，读 yuè。' },
        ],
      },
      {
        id: 'g7a-4',
        name: '第四单元 · 人生之舟',
        lessons: ['chinese-g7-admonish-son', 'chinese-g7-spring'],
        words: [
          { word: '殉职', pinyin: 'xùn zhí', meaning: '为公务而牺牲生命。', tip: '“殉”是歹字旁，读 xùn，不读 xún。' },
          { word: '热忱', pinyin: 'rè chén', meaning: '热情。', tip: '“忱”是竖心旁，读 chén。' },
          { word: '狭隘', pinyin: 'xiá ài', meaning: '宽度小；心胸不宽广。', tip: '“隘”是耳刀旁，读 ài。' },
          { word: '拈轻怕重', pinyin: 'niān qīng pà zhòng', meaning: '接受工作时挑轻的，害怕重的。', tip: '“拈”是提手旁，读 niān，不读 zhān。' },
          { word: '精益求精', pinyin: 'jīng yì qiú jīng', meaning: '已经很好还要求更好。', tip: '“益”读 yì，不读 yí。' },
          { word: '废墟', pinyin: 'fèi xū', meaning: '城市、村庄遭受破坏后变成的荒凉地方。', tip: '“墟”是提土旁，读 xū。' },
          { word: '坍塌', pinyin: 'tān tā', meaning: '倒塌。', tip: '“坍”是提土旁，读 tān。' },
          { word: '沉默寡言', pinyin: 'chén mò guǎ yán', meaning: '不声不响，很少说话。', tip: '“寡”读 guǎ，不读 guà。' },
        ],
      },
      {
        id: 'g7a-5',
        name: '第五单元 · 动物与人',
        lessons: ['chinese-g7-ahuang'],
        words: [
          { word: '污涩', pinyin: 'wū sè', meaning: '肮脏且不光滑。', tip: '“涩”是三点水，读 sè。' },
          { word: '蜷伏', pinyin: 'quán fú', meaning: '弯着身体卧着。', tip: '“蜷”是虫字旁，读 quán。' },
          { word: '怅然', pinyin: 'chàng rán', meaning: '因不如意而感到不痛快。', tip: '“怅”是竖心旁，读 chàng。' },
          { word: '羞怯', pinyin: 'xiū qiè', meaning: '胆怯、害羞。', tip: '“怯”是竖心旁，读 qiè。' },
          { word: '匍匐', pinyin: 'pú fú', meaning: '爬行；趴着。', tip: '“匍匐”两个字都是包字框，读 pú fú。' },
          { word: '温驯', pinyin: 'wēn xùn', meaning: '温和顺从。', tip: '“驯”是马字旁，读 xùn，不读 xún。' },
          { word: '虐杀', pinyin: 'nüè shā', meaning: '虐待而致死。', tip: '“虐”读 nüè，不读 lüè。' },
          { word: '苫蔽成丘', pinyin: 'shàn bì chéng qiū', meaning: '覆盖遮蔽，堆成小山。', tip: '“苫”在这里读 shàn，不读 shān。' },
        ],
      },
      {
        id: 'g7a-6',
        name: '第六单元 · 想象之翼',
        lessons: ['chinese-g7-emperors-new-clothes'],
        words: [
          { word: '炫耀', pinyin: 'xuàn yào', meaning: '夸耀、显示。', tip: '“炫”是火字旁，读 xuàn。' },
          { word: '称职', pinyin: 'chèn zhí', meaning: '思想水平和工作能力都能胜任所担任的职务。', tip: '“称”在这里读 chèn，不读 chēng。' },
          { word: '妥当', pinyin: 'tuǒ dang', meaning: '稳妥适当。', tip: '“当”在这里读轻声 dang。' },
          { word: '钦差', pinyin: 'qīn chāi', meaning: '皇帝派遣出去办理公务的官员。', tip: '“差”在这里读 chāi，不读 chà。' },
          { word: '滑稽', pinyin: 'huá jī', meaning: '言行引人发笑。', tip: '“稽”读轻声 jī，不读 jì。' },
          { word: '骇人听闻', pinyin: 'hài rén tīng wén', meaning: '使人听了非常吃惊。', tip: '“骇”是马字旁，读 hài。' },
          { word: '随声附和', pinyin: 'suí shēng fù hè', meaning: '自己没有主见，别人怎么说就跟着怎么说。', tip: '“和”在这里读 hè，不读 hé。' },
          { word: '杞人忧天', pinyin: 'qǐ rén yōu tiān', meaning: '比喻不必要的或缺乏根据的忧虑。', tip: '“杞”是木字旁，读 qǐ。' },
        ],
      },
    ],
  },
  {
    id: 'g7b',
    grade: '七年级',
    name: '七年级下册（兼七上部分课文）',
    short: '七下',
    units: [
      {
        id: 'g7b-1',
        name: '第一单元 · 群星闪耀',
        lessons: ['chinese-g7-deng-jiaxian', 'chinese-g7-say-and-do', 'chinese-g7-sunquan'],
        words: [
          { word: '元勋', pinyin: 'yuán xūn', meaning: '立大功的人。', tip: '“勋”是力字旁，读 xūn。' },
          { word: '奠基', pinyin: 'diàn jī', meaning: '打下建筑物的基础，比喻为事业打下基础。', tip: '“奠”读 diàn，不读 zūn。' },
          { word: '选聘', pinyin: 'xuǎn pìn', meaning: '挑选聘用。', tip: '“聘”是耳字旁，读 pìn。' },
          { word: '挚友', pinyin: 'zhì yǒu', meaning: '亲密的朋友。', tip: '“挚”是手字底，读 zhì。' },
          { word: '鞠躬尽瘁', pinyin: 'jū gōng jìn cuì', meaning: '指不辞辛劳，贡献出全部力量。', tip: '“瘁”是病字旁，读 cuì。' },
          { word: '鲜为人知', pinyin: 'xiǎn wéi rén zhī', meaning: '很少有人知道。', tip: '“鲜”在这里读 xiǎn，不读 xiān。' },
          { word: '家喻户晓', pinyin: 'jiā yù hù xiǎo', meaning: '每家每户都知道。', tip: '“喻”是口字旁，读 yù。' },
          { word: '刮目相待', pinyin: 'guā mù xiāng dài', meaning: '用新的眼光看待。', tip: '“相”读 xiāng，不读 xiàng。' },
        ],
      },
      {
        id: 'g7b-2',
        name: '第二单元 · 家国情怀',
        lessons: ['chinese-g7-mulan', 'chinese-g7-sunquan'],
        words: [
          { word: '狂澜', pinyin: 'kuáng lán', meaning: '巨大的波浪，比喻动荡不定的局势。', tip: '“澜”是三点水，读 lán。' },
          { word: '屏障', pinyin: 'píng zhàng', meaning: '像屏风那样起遮挡作用的东西。', tip: '“障”是耳刀旁，读 zhàng。' },
          { word: '哺育', pinyin: 'bǔ yù', meaning: '喂养；培养。', tip: '“哺”是口字旁，读 bǔ，不读 pǔ。' },
          { word: '酣然入梦', pinyin: 'hān rán rù mèng', meaning: '甜美、畅快地入睡。', tip: '“酣”是酉字旁，读 hān。' },
          { word: '咀嚼', pinyin: 'jǔ jué', meaning: '用牙齿磨碎食物，也比喻反复体会。', tip: '“嚼”在这里读 jué，不读 jiáo。' },
          { word: '嗥鸣', pinyin: 'háo míng', meaning: '（野兽）大声嚎叫。', tip: '“嗥”是口字旁，读 háo。' },
          { word: '扑朔迷离', pinyin: 'pū shuò mí lí', meaning: '形容事情错综复杂，难以辨别。', tip: '“朔”读 shuò，不读 sù。' },
          { word: '朔气', pinyin: 'shuò qì', meaning: '北方的寒气。', tip: '“朔”是月字旁，读 shuò。' },
        ],
      },
      {
        id: 'g7b-3',
        name: '第三单元 · 凡人小事',
        lessons: ['chinese-g7-ahuang'],
        words: [
          { word: '震悚', pinyin: 'zhèn sǒng', meaning: '身体因恐惧或过度兴奋而颤动。', tip: '“悚”是竖心旁，读 sǒng。' },
          { word: '诘问', pinyin: 'jié wèn', meaning: '追问、责问。', tip: '“诘”是言字旁，读 jié，不读 jí。' },
          { word: '渴慕', pinyin: 'kě mù', meaning: '非常思慕。', tip: '“慕”是草字头，读 mù，不要写成“幕”。' },
          { word: '伛偻', pinyin: 'yǔ lǚ', meaning: '腰背弯曲。', tip: '两个字都是单人旁，读 yǔ lǚ。' },
          { word: '愧怍', pinyin: 'kuì zuò', meaning: '惭愧。', tip: '“怍”是竖心旁，读 zuò，不读 zhà。' },
          { word: '取缔', pinyin: 'qǔ dì', meaning: '明令取消或禁止。', tip: '“缔”是绞丝旁，读 dì，不要写成“谛”。' },
          { word: '微不足道', pinyin: 'wēi bù zú dào', meaning: '非常渺小，不值得一提。', tip: '“足”读 zú，不读 zhú。' },
          { word: '大庭广众', pinyin: 'dà tíng guǎng zhòng', meaning: '聚集很多人的公共场合。', tip: '“庭”是广字头，不要写成“廷”。' },
        ],
      },
      {
        id: 'g7b-4',
        name: '第四单元 · 修身正己',
        lessons: ['chinese-g7-analects', 'chinese-g7-admonish-son'],
        words: [
          { word: '商酌', pinyin: 'shāng zhuó', meaning: '商量斟酌。', tip: '“酌”是酉字旁，读 zhuó。' },
          { word: '妥帖', pinyin: 'tuǒ tiē', meaning: '恰当，十分合适。', tip: '“帖”在这里读 tiē，不读 tiě。' },
          { word: '拖沓', pinyin: 'tuō tà', meaning: '做事拖拉，不利落。', tip: '“沓”读 tà，不读 tā。' },
          { word: '修葺', pinyin: 'xiū qì', meaning: '修理（建筑物）。', tip: '“葺”是草字头，读 qì。' },
          { word: '悲天悯人', pinyin: 'bēi tiān mǐn rén', meaning: '哀叹时世的艰难，怜惜人们的痛苦。', tip: '“悯”是竖心旁，读 mǐn。' },
          { word: '任重道远', pinyin: 'rèn zhòng dào yuǎn', meaning: '担子很重，路程遥远，比喻责任重大。', tip: '“任”读 rèn，不读 rén。' },
          { word: '如释重负', pinyin: 'rú shì zhòng fù', meaning: '像放下沉重的担子一样，形容心情紧张后的轻松愉快。', tip: '“释”是采字旁加“又”，读 shì。' },
          { word: '心安理得', pinyin: 'xīn ān lǐ dé', meaning: '事情做得合理，心里很坦然。', tip: '“得”读 dé，不读 de。' },
        ],
      },
      {
        id: 'g7b-5',
        name: '第五单元 · 托物言志',
        lessons: ['chinese-g7-wisteria'],
        words: [
          { word: '迸溅', pinyin: 'bèng jiàn', meaning: '向四外溅出。', tip: '“迸”是走之底，读 bèng，不读 bìng。' },
          { word: '伫立', pinyin: 'zhù lì', meaning: '长时间地站着。', tip: '“伫”是单人旁，读 zhù，不要写成“贮”。' },
          { word: '忍俊不禁', pinyin: 'rěn jùn bù jīn', meaning: '忍不住笑了出来。', tip: '“禁”在这里读 jīn，不读 jìn。' },
          { word: '仙露琼浆', pinyin: 'xiān lù qióng jiāng', meaning: '神仙饮用的美酒，形容甘美的汁液。', tip: '“琼”是王字旁，读 qióng。' },
          { word: '盘虬卧龙', pinyin: 'pán qiú wò lóng', meaning: '盘绕的虬龙，形容枝干弯曲有力。', tip: '“虬”是虫字旁，读 qiú。' },
          { word: '孱头', pinyin: 'càn tou', meaning: '软弱无能的人。', tip: '“孱”在这里读 càn，不读 chán。' },
          { word: '猥琐', pinyin: 'wěi suǒ', meaning: '庸俗、不大方。', tip: '“猥”是反犬旁，读 wěi。' },
          { word: '血气方刚', pinyin: 'xuè qì fāng gāng', meaning: '形容年轻人精力正旺盛。', tip: '“血”在这里读 xuè，不读 xiě。' },
        ],
      },
      {
        id: 'g7b-6',
        name: '第六单元 · 科幻探险',
        lessons: ['chinese-g7-mulan', 'chinese-g7-deng-jiaxian'],
        words: [
          { word: '无垠', pinyin: 'wú yín', meaning: '没有边际。', tip: '“垠”是提土旁，读 yín。' },
          { word: '凛冽', pinyin: 'lǐn liè', meaning: '寒冷刺骨。', tip: '两个字都是两点水，读 lǐn liè。' },
          { word: '吞噬', pinyin: 'tūn shì', meaning: '吞食。', tip: '“噬”是口字旁，读 shì。' },
          { word: '羸弱', pinyin: 'léi ruò', meaning: '瘦弱。', tip: '“羸”读 léi，不要和“赢”“嬴”混淆。' },
          { word: '告罄', pinyin: 'gào qìng', meaning: '指财物等用完。', tip: '“罄”下部是“缶”，读 qìng。' },
          { word: '毛骨悚然', pinyin: 'máo gǔ sǒng rán', meaning: '形容十分恐惧。', tip: '“悚”是竖心旁，读 sǒng。' },
          { word: '怏怏不乐', pinyin: 'yàng yàng bù lè', meaning: '形容不满意或不高兴的神情。', tip: '“怏”是竖心旁，读 yàng，不读 yāng。' },
          { word: '惊心动魄', pinyin: 'jīng xīn dòng pò', meaning: '形容使人感受很深，震动很大。', tip: '“魄”是白字旁，读 pò。' },
        ],
      },
    ],
  },
]

export const WORD_GRADE_ORDER = ['六年级', '七年级']

export function wordBooksForGrade(grade) {
  return CHINESE_WORD_BOOKS.filter((book) => book.grade === grade)
}

export function gradesWithWords() {
  return WORD_GRADE_ORDER.filter((grade) => CHINESE_WORD_BOOKS.some((book) => book.grade === grade))
}

export function getWordBook(bookId) {
  return CHINESE_WORD_BOOKS.find((book) => book.id === bookId) || null
}

export function getWordUnit(bookId, unitId) {
  const book = getWordBook(bookId)
  return book?.units.find((unit) => unit.id === unitId) || null
}

export function wordStats() {
  const words = CHINESE_WORD_BOOKS.reduce(
    (sum, book) => sum + book.units.reduce((unitSum, unit) => unitSum + unit.words.length, 0),
    0,
  )
  const units = CHINESE_WORD_BOOKS.reduce((sum, book) => sum + book.units.length, 0)
  return { books: CHINESE_WORD_BOOKS.length, units, words }
}

// 收集符合册次/单元/年级条件的词条，附带出处信息。
export function collectWords({ bookId = 'all', unitId = 'all', grade = '' } = {}) {
  const result = []
  for (const book of CHINESE_WORD_BOOKS) {
    if (grade && book.grade !== grade) continue
    if (bookId !== 'all' && book.id !== bookId) continue
    for (const unit of book.units) {
      if (unitId !== 'all' && unit.id !== unitId) continue
      for (const item of unit.words) {
        result.push({
          ...item,
          grade: book.grade,
          bookId: book.id,
          bookName: book.name,
          unitId: unit.id,
          unitName: unit.name,
          lessonIds: unit.lessons || [],
        })
      }
    }
  }
  return result
}

function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function explanationFor(item, extra = '') {
  const tip = item.tip ? ` ${item.tip}` : ''
  return `${extra}「${item.word}」读作 ${item.pinyin}：${item.meaning}${tip}`.trim()
}

function buildOptions(correct, candidates, keyOf) {
  const seen = new Set([correct])
  const distractors = []
  for (const candidate of shuffle(candidates)) {
    const text = keyOf(candidate)
    if (!text || seen.has(text)) continue
    seen.add(text)
    distractors.push(text)
    if (distractors.length === 3) break
  }
  if (distractors.length < 3) return null
  const options = shuffle([correct, ...distractors])
  return { options, answer: options.indexOf(correct) }
}

function makeQuestion(type, item, pool) {
  const others = pool.filter((candidate) => candidate.word !== item.word)
  if (others.length < 3) return null

  if (type === 'pinyin-to-word') {
    const built = buildOptions(item.word, others, (candidate) => candidate.word)
    if (!built) return null
    return {
      type,
      typeLabel: '看拼音选词',
      stem: `读拼音「${item.pinyin}」，选出正确的词语。`,
      options: built.options,
      answer: built.answer,
      explanation: explanationFor(item),
    }
  }

  if (type === 'word-to-pinyin') {
    const built = buildOptions(item.pinyin, others, (candidate) => candidate.pinyin)
    if (!built) return null
    return {
      type,
      typeLabel: '词语读音',
      stem: `「${item.word}」的正确读音是？`,
      options: built.options,
      answer: built.answer,
      explanation: explanationFor(item),
    }
  }

  if (type === 'word-to-meaning') {
    const built = buildOptions(item.meaning, others, (candidate) => candidate.meaning)
    if (!built) return null
    return {
      type,
      typeLabel: '词语释义',
      stem: `「${item.word}」的意思是？`,
      options: built.options,
      answer: built.answer,
      explanation: explanationFor(item),
    }
  }

  if (type === 'meaning-to-word') {
    const built = buildOptions(item.word, others, (candidate) => candidate.word)
    if (!built) return null
    return {
      type,
      typeLabel: '看释义选词',
      stem: `“${item.meaning}”说的是哪个词语？`,
      options: built.options,
      answer: built.answer,
      explanation: explanationFor(item),
    }
  }

  if (type === 'char-pinyin') {
    const chars = Array.from(item.word)
    const syllables = item.pinyin.split(/\s+/)
    if (chars.length < 2 || chars.length !== syllables.length) return null
    const charIndex = Math.floor(Math.random() * chars.length)
    const targetChar = chars[charIndex]
    const correct = syllables[charIndex]
    const candidates = []
    for (const candidate of others) {
      const cChars = Array.from(candidate.word)
      const cSyllables = candidate.pinyin.split(/\s+/)
      if (cChars.length !== cSyllables.length) continue
      if (cChars[charIndex] === targetChar) continue
      candidates.push({ syllable: cSyllables[charIndex] })
    }
    const built = buildOptions(correct, candidates, (candidate) => candidate.syllable)
    if (!built) return null
    return {
      type,
      typeLabel: '生字读音',
      stem: `「${item.word}」中「${targetChar}」的正确读音是？`,
      options: built.options,
      answer: built.answer,
      explanation: explanationFor(item, `「${targetChar}」在这里读 ${correct}。`),
    }
  }

  return null
}

const QUIZ_TYPES = ['pinyin-to-word', 'word-to-pinyin', 'word-to-meaning', 'meaning-to-word', 'char-pinyin']

// 生成一组字词练习（默认 10 题）。pool 少于 4 个词时返回空数组。
export function buildWordQuiz({ bookId = 'all', unitId = 'all', grade = '', count = 10 } = {}) {
  const pool = collectWords({ bookId, unitId, grade })
  if (pool.length < 4) return []
  const questions = []
  const used = new Set()
  let attempts = 0
  const maxAttempts = count * 12 + 30
  while (questions.length < count && attempts < maxAttempts) {
    attempts += 1
    const item = pool[Math.floor(Math.random() * pool.length)]
    const type = QUIZ_TYPES[Math.floor(Math.random() * QUIZ_TYPES.length)]
    const key = `${item.word}|${type}`
    if (used.has(key)) continue
    const base = makeQuestion(type, item, pool)
    if (!base) continue
    used.add(key)
    questions.push({
      id: `cw-${questions.length + 1}-${item.word}`,
      ...base,
      word: item.word,
      pinyin: item.pinyin,
      meaning: item.meaning,
      tip: item.tip || '',
      grade: item.grade,
      bookId: item.bookId,
      bookName: item.bookName,
      unitName: item.unitName,
      lessonIds: item.lessonIds || [],
    })
  }
  return questions
}
