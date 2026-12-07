/**
 * controllers/sjs_account.controller.js —— 账号、验证码、鉴权、下单
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 */
'use strict';

const crypto = require('crypto');
const model = require('../models/sjs_account.model');
const auth = require('../utils/auth');
const { ok, BizError } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const dt = require('../utils/datetime');

/* ---------------- 图形验证码 ---------------- */

async function getCaptcha(req, res) {
  await model.cleanExpiredCaptchas();

  const code = auth.makeCaptchaCode();
  const id = crypto.randomBytes(12).toString('hex');

  await model.insertCaptcha(id, code);

  return ok(res, {
    id,
    image: auth.renderCaptchaSvg(code),
    expiresIn: auth.CAPTCHA_MINUTES * 60
  });
}

/**
 * 一次性核验验证码：用过即作废，5 分钟内有效。
 * 无论对错都标记已用，防止暴力枚举。
 */
async function checkCaptcha(captchaId, answer) {
  if (!captchaId || !answer) throw new BizError('请输入图形验证码');

  const row = await model.findCaptcha(captchaId);
  if (!row) throw new BizError('验证码已失效，请刷新重试');
  if (row.used) throw new BizError('验证码已被使用，请刷新重试');

  const elapsed = (Date.now() - dt.parse(row.created_at).getTime()) / 1000;
  if (elapsed > auth.CAPTCHA_MINUTES * 60) {
    throw new BizError('验证码已过期，请刷新重试');
  }

  await model.markCaptchaUsed(captchaId);

  if (String(row.code).toLowerCase() !== String(answer).trim().toLowerCase()) {
    throw new BizError('图形验证码不正确');
  }
}

/* ---------------- 注册 ---------------- */

async function register(req, res) {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');
  const nickname = String(req.body.nickname || username).trim();

  await checkCaptcha(req.body.captchaId, req.body.captcha);

  if (username.length < 3 || username.length > 20) {
    throw new BizError('用户名长度需为 3-20 个字符');
  }
  if (password.length < 6) {
    throw new BizError('密码至少 6 位');
  }

  const exists = await model.findAccountByUsername(username);
  if (exists) throw new BizError(`用户名 ${username} 已被注册`);

  const account = await model.createAccount({
    username,
    password,
    nickname,
    phone: req.body.phone || null
  });

  return ok(res, account);
}

/* ---------------- 登录 ---------------- */

async function login(req, res) {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');

  await checkCaptcha(req.body.captchaId, req.body.captcha);

  const account = await model.findAccountByUsername(username);

  /* 用户名不存在与密码错误返回同一提示，避免暴露账号是否存在 */
  if (!account || !auth.verifyPassword(password, account.salt, account.password_hash)) {
    throw new BizError('用户名或密码不正确');
  }

  const token = auth.makeToken();
  await model.insertToken(token, account.id, auth.tokenExpiry());
  await model.touchLastLogin(account.id);

  return ok(res, {
    token,
    expiresIn: auth.TOKEN_DAYS * 86400,
    user: {
      id: account.id,
      username: account.username,
      nickname: account.nickname,
      role: account.role
    }
  });
}

/* ---------------- 注销 ---------------- */

async function logout(req, res) {
  if (req.token) await model.deleteToken(req.token);
  return ok(res, { ok: true });
}

/* ---------------- 当前用户 ---------------- */

async function profile(req, res) {
  const a = req.account;
  return ok(res, {
    id: a.id,
    username: a.username,
    nickname: a.nickname,
    role: a.role,
    lastLogin: a.last_login
  });
}

/* ---------------- 下单 ---------------- */

async function createBooking(req, res) {
  const trainNo = String(req.body.trainNo || '').trim();
  const travelDate = String(req.body.travelDate || '').trim();
  const seatName = String(req.body.seatName || '').trim();
  const names = Array.isArray(req.body.passengers) ? req.body.passengers : [];

  if (!trainNo) throw new BizError('缺少车次号');
  if (!travelDate) throw new BizError('缺少乘车日期');
  if (!seatName) throw new BizError('请选择席别');
  if (!names.length) throw new BizError('请选择乘车人');

  const result = await model.createBooking({ trainNo, travelDate, seatName }, names);
  return ok(res, result);
}

module.exports = {
  getCaptcha, register, login, logout, profile, createBooking, checkCaptcha
};
