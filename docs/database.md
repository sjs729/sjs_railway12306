# 数据库使用说明

> 项目：铁路12306 移动端网站模仿 · 姓名：sjs　学号：24001011009

---

## 一、连接信息

| 项 | 值 |
|---|---|
| 数据库名 | `railway12306` |
| 主机 / 端口 | `127.0.0.1` : `3306` |
| 用户名 | `root` |
| 密码 | 见 `backend/.env` 的 `DB_PASSWORD`（不写进文档） |
| 字符集 | `utf8mb4` |

数据规模：**35 张表 / 3439 行数据**，每张表不少于 8 条测试数据。
建表与测试数据 SQL 见 `backend/sjs_database.md`，导出文件见 `24001011009-申家硕.sql`。

---

## 二、表清单（按业务域分组）

| 业务域 | 表 | 说明 |
|---|---|---|
| **基础字典** | `sjs_cities` | 全国站点字典（3056 个） |
| | `sjs_notices` | 首页公告条 |
| | `sjs_query_history` | 查询历史 |
| **首页** | `sjs_home_query` | 查询卡默认条件 |
| | `sjs_page_tabs` | 页面选项卡 |
| | `sjs_home_book` | 预约购票专区 |
| | `sjs_home_services` | 功能宫格 |
| **出行服务** | `sjs_service_trip` | 顶部行程卡 |
| | `sjs_service_entries` | 服务入口 |
| | `sjs_service_featured` | 精彩旅程主推位 |
| | `sjs_service_goods` | 限时抢购商品 |
| **车次与站点** | `sjs_trains` | 车次主表 |
| | `sjs_train_seats` | 席别与余票 |
| | `sjs_train_stops` | 经停站 |
| **订单** | `sjs_orders` | 订单主表 |
| | `sjs_order_passengers` | 订单乘客 |
| | `sjs_order_businesses` | 业务订单入口 |
| **用户中心** | `sjs_users` | 用户资料 |
| | `sjs_user_badges` | 核验徽章 |
| | `sjs_user_shortcuts` | 快捷入口 |
| | `sjs_user_banner` | 活动横幅 |
| | `sjs_user_tools` | 出行向导 + 常用功能 |
| **铁路会员** | `sjs_member_profile` | 会员资料 |
| | `sjs_member_points` | 积分面板 |
| | `sjs_member_rights` | 会员权益 |
| | `sjs_member_activity` | 会员活动 |
| **后台管理** | `sjs_admin_profile` | 管理员信息 |
| | `sjs_admin_stats` | 统计卡片 |
| | `sjs_admin_trains` | 车次管理（售出率数据源） |
| **公告资讯** | `sjs_news` | 资讯主表 |
| | `sjs_news_paragraphs` | 资讯正文段落 |
| **账号与登录态** | `sjs_accounts` | 账号（密码加盐哈希） |
| | `sjs_tokens` | 登录令牌 |
| | `sjs_captchas` | 图形验证码 |
| | `sjs_passengers` | 常用乘车人 |

### 设计要点

- **拆表**：车次与席别、订单与乘客、资讯与正文段落——一车多席别、一单多人、长文本不冗余
- **合并**：`sjs_user_tools` 用 `category` 字段同时存放「出行向导」与「常用功能」
- **字段类型**：时间用 `DATE` / `TIME` / `DATETIME`，金额用 `DECIMAL(8,2)`
- **约束**：席别、经停站、订单乘客、资讯段落均有外键
- **索引**：`sjs_cities` 建 `idx_city_initial(initial, pinyin)` 与 `idx_city_level(level)`
- **幂等**：`sjs_database.md` 开头有 `DROP TABLE IF EXISTS`，可重复执行

---

## 三、接口 → 表 的对应关系

后端在 `backend/` 目录，Node.js + Express，共 **26 个接口**（含健康检查）。

| 接口 | 用到的表 |
|---|---|
| `GET /api/health` | — |
| `GET /api/home` | `sjs_notices`、`sjs_home_book`、`sjs_home_query`、`sjs_page_tabs`、`sjs_cities`、`sjs_home_services`、`sjs_query_history` |
| `GET /api/cities` | `sjs_cities` |
| `GET /api/service` | `sjs_service_trip`、`sjs_service_featured`、`sjs_service_entries`、`sjs_service_goods` |
| `GET /api/orders` | `sjs_page_tabs`、`sjs_order_businesses`、`sjs_orders` |
| `GET /api/orders/:id` | `sjs_orders`、`sjs_order_passengers` |
| `GET /api/member` | `sjs_member_profile`、`sjs_member_activity`、`sjs_member_points`、`sjs_member_rights` |
| `GET /api/user` | `sjs_users`、`sjs_user_badges`、`sjs_user_shortcuts`、`sjs_user_banner`、`sjs_user_tools` |
| `GET /api/trains` | `sjs_trains`、`sjs_train_seats` |
| `GET /api/trains/:no` | `sjs_trains`、`sjs_train_stops`、`sjs_train_seats` |
| `GET /api/admin/stats` | `sjs_admin_profile`、`sjs_admin_stats`、`sjs_admin_trains`、`sjs_orders` |
| `GET /api/news` | `sjs_news`、`sjs_news_paragraphs` |
| `GET /api/search` | `sjs_trains`、`sjs_news` |
| `GET /api/passengers` | `sjs_passengers` |
| `GET /api/captcha` | `sjs_captchas` |
| `POST /api/register` | `sjs_accounts`、`sjs_captchas` |
| `POST /api/login` | `sjs_accounts`、`sjs_tokens`、`sjs_captchas` |
| `POST /api/logout` | `sjs_tokens` |
| `GET /api/profile` | `sjs_accounts`、`sjs_tokens` |
| `POST /api/orders/create` | `sjs_orders`、`sjs_order_passengers`、`sjs_train_seats` |
| `GET /api/admin/dashboard` | `sjs_admin_trains`、`sjs_orders`、`sjs_trains`、`sjs_cities` |
| `/api/admin/trains`（4 个） | `sjs_trains`、`sjs_train_seats`、`sjs_train_stops` |
| `/api/admin/orders`（4 个） | `sjs_orders`、`sjs_order_passengers` |
| `/api/admin/news`（4 个） | `sjs_news`、`sjs_news_paragraphs` |

35 张表全部被接口覆盖，没有只建不用的表。

---

## 四、页面 → 接口 的对应关系

| 页面 | 调用的接口 |
|---|---|
| `index.html` 首页 | `/api/home`、`/api/cities`、`/api/news` |
| `service.html` 出行服务 | `/api/service` |
| `orders.html` 订单 | `/api/orders` |
| `member.html` 铁路会员 | `/api/member` |
| `mine.html` 我的 | `/api/user` |
| `tickets.html` 车票查询 | `/api/trains`、`/api/cities` |
| `search.html` 站内搜索 | `/api/search` |
| `booking.html` 确认订单 | `/api/trains/:no`、`/api/passengers`、`/api/orders/create` |
| `train-detail.html` 车次详情 | `/api/trains/:no` |
| `order-detail.html` 订单详情 | `/api/orders/:id` |
| `admin.html` 后台管理 | `/api/admin/*`、`/api/profile` |
| `assistant.html` 行程助手 | `/api/assistant` |
| `login.html` 登录 | `/api/captcha`、`/api/login` |
| `register.html` 注册 | `/api/captcha`、`/api/register` |
| `news-detail.html` 公告资讯 | `/api/news` |
| `settings.html` 个人设置 | 不请求接口（纯前端交互） |

---

## 五、前端如何切换数据源

`frontend/js/api.js` 启动时先探测 `/api/health`：

```
后端可用  →  所有请求走 /api/*            （数据来自 MySQL）
后端不可用 →  自动降级读 frontend/data/*.json（mock 数据）
```

页面代码只调用 `SjsApi.getHome()` 这类方法，**不关心底层是哪一套**，
所以即使没启动后端，页面也能完整浏览。

浏览器控制台会打印当前数据源与每次请求结果：

```
[数据源] 已连接后端接口 /api（数据来自 MySQL 数据库）
[接口响应] /api/home { ... }
```

---

## 六、怎么打开查看

### 方式一：MySQL Workbench（图形界面）

1. 打开 MySQL Workbench
2. 新建连接，填写：

   | 字段 | 值 |
   |---|---|
   | Hostname | `127.0.0.1` |
   | Port | `3306` |
   | Username | `root` |
   | Password | 见 `backend/.env` |

3. 双击连接进入，左侧 **Schemas** 面板展开 `railway12306` → **Tables**，即可看到 35 张表
4. 右键任意表选 **Select Rows – Limit 1000** 查看数据

### 方式二：命令行

```bash
# 进入交互式客户端
mysql -u root -p railway12306

# 常用命令
SHOW TABLES;                          -- 看全部表
DESC sjs_trains;                      -- 看表结构
SELECT * FROM sjs_cities LIMIT 10;    -- 查数据
SELECT level, COUNT(*) FROM sjs_cities GROUP BY level;   -- 按行政级别统计
```

不进交互模式、直接跑一条 SQL：

```bash
mysql -u root -p railway12306 -e "SELECT name, pinyin FROM sjs_cities WHERE name IN ('普兰店','大石桥');"
```

### 方式三：重建数据库

```bash
# 1. 启动服务确认连接正常
node backend/app.js

# 2. 需要补足测试数据时（幂等，只补缺失的）
node backend/seed/sjs_seed_extra.js
```

完整的建表与测试数据 SQL 在 `backend/sjs_database.md`，
按「二、建库与建表」→「三、测试数据」的顺序执行即可在新机器上重建。
