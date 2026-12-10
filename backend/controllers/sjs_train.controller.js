/**
 * controllers/sjs_train.controller.js —— 车次、订单、搜索、乘车人控制器
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 */
'use strict';

const model = require('../models/sjs_train.model');
const content = require('../models/sjs_content.model');
const { ok } = require('../utils/response');
const { hhmm } = require('../utils/datetime');

/* 订单可执行操作由状态决定，属于业务规则而非数据，写在服务端 */
const ORDER_ACTIONS = {
  unpaid: ['取消订单', '立即支付'],
  paid: ['退票', '改签', '查看电子客票'],
  waitlist: ['取消候补', '查看候补详情'],
  booking: ['取消预约', '查看预约详情'],
  mine: ['查看电子客票']
};

/* 订单页的纯界面文案 */
const ORDER_TEXT = {
  sectionTitle: '火车票订单',
  tipText: '温馨提示',
  moreText: '查看更多'
};

/* ---------------- 车次列表 ---------------- */

async function getTrains(req, res) {
  const [rows, seats, homeQuery] = await Promise.all([
    model.getAllTrains(),
    model.getAllTrainSeats(),
    content.getHomeQuery()
  ]);

  const seatMap = {};
  for (const seat of seats) {
    if (!seatMap[seat.train_no]) seatMap[seat.train_no] = [];
    seatMap[seat.train_no].push(seat);
  }

  let travelDate = null;
  const list = rows.map((row) => {
    const trainSeats = seatMap[row.no] || [];
    travelDate = travelDate || row.travel_date;

    return {
      no: row.no,
      type: row.type,
      badge: row.badge || '',
      fromStation: row.from_station,
      toStation: row.to_station,
      fromTag: row.from_tag || '',
      toTag: row.to_tag || '',
      departTime: hhmm(row.depart_time),
      arriveTime: hhmm(row.arrive_time),
      duration: row.duration,
      seats: trainSeats
        .filter((s) => s.seat_code)
        .map((s) => ({
          code: s.seat_code,
          name: s.seat_name,
          price: s.price,
          remain: s.remain
        }))
    };
  });

  return ok(res, {
    from: homeQuery ? homeQuery.default_from : '',
    to: homeQuery ? homeQuery.default_to : '',
    date: travelDate,
    total: list.length,
    list
  });
}

/* ---------------- 车次详情 ---------------- */

async function getTrainDetail(req, res) {
  const no = req.params.no;
  const row = await model.getTrainByNo(no);

  if (!row) {
    return res.status(404).json({ code: 404, msg: `车次 ${no} 不存在`, data: null });
  }

  const [stops, seats] = await Promise.all([
    model.getTrainStops(no),
    model.getTrainSeats(no)
  ]);

  return ok(res, {
    no: row.no,
    type: row.type,
    fromStation: row.from_station,
    toStation: row.to_station,
    departTime: hhmm(row.depart_time),
    arriveTime: hhmm(row.arrive_time),
    duration: row.duration,
    date: row.travel_date,
    mileage: row.mileage,
    stops: stops.map((s) => ({
      order: s.stop_order,
      station: s.station,
      arrive: s.arrive_text,
      depart: s.depart_text,
      stay: s.stay,
      day: 1
    })),
    seats: seats.map((s) => ({
      name: s.seat_name,
      price: s.price,
      remain: s.remain,
      code: s.seat_code
    }))
  });
}

/* ---------------- 订单列表 ---------------- */

async function getOrders(req, res) {
  const [tabs, industries, rows] = await Promise.all([
    content.getPageTabs('order'),
    model.getOrderBusinesses(),
    model.getAllOrders()
  ]);

  return ok(res, {
    sectionTitle: ORDER_TEXT.sectionTitle,
    tipText: ORDER_TEXT.tipText,
    tabs: tabs.map((t) => ({ id: t.id, name: t.name, icon: t.icon })),
    businesses: industries.map((b) => ({
      id: b.id, name: b.name, icon: b.icon, color: b.color
    })),
    moreText: ORDER_TEXT.moreText,
    orders: rows.map((row) => ({
      id: row.id,
      status: row.status,
      statusText: row.status_text,
      no: row.train_no,
      type: row.train_type,
      date: row.travel_date,
      weekday: row.weekday,
      fromStation: row.from_station,
      toStation: row.to_station,
      departTime: hhmm(row.depart_time),
      arriveTime: hhmm(row.arrive_time),
      seatName: row.seat_name,
      seatNo: row.seat_no,
      passenger: row.passenger,
      price: row.amount
    }))
  });
}

/* ---------------- 订单详情 ---------------- */

async function getOrderDetail(req, res) {
  const id = req.params.id;
  const row = await model.getOrderById(id);

  if (!row) {
    return res.status(404).json({ code: 404, msg: `订单 ${id} 不存在`, data: null });
  }

  const passengers = await model.getOrderPassengers(id);
  const ticketTotal = passengers.length
    ? passengers.reduce((sum, p) => sum + Number(p.price), 0)
    : Number(row.amount);

  return ok(res, {
    id: row.id,
    status: row.status,
    statusText: row.status_text,
    statusTip: row.status_tip || '',
    no: row.train_no,
    type: row.train_type,
    date: row.travel_date,
    weekday: row.weekday,
    fromStation: row.from_station,
    toStation: row.to_station,
    departTime: hhmm(row.depart_time),
    arriveTime: hhmm(row.arrive_time),
    duration: row.duration,
    passengers: passengers.map((p) => ({
      name: p.name,
      idType: p.id_type,
      idNo: p.id_no,
      ticketType: p.ticket_type,
      seatName: p.seat_name,
      seatNo: p.seat_no,
      price: p.price
    })),
    fees: {
      ticketTotal,
      insurance: 0,
      serviceFee: 0,
      total: ticketTotal
    },
    orderInfo: {
      orderNo: row.id,
      createdAt: row.created_at,
      payMethod: row.pay_method || '',
      payTime: row.pay_time || ''
    },
    actions: ORDER_ACTIONS[row.status] || ['查看详情']
  });
}

/* ---------------- 后台统计 ---------------- */

async function getAdminStats(req, res) {
  const [profile, stats, trains, orders] = await Promise.all([
    model.getAdminProfile(),
    model.getAdminStats(),
    model.getAdminTrains(),
    model.getAllOrders()
  ]);

  return ok(res, {
    admin: {
      name: profile ? profile.name : '',
      role: profile ? profile.role_name : '',
      lastLogin: profile ? profile.last_login : null
    },
    stats: stats.map((s) => ({
      id: s.id, label: s.label, value: s.value, unit: s.unit, trend: s.trend
    })),
    trains: trains.map((t) => ({
      no: t.no, route: t.route, departTime: t.depart_time,
      status: t.status, sold: t.sold, capacity: t.capacity
    })),
    orders: orders.map((o) => ({
      id: o.id, passenger: o.passenger, no: o.train_no,
      amount: o.amount, status: o.status_text
    }))
  });
}

/* ---------------- 乘车人 ---------------- */

async function getPassengers(req, res) {
  const rows = await model.getPassengers();

  return ok(res, {
    total: rows.length,
    list: rows.map((r) => ({
      id: r.id,
      name: r.name,
      idType: r.id_type,
      idNo: r.id_no,
      phone: r.phone || '',
      ticketType: r.ticket_type
    }))
  });
}

/* ---------------- 站内搜索 ---------------- */

async function search(req, res) {
  const rawKw = String(req.query.kw || '').trim();
  let type = String(req.query.type || 'all').trim().toLowerCase();

  if (!['all', 'train', 'news'].includes(type)) type = 'all';

  if (!rawKw) {
    return ok(res, { kw: '', type, total: 0, trains: [], news: [] });
  }

  /* 转义 LIKE 通配符，防止用户输入 % 捞出全表 */
  const escaped = rawKw
    .replace(/\\/g, '\\\\')
    .replace(/%/g, '\\%')
    .replace(/_/g, '\\_');
  const like = `%${escaped}%`;

  const trains = type === 'news' ? [] : await model.searchTrains(like);
  const news = type === 'train' ? [] : await model.searchNews(like);

  return ok(res, {
    kw: rawKw,
    type,
    total: trains.length + news.length,
    trains: trains.map((r) => ({
      no: r.no,
      type: r.type,
      fromStation: r.from_station,
      toStation: r.to_station,
      departTime: r.depart_time,
      arriveTime: r.arrive_time,
      duration: r.duration,
      travelDate: r.travel_date
    })),
    news: news.map((r) => ({
      id: r.id,
      title: r.title,
      summary: r.summary,
      date: r.publish_date,
      source: r.source,
      cover: r.cover
    }))
  });
}

module.exports = {
  getTrains, getTrainDetail, getOrders, getOrderDetail,
  getAdminStats, getPassengers, search
};
