import { DatabaseSync } from 'node:sqlite'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dbPath = process.env.DB_PATH || path.join(__dirname, '..', 'data.db')

export const db = new DatabaseSync(dbPath)

db.exec('PRAGMA journal_mode = WAL;')
db.exec('PRAGMA foreign_keys = ON;')
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    email TEXT,
    bio TEXT,
    is_admin INTEGER NOT NULL DEFAULT 0,
    is_vice_admin INTEGER NOT NULL DEFAULT 0,
    is_developer INTEGER NOT NULL DEFAULT 0,
    grade TEXT NOT NULL DEFAULT '',
    is_banned INTEGER NOT NULL DEFAULT 0,
    banned_at TEXT,
    ban_reason TEXT,
    banned_by INTEGER,
    coins INTEGER NOT NULL DEFAULT 200,
    exp INTEGER NOT NULL DEFAULT 0,
    showcase_item_id INTEGER,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    demo_id TEXT NOT NULL,
    visits INTEGER NOT NULL DEFAULT 1,
    last_seen_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(user_id, demo_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    demo_id TEXT,
    config TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    post_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS likes (
    post_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (post_id, user_id),
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS experiments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    kind TEXT NOT NULL,
    config TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sender_id INTEGER,
    recipient_id INTEGER NOT NULL,
    sender_name TEXT,
    sender_email TEXT,
    subject TEXT NOT NULL,
    body TEXT NOT NULL,
    kind TEXT NOT NULL DEFAULT 'mail',
    read_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (recipient_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS chat_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sender_id INTEGER NOT NULL,
    recipient_id INTEGER NOT NULL,
    body TEXT NOT NULL,
    read_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (recipient_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS friendships (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    requester_id INTEGER NOT NULL,
    addressee_id INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(requester_id, addressee_id),
    CHECK (requester_id <> addressee_id),
    FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (addressee_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS practice_attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    subject_id TEXT NOT NULL,
    total INTEGER NOT NULL,
    correct INTEGER NOT NULL,
    duration_ms INTEGER,
    detail TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS user_badges (
    user_id INTEGER NOT NULL,
    badge_id TEXT NOT NULL,
    earned_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (user_id, badge_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS shop_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    icon TEXT NOT NULL DEFAULT '🎁',
    description TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT '收藏',
    price INTEGER NOT NULL,
    stock INTEGER,
    active INTEGER NOT NULL DEFAULT 1,
    effect_type TEXT NOT NULL DEFAULT 'cosmetic',
    effect_value INTEGER NOT NULL DEFAULT 0,
    effect_duration INTEGER NOT NULL DEFAULT 0,
    created_by INTEGER,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS inventory (
    user_id INTEGER NOT NULL,
    item_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    acquired_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (user_id, item_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (item_id) REFERENCES shop_items(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS user_buffs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    item_id INTEGER,
    effect_type TEXT NOT NULL,
    effect_value INTEGER NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (item_id) REFERENCES shop_items(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS announcements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    pinned INTEGER NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1,
    created_by INTEGER,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS app_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS banned_words (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    word TEXT UNIQUE NOT NULL,
    created_by INTEGER,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS custom_badges (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    icon TEXT NOT NULL DEFAULT '🏅',
    tier TEXT NOT NULL DEFAULT 'bronze',
    group_name TEXT NOT NULL DEFAULT '学习',
    metric TEXT NOT NULL,
    goal INTEGER NOT NULL DEFAULT 1,
    active INTEGER NOT NULL DEFAULT 1,
    created_by INTEGER,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
  );

  CREATE INDEX IF NOT EXISTS idx_posts_created ON posts (created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_custom_badges_active ON custom_badges (active, id DESC);
  CREATE INDEX IF NOT EXISTS idx_practice_user ON practice_attempts (user_id, id DESC);
  CREATE INDEX IF NOT EXISTS idx_badges_user ON user_badges (user_id);
  CREATE INDEX IF NOT EXISTS idx_comments_post ON comments (post_id);
  CREATE INDEX IF NOT EXISTS idx_friend_addressee ON friendships (addressee_id, status);
  CREATE INDEX IF NOT EXISTS idx_friend_requester ON friendships (requester_id, status);
  CREATE INDEX IF NOT EXISTS idx_messages_recipient ON messages (recipient_id, read_at, id DESC);
  CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages (sender_id, id DESC);
  CREATE INDEX IF NOT EXISTS idx_chat_pair ON chat_messages (sender_id, recipient_id, id DESC);
  CREATE INDEX IF NOT EXISTS idx_chat_recipient ON chat_messages (recipient_id, read_at, id DESC);
  CREATE INDEX IF NOT EXISTS idx_shop_active ON shop_items (active, id DESC);
  CREATE INDEX IF NOT EXISTS idx_inventory_user ON inventory (user_id, updated_at DESC);
  CREATE INDEX IF NOT EXISTS idx_user_buffs ON user_buffs (user_id, expires_at);
  CREATE INDEX IF NOT EXISTS idx_announcements_active ON announcements (active, pinned DESC, id DESC);
`)

// 轻量迁移：旧库补齐后面新增的列
const userColumns = db.prepare('PRAGMA table_info(users)').all()
for (const [name, ddl] of [
  ['last_seen_at', 'ALTER TABLE users ADD COLUMN last_seen_at TEXT'],
  ['email', 'ALTER TABLE users ADD COLUMN email TEXT'],
  ['bio', 'ALTER TABLE users ADD COLUMN bio TEXT'],
  ['is_admin', 'ALTER TABLE users ADD COLUMN is_admin INTEGER NOT NULL DEFAULT 0'],
  ['is_vice_admin', 'ALTER TABLE users ADD COLUMN is_vice_admin INTEGER NOT NULL DEFAULT 0'],
  ['is_developer', 'ALTER TABLE users ADD COLUMN is_developer INTEGER NOT NULL DEFAULT 0'],
  ['grade', "ALTER TABLE users ADD COLUMN grade TEXT NOT NULL DEFAULT ''"],
  ['is_banned', 'ALTER TABLE users ADD COLUMN is_banned INTEGER NOT NULL DEFAULT 0'],
  ['banned_at', 'ALTER TABLE users ADD COLUMN banned_at TEXT'],
  ['ban_reason', 'ALTER TABLE users ADD COLUMN ban_reason TEXT'],
  ['banned_by', 'ALTER TABLE users ADD COLUMN banned_by INTEGER'],
  ['coins', 'ALTER TABLE users ADD COLUMN coins INTEGER NOT NULL DEFAULT 200'],
  ['exp', 'ALTER TABLE users ADD COLUMN exp INTEGER NOT NULL DEFAULT 0'],
  ['showcase_item_id', 'ALTER TABLE users ADD COLUMN showcase_item_id INTEGER'],
]) {
  if (!userColumns.some((c) => c.name === name)) db.exec(ddl)
}

const shopColumns = db.prepare('PRAGMA table_info(shop_items)').all()
for (const [name, ddl] of [
  ['effect_type', "ALTER TABLE shop_items ADD COLUMN effect_type TEXT NOT NULL DEFAULT 'cosmetic'"],
  ['effect_value', 'ALTER TABLE shop_items ADD COLUMN effect_value INTEGER NOT NULL DEFAULT 0'],
  ['effect_duration', 'ALTER TABLE shop_items ADD COLUMN effect_duration INTEGER NOT NULL DEFAULT 0'],
]) {
  if (!shopColumns.some((c) => c.name === name)) db.exec(ddl)
}

db.exec(`
  CREATE INDEX IF NOT EXISTS idx_users_last_seen ON users (last_seen_at);
  CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users (lower(email)) WHERE email IS NOT NULL;
`)

// 第一个注册的账号视为站长，可以查看通讯录、给站内用户发邮件（开发者调试账号不计入）
const hasAdmin = db.prepare('SELECT 1 AS x FROM users WHERE is_admin = 1 AND is_developer = 0 LIMIT 1').get()
if (!hasAdmin) {
  db.exec('UPDATE users SET is_admin = 1 WHERE id = (SELECT MIN(id) FROM users WHERE is_developer = 0)')
}

// 商店初始商品：只在空商店时写入，之后由站长在页面上新。
const shopCount = db.prepare('SELECT COUNT(*) AS n FROM shop_items').get().n
if (shopCount === 0) {
  const insertSeed = db.prepare(`
    INSERT INTO shop_items (name, icon, description, category, price, stock, effect_type, effect_value, effect_duration)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const seeds = [
    ['铜制书签', '🔖', '刻着元素周期表的黄铜书签，适合夹在实验笔记里。', '收藏', 30, null, 'exp_boost', 20, 30],
    ['迷你烧杯', '🧪', '50 mL 迷你烧杯模型，摆在书桌上提醒自己保持好奇。', '实验器材', 80, 50, 'coin_boost', 20, 30],
    ['星尘徽章', '✨', '把一次成功实验的光，收进一枚小小的徽章。', '收藏', 150, 30, 'cosmetic', 0, 0],
    ['研究员笔记本', '📓', '方格内页，专门记录变量、现象和结论。', '学习用品', 220, 20, 'both_boost', 30, 60],
    ['光路明信片', '🌈', '凸透镜成像光路印在明信片上，寄给一起做实验的朋友。', '收藏', 320, null, 'cosmetic', 0, 0],
    ['站长签名礼包', '🎁', '站长珍藏的实验灵感包：随机贴纸、书签和一句实验寄语。', '礼包', 480, 10, 'lucky_bag', 30, 45],
  ]
  for (const row of seeds) insertSeed.run(...row)
}

// 给早期种子商品补上用途，不覆盖站长后来改过的商品。
const seedEffects = [
  ['铜制书签', 'exp_boost', 20, 30],
  ['迷你烧杯', 'coin_boost', 20, 30],
  ['星尘徽章', 'cosmetic', 0, 0],
  ['研究员笔记本', 'both_boost', 30, 60],
  ['光路明信片', 'cosmetic', 0, 0],
  ['站长签名礼包', 'lucky_bag', 30, 45],
]
const updateSeedEffect = db.prepare(`
  UPDATE shop_items
  SET effect_type = ?, effect_value = ?, effect_duration = ?
  WHERE name = ? AND effect_type = 'cosmetic' AND effect_value = 0
`)
for (const [name, type, value, duration] of seedEffects) {
  updateSeedEffect.run(type, value, duration, name)
}

// 首次运行写一条欢迎公告，之后由站长在公告页维护。
const announcementCount = db.prepare('SELECT COUNT(*) AS n FROM announcements').get().n
if (announcementCount === 0) {
  db.prepare(`
    INSERT INTO announcements (title, body, pinned, created_by)
    VALUES (?, ?, 1, (SELECT id FROM users WHERE is_admin = 1 ORDER BY id LIMIT 1))
  `).run(
    '欢迎来到知理实验室',
    '打开演示、完成练习、发帖、保存实验和加好友都能获得经验与铜币。攒下的铜币可以去商店换学习加成或主页展示，在背包里点「使用」即可生效。站长会在这里发布新功能、活动与维护通知。',
  )
}

// ---------- 增量种子：商店补货 & 官方社区帖（只执行一次） ----------

db.exec('CREATE TABLE IF NOT EXISTS app_meta (key TEXT PRIMARY KEY, value TEXT)')
const hasMeta = db.prepare('SELECT 1 AS x FROM app_meta WHERE key = ?')

const seedShopV2 = [
  ['铅笔头橡皮', '✏️', '写错的步骤擦掉重来，草稿纸上的每一笔都算数。', '学习用品', 12, null, 'cosmetic', 0, 0],
  ['元素周期表贴纸', '🧲', '20 枚常用元素贴纸，贴在水杯和笔记本上随时记。', '学习用品', 20, null, 'cosmetic', 0, 0],
  ['答题卡书签', '📑', '把易错知识点写上去，下次翻开就能看到。', '学习用品', 25, null, 'exp_boost', 10, 30],
  ['橡胶塞', '🟤', '密封试管口的好帮手，做气体制备实验时很实用。', '实验器材', 35, null, 'cosmetic', 0, 0],
  ['玻璃棒', '🥢', '引流、搅拌都靠它，化学实验台上的常客。', '实验器材', 45, null, 'coin_boost', 10, 30],
  ['迷你放大镜', '🔍', '观察叶片纹理、晶体颗粒，细节里藏着规律。', '实验器材', 60, null, 'exp_boost', 15, 30],
  ['小灯泡', '💡', '点亮一次电学实验，也点亮一个晚自习。', '收藏', 40, null, 'cosmetic', 0, 0],
  ['光谱书签', '🌈', '七色渐变书签，标记你读过的每一页。', '收藏', 55, null, 'cosmetic', 0, 0],
  ['星光笔袋', '🌟', '把实验灵感装进去，随身带着走。', '收藏', 90, null, 'both_boost', 15, 30],
  ['新手实验礼包', '🎒', '刚注册的探索者礼包，内含小额铜币和 20 分钟经验加成。', '礼包', 66, 100, 'lucky_bag', 10, 20],
  ['周末冲刺包', '⏱️', '周末做练习前的能量补给，30 分钟双加成。', '礼包', 128, 50, 'both_boost', 20, 30],
  ['学霸福袋', '🍀', '随机获得铜币，并附赠 45 分钟双加成。', '礼包', 180, 30, 'lucky_bag', 20, 45],
]

// 默认禁词词库：只写入一次，之后可在后台指令台用 addword / delword 维护。
if (!hasMeta.get('seed_banned_words_v1')) {
  const defaultWords = [
    '傻逼',
    '傻b',
    '操你妈',
    '草泥马',
    '贱人',
    '脑残',
    '智障',
    '去死',
    '约炮',
    '色情',
    '赌博',
    '博彩',
    '刷单',
    '代考',
    '加我微信',
    '免费领取',
    '垃圾网站',
  ]
  const insertWord = db.prepare('INSERT OR IGNORE INTO banned_words (word) VALUES (?)')
  for (const word of defaultWords) insertWord.run(word)
  db.prepare("INSERT OR REPLACE INTO app_meta (key, value) VALUES ('seed_banned_words_v1', datetime('now'))").run()
}

if (!hasMeta.get('seed_shop_v2')) {
  const insertExtraShop = db.prepare(`
    INSERT INTO shop_items (name, icon, description, category, price, stock, effect_type, effect_value, effect_duration)
    SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?
    WHERE NOT EXISTS (SELECT 1 FROM shop_items WHERE name = ?)
  `)
  for (const row of seedShopV2) insertExtraShop.run(...row, row[0])
  db.prepare("INSERT OR REPLACE INTO app_meta (key, value) VALUES ('seed_shop_v2', datetime('now'))").run()
}

const officialPosts = [
  [
    '欢迎来到知理实验室：新手探索路线',
    '第一次来可以从三个地方开始：\n\n1. 打开一个互动实验，拖动滑块看现象怎么变（例如光学里的「凸透镜成像」）；\n2. 做一组随堂练习，答完立刻看解析，错题会记录在练习页；\n3. 进自主实验工坊，把器材拖进实验台自由搭建，保存后还能分享给同学。\n\n遇到问题可以点右上角「更多 → 联系站长」，或者直接在这里发帖提问。',
  ],
  [
    '工坊自由搭建：从载入示例开始',
    '进入工坊后会默认带一套当前学科的示例装置。\n\n· 左侧是器材栏，拖进中间实验台或点一下即可添加；\n· 点选实验台上的器材，右侧会出现可调参数；\n· 工具栏可以切换「移动 / 连线 / 删除」；\n· 实验结果和实时读数在画布下方；\n· 往下翻可以保存实验，或连同配置一起分享到社区。\n\n如果连线总是接不上，先点「载入示例」看看标准接法，再试着自己改。',
  ],
  [
    '怎么用随堂练习检验自己学会了没有',
    '每个知识主题都配有直接相关的题目，也可以在练习页按学科做综合练习。\n\n建议的做法：先看现象、猜结论，再去做题；答错不要紧，解析会告诉你每一步为什么。同一道题多练几次，等能不看提示讲清楚思路，这个知识点就真正属于你了。',
  ],
]

if (!hasMeta.get('seed_official_posts_v1')) {
  const admin = db.prepare('SELECT id FROM users WHERE is_admin = 1 ORDER BY id LIMIT 1').get()
  if (admin) {
    const insertOfficialPost = db.prepare(`
      INSERT INTO posts (user_id, title, content)
      SELECT ?, ?, ?
      WHERE NOT EXISTS (SELECT 1 FROM posts WHERE title = ?)
    `)
    for (const [title, content] of officialPosts) insertOfficialPost.run(admin.id, title, content, title)
    db.prepare("INSERT OR REPLACE INTO app_meta (key, value) VALUES ('seed_official_posts_v1', datetime('now'))").run()
  }
}

// 本次发版公告（与 worker/migrations/0004_shop_posts_release.sql 保持一致），只写一次。
if (!hasMeta.get('release_announcement_20261227')) {
  const releaseTitle = '12 月 27 日更新：导航收敛、工坊三栏、商店补货与安全加固'
  const exists = db.prepare('SELECT 1 AS x FROM announcements WHERE title = ?').get(releaseTitle)
  if (!exists) {
    db.prepare(`
      INSERT INTO announcements (title, body, pinned, active, created_by)
      VALUES (?, ?, 1, 1, (SELECT id FROM users WHERE is_admin = 1 ORDER BY id LIMIT 1))
    `).run(
      releaseTitle,
      `本次更新已上线：

1. 顶部导航精简为五大学科、工坊、练习、社区；公告、勋章、好友、商店、背包、信箱等入口收进右上角图标与「更多」菜单。
2. 自主实验工坊改为桌面三栏布局：左侧器材栏、中间实验台与结果读数、右侧参数与提示，画布高度不低于 480px；联系实验助教移到右栏下方。
3. 首页年级标注「部分筹备」，缺少内容的学科显示「筹备中」并推荐可先学习的年级；学科页把同一知识点的互动与图文合并到一行展示。
4. 商店补货 12 件新商品，社区上线官方新手帖，空页面补充了行动按钮。
5. 新增 robots.txt、sitemap.xml、分享封面与页面级 SEO；演示与路由按需加载、静态资源长缓存、加载动画与失败重试。
6. 安全加固：接口跨域白名单、关闭 X-Powered-By、补充基础安全响应头。

感谢大家的反馈，欢迎继续在「联系站长」里告诉我们你的想法。`,
    )
  }
  db.prepare("INSERT OR REPLACE INTO app_meta (key, value) VALUES ('release_announcement_20261227', datetime('now'))").run()
}
