/* ==========================================================================
   pages/tickets.js —— 车票查询页脚本
   项目：铁路12306 移动端模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-10-08　修改：2026-12-03

   本页实现的 JavaScript 效果：
   1. 车次列表数据渲染（fetch 接口 /api/trains，接口不通则降级读本地 JSON）
   2. 顶部日期条自动生成（今天起 6 天，含星期）
   3. 日历弹层选择日期（SjsDatePicker 公共组件，含预售期规则）
   4. 直达 / 中转 切换
   5. 筛选：只看高铁/动车、只看普速、只看有票
   6. 排序：耗时最短、发时最早、价格最低
   7. 车站快捷切换与出发地/到达地互换
   8. 骨架屏加载态
   ========================================================================== */

(function () {
  'use strict';

  var ui = window.SjsUI;
  var api = window.SjsApi;

  var WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  var DATE_WEEK = ['日', '一', '二', '三', '四', '五', '六'];

  var allTrains = [];
  var state = {
    date: '',
    mode: 'direct',
    sort: 'none',
    onlyHighSpeed: false,
    onlySlow: false,
    onlyAvailable: false,
    /* 首页查询卡带过来的出发站 / 到达站；未带参数时留空，走接口兜底 */
    from: '',
    to: ''
  };

  /* ---------------- 读取首页带来的查询条件 ---------------- */

  /**
   * 从地址栏读取首页表单提交的 from / to / date。
   * 首页表单以 method="get" 提交到本页，这里解析 query string 即可。
   */
  function readQueryParams() {
    var params = new URLSearchParams(window.location.search);

    var from = (params.get('from') || '').trim();
    var to = (params.get('to') || '').trim();
    var date = (params.get('date') || '').trim();

    if (from) state.from = from;
    if (to) state.to = to;
    if (date && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(date)) state.date = date;
  }

  /* ---------------- 工具 ---------------- */

  function toISO(date) {
    var m = String(date.getMonth() + 1).padStart(2, '0');
    var d = String(date.getDate()).padStart(2, '0');
    return date.getFullYear() + '-' + m + '-' + d;
  }

  function fromISO(iso) {
    var p = String(iso).split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }

  function durationToMinutes(text) {
    var match = String(text).match(/(?:(\d+)\s*小时)?\s*(\d+)\s*分/);
    if (!match) return 0;
    return (Number(match[1]) || 0) * 60 + (Number(match[2]) || 0);
  }

  /** 金额去掉多余的 0：128.50 → 128.5，447.00 → 447 */
  function money(value) {
    var n = Number(value) || 0;
    return n.toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
  }

  function minPrice(item) {
    var prices = (item.seats || []).map(function (s) { return s.price; });
    return prices.length ? Math.min.apply(null, prices) : 0;
  }

  function hasSleepBerth(item) {
    return (item.seats || []).some(function (s) { return s.name.indexOf('卧') !== -1; });
  }

  function hasTicket(item) {
    return (item.seats || []).some(function (s) { return s.remain > 0; });
  }

  function isSoldOut(item) {
    return !hasTicket(item);
  }

  /* ---------------- 顶部标题 ---------------- */

  function renderTitle(from, to) {
    var a = ui.$('#sjsTkTitleFrom');
    var b = ui.$('#sjsTkTitleTo');
    if (a) a.textContent = from;
    if (b) b.textContent = to;
  }

  /* ---------------- 日期条 ---------------- */

  function dateLabel(date) {
    var todayISO = toISO(new Date());
    if (toISO(date) === todayISO) return '今天';
    return '周' + DATE_WEEK[date.getDay()];
  }

  function shortDate(date) {
    return (date.getMonth() + 1) + '.' + date.getDate();
  }

  function renderDateBar() {
    var box = ui.$('#sjsTkDates');
    if (!box) return;

    var base = new Date();
    base.setHours(0, 0, 0, 0);
    var html = '';

    for (var i = 0; i < 6; i += 1) {
      var d = new Date(base.getTime() + i * 86400000);
      var iso = toISO(d);
      var active = iso === state.date ? ' is_active' : '';
      var today = i === 0 ? ' is_today' : '';
      html += '<li>' +
                '<button class="sjs_tk_date' + active + today + '" type="button" ' +
                  'data-date="' + iso + '">' +
                  '<span class="sjs_tk_date_week">' + dateLabel(d) + '</span>' +
                  '<span class="sjs_tk_date_day">' + shortDate(d) + '</span>' +
                '</button>' +
              '</li>';
    }
    box.innerHTML = html;
  }

  /* ---------------- 车次卡片 ---------------- */

  /** 单个席别：真机是「席别名 + 状态」，无底色，候补带蓝色圆形加号 */
  function seatHtml(seat) {
    var sold = seat.remain <= 0;
    return '<span class="sjs_tk_seat' + (sold ? ' is_wait' : '') + '">' +
             '<b>' + ui.escapeHtml(seat.name) + '</b>' +
             (sold
               ? '<em>候补</em><i class="sjs_tk_seat_plus">+</i>'
               : '<em class="is_ok">有票</em>') +
           '</span>';
  }

  function stationTag(tag) {
    if (!tag) return '';
    var cls = tag === '始' ? 'is_start' : (tag === '终' ? 'is_end' : 'is_via');
    return '<i class="sjs_tk_st_tag ' + cls + '">' + ui.escapeHtml(tag) + '</i>';
  }

  function trainCard(item) {
    var price = minPrice(item);
    var right = isSoldOut(item)
      ? '<span class="sjs_tk_soldout">售罄</span>'
      : '<span class="sjs_tk_price">&#165;' + money(price) + '<em>起</em></span>';

    return '<li class="sjs_tk_card">' +
             '<a class="sjs_tk_card_link" href="./train-detail.html?no=' +
               encodeURIComponent(item.no) + '">' +
               (item.badge ? '<span class="sjs_tk_card_badge">' +
                 ui.escapeHtml(item.badge) + '</span>' : '') +

               /* 两行共用一个网格：时间↔站名、车次↔历时、到达时间↔到达站 竖向对齐 */
               '<div class="sjs_tk_grid">' +
                 '<span class="sjs_tk_time">' +
                   ui.escapeHtml(item.departTime) + '</span>' +
                 '<span class="sjs_tk_no">' +
                   ui.escapeHtml(item.no) +
                   (hasSleepBerth(item) ? '<em class="sjs_tk_flag">铺</em>' : '') +
                 '</span>' +
                 '<span class="sjs_tk_time">' +
                   ui.escapeHtml(item.arriveTime) + '</span>' +
                 right +

                 '<span class="sjs_tk_st">' +
                   stationTag(item.fromTag) +
                   ui.escapeHtml(state.from || item.fromStation) +
                 '</span>' +
                 '<span class="sjs_tk_dur">' + ui.escapeHtml(item.duration) + '</span>' +
                 '<span class="sjs_tk_st">' +
                   stationTag(item.toTag) +
                   ui.escapeHtml(state.to || item.toStation) +
                 '</span>' +
               '</div>' +

               /* 第三行：席别 */
               '<div class="sjs_tk_seats">' +
                 (item.seats || []).map(seatHtml).join('') +
               '</div>' +
             '</a>' +
           '</li>';
  }

  /* ---------------- 筛选与排序 ---------------- */

  function applyFilters() {
    var list = allTrains.slice();

    if (state.onlyHighSpeed) {
      list = list.filter(function (t) { return t.type === '高铁' || t.type === '动车'; });
    }
    if (state.onlySlow) {
      list = list.filter(function (t) { return t.type === '普速'; });
    }
    if (state.onlyAvailable) {
      list = list.filter(hasTicket);
    }

    if (state.sort === 'duration') {
      list.sort(function (a, b) {
        return durationToMinutes(a.duration) - durationToMinutes(b.duration);
      });
    } else if (state.sort === 'depart') {
      list.sort(function (a, b) { return a.departTime.localeCompare(b.departTime); });
    } else if (state.sort === 'price') {
      list.sort(function (a, b) { return minPrice(a) - minPrice(b); });
    }

    return list;
  }

  function paint() {
    var box = ui.$('#sjsTkList');
    var empty = ui.$('#sjsTkEmpty');
    var total = ui.$('#sjsTkTotal');
    if (!box) return;

    if (state.mode === 'transfer') {
      box.innerHTML = '';
      if (empty) {
        empty.hidden = false;
        empty.textContent = '中转方案暂未开通，可切换回「直达」查看车次';
      }
      if (total) total.textContent = '0';
      return;
    }

    var list = applyFilters();

    if (!list.length) {
      box.innerHTML = '';
      if (empty) {
        empty.hidden = false;
        empty.textContent = '没有符合筛选条件的车次';
      }
      if (total) total.textContent = '0';
      return;
    }

    if (empty) empty.hidden = true;
    box.innerHTML = list.map(trainCard).join('');
    if (total) total.textContent = String(list.length);
  }

  /* ---------------- 数据 ---------------- */

  function renderList(data) {
    allTrains = data.list || [];
    /* 优先用首页带来的地名，没有才用接口返回值 */
    renderTitle(state.from || data.from || '郑州东',
                state.to || data.to || '上海');

    /* 接口返回的 total 是用真实数据的条数，这里沿用接口口径 */
    paint();
    if (data.total && ui.$('#sjsTkTotal') && !state.onlyHighSpeed &&
        !state.onlySlow && !state.onlyAvailable && state.sort === 'none') {
      ui.$('#sjsTkTotal').textContent = String(data.total);
    }
  }

  async function bootstrap() {
    var box = ui.$('#sjsTkList');

    try {
      var data = await api.getTrains();
      renderList(data);
    } catch (error) {
      if (box) box.innerHTML = '';
      ui.renderError(box, error.message);
      ui.toast(error.message);
    }
  }

  /* ---------------- 事件 ---------------- */

  function initDateBar() {
    var box = ui.$('#sjsTkDates');
    var calendar = ui.$('#sjsTkCalendar');

    if (box) {
      box.addEventListener('click', function (event) {
        var btn = event.target.closest('.sjs_tk_date');
        if (!btn) return;
        state.date = btn.getAttribute('data-date');
        renderDateBar();
        ui.toast('已选择 ' + state.date);
      });
    }

    if (calendar) {
      calendar.addEventListener('click', function () {
        window.SjsDatePicker.open({
          current: state.date,
          onSelect: function (iso, text) {
            state.date = iso;
            renderDateBar();
            ui.toast('已选择 ' + text);
          }
        });
      });
    }
  }

  function initModes() {
    var box = ui.$('#sjsTkModes');
    if (!box) return;

    box.addEventListener('click', function (event) {
      var btn = event.target.closest('.sjs_tk_mode');
      if (!btn) return;

      ui.$$('.sjs_tk_mode', box).forEach(function (node) {
        node.classList.toggle('is_active', node === btn);
      });
      state.mode = btn.getAttribute('data-mode');
      paint();
    });
  }

  function initFilters() {
    var map = [
      ['#sjsTkOnlyHighSpeed', 'onlyHighSpeed'],
      ['#sjsTkOnlySlow', 'onlySlow'],
      ['#sjsTkOnlyAvailable', 'onlyAvailable']
    ];

    map.forEach(function (pair) {
      var node = ui.$(pair[0]);
      if (!node) return;
      node.addEventListener('change', function () {
        state[pair[1]] = node.checked;
        paint();
      });
    });

    var more = ui.$('#sjsTkFilterMore');
    if (more) {
      more.addEventListener('click', function () {
        ui.toast('更多筛选条件为演示占位');
      });
    }
  }

  function initToolbar() {
    var bar = ui.$('#sjsTkToolbar');
    if (!bar) return;

    bar.addEventListener('click', function (event) {
      var btn = event.target.closest('.sjs_tk_tool');
      if (!btn) return;

      var sort = btn.getAttribute('data-sort');
      if (sort === 'none') {
        ui.toast(btn.textContent.trim() + '功能为演示占位');
        return;
      }

      ui.$$('.sjs_tk_tool', bar).forEach(function (node) {
        node.classList.toggle('is_active', node === btn);
      });
      state.sort = state.sort === sort ? 'none' : sort;
      if (state.sort === 'none') btn.classList.remove('is_active');
      paint();
    });
  }

  function initStations() {
    var box = ui.$('#sjsTkStations');
    if (!box) return;

    /* 把首页带来的地名同步到快捷标签，避免「标题是北京、标签还是郑州东」 */
    var buttons = ui.$$('button', box);
    if (state.from && buttons[0]) {
      buttons[0].setAttribute('data-city', state.from);
      buttons[0].textContent = state.from;
    }
    if (state.to && buttons[1]) {
      buttons[1].setAttribute('data-city', state.to);
      buttons[1].textContent = state.to;
    }

    box.addEventListener('click', function (event) {
      var btn = event.target.closest('button');
      if (!btn) return;
      ui.toast('已选择车站 ' + btn.getAttribute('data-city'));
    });
  }

  function initMore() {
    var more = ui.$('#sjsTkMore');
    if (more) {
      more.addEventListener('click', function () {
        ui.toast('更多操作：分享 / 收藏为演示占位');
      });
    }
  }

  /* ---------------- 启动 ---------------- */

  state.date = toISO(new Date());
  readQueryParams();
  renderDateBar();
  initDateBar();
  initModes();
  initFilters();
  initToolbar();
  initStations();
  initMore();
  bootstrap();
})();
