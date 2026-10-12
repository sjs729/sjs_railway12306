/* ==========================================================================
   chart.js —— 原生 Canvas 图表组件（不依赖任何第三方库）
   项目：铁路12306 移动端网站模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-12-03　修改：2026-12-03

   为什么自己写：
     课程允许用 ECharts，但本项目约定「只能用原生 HTML/CSS/JS」，
     所以这里直接用 Canvas 2D API 手绘，代码可控、体积为零。

   包含：
     1. drawBarChart   柱状图（车次售出率）
     2. drawDonutChart 环形图（订单状态分布）
     3. drawLineChart  折线图（近 7 天订单量）
   所有图表都按 devicePixelRatio 放大画布，避免高分屏发虚。
   ========================================================================== */

window.SjsChart = (function () {
  'use strict';

  /* 从 CSS 变量读取配色，保证图表与全站风格一致 */
  function readColors() {
    var style = window.getComputedStyle(document.documentElement);

    function pick(name, fallback) {
      var value = style.getPropertyValue(name);
      return (value || '').trim() || fallback;
    }

    return {
      primary: pick('--sjs-color-primary', '#3b99fb'),
      text: pick('--sjs-color-text', '#222'),
      weak: pick('--sjs-color-text-weak', '#999'),
      line: pick('--sjs-color-border', '#e6e6e6')
    };
  }

  /**
   * 把画布按 devicePixelRatio 放大，返回已缩放的 2D 上下文
   * 不做这一步的话，在 2 倍屏上线条会糊成一团
   */
  function prepare(canvas, cssWidth, cssHeight) {
    var dpr = window.devicePixelRatio || 1;

    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
    canvas.style.width = cssWidth + 'px';
    canvas.style.height = cssHeight + 'px';

    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    return ctx;
  }

  /* ------------------------------------------------------------------
     柱状图：用于车次售出率
     data: [{ label: 'G1', value: 82.5 }, ...]
     ------------------------------------------------------------------ */
  function drawBarChart(canvas, data, options) {
    if (!canvas || !data || !data.length) return;

    var opts = options || {};
    var width = canvas.clientWidth || opts.width || 320;
    var height = opts.height || 180;
    var ctx = prepare(canvas, width, height);
    var colors = readColors();

    var padding = { top: 18, right: 8, bottom: 26, left: 30 };
    var plotW = width - padding.left - padding.right;
    var plotH = height - padding.top - padding.bottom;

    var maxValue = opts.max || 100;
    var barGap = 8;
    var barW = Math.max(6, (plotW - barGap * (data.length - 1)) / data.length);

    // 横向网格线与纵轴刻度
    ctx.strokeStyle = colors.line;
    ctx.fillStyle = colors.weak;
    ctx.font = '10px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    for (var i = 0; i <= 4; i += 1) {
      var y = padding.top + plotH * (i / 4);
      var value = Math.round(maxValue * (1 - i / 4));

      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(padding.left + plotW, y);
      ctx.stroke();

      ctx.fillText(value + '%', padding.left - 4, y);
    }

    // 柱子
    data.forEach(function (item, index) {
      var ratio = Math.min(1, Number(item.value) / maxValue);
      var barH = plotH * ratio;
      var x = padding.left + index * (barW + barGap);
      var y = padding.top + plotH - barH;

      var gradient = ctx.createLinearGradient(0, y, 0, y + barH);
      gradient.addColorStop(0, colors.primary);
      gradient.addColorStop(1, 'rgba(59, 153, 251, .45)');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.roundRect
        ? ctx.roundRect(x, y, barW, barH, 3)
        : ctx.rect(x, y, barW, barH);
      ctx.fill();

      // 数值
      ctx.fillStyle = colors.text;
      ctx.font = '9px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(Math.round(item.value) + '%', x + barW / 2, y - 2);

      // 车次号
      ctx.fillStyle = colors.weak;
      ctx.textBaseline = 'top';
      ctx.fillText(item.label, x + barW / 2, padding.top + plotH + 6);
    });
  }

  /* ------------------------------------------------------------------
     环形图：用于订单状态分布
     data: [{ name: '已支付', value: 3 }, ...]
     ------------------------------------------------------------------ */
  var DONUT_COLORS = ['#3b99fb', '#5fd0a8', '#ffb454', '#f27983', '#9b8cf5', '#79c0ff'];

  function drawDonutChart(canvas, data, options) {
    if (!canvas || !data || !data.length) return;

    var opts = options || {};
    var width = canvas.clientWidth || opts.width || 320;
    var height = opts.height || 200;
    var ctx = prepare(canvas, width, height);
    var colors = readColors();

    var total = data.reduce(function (sum, item) {
      return sum + Number(item.value || 0);
    }, 0);

    if (!total) return;

    var cx = width * 0.32;
    var cy = height / 2;
    var outer = Math.min(width * 0.28, height * 0.42);
    var inner = outer * 0.58;

    var start = -Math.PI / 2;

    data.forEach(function (item, index) {
      var angle = (Number(item.value) / total) * Math.PI * 2;
      var end = start + angle;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, outer, start, end);
      ctx.closePath();

      ctx.fillStyle = DONUT_COLORS[index % DONUT_COLORS.length];
      ctx.fill();

      start = end;
    });

    // 挖空中间形成环形
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(cx, cy, inner, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';

    // 中心的合计
    ctx.fillStyle = colors.text;
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(total), cx, cy - 6);

    ctx.fillStyle = colors.weak;
    ctx.font = '10px system-ui, sans-serif';
    ctx.fillText('总订单', cx, cy + 12);

    // 右侧图例
    var legendX = width * 0.58;
    var legendY = cy - data.length * 11;

    data.forEach(function (item, index) {
      var color = DONUT_COLORS[index % DONUT_COLORS.length];
      var y = legendY + index * 22;

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(legendX + 4, y, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = colors.text;
      ctx.font = '11px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.name + '  ' + item.value, legendX + 14, y);
    });
  }

  /* ------------------------------------------------------------------
     折线图：用于近 7 天订单量
     data: [{ label: '12-01', value: 3 }, ...]
     ------------------------------------------------------------------ */
  function drawLineChart(canvas, data, options) {
    if (!canvas || !data || !data.length) return;

    var opts = options || {};
    var width = canvas.clientWidth || opts.width || 320;
    var height = opts.height || 160;
    var ctx = prepare(canvas, width, height);
    var colors = readColors();

    var padding = { top: 16, right: 12, bottom: 24, left: 26 };
    var plotW = width - padding.left - padding.right;
    var plotH = height - padding.top - padding.bottom;

    var maxValue = Math.max.apply(null, data.map(function (d) {
      return Number(d.value);
    }));
    maxValue = maxValue <= 0 ? 1 : maxValue;

    function pointX(index) {
      if (data.length === 1) return padding.left + plotW / 2;
      return padding.left + (plotW * index) / (data.length - 1);
    }

    function pointY(value) {
      return padding.top + plotH - (Number(value) / maxValue) * plotH;
    }

    // 基线
    ctx.strokeStyle = colors.line;
    ctx.beginPath();
    ctx.moveTo(padding.left, padding.top + plotH);
    ctx.lineTo(padding.left + plotW, padding.top + plotH);
    ctx.stroke();

    // 折线
    ctx.beginPath();
    data.forEach(function (item, index) {
      var x = pointX(index);
      var y = pointY(item.value);
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = colors.primary;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // 面积填充
    ctx.lineTo(pointX(data.length - 1), padding.top + plotH);
    ctx.lineTo(pointX(0), padding.top + plotH);
    ctx.closePath();
    ctx.fillStyle = 'rgba(59, 153, 251, .16)';
    ctx.fill();

    // 数据点与标签
    data.forEach(function (item, index) {
      var x = pointX(index);
      var y = pointY(item.value);

      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.strokeStyle = colors.primary;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = colors.weak;
      ctx.font = '9px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(item.label, x, padding.top + plotH + 6);
    });
  }

  return {
    drawBarChart: drawBarChart,
    drawDonutChart: drawDonutChart,
    drawLineChart: drawLineChart
  };
})();
