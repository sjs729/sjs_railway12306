-- =============================================================================
--  铁路12306 · 数据库演示脚本（现场演示用）
--  项目：高级网页设计I  作者：24001011009 申家硕
--
--  演示思路：不背概念，直接「改数据库 → 刷新页面 → 页面跟着变」
--
--  用法（MySQL Workbench）：
--    File → Open SQL Script… 打开本文件
--    把光标放在**某一条**语句上，按 ⌘ + Enter 单独执行它（不要整份跑）
--
--  ⚠️ 演示结束后，务必执行文件最下面的「还原」段，把数据改回去
-- =============================================================================

USE railway12306;


-- #############################################################################
--  第 0 步 · 演示前先给老师看一眼：现在库里是什么
--  （两条一起执行：⌘ + Shift + Enter）
-- #############################################################################

SELECT '首页公告条' AS 项目,
       CONCAT(prefix_text, '【', highlight, '】', suffix_text) AS 数据库里的内容
FROM sjs_notices WHERE id = 1;

SELECT '历史搜索' AS 项目,
       GROUP_CONCAT(route ORDER BY sort_order SEPARATOR '  /  ') AS 数据库里的内容
FROM sjs_query_history;


-- #############################################################################
--  第 1 步 · 改首页公告条
--  执行后刷新首页，顶部那行字会跟着变
-- #############################################################################

UPDATE sjs_notices
SET prefix_text = '这条公告',
    highlight   = '刚刚',
    suffix_text = '在 MySQL 里改过'
WHERE id = 1;


-- #############################################################################
--  第 2 步 · 改「查询车票」下方的历史搜索
--  执行后刷新首页，历史第一条会从「普兰店--大连」变成「沈阳--大连」
--  #############################################################################

UPDATE sjs_query_history SET route = '沈阳--大连' WHERE id = 1;


-- #############################################################################
--  第 3 步 · 改功能宫格的第 1 项（可选）
--  执行后刷新首页，「车站大屏」会变成「演示项」
--  #############################################################################

UPDATE sjs_home_services SET name = '演示项' WHERE id = 'station';


-- #############################################################################
--  第 4 步 · 展示数据规模
-- #############################################################################

-- 31 张表清单
SHOW TABLES;

-- 站点字典按行政级别统计（city = 地级市，district = 县级市 / 县 / 市辖区）
SELECT level AS 级别, COUNT(*) AS 数量 FROM sjs_cities GROUP BY level;

-- 站名就是真的：搜几个县城看看
SELECT name AS 站名, pinyin AS 拼音, province AS 省份
FROM sjs_cities
WHERE name IN ('普兰店', '大石桥', '瓦房店', '海城');

-- 车次和席别拆成两张表（一车多席别），关联查询
SELECT t.no AS 车次, t.from_station AS 出发, t.to_station AS 到达,
       s.seat_name AS 席别, s.price AS 票价, s.remain AS 余票
FROM sjs_trains t JOIN sjs_train_seats s ON s.train_no = t.no
ORDER BY t.no, s.sort_order;


-- #############################################################################
--  第 5 步 · 还原（演示完必须执行这一段！）
-- #############################################################################

UPDATE sjs_notices
SET prefix_text = '请及时确认',
    highlight   = '12306',
    suffix_text = '注册用户及乘车人手机号'
WHERE id = 1;

UPDATE sjs_query_history SET route = '普兰店--大连' WHERE id = 1;

UPDATE sjs_home_services SET name = '车站大屏' WHERE id = 'station';

-- 还原后核对一下
SELECT '首页公告条' AS 项目,
       CONCAT(prefix_text, '【', highlight, '】', suffix_text) AS 已还原为
FROM sjs_notices WHERE id = 1;
SELECT '历史搜索' AS 项目,
       GROUP_CONCAT(route ORDER BY sort_order SEPARATOR '  /  ') AS 已还原为
FROM sjs_query_history;
