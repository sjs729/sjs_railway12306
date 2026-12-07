# 数据库文档

> 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
>
> 本文件按规则**追加写入**，记录建表、改表与测试数据。
> 仅凭本文件即可在新机器上完整重建数据库。

---

## 一、连接与重建

| 项 | 值 |
|---|---|
| 数据库 | `railway12306` |
| 主机 | `127.0.0.1` |
| 端口 | `3306` |
| 用户名 | `root` |
| 密码 | 见 `backend/.env` 的 `DB_PASSWORD`，不写入本文档 |
| 字符集 | `utf8mb4` |

### 重建步骤

```bash
# 1. 建库建表：执行本文档「二、建库与建表」的 SQL
# 2. 导入测试数据：执行本文档「三、测试数据」的 SQL
# 3. 配置凭据：在 backend/.env 里填 DB_USER / DB_PASSWORD / DB_HOST / DB_NAME
# 4. 启动服务
node backend/app.js
```

---

## 二、建库与建表

```sql
CREATE DATABASE IF NOT EXISTS `railway12306`
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_general_ci;

USE `railway12306`;

SET FOREIGN_KEY_CHECKS = 0;

-- sjs_accounts
DROP TABLE IF EXISTS `sjs_accounts`;
CREATE TABLE `sjs_accounts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(32) NOT NULL COMMENT '登录名，唯一',
  `password_hash` varchar(255) NOT NULL COMMENT 'PBKDF2 加盐哈希，绝不存明文',
  `salt` varchar(64) NOT NULL COMMENT '每个账号独立的随机盐',
  `nickname` varchar(32) NOT NULL COMMENT '昵称',
  `phone` varchar(16) DEFAULT NULL,
  `role` varchar(16) NOT NULL DEFAULT 'user' COMMENT 'user / admin',
  `created_at` datetime NOT NULL,
  `last_login` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_account_username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='账号';

-- sjs_admin_profile
DROP TABLE IF EXISTS `sjs_admin_profile`;
CREATE TABLE `sjs_admin_profile` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(32) NOT NULL,
  `role_name` varchar(32) NOT NULL,
  `last_login` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='后台管理员';

-- sjs_admin_stats
DROP TABLE IF EXISTS `sjs_admin_stats`;
CREATE TABLE `sjs_admin_stats` (
  `id` varchar(16) NOT NULL,
  `label` varchar(32) NOT NULL,
  `value` int NOT NULL,
  `unit` varchar(8) NOT NULL,
  `trend` decimal(5,2) NOT NULL COMMENT '环比百分比',
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='后台统计指标';

-- sjs_admin_trains
DROP TABLE IF EXISTS `sjs_admin_trains`;
CREATE TABLE `sjs_admin_trains` (
  `no` varchar(16) NOT NULL,
  `route` varchar(64) NOT NULL,
  `depart_time` time NOT NULL,
  `status` varchar(32) NOT NULL COMMENT '正常/晚点 x 分/停止售票',
  `sold` int NOT NULL COMMENT '已售',
  `capacity` int NOT NULL COMMENT '定员',
  PRIMARY KEY (`no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='后台车次管理';

-- sjs_captchas
DROP TABLE IF EXISTS `sjs_captchas`;
CREATE TABLE `sjs_captchas` (
  `id` varchar(32) NOT NULL COMMENT '验证码编号，下发给前端',
  `code` varchar(8) NOT NULL COMMENT '验证码答案，只存服务端',
  `created_at` datetime NOT NULL,
  `used` tinyint NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='图形验证码';

-- sjs_cities
DROP TABLE IF EXISTS `sjs_cities`;
CREATE TABLE `sjs_cities` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` varchar(32) NOT NULL COMMENT '站点名',
  `pinyin` varchar(64) NOT NULL COMMENT '全拼，用于拼音搜索',
  `initial` char(1) NOT NULL COMMENT '首字母，用于 A-Z 索引',
  `level` varchar(16) NOT NULL DEFAULT 'city' COMMENT 'city=地级市 district=县级市/县/市辖区',
  `province` varchar(32) NOT NULL DEFAULT '' COMMENT '所属省级行政区',
  `is_hot` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否热门城市',
  `is_located` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否默认定位城市',
  `sort_order` int NOT NULL DEFAULT '0' COMMENT '排序',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_city_name` (`name`),
  KEY `idx_city_initial` (`initial`,`pinyin`),
  KEY `idx_city_level` (`level`)
) ENGINE=InnoDB AUTO_INCREMENT=3057 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='全国站点字典';

-- sjs_home_book
DROP TABLE IF EXISTS `sjs_home_book`;
CREATE TABLE `sjs_home_book` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(32) NOT NULL,
  `head` varchar(64) NOT NULL,
  `description` varchar(128) NOT NULL,
  `action_text` varchar(16) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='预约购票专区';

-- sjs_home_query
DROP TABLE IF EXISTS `sjs_home_query`;
CREATE TABLE `sjs_home_query` (
  `id` int NOT NULL AUTO_INCREMENT,
  `default_from` varchar(32) NOT NULL,
  `default_to` varchar(32) NOT NULL,
  `default_date` date NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='首页默认查询条件';

-- sjs_home_services
DROP TABLE IF EXISTS `sjs_home_services`;
CREATE TABLE `sjs_home_services` (
  `id` varchar(32) NOT NULL COMMENT '业务标识',
  `name` varchar(32) NOT NULL COMMENT '名称',
  `icon` varchar(32) NOT NULL COMMENT '图标名',
  `tag` varchar(16) DEFAULT NULL COMMENT '角标，如 优惠/直降',
  `link` varchar(64) DEFAULT NULL COMMENT '点击跳转地址，为空表示演示占位',
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='首页功能宫格';

-- sjs_member_activity
DROP TABLE IF EXISTS `sjs_member_activity`;
CREATE TABLE `sjs_member_activity` (
  `id` int NOT NULL AUTO_INCREMENT,
  `section_title` varchar(32) NOT NULL,
  `title` varchar(64) NOT NULL,
  `description` varchar(128) NOT NULL,
  `dots` int NOT NULL DEFAULT '1' COMMENT '轮播指示点数量',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='精彩会员活动';

-- sjs_member_points
DROP TABLE IF EXISTS `sjs_member_points`;
CREATE TABLE `sjs_member_points` (
  `id` varchar(16) NOT NULL,
  `value` varchar(16) NOT NULL,
  `label` varchar(16) NOT NULL,
  `action_text` varchar(16) DEFAULT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='会员积分';

-- sjs_member_profile
DROP TABLE IF EXISTS `sjs_member_profile`;
CREATE TABLE `sjs_member_profile` (
  `id` int NOT NULL AUTO_INCREMENT,
  `level_name` varchar(32) NOT NULL,
  `assignee_text` varchar(32) NOT NULL,
  `expire_text` varchar(64) NOT NULL,
  `progress` decimal(5,4) NOT NULL COMMENT '成长进度 0~1',
  `upgrade_text` varchar(64) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='会员资料';

-- sjs_member_rights
DROP TABLE IF EXISTS `sjs_member_rights`;
CREATE TABLE `sjs_member_rights` (
  `id` varchar(16) NOT NULL,
  `title` varchar(32) NOT NULL,
  `description` varchar(64) NOT NULL,
  `action_text` varchar(16) NOT NULL,
  `theme` varchar(16) NOT NULL COMMENT 'blue/amber/coral',
  `tag` varchar(16) DEFAULT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='会员权益';

-- sjs_news
DROP TABLE IF EXISTS `sjs_news`;
CREATE TABLE `sjs_news` (
  `id` varchar(16) NOT NULL,
  `title` varchar(128) NOT NULL,
  `summary` varchar(255) NOT NULL,
  `publish_date` date NOT NULL,
  `source` varchar(32) NOT NULL,
  `cover` varchar(128) NOT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='资讯';

-- sjs_news_paragraphs
DROP TABLE IF EXISTS `sjs_news_paragraphs`;
CREATE TABLE `sjs_news_paragraphs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `news_id` varchar(16) NOT NULL,
  `para_no` int NOT NULL,
  `content` text NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_para_news` (`news_id`),
  CONSTRAINT `fk_para_news` FOREIGN KEY (`news_id`) REFERENCES `sjs_news` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='资讯正文段落';

-- sjs_notices
DROP TABLE IF EXISTS `sjs_notices`;
CREATE TABLE `sjs_notices` (
  `id` int NOT NULL AUTO_INCREMENT,
  `prefix_text` varchar(64) NOT NULL COMMENT '高亮前的文字',
  `highlight` varchar(32) NOT NULL COMMENT '高亮文字',
  `suffix_text` varchar(128) NOT NULL COMMENT '高亮后的文字',
  `tag` varchar(16) NOT NULL COMMENT '右侧标签',
  `sub_text` varchar(255) NOT NULL COMMENT '副提示文案',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='首页公告';

-- sjs_order_businesses
DROP TABLE IF EXISTS `sjs_order_businesses`;
CREATE TABLE `sjs_order_businesses` (
  `id` varchar(32) NOT NULL,
  `name` varchar(32) NOT NULL,
  `icon` varchar(32) NOT NULL,
  `color` varchar(16) NOT NULL COMMENT '图标底色',
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='业务订单入口';

-- sjs_order_passengers
DROP TABLE IF EXISTS `sjs_order_passengers`;
CREATE TABLE `sjs_order_passengers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` varchar(32) NOT NULL,
  `name` varchar(32) NOT NULL,
  `id_type` varchar(32) NOT NULL COMMENT '证件类型',
  `id_no` varchar(32) NOT NULL COMMENT '脱敏证件号',
  `ticket_type` varchar(16) NOT NULL COMMENT '成人票/学生票',
  `seat_name` varchar(16) NOT NULL,
  `seat_no` varchar(16) NOT NULL,
  `price` decimal(8,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_passenger_order` (`order_id`),
  CONSTRAINT `fk_passenger_order` FOREIGN KEY (`order_id`) REFERENCES `sjs_orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='订单乘客';

-- sjs_orders
DROP TABLE IF EXISTS `sjs_orders`;
CREATE TABLE `sjs_orders` (
  `id` varchar(32) NOT NULL COMMENT '订单号',
  `status` varchar(16) NOT NULL COMMENT 'unpaid/paid/waitlist/booking/mine',
  `status_text` varchar(16) NOT NULL,
  `train_no` varchar(16) NOT NULL,
  `train_type` varchar(16) NOT NULL,
  `travel_date` date NOT NULL,
  `weekday` varchar(8) NOT NULL,
  `from_station` varchar(32) NOT NULL,
  `to_station` varchar(32) NOT NULL,
  `depart_time` time NOT NULL,
  `arrive_time` time NOT NULL,
  `duration` varchar(32) NOT NULL,
  `passenger` varchar(32) NOT NULL COMMENT '主乘客（列表展示用）',
  `seat_name` varchar(16) NOT NULL,
  `seat_no` varchar(16) NOT NULL,
  `amount` decimal(8,2) NOT NULL,
  `status_tip` varchar(255) DEFAULT NULL COMMENT '状态说明文案',
  `created_at` datetime NOT NULL,
  `pay_method` varchar(32) DEFAULT NULL,
  `pay_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='订单';

-- sjs_page_tabs
DROP TABLE IF EXISTS `sjs_page_tabs`;
CREATE TABLE `sjs_page_tabs` (
  `id` varchar(32) NOT NULL,
  `scene` varchar(16) NOT NULL COMMENT 'home=首页查询卡，order=订单状态',
  `name` varchar(16) NOT NULL,
  `icon` varchar(32) DEFAULT NULL COMMENT '订单状态卡使用的线性图标',
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `idx_tab_scene` (`scene`,`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='页面选项卡';

-- sjs_passengers
DROP TABLE IF EXISTS `sjs_passengers`;
CREATE TABLE `sjs_passengers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(32) NOT NULL COMMENT '姓名',
  `id_type` varchar(32) NOT NULL DEFAULT '中国居民身份证',
  `id_no` varchar(32) NOT NULL COMMENT '证件号，中间位已脱敏',
  `phone` varchar(16) DEFAULT NULL,
  `ticket_type` varchar(16) NOT NULL DEFAULT '成人票',
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='常用乘车人';

-- sjs_query_history
DROP TABLE IF EXISTS `sjs_query_history`;
CREATE TABLE `sjs_query_history` (
  `id` int NOT NULL AUTO_INCREMENT,
  `route` varchar(64) NOT NULL COMMENT '线路，形如 普兰店--大连',
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='查询历史';

-- sjs_service_entries
DROP TABLE IF EXISTS `sjs_service_entries`;
CREATE TABLE `sjs_service_entries` (
  `id` varchar(32) NOT NULL,
  `name` varchar(32) NOT NULL,
  `icon` varchar(32) NOT NULL,
  `tag` varchar(16) DEFAULT NULL,
  `link` varchar(64) NOT NULL DEFAULT '#',
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='出行服务入口';

-- sjs_service_featured
DROP TABLE IF EXISTS `sjs_service_featured`;
CREATE TABLE `sjs_service_featured` (
  `id` int NOT NULL AUTO_INCREMENT,
  `section_title` varchar(32) NOT NULL COMMENT '区块标题',
  `title` varchar(32) NOT NULL COMMENT '主推位标题',
  `tag` varchar(16) NOT NULL,
  `description` varchar(64) NOT NULL,
  `cover` varchar(128) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='精彩旅程主推位';

-- sjs_service_goods
DROP TABLE IF EXISTS `sjs_service_goods`;
CREATE TABLE `sjs_service_goods` (
  `id` varchar(32) NOT NULL,
  `name` varchar(32) NOT NULL,
  `cover` varchar(128) NOT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='出行服务商品';

-- sjs_service_trip
DROP TABLE IF EXISTS `sjs_service_trip`;
CREATE TABLE `sjs_service_trip` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(64) NOT NULL,
  `description` varchar(128) NOT NULL,
  `action_text` varchar(16) NOT NULL,
  `action_link` varchar(64) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='出行服务行程卡';

-- sjs_tokens
DROP TABLE IF EXISTS `sjs_tokens`;
CREATE TABLE `sjs_tokens` (
  `token` varchar(128) NOT NULL COMMENT '登录令牌，token_hex(48) 长 96 字符',
  `account_id` int NOT NULL,
  `created_at` datetime NOT NULL,
  `expires_at` datetime NOT NULL,
  PRIMARY KEY (`token`),
  KEY `fk_token_account` (`account_id`),
  CONSTRAINT `fk_token_account` FOREIGN KEY (`account_id`) REFERENCES `sjs_accounts` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='登录令牌';

-- sjs_train_seats
DROP TABLE IF EXISTS `sjs_train_seats`;
CREATE TABLE `sjs_train_seats` (
  `id` int NOT NULL AUTO_INCREMENT,
  `train_no` varchar(16) NOT NULL,
  `seat_code` varchar(16) NOT NULL COMMENT 'business/first/second/none',
  `seat_name` varchar(16) NOT NULL,
  `price` decimal(8,2) NOT NULL,
  `remain` int NOT NULL DEFAULT '0' COMMENT '余票数，0 表示无票',
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_train_seat` (`train_no`,`seat_code`),
  CONSTRAINT `fk_seat_train` FOREIGN KEY (`train_no`) REFERENCES `sjs_trains` (`no`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=30 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='车次席别余票';

-- sjs_train_stops
DROP TABLE IF EXISTS `sjs_train_stops`;
CREATE TABLE `sjs_train_stops` (
  `id` int NOT NULL AUTO_INCREMENT,
  `train_no` varchar(16) NOT NULL,
  `stop_order` int NOT NULL COMMENT '第几站',
  `station` varchar(32) NOT NULL,
  `arrive_text` varchar(16) NOT NULL COMMENT '到达时间或「始发」',
  `depart_text` varchar(16) NOT NULL COMMENT '发车时间或「终到」',
  `stay` varchar(16) NOT NULL COMMENT '停留时长',
  PRIMARY KEY (`id`),
  KEY `fk_stop_train` (`train_no`),
  CONSTRAINT `fk_stop_train` FOREIGN KEY (`train_no`) REFERENCES `sjs_trains` (`no`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=74 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='经停站';

-- sjs_trains
DROP TABLE IF EXISTS `sjs_trains`;
CREATE TABLE `sjs_trains` (
  `no` varchar(16) NOT NULL COMMENT '车次号',
  `type` varchar(16) NOT NULL COMMENT '高铁/动车/普速',
  `from_station` varchar(32) NOT NULL,
  `to_station` varchar(32) NOT NULL,
  `depart_time` time NOT NULL,
  `arrive_time` time NOT NULL,
  `duration` varchar(32) NOT NULL COMMENT '历时文案',
  `duration_min` int NOT NULL DEFAULT '0' COMMENT '历时分钟数，便于排序与推荐计算',
  `mileage` int NOT NULL DEFAULT '0' COMMENT '全程公里数',
  `travel_date` date NOT NULL COMMENT '演示用的开行日期',
  `badge` varchar(16) DEFAULT NULL COMMENT '车次标签，如「复兴号」',
  `from_tag` varchar(8) DEFAULT NULL COMMENT '出发站标记：始/过',
  `to_tag` varchar(8) DEFAULT NULL COMMENT '到达站标记：终/过',
  PRIMARY KEY (`no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='车次';

-- sjs_user_badges
DROP TABLE IF EXISTS `sjs_user_badges`;
CREATE TABLE `sjs_user_badges` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `text` varchar(32) NOT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `fk_badge_user` (`user_id`),
  CONSTRAINT `fk_badge_user` FOREIGN KEY (`user_id`) REFERENCES `sjs_users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户核验徽章';

-- sjs_user_banner
DROP TABLE IF EXISTS `sjs_user_banner`;
CREATE TABLE `sjs_user_banner` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(32) NOT NULL,
  `description` varchar(64) NOT NULL,
  `link` varchar(64) NOT NULL DEFAULT '#',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='我的页活动横幅';

-- sjs_user_shortcuts
DROP TABLE IF EXISTS `sjs_user_shortcuts`;
CREATE TABLE `sjs_user_shortcuts` (
  `id` varchar(32) NOT NULL,
  `name` varchar(32) NOT NULL,
  `icon` varchar(32) NOT NULL,
  `link` varchar(64) NOT NULL DEFAULT '#',
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='我的页快捷入口';

-- sjs_user_tools
DROP TABLE IF EXISTS `sjs_user_tools`;
CREATE TABLE `sjs_user_tools` (
  `id` varchar(32) NOT NULL,
  `category` varchar(16) NOT NULL COMMENT 'guide=出行向导，function=常用功能',
  `name` varchar(32) NOT NULL,
  `icon` varchar(32) NOT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `idx_tool_category` (`category`,`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='出行向导与常用功能';

-- sjs_users
DROP TABLE IF EXISTS `sjs_users`;
CREATE TABLE `sjs_users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nickname` varchar(32) NOT NULL,
  `avatar` varchar(128) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户';

SET FOREIGN_KEY_CHECKS = 1;
```

---

## 三、测试数据

> 每张表均不少于 8 条有真实业务意义的测试数据。
> `sjs_cities` 的 3056 个站点数据由 `tools/build_cities.py` 生成后导入，
> 篇幅过大，此处仅保留全部建表语句与该表的前 20 条样例，
> 完整数据见项目根目录 `24001011009-申家硕.sql`。

### sjs_accounts（10 条）

```sql
INSERT INTO `sjs_accounts` (`id`, `username`, `password_hash`, `salt`, `nickname`, `phone`, `role`, `created_at`, `last_login`) VALUES
  (1, 'sjsadmin', '624d2831809b03dfb862bba2bdb780773ab8ea79181afee3d7f3d41953139f7b', '22f1195dda739402831518cdf2e9cb8a', '申家硕', NULL, 'admin', '2026-12-07 14:40:42', '2026-12-07 18:54:41'),
  (2, 'sjstest', 'd5f9822c51d4627d73f2f4cc12bc46dbd1ea750662110956a12170c721a082fe', 'bdfc13e2feba5342ec96d60958ae1be4', '测试用户', NULL, 'user', '2026-12-07 14:40:42', NULL),
  (3, 'zhangruotong', '2efca0ebad25c333155ed3c3f008f188c2d13f512e2223eb67a70ce187a164e4684a437bfb806ba71ec48f32d7d73a34616ee8df18562a911635cf5d05509e35', 'bcfc61d29904a6d7b65f739e5535c9f2', '张若彤', '13800009021', 'user', '2026-12-07 10:50:36', NULL),
  (4, 'liuzihao', '7e3fc3937db6460931347eec4c2275134dd778b66e0296002ed19f1ca06f7cafe2636bd2fd5538d9811f6020b93e1779572b63dd4f2826570508f508f2ab40ce', '2bdad90579834fd9c4f789b9d424225e', '刘子豪', '15900004478', 'user', '2026-12-07 10:50:36', NULL),
  (5, 'chensiyuan', '16b95103d16612c62f65b9da7309c35bba251cef51068cae1e352aaad2305d104d194f120d9f4f446bacdeda8bf70cca09ef1c3324c6443bb5b337921b6900f0', 'f74b147218a78ae701d76216ff83cd27', '陈思远', '18600001123', 'user', '2026-12-07 10:50:36', NULL),
  (6, 'zhaomengqi', '8019ac58a803381f4cc6a0fae869ce531c9353156b984ee6180d84f772b9a2ce3be430b43d0410145e0591b2be37f4bc79750642ef3e046431120c5d48f4cc90', '201466a4785df8fa725586ebc3c6ea13', '赵梦琪', '13700006654', 'user', '2026-12-07 10:50:36', NULL),
  (7, 'admin2', '123fb89deaef84d6f93b9688abd22382abc762a220273aa92094a06441859df863c289a9fc7af96807117a2bc4ec3aef0665bdef9230988917b3238cb6920fb3', '0d30952755df78a9f55153464940a9cd', '值班管理员', '13900001234', 'admin', '2026-12-07 10:50:36', NULL),
  (8, 'opservice', '61ef50c86a549e9370420be8117b238dbf7aad1ddfe6c5e6c6463c91c8652ca1fe0af0b1b009ee4af931aa55b8575c4d1feb9fe2e994df83f31a1d2e9c22a18d', '00dd1ceda914f43f57b8629a84da61f8', '客运值班员', '13900005678', 'admin', '2026-12-07 10:50:36', NULL),
  (9, 't40846527', '26caa395dc1fa699c67ae4c0addbe07b66ac750686b46c151d6b5e45783d50a6c79e64ac7a8aad13b5811aa6ada2921c23e740c10b9482e41ff4a156a2f079ae', 'dd1f8b32b456143900e4d87cb2fad78b', '测试账号', NULL, 'user', '2026-12-07 18:54:06', NULL),
  (10, 't40881701', 'f79b460f1c9fdd614cd8c03e358d7c30aa44c7dca981805a60138c8dec23ab79', '6afd76003792cc4ef6b8e1aa0eab22e7', '测试账号', NULL, 'user', '2026-12-07 18:54:41', NULL);
```

### sjs_admin_profile（8 条）

```sql
INSERT INTO `sjs_admin_profile` (`id`, `name`, `role_name`, `last_login`) VALUES
  (1, '申家硕', '系统管理员', '2026-10-12 17:58:00'),
  (2, '申家硕', '系统管理员', '2026-12-07 09:15:00'),
  (3, '张若彤', '值班管理员', '2026-12-07 08:40:00'),
  (4, '刘子豪', '客运值班员', '2026-12-06 20:12:00'),
  (5, '陈思远', '数据管理员', '2026-12-06 17:35:00'),
  (6, '赵梦琪', '客服主管', '2026-12-06 14:20:00'),
  (7, '王梓涵', '票务管理员', '2026-12-05 11:08:00'),
  (8, '申国强', '运维工程师', '2026-12-05 09:50:00');
```

### sjs_admin_stats（8 条）

```sql
INSERT INTO `sjs_admin_stats` (`id`, `label`, `value`, `unit`, `trend`, `sort_order`) VALUES
  ('order', '今日订单', 8431, '笔', '-1.60', 1),
  ('refund', '今日退票', 216, '笔', '-0.80', 3),
  ('s5', '候补兑现', 286, '单', '6.40', 4),
  ('s6', '日均客流', 1820, '人', '3.10', 5),
  ('s7', '退票率', 3, '%', '-1.20', 6),
  ('s8', '准点率', 97, '%', '1.80', 7),
  ('train', '在售车次', 1268, '趟', '3.20', 0),
  ('user', '注册用户', 52304, '人', '2.10', 2);
```

### sjs_admin_trains（8 条）

```sql
INSERT INTO `sjs_admin_trains` (`no`, `route`, `depart_time`, `status`, `sold`, `capacity`) VALUES
  ('D7721', '大连 - 北京朝阳', '10:42:00', '晚点 12 分', 503, 610),
  ('G1804', '郑州东 — 上海虹桥', '07:05:00', '正常', 982, 1100),
  ('G701', '大连北 - 北京朝阳', '07:20:00', '正常', 612, 720),
  ('G705', '大连北 - 北京朝阳', '09:05:00', '正常', 688, 720),
  ('G711', '大连北 - 北京朝阳', '13:18:00', '停止售票', 720, 720),
  ('K1102', '郑州 — 上海', '03:40:00', '正常', 1105, 1300),
  ('K55', '大连 - 北京', '17:12:00', '正常', 411, 980),
  ('Z166', '郑州 — 上海', '02:58:00', '晚点 15 分', 746, 900);
```

### sjs_captchas（8 条）

```sql
INSERT INTO `sjs_captchas` (`id`, `code`, `created_at`, `used`) VALUES
  ('25e8ad2243946f66dc7ed74d', '6647', '2026-12-07 18:54:41', 1),
  ('57df685437023634f2331e57', '4252', '2026-12-07 18:54:41', 1),
  ('8c4fbfd5b9e3eade1cad1010', '8222', '2026-12-07 18:54:06', 1),
  ('ab0a3d6787f5b99f7aaf882b', '4445', '2026-12-07 18:54:41', 1),
  ('aead444dac14911db288c118', '6928', '2026-12-07 18:54:06', 1),
  ('b03bef2465704cd35f5a2977', '2976', '2026-12-07 10:55:34', 1),
  ('b24c8c8ac9f3aed2d6c230a2', '5529', '2026-12-07 10:55:34', 1),
  ('cf9b6611e61e2ee235667d00', '2547', '2026-12-07 18:54:06', 1);
```

### sjs_cities（3056 条）

```sql
INSERT INTO `sjs_cities` (`id`, `name`, `pinyin`, `initial`, `level`, `province`, `is_hot`, `is_located`, `sort_order`) VALUES
  (1, '阿坝', 'aba', 'A', 'city', '四川', 0, 0, 0),
  (2, '阿巴嘎旗', 'abagaqi', 'A', 'district', '内蒙古', 0, 0, 1),
  (3, '阿城', 'acheng', 'A', 'district', '黑龙江', 0, 0, 2),
  (4, '阿尔山', 'aershan', 'A', 'district', '内蒙古', 0, 0, 3),
  (5, '阿合奇', 'aheqi', 'A', 'district', '新疆', 0, 0, 4),
  (6, '爱辉', 'aihui', 'A', 'district', '黑龙江', 0, 0, 5),
  (7, '爱民', 'aimin', 'A', 'district', '黑龙江', 0, 0, 6),
  (8, '阿克塞', 'akesai', 'A', 'district', '甘肃', 0, 0, 7),
  (9, '阿克苏', 'akesu', 'A', 'city', '新疆', 0, 0, 8),
  (10, '阿克陶', 'aketao', 'A', 'district', '新疆', 0, 0, 9),
  (11, '阿拉尔', 'alaer', 'A', 'city', '新疆', 0, 0, 10),
  (12, '阿拉山口', 'alashankou', 'A', 'district', '新疆', 0, 0, 11),
  (13, '阿拉善盟', 'alashanmeng', 'A', 'city', '内蒙古', 0, 0, 12),
  (14, '阿拉善右旗', 'alashanyouqi', 'A', 'district', '内蒙古', 0, 0, 13),
  (15, '阿拉善左旗', 'alashanzuoqi', 'A', 'district', '内蒙古', 0, 0, 14),
  (16, '阿勒泰', 'aleitai', 'A', 'city', '新疆', 0, 0, 15),
  (17, '阿里', 'ali', 'A', 'city', '西藏', 0, 0, 16),
  (18, '阿鲁科尔沁旗', 'alukeerqinqi', 'A', 'district', '内蒙古', 0, 0, 17),
  (19, '安次', 'anci', 'A', 'district', '河北', 0, 0, 18),
  (20, '安达', 'anda', 'A', 'district', '黑龙江', 0, 0, 19);
```

> 以上为该表前 20 条样例，完整 3056 条见 `24001011009-申家硕.sql`。

### sjs_home_book（8 条）

```sql
INSERT INTO `sjs_home_book` (`id`, `title`, `head`, `description`, `action_text`) VALUES
  (1, '预约购票试点专区', '提前预约，出行无忧', '京沪高铁、京沪铁路沿线19个城市间始发终到的旅客列车', '预约'),
  (2, '预约购票试点专区', '提前预约，出行无忧', '京沪高铁、京沪铁路沿线19个城市间始发终到的旅客列车', '预约'),
  (3, '务工人员专区', '返乡专列提前订', '面向务工人员团体提供节前返乡专列预约服务', '预约'),
  (4, '学生预约专区', '假期往返更从容', '在校学生可提前预约寒暑假往返车票', '预约'),
  (5, '重点旅客专区', '贴心服务全程相伴', '老幼病残孕旅客可预约进站引导与轮椅服务', '预约'),
  (6, '团体购票专区', '多人同行一站办理', '20 人以上团体可申请包车或团体票预留', '预约'),
  (7, '计次票专区', '通勤出行更省钱', '京沪、沪宁等线路推出计次票与定期票', '预约'),
  (8, '空铁联运专区', '一次购票全程通达', '铁路与航空组合出行，一次购票分段乘坐', '预约');
```

### sjs_home_query（8 条）

```sql
INSERT INTO `sjs_home_query` (`id`, `default_from`, `default_to`, `default_date`) VALUES
  (1, '郑州东', '上海', '2026-10-12'),
  (2, '郑州东', '上海', '2026-12-07'),
  (3, '北京南', '上海虹桥', '2026-12-07'),
  (4, '大连北', '北京朝阳', '2026-12-07'),
  (5, '沈阳', '哈尔滨', '2026-12-07'),
  (6, '杭州东', '南京南', '2026-12-07'),
  (7, '广州南', '深圳北', '2026-12-07'),
  (8, '成都东', '重庆北', '2026-12-07');
```

### sjs_home_services（16 条）

```sql
INSERT INTO `sjs_home_services` (`id`, `name`, `icon`, `tag`, `link`, `sort_order`) VALUES
  ('assistant', 'AI 行程助手', 'chat', 'AI', './assistant.html', 15),
  ('busboat', '汽车·船票', 'busboat', NULL, './flight.html', 11),
  ('dining', '餐饮·特产', 'dining', NULL, './service.html', 10),
  ('ecard', '铁路e卡通', 'ecard', NULL, './mine.html', 2),
  ('elder', '敬老版', 'heart', NULL, './service.html', 6),
  ('hotel', '酒店住宿', 'hotel', '直降', './service.html', 7),
  ('insurance', '出行保险', 'insurance', NULL, './service.html', 14),
  ('invoice', '电子发票', 'invoice', '上新', './orders.html', 13),
  ('periodic', '计次·定期票', 'periodic', NULL, './tickets.html', 1),
  ('rentcar', '租车', 'car', '优惠', './service.html', 5),
  ('shop', '铁路商城', 'shop', NULL, './service.html', 12),
  ('station', '车站大屏', 'station', NULL, './tickets.html', 0),
  ('taxi', '约车', 'taxi', NULL, './service.html', 8),
  ('timetable', '时刻表', 'timetable', NULL, './tickets.html', 3),
  ('travel', '铁路旅游', 'travel', '专列', './service.html', 9),
  ('warm', '温馨服务', 'warm', NULL, './service.html', 4);
```

### sjs_member_activity（8 条）

```sql
INSERT INTO `sjs_member_activity` (`id`, `section_title`, `title`, `description`, `dots`) VALUES
  (1, '精彩会员活动', '平安银行积分 兑换 12306订餐积分', '订餐积分可用于铁路餐饮支付', 2),
  (2, '精彩会员活动', '积分翻倍月', '活动期间乘车积分双倍累积', 3),
  (3, '精彩会员活动', '新会员礼包', '注册即送 500 积分与 2 张优惠券', 3),
  (4, '精彩会员活动', '推荐有礼', '邀请好友注册双方各得 300 积分', 3),
  (5, '精彩会员活动', '会员日特惠', '每月 8 日会员专属折扣车次', 3),
  (6, '精彩会员活动', '里程兑换升级', '用积分兑换商务座升舱权益', 3),
  (7, '精彩会员活动', '候补优先兑现', '金卡及以上会员候补优先兑现', 3),
  (8, '精彩会员活动', '生日礼遇', '生日当月乘车赠双倍积分', 3);
```

### sjs_member_points（8 条）

```sql
INSERT INTO `sjs_member_points` (`id`, `value`, `label`, `action_text`, `sort_order`) VALUES
  ('meal', '0', '订餐积分', '兑换餐饮', 1),
  ('p3', '1,286', '乘车积分', '去使用', 2),
  ('p4', '320', '活动积分', '去使用', 3),
  ('p5', '2,450', '累计积分', '查看明细', 4),
  ('p6', '186', '即将过期', '去兑换', 5),
  ('p7', '95', '可兑换车次', '去看看', 6),
  ('p8', '8', '升级还需乘车', '去购票', 7),
  ('ride', '14421', '乘车积分', '', 0);
```

### sjs_member_profile（8 条）

```sql
INSERT INTO `sjs_member_profile` (`id`, `level_name`, `assignee_text`, `expire_text`, `progress`, `upgrade_text`) VALUES
  (1, '二星会员', '受让人', '480乘车积分将于2027年1月10日到期', '0.1600', '升级三星会员还需35579乘车积分'),
  (2, '铁路畅行会员 · 银卡', '积分可兑换车票与升舱', '积分有效期至 2027-12-31', '0.4200', '再乘 3 次可升级为金卡'),
  (3, '铁路畅行会员 · 金卡', '享受优先购票与贵宾厅', '积分有效期至 2027-12-31', '0.6800', '再乘 5 次可升级为白金卡'),
  (4, '铁路畅行会员 · 白金卡', '专属客服与免费升舱权益', '积分有效期至 2028-06-30', '0.8100', '再乘 8 次可升级为钻石卡'),
  (5, '铁路畅行会员 · 钻石卡', '全权益开放，专属行程管家', '积分有效期至 2029-12-31', '0.9500', '已是最高等级'),
  (6, '铁路畅行会员 · 普通', '注册即享积分累积', '积分有效期至 2027-06-30', '0.1500', '再乘 2 次可升级为银卡'),
  (7, '铁路畅行会员 · 银卡', '积分可兑换车票与升舱', '积分有效期至 2027-09-30', '0.3500', '再乘 4 次可升级为金卡'),
  (8, '铁路畅行会员 · 金卡', '享受优先购票与贵宾厅', '积分有效期至 2028-03-31', '0.7200', '再乘 6 次可升级为白金卡');
```

### sjs_member_rights（8 条）

```sql
INSERT INTO `sjs_member_rights` (`id`, `title`, `description`, `action_text`, `theme`, `tag`, `sort_order`) VALUES
  ('r1', '积分权益', '购票畅享积分', '去查看', 'blue', NULL, 0),
  ('r2', '兑换车票', '畅行积分兑换车票', '去查看', 'amber', NULL, 1),
  ('r3', '无票候补', '候补车票免核验', '去查看', 'coral', NULL, 2),
  ('r4', '会员活动', '不定期会员活动', '去查看', 'blue', '积分兑换', 3),
  ('r5', '免费改签', '开车前可免费改签一次', '去使用', 'blue', NULL, 4),
  ('r6', '贵宾厅', '全国 30 座车站可用', '去使用', 'purple', '限金卡', 5),
  ('r7', '积分兑换', '积分可兑换车票与升舱', '去兑换', 'orange', NULL, 6),
  ('r8', '专属客服', '7×24 小时优先接入', '去咨询', 'green', NULL, 7);
```

### sjs_news（8 条）

```sql
INSERT INTO `sjs_news` (`id`, `title`, `summary`, `publish_date`, `source`, `cover`, `sort_order`) VALUES
  ('n1', '铁路部门增开多趟旅客列车 保障出行需求', '为满足旅客出行需求，铁路部门在客流高峰时段增开多趟列车。', '2026-10-12', '中国铁路', './images/news/news-01.svg', 0),
  ('n2', '电子临时乘车身份证明办理指南', '未携带身份证的旅客可在 App 内快速申请电子临时乘车身份证明。', '2026-10-10', '铁路12306', './images/news/news-02.svg', 1),
  ('n3', '关于学生优惠资质在线核验的公告', '学生旅客可通过 App 在线完成优惠资质核验，无需到车站窗口办理。', '2026-10-08', '铁路12306', './images/news/news-03.svg', 2),
  ('n4', '高铁座位指示灯含义说明', '红、黄、绿三色指示灯分别代表座位已售、预售、未售。', '2026-10-05', '中国铁路', './images/news/news-04.svg', 3),
  ('n5', '电子发票全面上线，报销更便捷', '行程结束后 180 天内可在线开具电子发票，支持批量下载。', '2026-11-20', '铁路12306', './images/news/news-01.svg', 4),
  ('n6', '候补购票使用指南：提高兑现成功率', '合理选择候补车次与席别，可显著提升候补兑现概率。', '2026-11-26', '铁路12306', './images/news/news-02.svg', 5),
  ('n7', '冬季运行图调整，部分车次时刻变化', '12 月起全路实行冬季运行图，请留意车次时刻调整公告。', '2026-12-01', '铁路12306', './images/news/news-03.svg', 6),
  ('n8', '重点旅客预约服务升级', '老幼病残孕旅客可提前 24 小时预约进站引导与轮椅服务。', '2026-12-05', '铁路12306', './images/news/news-04.svg', 7);
```

### sjs_news_paragraphs（12 条）

```sql
INSERT INTO `sjs_news_paragraphs` (`id`, `news_id`, `para_no`, `content`) VALUES
  (1, 'n1', 1, '为更好满足广大旅客出行需求，铁路部门根据客流变化情况，在客流高峰时段增开多趟旅客列车，进一步提升运输能力。'),
  (2, 'n1', 2, '旅客可通过铁路12306官方网站、手机客户端等渠道查询列车开行信息并购票。铁路部门提示，增开列车的车票预售期与既有列车保持一致。'),
  (3, 'n1', 3, '同时，铁路部门将持续优化车站服务，加强客流组织，为旅客营造安全、便捷、舒适的出行环境。'),
  (4, 'n2', 1, '旅客在乘车前发现未携带有效身份证件时，可通过铁路12306手机客户端申请电子临时乘车身份证明。'),
  (5, 'n2', 2, '申请成功后，旅客可在车站人工检票口通过扫码方式完成实名核验，无需再到车站公安制证窗口办理纸质证明。'),
  (6, 'n2', 3, '电子临时乘车身份证明有效期为 24 小时，一个月内每位旅客最多可申请 6 次。'),
  (7, 'n3', 1, '为进一步方便学生旅客购票出行，铁路部门已在铁路12306手机客户端开通学生优惠资质在线核验功能。'),
  (8, 'n3', 2, '学生旅客完成核验后，即可在每学年内享受家庭所在地至院校所在地之间四次单程学生优惠票。'),
  (9, 'n3', 3, '请学生旅客如实填写院校、学号等信息，核验结果以铁路部门审核为准。'),
  (10, 'n4', 1, '部分动车组列车在行李架下方设有座位指示灯，用于提示该座位当前的售票状态。'),
  (11, 'n4', 2, '红灯表示该座位已售出；黄灯表示该座位当前站无人，但下一站会有旅客上车；绿灯表示该座位当前站和下一站均未售出。'),
  (12, 'n4', 3, '旅客可根据指示灯颜色判断座位是否可以临时使用，到站前请及时让出座位。');
```

### sjs_notices（8 条）

```sql
INSERT INTO `sjs_notices` (`id`, `prefix_text`, `highlight`, `suffix_text`, `tag`, `sub_text`) VALUES
  (1, '请及时确认', '12306', '注册用户及乘车人手机号', '铁路通知', '预留真实有效联系方式，接收停运、席位调整等重要通知'),
  (2, '铁路部门提醒：', '12306', '候补购票成功率更高，建议优先使用候补', '出行提示', '候补订单兑现后系统自动扣款，请保持支付渠道可用'),
  (3, '请关注', '列车运行图', '调整公告，及时核对车次时刻', '运行调整', '遇停运、折返等情况可免费办理退票'),
  (4, '学生旅客请在', '每学年首次乘车前', '完成学生优惠资质核验', '学生服务', '核验通过后每学年可享受 4 次家庭至院校间优惠'),
  (5, '新版', '电子发票', '已支持全流程线上开具与下载', '电子发票', '报销凭证可在行程结束后 180 天内开具'),
  (6, '节假日运输期间，', '退改签', '规则按统一规定执行', '运输组织', '开车前 8 天以上退票不收手续费'),
  (7, '高龄旅客可预约', '重点旅客服务', '，车站提供优先进站与引导', '重点服务', '请提前 24 小时通过 12306 或车站窗口预约'),
  (8, '铁路畅行码', '已覆盖全部高铁车站', '，扫码即可进站乘车', '便捷出行', '无需换取纸质车票，凭有效身份证件直接进站');
```

### sjs_order_businesses（9 条）

```sql
INSERT INTO `sjs_order_businesses` (`id`, `name`, `icon`, `color`, `sort_order`) VALUES
  ('airtrain', '空铁联运订单', 'airtrain', '#7db8f0', 4),
  ('busboat', '汽车·船票订单', 'busboat', '#5aa9f0', 6),
  ('catering', '餐饮·特产订单', 'catering', '#6dc97a', 1),
  ('custom', '定制化需求订单', 'custom', '#f7c948', 0),
  ('hotel', '酒店订单', 'hotel', '#a3d977', 3),
  ('insurance', '保险订单', 'insurance', '#f2765a', 2),
  ('period', '计次·定期票订单', 'periodorder', '#5aa9f0', 5),
  ('pickup', '接送站订单', 'taxi', '#7db8f0', 7),
  ('tour', '旅游专列订单', 'travel', '#a3d977', 8);
```

### sjs_order_passengers（8 条）

```sql
INSERT INTO `sjs_order_passengers` (`id`, `order_id`, `name`, `id_type`, `id_no`, `ticket_type`, `seat_name`, `seat_no`, `price`) VALUES
  (1, 'E20261008002', '申家硕', '中国居民身份证', '2102**********0037', '成人票', '一等座', '03车05A', '705.50'),
  (2, 'E20261008001', '申家硕', '中国居民身份证', '2102**********0037', '成人票', '二等座', '03车05A', '447.50'),
  (3, 'E20261008002', '李晓雨', '中国居民身份证', '2102**********2145', '成人票', '一等座', '03车06A', '705.50'),
  (4, 'E20261010005', '张若彤', '中国居民身份证', '2102**********7712', '成人票', '二等座', '05车08A', '447.50'),
  (5, 'E20261012006', '刘子豪', '中国居民身份证', '2102**********3345', '成人票', '二等座', '03车12B', '288.50'),
  (6, 'E20261015007', '陈思远', '中国居民身份证', '2102**********8890', '成人票', '硬卧', '08车06号下铺', '234.50'),
  (7, 'E20261018008', '赵梦琪', '中国居民身份证', '2102**********2231', '学生票', '软卧', '待分配', '368.50'),
  (8, 'E20261008001', '申国强', '中国居民身份证', '2102**********5516', '成人票', '二等座', '03车05B', '447.50');
```

### sjs_orders（8 条）

```sql
INSERT INTO `sjs_orders` (`id`, `status`, `status_text`, `train_no`, `train_type`, `travel_date`, `weekday`, `from_station`, `to_station`, `depart_time`, `arrive_time`, `duration`, `passenger`, `seat_name`, `seat_no`, `amount`, `status_tip`, `created_at`, `pay_method`, `pay_time`) VALUES
  ('E20260915004', 'mine', '已出行', 'K55', '普速', '2026-09-15', '周二', '大连', '北京', '17:12:00', '05:36:00', '', '申家硕', '硬卧', '07车下铺', '236.50', NULL, '2026-10-08 14:22:31', '微信支付', '2026-10-08 14:23:02'),
  ('E20260926003', 'mine', '已出行', 'D7721', '动车', '2026-09-26', '周六', '大连', '沈阳北', '10:42:00', '13:08:00', '', '申家硕', '二等座', '11车02C', '152.50', NULL, '2026-10-08 14:22:31', '微信支付', '2026-10-08 14:23:02'),
  ('E20261008001', 'paid', '已支付', 'G701', '高铁', '2026-10-13', '周二', '大连北', '北京朝阳', '07:20:00', '11:38:00', '', '申家硕', '二等座', '08车12F', '428.50', NULL, '2026-10-08 14:22:31', '微信支付', '2026-10-08 14:23:02'),
  ('E20261008002', 'paid', '已支付', 'G705', '高铁', '2026-10-13', '周二', '大连北', '北京朝阳', '09:05:00', '13:26:00', '4小时21分', '申家硕', '一等座', '03车05A', '705.50', '请在开车前 30 分钟到达车站，凭身份证件检票乘车', '2026-10-08 14:22:31', '微信支付', '2026-10-08 14:23:02'),
  ('E20261010005', 'paid', '已支付', 'G1972', '高铁', '2026-12-12', '周六', '郑州东', '上海虹桥', '06:12:00', '10:38:00', '4小时26分', '张若彤', '二等座', '05车08A', '447.50', '已支付，请按时乘车', '2026-10-10 09:20:00', '微信支付', '2026-10-10 09:22:00'),
  ('E20261012006', 'unpaid', '待支付', 'D292', '动车', '2026-12-15', '周二', '郑州东', '上海虹桥', '08:20:00', '16:30:00', '8小时10分', '刘子豪', '二等座', '03车12B', '288.50', '请在 30 分钟内完成支付', '2026-10-12 15:40:00', NULL, NULL),
  ('E20261015007', 'paid', '已支付', 'K1102', '普速', '2026-12-18', '周五', '郑州', '上海', '03:40:00', '19:52:00', '16小时12分', '陈思远', '硬卧', '08车06号下铺', '234.50', '已支付，请按时乘车', '2026-10-15 11:05:00', '支付宝', '2026-10-15 11:07:00'),
  ('E20261018008', 'waitlist', '候补中', 'Z378', '普速', '2026-12-20', '周日', '郑州', '上海', '02:52:00', '13:29:00', '10小时37分', '赵梦琪', '软卧', '待分配', '368.50', '候补排队中，兑现后自动扣款', '2026-10-18 20:30:00', NULL, NULL);
```

### sjs_page_tabs（8 条）

```sql
INSERT INTO `sjs_page_tabs` (`id`, `scene`, `name`, `icon`, `sort_order`) VALUES
  ('booking', 'order', '预约订单', 't_booking', 3),
  ('home_0', 'home', '火车票', NULL, 0),
  ('home_1', 'home', '飞机票', NULL, 1),
  ('home_2', 'home', '汽车票', NULL, 2),
  ('mine', 'order', '本人车票', 't_myticket', 4),
  ('paid', 'order', '已支付', 't_paid', 1),
  ('unpaid', 'order', '待支付', 't_pending', 0),
  ('waitlist', 'order', '候补订单', 't_waitlist', 2);
```

### sjs_passengers（8 条）

```sql
INSERT INTO `sjs_passengers` (`id`, `name`, `id_type`, `id_no`, `phone`, `ticket_type`, `sort_order`) VALUES
  (1, '申家硕', '中国居民身份证', '2102**********0037', '138****6271', '成人票', 0),
  (2, '李晓雨', '中国居民身份证', '2102**********2145', '139****8830', '成人票', 0),
  (3, '申国强', '中国居民身份证', '2102**********5516', '137****4412', '成人票', 0),
  (4, '王梓涵', '中国居民身份证', '2102**********0082', '150****3325', '儿童票', 0),
  (5, '张若彤', '中国居民身份证', '2102**********7712', '138****9021', '成人票', 4),
  (6, '刘子豪', '中国居民身份证', '2102**********3345', '159****4478', '成人票', 5),
  (7, '陈思远', '中国居民身份证', '2102**********8890', '186****1123', '成人票', 6),
  (8, '赵梦琪', '中国居民身份证', '2102**********2231', '137****6654', '学生票', 7);
```

### sjs_query_history（8 条）

```sql
INSERT INTO `sjs_query_history` (`id`, `route`, `sort_order`) VALUES
  (1, '普兰店--大连', 0),
  (2, '大石桥--大连', 1),
  (3, '盘锦--大连', 2),
  (4, '普兰店--大连', 3),
  (5, '大石桥--大连', 4),
  (6, '盘锦--大连', 5),
  (7, '北京--天津', 6),
  (8, '上海--杭州', 7);
```

### sjs_service_entries（8 条）

```sql
INSERT INTO `sjs_service_entries` (`id`, `name`, `icon`, `tag`, `link`, `sort_order`) VALUES
  ('airtrain', '空铁联运', 'flight', '联运', './flight.html', 9),
  ('dining', '餐饮特产', 'dining', NULL, './service.html', 6),
  ('goods', '铁路商城', 'shop', '上新', './service.html', 7),
  ('hotel', '酒店住宿', 'hotelstay', NULL, '#', 1),
  ('mall', '铁路商城', 'mall', NULL, '#', 2),
  ('rentcar', '租车·约车', 'rentcar', '限时优惠', '#', 0),
  ('taxi', '约车服务', 'taxi', NULL, './service.html', 5),
  ('travel', '铁路旅游', 'travel', '专列', './service.html', 3);
```

### sjs_service_featured（8 条）

```sql
INSERT INTO `sjs_service_featured` (`id`, `section_title`, `title`, `tag`, `description`, `cover`) VALUES
  (1, '精彩旅程 尽在12306', '旅游专列', '旅游专列', '跟随列车去看山河', './images/goods/travel.svg'),
  (2, '精彩旅程', '坐着高铁看中国', '专列', '精选 12 条高铁沿线目的地，一站直达', './images/banner/flight-hero.jpg'),
  (3, '精彩旅程', '雪国列车·东北环线', '冬季', '哈尔滨 — 漠河，体验极寒之美', './images/banner/flight-hero.jpg'),
  (4, '精彩旅程', '茶马古道文化之旅', '文化', '成都 — 昆明，沿途探访古镇与茶山', './images/banner/flight-hero.jpg'),
  (5, '精彩旅程', '沿海观光线', '海景', '厦门 — 青岛，一路看海的高铁旅程', './images/banner/flight-hero.jpg'),
  (6, '精彩旅程', '丝路专列', '专列', '西安 — 乌鲁木齐，重走古丝绸之路', './images/banner/flight-hero.jpg'),
  (7, '精彩旅程', '江南水乡线', '古镇', '苏州 — 杭州，穿行于水乡古镇之间', './images/banner/flight-hero.jpg'),
  (8, '精彩旅程', '西南秘境', '探险', '贵阳 — 昆明，探访喀斯特地貌', './images/banner/flight-hero.jpg');
```

### sjs_service_goods（8 条）

```sql
INSERT INTO `sjs_service_goods` (`id`, `name`, `cover`, `sort_order`) VALUES
  ('good5', '中秋礼盒', './images/goods/moon.svg', 4),
  ('good6', '赣南脐橙', './images/goods/orange.svg', 5),
  ('good7', '砀山酥梨', './images/goods/pear.svg', 6),
  ('good8', '旅行收纳包', './images/goods/travel.svg', 7),
  ('p1', '中秋专场', './images/goods/moon.svg', 0),
  ('p2', '铁路文创专场', './images/goods/wenchuang.svg', 1),
  ('p3', '砀山酥梨', './images/goods/pear.svg', 2),
  ('p4', '蜜桔', './images/goods/orange.svg', 3);
```

### sjs_service_trip（8 条）

```sql
INSERT INTO `sjs_service_trip` (`id`, `title`, `description`, `action_text`, `action_link`) VALUES
  (1, '您还没有行程哦 ~', '购票后将显示待出行的行程信息', '去购票', './tickets.html'),
  (2, '暂无即将开始的行程', '购买车票后，这里会显示您的行程信息', '去购票', './tickets.html'),
  (3, '郑州东 → 上海虹桥', '12 月 10 日 06:12 出发，G1972 次 4 车 08A', '查看详情', './orders.html'),
  (4, '北京南 → 上海虹桥', '12 月 12 日 09:00 出发，G1 次 2 车 03A', '查看详情', './orders.html'),
  (5, '大连北 → 北京朝阳', '12 月 15 日 07:20 出发，K558 次 8 车 12 号', '查看详情', './orders.html'),
  (6, '沈阳 → 哈尔滨', '12 月 18 日 14:30 出发，D128 次 3 车 06A', '查看详情', './orders.html'),
  (7, '杭州东 → 南京南', '12 月 20 日 08:45 出发，G1972 次 5 车 11A', '查看详情', './orders.html'),
  (8, '广州南 → 深圳北', '12 月 22 日 10:20 出发，D292 次 1 车 02A', '查看详情', './orders.html');
```

### sjs_tokens（8 条）

```sql
INSERT INTO `sjs_tokens` (`token`, `account_id`, `created_at`, `expires_at`) VALUES
  ('3ef5ce7f06a05195031e557b4df42228947e3877cf24f49e0d84ab3811501b1d0f029994ff34ef29fbe7b98ff85a526b', 2, '2026-12-07 10:50:36', '2026-12-14 10:50:36'),
  ('7563c9709cc03805a8f0abd573ab9036851511093c46bc37b2314d12a602c02d5d03a8b81fd53ea2934b50aa54b7f319', 4, '2026-12-07 10:50:36', '2026-12-14 10:50:36'),
  ('818371fcf01393d3054aba847bf52d2fe98201df4723fc9bffe660a0fd18ce7f57b4a6a5bff75fd4bfc506ef56ebe658', 6, '2026-12-07 10:50:36', '2026-12-14 10:50:36'),
  ('ae66f683f6207d3c524c18f902f8bacb5f54c1ddab7ac0a23bf8d53b299c3ae30d1d0446f0f24c80f1c63bd61da5d200', 7, '2026-12-07 10:50:36', '2026-12-14 10:50:36'),
  ('c0f9667a63d7379b8cd3c03c3ae596231120c15f4bc3457df7eafa327b64c02504519fd1dc20fa847db821ad43a701ef', 1, '2026-12-07 10:50:36', '2026-12-14 10:50:36'),
  ('d1a70278b53e3501a666a02a98fec22146c3f34241255e2072eb823151b9b18b48ab8e9b883b55a060d0c0d31cd29090', 5, '2026-12-07 10:50:36', '2026-12-14 10:50:36'),
  ('fb7fd540658e7572966028b09ba8511da7c52a22711adca0cce705931ad10f8482c7b19b2fc108c9f36de40dc4c2effb', 8, '2026-12-07 10:50:36', '2026-12-14 10:50:36'),
  ('fd2d51b8c6acdef7e1fd23d9ca1197efbdc8fb53a12a09648f9ef14925d81650c1216ef5af29c40404a7946f8dda40d6', 3, '2026-12-07 10:50:36', '2026-12-14 10:50:36');
```

### sjs_train_seats（29 条）

```sql
INSERT INTO `sjs_train_seats` (`id`, `train_no`, `seat_code`, `seat_name`, `price`, `remain`, `sort_order`) VALUES
  (1, 'K558', 'hard', '硬座', '128.50', 0, 0),
  (2, 'K558', 'hard_sleeper', '硬卧', '236.50', 0, 1),
  (3, 'K558', 'soft_sleeper', '软卧', '368.50', 0, 2),
  (4, 'K558', 'no_seat', '无座', '128.50', 26, 3),
  (5, 'D128', 'second', '二等', '288.50', 0, 0),
  (6, 'D128', 'second_sleeper', '二等卧', '428.50', 0, 1),
  (7, 'D128', 'first_sleeper', '一等卧', '566.50', 0, 2),
  (8, 'D128', 'no_seat', '无座', '288.50', 0, 3),
  (9, 'Z378', 'hard', '硬座', '128.50', 0, 0),
  (10, 'Z378', 'hard_sleeper', '硬卧', '236.50', 0, 1),
  (11, 'Z378', 'soft_sleeper', '软卧', '368.50', 0, 2),
  (12, 'Z378', 'no_seat', '无座', '128.50', 12, 3),
  (13, 'Z166', 'hard', '硬座', '128.50', 0, 0),
  (14, 'Z166', 'hard_sleeper', '硬卧', '236.50', 0, 1),
  (15, 'Z166', 'soft_sleeper', '软卧', '368.50', 0, 2),
  (16, 'Z166', 'no_seat', '无座', '128.50', 8, 3),
  (17, 'K1102', 'hard', '硬座', '127.50', 86, 0),
  (18, 'K1102', 'hard_sleeper', '硬卧', '234.50', 14, 1),
  (19, 'K1102', 'soft_sleeper', '软卧', '365.50', 3, 2),
  (20, 'K1102', 'no_seat', '无座', '127.50', 120, 3),
  (21, 'G1972', 'second', '二等座', '447.50', 32, 0),
  (22, 'G1972', 'first', '一等座', '736.50', 9, 1),
  (23, 'G1972', 'business', '商务座', '1390.50', 0, 2),
  (24, 'G1804', 'second', '二等座', '447.50', 5, 0),
  (25, 'G1804', 'first', '一等座', '736.50', 0, 1),
  (26, 'G1804', 'business', '商务座', '1390.50', 0, 2),
  (27, 'D292', 'second', '二等座', '288.50', 168, 0),
  (28, 'D292', 'first', '一等座', '462.50', 24, 1),
  (29, 'D292', 'no_seat', '无座', '288.50', 60, 2);
```

### sjs_train_stops（73 条）

```sql
INSERT INTO `sjs_train_stops` (`id`, `train_no`, `stop_order`, `station`, `arrive_text`, `depart_text`, `stay`) VALUES
  (1, 'K558', 1, '郑州', '—', '00:18', '始发'),
  (2, 'K558', 2, '商丘', '02:30', '02:40', '10分'),
  (3, 'K558', 3, '徐州', '04:30', '04:40', '10分'),
  (4, 'K558', 4, '蚌埠', '06:40', '06:50', '10分'),
  (5, 'K558', 5, '南京', '09:20', '09:32', '12分'),
  (6, 'K558', 6, '常州', '11:20', '11:26', '6分'),
  (7, 'K558', 7, '无锡', '11:56', '12:02', '6分'),
  (8, 'K558', 8, '苏州', '12:36', '12:42', '6分'),
  (9, 'K558', 9, '上海', '14:12', '—', '终到'),
  (10, 'D128', 1, '郑州', '—', '01:29', '始发'),
  (11, 'D128', 2, '商丘', '02:42', '02:46', '4分'),
  (12, 'D128', 3, '徐州', '03:58', '04:02', '4分'),
  (13, 'D128', 4, '淮安', '05:15', '05:19', '4分'),
  (14, 'D128', 5, '盐城', '06:31', '06:35', '4分'),
  (15, 'D128', 6, '南通', '07:47', '07:51', '4分'),
  (16, 'D128', 7, '太仓', '09:03', '09:07', '4分'),
  (17, 'D128', 8, '上海松江', '10:22', '—', '终到'),
  (18, 'Z378', 1, '郑州', '—', '02:52', '始发'),
  (19, 'Z378', 2, '商丘', '03:59', '04:04', '5分'),
  (20, 'Z378', 3, '徐州', '05:10', '05:15', '5分'),
  (21, 'Z378', 4, '蚌埠', '06:21', '06:26', '5分'),
  (22, 'Z378', 5, '南京', '07:32', '07:37', '5分'),
  (23, 'Z378', 6, '镇江', '08:42', '08:47', '5分'),
  (24, 'Z378', 7, '常州', '09:53', '09:58', '5分'),
  (25, 'Z378', 8, '无锡', '11:04', '11:09', '5分'),
  (26, 'Z378', 9, '苏州', '12:15', '12:20', '5分'),
  (27, 'Z378', 10, '上海', '13:29', '—', '终到'),
  (28, 'Z166', 1, '郑州', '—', '02:58', '始发'),
  (29, 'Z166', 2, '商丘', '04:12', '04:17', '5分'),
  (30, 'Z166', 3, '徐州', '05:30', '05:35', '5分'),
  (31, 'Z166', 4, '南京', '06:48', '06:53', '5分'),
  (32, 'Z166', 5, '常州', '08:06', '08:11', '5分'),
  (33, 'Z166', 6, '无锡', '09:24', '09:29', '5分'),
  (34, 'Z166', 7, '苏州', '10:42', '10:47', '5分'),
  (35, 'Z166', 8, '上海', '12:03', '—', '终到'),
  (36, 'K1102', 1, '郑州', '—', '03:40', '始发'),
  (37, 'K1102', 2, '开封', '04:56', '05:04', '8分'),
  (38, 'K1102', 3, '商丘', '06:17', '06:25', '8分'),
  (39, 'K1102', 4, '徐州', '07:38', '07:46', '8分'),
  (40, 'K1102', 5, '宿州', '08:59', '09:07', '8分'),
  (41, 'K1102', 6, '蚌埠', '10:20', '10:28', '8分'),
  (42, 'K1102', 7, '滁州', '11:41', '11:49', '8分'),
  (43, 'K1102', 8, '南京', '13:02', '13:10', '8分'),
  (44, 'K1102', 9, '镇江', '14:23', '14:31', '8分'),
  (45, 'K1102', 10, '常州', '15:44', '15:52', '8分'),
  (46, 'K1102', 11, '无锡', '17:05', '17:13', '8分'),
  (47, 'K1102', 12, '苏州', '18:26', '18:34', '8分'),
  (48, 'K1102', 13, '上海', '19:52', '—', '终到'),
  (49, 'G1972', 1, '郑州东', '—', '06:12', '始发'),
  (50, 'G1972', 2, '商丘', '06:48', '06:51', '3分'),
  (51, 'G1972', 3, '徐州东', '07:26', '07:29', '3分'),
  (52, 'G1972', 4, '蚌埠南', '08:04', '08:07', '3分'),
  (53, 'G1972', 5, '南京南', '08:42', '08:45', '3分'),
  (54, 'G1972', 6, '常州北', '09:20', '09:23', '3分'),
  (55, 'G1972', 7, '苏州北', '09:58', '10:01', '3分'),
  (56, 'G1972', 8, '上海虹桥', '10:38', '—', '终到'),
  (57, 'G1804', 1, '郑州东', '—', '07:05', '始发'),
  (58, 'G1804', 2, '开封北', '07:42', '07:45', '3分'),
  (59, 'G1804', 3, '商丘', '08:22', '08:25', '3分'),
  (60, 'G1804', 4, '徐州东', '09:01', '09:04', '3分'),
  (61, 'G1804', 5, '南京南', '09:41', '09:44', '3分'),
  (62, 'G1804', 6, '镇江南', '10:21', '10:24', '3分'),
  (63, 'G1804', 7, '苏州北', '11:00', '11:03', '3分'),
  (64, 'G1804', 8, '上海虹桥', '11:42', '—', '终到'),
  (65, 'D292', 1, '郑州东', '—', '08:20', '始发'),
  (66, 'D292', 2, '开封北', '09:18', '09:22', '4分'),
  (67, 'D292', 3, '商丘', '10:20', '10:24', '4分'),
  (68, 'D292', 4, '徐州', '11:21', '11:25', '4分'),
  (69, 'D292', 5, '蚌埠', '12:22', '12:26', '4分'),
  (70, 'D292', 6, '南京', '13:23', '13:27', '4分'),
  (71, 'D292', 7, '无锡', '14:25', '14:29', '4分'),
  (72, 'D292', 8, '苏州', '15:26', '15:30', '4分'),
  (73, 'D292', 9, '上海虹桥', '16:30', '—', '终到');
```

### sjs_trains（8 条）

```sql
INSERT INTO `sjs_trains` (`no`, `type`, `from_station`, `to_station`, `depart_time`, `arrive_time`, `duration`, `duration_min`, `mileage`, `travel_date`, `badge`, `from_tag`, `to_tag`) VALUES
  ('D128', '动车', '郑州', '上海松江', '01:29:00', '10:22:00', '8小时53分', 533, 0, '2026-10-13', '复兴号', '过', '终'),
  ('D292', '动车', '郑州东', '上海虹桥', '08:20:00', '16:30:00', '8小时10分', 490, 0, '2026-10-13', NULL, '过', '终'),
  ('G1804', '高铁', '郑州东', '上海虹桥', '07:05:00', '11:42:00', '4小时37分', 277, 0, '2026-10-13', '复兴号', '始', '终'),
  ('G1972', '高铁', '郑州东', '上海虹桥', '06:12:00', '10:38:00', '4小时26分', 266, 0, '2026-10-13', '复兴号', '始', '终'),
  ('K1102', '普速', '郑州', '上海', '03:40:00', '19:52:00', '16小时12分', 972, 0, '2026-10-13', NULL, '始', '过'),
  ('K558', '普速', '郑州', '上海', '00:18:00', '14:12:00', '13小时54分', 834, 998, '2026-10-13', NULL, '始', '终'),
  ('Z166', '普速', '郑州', '上海', '02:58:00', '12:03:00', '9小时5分', 545, 0, '2026-10-13', NULL, '过', '终'),
  ('Z378', '普速', '郑州', '上海', '02:52:00', '13:29:00', '10小时37分', 637, 0, '2026-10-13', NULL, '始', '终');
```

### sjs_user_badges（8 条）

```sql
INSERT INTO `sjs_user_badges` (`id`, `user_id`, `text`, `sort_order`) VALUES
  (1, 1, '手机核验成功', 0),
  (2, 1, '已实名认证', 1),
  (3, 2, '已实名核验', 0),
  (4, 3, '已实名核验', 0),
  (5, 4, '已实名核验', 0),
  (6, 5, '已实名核验', 0),
  (7, 6, '已实名核验', 0),
  (8, 7, '已实名核验', 0);
```

### sjs_user_banner（8 条）

```sql
INSERT INTO `sjs_user_banner` (`id`, `title`, `description`, `link`) VALUES
  (1, '学生预约购票服务', '助力莘莘学子逐梦前行', '#'),
  (2, '学生预约购票服务', '助力莘莘学子逐梦前行', './tickets.html'),
  (3, '务工人员返乡专列', '提前预约，安心回家', './tickets.html'),
  (4, '重点旅客服务', '老幼病残孕全程无忧', './service.html'),
  (5, '铁路畅行码', '扫码进站，无需取票', './tickets.html'),
  (6, '电子发票服务', '全程线上开具', './orders.html'),
  (7, '积分兑换车票', '积分当钱花', './member.html'),
  (8, '常旅客计划', '乘车攒积分，兑换享好礼', './member.html');
```

### sjs_user_shortcuts（8 条）

```sql
INSERT INTO `sjs_user_shortcuts` (`id`, `name`, `icon`, `link`, `sort_order`) VALUES
  ('coupon', '优惠券', 'coupon', '#', 2),
  ('insurance', '保险订单', 'insurance', './orders.html', 5),
  ('invoice', '电子发票', 'invoice', './orders.html', 6),
  ('orders', '我的订单', 'myorder', './orders.html', 1),
  ('passenger', '乘车人', 'user', './settings.html', 3),
  ('passengers', '乘车人', 'passengers', '#', 0),
  ('refund', '退改记录', 'refund', './orders.html', 7),
  ('wallet', '我的钱包', 'wallet', './mine.html', 8);
```

### sjs_user_tools（16 条）

```sql
INSERT INTO `sjs_user_tools` (`id`, `category`, `name`, `icon`, `sort_order`) VALUES
  ('f1', 'function', '人证核验', 'f_idcard', 0),
  ('f2', 'function', '指纹登录', 'f_fingerprint', 1),
  ('f3', 'function', '修改密码', 'f_lock', 2),
  ('f4', 'function', '修改手机号', 'f_phone', 3),
  ('f5', 'function', '通知设置', 'f_bell', 4),
  ('f6', 'function', '敬老版', 'f_heartline', 5),
  ('f7', 'function', '快捷退票', 'f_refund', 6),
  ('f8', 'function', '学生资质核验', 'f_student', 7),
  ('g1', 'guide', '车站大屏', 'g_station', 0),
  ('g2', 'guide', '时刻表', 'g_timetable', 1),
  ('g3', 'guide', '起售时间', 'g_presale', 2),
  ('g4', 'guide', '正晚点查询', 'g_punctual', 3),
  ('g5', 'guide', '票价查询', 'g_price', 4),
  ('g6', 'guide', '换乘时间', 'g_transfer', 5),
  ('g7', 'guide', '代售点查询', 'g_agent', 6),
  ('g8', 'guide', '更多', 'g_more', 7);
```

### sjs_users（8 条）

```sql
INSERT INTO `sjs_users` (`id`, `nickname`, `avatar`) VALUES
  (1, '申家硕', './images/icons/avatar.svg'),
  (2, '李晓雨', './images/icons/avatar.svg'),
  (3, '申国强', './images/icons/avatar.svg'),
  (4, '王梓涵', './images/icons/avatar.svg'),
  (5, '张若彤', './images/icons/avatar.svg'),
  (6, '刘子豪', './images/icons/avatar.svg'),
  (7, '陈思远', './images/icons/avatar.svg'),
  (8, '赵梦琪', './images/icons/avatar.svg');
```

---

## 四、演示账号

| 用户名 | 密码 | 角色 |
|---|---|---|
| `sjsadmin` | `admin123456` | admin（可进后台） |
| `sjstest` | `test123456` | user |

> 密码在库中以 PBKDF2-HMAC-SHA256 的 32 字节派生（64 位十六进制）加盐哈希存储，
> 12 万次迭代，无法反推明文。

---

## 五、变更记录

| 时间 | 变更内容 |
|---|---|
| 2026-12-07 18:40 | 后端重构为 Node.js + Express；共 35 张表、3439 行测试数据，每表均不少于 8 条 |
