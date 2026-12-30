-- 2026-12-30 网站封禁、禁词过滤与公共设置
CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS app_meta (
  key TEXT PRIMARY KEY,
  value TEXT
);

CREATE TABLE IF NOT EXISTS banned_words (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  word TEXT UNIQUE NOT NULL,
  created_by INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO banned_words (word) VALUES
  ('傻逼'), ('傻b'), ('操你妈'), ('草泥马'), ('贱人'), ('脑残'), ('智障'),
  ('去死'), ('约炮'), ('色情'), ('赌博'), ('博彩'), ('刷单'), ('代考'),
  ('加我微信'), ('免费领取'), ('垃圾网站');

INSERT OR REPLACE INTO app_meta (key, value) VALUES ('seed_banned_words_v1', datetime('now'));
