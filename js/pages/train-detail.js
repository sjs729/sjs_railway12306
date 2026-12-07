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

  /** 渲染席别余票 */
  function renderSeats(list) {
    var box = ui.$('#sjsTdSeatList');
    if (!box) return;

    box.innerHTML = list.map(function (item, index) {
      var sold = item.remain <= 0;
      var disabled = sold ? ' disabled' : '';
      var checked = !sold && index === 2 ? ' checked' : '';

      return '<li class="sjs_td_seat' + (sold ? ' is_disabled' : '') + '">' +
               '<input class="sjs_td_seat_radio" type="radio" name="seat" ' +
                 'id="seat-' + ui.escapeHtml(item.code) + '" ' +
                 'value="' + ui.escapeHtml(item.name) + '" ' +
                 'data-price="' + item.price + '" data-remain="' + item.remain + '"' +
                 ' data-name="' + ui.escapeHtml(item.name) + '"' + checked + disabled + '>' +
               '<label class="sjs_td_seat_name" for="seat-' + ui.escapeHtml(item.code) + '">' +
                 ui.escapeHtml(item.name) + '</label>' +
               '<span class="sjs_td_seat_remain' + (sold ? ' is_sold' : '') + '">' +
                 (sold ? '无票' : '余票 ' + item.remain + ' 张') + '</span>' +
               '<span class="sjs_td_seat_price">&#165;' + ui.formatMoney(item.price) + '</span>' +
             '</li>';
    }).join('');
  }

  /** 渲染经停站时间轴 */
  function renderStops(list) {
    var box = ui.$('#sjsTdStopList');
    if (!box) return;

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

  /** 效果 2：席别选择联动底部预订栏 */
  function initSeatPicker() {
    var box = ui.$('#sjsTdSeatList');
    var price = ui.$('#sjsTdBarPrice');
    var tip = ui.$('#sjsTdBarTip');
    if (!box) return;

    function sync(input) {
      if (!input) return;
      if (price) price.innerHTML = '&#165;' + ui.formatMoney(input.getAttribute('data-price')) + ' 起';
      if (tip) {
        tip.textContent = input.getAttribute('data-name') + ' 余票 ' +
                          input.getAttribute('data-remain') + ' 张';
      }
    }

    box.addEventListener('change', function (event) {
      if (event.target.name === 'seat') sync(event.target);
    });

    sync(box.querySelector('.sjs_td_seat_radio:checked'));
  }

  /**
   * 立即预订：跳转确认订单页，并把车次号、日期、席别带过去。
   * 席别参数只是用来预选的，确认订单页仍会按车次重新拉取席别与余票。
   */
  function initBook(trainInfo) {
    var button = ui.$('#sjsTdBook');
    if (!button) return;

    button.addEventListener('click', function () {
      var input = ui.$('.sjs_td_seat_radio:checked');
      if (!input) {
        ui.toast('当前车次所选席别无票，请更换席别');
        return;
      }

      var params = new URLSearchParams();
      params.set('no', trainInfo.no || 'K558');
      if (trainInfo.date) params.set('date', trainInfo.date);
      params.set('seat', input.getAttribute('data-name'));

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
      renderSeats(data.seats);
      renderStops(data.stops);

      initSeatPicker();
      initBook({ no: data.no, date: data.date });
    } catch (error) {
      ui.renderError(box, error.message);
      ui.toast(error.message);
    }
  }

  bootstrap();
})();
