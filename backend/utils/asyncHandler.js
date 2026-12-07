/**
 * utils/asyncHandler.js —— 包裹 async 路由，自动把异常交给错误中间件
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 背景：Express 4 不会自动捕获 async 函数里抛出的异常，
 * 未处理的 Promise rejection 会让整个进程崩溃（实测已复现）。
 * 此包装把 rejection 转交给 next()，由统一错误中间件返回 JSON。
 */
'use strict';

function asyncHandler(handler) {
  return function wrapped(req, res, next) {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
