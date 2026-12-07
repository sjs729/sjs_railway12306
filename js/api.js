/* ==========================================================================
   api.js —— 统一接口层（含 token 携带与 401 统一拦截）
   项目：铁路12306 移动端网站模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-10-09　修改：2026-12-03

   数据源策略（页面代码完全不用改，自动适配）：
     1. 优先请求真实后端  http://127.0.0.1:8000/api/*  （Python + MySQL）
     2. 首次请求前先探测 /api/health；后端不可用时自动降级到本地 data/*.json
     3. 后端中途挂掉也会自动降级，保证页面始终可用

   登录态：
     - 登录成功后 token 存 localStorage，刷新页面仍保持登录
     - 所有请求自动带上 Authorization: Bearer <token>
     - 后台接口返回 401 时，清掉本地 token 并跳转登录页
   ========================================================================== */

window.SjsApi = (function () {
  'use strict';

  /* mock 数据根目录 */
  const API_BASE = './data';

  /* 真实后端地址。改成空字符串可强制使用 mock 数据。 */
  const REMOTE_BASE = 'http://127.0.0.1:8000/api';

  /* localStorage 里保存登录态的三个键 */
  const TOKEN_KEY = 'sjs_token';
  const USER_KEY = 'sjs_user';

  /* 后端可用性探测结果：null 表示还没探测过 */
  let remoteAvailable = null;

  /* ---------------- mock 路由表 ---------------- */

  const ROUTES = [
    { pattern: /^\/api\/home$/,          file: 'home' },
    { pattern: /^\/api\/cities$/,        file: 'cities' },
    { pattern: /^\/api\/service$/,       file: 'service' },
    { pattern: /^\/api\/member$/,        file: 'member' },
    { pattern: /^\/api\/trains$/,        file: 'trains' },
    { pattern: /^\/api\/trains\/[^/]+$/, file: 'train-detail' },
    { pattern: /^\/api\/orders$/,        file: 'orders' },
    { pattern: /^\/api\/orders\/[^/]+$/, file: 'order-detail' },
    { pattern: /^\/api\/user$/,          file: 'user' },
    { pattern: /^\/api\/admin\/stats$/,  file: 'admin-stats' },
    { pattern: /^\/api\/news$/,          file: 'news' },
    { pattern: /^\/api\/search$/,        file: 'search' },
    { pattern: /^\/api\/passengers$/,    file: 'passengers' }
  ];

  /**
   * 把接口路径映射到 mock 数据文件
   * '/api/home'             -> './data/home.json'
   * '/api/trains/K558'      -> './data/train-detail.json'
   * '/api/orders/E20261008' -> './data/order-detail.json'
   */
  function mapPath(path) {
    for (let i = 0; i < ROUTES.length; i += 1) {
      if (ROUTES[i].pattern.test(path)) {
        return API_BASE + '/' + ROUTES[i].file + '.json';
      }
    }
    return API_BASE + path.replace(/^\/api/, '') + '.json';
  }

  /* ---------------- 登录态 ---------------- */

  function getToken() {
    try {
      return window.localStorage.getItem(TOKEN_KEY) || '';
    } catch (error) {
      return '';
    }
  }

  function getSavedUser() {
    try {
      const raw = window.localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function saveLogin(token, user) {
    try {
      window.localStorage.setItem(TOKEN_KEY, token);
      window.localStorage.setItem(USER_KEY, JSON.stringify(user || {}));
    } catch (error) {
      /* 隐私模式下写不进去，忽略即可 */
    }
  }

  function clearLogin() {
    try {
      window.localStorage.removeItem(TOKEN_KEY);
      window.localStorage.removeItem(USER_KEY);
    } catch (error) {
      /* 忽略 */
    }
  }

  function isLoggedIn() {
    return Boolean(getToken());
  }

  /* ---------------- 数据源探测 ---------------- */

  async function probeRemote() {
    if (remoteAvailable !== null) return remoteAvailable;
    if (!REMOTE_BASE) {
      remoteAvailable = false;
      return false;
    }

    try {
      const response = await fetch(REMOTE_BASE + '/health', { cache: 'no-store' });
      remoteAvailable = response.ok;
    } catch (error) {
      remoteAvailable = false;
    }

    if (window.console && window.console.info) {
      window.console.info(
        remoteAvailable
          ? '[数据源] 已连接后端接口 ' + REMOTE_BASE + '（数据来自 MySQL 数据库）'
          : '[数据源] 后端未启动，已降级使用本地 mock 数据 data/*.json'
      );
    }
    return remoteAvailable;
  }

  /** 当前实际使用的数据源，便于排查 */
  function getSource() {
    if (remoteAvailable === null) return 'unknown';
    return remoteAvailable ? 'mysql' : 'mock';
  }

  /* ---------------- 请求 ---------------- */

  /**
   * 发起一次接口请求
   * @param {string} path   接口路径，如 '/api/home'
   * @param {Object} [params] 查询参数对象
   * @returns {Promise<*>} 解包后的 data 字段
   */
  async function request(path, params) {
    const useRemote = await probeRemote();
    const target = useRemote
      ? REMOTE_BASE + path.replace(/^\/api/, '')
      : mapPath(path);

    const url = new URL(target, window.location.href);

    if (params) {
      Object.keys(params).forEach(function (key) {
        const value = params[key];
        if (value !== undefined && value !== null && value !== '') {
          url.searchParams.set(key, value);
        }
      });
    }

    const headers = {};
    const token = getToken();
    if (token && useRemote) {
      headers['Authorization'] = 'Bearer ' + token;
    }

    let response;
    try {
      response = await fetch(url.toString(), { cache: 'no-store', headers: headers });
    } catch (error) {
      /* 后端中途不可用：标记后重试一次，会自动改用 mock 数据 */
      if (useRemote) {
        remoteAvailable = false;
        return request(path, params);
      }
      throw new Error('网络请求失败，请确认已通过本地服务器打开页面');
    }

    /* 401：登录态失效，清掉本地 token 并跳登录页 */
    if (response.status === 401) {
      clearLogin();
      const current = window.location.pathname.split('/').pop();
      if (current !== 'login.html') {
        window.location.href = './login.html?redirect=' +
          encodeURIComponent(current);
      }
      throw new Error('登录状态已失效，请重新登录');
    }

    if (!response.ok) {
      if (useRemote && response.status >= 500) {
        remoteAvailable = false;
        return request(path, params);
      }
      throw new Error('接口错误 ' + response.status + '：' + path);
    }

    const result = await response.json();

    if (result.code !== 0) {
      throw new Error(result.message || '接口返回异常');
    }

    return result.data;
  }

  /**
   * 带请求体的写操作（POST / PUT / DELETE）
   * 后台增删改统一走这里，自动带 token
   */
  async function mutate(method, path, payload) {
    const useRemote = await probeRemote();

    if (!useRemote) {
      throw new Error('需要启动后端服务才能执行此操作');
    }

    const url = REMOTE_BASE + path.replace(/^\/api/, '');
    const headers = { 'Content-Type': 'application/json' };

    const token = getToken();
    if (token) headers['Authorization'] = 'Bearer ' + token;

    let response;
    try {
      response = await fetch(url, {
        method: method,
        headers: headers,
        cache: 'no-store',
        body: payload === undefined ? undefined : JSON.stringify(payload)
      });
    } catch (error) {
      throw new Error('网络请求失败，请确认后端服务已启动');
    }

    if (response.status === 401) {
      clearLogin();
      window.location.href = './login.html?redirect=' +
        encodeURIComponent(window.location.pathname.split('/').pop());
      throw new Error('登录状态已失效，请重新登录');
    }

    const result = await response.json();

    if (result.code !== 0) {
      throw new Error(result.message || '操作失败');
    }

    return result.data;
  }

  /* ---------------- 具体接口 ---------------- */

  /** 首页数据：通知条、查询卡、预约专区、功能宫格 */
  function getHome() {
    return request('/api/home');
  }

  /** 全国城市字典（城市选择器） */
  function getCities() {
    return request('/api/cities');
  }

  /** 出行服务页数据 */
  function getService() {
    return request('/api/service');
  }

  /** 铁路会员页数据 */
  function getMember() {
    return request('/api/member');
  }

  /**
   * 车次列表
   * @param {{from:string,to:string,date:string,type:string}} [query]
   */
  function getTrains(query) {
    return request('/api/trains', query);
  }

  /** 车次详情：经停站、席别余票 */
  function getTrainDetail(trainNo) {
    return request('/api/trains/' + trainNo);
  }

  /** 订单列表 */
  function getOrders(query) {
    return request('/api/orders', query);
  }

  /** 订单详情 */
  function getOrderDetail(orderId) {
    return request('/api/orders/' + orderId);
  }

  /** 当前用户信息 */
  function getUser() {
    return request('/api/user');
  }

  /** 后台统计数据 */
  function getAdminStats() {
    return request('/api/admin/stats');
  }

  /** 公告资讯列表 */
  function getNews() {
    return request('/api/news');
  }

  /**
   * 站内搜索：同时检索车次与资讯
   * @param {string} kw 关键词
   * @param {string} [type] all / train / news
   */
  function search(kw, type) {
    return request('/api/search', { kw: kw, type: type || 'all' });
  }

  /** 常用乘车人列表（确认订单页的「选择乘车人」） */
  function getPassengers() {
    return request('/api/passengers');
  }

  /**
   * 提交订单
   * @param {{trainNo:string,travelDate:string,seatName:string,passengers:string[]}} payload
   */
  function createOrder(payload) {
    return mutate('POST', '/api/orders/create', payload);
  }

  /* ---------------- 账号接口 ---------------- */

  /** 取图形验证码 */
  function getCaptcha() {
    return request('/api/captcha');
  }

  /** 注册 */
  function register(payload) {
    return mutate('POST', '/api/register', payload);
  }

  /**
   * 登录：成功后自动把 token 与用户信息写入 localStorage
   * @param {{username:string,password:string,captchaId:string,captcha:string}} payload
   */
  async function login(payload) {
    const data = await mutate('POST', '/api/login', payload);
    saveLogin(data.token, data.user);
    return data;
  }

  /** 注销：清服务端 token 与本地登录态 */
  async function logout() {
    try {
      await mutate('POST', '/api/logout', {});
    } catch (error) {
      /* 服务端注销失败也照样清本地，保证用户能登出 */
    }
    clearLogin();
  }

  /** 当前登录用户（从服务端校验，token 失效会 401） */
  function getProfile() {
    return request('/api/profile');
  }

  /* ---------------- 后台管理接口 ---------------- */

  function adminList(entity, query) {
    return request('/api/admin/' + entity, query);
  }

  function adminCreate(entity, payload) {
    return mutate('POST', '/api/admin/' + entity, payload);
  }

  function adminUpdate(entity, id, payload) {
    return mutate('PUT', '/api/admin/' + entity + '/' + encodeURIComponent(id), payload);
  }

  function adminDelete(entity, id) {
    return mutate('DELETE', '/api/admin/' + entity + '/' + encodeURIComponent(id));
  }

  /** 仪表盘统计数据（图表数据源） */
  function getDashboard() {
    return request('/api/admin/dashboard');
  }

  return {
    request: request,
    mutate: mutate,
    mapPath: mapPath,
    getSource: getSource,

    getToken: getToken,
    getSavedUser: getSavedUser,
    isLoggedIn: isLoggedIn,
    clearLogin: clearLogin,

    getHome: getHome,
    getCities: getCities,
    getService: getService,
    getMember: getMember,
    getTrains: getTrains,
    getTrainDetail: getTrainDetail,
    getOrders: getOrders,
    getOrderDetail: getOrderDetail,
    getUser: getUser,
    getAdminStats: getAdminStats,
    getNews: getNews,
    search: search,
    getPassengers: getPassengers,
    createOrder: createOrder,

    getCaptcha: getCaptcha,
    register: register,
    login: login,
    logout: logout,
    getProfile: getProfile,

    adminList: adminList,
    adminCreate: adminCreate,
    adminUpdate: adminUpdate,
    adminDelete: adminDelete,
    getDashboard: getDashboard
  };
})();
