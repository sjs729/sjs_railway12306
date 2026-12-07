/**
 * models/sjs_account.model.js —— 账号、令牌、验证码、下单
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 */
'use strict';

const { query, queryOne, execute, transaction } = require('../config/db');
const dt = require('../utils/datetime');
const auth = require('../utils/auth');

/* ---------------- 验证码 ---------------- */

async function cleanExpiredCaptchas() {
  const before = dt.format(new Date(Date.now() - 10 * 60 * 1000));
  await execute('DELETE FROM sjs_captchas WHERE created_at < ?', [before]);
}

async function insertCaptcha(id, code) {
  const now = dt.now();
  await execute(
    'INSERT INTO sjs_captchas (id, code, created_at, used) VALUES (?, ?, ?, 0)',
    [id, code, now]
  );
}

async function findCaptcha(id) {
  return queryOne('SELECT code, created_at, used FROM sjs_captchas WHERE id = ?', [id]);
}

async function markCaptchaUsed(id) {
  await execute('UPDATE sjs_captchas SET used = 1 WHERE id = ?', [id]);
}

/* ---------------- 账号 ---------------- */

async function findAccountByUsername(username) {
  return queryOne('SELECT * FROM sjs_accounts WHERE username = ?', [username]);
}

async function findAccountById(id) {
  return queryOne('SELECT * FROM sjs_accounts WHERE id = ?', [id]);
}

async function createAccount({ username, password, nickname, phone }) {
  const salt = auth.makeSalt();
  const hash = auth.hashPassword(password, salt);
  const now = dt.now();

  const result = await execute(
    'INSERT INTO sjs_accounts (username, password_hash, salt, nickname, phone, role, created_at) ' +
    'VALUES (?, ?, ?, ?, ?, ?, ?)',
    [username, hash, salt, nickname || username, phone || null, 'user', now]
  );

  return { id: result.insertId, username, nickname: nickname || username };
}

async function touchLastLogin(id) {
  const now = dt.now();
  await execute('UPDATE sjs_accounts SET last_login = ? WHERE id = ?', [now, id]);
}

/* ---------------- 令牌 ---------------- */

async function insertToken(token, accountId, expiresAt) {
  const now = dt.now();
  const exp = dt.format(expiresAt);
  await execute(
    'INSERT INTO sjs_tokens (token, account_id, created_at, expires_at) VALUES (?, ?, ?, ?)',
    [token, accountId, now, exp]
  );
}

async function findToken(token) {
  return queryOne(
    'SELECT a.*, t.expires_at FROM sjs_tokens t ' +
    'JOIN sjs_accounts a ON a.id = t.account_id WHERE t.token = ?',
    [token]
  );
}

async function deleteToken(token) {
  await execute('DELETE FROM sjs_tokens WHERE token = ?', [token]);
}

/* ---------------- 下单 ---------------- */

async function createBooking(payload, names) {
  const train = await queryOne('SELECT * FROM sjs_trains WHERE no = ?', [payload.trainNo]);
  if (!train) throw new Error(`车次 ${payload.trainNo} 不存在`);

  const seat = await queryOne(
    'SELECT * FROM sjs_train_seats WHERE train_no = ? AND seat_name = ?',
    [payload.trainNo, payload.seatName]
  );
  if (!seat) throw new Error(`该车次没有「${payload.seatName}」这一席别`);
  if (seat.remain <= 0) throw new Error(`「${payload.seatName}」已无余票`);

  const price = Number(seat.price);
  const amount = price * names.length;

  const now = new Date();
  const stamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
    String(now.getHours()).padStart(2, '0'),
    String(now.getMinutes()).padStart(2, '0'),
    String(now.getSeconds()).padStart(2, '0')
  ].join('');
  const orderId = `E${stamp}`;

  const weekNames = ['一', '二', '三', '四', '五', '六', '日'];
  const weekday = `周${weekNames[(new Date(`${payload.travelDate}T00:00:00`).getDay() + 6) % 7]}`;

  await transaction(async (conn) => {
    await conn.execute(
      'INSERT INTO sjs_orders (id, status, status_text, train_no, train_type, ' +
      'travel_date, weekday, from_station, to_station, depart_time, arrive_time, ' +
      'duration, passenger, seat_name, seat_no, amount, status_tip, created_at) ' +
      'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        orderId, 'unpaid', '待支付', train.no, train.type,
        payload.travelDate, weekday, train.from_station, train.to_station,
        train.depart_time, train.arrive_time, train.duration,
        names[0], payload.seatName, '待分配', amount,
        '请在 30 分钟内完成支付',
        dt.now()
      ]
    );

    for (const name of names) {
      await conn.execute(
        'INSERT INTO sjs_order_passengers (order_id, name, id_type, id_no, ' +
        'ticket_type, seat_name, seat_no, price) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [orderId, name, '中国居民身份证', '待补充', '成人票', payload.seatName, '待分配', price]
      );
    }

    await conn.execute(
      'UPDATE sjs_train_seats SET remain = remain - ? WHERE train_no = ? AND seat_name = ?',
      [names.length, payload.trainNo, payload.seatName]
    );
  });

  return {
    id: orderId,
    trainNo: payload.trainNo,
    seatName: payload.seatName,
    passengers: names,
    amount
  };
}

module.exports = {
  cleanExpiredCaptchas, insertCaptcha, findCaptcha, markCaptchaUsed,
  findAccountByUsername, findAccountById, createAccount, touchLastLogin,
  insertToken, findToken, deleteToken,
  createBooking
};
