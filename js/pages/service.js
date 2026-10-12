/* ==========================================================================
   pages/service.js —— 出行服务页脚本
   项目：铁路12306 移动端模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-10-08　修改：2026-12-03

   本页实现的 JavaScript 效果：
   1. 出行服务入口与「精彩旅程」数据渲染（fetch 接口 /api/service）
   2. 入口点击的轻提示反馈
   ========================================================================== */

(function () {
  'use strict';

  var ui = window.SjsUI;
  var api = window.SjsApi;

  /** 渲染三项服务入口 */
  function renderEntries(list) {
    var box = ui.$('#sjsServiceEntries');
    if (!box) return;

    box.innerHTML = list.map(function (item) {
      var tag = item.tag
        ? '<span class="sjs_tag sjs_entry_tag">' + ui.escapeHtml(item.tag) + '</span>'
        : '';

      return '<li><a class="sjs_entry_item" href="' + ui.escapeHtml(item.link) +
             '" data-name="' + ui.escapeHtml(item.name) + '">' +
               '<span class="sjs_entry_icon_wrap">' + tag +
                 window.SjsIcons.filled(item.icon) +
               '</span>' +
               '<span class="sjs_entry_name">' + ui.escapeHtml(item.name) + '</span>' +
             '</a></li>';
    }).join('');
  }

  /** 渲染限时抢购商品 */
  function renderSpecials(specials) {
    var box = ui.$('#sjsServiceSpecials');
    var title = ui.$('.sjs_special_title');
    var sub = ui.$('.sjs_special_sub');

    if (title && specials.title) title.textContent = specials.title;
    if (sub && specials.subtitle) sub.textContent = specials.subtitle;
    if (!box) return;

    box.innerHTML = specials.list.map(function (item) {
      return '<li><a class="sjs_special_item" href="#" data-name="' +
             ui.escapeHtml(item.name) + '">' +
               '<img class="sjs_special_cover" src="' + ui.escapeHtml(item.cover) +
                 '" alt="' + ui.escapeHtml(item.name) + '" width="120" height="120" loading="lazy">' +
               '<span class="sjs_special_name">' + ui.escapeHtml(item.name) + '</span>' +
             '</a></li>';
    }).join('');
  }

  /** 渲染行程卡文案 */
  function renderTrip(trip) {
    var title = ui.$('#sjsTripTitle');
    var desc = ui.$('.sjs_trip_desc');
    var btn = ui.$('.sjs_trip_btn');

    if (title && trip.title) title.textContent = trip.title;
    if (desc && trip.desc) desc.textContent = trip.desc;
    if (btn && trip.action) btn.textContent = trip.action;
  }

  /** 「精彩旅程」主推位 */
  function renderJourney(data) {
    var block = ui.$('#sjsJourneyTitle');
    var feature = ui.$('#sjsJourneyFeature');
    var tag = ui.$('.sjs_journey_tag');

    if (block && data.journeyTitle) block.textContent = data.journeyTitle;
    if (tag && data.featured) tag.textContent = data.featured.tag;
    if (feature && data.featured) {
      feature.setAttribute('aria-label', data.featured.title);
      feature.setAttribute('data-name', data.featured.title);
    }
  }

  /** 演示用的入口点击反馈 */
  function initDemoLinks() {
    document.addEventListener('click', function (event) {
      var target = event.target.closest('[data-name][href="#"]');
      if (!target) return;
      event.preventDefault();
      ui.toast(target.getAttribute('data-name') + '：演示页面，暂未接入');
    });
  }

  async function bootstrap() {
    var container = ui.$('#sjsServiceEntries');

    try {
      var data = await api.getService();
      renderTrip(data.trip);
      renderEntries(data.entries);
      renderJourney(data);
      renderSpecials(data.specials);
    } catch (error) {
      ui.renderError(container, error.message);
      ui.toast(error.message);
    }
  }

  initDemoLinks();
  bootstrap();
})();
