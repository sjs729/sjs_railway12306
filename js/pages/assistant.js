/* ==========================================================================
   pages/assistant.js —— 行程助手页脚本（大模型能力调用）
   项目：铁路12306 移动端网站模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-12-03　修改：2026-12-03

   调用链路：
     本页 → /api/assistant（同源，由 server/sjs_server.py 提供）
           → 模型服务（密钥只在服务端，前端拿不到）

   本页实现的 JavaScript 效果：
   1. 打开页面先探测代理是否在线，并显示当前是「真实调用」还是「演示模式」
   2. 表单校验后提交，等待期间按钮禁用并显示加载文案
   3. 结果按行渲染，并标注本次回答的来源模式
   ========================================================================== */

(function () {
  'use strict';

  var ui = window.SjsUI;

  /*
     大模型接口与页面同源（都由 server/sjs_server.py 在 8009 端口提供），
     所以这里留空字符串，请求 /api/assistant 即可。
     若将来要单独部署代理，把这里改成完整地址即可。
  */
  var PROXY_BASE = '';

  var form = ui.$('#sjsAiForm');
  var submitBtn = ui.$('#sjsAiSubmit');
  var errorBox = ui.$('#sjsAiError');
  var resultCard = ui.$('#sjsAiResultCard');
  var resultBody = ui.$('#sjsAiResult');
  var resultMode = ui.$('#sjsAiResultMode');
  var resultMeta = ui.$('#sjsAiResultMeta');
  var modeTag = ui.$('#sjsAiMode');

  /* ---------------- 工具 ---------------- */

  function toISODate(date) {
    var m = String(date.getMonth() + 1).padStart(2, '0');
    var d = String(date.getDate()).padStart(2, '0');
    return date.getFullYear() + '-' + m + '-' + d;
  }

  function showError(message) {
    if (errorBox) errorBox.textContent = message || '';
  }

  /* ---------------- 探测代理 ---------------- */

  async function probeProxy() {
    try {
      var response = await fetch(PROXY_BASE + '/api/assistant/health', { cache: 'no-store' });
      if (!response.ok) throw new Error('代理未响应');

      var result = await response.json();
      var data = result.data || {};

      if (modeTag) {
        modeTag.textContent = data.mode === 'live' ? '真实调用' : '演示模式';
        modeTag.classList.toggle('is_live', data.mode === 'live');
      }

      return data;
    } catch (error) {
      if (modeTag) modeTag.textContent = '代理未启动';
      showError('未连接到本地代理，请先运行：python server/sjs_llm_proxy.py');
      return null;
    }
  }

  /* ---------------- 渲染结果 ---------------- */

  function renderResult(data) {
    if (resultCard) resultCard.hidden = false;

    if (resultMode) {
      resultMode.textContent = data.mode === 'live' ? '大模型生成' : '演示内容';
      resultMode.classList.toggle('is_live', data.mode === 'live');
    }

    /* 按行拆分渲染，空行跳过 */
    var lines = String(data.content || '').split('\n');

    if (resultBody) {
      resultBody.innerHTML = lines.map(function (line) {
        var text = line.trim();
        if (!text) return '';

        /* 以 · 或数字编号开头的是列表项，单独加样式 */
        var isItem = /^[·•\-\d]/.test(text);
        return '<p class="sjs_ai_line' + (isItem ? ' is_item' : '') + '">' +
               ui.escapeHtml(text) + '</p>';
      }).join('');
    }

    if (resultMeta) {
      resultMeta.textContent = '模型：' + (data.model || '—') +
        '　提示词：' + (data.prompt || '—');
    }
  }

  /* ---------------- 提交 ---------------- */

  async function onSubmit(event) {
    event.preventDefault();
    showError('');

    var fromInput = ui.$('#sjsAiFrom');
    var toInput = ui.$('#sjsAiTo');
    var dateInput = ui.$('#sjsAiDate');
    var noteInput = ui.$('#sjsAiNote');

    var from = fromInput ? fromInput.value.trim() : '';
    var to = toInput ? toInput.value.trim() : '';

    if (!from) {
      showError('请填写出发城市');
      return;
    }
    if (!to) {
      showError('请填写到达城市');
      return;
    }
    if (from === to) {
      showError('出发地与到达地不能相同');
      return;
    }

    var payload = {
      from: from,
      to: to,
      date: dateInput ? dateInput.value : '',
      note: noteInput ? noteInput.value.trim() : ''
    };

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = '正在生成建议…';
    }

    try {
      var response = await fetch(PROXY_BASE + '/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      var result = await response.json();

      if (result.code !== 0) {
        throw new Error(result.message || '生成失败');
      }

      renderResult(result.data);
      ui.toast(result.data.mode === 'live' ? '已获取大模型建议' : '已获取演示建议');
    } catch (error) {
      var message = error.message === 'Failed to fetch'
        ? '未连接到本地代理，请先运行：python server/sjs_llm_proxy.py'
        : error.message;
      showError(message);
      ui.toast(message);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = '获取出行建议';
      }
    }
  }

  /* ---------------- 启动 ---------------- */

  (function init() {
    /* 日期默认取明天，符合「出行」语境 */
    var dateInput = ui.$('#sjsAiDate');
    if (dateInput) {
      var tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      dateInput.value = toISODate(tomorrow);
    }

    if (form) form.addEventListener('submit', onSubmit);

    probeProxy();
  })();
})();
