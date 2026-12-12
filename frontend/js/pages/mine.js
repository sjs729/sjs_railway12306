/**
 * pages/mine.js —— 我的页脚本
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 */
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

  /** 顶部工具与占位入口 */
  function initDemoActions() {
    /* 设置页是真实存在的，直接跳转；消息中心暂无页面，保留演示提示 */
    var setting = ui.$('#sjsMineSetting');
    if (setting) {
      setting.addEventListener('click', function () {
        window.location.href = './settings.html';
      });
    }

    var bindings = [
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


  /* ------------------------------------------------------------------
     登录态：未登录显示「点击登录」，已登录显示昵称与退出按钮
     ------------------------------------------------------------------ */

  function renderLoginState() {
    var loggedIn = api.isLoggedIn();
    var saved = api.getSavedUser();

    var link = ui.$('#sjsMineAvatarLink');
    var name = ui.$('#sjsMineName');
    var hint = ui.$('#sjsMineLoginHint');
    var badges = ui.$('#sjsMineBadges');
    var logout = ui.$('#sjsMineLogout');

    if (loggedIn && saved) {
      if (name) name.textContent = saved.nickname || saved.username || '已登录';
      /* 真机头部只有昵称与两个核验徽章，不显示账号与角色，也不显示退出按钮 */
      if (hint) hint.hidden = true;
      if (logout) logout.hidden = true;
      if (link) link.setAttribute('href', './settings.html');
      if (link) link.setAttribute('aria-label', '进入个人设置');
      if (badges) badges.hidden = false;
      if (logout) logout.hidden = true;
    } else {
      if (name) name.textContent = '点击登录';
      if (hint) hint.textContent = '登录后可查询车票、管理订单与会员权益';
      if (link) link.setAttribute('href', './login.html?redirect=mine.html');
      if (link) link.setAttribute('aria-label', '点击登录');
      if (badges) badges.hidden = true;
      if (logout) logout.hidden = true;
    }

    return loggedIn;
  }

  /** 退出登录 */
  function initLogout() {
    var button = ui.$('#sjsMineLogout');
    if (!button) return;

    button.addEventListener('click', async function () {
      if (!window.confirm('确定退出登录吗？')) return;

      await api.logout();
      ui.toast('已退出登录');
      window.setTimeout(function () {
        window.location.reload();
      }, 500);
    });
  }

  async function bootstrap() {
    var container = ui.$('#sjsMineGuides');
    var loggedIn = renderLoginState();

    try {
      var data = await api.getUser();

      /* 未登录时保留「点击登录」的文案，不覆盖成接口里的演示昵称 */
      if (loggedIn) renderProfile(data);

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
  initLogout();
  bootstrap();
})();
