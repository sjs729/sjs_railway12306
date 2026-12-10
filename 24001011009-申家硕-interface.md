# 接口文档

> 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
>
> 本文件按规则**追加写入**，记录每次接口变更。
> 后端：Node.js + Express + MVC，端口 8009（学号后三位 009）。

---

## 一、通用约定

### 1.1 基础信息

| 项 | 值 |
|---|---|
| 服务地址 | `http://127.0.0.1:8009` |
| 接口前缀 | `/api/` |
| 静态资源 | `express.static` 托管 `frontend/` |
| 跨域 | `cors` 中间件开放全部来源（课程作业配置） |
| 编码 | UTF-8 |
| 鉴权 | `Authorization: Bearer <token>` 或 `X-Token` |

### 1.2 统一响应格式

**成功**

```json
{ "code": 0, "msg": "success", "data": { } }
```

**失败**

```json
{ "code": 400, "msg": "用户名或密码不正确", "data": null }
```

| code | 含义 |
|---|---|
| 0 | 成功 |
| 400 | 参数错误（校验不通过、验证码不正确、用户名已注册等） |
| 401 | 未登录或 token 失效 |
| 403 | 权限不足（需要管理员角色） |
| 404 | 资源不存在 |
| 500 | 服务端错误 |

---

## 二、接口清单

### 2.1 内容类（6 个，公开）

| 路径 | 方法 | 请求参数 | 说明 |
|---|---|---|---|
| `/api/home` | GET | — | 首页：通知、查询卡、预约专区、功能宫格 |
| `/api/cities` | GET | — | 全国站点字典（3056 个） |
| `/api/service` | GET | — | 出行服务页数据 |
| `/api/member` | GET | — | 铁路会员页数据 |
| `/api/user` | GET | — | 我的页数据 |
| `/api/news` | GET | — | 公告资讯列表与正文 |

### 2.2 车次与订单（7 个）

| 路径 | 方法 | 请求参数 | 说明 | 鉴权 |
|---|---|---|---|---|
| `/api/trains` | GET | — | 车次列表 | 否 |
| `/api/trains/:no` | GET | 路径参数 `no` | 车次详情（席别 + 经停站） | 否 |
| `/api/orders` | GET | — | 订单列表 | **是** |
| `/api/orders/:id` | GET | 路径参数 `id` | 订单详情 | **是** |
| `/api/admin/stats` | GET | — | 后台统计概览 | **是** |
| `/api/passengers` | GET | — | 常用乘车人列表 | **是** |
| `/api/search` | GET | `kw`、`type` | 站内搜索（车次 + 资讯） | 否 |

### 2.3 账号与鉴权（6 个）

| 路径 | 方法 | 请求参数 | 说明 | 鉴权 |
|---|---|---|---|---|
| `/api/captcha` | GET | — | 图形验证码（编号 + SVG） | 否 |
| `/api/register` | POST | `username`、`password`、`nickname`、`captchaId`、`captcha` | 注册 | 否 |
| `/api/login` | POST | `username`、`password`、`captchaId`、`captcha` | 登录，返回 token | 否 |
| `/api/logout` | POST | — | 注销，作废 token | 是 |
| `/api/profile` | GET | — | 当前登录用户 | 是 |
| `/api/orders/create` | POST | `trainNo`、`travelDate`、`seatName`、`passengers[]` | 提交订单 | 是 |

### 2.4 后台管理（14 个，全部需登录）

| 路径 | 方法 | 请求参数 | 说明 |
|---|---|---|---|
| `/api/admin/dashboard` | GET | — | 仪表盘统计（图表数据源） |
| `/api/admin/trains` | GET | `kw`、`page`、`size` | 车次列表（搜索 + 分页） |
| `/api/admin/trains` | POST | 车次字段 | 新增车次 |
| `/api/admin/trains/:no` | PUT | 待改字段 | 编辑车次 |
| `/api/admin/trains/:no` | DELETE | — | 删除车次 |
| `/api/admin/orders` | GET | `kw`、`page`、`size` | 订单列表（搜索 + 分页） |
| `/api/admin/orders` | POST | 订单字段 | 新增订单 |
| `/api/admin/orders/:id` | PUT | 待改字段 | 编辑订单 |
| `/api/admin/orders/:id` | DELETE | — | 删除订单 |
| `/api/admin/news` | GET | `kw`、`page`、`size` | 资讯列表（搜索 + 分页） |
| `/api/admin/news` | POST | 资讯字段 | 新增资讯 |
| `/api/admin/news/:id` | PUT | 待改字段 | 编辑资讯 |
| `/api/admin/news/:id` | DELETE | — | 删除资讯 |
| `/api/health` | GET | — | 健康检查 |

### 2.5 大模型（2 个）

| 路径 | 方法 | 请求参数 | 说明 |
|---|---|---|---|
| `/api/assistant/health` | GET | — | 返回当前是 live 还是 demo |
| `/api/assistant` | POST | `from`、`to`、`date`、`note` | 生成行程建议 |

---

## 三、重点接口示例

### 3.1 `GET /api/home`

**请求**

```
GET /api/home
```

**响应**

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "city": "北京",
    "cityPicker": {
      "title": "选择城市",
      "currentLabel": "当前定位",
      "hotLabel": "热门城市",
      "placeholder": "输入城市名或拼音",
      "hot": ["北京", "上海", "广州"]
    },
    "cityCount": 3056,
    "searchPlaceholder": "宠物托运",
    "notice": {
      "prefix": "请及时确认",
      "highlight": "12306",
      "suffix": "注册用户及乘车人手机号",
      "tag": "铁路通知",
      "sub": "预留真实有效联系方式，接收停运、席位调整等重要通知"
    },
    "query": {
      "tabs": ["火车票", "飞机票", "汽车票"],
      "from": "郑州东",
      "to": "上海",
      "date": "2026-12-07",
      "history": ["普兰店--大连", "大石桥--大连"]
    },
    "book": { "title": "预约购票试点专区", "head": "提前预约，出行无忧", "desc": "...", "action": "预约" },
    "services": [
      { "id": "station", "name": "车站大屏", "icon": "station", "link": "./tickets.html" }
    ]
  }
}
```

---

### 3.2 `GET /api/search`

**请求**

```
GET /api/search?kw=K558
GET /api/search?kw=铁路&type=news
```

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| kw | string | 是 | 关键词（车次号 / 站点 / 资讯标题） |
| type | string | 否 | `all`（默认）/ `train` / `news` |

**响应**

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "kw": "K558",
    "type": "all",
    "total": 1,
    "trains": [
      {
        "no": "K558", "type": "普速",
        "fromStation": "郑州", "toStation": "上海",
        "departTime": "00:18", "arriveTime": "14:12",
        "duration": "13小时54分", "travelDate": "2026-12-07"
      }
    ],
    "news": []
  }
}
```

> 关键词中的 `%`、`_` 会被转义，防止通配符把全表捞出。

---

### 3.3 `POST /api/login`

**请求**

```json
{
  "username": "sjsadmin",
  "password": "admin123456",
  "captchaId": "a1b2c3d4e5f6a7b8c9d0e1f2",
  "captcha": "8342"
}
```

**成功响应**

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "token": "8f2a...（96 位十六进制）",
    "expiresIn": 604800,
    "user": { "id": 1, "username": "sjsadmin", "nickname": "申家硕", "role": "admin" }
  }
}
```

**失败响应**

```json
{ "code": 400, "msg": "用户名或密码不正确", "data": null }
{ "code": 400, "msg": "图形验证码不正确", "data": null }
{ "code": 400, "msg": "验证码已过期，请刷新重试", "data": null }
```

**安全设计**

- 密码 PBKDF2-HMAC-SHA256 加盐哈希（12 万次迭代，32 字节派生），数据库不存明文
- 用户名不存在与密码错误返回同一提示
- 验证码一次性使用，验证失败也作废

---

### 3.4 `GET /api/admin/trains`（需登录）

**请求**

```
GET /api/admin/trains?kw=K558&page=1&size=5
Authorization: Bearer <token>
```

**响应**

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "list": [
      {
        "no": "K558", "type": "普速",
        "fromStation": "郑州", "toStation": "上海",
        "departTime": "00:18", "arriveTime": "14:12",
        "duration": "13小时54分", "travelDate": "2026-12-07"
      }
    ],
    "total": 8,
    "page": 1,
    "size": 5,
    "pages": 2
  }
}
```

**未登录响应**

```json
{ "code": 401, "msg": "请先登录", "data": null }
```

---

### 3.5 `GET /api/admin/dashboard`（需登录）

**响应**

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "trains": [{ "no": "G1972", "sold": 820, "capacity": 1000, "rate": 82 }],
    "orderStatus": [{ "name": "已支付", "value": 2 }, { "name": "待支付", "value": 2 }],
    "recentOrders": [{ "date": "2026-12-07", "count": 1 }],
    "summary": { "orderTotal": 8, "amountTotal": 3121.5, "trainTotal": 8, "cityTotal": 3056 }
  }
}
```

> 三组数据均由 SQL 聚合真实表得出，不是写死的数字。

---

### 3.6 `POST /api/orders/create`（需登录）

**请求**

```json
{
  "trainNo": "G1972",
  "travelDate": "2026-12-10",
  "seatName": "二等座",
  "passengers": ["申家硕", "李晓雨"]
}
```

**响应**

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "id": "E20261207142954",
    "trainNo": "G1972",
    "seatName": "二等座",
    "passengers": ["申家硕", "李晓雨"],
    "amount": 895
  }
}
```

---

### 3.7 `POST /api/assistant`

**请求**

```json
{ "from": "北京", "to": "天津", "date": "2026-12-10", "note": "带老人" }
```

**响应**

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "mode": "demo",
    "model": "deepseek-flash",
    "prompt": "我想从北京坐火车去天津，出行日期是 2026-12-10，补充说明：带老人。请给出建议。",
    "content": "（模型建议或演示内容）"
  }
}
```

> 密钥只存在于服务端（`backend/.env` 的 `SJS_LLM_KEY` 或 `backend/.sjs_llm_key`），
> 前端拿不到。未配置时 `mode` 为 `demo`。

---

## 四、测试方式

```bash
# 启动后端
node backend/app.js

# 跑端到端测试（41 项断言）
node backend/seed/sjs_test.js
```

**最近一次结果**：通过 41 项，失败 0 项。

---

## 变更记录

| 时间 | 变更内容 |
|---|---|
| 2026-12-07 18:40 | 后端由 Python 重构为 Node.js + Express，统一响应字段由 `message` 改为 `msg`，端口统一 8009；新增 `/api/assistant` 与 `/api/assistant/health` |
