/* ==========================================================================
   pages/mine.js —— 我的页脚本
   项目：铁路12306 移动端模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-10-08　修改：2026-12-03

   本页实现的 JavaScript 效果：
   1. 用户信息、核验徽章、快捷入口、出行向导、常用功能 数据渲染（fetch /api/user）
   2. 长列表工具的点击反馈
   ========================================================================== */

(function () {
  'use strict';

  var ui = window.SjsUI;
  var api = window.SjsApi;

  /** 绿色对勾徽章（内联 SVG） */
  var CHECK_ICON =
    '<svg class="sjs_mine_badge_check" viewBox="0 0 24 24" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="10" fill="#52c41a"/>' +
    '<path d="M7.5 12.2 10.6 15.2 16.5 9.2" fill="none" stroke="#ffffff" ' +
    'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';

  /** 渲染用户名与核验徽章 */
  function renderProfile(data) {
    var name = ui.$('#sjsMineName');
    var avatar = ui.$('#sjsMineAvatar');
    var badges = ui.$('#sjsMineBadges');

    if (name && data.nickname) name.textContent = data.nickname;
    if (avatar && data.avatar) avatar.src = data.avatar;

    if (badges && data.badges) {
      badges.innerHTML = data.badges.map(function (item) {
        return '<li class="sjs_mine_badge">' +
                 '<span>' + ui.escapeHtml(item.text) + '</span>' + CHECK_ICON +
               '</li>';
      }).join('');
    }
  }

  /** 渲染快捷三项 */
  function renderShortcuts(list) {
    var box = ui.$('#sjsMineShortcuts');
    if (!box) return;

    box.innerHTML = list.map(function (item) {
      return '<li><a class="sjs_shortcut_item" href="' + ui.escapeHtml(item.link) +
             '" data-name="' + ui.escapeHtml(item.name) + '">' +
               '<span class="sjs_shortcut_icon">' + window.SjsIcons.filled(item.icon) + '</span>' +
               '<span class="sjs_shortcut_name">' + ui.escapeHtml(item.name) + '</span>' +
             '</a></li>';
    }).join('');
  }

  /** 渲染出行向导 */
  function renderGuides(list) {
    var box = ui.$('#sjsMineGuides');
    if (!box) return;

    box.innerHTML = list.map(function (item) {
      return '<li><a class="sjs_guide_item" href="#" data-name="' + ui.escapeHtml(item.name) + '">' +
               '<span class="sjs_guide_icon">' + window.SjsIcons.line(item.icon) + '</span>' +
               '<span class="sjs_guide_name">' + ui.escapeHtml(item.name) + '</span>' +
             '</a></li>';
    }).join('');
  }

  /** 渲染常用功能 */
  function renderFunctions(list) {
    var box = ui.$('#sjsMineFunctions');
    if (!box) return;

    box.innerHTML = list.map(function (item) {
      return '<li><a class="sjs_function_item" href="#" data-name="' + ui.escapeHtml(item.name) + '">' +
               '<span class="sjs_function_icon">' + window.SjsIcons.line(item.icon) + '</span>' +
               '<span class="sjs_function_name">' + ui.escapeHtml(item.name) + '</span>' +
             '</a></li>';
    }).join('');
  }

  /** 渲染横幅文案 */
  function renderBanner(banner) {
    if (!banner) return;

    var title = ui.$('.sjs_mine_banner_title');
    var desc = ui.$('.sjs_mine_banner_desc');

    if (title && banner.title) title.textContent = banner.title;
    if (desc && banner.desc) desc.textContent = banner.desc;
  }

  /** 顶部工具与占位入口的演示反馈 */
  function initDemoActions() {
    var bindings = [
      ['#sjsMineSetting', '个人设置：演示页面，暂未接入'],
      ['#sjsMineMessage', '消息中心：演示页面，暂未接入']
    ];

    bindings.forEach(function (pair) {
      var node = ui.$(pair[0]);
      if (node) {
        node.addEventListener('click', function () { ui.toast(pair[1]); });
      }
    });

    document.addEventListener('click', function (event) {
      var target = event.target.closest('[data-name][href="#"]');
      if (!target) return;
      event.preventDefault();
      ui.toast(target.getAttribute('data-name') + '：演示页面，暂未接入');
    });
  }

  async function bootstrap() {
    var container = ui.$('#sjsMineGuides');

    try {
      var data = await api.getUser();
      renderProfile(data);
      renderShortcuts(data.shortcuts);
      renderBanner(data.banner);
      renderGuides(data.guides);
      renderFunctions(data.functions);
    } catch (error) {
      ui.renderError(container, error.message);
      ui.toast(error.message);
    }
  }

  initDemoActions();
  bootstrap();
})();
