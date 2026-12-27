-- 2026-12-27 更新：商店补货、官方社区帖与发布公告。
-- 说明：0002 已执行过，之后若导入过旧数据，原有 6 件商品可能已被清空，
-- 因此这里对 6 件旧商品与 12 件新商品都做「不存在才插入」的幂等补货。

CREATE TABLE IF NOT EXISTS app_meta (key TEXT PRIMARY KEY, value TEXT);

-- ---------- 商店：原有 6 件兜底 ----------
INSERT INTO shop_items (name, icon, description, category, price, stock, effect_type, effect_value, effect_duration)
SELECT '铜制书签', '🔖', '刻着元素周期表的黄铜书签，适合夹在实验笔记里。', '收藏', 30, NULL, 'exp_boost', 20, 30
WHERE NOT EXISTS (SELECT 1 FROM shop_items WHERE name = '铜制书签');

INSERT INTO shop_items (name, icon, description, category, price, stock, effect_type, effect_value, effect_duration)
SELECT '迷你烧杯', '🧪', '50 mL 迷你烧杯模型，摆在书桌上提醒自己保持好奇。', '实验器材', 80, 50, 'coin_boost', 20, 30
WHERE NOT EXISTS (SELECT 1 FROM shop_items WHERE name = '迷你烧杯');

INSERT INTO shop_items (name, icon, description, category, price, stock, effect_type, effect_value, effect_duration)
SELECT '星尘徽章', '✨', '把一次成功实验的光，收进一枚小小的徽章。', '收藏', 150, 30, 'cosmetic', 0, 0
WHERE NOT EXISTS (SELECT 1 FROM shop_items WHERE name = '星尘徽章');

INSERT INTO shop_items (name, icon, description, category, price, stock, effect_type, effect_value, effect_duration)
SELECT '研究员笔记本', '📓', '方格内页，专门记录变量、现象和结论。', '学习用品', 220, 20, 'both_boost', 30, 60
WHERE NOT EXISTS (SELECT 1 FROM shop_items WHERE name = '研究员笔记本');

INSERT INTO shop_items (name, icon, description, category, price, stock, effect_type, effect_value, effect_duration)
SELECT '光路明信片', '🌈', '凸透镜成像光路印在明信片上，寄给一起做实验的朋友。', '收藏', 320, NULL, 'cosmetic', 0, 0
WHERE NOT EXISTS (SELECT 1 FROM shop_items WHERE name = '光路明信片');

INSERT INTO shop_items (name, icon, description, category, price, stock, effect_type, effect_value, effect_duration)
SELECT '站长签名礼包', '🎁', '站长珍藏的实验灵感包：随机贴纸、书签和一句实验寄语。', '礼包', 480, 10, 'lucky_bag', 30, 45
WHERE NOT EXISTS (SELECT 1 FROM shop_items WHERE name = '站长签名礼包');

-- ---------- 商店：新增 12 件（含铜币可轻松兑换的低价商品） ----------
INSERT INTO shop_items (name, icon, description, category, price, stock, effect_type, effect_value, effect_duration)
SELECT '铅笔头橡皮', '✏️', '写错的步骤擦掉重来，草稿纸上的每一笔都算数。', '学习用品', 12, NULL, 'cosmetic', 0, 0
WHERE NOT EXISTS (SELECT 1 FROM shop_items WHERE name = '铅笔头橡皮');

INSERT INTO shop_items (name, icon, description, category, price, stock, effect_type, effect_value, effect_duration)
SELECT '元素周期表贴纸', '🧲', '20 枚常用元素贴纸，贴在水杯和笔记本上随时记。', '学习用品', 20, NULL, 'cosmetic', 0, 0
WHERE NOT EXISTS (SELECT 1 FROM shop_items WHERE name = '元素周期表贴纸');

INSERT INTO shop_items (name, icon, description, category, price, stock, effect_type, effect_value, effect_duration)
SELECT '答题卡书签', '📑', '把易错知识点写上去，下次翻开就能看到。', '学习用品', 25, NULL, 'exp_boost', 10, 30
WHERE NOT EXISTS (SELECT 1 FROM shop_items WHERE name = '答题卡书签');

INSERT INTO shop_items (name, icon, description, category, price, stock, effect_type, effect_value, effect_duration)
SELECT '橡胶塞', '🟤', '密封试管口的好帮手，做气体制备实验时很实用。', '实验器材', 35, NULL, 'cosmetic', 0, 0
WHERE NOT EXISTS (SELECT 1 FROM shop_items WHERE name = '橡胶塞');

INSERT INTO shop_items (name, icon, description, category, price, stock, effect_type, effect_value, effect_duration)
SELECT '玻璃棒', '🥢', '引流、搅拌都靠它，化学实验台上的常客。', '实验器材', 45, NULL, 'coin_boost', 10, 30
WHERE NOT EXISTS (SELECT 1 FROM shop_items WHERE name = '玻璃棒');

INSERT INTO shop_items (name, icon, description, category, price, stock, effect_type, effect_value, effect_duration)
SELECT '迷你放大镜', '🔍', '观察叶片纹理、晶体颗粒，细节里藏着规律。', '实验器材', 60, NULL, 'exp_boost', 15, 30
WHERE NOT EXISTS (SELECT 1 FROM shop_items WHERE name = '迷你放大镜');

INSERT INTO shop_items (name, icon, description, category, price, stock, effect_type, effect_value, effect_duration)
SELECT '小灯泡', '💡', '点亮一次电学实验，也点亮一个晚自习。', '收藏', 40, NULL, 'cosmetic', 0, 0
WHERE NOT EXISTS (SELECT 1 FROM shop_items WHERE name = '小灯泡');

INSERT INTO shop_items (name, icon, description, category, price, stock, effect_type, effect_value, effect_duration)
SELECT '光谱书签', '🌈', '七色渐变书签，标记你读过的每一页。', '收藏', 55, NULL, 'cosmetic', 0, 0
WHERE NOT EXISTS (SELECT 1 FROM shop_items WHERE name = '光谱书签');

INSERT INTO shop_items (name, icon, description, category, price, stock, effect_type, effect_value, effect_duration)
SELECT '星光笔袋', '🌟', '把实验灵感装进去，随身带着走。', '收藏', 90, NULL, 'both_boost', 15, 30
WHERE NOT EXISTS (SELECT 1 FROM shop_items WHERE name = '星光笔袋');

INSERT INTO shop_items (name, icon, description, category, price, stock, effect_type, effect_value, effect_duration)
SELECT '新手实验礼包', '🎒', '刚注册的探索者礼包，内含小额铜币和 20 分钟经验加成。', '礼包', 66, 100, 'lucky_bag', 10, 20
WHERE NOT EXISTS (SELECT 1 FROM shop_items WHERE name = '新手实验礼包');

INSERT INTO shop_items (name, icon, description, category, price, stock, effect_type, effect_value, effect_duration)
SELECT '周末冲刺包', '⏱️', '周末做练习前的能量补给，30 分钟双加成。', '礼包', 128, 50, 'both_boost', 20, 30
WHERE NOT EXISTS (SELECT 1 FROM shop_items WHERE name = '周末冲刺包');

INSERT INTO shop_items (name, icon, description, category, price, stock, effect_type, effect_value, effect_duration)
SELECT '学霸福袋', '🍀', '随机获得铜币，并附赠 45 分钟双加成。', '礼包', 180, 30, 'lucky_bag', 20, 45
WHERE NOT EXISTS (SELECT 1 FROM shop_items WHERE name = '学霸福袋');

-- ---------- 社区：官方新手帖（仅在已有站长账号时写入） ----------
INSERT INTO posts (user_id, title, content)
SELECT (SELECT id FROM users WHERE is_admin = 1 ORDER BY id LIMIT 1),
  '欢迎来到知理实验室：新手探索路线',
  '第一次来可以从三个地方开始：

1. 打开一个互动实验，拖动滑块看现象怎么变（例如光学里的「凸透镜成像」）；
2. 做一组随堂练习，答完立刻看解析，错题会记录在练习页；
3. 进自主实验工坊，把器材拖进实验台自由搭建，保存后还能分享给同学。

遇到问题可以点右上角「更多 → 联系站长」，或者直接在这里发帖提问。'
WHERE EXISTS (SELECT 1 FROM users WHERE is_admin = 1)
  AND NOT EXISTS (SELECT 1 FROM posts WHERE title = '欢迎来到知理实验室：新手探索路线');

INSERT INTO posts (user_id, title, content)
SELECT (SELECT id FROM users WHERE is_admin = 1 ORDER BY id LIMIT 1),
  '工坊自由搭建：从载入示例开始',
  '进入工坊后会默认带一套当前学科的示例装置。

· 左侧是器材栏，拖进中间实验台或点一下即可添加；
· 点选实验台上的器材，右侧会出现可调参数；
· 工具栏可以切换「移动 / 连线 / 删除」；
· 实验结果和实时读数在画布下方；
· 往下翻可以保存实验，或连同配置一起分享到社区。

如果连线总是接不上，先点「载入示例」看看标准接法，再试着自己改。'
WHERE EXISTS (SELECT 1 FROM users WHERE is_admin = 1)
  AND NOT EXISTS (SELECT 1 FROM posts WHERE title = '工坊自由搭建：从载入示例开始');

INSERT INTO posts (user_id, title, content)
SELECT (SELECT id FROM users WHERE is_admin = 1 ORDER BY id LIMIT 1),
  '怎么用随堂练习检验自己学会了没有',
  '每个知识主题都配有直接相关的题目，也可以在练习页按学科做综合练习。

建议的做法：先看现象、猜结论，再去做题；答错不要紧，解析会告诉你每一步为什么。同一道题多练几次，等能不看提示讲清楚思路，这个知识点就真正属于你了。'
WHERE EXISTS (SELECT 1 FROM users WHERE is_admin = 1)
  AND NOT EXISTS (SELECT 1 FROM posts WHERE title = '怎么用随堂练习检验自己学会了没有');

-- ---------- 发布公告 ----------
INSERT INTO announcements (title, body, pinned, active, created_by)
SELECT
  '12 月 27 日更新：导航收敛、工坊三栏、商店补货与安全加固',
  '本次更新已上线：

1. 顶部导航精简为五大学科、工坊、练习、社区；公告、勋章、好友、商店、背包、信箱等入口收进右上角图标与「更多」菜单。
2. 自主实验工坊改为桌面三栏布局：左侧器材栏、中间实验台与结果读数、右侧参数与提示，画布高度不低于 480px；联系实验助教移到右栏下方。
3. 首页年级标注「部分筹备」，缺少内容的学科显示「筹备中」并推荐可先学习的年级；学科页把同一知识点的互动与图文合并到一行展示。
4. 商店补货 12 件新商品，社区上线官方新手帖，空页面补充了行动按钮。
5. 新增 robots.txt、sitemap.xml、分享封面与页面级 SEO；演示与路由按需加载、静态资源长缓存、加载动画与失败重试。
6. 安全加固：接口跨域白名单、关闭 X-Powered-By、补充基础安全响应头。

感谢大家的反馈，欢迎继续在「联系站长」里告诉我们你的想法。',
  1,
  1,
  (SELECT id FROM users WHERE is_admin = 1 ORDER BY id LIMIT 1)
WHERE NOT EXISTS (
  SELECT 1 FROM announcements WHERE title = '12 月 27 日更新：导航收敛、工坊三栏、商店补货与安全加固'
);

INSERT OR REPLACE INTO app_meta (key, value) VALUES ('seed_shop_v2', datetime('now'));
INSERT OR REPLACE INTO app_meta (key, value) VALUES ('seed_official_posts_v1', datetime('now'));
