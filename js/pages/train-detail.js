/* ==========================================================================
   pages/train-detail.js —— 车次详情页脚本
   项目：铁路12306 移动端模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-10-08　修改：2026-12-03

   本页实现的 JavaScript 效果：
   1. 车次详情、席别余票、经停站 数据渲染（fetch 接口 /api/trains/:no）
   2. 席别选择 —— 切换单选项并联动底部预订栏的价格与余票文案
   ========================================================================== */

(function () {
  'use strict';

  var ui = window.SjsUI;
  var api = window.SjsApi;

  var WEEK = '日一二三四五六';

  /* 当前选中的席别对象 { name, price, remain, code } */
  var selectedSeat = null;

  /** 把 2026-10-13 显示成 2026-10-13 周二 */
  function withWeekday(isoDate) {
    var date = new Date(isoDate + 'T00:00:00');
    if (isNaN(date.getTime())) return isoDate;
    return isoDate + ' 周' + WEEK.charAt(date.getDay());
  }

  /** 渲染车次头卡 */
  function renderHead(data) {
    var map = {
      '#sjsTdNo': data.no,
      '#sjsTdType': data.type,
      '#sjsTdFromStation': data.fromStation,
      '#sjsTdToStation': data.toStation,
      '#sjsTdDepartTime': data.departTime,
      '#sjsTdArriveTime': data.arriveTime,
      '#sjsTdDuration': data.duration,
      '#sjsTdDate': withWeekday(data.date),
      '#sjsTdMileage': data.mileage ? '全程 ' + data.mileage + ' 公里' : ''
    };

    Object.keys(map).forEach(function (selector) {
      var node = ui.$(selector);
      if (node && map[selector]) node.textContent = map[selector];
    });
  }

  /** 渲染席别余票：四宫格，与确认订单页保持一致的视觉语言 */
  function renderSeats(list) {
    var box = ui.$('#sjsTdSeatList');
    if (!box) return;

    /* 默认选中第一个有票的席别 */
    var firstAvailable = list.filter(function (s) { return s.remain > 0; })[0];
    selectedSeat = firstAvailable || null;

    box.innerHTML = list.map(function (item) {
      var sold = item.remain <= 0;
      var active = !sold && selectedSeat && selectedSeat.code === item.code;

      /* 卧铺类价格随铺位浮动，真机显示「起」；座席类不带 */
      var isBerth = item.name.indexOf('卧') !== -1;

      var cls = 'sjs_td_seat';
      if (sold) cls += ' is_sold';
      if (active) cls += ' is_active';

      return '<li class="' + cls + '" data-code="' + ui.escapeHtml(item.code) + '"' +
               ' data-name="' + ui.escapeHtml(item.name) + '"' +
               ' data-price="' + item.price + '"' +
               ' data-remain="' + item.remain + '"' +
               (sold ? ' aria-disabled="true"' : ' role="radio" tabindex="0"') + '>' +
               '<span class="sjs_td_seat_name">' + ui.escapeHtml(item.name) + '</span>' +
               '<span class="sjs_td_seat_price">&#165;' + ui.formatMoney(item.price) +
                 (isBerth ? '起' : '') + '</span>' +
               '<span class="sjs_td_seat_remain' + (sold ? ' is_sold' : '') + '">' +
                 (sold ? '无' : item.remain + '张') + '</span>' +
             '</li>';
    }).join('');
  }

  /** 渲染经停站时间轴 */
  function renderStops(list) {
    var box = ui.$('#sjsTdStopList');
    if (!box) return;

    /* 没有经停站数据时给明确提示，避免只留一个空标题 */
    if (!list || !list.length) {
      box.innerHTML = '<li class="sjs_td_stop_empty">该车次暂无经停站数据</li>';
      return;
    }

    box.innerHTML = list.map(function (item) {
      var terminal = item.order === 1 || item.arrive === '终到';

      return '<li class="sjs_td_stop' + (terminal ? ' is_terminal' : '') + '">' +
               '<span class="sjs_td_stop_dot"></span>' +
               '<span class="sjs_td_stop_station">' + ui.escapeHtml(item.station) + '</span>' +
               '<span class="sjs_td_stop_time">' +
                 '<span>' + ui.escapeHtml(item.arrive) + '</span>' +
                 '<span>' + ui.escapeHtml(item.depart) + '</span>' +
                 '<span class="sjs_td_stop_stay">' +
                   (item.stay === '--' ? '' : '停 ' + ui.escapeHtml(item.stay)) +
                 '</span>' +
               '</span>' +
             '</li>';
    }).join('');
  }

  /** 效果 2：点击席别格子，联动底部预订栏的价格与余票 */
  function initSeatPicker(list) {
    var box = ui.$('#sjsTdSeatList');
    if (!box) return;

    box.addEventListener('click', function (event) {
      var cell = event.target.closest('.sjs_td_seat');
      if (!cell || cell.classList.contains('is_sold')) return;

      var code = cell.getAttribute('data-code');
      var seat = list.filter(function (s) { return s.code === code; })[0];
      if (!seat) return;

      selectedSeat = seat;

      ui.$$('.sjs_td_seat', box).forEach(function (node) {
        node.classList.toggle('is_active',
          node.getAttribute('data-code') === code);
      });

      syncBar();
    });

    syncBar();
  }

  /** 把选中席别同步到底部预订栏 */
  function syncBar() {
    var price = ui.$('#sjsTdBarPrice');
    var tip = ui.$('#sjsTdBarTip');

    if (!selectedSeat) {
      if (price) price.textContent = '--';
      if (tip) tip.textContent = '当前车次暂无余票';
      return;
    }

    var isBerth = selectedSeat.name.indexOf('卧') !== -1;

    if (price) {
      price.innerHTML = '&#165;' + ui.formatMoney(selectedSeat.price) +
                        (isBerth ? ' 起' : '');
    }
    if (tip) {
      tip.textContent = selectedSeat.name + ' 余票 ' + selectedSeat.remain + ' 张';
    }
  }

  /**
   * 立即预订：跳转确认订单页，并把车次号、日期、席别带过去。
   * 席别参数只是用来预选的，确认订单页仍会按车次重新拉取席别与余票。
   */
  function initBook(trainInfo) {
    var button = ui.$('#sjsTdBook');
    if (!button) return;

    button.addEventListener('click', function () {
      if (!selectedSeat) {
        ui.toast('当前车次暂无余票，请更换车次');
        return;
      }

      var params = new URLSearchParams();
      params.set('no', trainInfo.no || 'K558');
      if (trainInfo.date) params.set('date', trainInfo.date);
      params.set('seat', selectedSeat.name);

      window.location.href = './booking.html?' + params.toString();
    });
  }

  /* ---------------- 启动 ---------------- */

  async function bootstrap() {
    var box = ui.$('#sjsTdStopList');
    var params = new URLSearchParams(window.location.search);
    var no = params.get('no') || 'K558';

    try {
      var data = await api.getTrainDetail(no);
      renderHead(data);
      renderSeats(data.seats || []);
      renderStops(data.stops || []);

      initSeatPicker(data.seats || []);
      initBook({ no: data.no, date: data.date });
    } catch (error) {
      ui.renderError(box, error.message);
      ui.toast(error.message);
    }
  }

  bootstrap();
})();
