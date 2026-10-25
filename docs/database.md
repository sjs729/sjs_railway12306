# 数据库使用说明

> 项目：铁路12306 移动端模仿 · 高级网页设计I
> 作者：24001011009 申家硕

---

## 一、连接信息

| 项 | 值 |
|---|---|
| 数据库名 | `railway12306` |
| 主机 / 端口 | `127.0.0.1` : `3306` |
| 用户名 | `root` |
| 密码 | 空（本机开发环境） |
| 字符集 | `utf8mb4` |
| MySQL 版本 | 26.7.0（Homebrew 安装） |
| 数据目录 | `/opt/homebrew/var/mysql/` |

数据规模：**31 张表 / 3198 行数据**，建表脚本 `server/schema.sql`，初始化脚本 `server/init_db.py`。

---

## 二、表清单（按业务域分组）

| 业务域 | 表 | 行数 | 说明 |
|---|---|---|---|
| **基础字典** | `cities` | 3056 | 全国站点字典（地级市 + 县级市 / 县 / 市辖区） |
| | `notices` | 1 | 首页公告条 |
| | `query_history` | 3 | 「查询车票」下方的历史搜索 |
| **首页** | `home_query` | 1 | 查询卡默认出发 / 到达 / 日期 |
| | `page_tabs` | 8 | 页面选项卡（首页查询卡 3 个 + 订单状态 5 个） |
| | `home_book` | 1 | 预约购票试点专区 |
| | `home_services` | 15 | 功能宫格 15 项 |
| **出行服务** | `service_trip` | 1 | 顶部行程卡 |
| | `service_entries` | 3 | 服务入口 |
| | `service_featured` | 1 | 精彩旅程主推位 |
| | `service_goods` | 4 | 限时抢购商品 |
| **车次与站点** | `trains` | 6 | 车次主表 |
| | `train_seats` | 18 | 席别与余票（一车多席别） |
| | `train_stops` | 9 | 经停站 |
| **订单** | `orders` | 4 | 订单主表 |
| | `order_passengers` | 1 | 订单乘客（一单多人） |
| | `order_businesses` | 9 | 其他业务订单入口 |
| **用户中心** | `users` | 1 | 用户资料 |
| | `user_badges` | 2 | 核验徽章 |
| | `user_shortcuts` | 3 | 快捷入口 |
| | `user_banner` | 1 | 活动横幅 |
| | `user_tools` | 16 | 出行向导 + 常用功能（用 `category` 区分） |
| **铁路会员** | `member_profile` | 1 | 会员资料与等级 |
| | `member_points` | 2 | 积分面板 |
| | `member_rights` | 4 | 会员权益 |
| | `member_activity` | 1 | 精彩会员活动 |
| **后台管理** | `admin_profile` | 1 | 管理员信息 |
| | `admin_stats` | 4 | 统计卡片 |
| | `admin_trains` | 5 | 车次管理表 |
| **公告资讯** | `news` | 4 | 资讯主表 |
| | `news_paragraphs` | 12 | 资讯正文段落 |

### 设计要点

- **拆表**：车次与席别（`trains` / `train_seats`）、订单与乘客（`orders` / `order_passengers`）、
  资讯与正文（`news` / `news_paragraphs`）——一车多席别、一单多人、长文本不冗余
- **合并**：`user_tools` 用 `category` 字段同时存放「出行向导」与「常用功能」，
  两组数据结构完全相同，没必要建两张一样的表
- **字段类型**：时间用 `DATE` / `TIME` / `DATETIME`，金额用 `DECIMAL(8,2)`（不用浮点数存钱）
- **约束**：`train_seats` / `train_stops` → `trains`，`order_passengers` → `orders`，
  `news_paragraphs` → `news` 均有外键
- **索引**：`cities` 建 `idx_city_initial(initial, pinyin)` 支撑 A-Z 索引与拼音搜索，
  `idx_city_level(level)` 支撑按行政级别筛选
- **幂等**：`schema.sql` 开头统一 `DROP TABLE IF EXISTS`，可重复执行

---

## 三、接口 → 表 的对应关系

接口服务在 `server/app.py`，共 **12 个接口**（含健康检查）。

| 接口 | 用到的表 | 说明 |
|---|---|---|
| `GET /api/health` | — | 健康检查，前端用它判断后端是否可用 |
| `GET /api/home` | `notices`、`home_book`、`home_query`、`page_tabs`、`cities`、`home_services`、`query_history` | 首页全部数据（7 张表） |
| `GET /api/cities` | `cities` | 全国站点字典，供城市选择器使用 |
| `GET /api/service` | `service_trip`、`service_featured`、`service_entries`、`service_goods` | 出行服务页 |
| `GET /api/orders` | `page_tabs`、`order_businesses`、`orders` | 订单列表 |
| `GET /api/orders/:id` | `orders`、`order_passengers` | 订单详情 |
| `GET /api/member` | `member_profile`、`member_activity`、`member_points`、`member_rights` | 铁路会员页 |
| `GET /api/user` | `users`、`user_badges`、`user_shortcuts`、`user_banner`、`user_tools` | 我的页 |
| `GET /api/trains` | `trains`、`train_seats` | 车次列表 |
| `GET /api/trains/:no` | `trains`、`train_stops`、`train_seats` | 车次详情 |
| `GET /api/admin/stats` | `admin_profile`、`admin_stats`、`admin_trains`、`orders` | 后台管理 |
| `GET /api/news` | `news`、`news_paragraphs` | 公告资讯与正文 |

31 张表全部被接口覆盖，没有只建不用的表。

---

## 四、页面 → 接口 的对应关系

| 页面 | 调用的接口 |
|---|---|
| `index.html` 首页 | `/api/home`、`/api/cities` |
| `service.html` 出行服务 | `/api/service` |
| `orders.html` 订单 | `/api/orders` |
| `member.html` 铁路会员 | `/api/member` |
| `mine.html` 我的 | `/api/user` |
| `tickets.html` 车票查询 | `/api/trains`、`/api/cities` |
| `train-detail.html` 车次详情 | `/api/trains/:no` |
| `order-detail.html` 订单详情 | `/api/orders/:id` |
| `admin.html` 后台管理 | `/api/admin/stats` |
| `news-detail.html` 公告资讯 | `/api/news` |
| `settings.html` 个人设置 | 不请求接口（纯前端交互） |
| `login.html` 登录注册 | 不请求接口（纯前端校验） |

---

## 五、前端如何切换数据源

`js/api.js` 启动时先探测 `http://127.0.0.1:8000/api/health`：

```
后端可用  →  所有请求走 http://127.0.0.1:8000/api/*   （数据来自 MySQL）
后端不可用 →  自动降级读本地 data/*.json                （mock 数据）
```

页面代码只调用 `ShenApi.getHome()` 这类方法，**不关心底层是哪一套**，
所以评审环境即使没装 MySQL 也能完整浏览。

浏览器控制台会打印当前数据源：

```
[数据源] 已连接后端接口 http://127.0.0.1:8000/api（数据来自 MySQL 数据库）
[数据源] 后端未启动，已降级使用本地 mock 数据 data/*.json
```

---

## 六、怎么打开查看

### 方式一：MySQL Workbench（图形界面，推荐）

1. 打开 `/Applications/MySQLWorkbench.app`
2. 在欢迎页点 **MySQL Connections** 右侧的 `+` 新建连接，按下表填写：

   | 字段 | 值 |
   |---|---|
   | Connection Name | `railway12306`（随意） |
   | Hostname | `127.0.0.1` |
   | Port | `3306` |
   | Username | `root` |
   | Password | 留空 |

3. 点 **Test Connection** → 成功提示后点 **OK**
4. 双击这个连接进入，左侧 **Schemas** 面板展开 `railway12306` → **Tables**，即可看到 31 张表
5. 右键任意表选 **Select Rows – Limit 1000** 查看数据，或点工具栏的 ⚡ 图标写 SQL

### 方式二：命令行

```bash
# 进入交互式客户端
mysql -u root -D railway12306

# 常用命令
SHOW TABLES;                          -- 看全部表
DESC cities;                          -- 看表结构
SELECT * FROM sjs_cities LIMIT 10;        -- 查数据
SELECT level, COUNT(*) FROM sjs_cities GROUP BY level;   -- 按行政级别统计
SELECT * FROM sjs_orders\G                 -- 竖排显示，字段多时好用
SOURCE /路径/schema.sql;               -- 执行建表脚本
EXIT;                                 -- 退出
```

不进交互模式、直接跑一条 SQL：

```bash
mysql -u root -D railway12306 -e "SELECT name, pinyin FROM sjs_cities WHERE name IN ('普兰店','大石桥');"
```

> 本机 `mysql` 客户端在 `/opt/homebrew/bin/mysql`，
> 如果终端提示找不到命令，用完整路径或先执行 `export PATH="/opt/homebrew/bin:$PATH"`。

### 方式三：重建数据库（改过数据后想重置）

```bash
cd railway12306
./run-api.sh                  # 启动接口服务 → http://127.0.0.1:8000
                              # 首次运行会自动创建 venv 并装好 pymysql

# 需要重置数据时（按 schema.sql 重建 31 张表并重新灌入演示数据）
source venv/bin/activate
python server/init_db.py
```

`init_db.py` 每次执行都会先删表再重建，所以是幂等的，可以放心重复运行。
