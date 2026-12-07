-- =============================================================================
--  铁路12306 模仿项目 —— 数据库结构
--  学号：24001011009   姓名：申家硕
--  数据库：railway12306   字符集：utf8mb4
--
--  说明：本项目前端所有数据均来自本库。运行 server/init_db.py 会自动建库建表并灌入
--        演示数据；接口层 server/app.py 负责把库里的数据以 /api/* 形式提供给前端。
-- =============================================================================

CREATE DATABASE IF NOT EXISTS railway12306
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_general_ci;

USE railway12306;

SET FOREIGN_KEY_CHECKS = 0;

-- 先删改名前的旧表（兼容历史版本）
DROP TABLE IF EXISTS news_paragraphs, news, admin_trains, admin_stats,
                     member_rights, member_points, member_profile,
                     user_banner, user_tools, user_shortcuts, user_badges, users,
                     order_passengers, orders,
                     train_stops, train_seats, trains,
                     service_goods, service_entries, service_trip,
                     home_services, home_query, page_tabs, home_book, order_businesses,
                     service_featured, member_activity, admin_profile,
                     query_history, notices, cities,
                     captchas, tokens, accounts, query_tabs, home_routes;

-- 再删当前版本的表
DROP TABLE IF EXISTS sjs_news_paragraphs, sjs_news, sjs_admin_trains, sjs_admin_stats,
                     sjs_member_rights, sjs_member_points, sjs_member_profile,
                     sjs_user_banner, sjs_user_tools, sjs_user_shortcuts,
                     sjs_user_badges, sjs_users,
                     sjs_order_passengers, sjs_orders,
                     sjs_train_stops, sjs_train_seats, sjs_trains,
                     sjs_service_goods, sjs_service_entries, sjs_service_trip,
                     sjs_home_services, sjs_home_query, sjs_page_tabs,
                     sjs_home_book, sjs_order_businesses,
                     sjs_service_featured, sjs_member_activity, sjs_admin_profile,
                     sjs_query_history, sjs_notices, sjs_cities,
                     sjs_captchas, sjs_tokens, sjs_accounts, sjs_passengers;

SET FOREIGN_KEY_CHECKS = 1;


-- -----------------------------------------------------------------------------
-- 一、基础字典
-- -----------------------------------------------------------------------------

-- 全国站点字典（城市选择器数据源：首页定位、出发站、到达站共用）
-- 与 12306 一致：既收录地级市（沈阳），也收录县级市 / 县 / 市辖区（普兰店、大石桥、海城）
CREATE TABLE sjs_cities (
  id          INT AUTO_INCREMENT PRIMARY KEY COMMENT '主键',
  name        VARCHAR(32)  NOT NULL COMMENT '站点名',
  pinyin      VARCHAR(64)  NOT NULL COMMENT '全拼，用于拼音搜索',
  initial     CHAR(1)      NOT NULL COMMENT '首字母，用于 A-Z 索引',
  level       VARCHAR(16)  NOT NULL DEFAULT 'city' COMMENT 'city=地级市 district=县级市/县/市辖区',
  province    VARCHAR(32)  NOT NULL DEFAULT '' COMMENT '所属省级行政区',
  is_hot      TINYINT(1)   NOT NULL DEFAULT 0 COMMENT '是否热门城市',
  is_located  TINYINT(1)   NOT NULL DEFAULT 0 COMMENT '是否默认定位城市',
  sort_order  INT          NOT NULL DEFAULT 0 COMMENT '排序',
  UNIQUE KEY uk_city_name (name),
  KEY idx_city_initial (initial, pinyin),
  KEY idx_city_level (level)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='全国站点字典';

-- 首页公告
CREATE TABLE sjs_notices (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  prefix_text  VARCHAR(64)  NOT NULL COMMENT '高亮前的文字',
  highlight    VARCHAR(32)  NOT NULL COMMENT '高亮文字',
  suffix_text  VARCHAR(128) NOT NULL COMMENT '高亮后的文字',
  tag          VARCHAR(16)  NOT NULL COMMENT '右侧标签',
  sub_text     VARCHAR(255) NOT NULL COMMENT '副提示文案'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='首页公告';

-- 查询历史（首页查询卡下方）
CREATE TABLE sjs_query_history (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  route       VARCHAR(64) NOT NULL COMMENT '线路，形如 普兰店--大连',
  sort_order  INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='查询历史';

-- -----------------------------------------------------------------------------
-- 二、首页
-- -----------------------------------------------------------------------------

-- 首页功能宫格（15 项）
CREATE TABLE sjs_home_services (
  id          VARCHAR(32) PRIMARY KEY COMMENT '业务标识',
  name        VARCHAR(32) NOT NULL COMMENT '名称',
  icon        VARCHAR(32) NOT NULL COMMENT '图标名',
  tag         VARCHAR(16) DEFAULT NULL COMMENT '角标，如 优惠/直降',
  link        VARCHAR(64) DEFAULT NULL COMMENT '点击跳转地址，为空表示演示占位',
  sort_order  INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='首页功能宫格';

-- 首页查询卡的默认条件
CREATE TABLE sjs_home_query (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  default_from  VARCHAR(32) NOT NULL,
  default_to    VARCHAR(32) NOT NULL,
  default_date  DATE NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='首页默认查询条件';

-- 页面选项卡（首页查询卡：火车票/飞机票/汽车票；订单页：待支付/已支付/…）
CREATE TABLE sjs_page_tabs (
  id          VARCHAR(32) PRIMARY KEY,
  scene       VARCHAR(16) NOT NULL COMMENT 'home=首页查询卡，order=订单状态',
  name        VARCHAR(16) NOT NULL,
  icon        VARCHAR(32) DEFAULT NULL COMMENT '订单状态卡使用的线性图标',
  sort_order  INT NOT NULL DEFAULT 0,
  KEY idx_tab_scene (scene, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='页面选项卡';

-- 预约购票试点专区
CREATE TABLE sjs_home_book (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  title        VARCHAR(32)  NOT NULL,
  head         VARCHAR(64)  NOT NULL,
  description  VARCHAR(128) NOT NULL,
  action_text  VARCHAR(16)  NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预约购票专区';

-- -----------------------------------------------------------------------------
-- 三、出行服务
-- -----------------------------------------------------------------------------

-- 出行服务 · 行程卡
CREATE TABLE sjs_service_trip (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  title        VARCHAR(64)  NOT NULL,
  description  VARCHAR(128) NOT NULL,
  action_text  VARCHAR(16)  NOT NULL,
  action_link  VARCHAR(64)  NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='出行服务行程卡';

-- 出行服务 · 入口（租车约车 / 酒店住宿 / 铁路商城）
CREATE TABLE sjs_service_entries (
  id          VARCHAR(32) PRIMARY KEY,
  name        VARCHAR(32) NOT NULL,
  icon        VARCHAR(32) NOT NULL,
  tag         VARCHAR(16) DEFAULT NULL,
  link        VARCHAR(64) NOT NULL DEFAULT '#',
  sort_order  INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='出行服务入口';

-- 出行服务 · 精彩旅程主推位
CREATE TABLE sjs_service_featured (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  section_title VARCHAR(32) NOT NULL COMMENT '区块标题',
  title        VARCHAR(32) NOT NULL COMMENT '主推位标题',
  tag          VARCHAR(16) NOT NULL,
  description  VARCHAR(64) NOT NULL,
  cover        VARCHAR(128) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='精彩旅程主推位';

-- 出行服务 · 限时抢购商品
CREATE TABLE sjs_service_goods (
  id          VARCHAR(32) PRIMARY KEY,
  name        VARCHAR(32) NOT NULL,
  cover       VARCHAR(128) NOT NULL,
  sort_order  INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='出行服务商品';

-- -----------------------------------------------------------------------------
-- 四、车次与站点
-- -----------------------------------------------------------------------------

-- 车次
CREATE TABLE sjs_trains (
  no            VARCHAR(16) PRIMARY KEY COMMENT '车次号',
  type          VARCHAR(16) NOT NULL COMMENT '高铁/动车/普速',
  from_station  VARCHAR(32) NOT NULL,
  to_station    VARCHAR(32) NOT NULL,
  depart_time   TIME NOT NULL,
  arrive_time   TIME NOT NULL,
  duration      VARCHAR(32) NOT NULL COMMENT '历时文案',
  duration_min  INT NOT NULL DEFAULT 0 COMMENT '历时分钟数，便于排序与推荐计算',
  mileage       INT NOT NULL DEFAULT 0 COMMENT '全程公里数',
  travel_date   DATE NOT NULL COMMENT '演示用的开行日期',
  badge         VARCHAR(16) DEFAULT NULL COMMENT '车次标签，如「复兴号」',
  from_tag      VARCHAR(8)  DEFAULT NULL COMMENT '出发站标记：始/过',
  to_tag        VARCHAR(8)  DEFAULT NULL COMMENT '到达站标记：终/过'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='车次';

-- 车次席别与余票
CREATE TABLE sjs_train_seats (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  train_no    VARCHAR(16)  NOT NULL,
  seat_code   VARCHAR(16)  NOT NULL COMMENT 'business/first/second/none',
  seat_name   VARCHAR(16)  NOT NULL,
  price       DECIMAL(8,2) NOT NULL,
  remain      INT NOT NULL DEFAULT 0 COMMENT '余票数，0 表示无票',
  sort_order  INT NOT NULL DEFAULT 0,
  UNIQUE KEY uk_train_seat (train_no, seat_code),
  CONSTRAINT fk_seat_train FOREIGN KEY (train_no) REFERENCES sjs_trains(no) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='车次席别余票';

-- 经停站
CREATE TABLE sjs_train_stops (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  train_no     VARCHAR(16) NOT NULL,
  stop_order   INT NOT NULL COMMENT '第几站',
  station      VARCHAR(32) NOT NULL,
  arrive_text  VARCHAR(16) NOT NULL COMMENT '到达时间或「始发」',
  depart_text  VARCHAR(16) NOT NULL COMMENT '发车时间或「终到」',
  stay         VARCHAR(16) NOT NULL COMMENT '停留时长',
  CONSTRAINT fk_stop_train FOREIGN KEY (train_no) REFERENCES sjs_trains(no) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='经停站';

-- 其他业务订单入口（定制化需求 / 餐饮特产 / 保险 / 酒店 / 空铁联运 / 计次定期票 …）
CREATE TABLE sjs_order_businesses (
  id          VARCHAR(32) PRIMARY KEY,
  name        VARCHAR(32) NOT NULL,
  icon        VARCHAR(32) NOT NULL,
  color       VARCHAR(16) NOT NULL COMMENT '图标底色',
  sort_order  INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='业务订单入口';

-- -----------------------------------------------------------------------------
-- 五、订单
-- -----------------------------------------------------------------------------

-- 订单主表
CREATE TABLE sjs_orders (
  id           VARCHAR(32) PRIMARY KEY COMMENT '订单号',
  status       VARCHAR(16) NOT NULL COMMENT 'unpaid/paid/waitlist/booking/mine',
  status_text  VARCHAR(16) NOT NULL,
  train_no     VARCHAR(16) NOT NULL,
  train_type   VARCHAR(16) NOT NULL,
  travel_date  DATE NOT NULL,
  weekday      VARCHAR(8) NOT NULL,
  from_station VARCHAR(32) NOT NULL,
  to_station   VARCHAR(32) NOT NULL,
  depart_time  TIME NOT NULL,
  arrive_time  TIME NOT NULL,
  duration     VARCHAR(32) NOT NULL,
  passenger    VARCHAR(32) NOT NULL COMMENT '主乘客（列表展示用）',
  seat_name    VARCHAR(16) NOT NULL,
  seat_no      VARCHAR(16) NOT NULL,
  amount       DECIMAL(8,2) NOT NULL,
  status_tip   VARCHAR(255) DEFAULT NULL COMMENT '状态说明文案',
  created_at   DATETIME NOT NULL,
  pay_method   VARCHAR(32) DEFAULT NULL,
  pay_time     DATETIME DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单';

-- 订单乘客明细
CREATE TABLE sjs_order_passengers (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  order_id     VARCHAR(32) NOT NULL,
  name         VARCHAR(32) NOT NULL,
  id_type      VARCHAR(32) NOT NULL COMMENT '证件类型',
  id_no        VARCHAR(32) NOT NULL COMMENT '脱敏证件号',
  ticket_type  VARCHAR(16) NOT NULL COMMENT '成人票/学生票',
  seat_name    VARCHAR(16) NOT NULL,
  seat_no      VARCHAR(16) NOT NULL,
  price        DECIMAL(8,2) NOT NULL,
  CONSTRAINT fk_passenger_order FOREIGN KEY (order_id) REFERENCES sjs_orders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单乘客';

-- -----------------------------------------------------------------------------
-- 六、用户中心（我的）
-- -----------------------------------------------------------------------------

CREATE TABLE sjs_users (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  nickname  VARCHAR(32) NOT NULL,
  avatar    VARCHAR(128) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户';

-- 核验徽章
CREATE TABLE sjs_user_badges (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  text       VARCHAR(32) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_badge_user FOREIGN KEY (user_id) REFERENCES sjs_users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户核验徽章';

-- 快捷入口（乘车人 / 我的订单 / 优惠券）
CREATE TABLE sjs_user_shortcuts (
  id         VARCHAR(32) PRIMARY KEY,
  name       VARCHAR(32) NOT NULL,
  icon       VARCHAR(32) NOT NULL,
  link       VARCHAR(64) NOT NULL DEFAULT '#',
  sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='我的页快捷入口';

-- 我的页顶部活动横幅（学生预约购票服务）
CREATE TABLE sjs_user_banner (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  title        VARCHAR(32)  NOT NULL,
  description  VARCHAR(64)  NOT NULL,
  link         VARCHAR(64)  NOT NULL DEFAULT '#'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='我的页活动横幅';

-- 出行向导 与 常用功能（用 category 区分，避免两张同构表）
CREATE TABLE sjs_user_tools (
  id         VARCHAR(32) PRIMARY KEY,
  category   VARCHAR(16) NOT NULL COMMENT 'guide=出行向导，function=常用功能',
  name       VARCHAR(32) NOT NULL,
  icon       VARCHAR(32) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  KEY idx_tool_category (category, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='出行向导与常用功能';

-- -----------------------------------------------------------------------------
-- 七、铁路会员
-- -----------------------------------------------------------------------------

CREATE TABLE sjs_member_profile (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  level_name     VARCHAR(32) NOT NULL,
  assignee_text  VARCHAR(32) NOT NULL,
  expire_text    VARCHAR(64) NOT NULL,
  progress       DECIMAL(5,4) NOT NULL COMMENT '成长进度 0~1',
  upgrade_text   VARCHAR(64) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='会员资料';

CREATE TABLE sjs_member_points (
  id           VARCHAR(16) PRIMARY KEY,
  value        VARCHAR(16) NOT NULL,
  label        VARCHAR(16) NOT NULL,
  action_text  VARCHAR(16) DEFAULT NULL,
  sort_order   INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='会员积分';

CREATE TABLE sjs_member_rights (
  id           VARCHAR(16) PRIMARY KEY,
  title        VARCHAR(32) NOT NULL,
  description  VARCHAR(64) NOT NULL,
  action_text  VARCHAR(16) NOT NULL,
  theme        VARCHAR(16) NOT NULL COMMENT 'blue/amber/coral',
  tag          VARCHAR(16) DEFAULT NULL,
  sort_order   INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='会员权益';

-- 精彩会员活动
CREATE TABLE sjs_member_activity (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  section_title  VARCHAR(32)  NOT NULL,
  title          VARCHAR(64)  NOT NULL,
  description    VARCHAR(128) NOT NULL,
  dots           INT NOT NULL DEFAULT 1 COMMENT '轮播指示点数量'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='精彩会员活动';

-- -----------------------------------------------------------------------------
-- 八、后台管理
-- -----------------------------------------------------------------------------

CREATE TABLE sjs_admin_profile (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(32) NOT NULL,
  role_name   VARCHAR(32) NOT NULL,
  last_login  DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='后台管理员';

CREATE TABLE sjs_admin_stats (
  id          VARCHAR(16) PRIMARY KEY,
  label       VARCHAR(32) NOT NULL,
  value       INT NOT NULL,
  unit        VARCHAR(8)  NOT NULL,
  trend       DECIMAL(5,2) NOT NULL COMMENT '环比百分比',
  sort_order  INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='后台统计指标';

CREATE TABLE sjs_admin_trains (
  no           VARCHAR(16) PRIMARY KEY,
  route        VARCHAR(64) NOT NULL,
  depart_time  TIME NOT NULL,
  status       VARCHAR(32) NOT NULL COMMENT '正常/晚点 x 分/停止售票',
  sold         INT NOT NULL COMMENT '已售',
  capacity     INT NOT NULL COMMENT '定员'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='后台车次管理';

-- -----------------------------------------------------------------------------
-- 九、公告资讯
-- -----------------------------------------------------------------------------

CREATE TABLE sjs_news (
  id            VARCHAR(16) PRIMARY KEY,
  title         VARCHAR(128) NOT NULL,
  summary       VARCHAR(255) NOT NULL,
  publish_date  DATE NOT NULL,
  source        VARCHAR(32) NOT NULL,
  cover         VARCHAR(128) NOT NULL,
  sort_order    INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='资讯';

CREATE TABLE sjs_news_paragraphs (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  news_id   VARCHAR(16) NOT NULL,
  para_no   INT NOT NULL,
  content   TEXT NOT NULL,
  CONSTRAINT fk_para_news FOREIGN KEY (news_id) REFERENCES sjs_news(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='资讯正文段落';


-- -----------------------------------------------------------------------------
-- 十、账号与登录态（登录注册 / 后台鉴权）
-- -----------------------------------------------------------------------------

CREATE TABLE sjs_accounts (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  username     VARCHAR(32) NOT NULL COMMENT '登录名，唯一',
  password_hash VARCHAR(255) NOT NULL COMMENT 'PBKDF2 加盐哈希，绝不存明文',
  salt         VARCHAR(64) NOT NULL COMMENT '每个账号独立的随机盐',
  nickname     VARCHAR(32) NOT NULL COMMENT '昵称',
  phone        VARCHAR(16) DEFAULT NULL,
  role         VARCHAR(16) NOT NULL DEFAULT 'user' COMMENT 'user / admin',
  created_at   DATETIME NOT NULL,
  last_login   DATETIME DEFAULT NULL,
  UNIQUE KEY uk_account_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='账号';

CREATE TABLE sjs_tokens (
  token       VARCHAR(128) PRIMARY KEY COMMENT '登录令牌，token_hex(48) 长 96 字符',
  account_id  INT NOT NULL,
  created_at  DATETIME NOT NULL,
  expires_at  DATETIME NOT NULL,
  CONSTRAINT fk_token_account FOREIGN KEY (account_id) REFERENCES sjs_accounts(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='登录令牌';

CREATE TABLE sjs_captchas (
  id         VARCHAR(32) PRIMARY KEY COMMENT '验证码编号，下发给前端',
  code       VARCHAR(8) NOT NULL COMMENT '验证码答案，只存服务端',
  created_at DATETIME NOT NULL,
  used       TINYINT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='图形验证码';


-- -----------------------------------------------------------------------------
-- 十一、常用乘车人（确认订单页的「选择乘车人」数据源）
-- -----------------------------------------------------------------------------

CREATE TABLE sjs_passengers (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(32) NOT NULL COMMENT '姓名',
  id_type     VARCHAR(32) NOT NULL DEFAULT '中国居民身份证',
  id_no       VARCHAR(32) NOT NULL COMMENT '证件号，中间位已脱敏',
  phone       VARCHAR(16) DEFAULT NULL,
  ticket_type VARCHAR(16) NOT NULL DEFAULT '成人票',
  sort_order  INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='常用乘车人';
