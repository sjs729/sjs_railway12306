/* ==========================================================================
   pages/index.js —— 首页脚本
   项目：铁路12306 移动端模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-10-08　修改：2026-12-03

   本页实现的 JavaScript 效果：
   1. 首页数据渲染（fetch 接口 /api/home）：通知条、查询卡、预约专区、功能宫格
   2. 出发站 / 到达站一键互换（带旋转动画）
   3. 车票 / 飞机票 / 汽车票 标签切换
   4. 日期选择联动星期文案（今天 / 明天 / 后天 / 周几）
   5. 历史记录一键回填与清除
   ========================================================================== */

(function () {
  'use strict';

  var ui = window.SjsUI;
  var api = window.SjsApi;

  /* 图标统一取自公共图标库 js/icons.js（实心风格） */
  function iconSvg(name) {
    return window.SjsIcons.filled(name);
  }

  /* ------------------------------------------------------------------
     日期工具
     ------------------------------------------------------------------ */

  /** 把 Date 转成 yyyy-mm-dd */
  function toISODate(date) {
    var m = String(date.getMonth() + 1).padStart(2, '0');
    var d = String(date.getDate()).padStart(2, '0');
    return date.getFullYear() + '-' + m + '-' + d;
  }

  /** 相对今天生成「今天 / 明天 / 后天 / 周X」 */
  function describeDate(isoDate) {
    var target = new Date(isoDate + 'T00:00:00');
    if (isNaN(target.getTime())) return '';

    var today = new Date();
    today.setHours(0, 0, 0, 0);

    var diff = Math.round((target - today) / 86400000);
    if (diff === 0) return '今天';
    if (diff === 1) return '明天';
    if (diff === 2) return '后天';
    if (diff === -1) return '昨天';

    return '周' + '日一二三四五六'.charAt(target.getDay());
  }

  /** 把 yyyy-mm-dd 显示成「10月12日」 */
  function formatMonthDay(isoDate) {
    var parts = isoDate.split('-');
    if (parts.length !== 3) return isoDate;
    return Number(parts[1]) + '月' + Number(parts[2]) + '日';
  }

  /* ------------------------------------------------------------------
     渲染
     ------------------------------------------------------------------ */

  /** 顶部：城市、搜索框占位、通知条 */
  function renderHeader(data) {
    var cityBox = ui.$('#sjsHomeCityName');
    var searchInput = ui.$('#sjsHomeSearch');
    var noticeBox = ui.$('.sjs_home_notice_title');
    var tagBox = ui.$('.sjs_home_notice_tag');
    var subBox = ui.$('.sjs_home_notice_sub');

    if (cityBox && data.city) {
      cityBox.textContent = readSavedCity(data.city);
    }

    if (searchInput && data.searchPlaceholder) {
      searchInput.placeholder = data.searchPlaceholder;
    }

    if (noticeBox && data.notice) {
      /* 不写死 <br>：真机是文字区宽度受限后自然换行，写死换行位置会与真机不一致 */
      noticeBox.textContent = '';
      noticeBox.append(
        document.createTextNode(data.notice.prefix),
        (function () {
          var em = document.createElement('span');
          em.className = 'sjs_home_notice_hl';
          em.textContent = data.notice.highlight;
          return em;
        })(),
        document.createTextNode(data.notice.suffix)
      );
    }
    if (tagBox && data.notice) tagBox.textContent = data.notice.tag;
    if (subBox && data.notice) subBox.textContent = data.notice.sub;
  }

  /** 查询卡：城市、日期、历史记录 */
  function renderQuery(data) {
    var from = ui.$('#sjsQueryFrom');
    var to = ui.$('#sjsQueryTo');
    var dateInput = ui.$('#sjsQueryDate');
    var dateText = ui.$('#sjsQueryDateText');
    var dateWeek = ui.$('#sjsQueryDateWeek');

    if (from && data.from) from.value = data.from;
    if (to && data.to) to.value = data.to;

    /* 接口里的默认日期是演示数据，可能已经过期；
       早于今天时自动改用今天，保证「今天 / 明天 / 后天」的文案总是对的 */
    var date = data.date;
    var todayISO = toISODate(new Date());
    if (!date || date < todayISO) date = todayISO;

    if (dateInput) {
      dateInput.value = date;
      if (dateText) dateText.textContent = formatMonthDay(date);
      if (dateWeek) dateWeek.textContent = describeDate(date);
    }

    ensureHistory(data.history);
    renderHistory(readHistory() || []);
  }

  /* ------------------------------------------------------------------
     历史搜索记录：持久化到 localStorage
     ------------------------------------------------------------------ */

  var HISTORY_KEY = 'sjs_query_history';
  var HISTORY_MAX = 5;

  /** 读取本地保存的历史记录；未初始化过则返回 null（区别于「用户清空后的空数组」） */
  function readHistory() {
    try {
      var raw = window.localStorage.getItem(HISTORY_KEY);
      if (raw === null) return null;
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : null;
    } catch (error) {
      return null;
    }
  }

  /** 把历史记录写回本地存储 */
  function saveHistory(list) {
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
    } catch (error) {
      /* 隐私模式写入失败时忽略，页面仍可正常使用 */
    }
  }

  /**
   * 首次进入时用接口返回的记录做初始化。
   * 只要本地已经有过记录（哪怕是空数组），就以本地为准，
   * 否则用户清除后再刷新又会看到接口里的演示数据。
   */
  function ensureHistory(seedList) {
    if (readHistory() !== null) return;

    var seed = (seedList || []).slice(0, HISTORY_MAX);
    saveHistory(seed);
  }

  /** 把一次查询的线路记入历史：去重后置顶，超出上限截断 */
  function pushHistory(route) {
    if (!route || route.indexOf('--') < 0) return;

    var current = readHistory() || [];
    var rest = current.filter(function (item) {
      return item !== route;
    });

    rest.unshift(route);
    saveHistory(rest.slice(0, HISTORY_MAX));
  }

  /** 历史记录列表 */
  function renderHistory(list) {
    var box = ui.$('#sjsQueryHistory');
    if (!box) return;

    if (!list.length) {
      box.innerHTML = '';
      return;
    }

    box.innerHTML = list.map(function (item) {
      return '<li class="sjs_query_history_cell">' +
             '<button class="sjs_query_history_item" type="button" data-route="' +
             ui.escapeHtml(item) + '">' + ui.escapeHtml(item) + '</button></li>';
    }).join('') +
    '<li class="sjs_query_history_cell">' +
    '<button class="sjs_query_history_clear" id="sjsHistoryClear" type="button">清除历史</button></li>';
  }

  /** 预约购票试点专区 */
  function renderBook(data) {
    var title = ui.$('.sjs_book_title');
    var head = ui.$('.sjs_book_head');
    var desc = ui.$('.sjs_book_desc');
    var btnText = ui.$('.sjs_book_btn span');

    if (title && data.title) title.textContent = data.title;
    if (head && data.head) head.textContent = data.head;
    if (desc && data.desc) desc.textContent = data.desc;
    if (btnText && data.action) btnText.textContent = data.action;
  }

  /** 常用功能宫格（16 项，含 AI 行程助手） */
  function renderServices(list) {
    var box = ui.$('#sjsHomeServices');
    if (!box) return;

    box.innerHTML = list.map(function (item) {
      var tag = item.tag
        ? '<span class="sjs_tag sjs_services_tag">' + ui.escapeHtml(item.tag) + '</span>'
        : '';

      /* 有 link 的输出成 <a>，没有的输出成 <li>，点击逻辑在 initServicesClick 里统一处理 */
      var inner =
        tag +
        '<span class="sjs_services_icon">' + iconSvg(item.icon) + '</span>' +
        '<span class="sjs_services_name">' + ui.escapeHtml(item.name) + '</span>';

      if (item.link) {
        return '<li class="sjs_services_item">' +
                 '<a class="sjs_services_link" href="' + ui.escapeHtml(item.link) + '"' +
                 ' data-name="' + ui.escapeHtml(item.name) + '">' + inner + '</a>' +
               '</li>';
      }

      return '<li class="sjs_services_item">' +
               '<button class="sjs_services_link" type="button"' +
               ' data-name="' + ui.escapeHtml(item.name) + '">' + inner + '</button>' +
             '</li>';
    }).join('');
  }

  /** 宫格点击：有链接的直接跳，没有的给「演示占位」提示 */
  function initServicesClick() {
    var box = ui.$('#sjsHomeServices');
    if (!box) return;

    box.addEventListener('click', function (event) {
      var link = event.target.closest('.sjs_services_link');
      if (!link) return;

      /* 真链接交给浏览器跳转，这里不用拦 */
      if (link.tagName === 'A') return;

      ui.toast(link.getAttribute('data-name') + '功能为演示占位，可先体验查询车票');
    });
  }

  /* ------------------------------------------------------------------
     铁路资讯
     ------------------------------------------------------------------ */

  /**
   * 渲染首页资讯列表。
   * 数据来自 /api/news，点击进入 news-detail.html?id=xxx，
   * 这样资讯详情页就有了真实入口，不再是孤岛页面。
   */
  function renderNews(list) {
    var box = ui.$('#sjsHomeNews');
    if (!box) return;

    if (!list || !list.length) {
      box.innerHTML = '';
      return;
    }

    box.innerHTML = list.slice(0, 6).map(function (item) {
      return '<li class="sjs_news_item">' +
               '<a class="sjs_news_link" href="./news-detail.html?id=' +
                 encodeURIComponent(item.id) + '">' +
                 '<span class="sjs_news_thumb">' +
                   '<img src="' + ui.escapeHtml(item.cover) + '" alt="" ' +
                     'width="72" height="52" loading="lazy">' +
                 '</span>' +
                 '<span class="sjs_news_text">' +
                   '<span class="sjs_news_item_title">' +
                     ui.escapeHtml(item.title) + '</span>' +
                   '<span class="sjs_news_item_meta">' +
                     ui.escapeHtml(item.date) + '　' +
                     ui.escapeHtml(item.source) +
                   '</span>' +
                 '</span>' +
               '</a>' +
             '</li>';
    }).join('');
  }

  /* ------------------------------------------------------------------
     交互
     ------------------------------------------------------------------ */

  /** 效果 2：出发站 / 到达站一键互换 */
  function initSwapStation() {
    var button = ui.$('#sjsQuerySwap');
    var from = ui.$('#sjsQueryFrom');
    var to = ui.$('#sjsQueryTo');
    if (!button || !from || !to) return;

    button.addEventListener('click', function () {
      var temp = from.value;
      from.value = to.value;
      to.value = temp;

      button.classList.toggle('is_spin');
    });
  }

  /** 效果 3：车票 / 飞机票 / 汽车票 标签切换 */
  function initQueryTabs() {
    var tabs = ui.$$('.sjs_query_tab');

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        if (tab.classList.contains('is_active')) return;

        tabs.forEach(function (other) {
          other.classList.remove('is_active');
          other.setAttribute('aria-selected', 'false');
        });

        tab.classList.add('is_active');
        tab.setAttribute('aria-selected', 'true');

        /* 飞机票有独立页面，直接跳过去 */
        if (tab.id === 'sjsTabFlight') {
          window.location.href = './flight.html';
          return;
        }

        var name = tab.textContent.trim();
        if (name !== '火车票') {
          ui.toast(name + '功能为演示占位，可继续体验火车票');
        }
      });
    });
  }

  /** 效果 4：日期变化时联动「今天 / 明天 / 后天」 */
  function initDatePicker() {
    var input = ui.$('#sjsQueryDate');
    var text = ui.$('#sjsQueryDateText');
    var week = ui.$('#sjsQueryDateWeek');
    if (!input || !text || !week) return;

    input.addEventListener('change', function () {
      if (!input.value) return;
      text.textContent = formatMonthDay(input.value);
      week.textContent = describeDate(input.value);
    });
  }

  /** 效果 5：历史记录一键回填与清除 */
  function initHistory() {
    var box = ui.$('#sjsQueryHistory');
    var from = ui.$('#sjsQueryFrom');
    var to = ui.$('#sjsQueryTo');
    if (!box || !from || !to) return;

    box.addEventListener('click', function (event) {
      var clearBtn = event.target.closest('#sjsHistoryClear');
      if (clearBtn) {
        /* 先落盘再清视图，否则刷新后接口数据又会把它填回来 */
        saveHistory([]);
        renderHistory([]);
        ui.toast('已清除搜索历史');
        return;
      }

      var item = event.target.closest('.sjs_query_history_item');
      if (!item) return;

      var parts = item.getAttribute('data-route').split('--');
      if (parts.length !== 2) return;

      from.value = parts[0];
      to.value = parts[1];
      ui.toast('已填入 ' + parts[0] + ' → ' + parts[1]);
    });
  }

  /**
   * 效果：提交查询时把当前线路记入历史
   * 表单本身是 GET 提交到 tickets.html，这里只负责写入记录，
   * 不阻止默认行为，页面会正常跳转。
   */
  function initRecordHistory() {
    var form = ui.$('#sjsQueryForm');
    var from = ui.$('#sjsQueryFrom');
    var to = ui.$('#sjsQueryTo');
    if (!form || !from || !to) return;

    form.addEventListener('submit', function () {
      var fromValue = from.value.trim();
      var toValue = to.value.trim();
      if (!fromValue || !toValue) return;

      pushHistory(fromValue + '--' + toValue);
    });
  }

  /**
   * 顶部搜索框：回车后跳转搜索页。
   * 搜索本身在 search.html 里通过 /api/search 发起，
   * 这里只负责把关键词带过去。
   */
  function initHomeSearch() {
    var input = ui.$('#sjsHomeSearch');
    if (!input) return;

    function go() {
      var kw = input.value.trim();
      if (!kw) {
        ui.toast('请输入要搜索的内容');
        return;
      }
      window.location.href = './search.html?kw=' + encodeURIComponent(kw);
    }

    input.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        go();
      }
    });

    input.addEventListener('search', go);
  }

  /** 顶部工具按钮：演示反馈 */
  function initTools() {
    var actions = {
      '#sjsHomeSwap': '换乘查询功能为演示占位',
      '#sjsHomeScan': '扫一扫功能为演示占位',
      '#sjsHomeMessage': '消息中心功能为演示占位',
      '#sjsBookBtn': '预约购票功能为演示占位'
    };

    Object.keys(actions).forEach(function (selector) {
      var node = ui.$(selector);
      if (!node) return;
      node.addEventListener('click', function () {
        ui.toast(actions[selector]);
      });
    });
  }

  /* ------------------------------------------------------------------
     效果 6：城市与车站选择
     统一使用公共组件 SjsCityPicker（数据来自接口 /api/cities，365 个全国城市）
     ------------------------------------------------------------------ */

  var CITY_KEY = 'sjs_railway_city';
  var locatedCity = '';

  /** 读取上次选择的城市，没有则用接口返回的默认城市 */
  function readSavedCity(fallback) {
    try {
      return window.localStorage.getItem(CITY_KEY) || fallback;
    } catch (error) {
      return fallback;
    }
  }

  /** 记住选择的城市 */
  function saveCity(name) {
    try {
      window.localStorage.setItem(CITY_KEY, name);
    } catch (error) {
      /* 隐私模式下 localStorage 不可用时忽略即可 */
    }
  }

  /** 效果 6：顶部定位城市 */
  function initCitySelect() {
    var trigger = ui.$('#sjsHomeCity');
    var label = ui.$('#sjsHomeCityName');
    if (!trigger || !label) return;

    trigger.addEventListener('click', function () {
      window.SjsCityPicker.open({
        title: '选择城市',
        current: label.textContent.trim(),
        located: locatedCity,
        onSelect: function (name) {
          label.textContent = name;
          saveCity(name);
          ui.toast('已切换到 ' + name);
        }
      });
    });
  }

  /** 效果 7：出发站 / 到达站改为从全国城市列表中选择 */
  function initStationSelect() {
    var fields = ui.$$('#sjsQueryForm [data-label]');

    fields.forEach(function (input) {
      input.addEventListener('click', function () {
        window.SjsCityPicker.open({
          title: input.getAttribute('data-label'),
          current: input.value.trim(),
          located: locatedCity,
          onSelect: function (name) {
            input.value = name;
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------
     启动
     ------------------------------------------------------------------ */

  async function bootstrap() {
    var container = ui.$('#sjsHomeServices');

    try {
      var data = await api.getHome();
      renderHeader(data);
      renderQuery(data.query);
      renderBook(data.book);
      renderServices(data.services);

      /* 资讯单独取，失败不影响首页主体 */
      try {
        var news = await api.getNews();
        renderNews(news.list);
      } catch (newsError) {
        renderNews([]);
      }

      locatedCity = data.city || '';
      window.SjsCityPicker.preload();
      initHistory();
    } catch (error) {
      ui.renderError(container, error.message);
      ui.toast(error.message);
    }
  }

  initServicesClick();
  initSwapStation();
  initQueryTabs();
  initDatePicker();
  initTools();
  initCitySelect();
  initStationSelect();
  initRecordHistory();
  initHomeSearch();
  bootstrap();
})();
