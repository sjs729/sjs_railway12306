/* ==========================================================================
   particle.js —— 首页顶部粒子背景动画（原生 Canvas）
   项目：铁路12306 移动端网站模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-12-03　修改：2026-12-03

   效果说明：
     - 粒子在顶部渐变区里缓慢飘动，相互靠近时连一条淡线
     - 指尖 / 鼠标经过会把粒子轻轻推开，产生互动感
     - 页面切到后台时暂停动画，省电
     - 系统开启「减少动态效果」时不启动，尊重无障碍设置

   性能考虑：
     粒子数量按画布宽度推算并封顶，避免在低端手机上拖慢滚动。
   ========================================================================== */

window.SjsParticle = (function () {
  'use strict';

  var MAX_PARTICLES = 60;
  var LINK_DISTANCE = 88;
  var SPEED = 0.22;

  /**
   * 在指定容器里创建粒子动画
   * @param {HTMLElement} container 承载画布的容器
   * @param {Object} [options]
   */
  function create(container, options) {
    if (!container) return null;

    var opts = options || {};

    /* 尊重系统的「减少动态效果」设置 */
    var reduceMotion = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return null;

    var canvas = document.createElement('canvas');
    canvas.className = 'sjs_particle_canvas';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    var ctx = canvas.getContext('2d');
    var particles = [];
    var width = 0;
    var height = 0;
    var dpr = window.devicePixelRatio || 1;
    var rafId = null;
    var pointer = { x: -999, y: -999, active: false };

    function resize() {
      var rect = container.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = window.devicePixelRatio || 1;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      /* 粒子数按宽度推算并封顶 */
      var count = Math.min(MAX_PARTICLES, Math.round(width / 14));
      particles = [];

      for (var i = 0; i < count; i += 1) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * SPEED,
          vy: (Math.random() - 0.5) * SPEED,
          r: 1 + Math.random() * 1.6
        });
      }
    }

    function step() {
      ctx.clearRect(0, 0, width, height);

      /* 先更新位置 */
      particles.forEach(function (p) {
        p.x += p.vx;
        p.y += p.vy;

        /* 碰到边界反弹，避免粒子跑出画布 */
        if (p.x <= 0 || p.x >= width) p.vx *= -1;
        if (p.y <= 0 || p.y >= height) p.vy *= -1;

        p.x = Math.max(0, Math.min(width, p.x));
        p.y = Math.max(0, Math.min(height, p.y));

        /* 指尖推开：距离越近推力越大 */
        if (pointer.active) {
          var dx = p.x - pointer.x;
          var dy = p.y - pointer.y;
          var dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 60 && dist > 0.01) {
            var push = (60 - dist) / 60 * 0.9;
            p.x += (dx / dist) * push;
            p.y += (dy / dist) * push;
          }
        }
      });

      /* 画连线：两个粒子离得近就连一条淡线 */
      for (var i = 0; i < particles.length; i += 1) {
        for (var j = i + 1; j < particles.length; j += 1) {
          var a = particles[i];
          var b = particles[j];
          var ddx = a.x - b.x;
          var ddy = a.y - b.y;
          var d = Math.sqrt(ddx * ddx + ddy * ddy);

          if (d >= LINK_DISTANCE) continue;

          var alpha = (1 - d / LINK_DISTANCE) * 0.34;
          ctx.strokeStyle = 'rgba(255, 255, 255, ' + alpha.toFixed(3) + ')';
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      /* 画粒子本体 */
      particles.forEach(function (p) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, .62)';
        ctx.fill();
      });

      rafId = window.requestAnimationFrame(step);
    }

    function start() {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(step);
    }

    function stop() {
      if (rafId === null) return;
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }

    /* 页面切到后台时暂停，回来再继续 */
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else start();
    });

    /* 指针交互 */
    container.addEventListener('pointermove', function (event) {
      var rect = container.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    });

    container.addEventListener('pointerleave', function () {
      pointer.active = false;
      pointer.x = -999;
      pointer.y = -999;
    });

    window.addEventListener('resize', function () {
      resize();
    }, { passive: true });

    resize();
    start();

    return { stop: stop, start: start };
  }

  return { create: create };
})();
