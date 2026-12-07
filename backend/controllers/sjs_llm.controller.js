/**
 * controllers/sjs_llm.controller.js —— 大模型行程助手
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 设计说明：
 *   密钥只存在于服务端（.env 的 SJS_LLM_KEY 或 backend/.sjs_llm_key），
 *   前端永远拿不到。未配置密钥时返回明确标注的演示内容，页面可正常演示。
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { ok, BizError } = require('../utils/response');

const KEY_FILE = path.join(__dirname, '..', '.sjs_llm_key');
const ENDPOINT = process.env.SJS_LLM_ENDPOINT || 'https://api.deepseek.com/chat/completions';
const MODEL = process.env.SJS_LLM_MODEL || 'deepseek-flash';

const SYSTEM_PROMPT = [
  '你是铁路12306App里的行程助手，服务对象是中国铁路旅客。',
  '用户会给出出发城市、到达城市和出行日期，请你给出：',
  '1) 推荐的乘车方案（优先高铁，给出大致车次类型与历时）；',
  '2) 2-3 条实用出行提示（如提前到站时间、换乘注意、季节天气）。',
  '要求：中文回答，控制在 200 字以内，分点列出，不要编造具体车次号和票价。'
].join('');

/** 密钥优先读环境变量，其次读本地密钥文件 */
function readKey() {
  const fromEnv = String(process.env.SJS_LLM_KEY || '').trim();
  if (fromEnv) return fromEnv;

  try {
    if (fs.existsSync(KEY_FILE)) {
      return fs.readFileSync(KEY_FILE, 'utf8').trim();
    }
  } catch (error) {
    console.warn('[大模型] 读取密钥文件失败：', error.message);
  }
  return '';
}

function buildUserPrompt(payload) {
  const origin = String(payload.from || '').trim();
  const destination = String(payload.to || '').trim();
  const travelDate = String(payload.date || '').trim();
  const note = String(payload.note || '').trim();

  const parts = [`我想从${origin}坐火车去${destination}`];
  if (travelDate) parts.push(`出行日期是 ${travelDate}`);
  if (note) parts.push(`补充说明：${note}`);

  return `${parts.join('，')}。请给出建议。`;
}

/** 未配置密钥时的演示内容，明确标注非模型生成 */
function demoAnswer(payload) {
  const origin = String(payload.from || '出发地').trim();
  const destination = String(payload.to || '目的地').trim();
  const travelDate = String(payload.date || '所选日期').trim();

  return [
    '【演示模式】当前未配置大模型密钥，以下为内置示例，非模型生成。',
    `· 方案：${origin} → ${destination}，${travelDate} 出行建议优先选择高铁，` +
      '白天车次较多，平均历时约 4-6 小时。',
    '· 提示：建议提前 30 分钟到站，进站后先过安检再找检票口。',
    '· 提示：节假日票源紧张，可提前 15 天在预售期内购票。',
    '如需查看真实模型回答，请在 backend/.env 写入 SJS_LLM_KEY 后重启服务。'
  ].join('\n');
}

/** 真正请求模型服务 */
async function callModel(key, userPrompt) {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.7,
      max_tokens: 600
    })
  });

  const result = await response.json();

  if (!response.ok) {
    const detail = result && result.error ? result.error.message : JSON.stringify(result).slice(0, 200);
    throw new BizError(`模型服务返回 ${response.status}：${detail}`);
  }

  const choices = result.choices || [];
  if (!choices.length) throw new BizError('模型服务返回内容为空');

  return String((choices[0].message || {}).content || '').trim();
}

/** 健康检查：告诉前端当前是真实调用还是演示模式 */
function health(req, res) {
  return ok(res, {
    status: 'ok',
    mode: readKey() ? 'live' : 'demo',
    model: MODEL
  });
}

/** 生成行程建议 */
async function ask(req, res) {
  const origin = String(req.body.from || '').trim();
  const destination = String(req.body.to || '').trim();

  if (!origin) throw new BizError('请填写出发城市');
  if (!destination) throw new BizError('请填写到达城市');

  const userPrompt = buildUserPrompt(req.body);
  const key = readKey();

  if (!key) {
    return ok(res, {
      mode: 'demo',
      model: MODEL,
      prompt: userPrompt,
      content: demoAnswer(req.body)
    });
  }

  const content = await callModel(key, userPrompt);

  return ok(res, {
    mode: 'live',
    model: MODEL,
    prompt: userPrompt,
    content
  });
}

module.exports = { health, ask };
