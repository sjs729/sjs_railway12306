/**
 * app.js —— Node.js + Express 服务入口
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 职责：
 *   1. 加载 backend/.env（数据库凭据不写进代码）
 *   2. cors 开放全部跨域（课程作业配置）
 *   3. express.static 托管 frontend/ 静态资源
 *   4. /api/ 前缀挂载全部接口
 *   5. 托管失败时回退到 index.html，保证前端路由可用
 *
 * 端口：8xxx，学号 24001011009 后三位为 009，故固定 8009。
 */
'use strict';

const path = require('path');
const express = require('express');
const cors = require('cors');

/* 先加载环境变量，再引入依赖数据库配置的模块 */
require('dotenv').config({ path: path.join(__dirname, '.env') });

const apiRoutes = require('./routes/sjs_index');
const { errorHandler } = require('./middlewares/sjs_auth.middleware');

const PORT = Number(process.env.PORT) || 8009;
const FRONTEND_DIR = path.join(__dirname, '..', 'frontend');

const app = express();

/* ---------------- 中间件 ---------------- */

app.use(cors());

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

/* 简单访问日志，便于课程演示时观察请求 */
app.use((req, res, next) => {
  const started = Date.now();
  res.on('finish', () => {
    console.log(
      `  ${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - started}ms`
    );
  });
  next();
});

/* ---------------- 接口 ---------------- */

app.use('/api', apiRoutes);

/* 未匹配的 /api/* 统一返回 404，避免落到静态资源 */
app.use('/api', (req, res) => {
  res.status(404).json({ code: 404, msg: `接口不存在：${req.originalUrl}`, data: null });
});

/* ---------------- 静态资源 ---------------- */

app.use(express.static(FRONTEND_DIR, {
  etag: false,
  lastModified: false,
  setHeaders(res) {
    /* 禁用缓存，改完代码刷新即生效 */
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  }
}));

/* 其余路径回退到首页 */
app.get('*', (req, res) => {
  res.sendFile(path.join(FRONTEND_DIR, 'index.html'));
});

/* 统一错误处理（必须放在最后） */
app.use(errorHandler);

/* ---------------- 启动 ---------------- */

async function start() {
  const { ping } = require('./config/db');

  console.log('='.repeat(62));
  console.log(' 铁路12306 项目 —— Node.js + Express 接口服务');
  console.log('='.repeat(62));
  console.log(` 端口：${PORT}`);
  console.log(` 接口：http://127.0.0.1:${PORT}/api/health`);
  console.log(` 页面：http://127.0.0.1:${PORT}/index.html`);
  console.log(` 静态目录：${FRONTEND_DIR}`);

  try {
    await ping();
    console.log(' ✓ 数据库连接正常');
  } catch (error) {
    console.error(` ✗ 数据库连接失败：${error.message}`);
    console.error('   请检查 backend/.env 里的 DB_USER / DB_PASSWORD / DB_HOST / DB_NAME');
  }

  app.listen(PORT, '127.0.0.1', () => {
    console.log(' 已启动，按 Ctrl+C 停止\n' + '-'.repeat(62));
  });
}

start();

module.exports = app;
