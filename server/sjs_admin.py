# -*- coding: utf-8 -*-
"""
sjs_admin.py —— 后台管理接口：三个实体的增删改查
项目：铁路12306 移动端网站模仿
作者：申家硕　学号：24001011009　班级：计算机24010
创建：2026-12-03　修改：2026-12-03

管理的三个实体（对应前台列表与详情的主要内容）：
  1. sjs_trains       车次      —— 对应车票查询列表页、车次详情页
  2. sjs_orders       订单      —— 对应订单列表页、订单详情页
  3. sjs_news         公告资讯  —— 对应首页公告位、资讯详情页

每个实体都提供：列表（含关键词搜索 + 分页）、新增、编辑、删除。
所有写操作与列表查询都要求携带有效 token，未登录返回 401。
"""
from datetime import datetime

import pymysql

# ---------------------------------------------------------------------------
# 分页
# ---------------------------------------------------------------------------

DEFAULT_PAGE_SIZE = 5
MAX_PAGE_SIZE = 50


def read_paging(params):
    """从查询参数里取出页码与每页条数，并做边界保护"""
    try:
        page = int(params.get('page', ['1'])[0])
    except (TypeError, ValueError):
        page = 1
    try:
        size = int(params.get('size', [str(DEFAULT_PAGE_SIZE)])[0])
    except (TypeError, ValueError):
        size = DEFAULT_PAGE_SIZE

    page = max(1, page)
    size = min(max(1, size), MAX_PAGE_SIZE)
    return page, size, (page - 1) * size


def read_keyword(params):
    """取搜索关键词，并转义 LIKE 通配符，防止用户输入 % 把全表捞出来"""
    raw = (params.get('kw') or [''])[0].strip()
    escaped = raw.replace('\\', '\\\\').replace('%', '\\%').replace('_', '\\_')
    return raw, escaped


def paged_result(items, total, page, size):
    return {
        'list': items,
        'total': total,
        'page': page,
        'size': size,
        'pages': (total + size - 1) // size if size else 0,
    }


# ---------------------------------------------------------------------------
# 一、车次管理
# ---------------------------------------------------------------------------

TRAIN_FIELDS = ['no', 'type', 'from_station', 'to_station', 'depart_time',
                'arrive_time', 'duration', 'travel_date']


def train_row(row):
    return {
        'no': row['no'],
        'type': row['type'],
        'fromStation': row['from_station'],
        'toStation': row['to_station'],
        'departTime': row['depart_time'],
        'arriveTime': row['arrive_time'],
        'duration': row['duration'],
        'travelDate': row['travel_date'],
    }


def list_trains(conn, params):
    page, size, offset = read_paging(params)
    keyword, escaped = read_keyword(params)

    where = ''
    args = []
    if escaped:
        where = (' WHERE no LIKE %s OR from_station LIKE %s '
                 'OR to_station LIKE %s OR type LIKE %s')
        like = '%' + escaped + '%'
        args = [like, like, like, like]

    with conn.cursor() as cur:
        cur.execute('SELECT COUNT(*) AS n FROM sjs_trains' + where, args)
        total = cur.fetchone()['n']

        cur.execute(
            'SELECT * FROM sjs_trains' + where +
            ' ORDER BY depart_time LIMIT %s OFFSET %s',
            args + [size, offset])
        rows = cur.fetchall()

    return paged_result([train_row(r) for r in rows], total, page, size)


def create_train(conn, payload):
    no = (payload.get('no') or '').strip().upper()
    if not no:
        raise ValueError('车次号不能为空')

    with conn.cursor() as cur:
        cur.execute('SELECT no FROM sjs_trains WHERE no = %s', (no,))
        if cur.fetchone():
            raise ValueError('车次号 %s 已存在' % no)

        cur.execute(
            'INSERT INTO sjs_trains (no, type, from_station, to_station, '
            'depart_time, arrive_time, duration, duration_min, mileage, '
            'travel_date, badge, from_tag, to_tag) '
            'VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)',
            (no,
             payload.get('type') or '高铁',
             payload.get('fromStation') or '',
             payload.get('toStation') or '',
             payload.get('departTime') or '00:00',
             payload.get('arriveTime') or '00:00',
             payload.get('duration') or '',
             int(payload.get('durationMin') or 0),
             int(payload.get('mileage') or 0),
             payload.get('travelDate') or datetime.now().strftime('%Y-%m-%d'),
             payload.get('badge') or None,
             payload.get('fromTag') or None,
             payload.get('toTag') or None))
    return {'no': no}


def update_train(conn, no, payload):
    with conn.cursor() as cur:
        cur.execute('SELECT no FROM sjs_trains WHERE no = %s', (no,))
        if not cur.fetchone():
            raise LookupError('车次 %s 不存在' % no)

        fields = []
        args = []
        mapping = [
            ('type', 'type'), ('fromStation', 'from_station'),
            ('toStation', 'to_station'), ('departTime', 'depart_time'),
            ('arriveTime', 'arrive_time'), ('duration', 'duration'),
            ('travelDate', 'travel_date'),
        ]
        for key, column in mapping:
            if key in payload:
                fields.append('%s = %%s' % column)
                args.append(payload[key])

        if not fields:
            raise ValueError('没有可更新的字段')

        args.append(no)
        cur.execute('UPDATE sjs_trains SET ' + ', '.join(fields) +
                    ' WHERE no = %s', args)
    return {'no': no}


def delete_train(conn, no):
    with conn.cursor() as cur:
        cur.execute('SELECT no FROM sjs_trains WHERE no = %s', (no,))
        if not cur.fetchone():
            raise LookupError('车次 %s 不存在' % no)

        # 先删席别与经停站，避免外键约束报错
        cur.execute('DELETE FROM sjs_train_seats WHERE train_no = %s', (no,))
        cur.execute('DELETE FROM sjs_train_stops WHERE train_no = %s', (no,))
        cur.execute('DELETE FROM sjs_trains WHERE no = %s', (no,))
    return {'no': no}


# ---------------------------------------------------------------------------
# 二、订单管理
# ---------------------------------------------------------------------------

def order_row(row):
    return {
        'id': row['id'],
        'status': row['status'],
        'statusText': row['status_text'],
        'trainNo': row['train_no'],
        'travelDate': row['travel_date'],
        'fromStation': row['from_station'],
        'toStation': row['to_station'],
        'passenger': row['passenger'],
        'seatName': row['seat_name'],
        'amount': row['amount'],
    }


def list_orders(conn, params):
    page, size, offset = read_paging(params)
    keyword, escaped = read_keyword(params)

    where = ''
    args = []
    if escaped:
        where = (' WHERE id LIKE %s OR passenger LIKE %s '
                 'OR train_no LIKE %s OR status_text LIKE %s')
        like = '%' + escaped + '%'
        args = [like, like, like, like]

    with conn.cursor() as cur:
        cur.execute('SELECT COUNT(*) AS n FROM sjs_orders' + where, args)
        total = cur.fetchone()['n']

        cur.execute(
            'SELECT * FROM sjs_orders' + where +
            ' ORDER BY travel_date DESC, depart_time LIMIT %s OFFSET %s',
            args + [size, offset])
        rows = cur.fetchall()

    return paged_result([order_row(r) for r in rows], total, page, size)


def create_order(conn, payload):
    order_id = (payload.get('id') or '').strip()
    if not order_id:
        order_id = 'E' + datetime.now().strftime('%Y%m%d%H%M%S')

    status = payload.get('status') or 'unpaid'
    status_text = payload.get('statusText') or '待支付'

    with conn.cursor() as cur:
        cur.execute('SELECT id FROM sjs_orders WHERE id = %s', (order_id,))
        if cur.fetchone():
            raise ValueError('订单号 %s 已存在' % order_id)

        travel_date = payload.get('travelDate') or datetime.now().strftime('%Y-%m-%d')
        # datetime.weekday()：周一为 0，周日为 6
        weekday = '周' + '一二三四五六日'[
            datetime.strptime(travel_date, '%Y-%m-%d').weekday()]

        cur.execute(
            'INSERT INTO sjs_orders (id, status, status_text, train_no, '
            'train_type, travel_date, weekday, from_station, to_station, '
            'depart_time, arrive_time, duration, passenger, seat_name, '
            'seat_no, amount, status_tip, created_at) '
            'VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, '
            '%s, %s, %s, %s, %s, %s)',
            (order_id, status, status_text,
             payload.get('trainNo') or '',
             payload.get('trainType') or '高铁',
             travel_date, weekday,
             payload.get('fromStation') or '',
             payload.get('toStation') or '',
             payload.get('departTime') or '00:00',
             payload.get('arriveTime') or '00:00',
             payload.get('duration') or '',
             payload.get('passenger') or '',
             payload.get('seatName') or '',
             payload.get('seatNo') or '',
             payload.get('amount') or 0,
             payload.get('statusTip') or None,
             datetime.now()))
    return {'id': order_id}


def update_order(conn, order_id, payload):
    with conn.cursor() as cur:
        cur.execute('SELECT id FROM sjs_orders WHERE id = %s', (order_id,))
        if not cur.fetchone():
            raise LookupError('订单 %s 不存在' % order_id)

        fields = []
        args = []
        mapping = [
            ('status', 'status'), ('statusText', 'status_text'),
            ('trainNo', 'train_no'), ('travelDate', 'travel_date'),
            ('fromStation', 'from_station'), ('toStation', 'to_station'),
            ('passenger', 'passenger'), ('seatName', 'seat_name'),
            ('amount', 'amount'), ('statusTip', 'status_tip'),
        ]
        for key, column in mapping:
            if key in payload:
                fields.append('%s = %%s' % column)
                args.append(payload[key])

        if not fields:
            raise ValueError('没有可更新的字段')

        args.append(order_id)
        cur.execute('UPDATE sjs_orders SET ' + ', '.join(fields) +
                    ' WHERE id = %s', args)
    return {'id': order_id}


def delete_order(conn, order_id):
    with conn.cursor() as cur:
        cur.execute('SELECT id FROM sjs_orders WHERE id = %s', (order_id,))
        if not cur.fetchone():
            raise LookupError('订单 %s 不存在' % order_id)

        cur.execute('DELETE FROM sjs_order_passengers WHERE order_id = %s', (order_id,))
        cur.execute('DELETE FROM sjs_orders WHERE id = %s', (order_id,))
    return {'id': order_id}


# ---------------------------------------------------------------------------
# 三、公告资讯管理
# ---------------------------------------------------------------------------

def news_row(row):
    return {
        'id': row['id'],
        'title': row['title'],
        'summary': row['summary'],
        'date': row['publish_date'],
        'source': row['source'],
        'cover': row['cover'],
    }


def list_news(conn, params):
    page, size, offset = read_paging(params)
    keyword, escaped = read_keyword(params)

    where = ''
    args = []
    if escaped:
        where = ' WHERE id LIKE %s OR title LIKE %s OR summary LIKE %s'
        like = '%' + escaped + '%'
        args = [like, like, like]

    with conn.cursor() as cur:
        cur.execute('SELECT COUNT(*) AS n FROM sjs_news' + where, args)
        total = cur.fetchone()['n']

        cur.execute(
            'SELECT * FROM sjs_news' + where +
            ' ORDER BY sort_order, publish_date DESC LIMIT %s OFFSET %s',
            args + [size, offset])
        rows = cur.fetchall()

    return paged_result([news_row(r) for r in rows], total, page, size)


def create_news(conn, payload):
    news_id = (payload.get('id') or '').strip()
    if not news_id:
        # 统一生成 n1 / n2 / n3 这样的编号。
        # 不能直接 CAST(id AS UNSIGNED)：现有 id 是 'n1' 这类带前缀的字符串，
        # CAST 后全是 0，会导致新编号永远是 1。
        with conn.cursor() as cur:
            cur.execute(
                "SELECT id FROM sjs_news WHERE id REGEXP '^n[0-9]+$'")
            numbers = []
            for row in cur.fetchall():
                try:
                    numbers.append(int(str(row['id'])[1:]))
                except (TypeError, ValueError):
                    continue
        news_id = 'n' + str((max(numbers) if numbers else 0) + 1)

    with conn.cursor() as cur:
        cur.execute('SELECT id FROM sjs_news WHERE id = %s', (news_id,))
        if cur.fetchone():
            raise ValueError('资讯编号 %s 已存在' % news_id)

        cur.execute(
            'INSERT INTO sjs_news (id, title, summary, publish_date, '
            'source, cover, sort_order) VALUES (%s, %s, %s, %s, %s, %s, %s)',
            (news_id,
             payload.get('title') or '',
             payload.get('summary') or '',
             payload.get('date') or datetime.now().strftime('%Y-%m-%d'),
             payload.get('source') or '铁路12306',
             payload.get('cover') or './images/news/news-01.svg',
             int(payload.get('sortOrder') or 0)))

        for index, para in enumerate(payload.get('content') or []):
            cur.execute(
                'INSERT INTO sjs_news_paragraphs (news_id, para_no, content) '
                'VALUES (%s, %s, %s)', (news_id, index + 1, para))
    return {'id': news_id}


def update_news(conn, news_id, payload):
    with conn.cursor() as cur:
        cur.execute('SELECT id FROM sjs_news WHERE id = %s', (news_id,))
        if not cur.fetchone():
            raise LookupError('资讯 %s 不存在' % news_id)

        fields = []
        args = []
        mapping = [
            ('title', 'title'), ('summary', 'summary'),
            ('date', 'publish_date'), ('source', 'source'),
            ('cover', 'cover'), ('sortOrder', 'sort_order'),
        ]
        for key, column in mapping:
            if key in payload:
                fields.append('%s = %%s' % column)
                args.append(payload[key])

        if fields:
            args.append(news_id)
            cur.execute('UPDATE sjs_news SET ' + ', '.join(fields) +
                        ' WHERE id = %s', args)

        # 正文整体替换：先清空再按新顺序写入
        if 'content' in payload:
            cur.execute('DELETE FROM sjs_news_paragraphs WHERE news_id = %s',
                        (news_id,))
            for index, para in enumerate(payload['content'] or []):
                cur.execute(
                    'INSERT INTO sjs_news_paragraphs (news_id, para_no, content) '
                    'VALUES (%s, %s, %s)', (news_id, index + 1, para))
    return {'id': news_id}


def delete_news(conn, news_id):
    with conn.cursor() as cur:
        cur.execute('SELECT id FROM sjs_news WHERE id = %s', (news_id,))
        if not cur.fetchone():
            raise LookupError('资讯 %s 不存在' % news_id)

        cur.execute('DELETE FROM sjs_news_paragraphs WHERE news_id = %s', (news_id,))
        cur.execute('DELETE FROM sjs_news WHERE id = %s', (news_id,))
    return {'id': news_id}


# ---------------------------------------------------------------------------
# 四、仪表盘统计（图表数据源，全部由真实表聚合得出）
# ---------------------------------------------------------------------------

def dashboard(conn):
    with conn.cursor() as cur:
        # 车次售出率：来自后台车次管理表
        cur.execute('SELECT no, sold, capacity FROM sjs_admin_trains '
                    'ORDER BY depart_time LIMIT 8')
        trains = cur.fetchall()

        # 订单状态分布：按状态分组计数
        cur.execute('SELECT status_text, COUNT(*) AS n FROM sjs_orders '
                    'GROUP BY status_text ORDER BY n DESC')
        order_status = cur.fetchall()

        # 近 7 天订单量：按创建日期分组
        cur.execute(
            "SELECT DATE(created_at) AS d, COUNT(*) AS n FROM sjs_orders "
            "GROUP BY DATE(created_at) ORDER BY d DESC LIMIT 7")
        recent = cur.fetchall()

        # 汇总数字
        cur.execute('SELECT COUNT(*) AS n FROM sjs_orders')
        order_total = cur.fetchone()['n']
        cur.execute('SELECT IFNULL(SUM(amount), 0) AS s FROM sjs_orders')
        amount_total = cur.fetchone()['s']
        cur.execute('SELECT COUNT(*) AS n FROM sjs_trains')
        train_total = cur.fetchone()['n']
        cur.execute('SELECT COUNT(*) AS n FROM sjs_cities')
        city_total = cur.fetchone()['n']

    return {
        'trains': [{
            'no': t['no'],
            'sold': t['sold'],
            'capacity': t['capacity'],
            'rate': round(t['sold'] * 100.0 / t['capacity'], 1) if t['capacity'] else 0,
        } for t in trains],
        'orderStatus': [{
            'name': o['status_text'],
            'value': o['n'],
        } for o in order_status],
        'recentOrders': [{
            'date': str(r['d']),
            'count': r['n'],
        } for r in reversed(recent)],
        'summary': {
            'orderTotal': order_total,
            'amountTotal': float(amount_total or 0),
            'trainTotal': train_total,
            'cityTotal': city_total,
        },
    }
