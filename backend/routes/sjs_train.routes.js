/**
 * routes/sjs_train.routes.js —— 车次、订单、搜索、乘车人路由
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 */
'use strict';

const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const controller = require('../controllers/sjs_train.controller');

const router = express.Router();

/* 车次 */
router.get('/trains', asyncHandler(controller.getTrains));
router.get('/trains/:no', asyncHandler(controller.getTrainDetail));

/* 订单 */
router.get('/orders', asyncHandler(controller.getOrders));
router.get('/orders/:id', asyncHandler(controller.getOrderDetail));

/* 后台统计（只读，供后台首页展示） */
router.get('/admin/stats', asyncHandler(controller.getAdminStats));

/* 乘车人与站内搜索 */
router.get('/passengers', asyncHandler(controller.getPassengers));
router.get('/search', asyncHandler(controller.search));

module.exports = router;
