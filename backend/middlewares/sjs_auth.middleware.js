/**
 * middlewares/sjs_auth.middleware.js —— 令牌校验与错误处理
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 */
'use strict';

const accountModel = require('../models/sjs_account.model');

/** 从请求头或 query 里取 token */
function readToken(req) {
  const header = req.headers.authorization || '';
  if (header.toLowerCase().startsWith('bearer ')) {
    return header.slice(7).trim();
  }
  if (req.headers['x-token']) return String(req.headers['x-token']).trim();
  if (req.query.token) return String(req.query.token).trim();
  return '';
}

/** 校验 token，未登录返回 401 */
async function requireAuth(req, res, next) {
  const token = readToken(req);
  req.token = token;

  if (!token) {
    return res.status(401).json({ code: 401, msg: '请先登录', data: null });
  }

  const account = await accountModel.findToken(token);

  if (!account) {
    return res.status(401).json({ code: 401, msg: '登录状态已失效，请重新登录', data: null });
  }

  if (new Date(account.expires_at).getTime() < Date.now()) {
    await accountModel.deleteToken(token);
    return res.status(401).json({ code: 401, msg: '登录已过期，请重新登录', data: null });
  }

  req.account = account;
  return next();
}

/** 需要管理员角色 */
async function requireAdmin(req, res, next) {
  await requireAuth(req, res, () => {
    if (req.account.role !== 'admin') {
      return res.status(403).json({ code: 403, msg: '需要管理员权限', data: null });
    }
    return next();
  });
}

/** 统一错误处理：把 BizError 转成响应，其它错误记日志后返回 500 */
function errorHandler(error, req, res, next) {   // eslint-disable-line no-unused-vars
  const code = error.code && Number.isInteger(error.code) ? error.code : 500;

  if (code >= 500) {
    console.error('[服务端错误]', req.method, req.originalUrl, error);
  } else {
    console.warn('[业务提示]', req.method, req.originalUrl, error.message);
  }

  return res.status(code).json({
    code,
    msg: error.message || '服务端错误',
    data: null
  });
}

module.exports = { readToken, requireAuth, requireAdmin, errorHandler };
