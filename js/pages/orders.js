/* ==========================================================================
   pages/orders.js —— 订单页脚本
   项目：铁路12306 移动端模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-10-08　修改：2026-12-03

   本页实现的 JavaScript 效果：
   1. 订单状态标签与业务订单入口渲染（fetch 接口 /api/orders）
   2. 状态标签切换 —— 按状态筛选并渲染订单卡片，无数据显示空状态
   3. 「查看更多」展开 / 收起其余业务入口
   ========================================================================== */

(function () {
  'use strict';

  var ui = window.SjsUI;
  var api = window.SjsApi;

  var DEFAULT_VISIBLE = 6;
  var allBusinesses = [];
  var allOrders = [];
  var moreOpen = false;

  /* ---------------- 渲染 ---------------- */

  function renderSectionBar(data) {
    var title = ui.$('#sjsOrderSectionTitle');
    var tip = ui.$('#sjsOrderTip');

    if (title && data.sectionTitle) title.textContent = data.sectionTitle;
    if (tip && data.tipText) tip.textContent = data.tipText;
  }

  /** 渲染 5 个状态标签 */
  function renderTabs(tabs) {
    var box = ui.$('#sjsOrderTabs');
    if (!box) return;

    box.innerHTML = tabs.map(function (item, index) {
      var active = index === 0 ? ' is_active' : '';
      return '<li><button class="sjs_order_tab' + active + '" type="button" ' +
             'data-status="' + ui.escapeHtml(item.id) + '">' +
               '<span class="sjs_order_tab_icon">' + window.SjsIcons.line(item.icon) + '</span>' +
               '<span>' + ui.escapeHtml(item.name) + '</span>' +
             '</button></li>';
    }).join('');
  }

  /** 渲染当前状态下的订单 */
  function renderOrderList(status) {
    var box = ui.$('#sjsOrderList');
    if (!box) return;

    var list = allOrders.filter(function (item) { return item.status === status; });

    box.innerHTML = list.map(function (item) {
      return '<li><a class="sjs_order_card" href="./order-detail.html?id=' +
             encodeURIComponent(item.id) + '">' +
               '<span class="sjs_order_card_head">' +
                 '<span class="sjs_order_card_date">' +
                   ui.escapeHtml(item.date) + ' ' + ui.escapeHtml(item.weekday) +
                 '</span>' +
                 '<span class="sjs_order_card_status">' + ui.escapeHtml(item.statusText) + '</span>' +
               '</span>' +
               '<span class="sjs_order_card_body">' +
                 '<span class="sjs_order_station">' +
                   '<span class="sjs_order_station_time">' + ui.escapeHtml(item.departTime) + '</span>' +
                   '<span class="sjs_order_station_name">' + ui.escapeHtml(item.fromStation) + '</span>' +
                 '</span>' +
                 '<span class="sjs_order_card_middle">' +
                   '<span class="sjs_order_card_train">' + ui.escapeHtml(item.no) + '</span>' +
                   '<span>' + ui.escapeHtml(item.type) + '</span>' +
                 '</span>' +
                 '<span class="sjs_order_station sjs_order_station_right">' +
                   '<span class="sjs_order_station_time">' + ui.escapeHtml(item.arriveTime) + '</span>' +
                   '<span class="sjs_order_station_name">' + ui.escapeHtml(item.toStation) + '</span>' +
                 '</span>' +
               '</span>' +
               '<span class="sjs_order_card_foot">' +
                 '<span>' + ui.escapeHtml(item.passenger) + ' · ' +
                   ui.escapeHtml(item.seatName) + ' ' + ui.escapeHtml(item.seatNo) + '</span>' +
                 '<span class="sjs_order_card_price">&#165;' + ui.formatMoney(item.price) + '</span>' +
               '</span>' +
             '</a></li>';
    }).join('');
  }

  /** 渲染「其他业务订单」入口，按展开状态决定显示条数 */
  function renderBusinesses() {
    var box = ui.$('#sjsOrderBusiness');
    if (!box) return;

    var list = moreOpen ? allBusinesses : allBusinesses.slice(0, DEFAULT_VISIBLE);

    box.innerHTML = list.map(function (item) {
      return '<li class="sjs_order_biz_item">' +
               '<a class="sjs_order_biz_link" href="#" data-name="' +
                 ui.escapeHtml(item.name) + '">' +
                 '<span class="sjs_order_biz_icon" style="--biz-color:' +
                   ui.escapeHtml(item.color) + '">' +
                   window.SjsIcons.filled(item.icon) +
                 '</span>' +
                 '<span class="sjs_order_biz_name">' + ui.escapeHtml(item.name) + '</span>' +
               '</a>' +
             '</li>';
    }).join('');
  }

  /* ---------------- 交互 ---------------- */

  /** 效果 2：状态标签切换 */
  function initTabs() {
    var box = ui.$('#sjsOrderTabs');
    if (!box) return;

    box.addEventListener('click', function (event) {
      var button = event.target.closest('.sjs_order_tab');
      if (!button || button.classList.contains('is_active')) return;

      ui.$$('.sjs_order_tab', box).forEach(function (other) {
        other.classList.remove('is_active');
      });
      button.classList.add('is_active');

      var status = button.getAttribute('data-status');
      renderOrderList(status);

      var count = allOrders.filter(function (item) { return item.status === status; }).length;
      ui.toast(count ? '共 ' + count + ' 条订单' : '暂无该类订单');
    });
  }

  /** 效果 3：查看更多展开 / 收起 */
  function initMore() {
    var button = ui.$('#sjsOrderMore');
    if (!button) return;

    button.addEventListener('click', function () {
      moreOpen = !moreOpen;
      button.classList.toggle('is_open', moreOpen);
      button.querySelector('span').textContent = moreOpen ? '收起' : '查看更多';
      renderBusinesses();
    });
  }

  function initDemoLinks() {
    document.addEventListener('click', function (event) {
      var target = event.target.closest('[data-name][href="#"]');
      if (!target) return;
      event.preventDefault();
      ui.toast(target.getAttribute('data-name') + '：演示页面，暂未接入');
    });

    var invoice = ui.$('#sjsOrderInvoice');
    if (invoice) {
      invoice.addEventListener('click', function () {
        ui.toast('电子发票：演示页面，暂未接入');
      });
    }

    var tip = ui.$('#sjsOrderTip');
    if (tip) {
      tip.addEventListener('click', function (event) {
        event.preventDefault();
        ui.toast('温馨提示：请在开车前完成支付，逾期订单将自动取消');
      });
    }
  }

  /* ---------------- 启动 ---------------- */

  async function bootstrap() {
    var container = ui.$('#sjsOrderBusiness');

    try {
      var data = await api.getOrders();
      allBusinesses = data.businesses || [];
      allOrders = data.orders || [];

      renderSectionBar(data);
      renderTabs(data.tabs);
      renderBusinesses();

      var moreText = ui.$('#sjsOrderMore span');
      if (moreText && data.moreText) moreText.textContent = data.moreText;

      /* 默认展示第一个状态（待支付），与真机首屏一致 */
      renderOrderList(data.tabs[0].id);

      initTabs();
      initMore();
    } catch (error) {
      ui.renderError(container, error.message);
      ui.toast(error.message);
    }
  }

  initDemoLinks();
  bootstrap();
})();
