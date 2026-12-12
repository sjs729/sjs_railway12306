/**
 * _shot_auth.js —— 先登录再截图并测量（CDP 版）
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-11 | 大模型：DeepSeek-V4.1-Flash
 *
 * 用法：node _shot_auth.js <url> <输出png> [宽] [高]
 *
 * 流程：
 *   1. 起 Edge 调试端口
 *   2. 打开登录页，通过 Runtime.evaluate 调接口拿验证码 + 从库读答案
 *   3. 调登录接口拿 token，写入 localStorage
 *   4. 跳到目标页截图，并测量元素位置
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const MiniWS = require('./_ws');

require('dotenv').config();
const db = require('./config/db');

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = 9334;
const BASE = 'http://127.0.0.1:8009';

const url = process.argv[2] || BASE + '/orders.html';
const outFile = process.argv[3] || path.join(__dirname, 'shot.png');
const width = Number(process.argv[4] || 390);
const height = Number(process.argv[5] || 900);

const profileDir = path.join(__dirname, '.edge-cdp-profile2');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function login() {
  const capRes = await fetch(BASE + '/api/captcha');
  const cap = await capRes.json();
  const capId = cap.data.id;

  const row = await db.queryOne('SELECT code FROM sjs_captchas WHERE id = ?', [capId]);

  const res = await fetch(BASE + '/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: 'sjsadmin', password: 'admin123456',
      captchaId: capId, captcha: row.code
    })
  });
  const json = await res.json();
  return json.data;
}

(async () => {
  const loginData = await login();
  console.log('登录成功，token 长度 =', loginData.token.length);

  const child = spawn(EDGE, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage',
    '--hide-scrollbars',
    '--remote-debugging-port=' + PORT,
    '--user-data-dir=' + profileDir,
    '--window-size=' + width + ',' + height,
    'about:blank'
  ], { detached: false, stdio: 'ignore' });

  let targets = null;
  for (let i = 0; i < 40; i += 1) {
    await sleep(500);
    try {
      const res = await fetch('http://127.0.0.1:' + PORT + '/json/list');
      targets = await res.json();
      if (targets && targets.length) break;
    } catch (e) { /* 等 */ }
  }

  if (!targets || !targets.length) {
    console.error('调试端口未就绪');
    child.kill();
    process.exit(1);
  }

  const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
  const ws = new MiniWS(pageTarget.webSocketDebuggerUrl);
  await ws.connect();

  let msgId = 0;
  const pending = new Map();
  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw); } catch (e) { return; }
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
  });

  function send(method, params) {
    msgId += 1;
    const id = msgId;
    return new Promise((resolve) => {
      pending.set(id, resolve);
      ws.send(JSON.stringify({ id, method, params: params || {} }));
    });
  }

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width, height, deviceScaleFactor: 2, mobile: true
  });

  /* 先到同源页面，才能写 localStorage */
  await send('Page.navigate', { url: BASE + '/login.html' });
  await sleep(1500);

  const inject = `(() => {
    localStorage.setItem('sjs_token', ${JSON.stringify(loginData.token)});
    localStorage.setItem('sjs_user', ${JSON.stringify(JSON.stringify(loginData.user))});
    return localStorage.getItem('sjs_token') ? 'ok' : 'fail';
  })()`;

  const wrote = await send('Runtime.evaluate', { expression: inject, returnByValue: true });
  console.log('写入登录态：', wrote.result && wrote.result.result && wrote.result.result.value);

  /* 再打开目标页 */
  await send('Page.navigate', { url });
  await sleep(4000);

  const shot = await send('Page.captureScreenshot', {
    format: 'png', captureBeyondViewport: true
  });

  if (!shot.result || !shot.result.data) {
    console.error('截图失败');
    ws.close(); child.kill();
    process.exit(1);
  }

  fs.writeFileSync(outFile, Buffer.from(shot.result.data, 'base64'));
  console.log('截图已保存：' + outFile + '  (' + fs.statSync(outFile).size + ' bytes)');

  /* 测量标签 */
  const expr = `(() => {
    const items = [...document.querySelectorAll('.sjs_order_tab')];
    const list = document.querySelector('.sjs_order_tabs_list');
    if (!items.length) return { error: '没找到 .sjs_order_tab，当前地址：' + location.href };
    const box = list.getBoundingClientRect();
    return {
      containerLeft: Math.round(box.left),
      containerWidth: Math.round(box.width),
      items: items.map((el, i) => {
        const r = el.getBoundingClientRect();
        const t = (el.innerText || '').trim().split('\\n').pop();
        return {
          i: i, text: t,
          left: Math.round(r.left), width: Math.round(r.width),
          center: Math.round(r.left + r.width / 2)
        };
      })
    };
  })()`;

  const measured = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
  const v = measured.result && measured.result.result && measured.result.result.value;

  if (v && v.items) {
    console.log('\n容器：left=' + v.containerLeft + '  width=' + v.containerWidth);
    console.log('序号  文字        左边界  宽度  中心');
    v.items.forEach((it) => {
      console.log('  ' + it.i + '   ' + String(it.text || '').padEnd(6) +
        '  ' + String(it.left).padStart(5) +
        '  ' + String(it.width).padStart(4) +
        '  ' + String(it.center).padStart(5));
    });

    const centers = v.items.map((x) => x.center);
    const gaps = [];
    for (let i = 1; i < centers.length; i += 1) gaps.push(centers[i] - centers[i - 1]);
    console.log('\n相邻间距：' + gaps.join(', '));
    console.log('间距最大差：' + (Math.max.apply(null, gaps) - Math.min.apply(null, gaps)) + ' px');
    console.log('左留白：' + (centers[0] - v.containerLeft) + ' px');
    console.log('右留白：' + ((v.containerLeft + v.containerWidth) - centers[centers.length - 1]) + ' px');
  } else {
    console.log('测量失败：', JSON.stringify(measured).slice(0, 400));
  }

  ws.close();
  child.kill();
  await sleep(500);
  process.exit(0);
})().catch((e) => {
  console.error('失败：', e.message);
  process.exit(1);
});
