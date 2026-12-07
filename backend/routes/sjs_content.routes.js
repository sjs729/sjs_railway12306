/**
 * routes/sjs_content.routes.js —— 内容类路由
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 */
'use strict';

const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const controller = require('../controllers/sjs_content.controller');

const router = express.Router();

router.get('/home', asyncHandler(controller.getHome));
router.get('/cities', asyncHandler(controller.getCities));
router.get('/service', asyncHandler(controller.getService));
router.get('/member', asyncHandler(controller.getMember));
router.get('/user', asyncHandler(controller.getUser));
router.get('/news', asyncHandler(controller.getNews));

module.exports = router;
