/**
 * routes/sjs_train.routes.js —— 车次、订单、搜索、乘车人路由
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 *
 * 鉴权说明：
 *   车次与站内搜索是公开信息，不登录可访问；
 *   订单、乘车人、后台统计属于个人/内部数据，必须登录后才能访问，
 *   否则任何人直接请求 /api/orders 就能拿到全部订单，属于越权漏洞。
 */
'use strict';

const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { requireAuth } = require('../middlewares/sjs_auth.middleware');
const controller = require('../controllers/sjs_train.controller');

const router = express.Router();

/* 车次：公开信息，不需要登录 */
router.get('/trains', asyncHandler(controller.getTrains));
router.get('/trains/:no', asyncHandler(controller.getTrainDetail));

/* 订单：涉及个人隐私，必须登录 */
router.get('/orders', requireAuth, asyncHandler(controller.getOrders));
router.get('/orders/:id', requireAuth, asyncHandler(controller.getOrderDetail));

/* 后台统计：内部数据，必须登录 */
router.get('/admin/stats', requireAuth, asyncHandler(controller.getAdminStats));

/* 乘车人：个人隐私，必须登录 */
router.get('/passengers', requireAuth, asyncHandler(controller.getPassengers));

/* 站内搜索：公开信息，不需要登录 */
router.get('/search', asyncHandler(controller.search));

module.exports = router;
