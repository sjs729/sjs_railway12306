#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=============================================================================
 app.py —— 铁路12306 项目接口服务
 项目：铁路12306 移动端网站模仿
 作者：申家硕　学号：24001011009　班级：计算机24010
 创建：2026-10-14　修改：2026-12-07

 作用：把 MySQL 里的数据以 /api/* 形式提供给前端，返回结构与前端
       data/*.json 完全一致，因此前端切换数据源无需改动任何页面代码。

 运行：
   python server/app.py            # 默认 127.0.0.1:8000
   API_PORT=9000 python server/app.py

 接口一览：
   GET /api/health          健康检查，前端用它判断后端是否可用
   GET /api/home            首页
   GET /api/service         出行服务
   GET /api/orders          订单列表
   GET /api/orders/<id>     订单详情
   GET /api/member          铁路会员
   GET /api/user            我的
   GET /api/trains          车次列表
   GET /api/trains/<no>     车次详情
   GET /api/admin/stats     后台管理
   GET /api/news            公告资讯

 依赖：pip install pymysql    （标准库 http.server 提供 HTTP 服务，无需 Web 框架）
=============================================================================
"""

import json
import os
import re
import sys
from datetime import date, datetime, time, timedelta
from decimal import Decimal
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

import sjs_admin
import sjs_api_auth

try:
    import pymysql
except ImportError:
    sys.exit('缺少依赖，请先执行：pip install pymysql')


# ---------------------------------------------------------------------------
# 配置
# ---------------------------------------------------------------------------

DB_CONFIG = {
    'host': os.environ.get('DB_HOST', '127.0.0.1'),
    'port': int(os.environ.get('DB_PORT', '3306')),
    'user': os.environ.get('DB_USER', 'root'),
    'password': os.environ.get('DB_PASSWORD', ''),
    'database': os.environ.get('DB_NAME', 'railway12306'),
    'charset': 'utf8mb4',
    'cursorclass': pymysql.cursors.DictCursor,
    'autocommit': True,
}

API_HOST = os.environ.get('API_HOST', '127.0.0.1')
API_PORT = int(os.environ.get('API_PORT', '8000'))

# 纯界面文案（不是业务数据，直接写在服务端，避免为几个字再建表）
UI_TEXT = {
    'searchPlaceholder': '宠物托运',
    'cityPicker': {
        'title': '选择城市',
        'currentLabel': '当前定位',
        'hotLabel': '热门城市',
        'placeholder': '输入城市名或拼音',
    },
    'specials': {'title': '限时抢购', 'subtitle': '天天特价'},
    'order': {'sectionTitle': '火车票订单', 'tipText': '温馨提示', 'moreText': '查看更多'},
    'user': {'guideTitle': '出行向导', 'functionTitle': '常用功能'},
    'member': {'rightsTitle': '会员权益'},
}

# 订单可执行操作由状态决定，属于业务规则而非数据，写在服务端
ORDER_ACTIONS = {
    'unpaid':   ['取消订单', '立即支付'],
    'paid':     ['退票', '改签', '查看电子客票'],
    'waitlist': ['取消候补', '查看候补详情'],
    'booking':  ['取消预约', '查看预约详情'],
    'mine':     ['查看电子客票'],
}


# ---------------------------------------------------------------------------
# 数据库
# ---------------------------------------------------------------------------

def query(sql, args=None):
    """执行查询并返回字典列表"""
    conn = pymysql.connect(**DB_CONFIG)
    try:
        with conn.cursor() as cur:
            cur.execute(sql, args or ())
            return cur.fetchall()
    finally:
        conn.close()


def query_one(sql, args=None):
    rows = query(sql, args)
    return rows[0] if rows else None


def norm(value):
    """把 MySQL 返回的 date/datetime/time/Decimal 转成 JSON 可序列化的形式

    注意：PyMySQL 会把 MySQL 的 TIME 字段解析成 datetime.timedelta，
    而不是 datetime.time，所以这里必须单独处理 timedelta。
    """
    if isinstance(value, dict):
        return {k: norm(v) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [norm(v) for v in value]
    if isinstance(value, datetime):
        return value.strftime('%Y-%m-%d %H:%M:%S')
    if isinstance(value, date):
        return value.strftime('%Y-%m-%d')
    if isinstance(value, timedelta):
        minutes = int(value.total_seconds()) // 60
        hour, minute = divmod(minutes, 60)
        return f'{hour:02d}:{minute:02d}'
    if isinstance(value, time):
        return value.strftime('%H:%M')
    if isinstance(value, Decimal):
        return float(value)
    return value


def compact(data, keys):
    """按给定顺序取字段，忽略 None 值（用于让可选字段缺省而不是 null）"""
    result = {}
    for key in keys:
        value = data.get(key)
        if value is not None:
            result[key] = value
    return result


# ---------------------------------------------------------------------------
# 各接口实现
# ---------------------------------------------------------------------------

def api_home(_params):
    notice = query_one('SELECT * FROM sjs_notices LIMIT 1') or {}
    book = query_one('SELECT * FROM sjs_home_book LIMIT 1') or {}
    hq = query_one('SELECT * FROM sjs_home_query LIMIT 1') or {}

    cities = query('SELECT name FROM sjs_cities WHERE is_hot = 1 ORDER BY sort_order')
    services = query('SELECT id, name, icon, tag, link FROM sjs_home_services ORDER BY sort_order')
    history = query('SELECT route FROM sjs_query_history ORDER BY sort_order')
    tabs = query("SELECT name FROM sjs_page_tabs WHERE scene = 'home' ORDER BY sort_order")

    located_row = query_one('SELECT name FROM sjs_cities WHERE is_located = 1 LIMIT 1')
    located = located_row['name'] if located_row else ''

    return {
        'city': located,
        'cityPicker': dict(UI_TEXT['cityPicker'], hot=[c['name'] for c in cities]),
        'cityCount': query_one('SELECT COUNT(*) AS n FROM sjs_cities')['n'],
        'searchPlaceholder': UI_TEXT['searchPlaceholder'],
        'notice': {
            'prefix': notice.get('prefix_text', ''),
            'highlight': notice.get('highlight', ''),
            'suffix': notice.get('suffix_text', ''),
            'tag': notice.get('tag', ''),
            'sub': notice.get('sub_text', ''),
        },
        'query': {
            'tabs': [t['name'] for t in tabs],
            'from': hq.get('default_from', ''),
            'to': hq.get('default_to', ''),
            # 库里的 default_date 是建库当天的演示值，可能早已过期；
            # 这里统一返回「今天」，保证首页日期条与「今天/明天/后天」文案始终正确
            'date': date.today().isoformat(),
            'history': [h['route'] for h in history],
        },
        'book': {
            'title': book.get('title', ''),
            'head': book.get('head', ''),
            'desc': book.get('description', ''),
            'action': book.get('action_text', ''),
        },
        'services': [compact(s, ['id', 'name', 'icon', 'tag', 'link'])
                    for s in services],
    }


def api_cities(_params):
    """全国城市字典：城市选择器的数据源（首页定位 / 出发站 / 到达站共用）"""
    rows = query('SELECT name, pinyin, initial, level, province, is_hot FROM sjs_cities '
                 'ORDER BY initial, pinyin')

    return {
        'title': UI_TEXT['cityPicker']['title'],
        'currentLabel': UI_TEXT['cityPicker']['currentLabel'],
        'hotLabel': UI_TEXT['cityPicker']['hotLabel'],
        'placeholder': UI_TEXT['cityPicker']['placeholder'],
        'total': len(rows),
        'hot': [r['name'] for r in rows if r['is_hot']],
        'list': [compact(r, ['name', 'pinyin', 'initial', 'level', 'province'])
                 for r in rows],
    }


def api_service(_params):
    trip = query_one('SELECT * FROM sjs_service_trip LIMIT 1') or {}
    featured = query_one('SELECT * FROM sjs_service_featured LIMIT 1') or {}

    entries = query('SELECT id, name, icon, tag, link FROM sjs_service_entries ORDER BY sort_order')
    goods = query('SELECT id, name, cover FROM sjs_service_goods ORDER BY sort_order')

    return {
        'trip': {
            'empty': True,
            'title': trip.get('title', ''),
            'desc': trip.get('description', ''),
            'action': trip.get('action_text', ''),
            'link': trip.get('action_link', '#'),
        },
        'entries': [compact(e, ['id', 'name', 'icon', 'tag', 'link']) for e in entries],
        'journeyTitle': featured.get('section_title', ''),
        'featured': {
            'title': featured.get('title', ''),
            'tag': featured.get('tag', ''),
            'desc': featured.get('description', ''),
            'cover': featured.get('cover', ''),
        },
        'specials': {
            'title': UI_TEXT['specials']['title'],
            'subtitle': UI_TEXT['specials']['subtitle'],
            'list': [compact(g, ['id', 'name', 'cover']) for g in goods],
        },
    }


def api_orders(_params):
    tabs = query("SELECT id, name, icon FROM sjs_page_tabs WHERE scene = 'order' ORDER BY sort_order")
    businesses = query('SELECT id, name, icon, color FROM sjs_order_businesses ORDER BY sort_order')
    rows = query('SELECT * FROM sjs_orders ORDER BY travel_date DESC, depart_time')

    orders = []
    for row in rows:
        orders.append({
            'id': row['id'],
            'status': row['status'],
            'statusText': row['status_text'],
            'no': row['train_no'],
            'type': row['train_type'],
            'date': row['travel_date'],
            'weekday': row['weekday'],
            'fromStation': row['from_station'],
            'toStation': row['to_station'],
            'departTime': row['depart_time'],
            'arriveTime': row['arrive_time'],
            'seatName': row['seat_name'],
            'seatNo': row['seat_no'],
            'passenger': row['passenger'],
            'price': row['amount'],
        })

    return {
        'sectionTitle': UI_TEXT['order']['sectionTitle'],
        'tipText': UI_TEXT['order']['tipText'],
        'tabs': [compact(t, ['id', 'name', 'icon']) for t in tabs],
        'businesses': [compact(b, ['id', 'name', 'icon', 'color']) for b in businesses],
        'moreText': UI_TEXT['order']['moreText'],
        'orders': orders,
    }


def api_order_detail(_params, order_id):
    row = query_one('SELECT * FROM sjs_orders WHERE id = %s', (order_id,))
    if not row:
        return None

    passengers = query(
        'SELECT * FROM sjs_order_passengers WHERE order_id = %s ORDER BY id', (order_id,))

    ticket_total = sum(float(p['price']) for p in passengers) or float(row['amount'])

    return {
        'id': row['id'],
        'status': row['status'],
        'statusText': row['status_text'],
        'statusTip': row['status_tip'] or '',
        'no': row['train_no'],
        'type': row['train_type'],
        'date': row['travel_date'],
        'weekday': row['weekday'],
        'fromStation': row['from_station'],
        'toStation': row['to_station'],
        'departTime': row['depart_time'],
        'arriveTime': row['arrive_time'],
        'duration': row['duration'],
        'passengers': [{
            'name': p['name'],
            'idType': p['id_type'],
            'idNo': p['id_no'],
            'ticketType': p['ticket_type'],
            'seatName': p['seat_name'],
            'seatNo': p['seat_no'],
            'price': p['price'],
        } for p in passengers],
        'fees': {
            'ticketTotal': ticket_total,
            'insurance': 0,
            'serviceFee': 0,
            'total': ticket_total,
        },
        'orderInfo': {
            'orderNo': row['id'],
            'createdAt': row['created_at'],
            'payMethod': row['pay_method'] or '',
            'payTime': row['pay_time'] or '',
        },
        'actions': ORDER_ACTIONS.get(row['status'], ['查看详情']),
    }


def api_member(_params):
    profile = query_one('SELECT * FROM sjs_member_profile LIMIT 1') or {}
    activity = query_one('SELECT * FROM sjs_member_activity LIMIT 1') or {}

    points = query('SELECT * FROM sjs_member_points ORDER BY sort_order')
    rights = query('SELECT * FROM sjs_member_rights ORDER BY sort_order')

    return {
        'levelName': profile.get('level_name', ''),
        'assigneeText': profile.get('assignee_text', ''),
        'expireText': profile.get('expire_text', ''),
        'progress': float(profile.get('progress') or 0),
        'upgradeText': profile.get('upgrade_text', ''),
        'points': [compact(p, ['id', 'value', 'label', 'actionText']) for p in points],
        'rightsTitle': UI_TEXT['member']['rightsTitle'],
        'rights': [{
            'id': r['id'],
            'title': r['title'],
            'desc': r['description'],
            'actionText': r['action_text'],
            'theme': r['theme'],
            **({'tag': r['tag']} if r.get('tag') else {}),
        } for r in rights],
        'activityTitle': activity.get('section_title', ''),
        'activity': {
            'title': activity.get('title', ''),
            'desc': activity.get('description', ''),
            'dots': activity.get('dots', 1),
        },
    }


def api_user(_params):
    user = query_one('SELECT * FROM sjs_users LIMIT 1') or {}
    badges = query('SELECT text FROM sjs_user_badges WHERE user_id = %s ORDER BY sort_order',
                   (user.get('id'),))
    shortcuts = query('SELECT id, name, icon, link FROM sjs_user_shortcuts ORDER BY sort_order')
    banner = query_one('SELECT * FROM sjs_user_banner LIMIT 1') or {}
    guides = query("SELECT id, name, icon FROM sjs_user_tools WHERE category = 'guide' ORDER BY sort_order")
    functions = query("SELECT id, name, icon FROM sjs_user_tools WHERE category = 'function' ORDER BY sort_order")

    return {
        'isLogin': True,
        'nickname': user.get('nickname', ''),
        'avatar': user.get('avatar', ''),
        'badges': [{'id': f'badge{i}', 'text': b['text']} for i, b in enumerate(badges)],
        'shortcuts': [compact(s, ['id', 'name', 'icon', 'link']) for s in shortcuts],
        'banner': {
            'title': banner.get('title', ''),
            'desc': banner.get('description', ''),
            'link': banner.get('link', '#'),
        },
        'guideTitle': UI_TEXT['user']['guideTitle'],
        'guides': [compact(g, ['id', 'name', 'icon']) for g in guides],
        'functionTitle': UI_TEXT['user']['functionTitle'],
        'functions': [compact(f, ['id', 'name', 'icon']) for f in functions],
    }


def api_trains(_params):
    rows = query('SELECT * FROM sjs_trains ORDER BY depart_time')
    seats = query('SELECT train_no, seat_code, seat_name, price, remain '
                  'FROM sjs_train_seats ORDER BY train_no, sort_order')

    seat_map = {}
    for seat in seats:
        seat_map.setdefault(seat['train_no'], []).append(seat)

    travel_date = None
    items = []
    for row in rows:
        train_seats = seat_map.get(row['no'], {})
        travel_date = travel_date or row['travel_date']

        items.append({
            'no': row['no'],
            'type': row['type'],
            'badge': row.get('badge') or '',
            'fromStation': row['from_station'],
            'toStation': row['to_station'],
            'fromTag': row.get('from_tag') or '',
            'toTag': row.get('to_tag') or '',
            'departTime': row['depart_time'],
            'arriveTime': row['arrive_time'],
            'duration': row['duration'],
            'seats': [{
                'code': s['seat_code'],
                'name': s['seat_name'],
                'price': s['price'],
                'remain': s['remain'],
            } for s in train_seats if s['seat_code']],
        })

    # 顶部标题显示的是「查询城市」而不是第一趟车的站名，这里取首页的默认查询条件
    hq = query_one('SELECT default_from, default_to FROM sjs_home_query LIMIT 1') or {}

    return {
        'from': hq.get('default_from') or '',
        'to': hq.get('default_to') or '',
        'date': travel_date,
        'total': len(items),
        'list': items,
    }


def api_train_detail(_params, train_no):
    row = query_one('SELECT * FROM sjs_trains WHERE no = %s', (train_no,))
    if not row:
        return None

    stops = query('SELECT * FROM sjs_train_stops WHERE train_no = %s ORDER BY stop_order', (train_no,))
    seats = query('SELECT * FROM sjs_train_seats WHERE train_no = %s ORDER BY sort_order', (train_no,))

    return {
        'no': row['no'],
        'type': row['type'],
        'fromStation': row['from_station'],
        'toStation': row['to_station'],
        'departTime': row['depart_time'],
        'arriveTime': row['arrive_time'],
        'duration': row['duration'],
        'date': row['travel_date'],
        'mileage': row['mileage'],
        'stops': [{
            'order': s['stop_order'],
            'station': s['station'],
            'arrive': s['arrive_text'],
            'depart': s['depart_text'],
            'stay': s['stay'],
            'day': 1,
        } for s in stops],
        'seats': [{
            'name': s['seat_name'],
            'price': s['price'],
            'remain': s['remain'],
            'code': s['seat_code'],
        } for s in seats],
    }


def api_admin_stats(_params):
    profile = query_one('SELECT * FROM sjs_admin_profile LIMIT 1') or {}
    stats = query('SELECT * FROM sjs_admin_stats ORDER BY sort_order')
    trains = query('SELECT * FROM sjs_admin_trains ORDER BY depart_time')

    # 后台的订单列表直接复用订单表，保证前后台数据一致
    orders = query(
        'SELECT id, passenger, train_no, amount, status_text FROM sjs_orders '
        'ORDER BY travel_date DESC, depart_time')

    return {
        'admin': {
            'name': profile.get('name', ''),
            'role': profile.get('role_name', ''),
            'lastLogin': profile.get('last_login'),
        },
        'stats': [compact(s, ['id', 'label', 'value', 'unit', 'trend']) for s in stats],
        'trains': [compact(t, ['no', 'route', 'departTime', 'status', 'sold', 'capacity'])
                   for t in trains],
        'orders': [{
            'id': o['id'],
            'passenger': o['passenger'],
            'no': o['train_no'],
            'amount': o['amount'],
            'status': o['status_text'],
        } for o in orders],
    }


def api_news(_params):
    items = query('SELECT * FROM sjs_news ORDER BY sort_order')
    rows = query('SELECT news_id, content FROM sjs_news_paragraphs ORDER BY news_id, para_no')

    paragraphs = {}
    for row in rows:
        paragraphs.setdefault(row['news_id'], []).append(row['content'])

    return {
        'list': [{
            'id': n['id'],
            'title': n['title'],
            'summary': n['summary'],
            'date': n['publish_date'],
            'source': n['source'],
            'cover': n['cover'],
            'content': paragraphs.get(n['id'], []),
        } for n in items],
    }



def api_search(params):
    """
    前台统一搜索：同时检索车次与资讯。

    参数：
      kw    关键词，必填；支持车次号、站点名、资讯标题与摘要
      type  可选，all（默认）/ train / news

    返回：
      { kw, type, total, trains: [...], news: [...] }

    安全：关键词里的 LIKE 通配符（% _ ）会被转义，避免用户输入 % 把全表捞出。
    """
    raw_kw = (params.get('kw') or [''])[0].strip()
    search_type = (params.get('type') or ['all'])[0].strip().lower()

    if search_type not in ('all', 'train', 'news'):
        search_type = 'all'

    # 空关键词直接返回空结果，不查库
    if not raw_kw:
        return {'kw': '', 'type': search_type, 'total': 0,
                'trains': [], 'news': []}

    # 转义 LIKE 通配符
    escaped = (raw_kw.replace('\\', '\\\\')
                     .replace('%', '\\%')
                     .replace('_', '\\_'))
    like = '%' + escaped + '%'

    trains = []
    news = []

    if search_type in ('all', 'train'):
        rows = query(
            'SELECT no, type, from_station, to_station, depart_time, '
            'arrive_time, duration, travel_date FROM sjs_trains '
            'WHERE no LIKE %s OR from_station LIKE %s OR to_station LIKE %s '
            'OR type LIKE %s ORDER BY depart_time LIMIT 20',
            (like, like, like, like))

        trains = [{
            'no': r['no'],
            'type': r['type'],
            'fromStation': r['from_station'],
            'toStation': r['to_station'],
            'departTime': r['depart_time'],
            'arriveTime': r['arrive_time'],
            'duration': r['duration'],
            'travelDate': r['travel_date'],
        } for r in rows]

    if search_type in ('all', 'news'):
        rows = query(
            'SELECT id, title, summary, publish_date, source, cover '
            'FROM sjs_news WHERE title LIKE %s OR summary LIKE %s '
            'ORDER BY sort_order LIMIT 20', (like, like))

        news = [{
            'id': r['id'],
            'title': r['title'],
            'summary': r['summary'],
            'date': r['publish_date'],
            'source': r['source'],
            'cover': r['cover'],
        } for r in rows]

    return {
        'kw': raw_kw,
        'type': search_type,
        'total': len(trains) + len(news),
        'trains': trains,
        'news': news,
    }



def api_passengers(_params):
    """常用乘车人列表：确认订单页的「选择乘车人」数据源"""
    rows = query('SELECT id, name, id_type, id_no, phone, ticket_type '
                 'FROM sjs_passengers ORDER BY sort_order, id')

    return {
        'total': len(rows),
        'list': [{
            'id': r['id'],
            'name': r['name'],
            'idType': r['id_type'],
            'idNo': r['id_no'],
            'phone': r['phone'] or '',
            'ticketType': r['ticket_type'],
        } for r in rows],
    }


def api_create_order(params, payload):
    """
    提交订单。

    流程：
      1. 校验车次号、日期、席别、乘车人
      2. 按席别查价（从 sjs_train_seats 取真实票价，不信任前端传值）
      3. 写入 sjs_orders，再逐条写入 sjs_order_passengers
      4. 返回新订单号，前端跳转订单详情页
    """
    train_no = (payload.get('trainNo') or '').strip()
    travel_date = (payload.get('travelDate') or '').strip()
    seat_name = (payload.get('seatName') or '').strip()
    names = payload.get('passengers') or []

    if not train_no:
        raise ValueError('缺少车次号')
    if not travel_date:
        raise ValueError('缺少乘车日期')
    if not seat_name:
        raise ValueError('请选择席别')
    if not names:
        raise ValueError('请选择乘车人')

    train = query_one('SELECT * FROM sjs_trains WHERE no = %s', (train_no,))
    if not train:
        raise ValueError('车次 %s 不存在' % train_no)

    seat = query_one(
        'SELECT * FROM sjs_train_seats WHERE train_no = %s AND seat_name = %s',
        (train_no, seat_name))
    if not seat:
        raise ValueError('该车次没有「%s」这一席别' % seat_name)
    if seat['remain'] <= 0:
        raise ValueError('「%s」已无余票' % seat_name)

    price = seat['price']
    amount = float(price) * len(names)

    # 生成订单号：E + 年月日时分秒
    order_id = 'E' + datetime.now().strftime('%Y%m%d%H%M%S')

    # 星期文案
    weekday = '周' + '一二三四五六日'[
        datetime.strptime(travel_date, '%Y-%m-%d').weekday()]

    conn = pymysql.connect(**DB_CONFIG)
    try:
        with conn.cursor() as cur:
            cur.execute(
                'INSERT INTO sjs_orders (id, status, status_text, train_no, '
                'train_type, travel_date, weekday, from_station, to_station, '
                'depart_time, arrive_time, duration, passenger, seat_name, '
                'seat_no, amount, status_tip, created_at) '
                'VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, '
                '%s, %s, %s, %s, %s, %s)',
                (order_id, 'unpaid', '待支付', train_no, train['type'],
                 travel_date, weekday, train['from_station'], train['to_station'],
                 train['depart_time'], train['arrive_time'], train['duration'],
                 names[0], seat_name, '待分配', amount,
                 '请在 30 分钟内完成支付', datetime.now()))

            for index, name in enumerate(names):
                cur.execute(
                    'INSERT INTO sjs_order_passengers (order_id, name, id_type, '
                    'id_no, ticket_type, seat_name, seat_no, price) '
                    'VALUES (%s, %s, %s, %s, %s, %s, %s, %s)',
                    (order_id, name, '中国居民身份证', '待补充', '成人票',
                     seat_name, '待分配', price))

            # 余票减一（按乘车人数）
            cur.execute(
                'UPDATE sjs_train_seats SET remain = remain - %s '
                'WHERE train_no = %s AND seat_name = %s',
                (len(names), train_no, seat_name))
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()

    return {
        'id': order_id,
        'trainNo': train_no,
        'seatName': seat_name,
        'passengers': names,
        'amount': amount,
    }


# ---------------------------------------------------------------------------
# 路由
# ---------------------------------------------------------------------------

ROUTES = [
    (re.compile(r'^/api/health$'),             lambda p, m: {'status': 'ok', 'source': 'mysql'}),
    (re.compile(r'^/api/home$'),               lambda p, m: api_home(p)),
    (re.compile(r'^/api/cities$'),             lambda p, m: api_cities(p)),
    (re.compile(r'^/api/service$'),            lambda p, m: api_service(p)),
    (re.compile(r'^/api/orders$'),             lambda p, m: api_orders(p)),
    (re.compile(r'^/api/orders/([^/]+)$'),     lambda p, m: api_order_detail(p, m.group(1))),
    (re.compile(r'^/api/member$'),             lambda p, m: api_member(p)),
    (re.compile(r'^/api/user$'),               lambda p, m: api_user(p)),
    (re.compile(r'^/api/trains$'),             lambda p, m: api_trains(p)),
    (re.compile(r'^/api/trains/([^/]+)$'),     lambda p, m: api_train_detail(p, m.group(1))),
    (re.compile(r'^/api/admin/stats$'),        lambda p, m: api_admin_stats(p)),
    (re.compile(r'^/api/news$'),               lambda p, m: api_news(p)),
    (re.compile(r'^/api/search$'),             lambda p, m: api_search(p)),
    (re.compile(r'^/api/passengers$'),         lambda p, m: api_passengers(p)),
]


# ---------------------------------------------------------------------------
# 需要登录的接口（后台三实体 CRUD + 仪表盘 + 个人信息）
# 统一签名：handler(conn, params, match, payload, account)
# ---------------------------------------------------------------------------

def _train_list(conn, params, match, payload, account):
    return sjs_admin.list_trains(conn, params)


def _train_create(conn, params, match, payload, account):
    return sjs_admin.create_train(conn, payload)


def _train_update(conn, params, match, payload, account):
    return sjs_admin.update_train(conn, match.group(1), payload)


def _train_delete(conn, params, match, payload, account):
    return sjs_admin.delete_train(conn, match.group(1))


def _order_list(conn, params, match, payload, account):
    return sjs_admin.list_orders(conn, params)


def _order_create(conn, params, match, payload, account):
    return sjs_admin.create_order(conn, payload)


def _order_update(conn, params, match, payload, account):
    return sjs_admin.update_order(conn, match.group(1), payload)


def _order_delete(conn, params, match, payload, account):
    return sjs_admin.delete_order(conn, match.group(1))


def _news_list(conn, params, match, payload, account):
    return sjs_admin.list_news(conn, params)


def _news_create(conn, params, match, payload, account):
    return sjs_admin.create_news(conn, payload)


def _news_update(conn, params, match, payload, account):
    return sjs_admin.update_news(conn, match.group(1), payload)


def _news_delete(conn, params, match, payload, account):
    return sjs_admin.delete_news(conn, match.group(1))


def _dashboard(conn, params, match, payload, account):
    return sjs_admin.dashboard(conn)


def _profile(conn, params, match, payload, account):
    return sjs_api_auth.api_profile(conn, account)


def _create_order(conn, params, match, payload, account):
    return api_create_order(params, payload)


AUTH_ROUTES = [
    ('GET',    re.compile(r'^/api/profile$'),            _profile),
    ('POST',   re.compile(r'^/api/orders/create$'),     _create_order),
    ('GET',    re.compile(r'^/api/admin/dashboard$'),    _dashboard),

    ('GET',    re.compile(r'^/api/admin/trains$'),       _train_list),
    ('POST',   re.compile(r'^/api/admin/trains$'),       _train_create),
    ('PUT',    re.compile(r'^/api/admin/trains/([^/]+)$'), _train_update),
    ('DELETE', re.compile(r'^/api/admin/trains/([^/]+)$'), _train_delete),

    ('GET',    re.compile(r'^/api/admin/orders$'),       _order_list),
    ('POST',   re.compile(r'^/api/admin/orders$'),       _order_create),
    ('PUT',    re.compile(r'^/api/admin/orders/([^/]+)$'), _order_update),
    ('DELETE', re.compile(r'^/api/admin/orders/([^/]+)$'), _order_delete),

    ('GET',    re.compile(r'^/api/admin/news$'),         _news_list),
    ('POST',   re.compile(r'^/api/admin/news$'),         _news_create),
    ('PUT',    re.compile(r'^/api/admin/news/([^/]+)$'), _news_update),
    ('DELETE', re.compile(r'^/api/admin/news/([^/]+)$'), _news_delete),
]


# ---------------------------------------------------------------------------
# 公开的写接口（不需要登录）
# ---------------------------------------------------------------------------

def _captcha(conn, params, match, payload):
    return sjs_api_auth.api_captcha(conn, params)


def _register(conn, params, match, payload):
    return sjs_api_auth.api_register(conn, payload)


def _login(conn, params, match, payload):
    return sjs_api_auth.api_login(conn, payload)


def _logout(conn, params, match, payload, token):
    return sjs_api_auth.api_logout(conn, token)


PUBLIC_POST = [
    ('GET',  re.compile(r'^/api/captcha$'),  _captcha),
    ('POST', re.compile(r'^/api/register$'), _register),
    ('POST', re.compile(r'^/api/login$'),    _login),
    ('POST', re.compile(r'^/api/logout$'),   _logout),
]


class ApiHandler(BaseHTTPRequestHandler):
    server_version = 'Railway12306API/2.0'

    def _send(self, status, payload):
        body = json.dumps(payload, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Token')
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self._send(204, {})

    # ---------------- 辅助 ----------------

    def _read_body(self):
        """读取并解析 JSON 请求体"""
        try:
            length = int(self.headers.get('Content-Length') or 0)
        except (TypeError, ValueError):
            length = 0

        if length <= 0:
            return {}

        raw = self.rfile.read(length)
        try:
            data = json.loads(raw.decode('utf-8'))
        except (ValueError, UnicodeDecodeError):
            raise ValueError('请求体不是合法的 JSON')

        if not isinstance(data, dict):
            raise ValueError('请求体必须是 JSON 对象')
        return data

    def _read_token(self):
        """从 Authorization 头、X-Token 头或 query 参数里取 token"""
        header = self.headers.get('Authorization') or ''
        if header.lower().startswith('bearer '):
            return header[7:].strip()

        token = self.headers.get('X-Token')
        if token:
            return token.strip()

        parsed = urlparse(self.path)
        params = parse_qs(parsed.query)
        return (params.get('token') or [''])[0].strip()

    def _result(self, data):
        if data is None:
            return 404, {'code': 404, 'message': '未找到对应数据', 'data': None}
        return 200, {'code': 0, 'message': 'success', 'data': norm(data)}

    # ---------------- 分发 ----------------

    def _dispatch(self, method):
        parsed = urlparse(self.path)
        path = parsed.path.rstrip('/') or '/'
        params = parse_qs(parsed.query)

        # 首页：接口索引
        if path == '/' and method == 'GET':
            self._send(200, {
                'code': 0,
                'message': 'success',
                'data': {
                    'service': '铁路12306 项目接口服务',
                    'author': '申家硕 24001011009',
                    'publicRoutes': [r.pattern.pattern for r, _ in ROUTES],
                    'authRoutes': ['%s %s' % (m, r.pattern.pattern)
                                   for m, r, _ in AUTH_ROUTES],
                },
            })
            return

        # 1) 公开只读接口
        if method == 'GET':
            for pattern, handler in ROUTES:
                match = pattern.match(path)
                if not match:
                    continue
                try:
                    data = handler(params, match)
                except Exception as error:                  # noqa: BLE001
                    self._send(500, {'code': 500,
                                     'message': '服务端错误：%s' % error,
                                     'data': None})
                    return
                status, payload = self._result(data)
                self._send(status, payload)
                return

        # 2) 公开写接口（验证码 / 注册 / 登录 / 注销）
        for allow_method, pattern, handler in PUBLIC_POST:
            if allow_method != method:
                continue
            match = pattern.match(path)
            if not match:
                continue

            conn = pymysql.connect(**DB_CONFIG)
            try:
                payload = self._read_body()
                if handler.__name__ == '_logout':
                    data = handler(conn, params, match, payload, self._read_token())
                else:
                    data = handler(conn, params, match, payload)
                conn.commit()
            except ValueError as error:
                conn.rollback()
                self._send(400, {'code': 400, 'message': str(error), 'data': None})
                return
            except Exception as error:                      # noqa: BLE001
                conn.rollback()
                self._send(500, {'code': 500,
                                 'message': '服务端错误：%s' % error,
                                 'data': None})
                return
            finally:
                conn.close()

            status, result = self._result(data)
            self._send(status, result)
            return

        # 3) 需要登录的接口
        for allow_method, pattern, handler in AUTH_ROUTES:
            if allow_method != method:
                continue
            match = pattern.match(path)
            if not match:
                continue

            conn = pymysql.connect(**DB_CONFIG)
            try:
                account, error_message = sjs_api_auth.require_admin(
                    conn, self._read_token())
                if not account:
                    # 未登录或 token 失效：统一 401，前端拦截后跳登录页
                    self._send(401, {'code': 401, 'message': error_message,
                                     'data': None})
                    return

                payload = self._read_body()
                data = handler(conn, params, match, payload, account)
                conn.commit()
            except ValueError as error:
                conn.rollback()
                self._send(400, {'code': 400, 'message': str(error), 'data': None})
                return
            except LookupError as error:
                conn.rollback()
                self._send(404, {'code': 404, 'message': str(error), 'data': None})
                return
            except Exception as error:                      # noqa: BLE001
                conn.rollback()
                self._send(500, {'code': 500,
                                 'message': '服务端错误：%s' % error,
                                 'data': None})
                return
            finally:
                conn.close()

            status, result = self._result(data)
            self._send(status, result)
            return

        self._send(404, {'code': 404, 'message': '接口不存在：%s' % path,
                         'data': None})

    def do_GET(self):
        self._dispatch('GET')

    def do_POST(self):
        self._dispatch('POST')

    def do_PUT(self):
        self._dispatch('PUT')

    def do_DELETE(self):
        self._dispatch('DELETE')

    def log_message(self, fmt, *args):
        sys.stdout.write('  %s - %s\n' % (self.address_string(), fmt % args))
        sys.stdout.flush()


def main():
    print('=' * 62)
    print(' 铁路12306 项目 —— 接口服务')
    print('=' * 62)
    print(f' 数据库：{DB_CONFIG["user"]}@{DB_CONFIG["host"]}:{DB_CONFIG["port"]}/{DB_CONFIG["database"]}')
    print(f' 地址：http://{API_HOST}:{API_PORT}')

    try:
        query('SELECT 1')
        print(' ✓ 数据库连接正常')
    except Exception as error:                              # noqa: BLE001
        sys.exit(f' ✗ 数据库连接失败：{error}\n'
                 f'   请先执行：python server/init_db.py')

    server = ThreadingHTTPServer((API_HOST, API_PORT), ApiHandler)
    print(' 已启动，按 Ctrl+C 停止\n' + '-' * 62)

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\n已停止')
    finally:
        server.server_close()


if __name__ == '__main__':
    main()
