/* ==========================================================================
   pages/admin.js —— 后台管理页脚本
   项目：铁路12306 移动端网站模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-10-12　修改：2026-12-03

   本页实现的 JavaScript 效果：
   1. 登录态校验：未登录直接跳登录页
   2. 三个实体的列表渲染（车次 / 订单 / 资讯）
   3. 关键词搜索（带防抖）与分页
   4. 新增 / 编辑 / 删除的弹层表单
   5. 仪表盘三张原生 Canvas 图表
   ========================================================================== */

(function () {
  'use strict';

  var ui = window.SjsUI;
  var api = window.SjsApi;
  var chart = window.SjsChart;

  /* ---------------- 状态 ---------------- */

  var state = {
    entity: 'trains',      // 当前管理的实体
    page: 1,
    size: 5,
    keyword: '',
    total: 0,
    pages: 1,
    editingId: null,       // null 表示新增
    list: []
  };

  /* 三个实体的表格列定义：key 用于取值，label 用于表头 */
  var COLUMNS = {
    trains: [
      { key: 'no', label: '车次', width: '54px' },
      { key: 'route', label: '区间', width: '1fr' },
      { key: 'departTime', label: '发车', width: '52px' },
      { key: 'type', label: '类型', width: '46px' }
    ],
    orders: [
      { key: 'id', label: '订单号', width: '1fr' },
      { key: 'passenger', label: '乘客', width: '52px' },
      { key: 'amountText', label: '金额', width: '58px' },
      { key: 'statusText', label: '状态', width: '52px' }
    ],
    news: [
      { key: 'id', label: '编号', width: '42px' },
      { key: 'title', label: '标题', width: '1fr' },
      { key: 'date', label: '日期', width: '72px' }
    ]
  };

  /* 三个实体的表单字段定义 */
  var FORMS = {
    trains: [
      { key: 'no', label: '车次号', required: true, placeholder: '如 G1234' },
      { key: 'type', label: '类型', type: 'select',
        options: ['高铁', '动车', '普速'] },
      { key: 'fromStation', label: '出发站', required: true },
      { key: 'toStation', label: '到达站', required: true },
      { key: 'departTime', label: '发车时间', type: 'time' },
      { key: 'arriveTime', label: '到达时间', type: 'time' },
      { key: 'duration', label: '历时文案', placeholder: '如 4小时18分' },
      { key: 'travelDate', label: '开行日期', type: 'date' }
    ],
    orders: [
      { key: 'id', label: '订单号', placeholder: '留空则自动生成' },
      { key: 'trainNo', label: '车次号', required: true },
      { key: 'passenger', label: '乘客', required: true },
      { key: 'fromStation', label: '出发站' },
      { key: 'toStation', label: '到达站' },
      { key: 'traveleDate', label: '乘车日期', type: 'date', mapTo: 'travelDate' },
      { key: 'seatName', label: '席别', placeholder: '如 二等座' },
      { key: 'amount', label: '金额', type: 'number', step: '0.01' },
      { key: 'status', label: '状态', type: 'select',
        options: ['unpaid', 'paid', 'waitlist', 'booking', 'mine'] },
      { key: 'statusText', label: '状态文案', placeholder: '如 待支付' }
    ],
    news: [
      { key: 'id', label: '编号', placeholder: '留空则自动生成' },
      { key: 'title', label: '标题', required: true },
      { key: 'summary', label: '摘要', type: 'textarea' },
      { key: 'date', label: '发布日期', type: 'date' },
      { key: 'source', label: '来源', placeholder: '铁路12306' },
      { key: 'content', label: '正文（每行一段）', type: 'textarea', mapTo: 'contentLines' }
    ]
  };

  /* ---------------- 工具 ---------------- */

  /** 把车次记录转成一行可显示的字段 */
  function toRow(entity, item) {
    if (entity === 'trains') {
      return {
        no: item.no,
        route: item.fromStation + ' → ' + item.toStation,
        departTime: item.departTime,
        type: item.type
      };
    }

    if (entity === 'orders') {
      return {
        id: item.id,
        passenger: item.passenger,
        amountText: '¥' + ui.formatMoney(item.amount),
        statusText: item.statusText
      };
    }

    return {
      id: item.id,
      title: item.title,
      date: item.date
    };
  }

  /* ---------------- 列表渲染 ---------------- */

  function renderHead() {
    var box = ui.$('#sjsAdHeadRow');
    if (!box) return;

    var cols = COLUMNS[state.entity];
    box.style.gridTemplateColumns = cols.map(function (c) { return c.width; }).join(' ');

    box.innerHTML = cols.map(function (c) {
      return '<span>' + ui.escapeHtml(c.label) + '</span>';
    }).join('') + '<span>操作</span>';
  }

  function renderList() {
    var box = ui.$('#sjsAdList');
    if (!box) return;

    if (!state.list.length) {
      box.innerHTML = '<li class="sjs_ad_empty">没有匹配的数据</li>';
      return;
    }

    var cols = COLUMNS[state.entity];
    var template = cols.map(function (c) { return c.width; }).join(' ') + ' 74px';

    box.innerHTML = state.list.map(function (item, index) {
      var row = toRow(state.entity, item);

      var cells = cols.map(function (c) {
        var value = row[c.key] === undefined ? '' : row[c.key];
        return '<span class="sjs_ad_cell">' + ui.escapeHtml(value) + '</span>';
      }).join('');

      return '<li class="sjs_ad_row" style="grid-template-columns:' + template + '">' +
               cells +
               '<span class="sjs_ad_ops">' +
                 '<button class="sjs_ad_op" type="button" data-act="edit" ' +
                   'data-index="' + index + '">改</button>' +
                 '<button class="sjs_ad_op is_danger" type="button" data-act="del" ' +
                   'data-index="' + index + '">删</button>' +
               '</span>' +
             '</li>';
    }).join('');
  }

  function renderPager() {
    var info = ui.$('#sjsAdPageInfo');
    var prev = ui.$('#sjsAdPrev');
    var next = ui.$('#sjsAdNext');
    var count = ui.$('#sjsAdManageCount');

    if (info) info.textContent = state.page + ' / ' + (state.pages || 1);
    if (prev) prev.disabled = state.page <= 1;
    if (next) next.disabled = state.page >= state.pages;
    if (count) count.textContent = '共 ' + state.total + ' 条';
  }

  /* ---------------- 数据加载 ---------------- */

  async function loadList() {
    var box = ui.$('#sjsAdList');
    if (box) {
      box.innerHTML = '<li class="sjs_skeleton sjs_ad_row_placeholder"></li>';
    }

    try {
      var query = { page: state.page, size: state.size };
      if (state.keyword) query.kw = state.keyword;

      var data = await api.adminList(state.entity, query);

      state.list = data.list || [];
      state.total = data.total || 0;
      state.pages = data.pages || 1;
      state.page = data.page || 1;

      renderHead();
      renderList();
      renderPager();
    } catch (error) {
      if (box) {
        box.innerHTML = '<li class="sjs_ad_empty">' + ui.escapeHtml(error.message) + '</li>';
      }
      ui.toast(error.message);
    }
  }

  /* ---------------- 仪表盘 ---------------- */

  async function loadDashboard() {
    try {
      var data = await api.getDashboard();

      var orderEl = ui.$('#sjsAdSumOrder');
      var amountEl = ui.$('#sjsAdSumAmount');
      var trainEl = ui.$('#sjsAdSumTrain');
      var cityEl = ui.$('#sjsAdSumCity');

      if (orderEl) orderEl.textContent = data.summary.orderTotal;
      if (amountEl) amountEl.textContent = '¥' + ui.formatMoney(data.summary.amountTotal);
      if (trainEl) trainEl.textContent = data.summary.trainTotal;
      if (cityEl) cityEl.textContent = data.summary.cityTotal;

      /* 柱状图：车次售出率 */
      chart.drawBarChart(ui.$('#sjsAdBarChart'), data.trains.map(function (t) {
        return { label: t.no, value: t.rate };
      }), { max: 100, height: 180 });

      /* 环形图：订单状态分布 */
      chart.drawDonutChart(ui.$('#sjsAdDonutChart'), data.orderStatus, { height: 200 });

      /* 折线图：近 7 天订单量 */
      chart.drawLineChart(ui.$('#sjsAdLineChart'), data.recentOrders.map(function (r) {
        return { label: r.date.slice(5), value: r.count };
      }), { height: 160 });
    } catch (error) {
      ui.toast('仪表盘加载失败：' + error.message);
    }
  }

  /* ---------------- 弹层表单 ---------------- */

  function buildFields(entity, record) {
    var box = ui.$('#sjsAdFields');
    if (!box) return;

    var fields = FORMS[entity];

    box.innerHTML = fields.map(function (field) {
      var rawKey = field.mapTo || field.key;
      var value = record ? record[rawKey] : '';

      if (field.key === 'contentLines' || field.key === 'content') {
        value = record && record.content ? record.content.join('\n') : '';
      }

      var id = 'sjsField_' + field.key;
      var label = '<label class="sjs_modal_label" for="' + id + '">' +
                  ui.escapeHtml(field.label) +
                  (field.required ? '<i class="sjs_modal_req">*</i>' : '') +
                  '</label>';

      var input;

      if (field.type === 'select') {
        input = '<select class="sjs_modal_input" id="' + id + '" data-key="' +
                (field.mapTo || field.key) + '">' +
                field.options.map(function (opt) {
                  var selected = String(value) === String(opt) ? ' selected' : '';
                  return '<option value="' + ui.escapeHtml(opt) + '"' + selected + '>' +
                         ui.escapeHtml(opt) + '</option>';
                }).join('') +
                '</select>';
      } else if (field.type === 'textarea') {
        input = '<textarea class="sjs_modal_input sjs_modal_textarea" id="' + id +
                '" data-key="' + (field.mapTo || field.key) + '" rows="3" ' +
                'placeholder="' + ui.escapeHtml(field.placeholder || '') + '">' +
                ui.escapeHtml(value === undefined || value === null ? '' : value) +
                '</textarea>';
      } else {
        var step = field.step ? ' step="' + field.step + '"' : '';
        input = '<input class="sjs_modal_input" id="' + id + '" type="' +
                (field.type || 'text') + '" data-key="' +
                (field.mapTo || field.key) + '"' + step +
                ' value="' + ui.escapeHtml(value === undefined || value === null ? '' : value) +
                '" placeholder="' + ui.escapeHtml(field.placeholder || '') + '">';
      }

      return '<div class="sjs_modal_field">' + label + input + '</div>';
    }).join('');
  }

  function openModal(entity, record) {
    state.editingId = record ? (record.no || record.id) : null;

    var title = ui.$('#sjsAdModalTitle');
    if (title) {
      title.textContent = (record ? '编辑' : '新增') +
        ({ trains: '车次', orders: '订单', news: '资讯' }[entity]);
    }

    buildFields(entity, record);

    var error = ui.$('#sjsAdFormError');
    if (error) error.textContent = '';

    var modal = ui.$('#sjsAdModal');
    if (modal) modal.hidden = false;
  }

  function closeModal() {
    var modal = ui.$('#sjsAdModal');
    if (modal) modal.hidden = true;
    state.editingId = null;
  }

  /** 从表单收集数据，并按实体的字段要求整理 */
  function collectForm(entity) {
    var inputs = ui.$$('#sjsAdFields [data-key]');
    var payload = {};

    inputs.forEach(function (input) {
      var key = input.getAttribute('data-key');
      var value = input.value.trim();
      if (value !== '') payload[key] = value;
    });

    /* 资讯正文按行拆成数组，接口要求 content 是字符串数组 */
    if (entity === 'news' && typeof payload.contentLines === 'string') {
      payload.content = payload.contentLines
        .split('\n')
        .map(function (line) { return line.trim(); })
        .filter(Boolean);
      delete payload.contentLines;
    }

    /* 订单金额要转成数字 */
    if (entity === 'orders' && payload.amount) {
      payload.amount = Number(payload.amount);
    }

    return payload;
  }

  async function submitForm(event) {
    event.preventDefault();

    var errorBox = ui.$('#sjsAdFormError');
    var payload;

    try {
      payload = collectForm(state.entity);
    } catch (error) {
      if (errorBox) errorBox.textContent = error.message;
      return;
    }

    var submit = ui.$('#sjsAdSubmit');
    if (submit) submit.disabled = true;

    try {
      if (state.editingId) {
        await api.adminUpdate(state.entity, state.editingId, payload);
        ui.toast('已保存修改');
      } else {
        await api.adminCreate(state.entity, payload);
        ui.toast('已新增');
      }

      closeModal();
      await loadList();
      await loadDashboard();
    } catch (error) {
      if (errorBox) errorBox.textContent = error.message;
      ui.toast(error.message);
    } finally {
      if (submit) submit.disabled = false;
    }
  }

  async function deleteItem(item) {
    var id = item.no || item.id;
    if (!window.confirm('确定删除「' + id + '」吗？删除后不可恢复。')) return;

    try {
      await api.adminDelete(state.entity, id);
      ui.toast('已删除');
      await loadList();
      await loadDashboard();
    } catch (error) {
      ui.toast(error.message);
    }
  }

  /* ---------------- 交互绑定 ---------------- */

  function initTabs() {
    var tabs = ui.$$('.sjs_ad_tab');

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        if (tab.classList.contains('is_active')) return;

        tabs.forEach(function (other) {
          other.classList.remove('is_active');
          other.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('is_active');
        tab.setAttribute('aria-selected', 'true');

        state.entity = tab.getAttribute('data-entity');
        state.page = 1;
        state.keyword = '';
        state.editingId = null;

        var input = ui.$('#sjsAdSearchInput');
        if (input) input.value = '';

        loadList();
      });
    });
  }

  var searchTimer = null;

  function initSearch() {
    var input = ui.$('#sjsAdSearchInput');
    var form = ui.$('#sjsAdSearchForm');

    /* 输入时防抖：停下来 400ms 才真正发请求，避免每敲一个字查一次库 */
    if (input) {
      input.addEventListener('input', function () {
        window.clearTimeout(searchTimer);
        searchTimer = window.setTimeout(function () {
          state.keyword = input.value.trim();
          state.page = 1;
          loadList();
        }, 400);
      });
    }

    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        window.clearTimeout(searchTimer);
        state.keyword = input ? input.value.trim() : '';
        state.page = 1;
        loadList();
      });
    }
  }

  function initPager() {
    var prev = ui.$('#sjsAdPrev');
    var next = ui.$('#sjsAdNext');

    if (prev) {
      prev.addEventListener('click', function () {
        if (state.page <= 1) return;
        state.page -= 1;
        loadList();
      });
    }

    if (next) {
      next.addEventListener('click', function () {
        if (state.page >= state.pages) return;
        state.page += 1;
        loadList();
      });
    }
  }

  function initListActions() {
    var box = ui.$('#sjsAdList');
    if (!box) return;

    box.addEventListener('click', function (event) {
      var button = event.target.closest('.sjs_ad_op');
      if (!button) return;

      var index = Number(button.getAttribute('data-index'));
      var item = state.list[index];
      if (!item) return;

      if (button.getAttribute('data-act') === 'edit') {
        openModal(state.entity, item);
      } else {
        deleteItem(item);
      }
    });
  }

  function initModal() {
    var add = ui.$('#sjsAdAdd');
    var cancel = ui.$('#sjsAdCancel');
    var mask = ui.$('#sjsAdModalMask');
    var form = ui.$('#sjsAdForm');

    if (add) {
      add.addEventListener('click', function () {
        openModal(state.entity, null);
      });
    }

    if (cancel) cancel.addEventListener('click', closeModal);
    if (mask) mask.addEventListener('click', closeModal);
    if (form) form.addEventListener('submit', submitForm);

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeModal();
    });
  }

  function initLogout() {
    var button = ui.$('#sjsAdLogout');
    if (!button) return;

    button.addEventListener('click', async function () {
      if (!window.confirm('确定退出登录吗？')) return;
      await api.logout();
      window.location.href = './login.html';
    });
  }

  /* ---------------- 启动 ---------------- */

  async function bootstrap() {
    /* 未登录直接跳登录页，不允许看到任何管理数据 */
    if (!api.isLoggedIn()) {
      window.location.href = './login.html?redirect=admin.html';
      return;
    }

    try {
      var profile = await api.getProfile();

      var name = ui.$('#sjsAdName');
      var role = ui.$('#sjsAdRole');
      var login = ui.$('#sjsAdLogin');

      if (name) name.textContent = profile.nickname || profile.username;
      if (role) role.textContent = profile.role === 'admin' ? '系统管理员' : '普通用户';
      if (login) {
        login.textContent = '最后登录：' + (profile.lastLogin || '首次登录');
      }
    } catch (error) {
      /* 401 已在接口层统一处理并跳转，这里不再重复提示 */
      return;
    }

    await loadDashboard();
    await loadList();
  }

  initTabs();
  initSearch();
  initPager();
  initListActions();
  initModal();
  initLogout();
  bootstrap();
})();
