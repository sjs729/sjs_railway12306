/* ==========================================================================
   common.js —— 全站公共交互
   项目：铁路12306 移动端模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-10-09　修改：2026-12-03

   包含：
   1. 底部导航当前项高亮
   2. 返回顶部按钮
   3. 轻提示 toast
   4. 通用格式化与 DOM 辅助函数
   ========================================================================== */

window.SjsUI = (function () {
  'use strict';

  /* ---------------- 通用工具 ---------------- */

  /**
   * 查询单个元素
   * @param {string} selector CSS 选择器
   * @param {Element|Document} [scope] 查询范围
   */
  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  /**
   * 查询多个元素并转为真数组
   */
  function $$(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  /** 金额格式化：428.5 -> '428.50' */
  function formatMoney(value) {
    return Number(value).toFixed(2);
  }

  /** 余票文案：0 张显示「无票」 */
  function formatRemain(count) {
    return count > 0 ? '余票 ' + count + ' 张' : '无票';
  }

  /** 简单的 HTML 转义，避免数据里的特殊字符破坏结构 */
  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, function (char) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[char];
    });
  }

  /* ---------------- 底部导航高亮 ---------------- */

  /**
   * 根据当前页面文件名，高亮底部导航对应的那一项。
   * 页面里每个导航项带 data-tab="index.html" 这类属性。
   */
  function highlightTabbar() {
    const file = window.location.pathname.split('/').pop() || 'index.html';

    $$('.sjs_tabbar_item').forEach(function (item) {
      const target = item.getAttribute('data-tab');
      item.classList.toggle('is_active', target === file);
    });
  }

  /* ---------------- 返回顶部 ---------------- */

  /**
   * 动态创建返回顶部按钮，并绑定滚动显示 / 隐藏逻辑。
   * 放在这里统一生张，避免在十个页面里重复写同样的结构。
   */
  function initBackTop() {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sjs_backtop';
    button.setAttribute('aria-label', '返回顶部');
    button.innerHTML =
      '<svg class="sjs_backtop_icon" viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="M12 19V5"/><path d="M5 12l7-7 7 7"/>' +
      '</svg>';
    document.body.appendChild(button);

    function toggle() {
      button.classList.toggle('is_show', window.scrollY > 240);
    }

    window.addEventListener('scroll', toggle, { passive: true });
    button.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    toggle();
  }

  /* ---------------- 轻提示 ---------------- */

  let toastTimer = null;

  /**
   * 显示一条轻提示
   * @param {string} message 提示文案
   * @param {number} [duration] 停留毫秒数
   */
  function toast(message, duration) {
    let box = $('.sjs_toast');

    if (!box) {
      box = document.createElement('div');
      box.className = 'sjs_toast';
      box.setAttribute('role', 'status');
      document.body.appendChild(box);
    }

    box.textContent = message;
    box.classList.add('is_show');

    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      box.classList.remove('is_show');
    }, duration || 1800);
  }

  /* ---------------- 骨架屏 ---------------- */

  /** 生成 n 行骨架屏占位 HTML */
  function skeleton(lines) {
    let html = '';
    for (let i = 0; i < (lines || 3); i += 1) {
      html += '<div class="sjs_skeleton sjs_skeleton_line"></div>';
    }
    return html;
  }

  /**
   * 渲染失败的兜底展示
   * @param {Element} container 目标容器
   * @param {string} message 错误文案
   */
  function renderError(container, message) {
    if (!container) return;
    container.innerHTML =
      '<div class="sjs_empty">' +
      '<svg class="sjs_empty_icon" viewBox="0 0 24 24" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="9"/><path d="M12 8v5"/><path d="M12 16h.01"/>' +
      '</svg>' +
      '<p>' + escapeHtml(message) + '</p>' +
      '</div>';
  }

  /* ---------------- 初始化 ---------------- */

  function init() {
    highlightTabbar();
    initBackTop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return {
    $: $,
    $$: $$,
    formatMoney: formatMoney,
    formatRemain: formatRemain,
    escapeHtml: escapeHtml,
    highlightTabbar: highlightTabbar,
    initBackTop: initBackTop,
    toast: toast,
    skeleton: skeleton,
    renderError: renderError
  };
})();
