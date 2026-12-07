/**
 * utils/auth.js —— 密码哈希、令牌与图形验证码
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 设计说明：
 *   · 密码用 PBKDF2-HMAC-SHA256 加盐哈希，数据库不存明文
 *   · 令牌落库并带过期时间，注销即作废
 *   · 图形验证码答案只存服务端，下发的是 SVG 图形，前端读不到明文
 */
'use strict';

const crypto = require('crypto');

const PBKDF2_ROUNDS = 120000;
const TOKEN_DAYS = 7;
const CAPTCHA_MINUTES = 5;

/* ---------------- 密码 ---------------- */

function makeSalt() {
  return crypto.randomBytes(16).toString('hex');
}

function hashPassword(password, salt) {
  /*
    注意：派生长度必须与 Python 版初始化脚本保持一致。
    Python 的 hashlib.pbkdf2_hmac('sha256', ...) 默认 dklen = 摘要长度 = 32 字节，
    这里若写成 64 字节，同一密码算出的哈希会不同，导致旧账号无法登录。
  */
  return crypto.pbkdf2Sync(
    String(password), String(salt), PBKDF2_ROUNDS, 32, 'sha256'
  ).toString('hex');
}

function verifyPassword(password, salt, expected) {
  const actual = hashPassword(password, salt);
  const a = Buffer.from(actual, 'hex');
  const b = Buffer.from(String(expected), 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/* ---------------- 令牌 ---------------- */

function makeToken() {
  return crypto.randomBytes(48).toString('hex');
}

function tokenExpiry() {
  return new Date(Date.now() + TOKEN_DAYS * 86400 * 1000);
}

/* ---------------- 图形验证码 ---------------- */

/* 七段数码管笔画，坐标系 60 x 100 */
const SEGMENTS = {
  a: [[14, 8], [46, 8]],
  b: [[50, 12], [50, 46]],
  c: [[50, 54], [50, 88]],
  d: [[14, 92], [46, 92]],
  e: [[10, 54], [10, 88]],
  f: [[10, 12], [10, 46]],
  g: [[14, 50], [46, 50]]
};

const DIGIT_SEGMENTS = {
  0: 'abcdef',
  1: 'bc',
  2: 'abged',
  3: 'abgcd',
  4: 'fgbc',
  5: 'afgcd',
  6: 'afgecd',
  7: 'abc',
  8: 'abcdefg',
  9: 'abcdfg'
};

function randInt(min, max) {
  return crypto.randomInt(min, max + 1);
}

function pick(list) {
  return list[crypto.randomInt(0, list.length)];
}

/** 生成 4 位数字验证码（去掉易混淆的 0 和 1） */
function makeCaptchaCode(length = 4) {
  const pool = '23456789';
  let code = '';
  for (let i = 0; i < length; i += 1) {
    code += pool[crypto.randomInt(0, pool.length)];
  }
  return code;
}

/** 把验证码画成 SVG：数字由线段拼出，响应里不含明文答案 */
function renderCaptchaSvg(code) {
  const width = 120;
  const height = 44;
  const parts = [];

  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" ` +
    `viewBox="0 0 ${width} ${height}" role="img" aria-label="图形验证码">`
  );
  parts.push(`<rect width="${width}" height="${height}" fill="#f2f7fe" rx="6"/>`);

  /* 干扰线 */
  for (let i = 0; i < 4; i += 1) {
    const x1 = randInt(0, width);
    const y1 = randInt(0, height);
    const x2 = randInt(0, width);
    const y2 = randInt(0, height);
    const color = pick(['#bcd7f5', '#9dc4ee', '#d3e4f8']);
    parts.push(
      `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" ` +
      `stroke-width="1.2" opacity=".75"/>`
    );
  }

  /* 干扰点 */
  for (let i = 0; i < 24; i += 1) {
    parts.push(
      `<circle cx="${randInt(2, width - 2)}" cy="${randInt(2, height - 2)}" ` +
      `r="1" fill="#a9c8ea" opacity=".6"/>`
    );
  }

  /* 逐位绘制数字 */
  const charW = 26;
  const startX = 8;

  [...String(code)].forEach((char, index) => {
    const baseX = startX + index * charW + randInt(-2, 2);
    const baseY = 6 + randInt(-2, 2);
    const scale = 0.30 + (crypto.randomInt(0, 100) - 50) / 2500;
    const angle = randInt(-14, 14);
    const strokeW = (crypto.randomInt(24, 33) / 10).toFixed(1);
    const color = pick(['#2f6fb5', '#3b86d6', '#1f5c9e', '#4a95e0']);

    parts.push(
      `<g transform="translate(${baseX.toFixed(1)},${baseY}) rotate(${angle} 30 50) ` +
      `scale(${scale.toFixed(3)})" stroke="${color}" stroke-width="${strokeW}" ` +
      `stroke-linecap="round" fill="none">`
    );

    for (const seg of DIGIT_SEGMENTS[char]) {
      const [[x1, y1], [x2, y2]] = SEGMENTS[seg];
      parts.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`);
    }

    parts.push('</g>');
  });

  parts.push('</svg>');
  return parts.join('');
}

module.exports = {
  PBKDF2_ROUNDS,
  TOKEN_DAYS,
  CAPTCHA_MINUTES,
  makeSalt,
  hashPassword,
  verifyPassword,
  makeToken,
  tokenExpiry,
  makeCaptchaCode,
  renderCaptchaSvg
};
