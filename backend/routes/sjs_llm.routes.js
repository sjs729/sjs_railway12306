/**
 * routes/sjs_llm.routes.js —— 大模型行程助手路由
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 */
'use strict';

const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const controller = require('../controllers/sjs_llm.controller');

const router = express.Router();

router.get('/assistant/health', asyncHandler(controller.health));
router.post('/assistant', asyncHandler(controller.ask));

module.exports = router;
