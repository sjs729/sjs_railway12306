# agents.md —— 项目规则

> 项目：铁路12306 移动端网站模仿 ·《高级网页设计I》三级项目
> 作者：申家硕　学号：24001011009　班级：计算机24010
> 本文件是给人和 AI 协作者看的项目约定，新增代码必须遵守。

---

## 一、命名约定

### 1.1 统一前缀 `sjs_`

**本项目所有自定义标识符一律以 `sjs_` 开头。** `sjs` 取自作者姓名「申家硕」（Shen Jia Shuo）。

| 类别 | 规则 | 示例 |
|---|---|---|
| CSS 类名 | `sjs_模块_子元素`，最多三级 | `.sjs_page`、`.sjs_tabbar_item`、`.sjs_query_history_cell` |
| CSS 自定义属性 | `--sjs-分类-用途` | `--sjs-color-primary`、`--sjs-space-md` |
| HTML 的 id | `sjs` + 大驼峰 | `id="sjsQueryFrom"`、`id="sjsAdTrains"` |
| JS 变量 / 函数 | `sjs` + 大驼峰（仅导出到全局时） | `sjsRenderTrainList()` |
| JS 常量 | `SJS_` 全大写下划线 | `SJS_API_BASE`、`SJS_ROUTES` |
| 全局命名空间 | `Sjs` + 大驼峰 | `SjsApi`、`SjsUI`、`SjsIcons`、`SjsCityPicker` |
| 数据库表名 | `sjs_` 小写下划线 | `sjs_trains`、`sjs_orders` |
| 状态类 | `is_` 开头，挂在 `sjs_` 类后 | `.sjs_tabbar_item.is_active` |

**说明**：函数内部的作用域局部变量可以不加大驼峰前缀，但只要有意义、能读懂，
且不与全局命名空间冲突即可；**凡是要挂到 `window` 上的，必须以 `Sjs` 开头。**

### 1.2 禁止事项

- 禁止出现 `shen_`、`Shen` 等历史前缀（历史记录文件 `sjs_prompt.md` 除外）
- 禁止使用无意义命名：`div1`、`box2`、`a`、`temp`、`aaa`
- 禁止中文文件名、中文目录名（`data/cities.json` 里的中文是数据内容，不是命名）

---

## 二、目录约定

```
railway12306/
├── *.html            各页面，首页固定为 index.html
├── agents.md         本文件
├── README.md         项目说明
├── sjs_prompt.md     提示词记录（只追加，不覆盖）
├── css/
│   ├── base.css      设计令牌、重置、通用类
│   ├── layout.css    页面骨架与导航
│   ├── components.css 公共组件
│   └── pages/        各页面专属样式，一页一个文件
├── js/
│   ├── api.js             统一接口层（SjsApi）
│   ├── common.js          公共交互（SjsUI）
│   ├── icons.js           图标库（SjsIcons）
│   ├── citypicker.js      城市选择器（SjsCityPicker）
│   ├── datepicker.js      日期选择器（SjsDatePicker）
│   └── pages/             各页面脚本，一页一个文件
├── data/             本地 mock 数据（模拟接口响应体）
├── images/           图片资源，按 banner / news / icons 分类
├── server/           数据库与接口服务
│   ├── schema.sql    建表脚本
│   ├── init_db.py    初始化数据
│   └── app.py        接口服务
├── tools/            开发辅助脚本
└── docs/             文档
```

---

## 三、代码风格

### 3.1 文件头注释

**每个源文件开头必须有注释块，写明：项目名、作者、学号、创建时间。**
HTML 用 `<!-- -->`，CSS 用 `/* */`，JS/Python 用对应注释。

格式：

```js
/* ==========================================================================
   sjs_api.js —— 统一接口层
   项目：铁路12306 移动端网站模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-10-08
   修改：2026-12-03
   ========================================================================== */
```

### 3.2 HTML

- 每个页面必须有 `<header>`、`<main>`、`<footer>` 三部分
- `<head>` 中必须有 `<meta name="viewport" content="width=device-width, initial-scale=1.0">`
- 语义化标签优先：`<nav>`、`<section>`、`<article>`、`<ul>/<li>`
- 图片必须有 `alt`，纯装饰性 SVG 加 `aria-hidden="true"`
- 按钮用 `<button type="button">`，避免表单误提交

### 3.3 CSS

- **全站不使用 `float`，不使用 `<table>` 布局**；布局一律 Flexbox / Grid
- 颜色、字号、间距、圆角**优先引用 `--sjs-*` 变量**，不写死数值
- 字号用 `clamp()` 做流式缩放
- 移动端优先，页面最大宽度 `--sjs-page-max: 480px`
- 选择器嵌套层级不超过 3 层

### 3.4 JavaScript

- 严格模式：每个 IIFE 内 `'use strict';`
- 使用 `const` / `let`，不用 `var`（历史遗留除外）
- DOM 查询统一走 `SjsUI.$()` / `SjsUI.$$()`
- 事件绑定统一 `addEventListener`，不用 `onclick` 属性
- 页面脚本不直接调用 `fetch`，一律走 `SjsApi.*()`
- 数据渲染前必须对用户可见文本做 `SjsUI.escapeHtml()`

### 3.5 Python

- 编码声明 `# -*- coding: utf-8 -*-`
- 函数与变量小写加下划线
- 常量全大写

---

## 四、数据与接口约定

- 所有接口返回统一结构：

```json
{ "code": 0, "message": "success", "data": { } }
```

- `code` 为 `0` 表示成功，非 `0` 为错误，`message` 给出原因
- 前端 `SjsApi.request()` 自动拆包，页面只拿到 `data`
- 接口路径接近 RESTful：列表 `/api/xxx`、详情 `/api/xxx/:id`
- 需要登录的接口必须携带 token，未登录返回 `401`

---

## 五、提示词记录约定

**每次向 AI 提问前，先把记录追加写入 `sjs_prompt.md`，只追加不覆盖。**

每条记录必须包含：

1. 序号与时间（精确到分钟）
2. 使用的模型名称
3. 提示词全文
4. 产出与修改说明

模板：

```markdown
## 第 N 条 · 2026-12-03 18:20 —— 一句话概括

- **使用模型**：模型名
- **提示词**：

```
（提示词原文，不要改写）
```

- **产出与修改**：AI 给了什么，我改了什么，为什么改。
```

---

## 六、提交约定

- 每次完成一个完整功能点提交一次，**禁止一次性大包提交**
- 提交信息使用 Conventional Commits 前缀：
  - `feat:` 新功能
  - `fix:` 修复缺陷
  - `docs:` 文档
  - `style:` 样式调整
  - `refactor:` 重构
  - `chore:` 杂项
- 示例：`feat: 新增后台车次管理增删改查`
- 提交前确认：无 `node_modules`、无 `.env`、无 `.DS_Store`、无 `venv`

---

## 七、禁止使用的技术与资源

| 禁止项 | 说明 |
|---|---|
| Vue / React / Angular | 任何前端框架 |
| jQuery | 任何 JS 库 |
| Bootstrap / Tailwind | 任何 UI 框架或 CSS 框架 |
| CDN 在线资源 | 所有资源必须本地存放 |
| 带文字的截图当页面图片 | 页面文字一律由 HTML + CSS 实现 |

**允许使用**：原生 HTML5 / CSS3 / ES6+，`ECharts`（图表，需本地引入）。

---

## 八、检查清单

提交前自检：

- [ ] 新增的类名、id、变量都以 `sjs_` / `Sjs` / `SJS_` 开头
- [ ] 文件头注释含姓名、学号、时间
- [ ] 没有引入任何 CDN 或第三方框架
- [ ] 没有 `float` 布局
- [ ] 页面在 390×844 视口下显示正常
- [ ] 提示词已追加到 `sjs_prompt.md`
