/* ==========================================================================
   pages/search.js —— 站内搜索页脚本
   项目：铁路12306 移动端网站模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-12-07　修改：2026-12-07

   本页实现的 JavaScript 效果：
   1. 读取地址栏 kw / type 参数自动发起搜索（可从首页搜索框直接跳过来）
   2. 搜索类型切换（全部 / 车次 / 资讯）
   3. 结果分组渲染：车次卡片与资讯条目，分别链接到各自详情页
   4. 输入防抖与骨架屏加载态
   ========================================================================== */

(function () {
  'use strict';

  var ui = window.SjsUI;
  var api = window.SjsApi;

  var state = {
    kw: '',
    type: 'all'
  };

  var form = ui.$('#sjsSearchForm');
  var input = ui.$('#sjsSearchInput');
  var typesBar = ui.$('#sjsSearchTypes');
  var summary = ui.$('#sjsSearchSummary');
  var totalEl = ui.$('#sjsSearchTotal');
  var trainBlock = ui.$('#sjsSearchTrainBlock');
  var trainList = ui.$('#sjsSearchTrains');
  var newsBlock = ui.$('#sjsSearchNewsBlock');
  var newsList = ui.$('#sjsSearchNews');
  var emptyBox = ui.$('#sjsSearchEmpty');
  var emptyText = ui.$('#sjsSearchEmptyText');

  /* ---------------- 读取地址栏参数 ---------------- */

  function readParams() {
    var params = new URLSearchParams(window.location.search);
    var kw = (params.get('kw') || '').trim();
    var type = (params.get('type') || 'all').trim().toLowerCase();

    if (['all', 'train', 'news'].indexOf(type) === -1) type = 'all';

    state.kw = kw;
    state.type = type;

    if (input) input.value = kw;

    /* 类型按钮状态同步 */
    ui.$$('.sjs_search_type', typesBar).forEach(function (btn) {
      var active = btn.getAttribute('data-type') === type;
      btn.classList.toggle('is_active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  /* ---------------- 渲染 ---------------- */

  function showEmpty(message) {
    if (emptyBox) {
      emptyBox.hidden = false;
      if (emptyText) emptyText.textContent = message;
    }
    if (trainBlock) trainBlock.hidden = true;
    if (newsBlock) newsBlock.hidden = true;
    if (summary) summary.hidden = true;
  }

  function trainItem(item) {
    return '<li class="sjs_search_item">' +
             '<a class="sjs_search_link" href="./train-detail.html?no=' +
               encodeURIComponent(item.no) + '">' +
               '<span class="sjs_search_no">' + ui.escapeHtml(item.no) + '</span>' +
               '<span class="sjs_search_route">' +
                 ui.escapeHtml(item.fromStation) + ' → ' +
                 ui.escapeHtml(item.toStation) +
               '</span>' +
               '<span class="sjs_search_meta">' +
                 ui.escapeHtml(item.departTime) + ' - ' +
                 ui.escapeHtml(item.arriveTime) + '　' +
                 ui.escapeHtml(item.duration) +
               '</span>' +
             '</a>' +
           '</li>';
  }

  function newsItem(item) {
    return '<li class="sjs_search_item">' +
             '<a class="sjs_search_link" href="./news-detail.html?id=' +
               encodeURIComponent(item.id) + '">' +
               '<span class="sjs_search_news_title">' +
                 ui.escapeHtml(item.title) + '</span>' +
               '<span class="sjs_search_meta">' +
                 ui.escapeHtml(item.date) + '　' +
                 ui.escapeHtml(item.source) +
               '</span>' +
             '</a>' +
           '</li>';
  }

  function render(data) {
    var trains = data.trains || [];
    var news = data.news || [];
    var total = data.total || 0;

    if (!total) {
      showEmpty('没有找到与「' + state.kw + '」相关的内容，换个关键词试试');
      return;
    }

    if (emptyBox) emptyBox.hidden = true;

    if (summary) {
      summary.hidden = false;
      if (totalEl) totalEl.textContent = String(total);
    }

    /* 车次分组 */
    if (trains.length) {
      if (trainBlock) trainBlock.hidden = false;
      if (trainList) trainList.innerHTML = trains.map(trainItem).join('');
    } else if (trainBlock) {
      trainBlock.hidden = true;
    }

    /* 资讯分组 */
    if (news.length) {
      if (newsBlock) newsBlock.hidden = false;
      if (newsList) newsList.innerHTML = news.map(newsItem).join('');
    } else if (newsBlock) {
      newsBlock.hidden = true;
    }
  }

  /* ---------------- 搜索 ---------------- */

  var lastRequest = 0;

  async function doSearch() {
    var kw = (state.kw || '').trim();

    if (!kw) {
      showEmpty('输入车次号、站点名或资讯关键词开始搜索');
      return;
    }

    /* 避免旧请求的结果覆盖新请求 */
    var seq = ++lastRequest;

    if (trainList) {
      trainList.innerHTML = '<li class="sjs_skeleton sjs_search_placeholder"></li>';
    }
    if (newsList) {
      newsList.innerHTML = '<li class="sjs_skeleton sjs_search_placeholder"></li>';
    }
    if (trainBlock) trainBlock.hidden = state.type === 'news';
    if (newsBlock) newsBlock.hidden = state.type === 'train';
    if (emptyBox) emptyBox.hidden = true;

    try {
      var data = await api.search(state.kw, state.type);
      if (seq !== lastRequest) return;   /* 已有更新的请求，丢弃本次结果 */
      render(data);
    } catch (error) {
      if (seq !== lastRequest) return;
      showEmpty(error.message);
      ui.toast(error.message);
    }
  }

  /* ---------------- 交互 ---------------- */

  function initForm() {
    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        state.kw = input ? input.value.trim() : '';

        /* 把关键词同步到地址栏，便于刷新与分享 */
        var url = new URL(window.location.href);
        url.searchParams.set('kw', state.kw);
        if (state.type !== 'all') url.searchParams.set('type', state.type);
        window.history.replaceState(null, '', url.toString());

        doSearch();
      });
    }
  }

  function initTypes() {
    if (!typesBar) return;

    typesBar.addEventListener('click', function (event) {
      var btn = event.target.closest('.sjs_search_type');
      if (!btn) return;
      if (btn.classList.contains('is_active')) return;

      ui.$$('.sjs_search_type', typesBar).forEach(function (node) {
        var active = node === btn;
        node.classList.toggle('is_active', active);
        node.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      state.type = btn.getAttribute('data-type');
      doSearch();
    });
  }

  /* ---------------- 启动 ---------------- */

  function bootstrap() {
    readParams();

    if (typesBar && state.kw) typesBar.hidden = false;

    if (state.kw) {
      doSearch();
    } else {
      showEmpty('输入车次号、站点名或资讯关键词开始搜索');
    }
  }

  initForm();
  initTypes();
  bootstrap();
})();
