/**
 * models/sjs_admin.model.js —— 后台三实体 CRUD 与仪表盘统计
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 三个实体：车次 sjs_trains、订单 sjs_orders、资讯 sjs_news
 * 每个都提供列表（搜索 + 分页）、新增、编辑、删除。
 */
'use strict';

const { query, queryOne, execute, transaction } = require('../config/db');
const dt = require('../utils/datetime');

const DEFAULT_PAGE_SIZE = 5;
const MAX_PAGE_SIZE = 50;

/* ---------------- 分页与关键词工具 ---------------- */

function readPaging(params) {
  let page = parseInt(params.page, 10);
  let size = parseInt(params.size, 10);

  if (!Number.isFinite(page) || page < 1) page = 1;
  if (!Number.isFinite(size) || size < 1) size = DEFAULT_PAGE_SIZE;
  size = Math.min(size, MAX_PAGE_SIZE);

  return { page, size, offset: (page - 1) * size };
}

/** 转义 LIKE 通配符，防止用户输入 % 把全表捞出 */
function readKeyword(params) {
  const raw = String(params.kw || '').trim();
  const escaped = raw
    .replace(/\\/g, '\\\\')
    .replace(/%/g, '\\%')
    .replace(/_/g, '\\_');
  return { raw, escaped };
}

function pagedResult(list, total, page, size) {
  return {
    list,
    total,
    page,
    size,
    pages: size ? Math.ceil(total / size) : 0
  };
}

/* ==================================================================
   一、车次管理
   ================================================================== */

function trainRow(row) {
  return {
    no: row.no,
    type: row.type,
    fromStation: row.from_station,
    toStation: row.to_station,
    departTime: dt.hhmm(row.depart_time),
    arriveTime: dt.hhmm(row.arrive_time),
    duration: row.duration,
    travelDate: row.travel_date
  };
}

async function listTrains(params) {
  const { page, size, offset } = readPaging(params);
  const { escaped } = readKeyword(params);

  let where = '';
  let args = [];

  if (escaped) {
    where = ' WHERE no LIKE ? OR from_station LIKE ? OR to_station LIKE ? OR type LIKE ?';
    const like = `%${escaped}%`;
    args = [like, like, like, like];
  }

  const countRow = await queryOne(`SELECT COUNT(*) AS n FROM sjs_trains${where}`, args);
  const total = countRow ? countRow.n : 0;

  const rows = await query(
    `SELECT * FROM sjs_trains${where} ORDER BY depart_time LIMIT ? OFFSET ?`,
    [...args, size, offset]
  );

  return pagedResult(rows.map(trainRow), total, page, size);
}

async function createTrain(payload) {
  const no = String(payload.no || '').trim().toUpperCase();
  if (!no) throw new Error('车次号不能为空');

  const exists = await queryOne('SELECT no FROM sjs_trains WHERE no = ?', [no]);
  if (exists) throw new Error(`车次号 ${no} 已存在`);

  await execute(
    'INSERT INTO sjs_trains (no, type, from_station, to_station, depart_time, ' +
    'arrive_time, duration, duration_min, mileage, travel_date, badge, from_tag, to_tag) ' +
    'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      no,
      payload.type || '高铁',
      payload.fromStation || '',
      payload.toStation || '',
      payload.departTime || '00:00',
      payload.arriveTime || '00:00',
      payload.duration || '',
      Number(payload.durationMin) || 0,
      Number(payload.mileage) || 0,
      payload.travelDate || dt.today(),
      payload.badge || null,
      payload.fromTag || null,
      payload.toTag || null
    ]
  );

  return { no };
}

async function updateTrain(no, payload) {
  const exists = await queryOne('SELECT no FROM sjs_trains WHERE no = ?', [no]);
  if (!exists) {
    const error = new Error(`车次 ${no} 不存在`);
    error.notFound = true;
    throw error;
  }

  const mapping = [
    ['type', 'type'],
    ['fromStation', 'from_station'],
    ['toStation', 'to_station'],
    ['departTime', 'depart_time'],
    ['arriveTime', 'arrive_time'],
    ['duration', 'duration'],
    ['travelDate', 'travel_date']
  ];

  const fields = [];
  const args = [];

  for (const [key, column] of mapping) {
    if (key in payload) {
      fields.push(`${column} = ?`);
      args.push(payload[key]);
    }
  }

  if (!fields.length) throw new Error('没有可更新的字段');

  args.push(no);
  await execute(`UPDATE sjs_trains SET ${fields.join(', ')} WHERE no = ?`, args);

  return { no };
}

async function deleteTrain(no) {
  const exists = await queryOne('SELECT no FROM sjs_trains WHERE no = ?', [no]);
  if (!exists) {
    const error = new Error(`车次 ${no} 不存在`);
    error.notFound = true;
    throw error;
  }

  await transaction(async (conn) => {
    await conn.execute('DELETE FROM sjs_train_seats WHERE train_no = ?', [no]);
    await conn.execute('DELETE FROM sjs_train_stops WHERE train_no = ?', [no]);
    await conn.execute('DELETE FROM sjs_trains WHERE no = ?', [no]);
  });

  return { no };
}

/* ==================================================================
   二、订单管理
   ================================================================== */

function orderRow(row) {
  return {
    id: row.id,
    status: row.status,
    statusText: row.status_text,
    trainNo: row.train_no,
    travelDate: row.travel_date,
    fromStation: row.from_station,
    toStation: row.to_station,
    passenger: row.passenger,
    seatName: row.seat_name,
    amount: row.amount
  };
}

async function listOrders(params) {
  const { page, size, offset } = readPaging(params);
  const { escaped } = readKeyword(params);

  let where = '';
  let args = [];

  if (escaped) {
    where = ' WHERE id LIKE ? OR passenger LIKE ? OR train_no LIKE ? OR status_text LIKE ?';
    const like = `%${escaped}%`;
    args = [like, like, like, like];
  }

  const countRow = await queryOne(`SELECT COUNT(*) AS n FROM sjs_orders${where}`, args);
  const total = countRow ? countRow.n : 0;

  const rows = await query(
    `SELECT * FROM sjs_orders${where} ORDER BY travel_date DESC, depart_time LIMIT ? OFFSET ?`,
    [...args, size, offset]
  );

  return pagedResult(rows.map(orderRow), total, page, size);
}

async function createOrder(payload) {
  let orderId = String(payload.id || '').trim();
  if (!orderId) {
    const now = new Date();
    const stamp = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0'),
      String(now.getHours()).padStart(2, '0'),
      String(now.getMinutes()).padStart(2, '0'),
      String(now.getSeconds()).padStart(2, '0')
    ].join('');
    orderId = `E${stamp}`;
  }

  const exists = await queryOne('SELECT id FROM sjs_orders WHERE id = ?', [orderId]);
  if (exists) throw new Error(`订单号 ${orderId} 已存在`);

  const travelDate = payload.travelDate || dt.today();
  const weekNames = ['一', '二', '三', '四', '五', '六', '日'];
  const weekday = `周${weekNames[(new Date(`${travelDate}T00:00:00`).getDay() + 6) % 7]}`;

  await execute(
    'INSERT INTO sjs_orders (id, status, status_text, train_no, train_type, ' +
    'travel_date, weekday, from_station, to_station, depart_time, arrive_time, ' +
    'duration, passenger, seat_name, seat_no, amount, status_tip, created_at) ' +
    'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      orderId,
      payload.status || 'unpaid',
      payload.statusText || '待支付',
      payload.trainNo || '',
      payload.trainType || '高铁',
      travelDate,
      weekday,
      payload.fromStation || '',
      payload.toStation || '',
      payload.departTime || '00:00',
      payload.arriveTime || '00:00',
      payload.duration || '',
      payload.passenger || '',
      payload.seatName || '',
      payload.seatNo || '',
      Number(payload.amount) || 0,
      payload.statusTip || null,
      dt.now()
    ]
  );

  return { id: orderId };
}

async function updateOrder(id, payload) {
  const exists = await queryOne('SELECT id FROM sjs_orders WHERE id = ?', [id]);
  if (!exists) {
    const error = new Error(`订单 ${id} 不存在`);
    error.notFound = true;
    throw error;
  }

  const mapping = [
    ['status', 'status'],
    ['statusText', 'status_text'],
    ['trainNo', 'train_no'],
    ['travelDate', 'travel_date'],
    ['fromStation', 'from_station'],
    ['toStation', 'to_station'],
    ['passenger', 'passenger'],
    ['seatName', 'seat_name'],
    ['amount', 'amount'],
    ['statusTip', 'status_tip']
  ];

  const fields = [];
  const args = [];

  for (const [key, column] of mapping) {
    if (key in payload) {
      fields.push(`${column} = ?`);
      args.push(payload[key]);
    }
  }

  if (!fields.length) throw new Error('没有可更新的字段');

  args.push(id);
  await execute(`UPDATE sjs_orders SET ${fields.join(', ')} WHERE id = ?`, args);

  return { id };
}

async function deleteOrder(id) {
  const exists = await queryOne('SELECT id FROM sjs_orders WHERE id = ?', [id]);
  if (!exists) {
    const error = new Error(`订单 ${id} 不存在`);
    error.notFound = true;
    throw error;
  }

  await transaction(async (conn) => {
    await conn.execute('DELETE FROM sjs_order_passengers WHERE order_id = ?', [id]);
    await conn.execute('DELETE FROM sjs_orders WHERE id = ?', [id]);
  });

  return { id };
}

/* ==================================================================
   三、公告资讯管理
   ================================================================== */

function newsRow(row) {
  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    date: row.publish_date,
    source: row.source,
    cover: row.cover
  };
}

async function listNews(params) {
  const { page, size, offset } = readPaging(params);
  const { escaped } = readKeyword(params);

  let where = '';
  let args = [];

  if (escaped) {
    where = ' WHERE id LIKE ? OR title LIKE ? OR summary LIKE ?';
    const like = `%${escaped}%`;
    args = [like, like, like];
  }

  const countRow = await queryOne(`SELECT COUNT(*) AS n FROM sjs_news${where}`, args);
  const total = countRow ? countRow.n : 0;

  const rows = await query(
    `SELECT * FROM sjs_news${where} ORDER BY sort_order, publish_date DESC LIMIT ? OFFSET ?`,
    [...args, size, offset]
  );

  return pagedResult(rows.map(newsRow), total, page, size);
}

async function createNews(payload) {
  let newsId = String(payload.id || '').trim();

  if (!newsId) {
    // 现有编号形如 n1 / n2，取最大数字 +1；不能直接 CAST，否则恒为 1
    const rows = await query("SELECT id FROM sjs_news WHERE id REGEXP '^n[0-9]+$'");
    const numbers = rows
      .map((row) => parseInt(String(row.id).slice(1), 10))
      .filter((n) => Number.isFinite(n));
    newsId = `n${(numbers.length ? Math.max(...numbers) : 0) + 1}`;
  }

  const exists = await queryOne('SELECT id FROM sjs_news WHERE id = ?', [newsId]);
  if (exists) throw new Error(`资讯编号 ${newsId} 已存在`);

  await transaction(async (conn) => {
    await conn.execute(
      'INSERT INTO sjs_news (id, title, summary, publish_date, source, cover, sort_order) ' +
      'VALUES (?, ?, ?, ?, ?, ?, ?)',
      [
        newsId,
        payload.title || '',
        payload.summary || '',
        payload.date || dt.today(),
        payload.source || '铁路12306',
        payload.cover || './images/news/news-01.svg',
        Number(payload.sortOrder) || 0
      ]
    );

    const paragraphs = payload.content || [];
    for (let i = 0; i < paragraphs.length; i += 1) {
      await conn.execute(
        'INSERT INTO sjs_news_paragraphs (news_id, para_no, content) VALUES (?, ?, ?)',
        [newsId, i + 1, paragraphs[i]]
      );
    }
  });

  return { id: newsId };
}

async function updateNews(id, payload) {
  const exists = await queryOne('SELECT id FROM sjs_news WHERE id = ?', [id]);
  if (!exists) {
    const error = new Error(`资讯 ${id} 不存在`);
    error.notFound = true;
    throw error;
  }

  const mapping = [
    ['title', 'title'],
    ['summary', 'summary'],
    ['date', 'publish_date'],
    ['source', 'source'],
    ['cover', 'cover'],
    ['sortOrder', 'sort_order']
  ];

  await transaction(async (conn) => {
    const fields = [];
    const args = [];

    for (const [key, column] of mapping) {
      if (key in payload) {
        fields.push(`${column} = ?`);
        args.push(payload[key]);
      }
    }

    if (fields.length) {
      args.push(id);
      await conn.execute(`UPDATE sjs_news SET ${fields.join(', ')} WHERE id = ?`, args);
    }

    if ('content' in payload) {
      await conn.execute('DELETE FROM sjs_news_paragraphs WHERE news_id = ?', [id]);
      const paragraphs = payload.content || [];
      for (let i = 0; i < paragraphs.length; i += 1) {
        await conn.execute(
          'INSERT INTO sjs_news_paragraphs (news_id, para_no, content) VALUES (?, ?, ?)',
          [id, i + 1, paragraphs[i]]
        );
      }
    }
  });

  return { id };
}

async function deleteNews(id) {
  const exists = await queryOne('SELECT id FROM sjs_news WHERE id = ?', [id]);
  if (!exists) {
    const error = new Error(`资讯 ${id} 不存在`);
    error.notFound = true;
    throw error;
  }

  await transaction(async (conn) => {
    await conn.execute('DELETE FROM sjs_news_paragraphs WHERE news_id = ?', [id]);
    await conn.execute('DELETE FROM sjs_news WHERE id = ?', [id]);
  });

  return { id };
}

/* ==================================================================
   四、仪表盘统计
   ================================================================== */

async function dashboard() {
  const trains = await query(
    'SELECT no, sold, capacity FROM sjs_admin_trains ORDER BY depart_time LIMIT 8'
  );

  const orderStatus = await query(
    'SELECT status_text, COUNT(*) AS n FROM sjs_orders GROUP BY status_text ORDER BY n DESC'
  );

  const recent = await query(
    'SELECT DATE(created_at) AS d, COUNT(*) AS n FROM sjs_orders ' +
    'GROUP BY DATE(created_at) ORDER BY d DESC LIMIT 7'
  );

  const orderTotalRow = await queryOne('SELECT COUNT(*) AS n FROM sjs_orders');
  const amountRow = await queryOne('SELECT IFNULL(SUM(amount), 0) AS s FROM sjs_orders');
  const trainTotalRow = await queryOne('SELECT COUNT(*) AS n FROM sjs_trains');
  const cityTotalRow = await queryOne('SELECT COUNT(*) AS n FROM sjs_cities');

  return {
    trains: trains.map((t) => ({
      no: t.no,
      sold: t.sold,
      capacity: t.capacity,
      rate: t.capacity ? Math.round((t.sold * 1000) / t.capacity) / 10 : 0
    })),
    orderStatus: orderStatus.map((o) => ({ name: o.status_text, value: o.n })),
    recentOrders: recent
      .slice()
      .reverse()
      .map((r) => ({ date: String(r.d), count: r.n })),
    summary: {
      orderTotal: orderTotalRow ? orderTotalRow.n : 0,
      amountTotal: amountRow ? Number(amountRow.s) : 0,
      trainTotal: trainTotalRow ? trainTotalRow.n : 0,
      cityTotal: cityTotalRow ? cityTotalRow.n : 0
    }
  };
}

module.exports = {
  listTrains, createTrain, updateTrain, deleteTrain,
  listOrders, createOrder, updateOrder, deleteOrder,
  listNews, createNews, updateNews, deleteNews,
  dashboard
};
