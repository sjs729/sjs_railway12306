/**
 * controllers/sjs_content.controller.js —— 内容类接口控制器
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 */
'use strict';

const model = require('../models/sjs_content.model');
const { ok } = require('../utils/response');

/* 纯界面文案，属于产品文案而非业务数据，写在服务端避免为几个字建表 */
const UI_TEXT = {
  searchPlaceholder: '宠物托运',
  cityPicker: {
    title: '选择城市',
    currentLabel: '当前定位',
    hotLabel: '热门城市',
    placeholder: '输入城市名或拼音'
  },
  specials: { title: '限时抢购', subtitle: '天天特价' },
  order: { sectionTitle: '火车票订单', tipText: '温馨提示', moreText: '查看更多' },
  user: { guideTitle: '出行向导', functionTitle: '常用功能' },
  member: { rightsTitle: '会员权益' }
};

/** 去掉 null / undefined 字段，让可选字段缺省而不是返回 null */
function compact(data, keys) {
  const result = {};
  for (const key of keys) {
    if (data[key] !== null && data[key] !== undefined) result[key] = data[key];
  }
  return result;
}

/* ---------------- 首页 ---------------- */

async function getHome(req, res) {
  const [notice, book, hq, cities, services, history, tabs, located] = await Promise.all([
    model.getNotices(),
    model.getHomeBook(),
    model.getHomeQuery(),
    model.getHotCities(),
    model.getHomeServices(),
    model.getQueryHistory(),
    model.getPageTabs('home'),
    model.getLocatedCity()
  ]);

  const cityCount = await model.getCityCount();

  return ok(res, {
    city: located ? located.name : '',
    cityPicker: { ...UI_TEXT.cityPicker, hot: cities.map((c) => c.name) },
    cityCount,
    searchPlaceholder: UI_TEXT.searchPlaceholder,
    notice: {
      prefix: notice ? notice.prefix_text : '',
      highlight: notice ? notice.highlight : '',
      suffix: notice ? notice.suffix_text : '',
      tag: notice ? notice.tag : '',
      sub: notice ? notice.sub_text : ''
    },
    query: {
      tabs: tabs.map((t) => t.name),
      from: hq ? hq.default_from : '',
      to: hq ? hq.default_to : '',
      /* 库里存的是建库当天的演示值，可能已过期；统一返回今天 */
      date: new Date().toISOString().slice(0, 10),
      /* 去重：库里演示数据存在重复行，接口层先收敛，避免前端出现两行相同记录 */
      history: [...new Set(history.map((h) => h.route))]
    },
    book: {
      title: book ? book.title : '',
      head: book ? book.head : '',
      desc: book ? book.description : '',
      action: book ? book.action_text : ''
    },
    services: services.map((s) => compact(s, ['id', 'name', 'icon', 'tag', 'link']))
  });
}

/* ---------------- 城市字典 ---------------- */

async function getCities(req, res) {
  const rows = await model.getCities();

  return ok(res, {
    title: UI_TEXT.cityPicker.title,
    currentLabel: UI_TEXT.cityPicker.currentLabel,
    hotLabel: UI_TEXT.cityPicker.hotLabel,
    placeholder: UI_TEXT.cityPicker.placeholder,
    total: rows.length,
    hot: rows.filter((r) => r.is_hot).map((r) => r.name),
    list: rows.map((r) => compact(r, ['name', 'pinyin', 'initial', 'level', 'province']))
  });
}

/* ---------------- 出行服务 ---------------- */

async function getService(req, res) {
  const [trip, featured, entries, goods] = await Promise.all([
    model.getServiceTrip(),
    model.getServiceFeatured(),
    model.getServiceEntries(),
    model.getServiceGoods()
  ]);

  return ok(res, {
    trip: {
      empty: true,
      title: trip ? trip.title : '',
      desc: trip ? trip.description : '',
      action: trip ? trip.action_text : '',
      link: trip ? trip.action_link : '#'
    },
    entries: entries.map((e) => compact(e, ['id', 'name', 'icon', 'tag', 'link'])),
    journeyTitle: featured ? featured.section_title : '',
    featured: {
      title: featured ? featured.title : '',
      tag: featured ? featured.tag : '',
      desc: featured ? featured.description : '',
      cover: featured ? featured.cover : ''
    },
    specials: {
      title: UI_TEXT.specials.title,
      subtitle: UI_TEXT.specials.subtitle,
      list: goods.map((g) => compact(g, ['id', 'name', 'cover']))
    }
  });
}

/* ---------------- 铁路会员 ---------------- */

async function getMember(req, res) {
  const [profile, activity, points, rights] = await Promise.all([
    model.getMemberProfile(),
    model.getMemberActivity(),
    model.getMemberPoints(),
    model.getMemberRights()
  ]);

  return ok(res, {
    levelName: profile ? profile.level_name : '',
    assigneeText: profile ? profile.assignee_text : '',
    expireText: profile ? profile.expire_text : '',
    progress: profile ? Number(profile.progress) : 0,
    upgradeText: profile ? profile.upgrade_text : '',
    points: points.map((p) => compact(p, ['id', 'value', 'label', 'actionText'])),
    rightsTitle: UI_TEXT.member.rightsTitle,
    rights: rights.map((r) => {
      const item = {
        id: r.id,
        title: r.title,
        desc: r.description,
        actionText: r.action_text,
        theme: r.theme
      };
      if (r.tag) item.tag = r.tag;
      return item;
    }),
    activityTitle: activity ? activity.section_title : '',
    activity: {
      title: activity ? activity.title : '',
      desc: activity ? activity.description : '',
      dots: activity ? activity.dots : 1
    }
  });
}

/* ---------------- 我的 ---------------- */

async function getUser(req, res) {
  const user = await model.getUser();
  const [badges, shortcuts, banner, guides, functions] = await Promise.all([
    model.getUserBadges(user ? user.id : null),
    model.getUserShortcuts(),
    model.getUserBanner(),
    model.getUserTools('guide'),
    model.getUserTools('function')
  ]);

  return ok(res, {
    isLogin: true,
    nickname: user ? user.nickname : '',
    avatar: user ? user.avatar : '',
    badges: badges.map((b, i) => ({ id: `badge${i}`, text: b.text })),
    shortcuts: shortcuts.map((s) => compact(s, ['id', 'name', 'icon', 'link'])),
    banner: {
      title: banner ? banner.title : '',
      desc: banner ? banner.description : '',
      link: banner ? banner.link : '#'
    },
    guideTitle: UI_TEXT.user.guideTitle,
    guides: guides.map((g) => compact(g, ['id', 'name', 'icon'])),
    functionTitle: UI_TEXT.user.functionTitle,
    functions: functions.map((f) => compact(f, ['id', 'name', 'icon']))
  });
}

/* ---------------- 公告资讯 ---------------- */

async function getNews(req, res) {
  const [items, paragraphs] = await Promise.all([
    model.getNews(),
    model.getNewsParagraphs()
  ]);

  const grouped = {};
  for (const row of paragraphs) {
    if (!grouped[row.news_id]) grouped[row.news_id] = [];
    grouped[row.news_id].push(row.content);
  }

  return ok(res, {
    list: items.map((n) => ({
      id: n.id,
      title: n.title,
      summary: n.summary,
      date: n.publish_date,
      source: n.source,
      cover: n.cover,
      content: grouped[n.id] || []
    }))
  });
}

module.exports = { getHome, getCities, getService, getMember, getUser, getNews };
