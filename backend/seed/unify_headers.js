/**
 * unify_headers.js —— 统一全部文件头注释为规定格式
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 规定格式（每行独立，便于脚本识别）：
 *   姓名：sjs | 学号：24001011009 | 时间：yyyy-mm-dd | 大模型：DeepSeek-V4.1-Flash
 *
 * 处理范围：backend 与 frontend 下的 js / css / html 文件
 */
'use strict';

const fs = require('fs');
const path = require('path');

/* 本文件位于 backend/seed/，项目根需上跳两级 */
const ROOT = path.join(__dirname, '..', '..');
const STAMP = '姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash';

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

/** 生成各类文件的规定头注释 */
function buildHeader(ext, relPath, originalBody) {
  if (ext === '.js') {
    /* 保留原有第一行的一句话说明（形如「xxx.js —— 说明」） */
    const first = originalBody.split('\n').find((line) => line.includes('——')) || '';
    const title = first.trim().replace(/^[\s*/\-]+/, '').replace(/\s*\*\/$/, '').trim();
    const name = title || `${path.basename(relPath)} —— 说明`;

    return `/**\n * ${name}\n * ${STAMP}\n */\n`;
  }

  if (ext === '.css') {
    return `/* ==========================================================================\n   ${path.basename(relPath)} —— 样式文件\n   ${STAMP}\n   ========================================================================== */\n`;
  }

  if (ext === '.html') {
    return `<!-- 高级网页设计I · ${STAMP} -->\n`;
  }

  return '';
}

/** 去掉已有的头部注释块（JS 与 CSS 的块注释，HTML 里含学号的那行） */
function stripOldHeader(ext, text) {
  if (ext === '.js' || ext === '.css') {
    /* 只要文件开头就是注释块，就整体去掉 */
    const trimmed = text.replace(/^\s+/, '');
    if (trimmed.startsWith('/*')) {
      const end = trimmed.indexOf('*/');
      if (end !== -1) {
        return trimmed.slice(end + 2).replace(/^\s*\n/, '');
      }
    }
    return text;
  }

  if (ext === '.html') {
    /* HTML 的旧注释在 <head> 内部，含学号或「高级网页设计I」的行整行摘掉 */
    return text
      .replace(/^.*<!--[^>]*(学号|高级网页设计I)[^>]*-->\s*\n/gm, '');
  }

  return text;
}

function processFile(file) {
  const ext = path.extname(file);
  if (!['.js', '.css', '.html'].includes(ext)) return false;

  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  let text = fs.readFileSync(file, 'utf8');

  if (text.includes('姓名：sjs | 学号：24001011009')) return false;

  const body = stripOldHeader(ext, text);
  const header = buildHeader(ext, rel, text);

  if (ext === '.html') {
    /* HTML 头注释插在 <head> 之后、<meta charset> 之前更自然，这里插在 charset 后一行 */
    const marker = '<meta charset="UTF-8">';
    if (body.includes(marker)) {
      text = body.replace(marker, `${marker}\n  ${header.trim()}`);
    } else {
      text = header + body;
    }
  } else {
    text = header + body;
  }

  fs.writeFileSync(file, text, 'utf8');
  return true;
}

/* ---------------- 执行 ---------------- */

const targets = [
  ...walk(path.join(ROOT, 'backend')).filter((f) => f.endsWith('.js')
    && !f.includes('node_modules')),
  ...walk(path.join(ROOT, 'frontend')).filter((f) => ['.js', '.css', '.html'].includes(path.extname(f)))
];

let changed = 0;
let skipped = 0;

for (const file of targets) {
  try {
    if (processFile(file)) changed += 1;
    else skipped += 1;
  } catch (error) {
    console.error(`  失败 ${path.relative(ROOT, file)}：${error.message}`);
  }
}

console.log('='.repeat(52));
console.log(`已更新 ${changed} 个文件，跳过 ${skipped} 个`);
