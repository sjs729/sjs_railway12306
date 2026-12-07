/**
 * routes/sjs_account.routes.js —— 账号与鉴权路由
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 */
'use strict';

const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const controller = require('../controllers/sjs_account.controller');
const { requireAuth } = require('../middlewares/sjs_auth.middleware');

const router = express.Router();

/* 公开接口 */
router.get('/captcha', asyncHandler(controller.getCaptcha));
router.post('/register', asyncHandler(controller.register));
router.post('/login', asyncHandler(controller.login));

/* 需要登录 */
router.post('/logout', requireAuth, asyncHandler(controller.logout));
router.get('/profile', requireAuth, asyncHandler(controller.profile));
router.post('/orders/create', requireAuth, asyncHandler(controller.createBooking));

module.exports = router;
