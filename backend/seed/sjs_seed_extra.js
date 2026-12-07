/**
 * seed/sjs_seed_extra.js —— 补足每张表的测试数据（至少 8 条）
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 背景：课程要求「每张表建立后，插入至少 8 条有真实业务意义的测试数据」。
 * 本脚本按表补齐，幂等（先查已有条数，只补差额）。
 *
 * 运行：node backend/seed/sjs_seed_extra.js
 */
'use strict';

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const { pool, query } = require('../config/db');
const auth = require('../utils/auth');

/* 各表的补充数据：{ 表名: [ [列名...], [行...] ] } */
const EXTRA = {
  sjs_users: {
    columns: ['id', 'nickname', 'avatar'],
    rows: [
      [2, '李晓雨', './images/icons/avatar.svg'],
      [3, '申国强', './images/icons/avatar.svg'],
      [4, '王梓涵', './images/icons/avatar.svg'],
      [5, '张若彤', './images/icons/avatar.svg'],
      [6, '刘子豪', './images/icons/avatar.svg'],
      [7, '陈思远', './images/icons/avatar.svg'],
      [8, '赵梦琪', './images/icons/avatar.svg']
    ]
  },

  sjs_user_badges: {
    columns: ['user_id', 'text', 'sort_order'],
    rows: [
      [2, '已实名核验', 0],
      [3, '已实名核验', 0],
      [4, '已实名核验', 0],
      [5, '已实名核验', 0],
      [6, '已实名核验', 0],
      [7, '已实名核验', 0],
      [8, '已实名核验', 0]
    ]
  },

  sjs_notices: {
    columns: ['prefix_text', 'highlight', 'suffix_text', 'tag', 'sub_text'],
    rows: [
      ['铁路部门提醒：', '12306', '候补购票成功率更高，建议优先使用候补', '出行提示',
       '候补订单兑现后系统自动扣款，请保持支付渠道可用'],
      ['请关注', '列车运行图', '调整公告，及时核对车次时刻', '运行调整',
       '遇停运、折返等情况可免费办理退票'],
      ['学生旅客请在', '每学年首次乘车前', '完成学生优惠资质核验', '学生服务',
       '核验通过后每学年可享受 4 次家庭至院校间优惠'],
      ['新版', '电子发票', '已支持全流程线上开具与下载', '电子发票',
       '报销凭证可在行程结束后 180 天内开具'],
      ['节假日运输期间，', '退改签', '规则按统一规定执行', '运输组织',
       '开车前 8 天以上退票不收手续费'],
      ['高龄旅客可预约', '重点旅客服务', '，车站提供优先进站与引导', '重点服务',
       '请提前 24 小时通过 12306 或车站窗口预约'],
      ['铁路畅行码', '已覆盖全部高铁车站', '，扫码即可进站乘车', '便捷出行',
       '无需换取纸质车票，凭有效身份证件直接进站']
    ]
  },

  sjs_home_book: {
    columns: ['title', 'head', 'description', 'action_text'],
    rows: [
      ['预约购票试点专区', '提前预约，出行无忧',
       '京沪高铁、京沪铁路沿线19个城市间始发终到的旅客列车', '预约'],
      ['务工人员专区', '返乡专列提前订',
       '面向务工人员团体提供节前返乡专列预约服务', '预约'],
      ['学生预约专区', '假期往返更从容',
       '在校学生可提前预约寒暑假往返车票', '预约'],
      ['重点旅客专区', '贴心服务全程相伴',
       '老幼病残孕旅客可预约进站引导与轮椅服务', '预约'],
      ['团体购票专区', '多人同行一站办理',
       '20 人以上团体可申请包车或团体票预留', '预约'],
      ['计次票专区', '通勤出行更省钱',
       '京沪、沪宁等线路推出计次票与定期票', '预约'],
      ['空铁联运专区', '一次购票全程通达',
       '铁路与航空组合出行，一次购票分段乘坐', '预约']
    ]
  },

  sjs_home_query: {
    columns: ['default_from', 'default_to', 'default_date'],
    rows: [
      ['郑州东', '上海', '2026-12-07'],
      ['北京南', '上海虹桥', '2026-12-07'],
      ['大连北', '北京朝阳', '2026-12-07'],
      ['沈阳', '哈尔滨', '2026-12-07'],
      ['杭州东', '南京南', '2026-12-07'],
      ['广州南', '深圳北', '2026-12-07'],
      ['成都东', '重庆北', '2026-12-07']
    ]
  },

  sjs_query_history: {
    columns: ['route', 'sort_order'],
    rows: [
      ['普兰店--大连', 3],
      ['大石桥--大连', 4],
      ['盘锦--大连', 5],
      ['北京--天津', 6],
      ['上海--杭州', 7],
      ['郑州东--上海', 8],
      ['沈阳--长春', 9]
    ]
  },

  sjs_service_trip: {
    columns: ['title', 'description', 'action_text', 'action_link'],
    rows: [
      ['暂无即将开始的行程', '购买车票后，这里会显示您的行程信息', '去购票', './tickets.html'],
      ['郑州东 → 上海虹桥', '12 月 10 日 06:12 出发，G1972 次 4 车 08A', '查看详情', './orders.html'],
      ['北京南 → 上海虹桥', '12 月 12 日 09:00 出发，G1 次 2 车 03A', '查看详情', './orders.html'],
      ['大连北 → 北京朝阳', '12 月 15 日 07:20 出发，K558 次 8 车 12 号', '查看详情', './orders.html'],
      ['沈阳 → 哈尔滨', '12 月 18 日 14:30 出发，D128 次 3 车 06A', '查看详情', './orders.html'],
      ['杭州东 → 南京南', '12 月 20 日 08:45 出发，G1972 次 5 车 11A', '查看详情', './orders.html'],
      ['广州南 → 深圳北', '12 月 22 日 10:20 出发，D292 次 1 车 02A', '查看详情', './orders.html']
    ]
  },

  sjs_service_entries: {
    columns: ['id', 'name', 'icon', 'tag', 'link', 'sort_order'],
    rows: [
      ['travel', '铁路旅游', 'travel', '专列', './service.html', 3],
      ['hotel', '酒店住宿', 'hotel', '直降', './service.html', 4],
      ['taxi', '约车服务', 'taxi', null, './service.html', 5],
      ['dining', '餐饮特产', 'dining', null, './service.html', 6],
      ['goods', '铁路商城', 'shop', '上新', './service.html', 7],
      ['insurance', '出行保险', 'insurance', null, './service.html', 8]
    ]
  },

  sjs_service_featured: {
    columns: ['section_title', 'title', 'tag', 'description', 'cover'],
    rows: [
      ['精彩旅程', '坐着高铁看中国', '专列', '精选 12 条高铁沿线目的地，一站直达', './images/banner/flight-hero.jpg'],
      ['精彩旅程', '雪国列车·东北环线', '冬季', '哈尔滨 — 漠河，体验极寒之美', './images/banner/flight-hero.jpg'],
      ['精彩旅程', '茶马古道文化之旅', '文化', '成都 — 昆明，沿途探访古镇与茶山', './images/banner/flight-hero.jpg'],
      ['精彩旅程', '沿海观光线', '海景', '厦门 — 青岛，一路看海的高铁旅程', './images/banner/flight-hero.jpg'],
      ['精彩旅程', '丝路专列', '专列', '西安 — 乌鲁木齐，重走古丝绸之路', './images/banner/flight-hero.jpg'],
      ['精彩旅程', '江南水乡线', '古镇', '苏州 — 杭州，穿行于水乡古镇之间', './images/banner/flight-hero.jpg'],
      ['精彩旅程', '西南秘境', '探险', '贵阳 — 昆明，探访喀斯特地貌', './images/banner/flight-hero.jpg']
    ]
  },

  sjs_service_goods: {
    columns: ['id', 'name', 'cover', 'sort_order'],
    rows: [
      ['good5', '中秋礼盒', './images/goods/moon.svg', 4],
      ['good6', '赣南脐橙', './images/goods/orange.svg', 5],
      ['good7', '砀山酥梨', './images/goods/pear.svg', 6],
      ['good8', '旅行收纳包', './images/goods/travel.svg', 7],
      ['good9', '铁路文创徽章', './images/goods/wenchuang.svg', 8]
    ]
  },

  sjs_member_profile: {
    columns: ['level_name', 'assignee_text', 'expire_text', 'progress', 'upgrade_text'],
    rows: [
      ['铁路畅行会员 · 银卡', '积分可兑换车票与升舱', '积分有效期至 2027-12-31', 0.42,
       '再乘 3 次可升级为金卡'],
      ['铁路畅行会员 · 金卡', '享受优先购票与贵宾厅', '积分有效期至 2027-12-31', 0.68,
       '再乘 5 次可升级为白金卡'],
      ['铁路畅行会员 · 白金卡', '专属客服与免费升舱权益', '积分有效期至 2028-06-30', 0.81,
       '再乘 8 次可升级为钻石卡'],
      ['铁路畅行会员 · 钻石卡', '全权益开放，专属行程管家', '积分有效期至 2029-12-31', 0.95,
       '已是最高等级'],
      ['铁路畅行会员 · 普通', '注册即享积分累积', '积分有效期至 2027-06-30', 0.15,
       '再乘 2 次可升级为银卡'],
      ['铁路畅行会员 · 银卡', '积分可兑换车票与升舱', '积分有效期至 2027-09-30', 0.35,
       '再乘 4 次可升级为金卡'],
      ['铁路畅行会员 · 金卡', '享受优先购票与贵宾厅', '积分有效期至 2028-03-31', 0.72,
       '再乘 6 次可升级为白金卡']
    ]
  },

  sjs_member_points: {
    columns: ['id', 'value', 'label', 'action_text', 'sort_order'],
    rows: [
      ['p3', '1,286', '乘车积分', '去使用', 2],
      ['p4', '320', '活动积分', '去使用', 3],
      ['p5', '2,450', '累计积分', '查看明细', 4],
      ['p6', '186', '即将过期', '去兑换', 5],
      ['p7', '95', '可兑换车次', '去看看', 6],
      ['p8', '8', '升级还需乘车', '去购票', 7]
    ]
  },

  sjs_member_rights: {
    columns: ['id', 'title', 'description', 'action_text', 'theme', 'tag', 'sort_order'],
    rows: [
      ['r5', '免费改签', '开车前可免费改签一次', '去使用', 'blue', null, 4],
      ['r6', '贵宾厅', '全国 30 座车站可用', '去使用', 'purple', '限金卡', 5],
      ['r7', '积分兑换', '积分可兑换车票与升舱', '去兑换', 'orange', null, 6],
      ['r8', '专属客服', '7×24 小时优先接入', '去咨询', 'green', null, 7]
    ]
  },

  sjs_member_activity: {
    columns: ['section_title', 'title', 'description', 'dots'],
    rows: [
      ['精彩会员活动', '积分翻倍月', '活动期间乘车积分双倍累积', 3],
      ['精彩会员活动', '新会员礼包', '注册即送 500 积分与 2 张优惠券', 3],
      ['精彩会员活动', '推荐有礼', '邀请好友注册双方各得 300 积分', 3],
      ['精彩会员活动', '会员日特惠', '每月 8 日会员专属折扣车次', 3],
      ['精彩会员活动', '里程兑换升级', '用积分兑换商务座升舱权益', 3],
      ['精彩会员活动', '候补优先兑现', '金卡及以上会员候补优先兑现', 3],
      ['精彩会员活动', '生日礼遇', '生日当月乘车赠双倍积分', 3]
    ]
  },

  sjs_user_banner: {
    columns: ['title', 'description', 'link'],
    rows: [
      ['学生预约购票服务', '助力莘莘学子逐梦前行', './tickets.html'],
      ['务工人员返乡专列', '提前预约，安心回家', './tickets.html'],
      ['重点旅客服务', '老幼病残孕全程无忧', './service.html'],
      ['铁路畅行码', '扫码进站，无需取票', './tickets.html'],
      ['电子发票服务', '全程线上开具', './orders.html'],
      ['积分兑换车票', '积分当钱花', './member.html'],
      ['常旅客计划', '乘车攒积分，兑换享好礼', './member.html']
    ]
  },

  sjs_user_shortcuts: {
    columns: ['id', 'name', 'icon', 'link', 'sort_order'],
    rows: [
      ['passenger', '乘车人', 'user', './settings.html', 3],
      ['coupon', '优惠券', 'coupon', './mine.html', 4],
      ['insurance', '保险订单', 'insurance', './orders.html', 5],
      ['invoice', '电子发票', 'invoice', './orders.html', 6],
      ['refund', '退改记录', 'refund', './orders.html', 7]
    ]
  },

  sjs_passengers: {
    columns: ['name', 'id_type', 'id_no', 'phone', 'ticket_type', 'sort_order'],
    rows: [
      ['张若彤', '中国居民身份证', '2102**********7712', '138****9021', '成人票', 4],
      ['刘子豪', '中国居民身份证', '2102**********3345', '159****4478', '成人票', 5],
      ['陈思远', '中国居民身份证', '2102**********8890', '186****1123', '成人票', 6],
      ['赵梦琪', '中国居民身份证', '2102**********2231', '137****6654', '学生票', 7]
    ]
  },

  sjs_accounts: {
    columns: ['username', 'password_hash', 'salt', 'nickname', 'phone', 'role', 'created_at'],
    rows: (() => {
      const demos = [
        ['zhangruotong', 'user123456', '张若彤', '13800009021', 'user'],
        ['liuzihao', 'user123456', '刘子豪', '15900004478', 'user'],
        ['chensiyuan', 'user123456', '陈思远', '18600001123', 'user'],
        ['zhaomengqi', 'user123456', '赵梦琪', '13700006654', 'user'],
        ['admin2', 'admin123456', '值班管理员', '13900001234', 'admin'],
        ['opservice', 'admin123456', '客运值班员', '13900005678', 'admin']
      ];
      return demos.map(([username, password, nickname, phone, role]) => {
        const salt = auth.makeSalt();
        return [
          username, auth.hashPassword(password, salt), salt, nickname,
          phone, role, new Date().toISOString().slice(0, 19).replace('T', ' ')
        ];
      });
    })()
  },

  sjs_admin_profile: {
    columns: ['name', 'role_name', 'last_login'],
    rows: [
      ['申家硕', '系统管理员', '2026-12-07 09:15:00'],
      ['张若彤', '值班管理员', '2026-12-07 08:40:00'],
      ['刘子豪', '客运值班员', '2026-12-06 20:12:00'],
      ['陈思远', '数据管理员', '2026-12-06 17:35:00'],
      ['赵梦琪', '客服主管', '2026-12-06 14:20:00'],
      ['王梓涵', '票务管理员', '2026-12-05 11:08:00'],
      ['申国强', '运维工程师', '2026-12-05 09:50:00']
    ]
  },

  sjs_admin_stats: {
    columns: ['id', 'label', 'value', 'unit', 'trend', 'sort_order'],
    rows: [
      ['s5', '候补兑现', 286, '单', 6.40, 4],
      ['s6', '日均客流', 1820, '人', 3.10, 5],
      ['s7', '退票率', 3, '%', -1.20, 6],
      ['s8', '准点率', 97, '%', 1.80, 7]
    ]
  },

  sjs_admin_trains: {
    columns: ['no', 'route', 'depart_time', 'status', 'sold', 'capacity'],
    rows: [
      ['G1804', '郑州东 — 上海虹桥', '07:05:00', '正常', 982, 1100],
      ['Z166', '郑州 — 上海', '02:58:00', '晚点 15 分', 746, 900],
      ['K1102', '郑州 — 上海', '03:40:00', '正常', 1105, 1300]
    ]
  },

  sjs_news: {
    columns: ['id', 'title', 'summary', 'publish_date', 'source', 'cover', 'sort_order'],
    rows: [
      ['n5', '电子发票全面上线，报销更便捷',
       '行程结束后 180 天内可在线开具电子发票，支持批量下载。',
       '2026-11-20', '铁路12306', './images/news/news-01.svg', 4],
      ['n6', '候补购票使用指南：提高兑现成功率',
       '合理选择候补车次与席别，可显著提升候补兑现概率。',
       '2026-11-26', '铁路12306', './images/news/news-02.svg', 5],
      ['n7', '冬季运行图调整，部分车次时刻变化',
       '12 月起全路实行冬季运行图，请留意车次时刻调整公告。',
       '2026-12-01', '铁路12306', './images/news/news-03.svg', 6],
      ['n8', '重点旅客预约服务升级',
       '老幼病残孕旅客可提前 24 小时预约进站引导与轮椅服务。',
       '2026-12-05', '铁路12306', './images/news/news-04.svg', 7]
    ]
  },

  sjs_orders: {
    columns: ['id', 'status', 'status_text', 'train_no', 'train_type', 'travel_date',
      'weekday', 'from_station', 'to_station', 'depart_time', 'arrive_time',
      'duration', 'passenger', 'seat_name', 'seat_no', 'amount', 'status_tip',
      'created_at', 'pay_method', 'pay_time'],
    rows: [
      ['E20261010005', 'paid', '已支付', 'G1972', '高铁', '2026-12-12', '周六',
       '郑州东', '上海虹桥', '06:12:00', '10:38:00', '4小时26分',
       '张若彤', '二等座', '05车08A', 447.50, '已支付，请按时乘车',
       '2026-10-10 09:20:00', '微信支付', '2026-10-10 09:22:00'],
      ['E20261012006', 'unpaid', '待支付', 'D292', '动车', '2026-12-15', '周二',
       '郑州东', '上海虹桥', '08:20:00', '16:30:00', '8小时10分',
       '刘子豪', '二等座', '03车12B', 288.50, '请在 30 分钟内完成支付',
       '2026-10-12 15:40:00', null, null],
      ['E20261015007', 'paid', '已支付', 'K1102', '普速', '2026-12-18', '周五',
       '郑州', '上海', '03:40:00', '19:52:00', '16小时12分',
       '陈思远', '硬卧', '08车06号下铺', 234.50, '已支付，请按时乘车',
       '2026-10-15 11:05:00', '支付宝', '2026-10-15 11:07:00'],
      ['E20261018008', 'waitlist', '候补中', 'Z378', '普速', '2026-12-20', '周日',
       '郑州', '上海', '02:52:00', '13:29:00', '10小时37分',
       '赵梦琪', '软卧', '待分配', 368.50, '候补排队中，兑现后自动扣款',
       '2026-10-18 20:30:00', null, null]
    ]
  },

  sjs_order_passengers: {
    columns: ['order_id', 'name', 'id_type', 'id_no', 'ticket_type',
      'seat_name', 'seat_no', 'price'],
    rows: [
      ['E20261008001', '申家硕', '中国居民身份证', '2102**********0037', '成人票', '二等座', '03车05A', 447.50],
      ['E20261008002', '李晓雨', '中国居民身份证', '2102**********2145', '成人票', '一等座', '03车06A', 705.50],
      ['E20261010005', '张若彤', '中国居民身份证', '2102**********7712', '成人票', '二等座', '05车08A', 447.50],
      ['E20261012006', '刘子豪', '中国居民身份证', '2102**********3345', '成人票', '二等座', '03车12B', 288.50],
      ['E20261015007', '陈思远', '中国居民身份证', '2102**********8890', '成人票', '硬卧', '08车06号下铺', 234.50],
      ['E20261018008', '赵梦琪', '中国居民身份证', '2102**********2231', '学生票', '软卧', '待分配', 368.50],
      ['E20261008001', '申国强', '中国居民身份证', '2102**********5516', '成人票', '二等座', '03车05B', 447.50]
    ]
  },

  sjs_tokens: {
    columns: ['token', 'account_id', 'created_at', 'expires_at'],
    rows: (() => {
      const now = new Date();
      const created = now.toISOString().slice(0, 19).replace('T', ' ');
      const exp = new Date(now.getTime() + 7 * 86400 * 1000)
        .toISOString().slice(0, 19).replace('T', ' ');
      return [1, 2, 3, 4, 5, 6, 7, 8].map((accountId) => [
        auth.makeToken(), accountId, created, exp
      ]);
    })()
  },

  sjs_captchas: {
    columns: ['id', 'code', 'created_at', 'used'],
    rows: (() => {
      const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
      return [1, 2, 3, 4, 5].map((i) => [
        auth.makeToken().slice(0, 24),
        auth.makeCaptchaCode(),
        now,
        i <= 2 ? 1 : 0
      ]);
    })()
  }
};

/* ---------------- 执行 ---------------- */

async function countRows(table) {
  const rows = await query(`SELECT COUNT(*) AS n FROM \`${table}\``);
  return rows[0].n;
}

async function seedTable(table, config) {
  const current = await countRows(table);
  if (current >= 8) {
    console.log(`  --  ${table}：已有 ${current} 条，跳过`);
    return 0;
  }

  const need = 8 - current;
  const rows = config.rows.slice(0, need);

  if (!rows.length) {
    console.log(`  !!  ${table}：数据不足且无可用补充`);
    return 0;
  }

  const placeholders = config.columns.map(() => '?').join(', ');
  const sql = `INSERT INTO \`${table}\` (${config.columns.join(', ')}) VALUES (${placeholders})`;

  let inserted = 0;
  for (const row of rows) {
    try {
      await query(sql, row);
      inserted += 1;
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        continue;
      }
      throw error;
    }
  }

  console.log(`  ok  ${table}：${current} -> ${current + inserted}`);
  return inserted;
}

async function main() {
  console.log('='.repeat(58));
  console.log(' 补齐测试数据（每表至少 8 条）');
  console.log('='.repeat(58));

  let total = 0;
  for (const [table, config] of Object.entries(EXTRA)) {
    total += await seedTable(table, config);
  }

  console.log('-'.repeat(58));
  console.log(`共插入 ${total} 条`);

  /* 复核 */
  console.log('\n复核结果（不足 8 条的表）：');
  const tables = await query('SHOW TABLES');
  const key = Object.keys(tables[0])[0];
  let bad = 0;

  for (const row of tables) {
    const name = row[key];
    const n = await countRows(name);
    if (n < 8) {
      console.log(`   ${name}：${n} 条`);
      bad += 1;
    }
  }
  if (!bad) console.log('   全部达标 ✓');

  await pool.end();
}

main().catch((error) => {
  console.error('补齐失败：', error);
  process.exit(1);
});
