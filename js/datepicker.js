/* ==========================================================================
   datepicker.js —— 日期选择器（公共组件）
   项目：铁路12306 移动端模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-10-12　修改：2026-12-03

   说明：
   1. 全屏弹层，按 12306「选择日期」页还原：星期表头 + 按月分组的日期网格。
   2. 规则与 12306 一致：
      · 今天之前的日期不可选（灰）
      · 超出预售期（15 天）的日期标「预售」且不可选
      · 周末标「休」，今天标「今天」
   3. 用法：
        SjsDatePicker.open({
          current: '2026-10-13',
          onSelect: function (iso, text) { ... }
        });
   ========================================================================== */

window.SjsDatePicker = (function () {
  'use strict';

  var ui = window.SjsUI;

  var WEEK = ['日', '一', '二', '三', '四', '五', '六'];
  var PRESALE_DAYS = 15;          /* 12306 预售期 */
  var RANGE_DAYS = 90;            /* 往后展示的天数 */

  var root = null;
  var body = null;
  var built = false;
  var currentOptions = {};
  var selected = '';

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

  function today() {
    return startOfDay(new Date());
  }

  function dayDiff(a, b) {
    return Math.round((startOfDay(a) - startOfDay(b)) / 86400000);
  }

  /** 中文日期文案：10月13日 周二 */
  function describe(date) {
    return (date.getMonth() + 1) + '月' + date.getDate() + '日 周' + WEEK[date.getDay()];
  }

  /* ---------------- 构建 DOM ---------------- */

  function build() {
    if (built) return;
    built = true;

    root = document.createElement('div');
    root.className = 'sjs_dp';
    root.hidden = true;
    root.innerHTML =
      '<div class="sjs_dp_panel" role="dialog" aria-modal="true" aria-label="选择日期">' +
        '<header class="sjs_dp_head">' +
          '<button class="sjs_dp_close" type="button" aria-label="关闭">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true">' +
            '<path d="M15 4.8 7.8 12 15 19.2"/></svg>' +
          '</button>' +
          '<h2 class="sjs_dp_title">选择日期</h2>' +
        '</header>' +
        '<div class="sjs_dp_weekdays">' +
          WEEK.map(function (w) { return '<span>' + w + '</span>'; }).join('') +
        '</div>' +
        '<div class="sjs_dp_body"></div>' +
      '</div>';

    document.body.appendChild(root);
    body = ui.$('.sjs_dp_body', root);

    ui.$('.sjs_dp_close', root).addEventListener('click', close);

    body.addEventListener('click', function (event) {
      var btn = event.target.closest('.sjs_dp_day');
      if (!btn || btn.disabled) return;
      selected = btn.getAttribute('data-date');
      paint();
      window.setTimeout(function () {
        close();
        if (typeof currentOptions.onSelect === 'function') {
          currentOptions.onSelect(selected, describe(fromISO(selected)));
        }
      }, 120);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && root && !root.hidden) close();
    });
  }

  /* ---------------- 渲染 ---------------- */

  function cellHtml(date, offset) {
    var iso = toISO(date);
    var isToday = offset === 0;
    var isPast = offset < 0;
    var isPresale = offset >= PRESALE_DAYS;
    var weekday = date.getDay();

    var cls = 'sjs_dp_day';
    if (iso === selected) cls += ' is_selected';
    if (isToday) cls += ' is_today';
    if (isPast || isPresale) cls += ' is_disabled';

    var sub = '';
    if (isToday) sub = '<s>今天</s>';
    else if (isPresale) sub = '<s class="is_presale">预售</s>';
    else if (weekday === 0 || weekday === 6) sub = '<s class="is_rest">休</s>';

    return '<li>' +
             '<button class="' + cls + '" type="button" data-date="' + iso + '"' +
               (isPast || isPresale ? ' disabled' : '') + '>' +
               '<b>' + date.getDate() + '</b>' + sub +
             '</button>' +
           '</li>';
  }

  /** 补齐当月前面的空格，让 1 号落在正确的星期列 */
  function leadBlanks(date) {
    var out = '';
    for (var i = 0; i < date.getDay(); i += 1) out += '<li class="sjs_dp_blank"></li>';
    return out;
  }

  function paint() {
    var base = today();
    var start = new Date(base.getFullYear(), base.getMonth(), 1);

    /* 从本月 1 号一直排到 RANGE_DAYS 天之后，按月分组 */
    var months = [];
    var cursor = new Date(start);
    var limit = new Date(base.getTime() + RANGE_DAYS * 86400000);

    while (cursor <= limit) {
      var year = cursor.getFullYear();
      var month = cursor.getMonth();
      var days = [];

      while (cursor.getMonth() === month && cursor <= limit) {
        days.push({
          date: new Date(cursor),
          offset: dayDiff(cursor, base),
        });
        cursor.setDate(cursor.getDate() + 1);
      }
      months.push({ year: year, month: month, days: days });
    }

    var html = months.map(function (m, index) {
      var first = m.days[0].date;
      var cells = m.days.map(function (d) { return cellHtml(d.date, d.offset); }).join('');
      return '<section class="sjs_dp_month">' +
               '<h3 class="sjs_dp_month_title">' + m.year + '年' + (m.month + 1) + '月</h3>' +
               '<ul class="sjs_dp_grid">' +
                 (index === 0 ? leadBlanks(first) : '') + cells +
               '</ul>' +
             '</section>';
    }).join('');

    body.innerHTML = html;

    /* 滚到选中日期所在月份 */
    var chosen = ui.$('.sjs_dp_day.is_selected', body);
    if (chosen) {
      var top = chosen.getBoundingClientRect().top -
                body.getBoundingClientRect().top + body.scrollTop - 120;
      body.scrollTop = Math.max(0, top);
    } else {
      body.scrollTop = 0;
    }
  }

  /* ---------------- 打开 / 关闭 ---------------- */

  function open(options) {
    build();
    currentOptions = options || {};
    selected = currentOptions.current || toISO(today());

    root.hidden = false;
    void root.offsetHeight;
    root.classList.add('is_open');
    document.body.style.overflow = 'hidden';

    paint();
  }

  function close() {
    if (!root) return;
    root.classList.remove('is_open');
    document.body.style.overflow = '';
    window.setTimeout(function () { root.hidden = true; }, 280);
  }

  return {
    open: open,
    close: close,
    toISO: toISO,
    describe: describe
  };
})();
