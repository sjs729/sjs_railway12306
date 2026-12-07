# 铁路12306 移动端网站模仿

> 大连东软信息学院 ·《高级网页设计I》三级项目
> 姓名：sjs　学号：24001011009

一个用**原生 HTML5 + CSS3 + JavaScript** 实现前端的铁路12306 手机客户端模仿项目，
后端为 **Node.js + Express + MySQL**，按 RESTful + MVC 风格组织。

全部图标为手绘内联 SVG，不依赖任何第三方框架与网络资源。

---

## 一、快速开始

```bash
# 1. 安装后端依赖（首次）
npm config set registry https://registry.npmmirror.com
cd backend && npm i

# 2. 配置数据库凭据：编辑 backend/.env
#    DB_USER / DB_PASSWORD / DB_HOST / DB_NAME

# 3. 启动服务
node backend/app.js
```

然后访问 **http://127.0.0.1:8009/index.html**

Windows 下也可直接双击 **`start.bat`**。

---

## 二、技术栈

| 层 | 技术 |
|---|---|
| 前端 | 原生 HTML5 / CSS3 / ES6+，零框架、零 CDN |
| 后端 | Node.js + Express 4 + cors + mysql2 + dotenv |
| 数据库 | MySQL 8.0（35 张表，3437 行测试数据） |
| 端口 | 8009（学号后三位 009） |

### 后端分层（MVC）

```
backend/
├── app.js                   服务入口：cors、express.static、/api 挂载
├── config/db.js             MySQL 连接池
├── models/                  数据访问层（SQL 集中在此）
├── controllers/             控制器（参数校验、组装响应）
├── routes/                  路由（RESTful 路径定义）
├── middlewares/             鉴权与统一错误处理
├── utils/                   响应、密码、时间工具
└── seed/                    测试数据与测试脚本
```

### 前端结构

```
frontend/
├── css/    base / layout / components / pages
├── js/     api / common / icons / citypicker / datepicker / chart / particle / pages
├── fonts/  iconfont 预留目录
├── images/ 图片资源
├── data/   本地 mock 数据（后端不可用时降级）
└── *.html  19 个页面
```

---

## 三、页面清单（19 页）

| 页面 | 层级 | 说明 |
|---|---|---|
| index.html | 一级 | 首页：通知、查询卡、预约专区、功能宫格、铁路资讯 |
| service.html | 一级 | 出行服务 |
| orders.html | 一级 | 订单 |
| member.html | 一级 | 铁路会员 |
| mine.html | 一级 | 我的 |
| tickets.html | 二级 | 车票查询（日期条、筛选排序） |
| flight.html | 二级 | 机票 · 空铁联运 |
| settings.html | 二级 | 个人设置 |
| search.html | 二级 | 站内搜索 |
| booking.html | 三级 | 确认订单（四宫格席别） |
| train-detail.html | 三级 | 车次详情（四宫格席别 + 经停站） |
| order-detail.html | 三级 | 订单详情 |
| news-detail.html | 三级 | 公告资讯详情 |
| login.html | — | 登录 |
| register.html | — | 注册 |
| admin.html | 后台 | 后台管理 + 仪表盘 |
| assistant.html | — | 大模型行程助手 |
| icon-nav.html | 辅助 | 底部导航图标复刻比对页 |

---

## 四、接口一览（31 个）

统一响应格式：

```json
{ "code": 0, "msg": "success", "data": {} }
```

| 分组 | 接口 |
|---|---|
| 内容 | `/api/home`、`/api/cities`、`/api/service`、`/api/member`、`/api/user`、`/api/news` |
| 车次订单 | `/api/trains`、`/api/trains/:no`、`/api/orders`、`/api/orders/:id`、`/api/admin/stats`、`/api/passengers`、`/api/search` |
| 账号 | `/api/captcha`、`/api/register`、`/api/login`、`/api/logout`、`/api/profile`、`/api/orders/create` |
| 后台 | `/api/admin/dashboard` 及 trains / orders / news 三个实体的增删改查 |
| 大模型 | `/api/assistant`、`/api/assistant/health` |

详见 [`backend/sjs_interface.md`](backend/sjs_interface.md)。

---

## 五、数据库

35 张表，按业务域分组，每张表不少于 8 条测试数据：

| 业务域 | 表数 |
|---|---|
| 基础字典（站点、公告、历史） | 3 |
| 首页（查询卡、选项卡、预约、宫格） | 4 |
| 出行服务（行程、入口、主推、商品） | 4 |
| 车次与站点（车次、席别、经停） | 3 |
| 订单（订单、乘客、业务入口） | 3 |
| 用户中心（用户、徽章、快捷、横幅、工具） | 5 |
| 铁路会员（资料、积分、权益、活动） | 4 |
| 后台管理（管理员、统计、车次） | 3 |
| 公告资讯（资讯、正文） | 2 |
| 账号与登录态（账号、令牌、验证码、乘车人） | 4 |

建表与测试数据 SQL 见 [`backend/sjs_database.md`](backend/sjs_database.md)，
完整导出见 `24001011009-申家硕.sql`。

---

## 六、演示账号

| 用户名 | 密码 | 角色 |
|---|---|---|
| `sjsadmin` | `admin123456` | admin（可进后台） |
| `sjstest` | `test123456` | user |

密码以 PBKDF2-HMAC-SHA256 加盐哈希存储，数据库不存明文。

---

## 七、测试

```bash
# 接口端到端测试（41 项断言）
node backend/seed/sjs_test.js

# 补足测试数据（幂等）
node backend/seed/sjs_seed_extra.js

# 前端静态一致性校验
python tools/sjs_verify.py
```

**最近结果**：接口 41 项全部通过；静态校验全部通过；19 个页面全部 200。

---

## 八、项目规范

完整规则见 [`AGENTS.md`](../AGENTS.md)。要点：

- 类名、变量名、函数名、表名一律 `sjs_` 前缀
- 文件头：`姓名：sjs | 学号：24001011009 | 时间：yyyy-mm-dd | 大模型：DeepSeek-V4.1-Flash`
- 记录文件只追加不覆盖：`sjs_prompt.md`、`backend/sjs_interface.md`、`backend/sjs_database.md`
- 前端不使用任何第三方库、框架、CDN

---

## 九、作者与声明

- 姓名：sjs　学号：24001011009
- 课程：高级网页设计I
- 声明：本项目为课程教学模仿作品，页面结构与内容仅用于学习演示，
  所有数据均为虚构的演示数据，与真实铁路客运业务无关。
