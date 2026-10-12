/* ==========================================================================
   pages/settings.js —— 个人设置页脚本
   项目：铁路12306 移动端模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-10-08　修改：2026-12-03

   本页实现的 JavaScript 效果：
   1. 缓存大小的「计算 → 展示」流程（模拟异步读取）
   2. 清除缓存并更新展示值
   3. 开关项状态变化反馈
   ========================================================================== */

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
