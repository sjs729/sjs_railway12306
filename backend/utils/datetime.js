/**
 * utils/datetime.js —— 本地时间格式化
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 问题背景：
 *   之前写入数据库用的是 toISOString()，那是 UTC 时间；
 *   读回来用 new Date('YYYY-MM-DD HH:mm:ss') 解析时按本地时间处理，
 *   在 UTC+8 环境下两者相差 8 小时，导致验证码刚生成就被判定为过期。
 *
 * 约定：数据库里统一存本地时间字符串，读写都用本文件的方法。
 */
'use strict';

/** 当前本地时间，格式 YYYY-MM-DD HH:mm:ss */
function now() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');

  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ` +
    `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

/** Date 对象转本地时间字符串 */
function format(date) {
  const d = date instanceof Date ? date : new Date(date);
  const pad = (n) => String(n).padStart(2, '0');

  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ` +
    `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

/** 今天日期，格式 YYYY-MM-DD */
function today() {
  return now().slice(0, 10);
}

/** 把数据库里的时间字符串按本地时间解析成 Date */
function parse(value) {
  if (!value) return null;
  if (value instanceof Date) return value;

  const text = String(value).trim();
  const match = text.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/);

  if (match) {
    return new Date(
      Number(match[1]), Number(match[2]) - 1, Number(match[3]),
      Number(match[4]), Number(match[5]), Number(match[6])
    );
  }

  const parsed = new Date(text);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

module.exports = { now, format, today, parse };
