/* ==========================================================================
   pages/news-detail.js —— 公告资讯详情页脚本
   项目：铁路12306 移动端模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-10-08　修改：2026-12-03

   本页实现的 JavaScript 效果：
   1. 按地址栏 id 参数从接口取对应资讯并渲染（fetch 接口 /api/news）
   2. 相关资讯列表渲染，自动排除当前这条
   3. 分享按钮反馈
   ========================================================================== */

(function () {
  'use strict';

  var ui = window.SjsUI;
  var api = window.SjsApi;

  /** 渲染正文 */
  function renderArticle(item) {
    var title = ui.$('#sjsNewsTitle');
    var source = ui.$('#sjsNewsSource');
    var date = ui.$('#sjsNewsDate');
    var cover = ui.$('#sjsNewsCover');
    var content = ui.$('#sjsNewsContent');

    if (title) title.textContent = item.title;
    if (source) source.textContent = item.source || '铁路12306';
    if (date) date.textContent = item.date;
    if (cover) {
      cover.src = item.cover;
      cover.alt = item.title;
    }

    document.title = item.title + ' - 铁路12306 | 24001011009 申家硕';

    if (content) {
      content.innerHTML = (item.content || []).map(function (paragraph) {
        return '<p>' + ui.escapeHtml(paragraph) + '</p>';
      }).join('');
    }
  }

  /** 效果 2：相关资讯，排除当前条目 */
  function renderRelated(list, currentId) {
    var box = ui.$('#sjsNewsRelated');
    if (!box) return;

    var related = list.filter(function (item) { return item.id !== currentId; });
    if (!related.length) {
      box.innerHTML = '<li class="sjs_empty"><p>暂无其他资讯</p></li>';
      return;
    }

    box.innerHTML = related.map(function (item) {
      return '<li><a class="sjs_news_related_item" href="./news-detail.html?id=' +
               encodeURIComponent(item.id) + '">' +
               '<img class="sjs_news_related_cover" src="' + ui.escapeHtml(item.cover) +
                 '" alt="' + ui.escapeHtml(item.title) + '" width="84" height="63" loading="lazy">' +
               '<span class="sjs_news_related_body">' +
                 '<span class="sjs_news_related_title sjs_ellipsis_2">' +
                   ui.escapeHtml(item.title) + '</span>' +
                 '<span class="sjs_news_related_date">' + ui.escapeHtml(item.date) + '</span>' +
               '</span>' +
             '</a></li>';
    }).join('');
  }

  /* ---------------- 启动 ---------------- */

  async function bootstrap() {
    var box = ui.$('#sjsNewsContent');
    var params = new URLSearchParams(window.location.search);
    var id = params.get('id') || 'n1';

    try {
      var data = await api.getNews();
      var list = data.list || [];
      var current = list.filter(function (item) { return item.id === id; })[0] || list[0];

      if (!current) throw new Error('未找到对应的资讯内容');

      renderArticle(current);
      renderRelated(list, current.id);
    } catch (error) {
      ui.renderError(box, error.message);
      ui.toast(error.message);
    }
  }

  var share = ui.$('#sjsNewsShare');
  if (share) {
    share.addEventListener('click', function () {
      ui.toast('分享：演示页面，暂未接入');
    });
  }

  bootstrap();
})();
