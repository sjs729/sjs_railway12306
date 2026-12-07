/* ==========================================================================
   pages/register.js —— 注册页脚本
   项目：铁路12306 移动端网站模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-12-07　修改：2026-12-07

   本页实现的 JavaScript 效果：
   1. 用户名、手机号、密码、确认密码的实时校验
   2. 图形验证码加载与点击刷新
   3. 提交注册：调用 /api/register，成功后跳转登录页
   ========================================================================== */

(function () {
  'use strict';

  var ui = window.SjsUI;
  var api = window.SjsApi;

  /* 用户名：3-20 位，中英文、数字、下划线 */
  var USER_RE = /^[A-Za-z0-9_\u4e00-\u9fa5]{3,20}$/;
  /* 手机号：中国大陆 11 位 */
  var PHONE_RE = /^1[3-9]\d{9}$/;
  /* 验证码：4 位数字 */
  var CAP_RE = /^\d{4}$/;

  var captchaId = '';

  var form = ui.$('#sjsRegisterForm');
  var userInput = ui.$('#sjsRegUser');
  var nickInput = ui.$('#sjsRegNick');
  var phoneInput = ui.$('#sjsRegPhone');
  var passInput = ui.$('#sjsRegPass');
  var pass2Input = ui.$('#sjsRegPass2');
  var capInput = ui.$('#sjsRegCap');
  var agree = ui.$('#sjsRegAgree');
  var submitBtn = ui.$('#sjsRegSubmit');
  var formError = ui.$('#sjsRegFormError');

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

  /* ---------------- 验证码 ---------------- */

  async function refreshCaptcha() {
    var button = ui.$('#sjsRegCaptcha');

    try {
      var data = await api.getCaptcha();
      captchaId = data.id;

      if (button) button.innerHTML = data.image;

      if (capInput) capInput.value = '';
      clearError('#sjsRegFieldCap', '#sjsRegCapError');
    } catch (error) {
      captchaId = '';
      if (button) {
        button.innerHTML = '<span class="sjs_login_captcha_text">刷新失败</span>';
      }
      ui.toast('验证码加载失败，请检查接口服务是否启动');
    }
  }

  /* ---------------- 校验 ---------------- */

  function validateUser(silent) {
    var value = userInput ? userInput.value.trim() : '';

    if (!value) {
      if (!silent) setError('#sjsRegFieldUser', '#sjsRegUserError', '请输入用户名');
      return false;
    }
    if (!USER_RE.test(value)) {
      setError('#sjsRegFieldUser', '#sjsRegUserError',
        '用户名需 3-20 位，只能是中英文、数字或下划线');
      return false;
    }

    clearError('#sjsRegFieldUser', '#sjsRegUserError');
    return true;
  }

  function validatePhone(silent) {
    var value = phoneInput ? phoneInput.value.trim() : '';

    /* 手机号选填，留空直接通过 */
    if (!value) {
      clearError('#sjsRegFieldPhone', '#sjsRegPhoneError');
      return true;
    }
    if (!PHONE_RE.test(value)) {
      setError('#sjsRegFieldPhone', '#sjsRegPhoneError', '手机号格式不正确');
      return false;
    }

    clearError('#sjsRegFieldPhone', '#sjsRegPhoneError');
    return true;
  }

  function validatePass(silent) {
    var value = passInput ? passInput.value : '';

    if (!value) {
      if (!silent) setError('#sjsRegFieldPass', '#sjsRegPassError', '请输入密码');
      return false;
    }
    if (value.length < 6) {
      setError('#sjsRegFieldPass', '#sjsRegPassError', '密码至少 6 位');
      return false;
    }

    clearError('#sjsRegFieldPass', '#sjsRegPassError');
    return true;
  }

  function validatePass2(silent) {
    var value = pass2Input ? pass2Input.value : '';
    var first = passInput ? passInput.value : '';

    if (!value) {
      if (!silent) setError('#sjsRegFieldPass2', '#sjsRegPass2Error', '请再次输入密码');
      return false;
    }
    if (value !== first) {
      setError('#sjsRegFieldPass2', '#sjsRegPass2Error', '两次输入的密码不一致');
      return false;
    }

    clearError('#sjsRegFieldPass2', '#sjsRegPass2Error');
    return true;
  }

  function validateCap(silent) {
    var value = capInput ? capInput.value.trim() : '';

    if (!value) {
      if (!silent) setError('#sjsRegFieldCap', '#sjsRegCapError', '请输入图形验证码');
      return false;
    }
    if (!CAP_RE.test(value)) {
      setError('#sjsRegFieldCap', '#sjsRegCapError', '验证码为 4 位数字');
      return false;
    }

    clearError('#sjsRegFieldCap', '#sjsRegCapError');
    return true;
  }

  /* ---------------- 提交 ---------------- */

  async function onSubmit(event) {
    event.preventDefault();
    showFormError('');

    var ok = validateUser(false);
    ok = validatePhone(false) && ok;
    ok = validatePass(false) && ok;
    ok = validatePass2(false) && ok;
    ok = validateCap(false) && ok;

    if (!agree || !agree.checked) {
      showFormError('请先阅读并同意服务协议与隐私政策');
      ok = false;
    }

    if (!ok) return;

    var payload = {
      username: userInput.value.trim(),
      password: passInput.value,
      nickname: (nickInput && nickInput.value.trim()) || userInput.value.trim(),
      captchaId: captchaId,
      captcha: capInput.value.trim()
    };

    var phone = phoneInput ? phoneInput.value.trim() : '';
    if (phone) payload.phone = phone;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = '注册中…';
    }

    try {
      await api.register(payload);
      ui.toast('注册成功，正在跳转登录');

      /* 注册只创建账号，不自动登录，让用户用新账号登录一次更符合真实流程 */
      window.setTimeout(function () {
        window.location.href = './login.html';
      }, 700);
    } catch (error) {
      showFormError(error.message);
      /* 验证码一次性，失败后必须换新的 */
      await refreshCaptcha();
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = '注册';
      }
    }
  }

  /* ---------------- 交互绑定 ---------------- */

  function initInputs() {
    if (userInput) {
      userInput.addEventListener('input', function () {
        userInput.value = userInput.value.replace(/\s/g, '');
        if (userInput.value.length >= 3) validateUser(true);
        else clearError('#sjsRegFieldUser', '#sjsRegUserError');
      });
    }

    if (phoneInput) {
      phoneInput.addEventListener('input', function () {
        phoneInput.value = phoneInput.value.replace(/\D/g, '').slice(0, 11);
        if (phoneInput.value.length === 11) validatePhone(true);
        else clearError('#sjsRegFieldPhone', '#sjsRegPhoneError');
      });
    }

    if (passInput) {
      passInput.addEventListener('input', function () {
        if (passInput.value.length >= 6) validatePass(true);
        else clearError('#sjsRegFieldPass', '#sjsRegPassError');

        /* 密码改动后，确认密码要重新比对 */
        if (pass2Input && pass2Input.value) validatePass2(true);
      });
    }

    if (pass2Input) {
      pass2Input.addEventListener('input', function () {
        if (pass2Input.value.length >= 6) validatePass2(true);
        else clearError('#sjsRegFieldPass2', '#sjsRegPass2Error');
      });
    }

    if (capInput) {
      capInput.addEventListener('input', function () {
        capInput.value = capInput.value.replace(/\D/g, '').slice(0, 4);
        if (capInput.value.length === 4) validateCap(true);
        else clearError('#sjsRegFieldCap', '#sjsRegCapError');
      });
    }

    /* 眼睛按钮：切换密码明文 */
    var eye = ui.$('#sjsRegEye');
    if (eye && passInput) {
      eye.addEventListener('click', function () {
        var showing = passInput.type === 'text';
        passInput.type = showing ? 'password' : 'text';
        eye.classList.toggle('is_on', !showing);
      });
    }

    /* 协议链接 */
    document.addEventListener('click', function (event) {
      var link = event.target.closest('.sjs_login_link');
      if (!link) return;
      event.preventDefault();
      ui.toast(link.getAttribute('data-name') + '：演示页面，暂未接入');
    });
  }

  function initCaptcha() {
    var button = ui.$('#sjsRegCaptcha');
    if (button) {
      button.addEventListener('click', refreshCaptcha);
    }
    refreshCaptcha();
  }

  /* ---------------- 启动 ---------------- */

  initInputs();
  initCaptcha();
  if (form) form.addEventListener('submit', onSubmit);

  showFormError('');
})();
