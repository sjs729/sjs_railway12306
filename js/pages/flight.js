/* ==========================================================================
   pages/flight.js —— 机票·空铁联运页脚本
   项目：铁路12306 移动端模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-10-08　修改：2026-12-03

   本页实现的 JavaScript 效果：
   1. 出发地 / 目的地选择（复用全国站点选择器组件）
   2. 出发地与目的地一键互换（带旋转动画）
   3. 日期选择（复用日历组件，含「今天 / 明天 / 后天」文案）
   4. 历史记录一键回填与清除
   5. 日期随选择实时更新
   ========================================================================== */

(function () {
  'use strict';

  var ui = window.SjsUI;

  var WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  var DAY_MS = 86400000;

  var currentDate = '';

  /* ---------------- 日期工具 ---------------- */

  function toISO(date) {
    var m = String(date.getMonth() + 1).padStart(2, '0');
    var d = String(date.getDate()).padStart(2, '0');
    return date.getFullYear() + '-' + m + '-' + d;
  }

  function fromISO(iso) {
    var p = String(iso).split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }

  function startOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  /** 相对今天描述：今天 / 明天 / 后天 / 周X */
  function describe(iso) {
    var target = startOfDay(fromISO(iso));
    var diff = Math.round((target - startOfDay(new Date())) / DAY_MS);
    if (diff === 0) return '今天';
    if (diff === 1) return '明天';
    if (diff === 2) return '后天';
    return WEEK[target.getDay()];
  }

  function renderDate() {
    var main = ui.$('#sjsFlDateText');
    var week = ui.$('#sjsFlDateWeek');
    var date = fromISO(currentDate);
    if (main) main.textContent = (date.getMonth() + 1) + '月' + date.getDate() + '日';
    if (week) week.textContent = describe(currentDate);
  }

  /* ---------------- 出发地 / 目的地 ---------------- */

  function bindCity(buttonId, labelId, title) {
    var button = ui.$(buttonId);
    var label = ui.$(labelId);
    if (!button || !label) return;

    button.addEventListener('click', function () {
      window.SjsCityPicker.open({
        title: title,
        current: label.textContent.trim(),
        onSelect: function (name) {
          label.textContent = name;
        }
      });
    });
  }

  function initSwap() {
    var button = ui.$('#sjsFlSwap');
    var from = ui.$('#sjsFlFrom');
    var to = ui.$('#sjsFlTo');
    if (!button || !from || !to) return;

    button.addEventListener('click', function () {
      button.classList.add('is_spin');
      window.setTimeout(function () { button.classList.remove('is_spin'); }, 340);

      var temp = from.textContent;
      from.textContent = to.textContent;
      to.textContent = temp;
    });
  }

  /* ---------------- 日期 ---------------- */

  function initDate() {
    var button = ui.$('#sjsFlDateBtn');
    if (!button) return;

    button.addEventListener('click', function () {
      window.SjsDatePicker.open({
        current: currentDate,
        onSelect: function (iso) {
          currentDate = iso;
          renderDate();
          ui.toast('已选择 ' + describe(iso) + '的航班');
        }
      });
    });
  }

  /* ---------------- 历史记录 ---------------- */

  function initHistory() {
    var box = ui.$('#sjsFlHistory');
    if (!box) return;

    box.addEventListener('click', function (event) {
      if (event.target.closest('#sjsFlHistoryClear')) {
        box.innerHTML = '';
        ui.toast('已清除搜索历史');
        return;
      }

      var item = event.target.closest('.sjs_fl_history_item');
      if (!item) return;

      var to = ui.$('#sjsFlTo');
      if (to) to.textContent = item.textContent.trim();
      ui.toast('已填入 ' + item.textContent.trim());
    });
  }

  /* ---------------- 其余占位交互 ---------------- */

  function initPlaceholders() {
    var actions = {
      '#sjsFlHeroMore': '空铁联运说明为演示占位',
      '#sjsFlSubmit': '机票查询结果页为本项目演示范围外',
      '#sjsFlNote': '儿童婴儿及特殊票种预订说明为演示占位',
      '#sjsFlNotice': '关于携带充电宝乘机要求的温馨提示为演示占位',
      '#sjsFlLinkDeclare': '航班信息声明为演示占位',
      '#sjsFlLinkTerms': '用户服务协议及须知为演示占位',
      '#sjsFlLinkPhone': '客服电话：12306（演示占位）'
    };

    Object.keys(actions).forEach(function (selector) {
      var node = ui.$(selector);
      if (!node) return;
      node.addEventListener('click', function () { ui.toast(actions[selector]); });
    });

    var services = ui.$('#sjsFlServices');
    if (services) {
      services.addEventListener('click', function (event) {
        var item = event.target.closest('.sjs_fl_service');
        if (item) ui.toast(item.getAttribute('data-name') + ' 功能为演示占位');
      });
    }
  }

  /* ---------------- 启动 ---------------- */

  currentDate = toISO(new Date(new Date().getTime() + 2 * DAY_MS));
  renderDate();

  bindCity('#sjsFlFromBtn', '#sjsFlFrom', '选择出发地');
  bindCity('#sjsFlToBtn', '#sjsFlTo', '选择目的地');
  initSwap();
  initDate();
  initHistory();
  initPlaceholders();

  window.SjsCityPicker.preload();
})();
