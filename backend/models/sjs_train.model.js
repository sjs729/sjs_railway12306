/**
 * models/sjs_train.model.js —— 车次、订单、乘车人数据访问
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 */
'use strict';

const { query, queryOne, execute, transaction } = require('../config/db');

/* ---------------- 车次 ---------------- */

async function getAllTrains() {
  return query('SELECT * FROM sjs_trains ORDER BY depart_time');
}

async function getAllTrainSeats() {
  return query(
    'SELECT train_no, seat_code, seat_name, price, remain ' +
    'FROM sjs_train_seats ORDER BY train_no, sort_order'
  );
}

async function getTrainByNo(no) {
  return queryOne('SELECT * FROM sjs_trains WHERE no = ?', [no]);
}

async function getTrainStops(no) {
  return query(
    'SELECT * FROM sjs_train_stops WHERE train_no = ? ORDER BY stop_order',
    [no]
  );
}

async function getTrainSeats(no) {
  return query(
    'SELECT * FROM sjs_train_seats WHERE train_no = ? ORDER BY sort_order',
    [no]
  );
}

/* ---------------- 订单 ---------------- */

async function getAllOrders() {
  return query('SELECT * FROM sjs_orders ORDER BY travel_date DESC, depart_time');
}

async function getOrderById(id) {
  return queryOne('SELECT * FROM sjs_orders WHERE id = ?', [id]);
}

async function getOrderPassengers(orderId) {
  return query(
    'SELECT * FROM sjs_order_passengers WHERE order_id = ? ORDER BY id',
    [orderId]
  );
}

/* ---------------- 后台管理 ---------------- */

async function getAdminProfile() {
  return queryOne('SELECT * FROM sjs_admin_profile LIMIT 1');
}

/** 订单页的业务入口（酒店 / 餐饮 / 保险等） */
async function getOrderBusinesses() {
  return query(
    'SELECT id, name, icon, color FROM sjs_order_businesses ORDER BY sort_order'
  );
}

async function getAdminStats() {
  return query('SELECT * FROM sjs_admin_stats ORDER BY sort_order');
}

async function getAdminTrains() {
  return query('SELECT * FROM sjs_admin_trains ORDER BY depart_time');
}

/* ---------------- 乘车人 ---------------- */

async function getPassengers() {
  return query(
    'SELECT id, name, id_type, id_no, phone, ticket_type ' +
    'FROM sjs_passengers ORDER BY sort_order, id'
  );
}

/* ---------------- 搜索 ---------------- */

/** 按关键词检索车次（车次号 / 站点 / 类型） */
async function searchTrains(like, limit = 20) {
  return query(
    'SELECT no, type, from_station, to_station, depart_time, arrive_time, ' +
    'duration, travel_date FROM sjs_trains ' +
    'WHERE no LIKE ? OR from_station LIKE ? OR to_station LIKE ? OR type LIKE ? ' +
    'ORDER BY depart_time LIMIT ?',
    [like, like, like, like, limit]
  );
}

/** 按关键词检索资讯（标题 / 摘要） */
async function searchNews(like, limit = 20) {
  return query(
    'SELECT id, title, summary, publish_date, source, cover FROM sjs_news ' +
    'WHERE title LIKE ? OR summary LIKE ? ORDER BY sort_order LIMIT ?',
    [like, like, limit]
  );
}

module.exports = {
  getAllTrains, getAllTrainSeats, getTrainByNo, getTrainStops, getTrainSeats,
  getAllOrders, getOrderById, getOrderPassengers,
  getAdminProfile, getAdminStats, getAdminTrains, getOrderBusinesses,
  getPassengers,
  searchTrains, searchNews
};
