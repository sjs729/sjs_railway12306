/**
 * routes/sjs_index.js —— 路由总装
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 */
'use strict';

const express = require('express');
const { ok } = require('../utils/response');

const contentRoutes = require('./sjs_content.routes');
const trainRoutes = require('./sjs_train.routes');
const accountRoutes = require('./sjs_account.routes');
const adminRoutes = require('./sjs_admin.routes');
const llmRoutes = require('./sjs_llm.routes');

const router = express.Router();

/* 健康检查：前端用它判断后端是否可用 */
router.get('/health', (req, res) => ok(res, { status: 'ok', source: 'mysql' }));

/* 内容类：首页 / 城市 / 服务 / 会员 / 我的 / 资讯 */
router.use('/', contentRoutes);

/* 车次 / 订单 / 搜索 / 乘车人 / 后台统计 */
router.use('/', trainRoutes);

/* 账号与鉴权 */
router.use('/', accountRoutes);

/* 后台管理（三实体 CRUD + 仪表盘） */
router.use('/admin', adminRoutes);

/* 大模型行程助手 */
router.use('/', llmRoutes);

module.exports = router;
