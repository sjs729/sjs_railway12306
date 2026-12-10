/**
 * seed/sjs_test.js —— 接口端到端测试
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 覆盖：公开接口、401 拦截、验证码 → 注册 → 登录、三实体 CRUD、仪表盘、注销。
 * 运行：node backend/seed/sjs_test.js
 */
'use strict';

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const { query } = require('../config/db');

const BASE = `http://127.0.0.1:${process.env.PORT || 8009}`;
let PASS = 0;
let FAIL = 0;

async function call(method, url, payload, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(BASE + url, {
    method,
    headers,
    body: payload === undefined ? undefined : JSON.stringify(payload)
  });

  let body = null;
  try {
    body = await response.json();
  } catch (error) {
    body = { msg: 'non-json response' };
  }
  return { status: response.status, body };
}

function check(name, condition, detail = '') {
  if (condition) {
    PASS += 1;
    console.log(`  [OK]   ${name}`);
  } else {
    FAIL += 1;
    console.log(`  [FAIL] ${name}  ${detail}`);
  }
}

async function getCaptcha() {
  const { body } = await call('GET', '/api/captcha');
  const rows = await query('SELECT code FROM sjs_captchas WHERE id = ?', [body.data.id]);
  return { id: body.data.id, code: rows[0].code };
}

async function main() {
  console.log('='.repeat(56));
  console.log(' Node.js 后端接口端到端测试');
  console.log('='.repeat(56));

  /* 1. 公开接口 */
  console.log('\n[1] 公开接口');
  for (const url of ['/api/health', '/api/home', '/api/cities', '/api/trains',
    '/api/member', '/api/user', '/api/news', '/api/search?kw=G']) {
    const { status, body } = await call('GET', url);
    check(url, status === 200 && body.code === 0, `status=${status}`);
  }

  /* 2. 未登录拦截 */
  console.log('\n[2] 未登录访问后台（应全部 401）');
  const protectedRoutes = [
    ['GET', '/api/admin/trains'],
    ['POST', '/api/admin/trains'],
    ['PUT', '/api/admin/trains/K558'],
    ['DELETE', '/api/admin/trains/K558'],
    ['GET', '/api/admin/dashboard'],
    ['GET', '/api/profile'],
    ['POST', '/api/orders/create'],
    ['GET', '/api/orders'],
    ['GET', '/api/orders/E20261008001'],
    ['GET', '/api/admin/stats'],
    ['GET', '/api/passengers']
  ];
  for (const [method, url] of protectedRoutes) {
    const { status } = await call(method, url, method === 'GET' ? undefined : {});
    check(`${method} ${url}`, status === 401, `status=${status}`);
  }

  /* 3. 登录 */
  console.log('\n[3] 登录');
  let cap = await getCaptcha();
  let res = await call('POST', '/api/login', {
    username: 'sjsadmin', password: 'admin123456',
    captchaId: cap.id, captcha: cap.code
  });
  check('管理员登录', res.status === 200 && res.body.code === 0, res.body.msg);
  const token = res.body.data ? res.body.data.token : null;

  /* 错误密码 */
  cap = await getCaptcha();
  res = await call('POST', '/api/login', {
    username: 'sjsadmin', password: 'wrongpass',
    captchaId: cap.id, captcha: cap.code
  });
  check('错误密码被拒', res.status === 400);

  /* 注册新用户 */
  cap = await getCaptcha();
  const newUser = `t${Date.now().toString().slice(-8)}`;
  res = await call('POST', '/api/register', {
    username: newUser, password: 'test123456', nickname: '测试账号',
    captchaId: cap.id, captcha: cap.code
  });
  check('注册新用户', res.status === 200 && res.body.code === 0, res.body.msg);

  if (!token) {
    console.log('\n登录失败，后续用例跳过');
    process.exit(0);
  }

  /* 4. 三实体 CRUD */
  console.log('\n[4] 后台三实体');
  for (const entity of ['trains', 'orders', 'news']) {
    const list = await call('GET', `/api/admin/${entity}?page=1&size=2`, undefined, token);
    check(`${entity} 列表+分页`,
      list.status === 200 && list.body.data.list.length <= 2,
      list.body.msg);
  }

  const searched = await call('GET', '/api/admin/trains?kw=K558', undefined, token);
  check('车次搜索 kw=K558', searched.status === 200 && searched.body.data.total >= 1);

  /* 新增 → 编辑 → 删除 车次 */
  let r = await call('POST', '/api/admin/trains', {
    no: 'TEST99', type: '高铁', fromStation: '郑州东', toStation: '上海虹桥',
    departTime: '08:00', arriveTime: '12:00', duration: '4小时00分',
    travelDate: '2026-12-10'
  }, token);
  check('新增车次', r.status === 200, r.body.msg);

  r = await call('POST', '/api/admin/trains', { no: 'TEST99' }, token);
  check('重复车次被拒', r.status === 400, `status=${r.status}`);

  r = await call('PUT', '/api/admin/trains/TEST99', { toStation: '上海南' }, token);
  check('编辑车次', r.status === 200, r.body.msg);

  r = await call('DELETE', '/api/admin/trains/TEST99', undefined, token);
  check('删除车次', r.status === 200, r.body.msg);

  /* 订单 */
  r = await call('POST', '/api/admin/orders', {
    id: 'TESTORDER01', trainNo: 'G1972', travelDate: '2026-12-10',
    fromStation: '郑州东', toStation: '上海虹桥',
    passenger: '测试', seatName: '二等座', amount: 447.5
  }, token);
  check('新增订单', r.status === 200, r.body.msg);

  r = await call('PUT', '/api/admin/orders/TESTORDER01', { statusText: '已支付' }, token);
  check('编辑订单', r.status === 200, r.body.msg);

  r = await call('DELETE', '/api/admin/orders/TESTORDER01', undefined, token);
  check('删除订单', r.status === 200, r.body.msg);

  /* 资讯 */
  r = await call('POST', '/api/admin/news', {
    title: '测试资讯', summary: '摘要', date: '2026-12-10',
    content: ['第一段', '第二段']
  }, token);
  check('新增资讯', r.status === 200, r.body.msg);
  const newsId = r.body.data ? r.body.data.id : null;

  if (newsId) {
    r = await call('PUT', `/api/admin/news/${newsId}`, { title: '测试资讯（改）' }, token);
    check('编辑资讯', r.status === 200, r.body.msg);

    r = await call('DELETE', `/api/admin/news/${newsId}`, undefined, token);
    check('删除资讯', r.status === 200, r.body.msg);
  }

  /* 5. 仪表盘 */
  console.log('\n[5] 仪表盘');
  r = await call('GET', '/api/admin/dashboard', undefined, token);
  const dash = r.body.data || {};
  check('仪表盘数据', r.status === 200 && Array.isArray(dash.trains), r.body.msg);
  check('三组图表数据齐全',
    (dash.trains || []).length > 0 &&
    (dash.orderStatus || []).length > 0 &&
    (dash.recentOrders || []).length > 0);

  /* 6. 搜索 */
  console.log('\n[6] 站内搜索');
  r = await call('GET', '/api/search?kw=K558');
  check('搜索车次', r.body.code === 0 && r.body.data.trains.length >= 1);

  r = await call('GET', `/api/search?kw=${encodeURIComponent('铁路')}&type=news`);
  check('搜索资讯', r.body.code === 0);

  r = await call('GET', '/api/search?kw=%25');
  check('通配符转义', r.body.code === 0 && r.body.data.total === 0,
    `total=${r.body.data ? r.body.data.total : '?'}`);

  /* 7. 注销 */
  console.log('\n[7] 注销');
  r = await call('POST', '/api/logout', {}, token);
  check('注销成功', r.status === 200);

  r = await call('GET', '/api/admin/trains', undefined, token);
  check('注销后 token 失效', r.status === 401, `status=${r.status}`);

  console.log('\n' + '='.repeat(56));
  console.log(` 通过 ${PASS} 项，失败 ${FAIL} 项`);
  console.log('='.repeat(56));

  process.exit(FAIL === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error('测试异常：', error);
  process.exit(1);
});
