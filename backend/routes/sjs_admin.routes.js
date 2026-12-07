/**
 * routes/sjs_admin.routes.js —— 后台管理路由（全部需要登录）
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 */
'use strict';

const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const controller = require('../controllers/sjs_admin.controller');
const { requireAuth } = require('../middlewares/sjs_auth.middleware');

const router = express.Router();

/* 后台所有接口统一要求登录 */
router.use(requireAuth);

/* 仪表盘 */
router.get('/dashboard', asyncHandler(controller.dashboard));

/* 车次 */
router.get('/trains', asyncHandler(controller.listTrains));
router.post('/trains', asyncHandler(controller.createTrain));
router.put('/trains/:no', asyncHandler(controller.updateTrain));
router.delete('/trains/:no', asyncHandler(controller.deleteTrain));

/* 订单 */
router.get('/orders', asyncHandler(controller.listOrders));
router.post('/orders', asyncHandler(controller.createOrder));
router.put('/orders/:id', asyncHandler(controller.updateOrder));
router.delete('/orders/:id', asyncHandler(controller.deleteOrder));

/* 资讯 */
router.get('/news', asyncHandler(controller.listNews));
router.post('/news', asyncHandler(controller.createNews));
router.put('/news/:id', asyncHandler(controller.updateNews));
router.delete('/news/:id', asyncHandler(controller.deleteNews));

module.exports = router;
