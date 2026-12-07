/**
 * utils/response.js —— 统一响应格式
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 全站统一：{ code: 0, msg: '提示信息', data: {...} }
 * code=0 表示成功，非 0 表示失败。
 */
'use strict';

/** 成功响应 */
function ok(res, data = null, msg = 'success') {
  return res.json({ code: 0, msg, data });
}

/** 失败响应 */
function fail(res, code, msg) {
  return res.json({ code, msg, data: null });
}

/** 业务异常：由控制器抛出，统一中间件转成响应 */
class BizError extends Error {
  constructor(msg, code = 400) {
    super(msg);
    this.code = code;
  }
}

module.exports = { ok, fail, BizError };
