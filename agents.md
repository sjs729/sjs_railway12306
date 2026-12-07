# AGENTS.md —— 项目规则

> 本文件是给人和 AI 协作者看的项目约定，新增代码必须遵守。
> 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

---

## 项目结构与技术栈

- 前端：`frontend/` 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接
  - 目录结构：`frontend/` 下建 `css/`、`js/`、`fonts/`、`images/` 子目录；
    `fonts/` 存放 iconfont 图标文件（如果有）
- 后端：`backend/` 目录，Node.js + Express，RESTful + MVC 风格，
  所有接口以 `/api/` 为前缀，端口固定为 **8009**
  （学号 24001011009 最后三位为 009，故 8xxx = 8009）
- 使用 `express.static` 托管 `frontend/` 静态资源目录
- 后端通过 `cors` 中间件开放全部跨域访问，本配置仅用于课程作业
- 后端依赖安装：预先将 npm 源切换为国内镜像

  ```bash
  npm config set registry https://registry.npmmirror.com
  ```

- 后端依赖安装：`npm i 包名`
- 数据库：MySQL（用户名 root、密码：`****`）
- 数据库凭据写入 `backend/.env`（变量名：`DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`），
  **不得出现在代码或 AGENTS.md 中**；`.env` 同时加入 `.gitignore`
- 根据后端的要求自行建立和修改数据库表，每张表建立后，
  插入至少 **8 条**有真实业务意义的测试数据

---

## 命名与注释

- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
  一律以 `sjs_` 开头
- 每个文件头部包含注释块，格式固定为一行：

  ```
  姓名：sjs | 学号：24001011009 | 时间：yyyy-mm-dd | 大模型：DeepSeek-V4.1-Flash
  ```

---

## 记录文件（一律追加写入，禁止覆盖已有内容）

- `sjs_prompt.md`（项目根目录）：每次向 AI 发出开发指令后，
  追加记录：时间 | 提示词全文 | 大模型名称
- `backend/sjs_interface.md`：每次创建或修改接口后，追加：
  接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间
- `backend/sjs_database.md`：每次建表、改表或插入数据后，
  按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
  要求仅凭此文件即可在新机器上完整重建数据库
- 统一 JSON 响应格式：

  ```json
  { "code": 0, "msg": "提示信息", "data": {} }
  ```

  `code=0` 表示成功，非 `0` 表示失败

---

## 前端约定

- 服务器返回的数据和错误信息输出到浏览器控制台
  （`console.log` / `console.error`）
- 新建 HTML 页面后，在 `frontend/index.html` 中追加超链接入口；
  文件名包含 `detail` 的页面除外

---

## 目录结构

```
railway12306/
├── frontend/                 前端（原生 HTML / CSS / JS）
│   ├── css/
│   │   ├── base.css          设计令牌、重置、通用类
│   │   ├── layout.css        页面骨架、顶部栏、底部导航
│   │   ├── components.css    公共组件
│   │   └── pages/            各页面专属样式
│   ├── js/
│   │   ├── api.js            统一接口层
│   │   ├── common.js         公共交互
│   │   ├── icons.js          图标库（内联 SVG）
│   │   ├── citypicker.js     全国站点选择器
│   │   ├── datepicker.js     日期选择器
│   │   ├── chart.js          原生 Canvas 图表
│   │   ├── particle.js       粒子动画
│   │   └── pages/            各页面脚本
│   ├── fonts/                iconfont（本项目图标为内联 SVG，目录预留给字体图标）
│   ├── images/               图片资源
│   ├── data/                 本地 mock 数据（后端不可用时降级）
│   └── *.html                页面
├── backend/                  后端（Node.js + Express + MVC）
│   ├── app.js                服务入口
│   ├── config/db.js          MySQL 连接池
│   ├── controllers/          控制器
│   ├── models/               数据访问
│   ├── routes/               路由
│   ├── middlewares/          鉴权与错误处理
│   ├── utils/                响应、密码、时间工具
│   ├── seed/                 测试数据与测试脚本
│   ├── .env                  数据库凭据（不提交）
│   ├── sjs_interface.md      接口文档
│   └── sjs_database.md       数据库文档
├── tools/                    辅助脚本
├── docs/                     参考文档
├── AGENTS.md                 本文件
└── sjs_prompt.md             提示词记录
```

---

## 常用命令

```bash
# 启动服务
node backend/app.js
# 或双击 start.bat

# 端到端接口测试（41 项断言）
node backend/seed/sjs_test.js

# 补足测试数据（幂等）
node backend/seed/sjs_seed_extra.js

# 前端静态一致性校验
python tools/sjs_verify.py
```
