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

// 第一个注册的账号视为站长，可以查看通讯录、给站内用户发邮件
const hasAdmin = db.prepare('SELECT 1 AS x FROM users WHERE is_admin = 1 LIMIT 1').get()
if (!hasAdmin) {
  db.exec('UPDATE users SET is_admin = 1 WHERE id = (SELECT MIN(id) FROM users)')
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
