/* ==========================================================================
   pages/order-detail.js —— 订单详情页脚本
   项目：铁路12306 移动端模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-10-08　修改：2026-12-03

   本页实现的 JavaScript 效果：
   1. 订单详情数据渲染（fetch 接口 /api/orders/:id）
   2. 票价明细合计实时计算（票款 + 保险 + 服务费）
   3. 底部操作按钮按订单状态动态生成
   ========================================================================== */

(function () {
  'use strict';

  var ui = window.SjsUI;
  var api = window.SjsApi;

  var WEEK = '日一二三四五六';

  function withWeekday(isoDate) {
    var date = new Date(isoDate + 'T00:00:00');
    if (isNaN(date.getTime())) return isoDate;
    return isoDate + ' 周' + WEEK.charAt(date.getDay());
  }

  function setText(selector, value) {
    var node = ui.$(selector);
    if (node && value !== undefined && value !== null) node.textContent = value;
  }

  /** 渲染车次信息 */
  function renderTrain(data) {
    setText('#sjsOdNo', data.no);
    setText('#sjsOdType', data.type);
    setText('#sjsOdDate', withWeekday(data.date));
    setText('#sjsOdDepartTime', data.departTime);
    setText('#sjsOdArriveTime', data.arriveTime);
    setText('#sjsOdFrom', data.fromStation);
    setText('#sjsOdTo', data.toStation);
    setText('#sjsOdDuration', data.duration);
  }

  /** 渲染状态区 */
  function renderStatus(data) {
    setText('#sjsOdStatus', data.statusText);
    setText('#sjsOdStatusTip', data.statusTip);
  }

  /** 生成一行键值 */
  function row(label, value, isStrong) {
    return '<li class="sjs_od_row">' +
             '<span class="sjs_od_row_label">' + ui.escapeHtml(label) + '</span>' +
             '<span class="sjs_od_row_value">' +
               (isStrong ? '<strong>' + value + '</strong>' : value) +
             '</span>' +
           '</li>';
  }

  /** 渲染乘客信息 */
  function renderPassengers(list) {
    var box = ui.$('#sjsOdPassengers');
    if (!box) return;

    box.innerHTML = list.map(function (item) {
      return row('乘客', ui.escapeHtml(item.name) + ' · ' + ui.escapeHtml(item.ticketType)) +
             row('证件', ui.escapeHtml(item.idType) + ' ' + ui.escapeHtml(item.idNo)) +
             row('席位', ui.escapeHtml(item.seatName) + ' ' + ui.escapeHtml(item.seatNo));
    }).join('');
  }

  /** 效果 2：票价明细，合计由各项相加得出 */
  function renderFees(fees) {
    var box = ui.$('#sjsOdFees');
    if (!box) return;

    var total = Number(fees.ticketTotal || 0) +
                Number(fees.insurance || 0) +
                Number(fees.serviceFee || 0);

    box.innerHTML =
      row('票款', '&#165;' + ui.formatMoney(fees.ticketTotal)) +
      row('保险', '&#165;' + ui.formatMoney(fees.insurance)) +
      row('服务费', '&#165;' + ui.formatMoney(fees.serviceFee)) +
      row('合计', '&#165;' + ui.formatMoney(total), true);
  }

  /** 渲染订单信息 */
  function renderOrderInfo(info, data) {
    var box = ui.$('#sjsOdInfo');
    if (!box) return;

    box.innerHTML =
      row('订单号', ui.escapeHtml(info.orderNo || data.id)) +
      row('下单时间', ui.escapeHtml(info.createdAt)) +
      row('支付方式', ui.escapeHtml(info.payMethod)) +
      row('支付时间', ui.escapeHtml(info.payTime));
  }

  /** 效果 3：底部操作按钮按订单状态生成 */
  function renderActions(actions) {
    var box = ui.$('#sjsOdActions');
    if (!box) return;

    box.innerHTML = actions.map(function (name, index) {
      var primary = index === actions.length - 1;
      return '<button class="sjs_btn ' + (primary ? 'sjs_btn_primary' : 'sjs_btn_soft') +
             '" type="button" data-action="' + ui.escapeHtml(name) + '">' +
             ui.escapeHtml(name) + '</button>';
    }).join('');

    box.addEventListener('click', function (event) {
      var button = event.target.closest('[data-action]');
      if (!button) return;
      ui.toast(button.getAttribute('data-action') + '：演示页面，暂未接入');
    });
  }

  /* ---------------- 启动 ---------------- */

  async function bootstrap() {
    var box = ui.$('#sjsOdInfo');
    var params = new URLSearchParams(window.location.search);
    var id = params.get('id') || 'E20261008002';

    try {
      var data = await api.getOrderDetail(id);
      renderStatus(data);
      renderTrain(data);
      renderPassengers(data.passengers);
      renderFees(data.fees);
      renderOrderInfo(data.orderInfo || {}, data);
      renderActions(data.actions || ['退票', '改签']);
    } catch (error) {
      ui.renderError(box, error.message);
      ui.toast(error.message);
    }
  }

  bootstrap();
})();
