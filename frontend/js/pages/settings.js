/**
 * pages/settings.js —— 个人设置页脚本
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 */
(function () {
  'use strict';

  var ui = window.SjsUI;

  /** 效果 1：模拟异步计算缓存大小 */
  function calcCacheSize() {
    var node = ui.$('#sjsSetCacheSize');
    if (!node) return;

    node.textContent = '计算中…';

    window.setTimeout(function () {
      node.textContent = (12 + Math.random() * 20).toFixed(1) + ' MB';
    }, 500);
  }

  /** 效果 2：清除缓存 */
  function initClearCache() {
    var button = ui.$('#sjsSetClear');
    var size = ui.$('#sjsSetCacheSize');
    if (!button || !size) return;

    button.addEventListener('click', function () {
      size.textContent = '清理中…';
      window.setTimeout(function () {
        size.textContent = '0.0 MB';
        ui.toast('缓存已清除');
      }, 400);
    });
  }

  /** 效果 3：开关项反馈 */
  function initSwitches() {
    var map = {
      '#sjsSetTripNotice': '行程通知',
      '#sjsSetPromo': '优惠活动通知'
    };

    Object.keys(map).forEach(function (selector) {
      var input = ui.$(selector);
      if (!input) return;

      input.addEventListener('change', function () {
        ui.toast(map[selector] + (input.checked ? '已开启' : '已关闭'));
      });
    });
  }

  function initDemoActions() {
    document.addEventListener('click', function (event) {
      var target = event.target.closest('[data-name]');
      if (!target) return;
      ui.toast(target.getAttribute('data-name') + '：演示页面，暂未接入');
    });

    var logout = ui.$('#sjsSetLogout');
    if (logout) {
      logout.addEventListener('click', function () {
        ui.toast('退出登录：演示页面，暂未接入');
      });
    }
  }

  calcCacheSize();
  initClearCache();
  initSwitches();
  initDemoActions();
})();
