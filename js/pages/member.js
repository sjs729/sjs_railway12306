/* ==========================================================================
   pages/member.js —— 铁路会员页脚本
   项目：铁路12306 移动端模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-10-08　修改：2026-12-03

   本页实现的 JavaScript 效果：
   1. 会员等级、积分、权益、活动 数据渲染（fetch 接口 /api/member）
   2. 成长进度条动画（进入页面后由 0 过渡到目标百分比）
   3. 活动轮播指示点自动切换
   ========================================================================== */

(function () {
  'use strict';

  var ui = window.SjsUI;
  var api = window.SjsApi;

  /** 会员等级与到期信息 */
  function renderLevel(data) {
    var level = ui.$('#sjsMemberLevelText');
    var expire = ui.$('#sjsMemberExpire');
    var upgrade = ui.$('#sjsMemberUpgrade');
    var assignee = ui.$('#sjsMemberAssigneeText');

    if (level && data.levelName) level.textContent = data.levelName;
    if (expire && data.expireText) expire.textContent = data.expireText;
    if (upgrade && data.upgradeText) upgrade.textContent = data.upgradeText;
    if (assignee && data.assigneeText) assignee.textContent = data.assigneeText;
  }

  /** 效果 2：成长进度条动画 */
  function animateProgress(ratio) {
    var bar = ui.$('#sjsMemberProgress');
    var wrap = ui.$('.sjs_member_progress');
    if (!bar) return;

    var percent = Math.max(0, Math.min(1, Number(ratio) || 0)) * 100;
    bar.style.width = '0%';

    if (wrap) wrap.setAttribute('aria-valuenow', String(Math.round(percent)));

    window.setTimeout(function () {
      bar.style.width = percent.toFixed(1) + '%';
    }, 120);
  }

  /** 积分面板 */
  function renderPoints(list) {
    var box = ui.$('#sjsMemberPoints');
    if (!box) return;

    box.innerHTML = list.map(function (item) {
      var action = item.actionText
        ? '<span class="sjs_member_point_action">' + ui.escapeHtml(item.actionText) + '</span>'
        : '';

      return '<li class="sjs_member_point">' +
               '<p class="sjs_member_point_value">' +
                 '<span>' + ui.escapeHtml(item.value) + '</span>' + action +
               '</p>' +
               '<p class="sjs_member_point_label">' + ui.escapeHtml(item.label) + '</p>' +
             '</li>';
    }).join('');
  }

  /** 会员权益卡片 */
  function renderRights(title, list) {
    var box = ui.$('#sjsMemberRights');
    if (!box) return;

    box.innerHTML = list.map(function (item) {
      var tag = item.tag
        ? '<span class="sjs_rights_tag">' + ui.escapeHtml(item.tag) + '</span>'
        : '';

      return '<li class="sjs_rights_item sjs_rights_theme_' + ui.escapeHtml(item.theme) + '">' +
               tag +
               '<p class="sjs_rights_name">' + ui.escapeHtml(item.title) + '</p>' +
               '<p class="sjs_rights_desc">' + ui.escapeHtml(item.desc) + '</p>' +
               '<button class="sjs_rights_btn" type="button" data-name="' +
                 ui.escapeHtml(item.title) + '">' +
                 '<span>' + ui.escapeHtml(item.actionText) + '</span>' +
                 '<svg class="sjs_rights_btn_icon" viewBox="0 0 24 24" aria-hidden="true">' +
                 '<path d="m9.5 5.5 6 6.5-6 6.5"/></svg>' +
               '</button>' +
             '</li>';
    }).join('');
  }

  /** 精彩会员活动 */
  function renderActivity(title, activity) {
    var heading = ui.$('#sjsActivityTitle');
    var name = ui.$('#sjsActivityName');
    var desc = ui.$('#sjsActivityDesc');
    var dots = ui.$('#sjsMemberDots');

    if (heading && title) heading.textContent = title;
    if (name && activity.title) name.textContent = activity.title;
    if (desc && activity.desc) desc.textContent = activity.desc;

    if (dots && activity.dots) {
      var html = '';
      for (var i = 0; i < activity.dots; i += 1) {
        html += '<li class="sjs_activity_dot' + (i === 0 ? ' is_active' : '') + '"></li>';
      }
      dots.innerHTML = html;
    }
  }

  /** 效果 3：活动指示点轮播 */
  function startActivityCarousel() {
    var dots = ui.$$('#sjsMemberDots .sjs_activity_dot');
    if (dots.length < 2) return;

    var current = 0;
    window.setInterval(function () {
      dots[current].classList.remove('is_active');
      current = (current + 1) % dots.length;
      dots[current].classList.add('is_active');
    }, 3200);
  }

  function initDemoActions() {
    var rule = ui.$('#sjsMemberRule');
    if (rule) {
      rule.addEventListener('click', function () {
        ui.toast('会员须知：演示页面，暂未接入');
      });
    }

    var assignee = ui.$('#sjsMemberAssignee');
    if (assignee) {
      assignee.addEventListener('click', function () {
        ui.toast('受让人管理：演示页面，暂未接入');
      });
    }

    document.addEventListener('click', function (event) {
      var target = event.target.closest('.sjs_rights_btn');
      if (target) {
        ui.toast(target.getAttribute('data-name') + '：演示页面，暂未接入');
        return;
      }
      var banner = event.target.closest('#sjsMemberActivity');
      if (banner) {
        event.preventDefault();
        ui.toast('会员活动：演示页面，暂未接入');
      }
    });
  }

  async function bootstrap() {
    var container = ui.$('#sjsMemberRights');

    try {
      var data = await api.getMember();
      renderLevel(data);
      renderPoints(data.points);
      renderRights(data.rightsTitle, data.rights);
      renderActivity(data.activityTitle, data.activity);

      animateProgress(data.progress);
      startActivityCarousel();
    } catch (error) {
      ui.renderError(container, error.message);
      ui.toast(error.message);
    }
  }

  initDemoActions();
  bootstrap();
})();
