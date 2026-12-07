# 铁路12306 移动端页面模仿

> 大连东软信息学院 ·《高级网页设计I》课程项目
> 学号：24001011009　姓名：申家硕　班级：计算机24010

一个使用**原生 HTML5 + CSS3 + JavaScript** 实现的铁路12306 手机客户端页面模仿项目。
全部图标为手绘内联 SVG，数据来自 Python + MySQL 后端接口（后端未启动时自动降级读本地 JSON），
不依赖任何第三方框架与网络资源。

---

## 一、项目简介

本项目模仿铁路12306 手机客户端的视觉与信息结构，覆盖首页、车票查询、车次详情、
订单、个人中心、后台管理、行程助手等 **17 个页面**，并实现 **32 项 JavaScript 交互效果**。

- 页面数量：17 页（含一级 / 二级 / 三级页面、登录页、注册页、后台管理页、搜索页与行程助手页）
- 数据接口：31 个（`/api/home`、`/api/trains`、`/api/search` 等），统一使用 `fetch` 访问
- JavaScript 效果：24 项，均有明确的使用意义
- 第三方依赖：**无**

---

## 二、运行指南（重要）

**本项目使用了 `fetch` 读取本地接口数据，浏览器在 `file://` 协议下会因安全策略拦截该请求，
因此直接双击 `index.html` 会看到空白内容。必须通过本地静态服务器打开。**

### 方式一：项目自带的一键启动脚本（推荐）

在项目根目录（即本 README 所在目录）执行：

```bash
./run-web.sh
# 然后在浏览器访问 http://127.0.0.1:8009/index.html
```

首次运行会自动创建 Python 虚拟环境 `venv/` 并安装依赖，**之后直接启动，不用再管环境**。

> **为什么要有这一步**：macOS 自带的只有 `python3`，**没有 `python` 命令**，
> 而且接口服务还需要 `pymysql` 驱动。脚本会自动处理这两件事——
> 你不需要自己装任何东西，也不用纠结该敲 `python` 还是 `python3`。

> 为什么不直接用 `python3 -m http.server`：它只发 `Last-Modified`、不发 `Cache-Control`，
> 浏览器会按「启发式缓存」把 js/css 缓存几分钟，**改完代码刷新看到的还是旧文件**，很容易误判。
> `tools/serve.py` 对所有响应加了 `no-store`，改完立刻生效。

**想手动敲命令也行**（激活虚拟环境后 `python` 才可用）：

```bash
source venv/bin/activate
python tools/serve.py
```

### 方式二：VS Code 插件

安装 **Live Server** 插件，右键 `index.html` → `Open with Live Server`。

### 方式三：Node.js

```bash
npx serve .
```

### 建议的浏览设置

本项目按手机端设计，页面最大宽度 480px。建议在浏览器开发者工具中将视口切换为
**iPhone 12 Pro（390 × 844）** 等手机尺寸查看，效果最佳。

### 常见问题

**① 报 `zsh: command not found: python`**

macOS 只自带 `python3`，**没有 `python` 命令**。不要直接敲 `python xxx.py`，
用项目自带的一键脚本（内部会自己找 Python）：

```bash
./run-web.sh      # 或 ./run-api.sh
```

想手动敲命令的话，先激活虚拟环境：

```bash
source venv/bin/activate
python tools/serve.py
```

**② 报 `Operation not permitted`（执行脚本时）**

注意它和 `Permission denied` **不是一回事**：

| 报错 | 成因 | 能用 chmod 修吗 |
|---|---|---|
| `Permission denied` | 文件权限位不对 | 能 |
| `Operation not permitted` | **macOS 隐私保护（TCC）拦的** | 不能 |

macOS 会保护「桌面 / 文稿 / 下载」三个文件夹，终端默认没有访问权限。
**两个解决办法**：

- **给终端开权限**（推荐）：系统设置 → 隐私与安全性 → 完全磁盘访问权限 →
  点 ＋ → 应用程序/实用工具/终端 → 打开开关 → **按 ⌘Q 完全退出终端再重开**
- **或把项目移出这三个文件夹**：比如放到 `~/projects/` 下，不受任何限制

**③ 报 `Address already in use`**

端口被占用了，多半是服务已经在跑。先打开 `http://127.0.0.1:8009/index.html`
看看能不能访问；打不开就先停掉旧进程再重启：

```bash
lsof -ti:8009 | xargs kill      # 停页面服务
lsof -ti:8000 | xargs kill      # 停接口服务
```

---

## 二之二、数据库与接口服务（可选）

本项目提供**两套数据源**，前端会自动切换，页面代码零改动：

| 数据源 | 触发条件 | 说明 |
|---|---|---|
| **MySQL 数据库** | 接口服务 `http://127.0.0.1:8000` 可访问 | 主方案，体现「数据来自本地数据库 + 接口设计」 |
| **本地 mock 数据** | 接口服务未启动 | 兜底方案，直接读取 `data/*.json`，页面功能完全一致 |

打开浏览器控制台可以看到当前使用的是哪一套：

```
[数据源] 已连接后端接口 http://127.0.0.1:8000/api（数据来自 MySQL 数据库）
[数据源] 后端未启动，已降级使用本地 mock 数据 data/*.json
```

> 也就是说：**不装 MySQL 也能正常浏览全部页面**，方便评审。

### 启用 MySQL 的步骤

**第 1 步 · 确认 MySQL 在运行**

```bash
brew services start mysql      # 没启动的话先起它
```

**第 2 步 · 启动接口服务**

```bash
./run-api.sh
#  → http://127.0.0.1:8000/api/health
```

首次运行会自动创建虚拟环境并装好 `pymysql`。

**第 3 步 · 建库建表（只在首次、或需要重置数据时做）**

```bash
source venv/bin/activate
python server/init_db.py     # 按 server/schema.sql 重建 31 张表并灌入演示数据
```

连接参数默认 `root@127.0.0.1:3306`、空密码，可用环境变量覆盖：

```bash
DB_USER=youruser DB_PASSWORD=yourpass DB_PORT=3306 python server/init_db.py
```

### 数据库设计

共 **31 张表**，按业务域划分：

| 业务域 | 表 |
|---|---|
| 基础字典 | `cities`、`notices`、`query_history` |
| 首页 | `home_query`、`page_tabs`、`home_book`、`home_services` |
| 出行服务 | `service_trip`、`service_entries`、`service_featured`、`service_goods` |
| 车次与站点 | `trains`、`train_seats`、`train_stops` |
| 订单 | `orders`、`order_passengers`、`order_businesses` |
| 用户中心 | `users`、`user_badges`、`user_shortcuts`、`user_banner`、`user_tools` |
| 铁路会员 | `member_profile`、`member_points`、`member_rights`、`member_activity` |
| 后台管理 | `admin_profile`、`admin_stats`、`admin_trains` |
| 公告资讯 | `news`、`news_paragraphs` |

设计要点：

- 车次与席别拆成 `trains` / `train_seats`，一车多席别，符合第一范式
- 订单与乘客拆成 `orders` / `order_passengers`，支持一单多人
- 资讯与正文拆成 `news` / `news_paragraphs`，避免大文本冗余
- `user_tools` 用 `category` 字段统一存放「出行向导」与「常用功能」两组同构数据，避免建两张一样的表
- 时间字段统一用 `DATE` / `TIME` / `DATETIME`，金额用 `DECIMAL(8,2)`，不用浮点数存钱
- 外键约束：`train_seats`/`train_stops` → `trains`，`order_passengers` → `orders`，`news_paragraphs` → `news`
- `cities` 表存全国 **3056 个站点**，带 `pinyin`（全拼搜索）、`initial`（A-Z 索引）、
  `level`（city=地级市 / district=县级市·县·市辖区）、`province`（所属省级行政区）四列。
  收录范围与 12306 一致——既有地级市（沈阳），也有县级市与市辖区（普兰店、大石桥、海城），
  数据由 `tools/build_cities.py` 依据 `tools/data/divisions.json` 生成，
  城市选择器的四个使用场景（首页定位 / 首页出发站 / 首页到达站 / 车票查询页）共用这一份数据

---

## 三、目录结构

```
railway12306/
├── index.html              首页 ······················ 一级页面 · 主栏目 1
├── service.html            出行服务 ················· 一级页面 · 主栏目 2
├── orders.html             订单 ····················· 一级页面 · 主栏目 3
├── member.html             铁路会员 ················· 一级页面 · 主栏目 4
├── mine.html               我的 ····················· 一级页面 · 主栏目 5
├── tickets.html            车票查询 ················· 二级页面
├── flight.html             机票 · 空铁联运 ··········· 二级页面
├── train-detail.html       车次详情 ················· 三级页面
├── order-detail.html       订单详情 ················· 三级页面
├── settings.html           个人设置 ················· 二级页面
├── admin.html              后台管理 ················· 后台页面
├── login.html              登录 ····················· 自选
├── register.html           注册 ····················· 自选
├── search.html             站内搜索 ················· 自选
├── news-detail.html        公告资讯详情 ············· 三级页面
├── assistant.html          行程助手（LLM）··········· 自选
├── icon-nav.html           底部导航图标复刻比对页 ··· 开发辅助
│
├── agents.md               项目规则（命名 / 目录 / 代码风格约定）
├── sjs_prompt.md           提示词记录（只追加，不覆盖）
├── README.md               本文件
│
├── 24001011009-申家硕-prompt.md      提示词记录（32 条）
├── 24001011009-申家硕-interface.md   接口文档（31 个接口，含请求响应示例）
├── 24001011009-申家硕-database.md    数据库文档（34 张表，可据此重建）
├── 24001011009-申家硕.sql            数据库导出文件
│
├── run-web.sh              一键启动页面服务（macOS / Linux）
├── run-api.sh              一键启动接口服务（macOS / Linux）
├── start-web.bat           一键启动页面 + 接口（Windows，双击即可）
├── .venv-win/             Windows 虚拟环境（不提交 Git）
│
├── docs/
│   ├── reference/          原型参考图（仅供开发与报告对比，页面不引用）
│   ├── database.md         数据库使用说明（表清单 / 接口对应 / 查看方法）
│   ├── defense-guide.md    演示与答辩提纲（流程 / 评分点对照 / 应急方案）
│   └── defense-script.md   答辩逐字稿（每步动作 + 照着念的台词）
├── screenshots/            各视口测试截图与真机对比图
│
├── css/
│   ├── base.css            全局设计令牌、样式重置、通用类
│   ├── layout.css          页面骨架、顶部栏、底部导航
│   ├── components.css      卡片、按钮、标签、列表、城市/日期选择器等公共组件
│   └── pages/              各页面专属样式
│
├── js/
│   ├── api.js              统一接口层（所有请求从这里发起，含双数据源切换）
│   ├── common.js           公共交互：导航高亮、返回顶部、轻提示
│   ├── icons.js            公共图标库（52 个内联 SVG，实心 / 线性两套）
│   ├── chart.js            原生 Canvas 图表（柱状图 / 环形图 / 折线图）
│   ├── particle.js         首页顶部粒子动画（原生 Canvas）
│   ├── citypicker.js       全国站点选择器（3056 个站点，拼音索引 + 搜索）
│   ├── datepicker.js       日期选择器（按月份分组、15 天预售期规则）
│   └── pages/              各页面专属脚本
│
├── data/                   mock 数据（模拟服务端响应体）
├── images/                 图片资源（目录独立存放）
│   ├── banner/             横幅配图
│   ├── news/               资讯配图
│   └── icons/              图标
│
├── tools/                  开发辅助脚本
│   ├── serve.py            本地静态服务器（带 no-store，避免缓存误判）
│   ├── build_cities.py     生成全国站点数据 data/cities.json
│   └── data/
│       └── divisions.json  全国行政区划源数据（省 → 市 → 区县）
│
├── server/                 数据库与接口服务（可选，见第二节之二）
│   ├── schema.sql          34 张表的建表脚本
│   ├── init_db.py          建库建表 + 灌入演示数据
│   ├── app.py              /api/* 接口服务（Python + MySQL）
│   ├── sjs_server.py       统一服务：静态页面 + 大模型接口（单端口 8009）
│   ├── sjs_auth.py         密码加盐哈希、令牌、图形验证码
│   ├── sjs_api_auth.py     注册 / 登录 / 注销 / 鉴权校验
│   ├── sjs_admin.py        后台三实体增删改查 + 仪表盘统计
│   ├── sjs_llm_proxy.py    大模型代理（独立进程版，可选）
│   ├── check_database.sql  数据库查看脚本（10 组现成查询）
│   └── demo-database.sql   演示脚本（现场改数据 → 刷新看变化 → 还原）
│
├── README.md               本文件
├── TECH-PLAN.md            技术方案
└── .gitignore
```

---

## 四、技术架构

### 4.1 分层设计

```
┌──────────────────────────────────────────┐
│  页面层    index.html / tickets.html ...  │  语义化 HTML5 结构
├──────────────────────────────────────────┤
│  样式层    base → layout → components     │  CSS 变量驱动的三层样式
│            → pages/*.css                  │
├──────────────────────────────────────────┤
│  脚本层    pages/*.js  页面逻辑            │
│            common.js   公共交互            │
│            api.js      接口层              │
├──────────────────────────────────────────┤
│  数据层    data/*.json  mock 接口数据      │
└──────────────────────────────────────────┘
```

### 4.2 样式层：全局 CSS 设计

`css/base.css` 的 `:root` 中集中定义了全站设计令牌（CSS 自定义属性），共 **40 余个**，
页面样式一律优先引用变量。文字色按深度分五级（主文字 / 次强 / 次要 / 弱化 / 提示），
避免各处出现肉眼难辨的近似灰；页面专属色（如机票页的标题描边深蓝）则收在该页面的局部变量里：

| 分类 | 变量示例 |
|---|---|
| 品牌色 | `--sjs-color-primary`、`--sjs-color-accent` |
| 中性色 | `--sjs-color-text`、`--sjs-color-border`、`--sjs-color-bg` |
| 字号 | `--sjs-fs-sm` ~ `--sjs-fs-xxl`（用 `clamp()` 做流式缩放） |
| 间距 | `--sjs-space-xs` ~ `--sjs-space-xl` |
| 圆角 | `--sjs-radius-sm / md / lg / full` |
| 布局 | `--sjs-page-max`、`--sjs-header-h`、`--sjs-tabbar-h` |

### 4.3 布局技术

- 主要使用 **Flexbox** 与 **CSS Grid**，全站**不使用 `float`**，也**不使用 `<table>` 布局**
- 用 `grid-template-columns: repeat(4, 1fr)` 实现功能宫格
- 用 `grid-template-columns: 1fr auto 1fr` 实现查询表单的「出发地 - 互换 - 到达地」三栏
- 用 `clamp()` 让字号随视口平滑变化，避免小屏拥挤
- 用 `@media` 做小屏（≤340px）与桌面端（≥481px）适配

### 4.4 接口层设计

全站所有数据请求统一由 `js/api.js` 发起，页面脚本不直接调用 `fetch`。

```
页面脚本  →  SjsApi.getHome()  →  request('/api/home')
                                        ↓
                                  mapPath() 把接口路径映射到本地数据文件
                                        ↓
                                  fetch('./data/home.json')
```

这样做的好处：**将来若接入真实服务端（如本机 MySQL + 后端接口），
只需修改 `api.js` 中的 `API_BASE` 一处，13 个页面脚本无需任何改动。**

---

## 五、接口文档

所有接口统一返回：

```json
{ "code": 0, "message": "success", "data": { } }
```

`code` 为 `0` 表示成功，请求封装会自动拆包并返回 `data` 字段。

| 接口 | 方法 | 说明 | 请求参数 | mock 文件 | 对应页面 |
|---|---|---|---|---|---|
| `/api/home` | GET | 首页通知、查询卡、预约专区、15 项宫格 | — | `data/home.json` | index.html |
| `/api/cities` | GET | 全国站点字典（3056 个，含拼音、首字母、行政级别、所属省份） | — | `data/cities.json` | 城市选择器 |
| `/api/service` | GET | 行程卡、服务入口、精彩旅程 | — | `data/service.json` | service.html |
| `/api/orders` | GET | 订单状态标签、业务入口、订单列表 | `status` | `data/orders.json` | orders.html |
| `/api/orders/:id` | GET | 订单详情、乘客、票价明细 | 路径参数 `id` | `data/order-detail.json` | order-detail.html |
| `/api/member` | GET | 会员等级、积分、权益、活动 | — | `data/member.json` | member.html |
| `/api/user` | GET | 用户信息、核验徽章、出行向导、常用功能 | — | `data/user.json` | mine.html |
| `/api/trains` | GET | 车次列表 | `from` `to` `date` `type` | `data/trains.json` | tickets.html |
| `/api/trains/:no` | GET | 车次详情、席别余票、经停站 | 路径参数 `no` | `data/train-detail.json` | train-detail.html |
| `/api/admin/stats` | GET | 后台统计、车次管理、订单管理 | — | `data/admin-stats.json` | admin.html |
| `/api/news` | GET | 公告资讯列表与正文 | `id` | `data/news.json` | index / news-detail.html |
| `/api/captcha` | GET | 图形验证码（返回编号 + SVG 图） | — | — | login.html |
| `/api/register` | POST | 注册（校验用户名唯一、密码长度） | username / password / nickname / captcha | — | login.html |
| `/api/login` | POST | 登录，返回 token | username / password / captcha | — | login.html |
| `/api/logout` | POST | 注销，作废 token | — | — | admin.html |
| `/api/profile` | GET | 当前登录用户信息 🔒 | — | — | admin.html |
| `/api/admin/dashboard` | GET | 仪表盘统计（图表数据源）🔒 | — | — | admin.html |
| `/api/admin/trains` | GET | 车次列表（搜索 + 分页）🔒 | kw / page / size | — | admin.html |
| `/api/admin/trains` | POST | 新增车次 🔒 | 车次字段 | — | admin.html |
| `/api/admin/trains/:no` | PUT | 编辑车次 🔒 | 待改字段 | — | admin.html |
| `/api/admin/trains/:no` | DELETE | 删除车次 🔒 | — | — | admin.html |
| `/api/admin/orders` | GET / POST | 订单列表（搜索 + 分页）/ 新增 🔒 | kw / page / size | — | admin.html |
| `/api/admin/orders/:id` | PUT / DELETE | 编辑 / 删除订单 🔒 | 待改字段 | — | admin.html |
| `/api/admin/news` | GET / POST | 资讯列表（搜索 + 分页）/ 新增 🔒 | kw / page / size | — | admin.html |
| `/api/admin/news/:id` | PUT / DELETE | 编辑 / 删除资讯 🔒 | 待改字段 | — | admin.html |

> 🔒 标记的接口需要携带 `Authorization: Bearer <token>`，未登录返回 `401`，
> 前端接口层统一拦截并跳转登录页。

### 5.2 大模型接口（`server/sjs_server.py` 提供，端口 8009，与页面同源）

| 接口 | 方法 | 说明 |
|---|---|---|
| `/api/health` | GET | 返回当前是「真实调用」还是「演示模式」 |
| `/api/assistant` | POST | 传入 from / to / date / note，返回行程建议 |

密钥只存在于服务端环境变量或 `server/.sjs_llm_key`（已被 `.gitignore` 排除），
前端永远拿不到。未配置密钥时返回明确标注的演示内容，页面依然可演示。

接口路径与实际数据文件的对应关系集中在 `js/api.js` 的 `ROUTES` 路由表中，便于查阅与维护。

> 说明：当前为纯前端演示，`mapPath()` 将上述接口映射到 `data/` 目录下的同名 `.json` 文件。
> 带参数的接口在 mock 模式下由页面脚本自行过滤，真实后端接入后参数将透传给服务端。

---

## 六、命名规范

全项目的自定义标识符统一以 **`sjs`** 开头（申家硕 Shen Jia Shuo），
完整约定见根目录 [`agents.md`](./agents.md)。

### 6.1 CSS 选择器

格式为 `sjs_模块_子元素`（最多三级），状态类统一 `is_` 前缀：

```css
.sjs_page           页面外壳
.sjs_header         顶部栏
.sjs_tabbar         底部导航
.sjs_tabbar_item    底部导航单项
.sjs_tabbar_item.is_active   选中态
```

### 6.2 CSS 自定义属性

统一 `--sjs-分类-用途`，全站样式优先引用变量而非写死数值：

```css
--sjs-color-primary: #3b99fb;
--sjs-space-md: 12px;
--sjs-ease: cubic-bezier(.4, 0, .2, 1);
```

### 6.3 JavaScript

| 类型 | 规范 | 示例 |
|---|---|---|
| 挂到 window 的标识符 | `sjs` / `Sjs` + 大驼峰 | `sjsQueryFrom`、`SjsApi` |
| 全局命名空间 | `Sjs` + 大驼峰 | `window.SjsApi`、`window.SjsUI`、`window.SjsChart` |
| 函数内局部变量 | 小驼峰，语义清晰 | `renderTrainList()` |
| 常量 | `SJS_` 全大写下划线 | `SJS_API_BASE` |
| 事件处理 | `init` + 动作 | `initSwapStation()` |

### 6.4 数据库表名

统一 `sjs_` 小写下划线，如 `sjs_trains`、`sjs_orders`、`sjs_news`。

### 6.5 文件与目录

- 网站资源目录与文件名**一律使用英文小写 + 短横线**，不使用中文
- 首页固定命名为 `index.html`
- 图片资源统一放在独立的 `images/` 目录

---

## 七、JavaScript 效果清单

课程要求效果不少于 6 个，本项目共实现 **24 个**，全部有明确的使用意义。

| # | 效果 | 所在页面 | 解决的问题 |
|---|---|---|---|
| 1 | 底部导航当前项自动高亮 | 全部主页面 | 让用户知道自己处于哪一栏 |
| 2 | 返回顶部按钮（滚动 240px 后浮现） | 全部页面 | 长列表翻到底后快速回顶 |
| 3 | 骨架屏加载态 | 全部数据页 | 数据未到达时避免画面闪烁 |
| 4 | 轻提示 toast 反馈 | 全部页面 | 操作后给出即时反馈 |
| 5 | 出发地 / 到达地一键互换（带旋转动画） | 首页 / 车票查询 | 查返程不用重新输入两遍 |
| 6 | 车票 / 飞机票 / 汽车票 标签切换 | 首页 | 区分不同出行方式的查询入口 |
| 7 | 日期联动「今天 / 明天 / 后天 / 周X」 | 首页 | 让用户一眼看懂所选日期 |
| 8 | 历史记录一键回填与清除 | 首页 | 常用线路不必每次重新输入 |
| 9 | 顶部日期条（今天起 6 天，含星期，选中项高亮） | 车票查询 | 一屏内快速切换出行日期 |
| 10 | 车次筛选与排序（只看高铁动车 / 只看普速 / 只看有票；按耗时·发时·票价排序） | 车票查询 | 从几十条车次里快速缩小范围 |
| 11 | **日期选择日历**（按月分组、限 15 天预售期、周末标「休」、过期不可选） | 车票查询 | 手机上挑日期比日历控件好用 |
| 12 | 订单状态标签切换与筛选 | 订单 | 区分待支付 / 已支付 / 候补等状态 |
| 13 | 「查看更多」展开收起 | 订单 | 首屏只展示高频入口，降低干扰 |
| 14 | 席别选择联动底部预订栏 | 车次详情 | 选完席位立刻看到对应价格与余票 |
| 24 | 机票页出发地/目的地选择与互换、日期选择 | 机票 · 空铁联运 | 复用站点选择器与日历组件，一套组件多处使用 |
| 15 | 会员成长进度条进入动画 | 铁路会员 | 直观呈现升级进度 |
| 16 | 活动指示点自动轮播 | 铁路会员 | 提示还有更多活动内容 |
| 17 | 缓存大小计算、清除与开关反馈 | 个人设置 | 让设置项有真实反馈 |
| 18 | 手机号 / 验证码正则校验 + 验证码 60 秒倒计时 | 登录注册 | 提交前拦掉格式错误，防重复发送 |
| 19 | 按地址栏 id 取资讯正文，相关资讯自动排除当前条目 | 公告资讯 | 一页复用，避免内容重复 |
| 20 | 票价合计实时计算、按订单状态生成操作按钮 | 订单详情 | 金额与可执行操作随状态变化 |
| 21 | 售出率进度条、车次状态自动配色 | 后台管理 | 一眼看出运力与异常车次 |
| 22 | **全国站点选择器**：3056 个站点（地级市 + 县级市 / 县 / 市辖区）、中文 / 全拼 / 首字母三种搜索、A-Z 分组、右侧字母索引点击跳转与滚动联动高亮、单次渲染上限提示 | 首页定位 / 出发站 / 到达站 / 车票查询 | 出发到达城市不用手输，也不会输错；县级站（普兰店、大石桥）同样能搜到 |
| 23 | 城市选择结果写入 localStorage | 首页 | 下次打开还记得上次选的城市 |

## 七之二、本轮新增功能（2026-12-03）

### 1. 命名规范统一为 `sjs_`

课程要求「类名、变量、函数、表名以本人姓或名的拼音开头」。
本项目按 `sjs`（申家硕 Shen Jia Shuo）统一前缀，共重构 **2584 处**：

| 形态 | 规则 | 示例 | 数量 |
|---|---|---|---|
| CSS 类名 | `sjs_模块_子元素` | `.sjs_page`、`.sjs_tabbar_item` | 1660 |
| CSS 变量 | `--sjs-分类-用途` | `--sjs-color-primary` | 437 |
| HTML id / JS 变量 | `sjs` + 大驼峰 | `sjsQueryFrom`、`sjsAdTrains` | 434 |
| 全局命名空间 | `Sjs` + 大驼峰 | `SjsApi`、`SjsUI`、`SjsChart` | 53 |
| 数据库表名 | `sjs_` 小写下划线 | `sjs_trains`、`sjs_orders` | 34 张表 |

> 重命名脚本 `tools/sjs_rename.py`、`tools/sjs_table_rename.py` 保留在仓库中，
> 可复现整个过程；`tools/sjs_verify.py` 用于校验 HTML / CSS / JS 三侧引用一致。

### 2. 登录注册与鉴权

| 项 | 实现方式 |
|---|---|
| 密码存储 | PBKDF2-HMAC-SHA256，12 万次迭代，每账号独立随机盐，**数据库不存明文** |
| 登录态 | 登录返回 token，存 `localStorage`，刷新页面仍保持登录 |
| 令牌校验 | token 落库（`sjs_tokens`），带过期时间（7 天），注销即作废 |
| 图形验证码 | 服务端生成，答案只存库；图形用 SVG 线段拼出数字，**响应里读不到明文** |
| 未登录拦截 | 后台接口统一返回 `401`，前端接口层自动清 token 并跳登录页 |

演示账号：`sjsadmin` / `admin123456`

### 3. 后台管理（三个实体）

| 实体 | 对应前台内容 | 列表 | 搜索 | 分页 | 新增 | 编辑 | 删除 |
|---|---|---|---|---|---|---|---|
| 车次 `sjs_trains` | 车票查询列表、车次详情 | √ | √ | √ | √ | √ | √ |
| 订单 `sjs_orders` | 订单列表、订单详情 | √ | √ | √ | √ | √ | √ |
| 资讯 `sjs_news` | 首页公告位、资讯详情 | √ | √ | √ | √ | √ | √ |

### 4. 仪表盘图表（原生 Canvas）

课程允许用 ECharts，但本项目建设约定「不引入任何第三方库」，
因此图表用 **Canvas 2D API 手绘**，实现于 `js/chart.js`：

| 图表 | 用途 | 数据来源 |
|---|---|---|
| 柱状图 | 车次售出率 | `/api/admin/dashboard` 的 `trains` |
| 环形图 | 订单状态分布 | 同上，`orderStatus` |
| 折线图 | 近 7 天订单量 | 同上，`recentOrders` |

三个接口数据均由 SQL 聚合真实表得出，**不是写死的数字**。
画布按 `devicePixelRatio` 放大，高分屏不发虚。

### 5. 大模型能力（行程助手）

- 页面：`assistant.html`
- 服务：`server/sjs_server.py`（端口 8009，与页面同一个进程）
- 模型：`DeepSeek-V4.1-Flash`
- 密钥：只放服务端（环境变量 `SJS_LLM_KEY` 或 `server/.sjs_llm_key`），**不进前端**
- 未配置密钥时返回明确标注的「演示模式」内容，页面可正常演示

### 6. 动画清单

| # | 动画 | 类型 | 触发条件 | 时长 | 缓动 |
|---|---|---|---|---|---|
| 1 | 首页粒子背景 | canvas | 页面加载 / 指针移动 | 逐帧 | 线性 |
| 2 | 骨架屏呼吸 | animation | 数据加载中 | 1.4s | `--sjs-ease` |
| 3 | 骨架微光扫过 | animation | 数据加载中 | 1.5s | `--sjs-ease` |
| 4 | 标签淡入 | animation | 宫格角标渲染 | .4s | `--sjs-ease` |
| 5 | 返回顶部浮现 | animation | 滚动超过 240px | .26s | `--sjs-ease` |
| 6 | 按钮按下回弹 | animation | `:active` | .22s | `--sjs-ease` |
| 7 | 弹层上滑 | animation | 点击新增 / 编辑 | .28s | `--sjs-ease` |
| 8 | 遮罩淡入 | animation | 弹层打开 | .2s | `--sjs-ease` |
| 9 | AI 结果浮现 | animation | 建议返回 | .3s | `--sjs-ease` |
| 10 | 全局过渡 | transition | hover / focus / 状态切换 | .25s | `--sjs-ease` |

> 缓动统一引用设计令牌 `--sjs-ease: cubic-bezier(.4, 0, .2, 1)`，
> 时长统一引用 `--sjs-duration: .25s`，不硬编码。

### 7. Windows 运行说明

```bat
:: 双击运行，会自动开两个窗口（接口 + 页面）
start-web.bat
```

手动启动：

```bat
:: 1. 启动接口服务（8000）
set DB_PASSWORD=你的MySQL密码
.venv-win\Scripts\python.exe server\app.py

:: 2. 启动页面 + 大模型统一服务（8009，含后台与行程助手）
.venv-win\Scripts\python.exe server\sjs_server.py
```

数据库初始化（首次或需重置时）：

```bat
set DB_PASSWORD=你的MySQL密码
.venv-win\Scripts\python.exe server\init_db.py
```

---

## 八、项目进度

全部 13 个页面均已完成，并通过真实浏览器渲染验证（控制台无报错）：

- [x] 项目初始化、目录结构、全局 CSS 设计令牌
- [x] 接口层封装与 9 份 mock 数据
- [x] 首页 · 一级（渐变顶栏 / 通知条 / 车票查询卡 / 预约购票专区 / 15 项功能宫格）
- [x] 出行服务 · 一级（行程卡 / 服务入口 / 精彩旅程 / 限时抢购）
- [x] 订单 · 一级（5 个状态标签 / 6 类业务订单入口 / 订单卡片）
- [x] 铁路会员 · 一级（会员卡 / 积分面板 / 会员权益 / 精彩会员活动）
- [x] 我的 · 一级（用户信息 / 核验徽章 / 快捷入口 / 出行向导 / 常用功能）
- [x] 车票查询 · 二级（蓝底头部 / 日期条 / 直达中转 / 筛选排序 / 车次卡片 / 底部工具栏）
- [x] 机票 · 空铁联运 · 二级（插画头部 / 机场查询卡 / 服务宫格 / 双 Tab）
- [x] 车次详情 · 三级（席别余票 / 经停站时间轴 / 底部预订栏）
- [x] 订单详情 · 三级（状态 / 车次 / 乘客 / 票价明细 / 订单信息）
- [x] 个人设置 · 二级（账号安全 / 通知与显示 / 通用 / 退出登录）
- [x] 公告资讯详情 · 三级（正文 / 相关资讯）
- [x] 登录注册（表单校验 / 验证码倒计时）
- [x] 后台管理（数据概览 / 车次管理 / 订单管理）
- [x] **MySQL 数据库**（31 张表）与 Python 接口服务，前端双数据源自动切换
- [x] 城市选择弹层
- [x] **下导航图标 1:1 复刻**：`icon-nav.html` 按真机截图逐像素量取（四级项目2 交付页），5 个主页面同步换用同一套图标
- [ ] 多视口与多浏览器测试截图归档（已完成 15 张多视口截图）
- [ ] 线上发布

## 八之二、UI 还原说明

本项目所有页面按铁路12306 手机客户端真机截图 1:1 还原：

- 主色 `#3b99fb`、页面底色 `#f7f7f7`、卡片纯白，均从截图逐像素取样后写入 CSS 变量
- 顶部渐变栏按截图分段取色（`#2a5ea7 → #326cb6 → #3c83d5 → #4fa2f0 → #83c5f5 → #d2e6f8`）
- 底部导航为 12306 实际使用的五个主栏目
- 尺寸按截图反推：真机截图 862px 宽对应 431px 逻辑宽度，查询卡外边距 10px、内边距 28px，
  因此卡片内所有内容（出发站 / 到达站 / 日期 / 查询按钮 / 历史记录）左边缘统一落在 38px 处。
  车票查询页沿用同一套数值，保证两页视觉一致
- 查询车票按钮下方的历史记录按真机量得：字号 13px、颜色 `#999`、相邻两条间距 31.5px，
  「清除历史」紧跟在末条之后（10.5px）
- 参考截图保存在 `docs/reference/`，**仅供开发对照与实验报告「原图」使用，页面代码不引用**
- 对比图（左真机 / 右实现）保存在 `screenshots/compare-*.png`，
  历史记录区域的放大对照见 `screenshots/history-aligned.png`

---

## 九、发布与在线访问

| 平台 | 地址 | 说明 |
|---|---|---|
| **GitHub Pages** | https://sjs729.github.io/sjs_railway12306/ | **在线可直接访问**，建议用手机视口查看 |
| GitHub 仓库 | https://github.com/sjs729/sjs_railway12306 | 公开仓库，含完整提交记录 |
| Gitee 仓库 | https://gitee.com/sjs729/shenjiashuo009 | 公开仓库，国内访问更快 |

> 线上站点没有本机的 Python 接口服务，页面会自动降级读取 `data/*.json`，
> 所有页面功能与效果完全一致 —— 这正是本项目「双数据源自动降级」设计的验证。
> 控制台会打印：`[数据源] 后端未启动，已降级使用本地 mock 数据 data/*.json`。

---

## 十、作者与声明

- 作者：**申家硕**（学号 24001011009，班级 计算机24010）
- 课程：高级网页设计I
- 声明：本项目为课程教学模仿作品，页面结构与内容仅用于学习演示，
  所有数据均为虚构的演示数据，与真实铁路客运业务无关。
