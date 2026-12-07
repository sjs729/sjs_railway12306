/* ==========================================================================
   citypicker.js —— 全国城市选择器（公共组件）
   项目：铁路12306 移动端模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-10-11　修改：2026-12-03

   说明：
   1. 数据来自接口 /api/cities（MySQL 的 cities 表，3205 个全国站点），
      包含站点名、全拼、首字母、行政级别、所属省份，
      支持「中文名 / 全拼 / 首字母」三种搜索方式。
      收录范围与 12306 一致：地级市（沈阳）+ 县级市 / 县 / 市辖区（普兰店、大石桥、海城）。
   2. 同一套组件用于三处：首页顶部定位城市、首页出发站 / 到达站、车票查询页出发站 / 到达站。
   3. 交互完全对齐 12306：左侧全屏滑入、热门城市宫格、A-Z 分组、右侧字母索引快速跳转。

   用法：
     SjsCityPicker.open({
       title: '选择出发站',
       current: '郑州东',
       located: '北京',        // 可选，传了才显示「当前定位」
       onSelect: function (name) { ... }
     });
   ========================================================================== */

window.SjsCityPicker = (function () {
  'use strict';

  var ui = window.SjsUI;
  var api = window.SjsApi;

  /* ---------------- 数据缓存 ---------------- */

  var cityData = null;
  var loading = null;

  /** 预取城市数据，失败时返回 null，由调用方兜底 */
  function preload() {
    if (cityData) return Promise.resolve(cityData);
    if (loading) return loading;

    loading = api.getCities().then(function (data) {
      cityData = data;
      return data;
    }).catch(function () {
      loading = null;
      return null;
    });

    return loading;
  }

  /* ---------------- 状态 ---------------- */

  var root = null;
  var body = null;
  var searchBox = null;
  var input = null;
  var titleNode = null;
  var indexBar = null;
  var groupsNode = null;
  var hotNode = null;
  var locatedNode = null;
  var emptyNode = null;

  var currentOptions = {};
  var activeLetter = '';
  var built = false;

  /** 搜索结果单次最多渲染的条数（3205 个站点里，单字母能命中上千条） */
  var MAX_RESULT = 150;

  /* ---------------- 构建 DOM ---------------- */

  function build() {
    if (built) return;
    built = true;

    root = document.createElement('div');
    root.className = 'sjs_cp';
    root.hidden = true;
    root.innerHTML =
      '<div class="sjs_cp_panel" role="dialog" aria-modal="true" aria-label="选择城市">' +
        '<header class="sjs_cp_head">' +
          '<button class="sjs_cp_close" type="button" aria-label="关闭">' +
            '<svg class="sjs_cp_close_icon" viewBox="0 0 24 24" aria-hidden="true">' +
            '<path d="M6 6l12 12"/><path d="M18 6 6 18"/></svg>' +
          '</button>' +
          '<h2 class="sjs_cp_title">选择城市</h2>' +
          '<span class="sjs_cp_count"></span>' +
        '</header>' +
        '<div class="sjs_cp_search">' +
          '<svg class="sjs_cp_search_icon" viewBox="0 0 24 24" aria-hidden="true">' +
          '<circle cx="11" cy="11" r="6.6"/><path d="m15.8 15.8 4.4 4.4"/></svg>' +
          '<input class="sjs_cp_search_input" type="search" autocomplete="off" ' +
          'placeholder="输入城市名或拼音" aria-label="搜索站点">' +
          '<button class="sjs_cp_clear" type="button" aria-label="清空">' +
            '<svg class="sjs_cp_clear_icon" viewBox="0 0 24 24" aria-hidden="true">' +
            '<path d="M6 6l12 12"/><path d="M18 6 6 18"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="sjs_cp_body">' +
          '<div class="sjs_cp_located" hidden>' +
            '<p class="sjs_cp_label">当前定位</p>' +
            '<button class="sjs_cp_located_btn" type="button">' +
              '<svg class="sjs_cp_located_icon" viewBox="0 0 24 24" aria-hidden="true">' +
              '<path d="M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11z"/>' +
              '<circle cx="12" cy="10" r="2.6"/></svg>' +
              '<span></span>' +
            '</button>' +
          '</div>' +
          '<div class="sjs_cp_hot">' +
            '<p class="sjs_cp_label">热门城市</p>' +
            '<ul class="sjs_cp_grid"></ul>' +
          '</div>' +
          '<div class="sjs_cp_groups"></div>' +
          '<p class="sjs_cp_empty" hidden>没有找到匹配的站点</p>' +
        '</div>' +
        '<ol class="sjs_cp_index"></ol>' +
      '</div>';

    document.body.appendChild(root);

    body = ui.$('.sjs_cp_body', root);
    searchBox = ui.$('.sjs_cp_search', root);
    input = ui.$('.sjs_cp_search_input', root);
    titleNode = ui.$('.sjs_cp_title', root);
    indexBar = ui.$('.sjs_cp_index', root);
    groupsNode = ui.$('.sjs_cp_groups', root);
    hotNode = ui.$('.sjs_cp_hot', root);
    locatedNode = ui.$('.sjs_cp_located', root);
    emptyNode = ui.$('.sjs_cp_empty', root);

    bindEvents();
  }

  /* ---------------- 渲染 ---------------- */

  /** 生成一个城市按钮 */
  function cityButton(name, keyword) {
    var label = ui.escapeHtml(name);

    /* 按中文名搜索时，把命中的字高亮出来 */
    if (keyword && name.indexOf(keyword) !== -1) {
      label = label.replace(keyword, '<em>' + ui.escapeHtml(keyword) + '</em>');
    }

    var active = currentOptions.current === name ? ' is_active' : '';

    return '<li><button class="sjs_cp_city' + active + '" type="button" ' +
           'data-city="' + ui.escapeHtml(name) + '">' + label + '</button></li>';
  }

  /** 无关键字：热门城市 + A-Z 分组 */
  function renderGrouped() {
    var list = cityData.list;

    hotNode.hidden = false;

    /* 热门城市的容器是 build() 里那个 <ul class="sjs_cp_grid">，
       必须查 .sjs_cp_grid 而不是 .sjs_cp_hot_grid */
    var hotGrid = ui.$('.sjs_cp_grid', hotNode);
    if (hotGrid) {
      hotGrid.innerHTML = cityData.hot
        .map(function (name) { return cityButton(name, ''); })
        .join('');
    }

    var groups = {};
    list.forEach(function (item) {
      groups[item.initial] = groups[item.initial] || [];
      groups[item.initial].push(item.name);
    });

    var letters = Object.keys(groups).sort();

    if (!groupsNode) return;

    groupsNode.innerHTML = letters.map(function (letter) {
      return '<section class="sjs_cp_group" data-letter="' + letter + '">' +
               '<h3 class="sjs_cp_group_head">' + letter + '</h3>' +
               '<ul class="sjs_cp_grid">' +
                 groups[letter].map(function (name) { return cityButton(name, ''); }).join('') +
               '</ul>' +
             '</section>';
    }).join('');

    if (indexBar) {
      indexBar.innerHTML = letters.map(function (letter) {
        return '<li><button class="sjs_cp_index_item" type="button" data-letter="' +
               letter + '">' + letter + '</button></li>';
      }).join('');
      indexBar.hidden = false;
    }

    body.scrollTop = 0;
    setActiveLetter(letters[0]);
  }

  /** 有关键字：只展示匹配结果 */
  function renderFiltered(keyword) {
    var word = keyword.trim().toLowerCase();
    var raw = keyword.trim();

    var matched = cityData.list.filter(function (item) {
      return item.name.indexOf(raw) !== -1 ||
             item.pinyin.indexOf(word) !== -1 ||
             item.initial.toLowerCase() === word;
    });

    /* 单个字母可能命中上千条，渲染量太大会卡，只展示前 MAX_RESULT 条 */
    var shown = matched.slice(0, MAX_RESULT);
    var rest = matched.length - shown.length;

    if (hotNode) hotNode.hidden = true;
    if (indexBar) indexBar.hidden = true;
    if (emptyNode) emptyNode.hidden = matched.length > 0;
    if (!groupsNode) return;

    groupsNode.innerHTML = shown.length
      ? '<section class="sjs_cp_group">' +
          '<h3 class="sjs_cp_group_head">搜索结果 ' + matched.length + ' 个' +
            (rest > 0 ? '，已显示前 ' + MAX_RESULT + ' 个' : '') +
          '</h3>' +
          '<ul class="sjs_cp_grid">' +
            shown.map(function (item) { return cityButton(item.name, raw); }).join('') +
          '</ul>' +
          (rest > 0
            ? '<p class="sjs_cp_more">还有 ' + rest + ' 个结果，继续输入可缩小范围</p>'
            : '') +
        '</section>'
      : '';

    body.scrollTop = 0;
  }

  function render(keyword) {
    if (!cityData) return;
    if (keyword && keyword.trim()) {
      renderFiltered(keyword);
    } else {
      renderGrouped();
    }
  }

  /* ---------------- 字母索引 ---------------- */

  function setActiveLetter(letter) {
    if (!letter || letter === activeLetter) return;
    activeLetter = letter;

    ui.$$('.sjs_cp_index_item', indexBar).forEach(function (item) {
      item.classList.toggle('is_active', item.getAttribute('data-letter') === letter);
    });
  }

  function scrollToLetter(letter) {
    var group = ui.$('.sjs_cp_group[data-letter="' + letter + '"]', groupsNode);
    if (!group) return;

    var offset = group.getBoundingClientRect().top -
                 body.getBoundingClientRect().top + body.scrollTop;

    body.scrollTo({ top: offset, behavior: 'smooth' });
    setActiveLetter(letter);
  }

  /** 滚动时同步高亮右侧索引 */
  function syncIndexOnScroll() {
    if (!cityData || indexBar.hidden) return;

    var groups = ui.$$('.sjs_cp_group', groupsNode);
    var top = body.getBoundingClientRect().top + 8;

    for (var i = groups.length - 1; i >= 0; i -= 1) {
      if (groups[i].getBoundingClientRect().top <= top) {
        setActiveLetter(groups[i].getAttribute('data-letter'));
        return;
      }
    }
  }

  /* ---------------- 事件 ---------------- */

  function bindEvents() {
    ui.$('.sjs_cp_close', root).addEventListener('click', close);

    input.addEventListener('input', function () {
      searchBox.classList.toggle('is_filled', input.value.length > 0);
      render(input.value);
    });

    ui.$('.sjs_cp_clear', root).addEventListener('click', function () {
      input.value = '';
      searchBox.classList.remove('is_filled');
      render('');
      input.focus();
    });

    body.addEventListener('click', function (event) {
      var city = event.target.closest('.sjs_cp_city');
      if (city) {
        select(city.getAttribute('data-city'));
        return;
      }

      var locatedBtn = event.target.closest('.sjs_cp_located_btn');
      if (locatedBtn) {
        select(locatedBtn.getAttribute('data-city'));
      }
    });

    indexBar.addEventListener('click', function (event) {
      var item = event.target.closest('.sjs_cp_index_item');
      if (item) scrollToLetter(item.getAttribute('data-letter'));
    });

    body.addEventListener('scroll', syncIndexOnScroll, { passive: true });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && root && !root.hidden) close();
    });
  }

  function select(name) {
    var handler = currentOptions.onSelect;
    close();
    if (typeof handler === 'function') {
      /* 等收起动画开始再回调，避免视觉跳动 */
      window.setTimeout(function () { handler(name); }, 120);
    }
  }

  /* ---------------- 打开 / 关闭 ---------------- */

  async function open(options) {
    build();

    currentOptions = options || {};
    activeLetter = '';

    titleNode.textContent = currentOptions.title || '选择城市';
    input.value = '';
    searchBox.classList.remove('is_filled');
    emptyNode.hidden = true;
    indexBar.hidden = true;
    hotNode.hidden = true;
    groupsNode.innerHTML = '<p class="sjs_cp_label">站点数据加载中……</p>';

    /* 当前定位 */
    if (currentOptions.located) {
      locatedNode.hidden = false;
      var btn = ui.$('.sjs_cp_located_btn', root);
      btn.setAttribute('data-city', currentOptions.located);
      ui.$('span', btn).textContent = currentOptions.located;
    } else {
      locatedNode.hidden = true;
    }

    root.hidden = false;
    void root.offsetHeight;
    root.classList.add('is_open');
    document.body.style.overflow = 'hidden';

    var data = await preload();

    if (!data || !data.list || !data.list.length) {
      if (groupsNode) {
        groupsNode.innerHTML =
          '<p class="sjs_cp_empty">站点数据加载失败，请确认接口服务或本地数据文件可用</p>';
      }
      var countFail = ui.$('.sjs_cp_count', root);
      if (countFail) countFail.textContent = '加载失败';
      return;
    }

    var countNode = ui.$('.sjs_cp_count', root);
    if (countNode) countNode.textContent = '共 ' + data.total + ' 个站点';

    try {
      render('');
    } catch (error) {
      /* 渲染出错时给出明确提示，而不是让用户一直等「加载中」 */
      if (groupsNode) {
        groupsNode.innerHTML =
          '<p class="sjs_cp_empty">站点渲染出错：' + ui.escapeHtml(error.message) + '</p>';
      }
      if (window.console && window.console.error) {
        window.console.error('[城市选择器] 渲染失败：', error);
      }
    }
  }

  function close() {
    if (!root) return;

    root.classList.remove('is_open');
    document.body.style.overflow = '';

    window.setTimeout(function () {
      root.hidden = true;
    }, 280);
  }

  return {
    preload: preload,
    open: open,
    close: close
  };
})();
