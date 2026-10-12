/* ==========================================================================
   pages/login.js —— 登录注册页脚本
   项目：铁路12306 移动端网站模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-10-12　修改：2026-12-03

   本页实现的 JavaScript 效果：
   1. 登录 / 注册双模式切换
   2. 用户名、密码的实时校验与错误提示
   3. 图形验证码加载与点击刷新
   4. 提交：调用真实接口，成功后保存 token 并按 redirect 回跳
   ========================================================================== */

(function () {
  'use strict';

  var ui = window.SjsUI;
  var api = window.SjsApi;

  var USER_RE = /^[A-Za-z0-9_\u4e00-\u9fa5]{3,20}$/;

  /* 当前模式：login / register */
  var mode = 'login';

  /* 当前验证码编号 */
  var captchaId = '';

  var form = ui.$('#sjsLoginForm');
  var userInput = ui.$('#sjsLoginUser');
  var nickInput = ui.$('#sjsLoginNick');
  var passInput = ui.$('#sjsLoginPass');
  var capInput = ui.$('#sjsLoginCap');
  var agree = ui.$('#sjsLoginAgree');
  var submitBtn = ui.$('#sjsLoginSubmit');
  var formError = ui.$('#sjsLoginFormError');

  /* ---------------- 错误提示 ---------------- */

  function setError(fieldId, errorId, message) {
    var field = ui.$(fieldId);
    var error = ui.$(errorId);

    if (field) field.classList.toggle('is_error', Boolean(message));
    if (error) error.textContent = message || '';
  }

  function clearError(fieldId, errorId) {
    setError(fieldId, errorId, '');
  }

  function showFormError(message) {
    if (formError) formError.textContent = message || '';
  }

  /* ---------------- 模式切换 ---------------- */

  function setMode(next) {
    mode = next;

    ui.$$('.sjs_login_tab').forEach(function (tab) {
      var active = tab.getAttribute('data-mode') === next;
      tab.classList.toggle('is_active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    var nickField = ui.$('#sjsFieldNick');
    if (nickField) nickField.classList.toggle('is_hidden', next !== 'register');

    if (submitBtn) submitBtn.textContent = next === 'register' ? '注册' : '登录';

    var tip = ui.$('#sjsLoginTip');
    if (tip) {
      tip.textContent = next === 'register'
        ? '注册成功后请用新账号登录'
        : '演示账号：sjsadmin / admin123456';
    }

    if (passInput) {
      passInput.setAttribute('autocomplete',
        next === 'register' ? 'new-password' : 'current-password');
    }

    showFormError('');
    clearError('#sjsFieldUser', '#sjsUserError');
    clearError('#sjsFieldPass', '#sjsPassError');
    clearError('#sjsFieldCap', '#sjsCapError');
  }

  /* ---------------- 验证码 ---------------- */

  async function refreshCaptcha() {
    var button = ui.$('#sjsLoginCaptcha');

    try {
      var data = await api.getCaptcha();
      captchaId = data.id;

      /* 接口返回的是一段 SVG 源码，直接作为图形显示 */
      if (button) button.innerHTML = data.image;

      if (capInput) capInput.value = '';
      clearError('#sjsFieldCap', '#sjsCapError');
    } catch (error) {
      captchaId = '';
      if (button) {
        button.innerHTML = '<span class="sjs_login_captcha_text">刷新失败</span>';
      }
      ui.toast('验证码加载失败，请检查后端服务');
    }
  }

  /* ---------------- 校验 ---------------- */

  function validateUser(silent) {
    var value = userInput ? userInput.value.trim() : '';

    if (!value) {
      if (!silent) setError('#sjsFieldUser', '#sjsUserError', '请输入用户名');
      return false;
    }

    if (!USER_RE.test(value)) {
      setError('#sjsFieldUser', '#sjsUserError',
        '用户名需 3-20 位，只能是中英文、数字或下划线');
      return false;
    }

    clearError('#sjsFieldUser', '#sjsUserError');
    return true;
  }

  function validatePass(silent) {
    var value = passInput ? passInput.value : '';

    if (!value) {
      if (!silent) setError('#sjsFieldPass', '#sjsPassError', '请输入密码');
      return false;
    }

    if (value.length < 6) {
      setError('#sjsFieldPass', '#sjsPassError', '密码至少 6 位');
      return false;
    }

    clearError('#sjsFieldPass', '#sjsPassError');
    return true;
  }

  function validateCap(silent) {
    var value = capInput ? capInput.value.trim() : '';

    if (!value) {
      if (!silent) setError('#sjsFieldCap', '#sjsCapError', '请输入图形验证码');
      return false;
    }

    if (!/^\d{4}$/.test(value)) {
      setError('#sjsFieldCap', '#sjsCapError', '验证码为 4 位数字');
      return false;
    }

    clearError('#sjsFieldCap', '#sjsCapError');
    return true;
  }

  /* ---------------- 提交 ---------------- */

  async function onSubmit(event) {
    event.preventDefault();
    showFormError('');

    var ok = validateUser(false);
    ok = validatePass(false) && ok;
    ok = validateCap(false) && ok;

    if (!agree || !agree.checked) {
      showFormError('请先阅读并同意服务协议与隐私政策');
      ok = false;
    }

    if (!ok) return;

    var payload = {
      username: userInput.value.trim(),
      password: passInput.value,
      captchaId: captchaId,
      captcha: capInput.value.trim()
    };

    if (mode === 'register') {
      payload.nickname = (nickInput && nickInput.value.trim()) || payload.username;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = mode === 'register' ? '注册中…' : '登录中…';
    }

    try {
      if (mode === 'register') {
        await api.register(payload);
        ui.toast('注册成功，请登录');
        setMode('login');
        if (passInput) passInput.value = '';
        await refreshCaptcha();
      } else {
        await api.login(payload);

        var params = new URLSearchParams(window.location.search);
        var redirect = params.get('redirect');
        var target = redirect ? './' + redirect : './mine.html';

        ui.toast('登录成功');
        window.setTimeout(function () {
          window.location.href = target;
        }, 400);
      }
    } catch (error) {
      showFormError(error.message);
      /* 验证码是一次性的，失败后必须换一张 */
      await refreshCaptcha();
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = mode === 'register' ? '注册' : '登录';
      }
    }
  }

  /* ---------------- 交互绑定 ---------------- */

  function initTabs() {
    ui.$$('.sjs_login_tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        if (tab.classList.contains('is_active')) return;
        setMode(tab.getAttribute('data-mode'));
      });
    });
  }

  function initInputs() {
    if (userInput) {
      userInput.addEventListener('input', function () {
        userInput.value = userInput.value.replace(/\s/g, '');
        if (userInput.value.length >= 3) validateUser(true);
        else clearError('#sjsFieldUser', '#sjsUserError');
      });
    }

    if (passInput) {
      passInput.addEventListener('input', function () {
        if (passInput.value.length >= 6) validatePass(true);
        else clearError('#sjsFieldPass', '#sjsPassError');
      });
    }

    if (capInput) {
      capInput.addEventListener('input', function () {
        capInput.value = capInput.value.replace(/\D/g, '').slice(0, 4);
        if (capInput.value.length === 4) validateCap(true);
        else clearError('#sjsFieldCap', '#sjsCapError');
      });
    }

    /* 眼睛按钮：切换密码明文 */
    var eye = ui.$('#sjsLoginEye');
    if (eye && passInput) {
      eye.addEventListener('click', function () {
        var showing = passInput.type === 'text';
        passInput.type = showing ? 'password' : 'text';
        eye.classList.toggle('is_on', !showing);
      });
    }

    /* 协议链接：演示页面，提示即可 */
    document.addEventListener('click', function (event) {
      var link = event.target.closest('.sjs_login_link');
      if (!link) return;
      event.preventDefault();
      ui.toast(link.getAttribute('data-name') + '：演示页面，暂未接入');
    });
  }

  function initCaptcha() {
    var button = ui.$('#sjsLoginCaptcha');
    if (button) {
      button.addEventListener('click', refreshCaptcha);
    }
    refreshCaptcha();
  }

  /* ---------------- 启动 ---------------- */

  initTabs();
  initInputs();
  initCaptcha();
  if (form) form.addEventListener('submit', onSubmit);

  showFormError('');
})();
