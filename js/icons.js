/* ==========================================================================
   icons.js —— 全站公共图标库（内联 SVG）
   项目：铁路12306 移动端模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-10-10　修改：2026-12-03

   说明：
   1. 全站图标一律用内联 SVG 绘制，不使用任何位图，符合「所有资源必须用本地资源」
      与「鼓励使用 SVG 实现图标」的要求。
   2. 分两套风格：
      · filled —— 实心填充，用于首页宫格、我的页快捷入口、出行服务入口
      · line   —— 线性描边，用于我的页「出行向导 / 常用功能」、订单页状态栏
   3. 颜色统一由 currentColor 控制，页面只改 CSS 的 color 即可换色。
   ========================================================================== */

window.SjsIcons = (function () {
  'use strict';

  /* ------------------------------------------------------------------
     实心图标
     ------------------------------------------------------------------ */
  var FILLED = {
    /* 首页宫格 —— 15 项 */
    station:
      '<rect x="2.6" y="5" width="18.8" height="15.6" rx="2.6"/><rect x="2.6" y="5" width="18.8" height="4.4" rx="2.6" fill="#fff" opacity=".45"/><rect x="6.4" y="11.8" width="3.4" height="2.7" rx=".8" fill="#fff"/><rect x="14.2" y="11.8" width="3.4" height="2.7" rx=".8" fill="#fff"/><rect x="10.3" y="16.6" width="3.4" height="2.7" rx=".8" fill="#fff"/>',
    periodic:
      '<rect x="2.4" y="6" width="14.6" height="10.6" rx="2.2"/><rect x="5" y="9" width="9.4" height="1.7" rx=".85" fill="#fff"/><rect x="5" y="12.4" width="6" height="1.7" rx=".85" fill="#fff"/><circle cx="17.4" cy="16.6" r="4.6"/><circle cx="17.4" cy="16.6" r="3.1" fill="#fff"/><path d="M17.4 15.1v1.7l1.2.8" stroke="currentColor" stroke-width="1" fill="none" stroke-linecap="round"/>',
    ecard:
      '<rect x="2.4" y="6" width="14.6" height="10.6" rx="2.2"/><rect x="5" y="9" width="9.4" height="1.7" rx=".85" fill="#fff"/><rect x="5" y="12.4" width="6" height="1.7" rx=".85" fill="#fff"/><circle cx="17.4" cy="16.6" r="4.6"/><circle cx="17.4" cy="16.6" r="2.9" fill="#fff"/><path d="M17.4 14.4v4.4M15.4 16.6h4" stroke="currentColor" stroke-width=".9" fill="none"/>',
    timetable:
      '<rect x="5.4" y="2.6" width="13.2" height="14.2" rx="3.4"/><rect x="8" y="6.2" width="8" height="1.9" rx=".95" fill="#fff"/><rect x="8" y="10" width="8" height="1.9" rx=".95" fill="#fff"/><rect x="7.2" y="13.4" width="2.4" height="2.2" rx=".7" fill="#fff"/><rect x="14.4" y="13.4" width="2.4" height="2.2" rx=".7" fill="#fff"/><rect x="6.2" y="17.6" width="2.8" height="3.8" rx="1.3"/><rect x="15" y="17.6" width="2.8" height="3.8" rx="1.3"/>',
    warm:
      '<path d="M6.6 2.8h10.8a2 2 0 0 1 2 2v16.4l-7.4-4-7.4 4V4.8a2 2 0 0 1 2-2z"/><path d="M12 14.4c-3-1.9-3.4-3.7-2.2-4.7.9-.7 1.9-.3 2.2.5.3-.8 1.3-1.2 2.2-.5 1.2 1 .8 2.8-2.2 4.7z" fill="#fff"/>',
    car:
      '<path d="M4.6 15.2v-3.6l1.7-4.1A2.2 2.2 0 0 1 8.3 6.1h7.4a2.2 2.2 0 0 1 2 1.4l1.7 4.1v3.6z"/><rect x="3" y="14" width="18" height="3" rx="1.5"/><rect x="6.8" y="9.4" width="4.2" height="2.6" rx=".7" fill="#fff"/><rect x="13" y="9.4" width="4.2" height="2.6" rx=".7" fill="#fff"/><circle cx="7.6" cy="18.2" r="2"/><circle cx="16.4" cy="18.2" r="2"/>',
    heart:
      '<path d="M12 20.8S3.4 15.6 3.4 9.9A4.9 4.9 0 0 1 12 6.6a4.9 4.9 0 0 1 8.6 3.3c0 5.7-8.6 10.9-8.6 10.9z"/>',
    hotel:
      '<rect x="3" y="6.2" width="18" height="3.6" rx="1.1"/><rect x="5.6" y="10.6" width="12.8" height="10.8"/><rect x="8" y="13.4" width="2.5" height="2.5" fill="#fff"/><rect x="13.5" y="13.4" width="2.5" height="2.5" fill="#fff"/><rect x="8" y="17.6" width="2.5" height="2.5" fill="#fff"/><rect x="13.5" y="17.6" width="2.5" height="2.5" fill="#fff"/>',
    taxi:
      '<path d="M4.6 15.4v-3.5l1.6-3.9a2.2 2.2 0 0 1 2-1.4h7.6a2.2 2.2 0 0 1 2 1.4l1.6 3.9v3.5z"/><rect x="3.2" y="14.2" width="17.6" height="2.8" rx="1.4"/><rect x="7" y="9.6" width="4" height="2.4" rx=".6" fill="#fff"/><rect x="13" y="9.6" width="4" height="2.4" rx=".6" fill="#fff"/><circle cx="7.8" cy="18.2" r="1.9"/><circle cx="16.2" cy="18.2" r="1.9"/>',
    travel:
      '<path d="M8.6 7.6 16.4 20H.8z"/><circle cx="18.4" cy="9.4" r="2.4"/><path d="M18.4 12.4c2 0 3.4 2.4 3.4 5.6h-6.8c0-3.2 1.4-5.6 3.4-5.6z"/>',
    dining:
      '<rect x="4.4" y="2.8" width="2.2" height="7.6" rx="1.1"/><rect x="4.4" y="12.4" width="2.2" height="8.8" rx="1.1"/><rect x="8.4" y="2.8" width="2.2" height="7.6" rx="1.1"/><rect x="8.4" y="12.4" width="2.2" height="8.8" rx="1.1"/><path d="M17.6 2.8c1.6 1.7 1.6 4.9 0 6.6v11.8h-2.6V2.8z"/>',
    busboat:
      '<rect x="2.6" y="5.4" width="13.6" height="11.2" rx="2.4"/><rect x="5" y="8.6" width="9" height="3.6" rx=".9" fill="#fff"/><circle cx="17.6" cy="16.4" r="4.6"/><circle cx="17.6" cy="16.4" r="1.5" fill="#fff"/><path d="M17.6 11.8v9.2M13 16.4h9.2" stroke="#fff" stroke-width="1" fill="none"/>',
    shop:
      '<path d="M2.8 8.6 5.1 3.4h13.8l2.3 5.2z"/><rect x="4.2" y="9.6" width="15.6" height="10.8" rx="1.8"/><rect x="9.6" y="13.8" width="4.8" height="6.6" rx=".7" fill="#fff"/>',
    invoice:
      '<path d="M5.6 2.8h12.8v18.4l-2.56-1.7-2.56 1.7-2.56-1.7-2.56 1.7-2.56-1.7z"/><rect x="8.4" y="7.2" width="7.2" height="1.8" rx=".9" fill="#fff"/><rect x="8.4" y="10.8" width="7.2" height="1.8" rx=".9" fill="#fff"/><rect x="8.4" y="14.4" width="4.6" height="1.8" rx=".9" fill="#fff"/>',
    insurance:
      '<path d="M12 2.6 20.2 5.7v6.4c0 4.6-3.4 8.4-8.2 9.7-4.8-1.3-8.2-5.1-8.2-9.7V5.7z"/><text x="12" y="15" text-anchor="middle" font-size="9" font-family="sans-serif" fill="#fff">保</text>',

    /* 我的页 —— 快捷三项 */
    passengers:
      '<rect x="2.6" y="4.6" width="18.8" height="14.8" rx="2.4"/><rect x="5.6" y="8" width="4.6" height="4.6" rx="1" fill="#fff"/><circle cx="7.9" cy="9.9" r="1.4"/><path d="M5.9 12.4c.4-1 1.1-1.5 2-1.5s1.6.5 2 1.5z" fill="#fff"/><rect x="12" y="8.4" width="6.6" height="1.7" rx=".85" fill="#fff"/><rect x="12" y="11.6" width="6.6" height="1.7" rx=".85" fill="#fff"/><rect x="5.6" y="15" width="13" height="1.7" rx=".85" fill="#fff"/>',
    myorder:
      '<path d="M4.4 3.4h11.2l4 4v13.2H4.4z"/><path d="M15.6 3.4v4h4" fill="#fff"/><rect x="7.4" y="11" width="9.2" height="1.8" rx=".9" fill="#fff"/><rect x="7.4" y="14.6" width="9.2" height="1.8" rx=".9" fill="#fff"/><rect x="7.4" y="18.2" width="5.6" height="1.8" rx=".9" fill="#fff"/>',
    coupon:
      '<path d="M2.6 7.4h18.8v3.2a2.6 2.6 0 0 0 0 5.2v3.2H2.6v-3.2a2.6 2.6 0 0 0 0-5.2z"/><path d="M13 7.4v2.4M13 12.2v2.4M13 17v2.4" stroke="#fff" stroke-width="1.6" fill="none"/>',

    /* 出行服务 —— 三项（橙色系，颜色由 CSS 控制） */
    rentcar:
      '<path d="M3 14.6v-3l1.5-3.9A2.1 2.1 0 0 1 6.5 6.4h7.3a2.1 2.1 0 0 1 2 1.3l1.5 3.9v3z"/><rect x="1.8" y="13.6" width="16.4" height="2.8" rx="1.4"/><circle cx="5.4" cy="17.6" r="1.9"/><circle cx="14.6" cy="17.6" r="1.9"/><path d="M11.4 9.6h2.2"/>',
    hotelstay:
      '<rect x="6.4" y="3" width="11.2" height="18" rx="1.6"/><rect x="9" y="6" width="6" height="2" rx="1" fill="#fff"/><rect x="9" y="9.8" width="6" height="2" rx="1" fill="#fff"/><rect x="9" y="13.6" width="6" height="2" rx="1" fill="#fff"/><rect x="10.4" y="17.4" width="3.2" height="2" rx="1" fill="#fff"/>',
    mall:
      '<path d="M2.2 7.6 4.6 2.6h14.8l2.4 5z"/><rect x="3.6" y="8.6" width="16.8" height="11.8" rx="1.8"/><rect x="9.2" y="13" width="5.6" height="7.4" rx=".8" fill="#fff"/>',

    /* 订单页 —— 业务入口（颜色由 CSS 控制） */
    custom:
      '<path d="M5 3.6h14v16.8H5z"/><rect x="8" y="7.4" width="8" height="1.8" rx=".9" fill="#fff"/><rect x="8" y="11" width="8" height="1.8" rx=".9" fill="#fff"/><rect x="8" y="14.6" width="5" height="1.8" rx=".9" fill="#fff"/>',
    catering:
      '<path d="M4.4 3.4h15.2a1.6 1.6 0 0 1 1.6 1.6v11.4H2.8V5a1.6 1.6 0 0 1 1.6-1.6z"/><path d="M1.6 17h20.8v3.6H1.6z"/><rect x="9.6" y="6.4" width="4.8" height="5.6" rx="1" fill="#fff"/>',
    airtrain:
      '<rect x="3.6" y="4.4" width="16.8" height="12.4" rx="2.4"/><path d="M6.4 20.6 8 16.8M17.6 20.6 16 16.8"/><rect x="6.6" y="7.6" width="4.4" height="3" rx="1" fill="#fff"/><rect x="13" y="7.6" width="4.4" height="3" rx="1" fill="#fff"/>',
    periodorder:
      '<rect x="2.8" y="5.6" width="18.4" height="13" rx="2.4"/><rect x="5.8" y="9" width="12.4" height="1.8" rx=".9" fill="#fff"/><rect x="5.8" y="12.8" width="8" height="1.8" rx=".9" fill="#fff"/>'
  };

  /* ------------------------------------------------------------------
     线性图标
     ------------------------------------------------------------------ */
  var LINE = {
    /* 我的页 · 出行向导 */
    g_station:  '<rect x="2.6" y="4.6" width="18.8" height="13.4" rx="2.2"/><path d="M6.4 8.2h11.2"/><path d="M6.4 11.8h7"/><path d="M9.4 18h5.2"/>',
    g_timetable:'<rect x="2.8" y="4.8" width="12.6" height="10.6" rx="2"/><path d="M5.8 8.2h6.6"/><path d="M5.8 11.4h4"/><circle cx="17.4" cy="16.6" r="4.2"/><path d="M17.4 14.4v2.4l1.6 1.1"/>',
    g_presale:  '<rect x="2.8" y="4.8" width="12.6" height="10.6" rx="2"/><path d="M5.8 8.2h6.6"/><circle cx="17.4" cy="16.6" r="4.2"/><path d="M17.4 14.4v2.4l1.6 1.1"/>',
    g_punctual: '<circle cx="12" cy="12.4" r="8.4"/><path d="M12 7.6v4.8l3.2 1.9"/>',
    g_price:    '<rect x="2.6" y="4.8" width="12.2" height="10.4" rx="2"/><path d="M5.6 8h6.2"/><path d="M5.6 11h3.6"/><circle cx="17.4" cy="16.6" r="4.2"/><path d="M17.4 14.2v4.8M16.2 15.4h2.4M16.2 17.8h2.4"/>',
    g_transfer: '<path d="M2.6 9h8.2"/><path d="M8.6 6.4 11.4 9l-2.8 2.6"/><circle cx="16.4" cy="16" r="5"/><path d="M16.4 13.6v2.6l1.8 1.2"/>',
    g_agent:    '<path d="M3.4 10.6 12 4l8.6 6.6"/><path d="M5.4 10.8v8.6h6.2"/><circle cx="16.6" cy="16.6" r="4"/><path d="M19.5 19.5 22 22"/>',
    g_more:     '<circle cx="5.4" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18.6" cy="12" r="1.7"/>',

    /* 我的页 · 常用功能 */
    f_idcard:      '<rect x="2.6" y="4.8" width="15" height="11.2" rx="2"/><circle cx="7.4" cy="9.4" r="2"/><path d="M4.4 13.6c.6-1.8 1.7-2.7 3-2.7s2.4.9 3 2.7"/><circle cx="17.2" cy="14.6" r="4"/><path d="M20.1 17.5 22 19.4"/><path d="M12.4 8.4h4"/><path d="M12.4 11.4h3"/>',
    f_fingerprint: '<path d="M6.6 6.8A7.6 7.6 0 0 1 12 4.4c2.2 0 4.2.9 5.6 2.4"/><path d="M4.4 10.6a8.2 8.2 0 0 1 15.2 0"/><path d="M6 14.4a6.4 6.4 0 0 1 12 0"/><path d="M8 17.6a4.6 4.6 0 0 1 8 0"/><path d="M10 20.2a2.6 2.6 0 0 1 4 0"/>',
    f_lock:        '<rect x="4.6" y="10.4" width="14.8" height="10" rx="2.4"/><path d="M8 10.4V7.8a4 4 0 0 1 8 0v2.6"/><path d="M12 14.4v2.6"/>',
    f_phone:       '<rect x="7" y="2.8" width="10" height="18.4" rx="2.4"/><path d="M10.4 5.6h3.2"/><path d="M10 18.6h4"/>',
    f_bell:        '<path d="M6.6 16.6V11a5.4 5.4 0 0 1 10.8 0v5.6z"/><path d="M9.8 19.6a2.2 2.2 0 0 0 4.4 0"/><path d="M12 5.6V3.4"/>',
    f_heartline:   '<path d="M12 20.2S3.8 15.4 3.8 9.9A4.6 4.6 0 0 1 12 6.9a4.6 4.6 0 0 1 8.2 3c0 5.5-8.2 10.3-8.2 10.3z"/>',
    f_refund:      '<rect x="2.6" y="4.8" width="13" height="10.2" rx="2"/><path d="M5.8 8.2h6.6"/><path d="M5.8 11.4h4.2"/><circle cx="17.4" cy="16.6" r="4.2"/><path d="M15.6 16.6h3.6"/>',
    f_student:     '<path d="M12 4 22 8.8l-10 4.8L2 8.8z"/><path d="M6.4 11.2v5c0 1.7 2.5 3 5.6 3s5.6-1.3 5.6-3v-5"/><path d="M22 8.8v6.4"/>',

    /* 订单页 · 状态栏 */
    t_pending:  '<rect x="3" y="4.8" width="18" height="14.4" rx="2.4"/><circle cx="12" cy="12" r="3.6"/><path d="M12 10v2.2l1.5 1"/>',
    t_paid:     '<rect x="3" y="4.8" width="18" height="14.4" rx="2.4"/><path d="M8 12.2 10.8 15 16 9.6"/>',
    t_waitlist: '<rect x="3" y="4.8" width="18" height="14.4" rx="2.4"/><circle cx="9.4" cy="10.6" r="2.2"/><path d="M5.4 16.4c.6-2 2-3 4-3s3.4 1 4 3"/><path d="M16 9.6h3M16 12.6h2"/>',
    t_booking:  '<rect x="3" y="4.8" width="18" height="14.4" rx="2.4"/><path d="M3 9.4h18"/><path d="M7.6 3.2v3.2M16.4 3.2v3.2"/><path d="M8 13.6h3M13 13.6h3"/>',
    t_myticket: '<rect x="3" y="6" width="18" height="12" rx="2.4"/><path d="M15 6v12"/><path d="M6.6 12h5.4"/>',

    /* 通用 */
    back:   '<path d="M15 4.5 7.5 12 15 19.5"/>',
    arrow:  '<path d="M9 5.5 15.5 12 9 18.5"/>',
    gear:   '<circle cx="12" cy="12" r="3.4"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4.1a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 11a2 2 0 1 1 0 4z"/>',
    chat:   '<path d="M4 7a2.5 2.5 0 0 1 2.5-2.5h11A2.5 2.5 0 0 1 20 7v6.2a2.5 2.5 0 0 1-2.5 2.5H9.4L5 19.4z"/><path d="M8.6 10.2h6.8"/>',
    search: '<circle cx="11" cy="11" r="6.6"/><path d="m15.8 15.8 4.4 4.4"/>',
    phone_service: '<path d="M4.6 15v-3.2a7.4 7.4 0 0 1 14.8 0V15"/><rect x="2.6" y="14" width="4" height="6.4" rx="1.8"/><rect x="17.4" y="14" width="4" height="6.4" rx="1.8"/>'
  };

  var filledCache = {};
  var lineCache = {};

  function build(source, cache, name) {
    if (cache[name] !== undefined) return cache[name];
    var content = source[name] || '';
    if (!content) { cache[name] = ''; return cache[name]; }
    var cls = source === FILLED ? 'sjs_svg_fill' : 'sjs_svg_line';
    cache[name] = '<svg class="' + cls + '" viewBox="0 0 24 24" aria-hidden="true">' +
                  content + '</svg>';
    return cache[name];
    return cache[name];
  }

  return {
    /** 实心图标 SVG 字符串 */
    filled: function (name) { return build(FILLED, filledCache, name); },
    /** 线性图标 SVG 字符串 */
    line: function (name) { return build(LINE, lineCache, name); },
    /** 图标是否存在 */
    has: function (name) { return !!(FILLED[name] || LINE[name]); }
  };
})();
