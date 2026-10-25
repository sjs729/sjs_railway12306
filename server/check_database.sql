-- =============================================================================
--  铁路12306 · 数据库快速查看脚本
--  项目：高级网页设计I  作者：24001011009 申家硕
--
--  用法（MySQL Workbench）：
--    1. File → Open SQL Script…  选中本文件
--    2. 执行方式二选一：
--       · 整份跑一遍：点工具栏的闪电图标旁的 ▾ 选 Execute All，或按 ⌘ + Shift + Enter
--       · 只跑某一条：把光标放在那条语句上，按 ⌘ + Enter
--    3. 结果会显示在下方的 Result Grid 里
--
--  提示：查询语句前加 -- 是注释，不会被当成 SQL 执行。
-- =============================================================================

USE railway12306;


-- -----------------------------------------------------------------------------
-- 1. 看这个库里有哪些表（31 张）
-- -----------------------------------------------------------------------------
SHOW TABLES;


-- -----------------------------------------------------------------------------
-- 2. 看每张表的用途与大致数据量
--    table_rows 对 InnoDB 只是估算值，精确行数用下面的第 3 条
-- -----------------------------------------------------------------------------
SELECT table_name    AS 表名,
       table_rows    AS 约行数,
       table_comment AS 说明
FROM information_schema.tables
WHERE table_schema = 'railway12306'
ORDER BY table_name;


-- -----------------------------------------------------------------------------
-- 3. 精确统计几张主要表的数据量
-- -----------------------------------------------------------------------------
SELECT '站点字典 cities'   AS 表, COUNT(*) AS 行数 FROM sjs_cities
UNION ALL SELECT '首页功能宫格 home_services',  COUNT(*) FROM sjs_home_services
UNION ALL SELECT '车次 trains',                 COUNT(*) FROM sjs_trains
UNION ALL SELECT '车次席别 train_seats',        COUNT(*) FROM sjs_train_seats
UNION ALL SELECT '经停站 train_stops',          COUNT(*) FROM sjs_train_stops
UNION ALL SELECT '订单 orders',                 COUNT(*) FROM sjs_orders
UNION ALL SELECT '查询历史 query_history',      COUNT(*) FROM sjs_query_history
UNION ALL SELECT '资讯 news',                   COUNT(*) FROM sjs_news;


-- -----------------------------------------------------------------------------
-- 4. 站点字典：按行政级别统计 + 抽样
--    district 就是上一轮新加的县级市 / 县 / 市辖区
-- -----------------------------------------------------------------------------
SELECT level AS 级别, COUNT(*) AS 数量
FROM sjs_cities
GROUP BY level;

SELECT name AS 站名, pinyin AS 拼音, initial AS 首字母, level AS 级别, province AS 省份
FROM sjs_cities
WHERE name IN ('普兰店', '大石桥', '瓦房店', '海城', '大连', '沈阳', '盘锦')
ORDER BY level, pinyin;

SELECT name AS 站名, pinyin AS 拼音, initial AS 首字母, province AS 省份
FROM sjs_cities
ORDER BY initial, pinyin
LIMIT 30;


-- -----------------------------------------------------------------------------
-- 5. 车次与席别（两张表做关联查询：一车多席别）
-- -----------------------------------------------------------------------------
SELECT t.no           AS 车次,
       t.type         AS 类型,
       t.from_station AS 出发站,
       t.to_station   AS 到达站,
       t.depart_time  AS 发车,
       t.arrive_time  AS 到达,
       t.duration     AS 历时,
       s.seat_name    AS 席别,
       s.price        AS 票价,
       s.remain       AS 余票
FROM sjs_trains t
JOIN sjs_train_seats s ON s.train_no = t.no
ORDER BY t.no, s.sort_order;


-- -----------------------------------------------------------------------------
-- 6. 经停站时间轴（某一趟车的全部停靠站，按顺序）
-- -----------------------------------------------------------------------------
SELECT stop_order  AS 顺序,
       station     AS 车站,
       arrive_text AS 到达,
       depart_text AS 发车,
       stay        AS 停留
FROM sjs_train_stops
WHERE train_no = 'G701'
ORDER BY stop_order;


-- -----------------------------------------------------------------------------
-- 7. 订单（含乘客、金额、状态）
-- -----------------------------------------------------------------------------
SELECT id          AS 订单号,
       passenger   AS 乘客,
       train_no    AS 车次,
       from_station AS 出发站,
       to_station  AS 到达站,
       travel_date AS 乘车日期,
       seat_name   AS 席别,
       amount      AS 金额,
       status_text AS 状态
FROM sjs_orders
ORDER BY travel_date DESC;


-- -----------------------------------------------------------------------------
-- 8. 订单乘客明细（一单多人，关联查询）
-- -----------------------------------------------------------------------------
SELECT o.id        AS 订单号,
       p.name      AS 乘客,
       p.id_type   AS 证件类型,
       p.id_no     AS 证件号,
       p.seat_name AS 席别,
       p.seat_no   AS 座位
FROM sjs_orders o
JOIN sjs_order_passengers p ON p.order_id = o.id
ORDER BY o.id, p.id;


-- -----------------------------------------------------------------------------
-- 9. 「查询车票」下方那三条历史搜索
-- -----------------------------------------------------------------------------
SELECT * FROM sjs_query_history ORDER BY sort_order;


-- -----------------------------------------------------------------------------
-- 10. 看某张表的完整结构（换表名即可）
-- -----------------------------------------------------------------------------
DESC orders;

-- 查看建表语句原文
SHOW CREATE TABLE sjs_cities;
