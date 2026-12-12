/**
 * _shot.js —— 用 CDP 远程调试协议截图并测量元素位置
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-11 | 大模型：DeepSeek-V4.1-Flash
 *
 * 用法：node _shot.js <url> <输出png> [宽] [高]
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const MiniWS = require('./_ws');

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = 9333;

const url = process.argv[2] || 'http://127.0.0.1:8009/orders.html';
const outFile = process.argv[3] || path.join(__dirname, 'shot.png');
const width = Number(process.argv[4] || 390);
const height = Number(process.argv[5] || 900);

const profileDir = path.join(__dirname, '.edge-cdp-profile');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function httpJson(u) {
  const res = await fetch(u);
  return res.json();
}

(async () => {
  const child = spawn(EDGE, [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--disable-dev-shm-usage',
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
      targets = await httpJson('http://127.0.0.1:' + PORT + '/json/list');
      if (targets && targets.length) break;
    } catch (e) { /* 等端口 */ }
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

  await send('Page.navigate', { url });
  await sleep(4000);

  const shot = await send('Page.captureScreenshot', {
    format: 'png', captureBeyondViewport: true
  });

  if (!shot.result || !shot.result.data) {
    console.error('截图失败：', JSON.stringify(shot).slice(0, 400));
    ws.close(); child.kill();
    process.exit(1);
  }

  fs.writeFileSync(outFile, Buffer.from(shot.result.data, 'base64'));
  console.log('截图已保存：' + outFile + '  (' + fs.statSync(outFile).size + ' bytes)');

  const expr = `(() => {
    const items = [...document.querySelectorAll('.sjs_order_tab')];
    const list = document.querySelector('.sjs_order_tabs_list');
    if (!items.length) return { error: '没找到 .sjs_order_tab' };
    const box = list ? list.getBoundingClientRect() : null;
    return {
      containerWidth: box ? Math.round(box.width) : null,
      containerLeft: box ? Math.round(box.left) : null,
      items: items.map((el, i) => {
        const r = el.getBoundingClientRect();
        return {
          i: i,
          text: (el.innerText || '').trim().split('\\n').pop(),
          left: Math.round(r.left),
          width: Math.round(r.width),
          center: Math.round(r.left + r.width / 2)
        };
      })
    };
  })()`;

  const measured = await send('Runtime.evaluate', {
    expression: expr, returnByValue: true
  });

  const v = measured.result && measured.result.result && measured.result.result.value;

  if (v && v.items) {
    console.log('\n容器：left=' + v.containerLeft + '  width=' + v.containerWidth);
    console.log('序号  文字        左边界  宽度  中心');
    v.items.forEach((it) => {
      console.log('  ' + it.i + '   ' + String(it.text || '').padEnd(8) +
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
