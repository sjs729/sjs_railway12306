/**
 * models/sjs_content.model.js —— 内容类数据访问（首页 / 服务 / 会员 / 我的 / 资讯）
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 说明：表名统一 sjs_ 前缀；字段名沿用既有数据库结构。
 * 所有 SQL 集中在本文件与其它 model 里，controller 不直接写 SQL。
 */
'use strict';

const { query, queryOne } = require('../config/db');

/* ---------------- 首页 ---------------- */

async function getNotices() {
  return queryOne('SELECT * FROM sjs_notices LIMIT 1');
}

async function getHomeBook() {
  return queryOne('SELECT * FROM sjs_home_book LIMIT 1');
}

async function getHomeQuery() {
  return queryOne('SELECT * FROM sjs_home_query LIMIT 1');
}

async function getHotCities() {
  return query('SELECT name FROM sjs_cities WHERE is_hot = 1 ORDER BY sort_order');
}

async function getLocatedCity() {
  return queryOne('SELECT name FROM sjs_cities WHERE is_located = 1 LIMIT 1');
}

async function getCityCount() {
  const row = await queryOne('SELECT COUNT(*) AS n FROM sjs_cities');
  return row ? row.n : 0;
}

async function getHomeServices() {
  return query(
    'SELECT id, name, icon, tag, link FROM sjs_home_services ORDER BY sort_order'
  );
}

async function getQueryHistory() {
  return query('SELECT route FROM sjs_query_history ORDER BY sort_order');
}

async function getPageTabs(scene) {
  return query(
    'SELECT id, name, icon FROM sjs_page_tabs WHERE scene = ? ORDER BY sort_order',
    [scene]
  );
}

/* ---------------- 城市字典 ---------------- */

async function getCities() {
  return query(
    'SELECT name, pinyin, initial, level, province, is_hot ' +
    'FROM sjs_cities ORDER BY initial, pinyin'
  );
}

/* ---------------- 出行服务 ---------------- */

async function getServiceTrip() {
  return queryOne('SELECT * FROM sjs_service_trip LIMIT 1');
}

async function getServiceFeatured() {
  return queryOne('SELECT * FROM sjs_service_featured LIMIT 1');
}

async function getServiceEntries() {
  return query(
    'SELECT id, name, icon, tag, link FROM sjs_service_entries ORDER BY sort_order'
  );
}

async function getServiceGoods() {
  return query('SELECT id, name, cover FROM sjs_service_goods ORDER BY sort_order');
}

/* ---------------- 铁路会员 ---------------- */

async function getMemberProfile() {
  return queryOne('SELECT * FROM sjs_member_profile LIMIT 1');
}

async function getMemberActivity() {
  return queryOne('SELECT * FROM sjs_member_activity LIMIT 1');
}

async function getMemberPoints() {
  return query('SELECT * FROM sjs_member_points ORDER BY sort_order');
}

async function getMemberRights() {
  return query('SELECT * FROM sjs_member_rights ORDER BY sort_order');
}

/* ---------------- 我的 ---------------- */

async function getUser() {
  return queryOne('SELECT * FROM sjs_users LIMIT 1');
}

async function getUserBadges(userId) {
  return query(
    'SELECT text FROM sjs_user_badges WHERE user_id = ? ORDER BY sort_order',
    [userId]
  );
}

async function getUserShortcuts() {
  return query(
    'SELECT id, name, icon, link FROM sjs_user_shortcuts ORDER BY sort_order'
  );
}

async function getUserBanner() {
  return queryOne('SELECT * FROM sjs_user_banner LIMIT 1');
}

async function getUserTools(category) {
  return query(
    'SELECT id, name, icon FROM sjs_user_tools WHERE category = ? ORDER BY sort_order',
    [category]
  );
}

/* ---------------- 公告资讯 ---------------- */

async function getNews() {
  return query('SELECT * FROM sjs_news ORDER BY sort_order');
}

async function getNewsParagraphs() {
  return query(
    'SELECT news_id, content FROM sjs_news_paragraphs ORDER BY news_id, para_no'
  );
}

module.exports = {
  getNotices, getHomeBook, getHomeQuery, getHotCities, getLocatedCity,
  getCityCount, getHomeServices, getQueryHistory, getPageTabs,
  getCities,
  getServiceTrip, getServiceFeatured, getServiceEntries, getServiceGoods,
  getMemberProfile, getMemberActivity, getMemberPoints, getMemberRights,
  getUser, getUserBadges, getUserShortcuts, getUserBanner, getUserTools,
  getNews, getNewsParagraphs
};
