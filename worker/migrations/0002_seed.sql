-- 首次部署时写入默认商品与欢迎公告。
-- 迁移只会执行一次；如果随后用 scripts/export-d1.mjs 导入旧数据，会先清空这几张表再写入真实数据。
INSERT INTO shop_items (name, icon, description, category, price, stock, effect_type, effect_value, effect_duration)
VALUES
  ('铜制书签', '🔖', '刻着元素周期表的黄铜书签，适合夹在实验笔记里。', '收藏', 30, NULL, 'exp_boost', 20, 30),
  ('迷你烧杯', '🧪', '50 mL 迷你烧杯模型，摆在书桌上提醒自己保持好奇。', '实验器材', 80, 50, 'coin_boost', 20, 30),
  ('星尘徽章', '✨', '把一次成功实验的光，收进一枚小小的徽章。', '收藏', 150, 30, 'cosmetic', 0, 0),
  ('研究员笔记本', '📓', '方格内页，专门记录变量、现象和结论。', '学习用品', 220, 20, 'both_boost', 30, 60),
  ('光路明信片', '🌈', '凸透镜成像光路印在明信片上，寄给一起做实验的朋友。', '收藏', 320, NULL, 'cosmetic', 0, 0),
  ('站长签名礼包', '🎁', '站长珍藏的实验灵感包：随机贴纸、书签和一句实验寄语。', '礼包', 480, 10, 'lucky_bag', 30, 45);

INSERT INTO announcements (title, body, pinned, created_by)
SELECT '欢迎来到知理实验室',
  '打开演示、完成练习、发帖、保存实验和加好友都能获得经验与铜币。攒下的铜币可以去商店换学习加成或主页展示，在背包里点「使用」即可生效。站长会在这里发布新功能、活动与维护通知。',
  1,
  (SELECT id FROM users WHERE is_admin = 1 ORDER BY id LIMIT 1);
