/* ==========================================================================
   pages/booking.js —— 确认订单页脚本
   项目：铁路12306 移动端网站模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-12-07　修改：2026-12-07

   本页实现的 JavaScript 效果：
   1. 读取车次与席别参数，渲染车次卡与席别四宫格
   2. 席别单选：点击切换蓝框选中态，无票格子不可点
   3. 日期条前一天 / 后一天切换，点击日期打开日历
   4. 乘车人多选弹层，选中后以标签形式展示，可单个移除
   5. 提交订单：校验席别与乘车人后调用接口落库
   ========================================================================== */

(function () {
  'use strict';

  var ui = window.SjsUI;
  var api = window.SjsApi;

  var WEEK = '日一二三四五六';

  var state = {
    no: 'K558',
    date: '',
    seatParam: '',       // 车次详情页带过来的席别名，用于预选
    seat: null,          // { name, price, remain, code }
    seats: [],
    passengers: [],      // 全部可选乘车人
    selected: []         // 已选中的乘车人 id 列表
  };

  /* ---------------- 工具 ---------------- */

  function toISO(date) {
    var m = String(date.getMonth() + 1).padStart(2, '0');
    var d = String(date.getDate()).padStart(2, '0');
    return date.getFullYear() + '-' + m + '-' + d;
  }

  function fromISO(iso) {
    var p = String(iso).split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }

  function money(value) {
    var n = Number(value) || 0;
    return n.toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
  }

  /** 余票文案：按真机口径，1 张以上显示具体数字，0 张显示「无」 */
  function remainText(remain) {
    return remain > 0 ? remain + '张' : '无';
  }

  /* ---------------- 日期条 ---------------- */

  function renderDate() {
    var text = ui.$('#sjsBkDateText');
    var week = ui.$('#sjsBkDateWeek');
    if (!state.date) return;

    var d = fromISO(state.date);
    if (isNaN(d.getTime())) return;

    if (text) text.textContent = (d.getMonth() + 1) + '月' + d.getDate() + '日';
    if (week) week.textContent = '周' + WEEK.charAt(d.getDay());

    /* 不能选过去的日期 */
    var todayISO = toISO(new Date());
    var prev = ui.$('#sjsBkPrevDay');
    if (prev) prev.disabled = state.date <= todayISO;
  }

  function shiftDate(days) {
    var d = fromISO(state.date);
    if (isNaN(d.getTime())) return;
    d.setDate(d.getDate() + days);

    var nextISO = toISO(d);
    var todayISO = toISO(new Date());
    if (nextISO < todayISO) return;

    state.date = nextISO;
    renderDate();
    ui.toast('日期已改为 ' + state.date);
  }

  function initDateBar() {
    var prev = ui.$('#sjsBkPrevDay');
    var next = ui.$('#sjsBkNextDay');
    var pick = ui.$('#sjsBkDateBtn');

    if (prev) prev.addEventListener('click', function () { shiftDate(-1); });
    if (next) next.addEventListener('click', function () { shiftDate(1); });

    if (pick) {
      pick.addEventListener('click', function () {
        window.SjsDatePicker.open({
          current: state.date,
          onSelect: function (iso) {
            state.date = iso;
            renderDate();
            ui.toast('日期已改为 ' + iso);
          }
        });
      });
    }
  }

  /* ---------------- 车次卡 ---------------- */

  function renderTrain(data) {
    var map = {
      '#sjsBkDepartTime': data.departTime,
      '#sjsBkArriveTime': data.arriveTime,
      '#sjsBkFromStation': data.fromStation,
      '#sjsBkToStation': data.toStation,
      '#sjsBkDuration': data.duration
    };

    Object.keys(map).forEach(function (sel) {
      var node = ui.$(sel);
      if (node && map[sel]) node.textContent = map[sel];
    });

    var no = ui.$('#sjsBkTrainNo');
    if (no && data.no) no.textContent = data.no;

    /* 站名下方的小标签：始发 / 终到 */
    var fromTag = ui.$('#sjsBkFromTag');
    if (fromTag) {
      fromTag.textContent = data.fromTag ? '始 ' + data.fromStation : '';
    }
    var toTag = ui.$('#sjsBkToTag');
    if (toTag) {
      toTag.textContent = data.toTag ? '终 ' + data.toStation : '';
    }
  }

  /* ---------------- 席别四宫格 ---------------- */

  function renderSeats(list) {
    var box = ui.$('#sjsBkSeatGrid');
    if (!box) return;

    state.seats = list || [];

    /* 预选规则：优先用车次详情页带过来的席别（且必须有票），
       没有或不匹配才退回第一个有票的席别 */
    var prefer = state.seatParam
      ? state.seats.filter(function (s) {
          return s.name === state.seatParam && s.remain > 0;
        })[0]
      : null;

    var firstAvailable = state.seats.filter(function (s) { return s.remain > 0; })[0];
    state.seat = prefer || firstAvailable || null;

    box.innerHTML = state.seats.map(function (item) {
      var sold = item.remain <= 0;
      var active = !sold && state.seat && state.seat.code === item.code;

      var cls = 'sjs_bk_seat';
      if (sold) cls += ' is_sold';
      if (active) cls += ' is_active';

      /* 卧铺类席别价格随铺位浮动，真机显示「¥222.5起」；座席类不带「起」 */
      var isBerth = item.name.indexOf('卧') !== -1;

      return '<li class="' + cls + '" data-code="' + ui.escapeHtml(item.code) + '"' +
               (sold ? ' aria-disabled="true"' : ' role="radio" tabindex="0"') + '>' +
               '<span class="sjs_bk_seat_name">' + ui.escapeHtml(item.name) + '</span>' +
               '<span class="sjs_bk_seat_price">&#165;' + money(item.price) +
                 (isBerth ? '起' : '') + '</span>' +
               '<span class="sjs_bk_seat_remain' + (sold ? ' is_sold' : '') + '">' +
                 remainText(item.remain) + '</span>' +
             '</li>';
    }).join('');

    setSeat(state.seat);
  }

  /** 切换选中席别 */
  function setSeat(seat) {
    state.seat = seat;

    ui.$$('.sjs_bk_seat').forEach(function (node) {
      var active = seat && node.getAttribute('data-code') === seat.code;
      node.classList.toggle('is_active', Boolean(active));
    });

    syncSubmitState();
  }

  function initSeatPicker() {
    var box = ui.$('#sjsBkSeatGrid');
    if (!box) return;

    box.addEventListener('click', function (event) {
      var cell = event.target.closest('.sjs_bk_seat');
      if (!cell || cell.classList.contains('is_sold')) return;

      var code = cell.getAttribute('data-code');
      var seat = state.seats.filter(function (s) { return s.code === code; })[0];
      if (!seat) return;

      setSeat(seat);
    });
  }

  /* ---------------- 乘车人 ---------------- */

  function renderPassengerChips() {
    var box = ui.$('#sjsBkPassengers');
    if (!box) return;

    var picked = state.passengers.filter(function (p) {
      return state.selected.indexOf(p.id) !== -1;
    });

    box.innerHTML = picked.map(function (p) {
      return '<li class="sjs_bk_passenger_chip">' +
               '<span>' + ui.escapeHtml(p.name) + '</span>' +
               '<em>' + ui.escapeHtml(p.ticketType) + '</em>' +
               '<button class="sjs_bk_passenger_del" type="button" ' +
                 'data-id="' + p.id + '" aria-label="移除乘车人">×</button>' +
             '</li>';
    }).join('');

    syncSubmitState();
  }

  function renderPassengerOptions() {
    var box = ui.$('#sjsBkPassengerOptions');
    if (!box) return;

    if (!state.passengers.length) {
      box.innerHTML = '<li class="sjs_bk_option"><span class="sjs_bk_option_name">' +
                      '暂无常用乘车人</span></li>';
      return;
    }

    box.innerHTML = state.passengers.map(function (p) {
      var active = state.selected.indexOf(p.id) !== -1;
      return '<li class="sjs_bk_option' + (active ? ' is_active' : '') + '" ' +
               'data-id="' + p.id + '">' +
               '<span class="sjs_bk_option_box"></span>' +
               '<span class="sjs_bk_option_info">' +
                 '<span class="sjs_bk_option_name">' + ui.escapeHtml(p.name) + '</span>' +
                 '<span class="sjs_bk_option_meta">' +
                   ui.escapeHtml(p.idType) + '　' + ui.escapeHtml(p.idNo) +
                 '</span>' +
               '</span>' +
             '</li>';
    }).join('');
  }

  function openPassengerModal() {
    renderPassengerOptions();
    var modal = ui.$('#sjsBkPassengerModal');
    if (modal) modal.hidden = false;
  }

  function closePassengerModal() {
    var modal = ui.$('#sjsBkPassengerModal');
    if (modal) modal.hidden = true;
  }

  function initPassengerModal() {
    var add = ui.$('#sjsBkAddPassenger');
    var cancel = ui.$('#sjsBkPassengerCancel');
    var ok = ui.$('#sjsBkPassengerOk');
    var mask = ui.$('#sjsBkPassengerMask');
    var options = ui.$('#sjsBkPassengerOptions');
    var list = ui.$('#sjsBkPassengers');

    if (add) add.addEventListener('click', openPassengerModal);
    if (cancel) cancel.addEventListener('click', closePassengerModal);
    if (mask) mask.addEventListener('click', closePassengerModal);

    if (options) {
      options.addEventListener('click', function (event) {
        var item = event.target.closest('.sjs_bk_option');
        if (!item) return;

        var id = Number(item.getAttribute('data-id'));
        if (isNaN(id)) return;

        var at = state.selected.indexOf(id);
        if (at === -1) state.selected.push(id);
        else state.selected.splice(at, 1);

        item.classList.toggle('is_active');
      });
    }

    if (ok) {
      ok.addEventListener('click', function () {
        closePassengerModal();
        renderPassengerChips();
      });
    }

    /* 移除已选乘车人 */
    if (list) {
      list.addEventListener('click', function (event) {
        var btn = event.target.closest('.sjs_bk_passenger_del');
        if (!btn) return;

        var id = Number(btn.getAttribute('data-id'));
        var at = state.selected.indexOf(id);
        if (at !== -1) state.selected.splice(at, 1);

        renderPassengerChips();
      });
    }
  }

  /* ---------------- 提交 ---------------- */

  function syncSubmitState() {
    var btn = ui.$('#sjsBkSubmit');
    if (!btn) return;

    var hasSeat = Boolean(state.seat);
    var hasPeople = state.selected.length > 0;
    btn.disabled = !(hasSeat && hasPeople);
  }

  async function submitOrder() {
    if (!state.seat) {
      ui.toast('请选择席别');
      return;
    }
    if (!state.selected.length) {
      ui.toast('请选择乘车人');
      return;
    }

    var picked = state.passengers.filter(function (p) {
      return state.selected.indexOf(p.id) !== -1;
    });

    var btn = ui.$('#sjsBkSubmit');
    if (btn) {
      btn.disabled = true;
      btn.textContent = '提交中…';
    }

    try {
      var result = await api.createOrder({
        trainNo: state.no,
        travelDate: state.date,
        seatName: state.seat.name,
        seatCode: state.seat.code,
        passengers: picked.map(function (p) { return p.name; })
      });

      ui.toast('订单提交成功：' + result.id);

      window.setTimeout(function () {
        window.location.href = './order-detail.html?id=' +
          encodeURIComponent(result.id);
      }, 700);
    } catch (error) {
      ui.toast(error.message);
    } finally {
      if (btn) {
        btn.textContent = '提交订单';
        syncSubmitState();
      }
    }
  }

  function initSubmit() {
    var btn = ui.$('#sjsBkSubmit');
    if (btn) btn.addEventListener('click', submitOrder);

    var refund = ui.$('#sjsBkRefund');
    if (refund) {
      refund.addEventListener('click', function () {
        ui.toast('退改说明：开车前 8 天以上退票不收手续费');
      });
    }

    document.addEventListener('click', function (event) {
      var link = event.target.closest('.sjs_bk_agree_link');
      if (!link) return;
      event.preventDefault();
      ui.toast(link.getAttribute('data-name') + '：演示页面');
    });
  }

  /* ---------------- 启动 ---------------- */

  async function bootstrap() {
    var params = new URLSearchParams(window.location.search);
    state.no = params.get('no') || 'K558';

    state.seatParam = (params.get('seat') || '').trim();

    var dateParam = params.get('date') || '';
    state.date = /^\d{4}-\d{2}-\d{2}$/.test(dateParam)
      ? dateParam
      : toISO(new Date());

    renderDate();

    try {
      var data = await api.getTrainDetail(state.no);
      renderTrain(data);
      renderSeats(data.seats || []);
    } catch (error) {
      ui.toast(error.message);
    }

    try {
      var p = await api.getPassengers();
      state.passengers = p.list || [];
    } catch (error) {
      state.passengers = [];
    }

    renderPassengerChips();
    syncSubmitState();
  }

  initDateBar();
  initSeatPicker();
  initPassengerModal();
  initSubmit();
  bootstrap();
})();
