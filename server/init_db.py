#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=============================================================================
 init_db.py —— 建库建表并灌入演示数据
 项目：铁路12306 移动端网站模仿
 作者：申家硕　学号：24001011009　班级：计算机24010
 创建：2026-10-14　修改：2026-12-07

 作用：
   1. 按 server/schema.sql 重建数据库 railway12306 的全部表
   2. 读取项目 data/*.json 里的演示数据，写入 MySQL
   3. 打印每张表写入的行数，便于核对

 运行：
   python server/init_db.py

 连接参数可用环境变量覆盖（默认连本机 3306、root 免密）：
   DB_HOST  DB_PORT  DB_USER  DB_PASSWORD
=============================================================================
"""

import json
import os
import re
import sys
from datetime import date, datetime
from pathlib import Path

try:
    import pymysql
except ImportError:
    sys.exit('缺少依赖，请先执行：pip install pymysql')

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / 'data'
SCHEMA_FILE = Path(__file__).resolve().parent / 'schema.sql'

DB_CONFIG = {
    'host': os.environ.get('DB_HOST', '127.0.0.1'),
    'port': int(os.environ.get('DB_PORT', '3306')),
    'user': os.environ.get('DB_USER', 'root'),
    'password': os.environ.get('DB_PASSWORD', ''),
    'charset': 'utf8mb4',
    'autocommit': False,
}

DB_NAME = 'railway12306'


# ---------------------------------------------------------------------------
# 工具
# ---------------------------------------------------------------------------

def load_json(name):
    """读取 data/<name>.json 并返回其中的 data 字段"""
    with open(DATA_DIR / f'{name}.json', encoding='utf-8') as fp:
        return json.load(fp)['data']


def strip_sql_comments(sql):
    """去掉 -- 行注释，便于按分号切分语句"""
    lines = []
    for line in sql.splitlines():
        if line.strip().startswith('--'):
            continue
        lines.append(line)
    return '\n'.join(lines)


def duration_to_minutes(text):
    """「4小时18分」-> 258"""
    match = re.search(r'(?:(\d+)\s*小时)?\s*(\d+)\s*分', text or '')
    if not match:
        return 0
    return int(match.group(1) or 0) * 60 + int(match.group(2) or 0)


def to_date(value):
    return datetime.strptime(value, '%Y-%m-%d').date() if value else None


def to_time(value):
    """'07:20' -> time(7, 20)；'始发' 之类的文案返回 None"""
    if not value or not re.match(r'^\d{1,2}:\d{2}$', value):
        return None
    hour, minute = value.split(':')
    return f'{int(hour):02d}:{minute}:00'


# ---------------------------------------------------------------------------
# 建表
# ---------------------------------------------------------------------------

def create_schema(conn):
    sql = strip_sql_comments(SCHEMA_FILE.read_text(encoding='utf-8'))
    statements = [s.strip() for s in sql.split(';') if s.strip()]
    with conn.cursor() as cur:
        for statement in statements:
            cur.execute(statement)
    conn.commit()
    print(f'✓ 已执行 {len(statements)} 条建表语句')


# ---------------------------------------------------------------------------
# 灌数据
# ---------------------------------------------------------------------------

def insert_many(conn, table, columns, rows, label=None):
    if not rows:
        print(f'  · {label or table}: 无数据，跳过')
        return 0
    placeholders = ', '.join(['%s'] * len(columns))
    sql = f"INSERT INTO {table} ({', '.join(columns)}) VALUES ({placeholders})"
    with conn.cursor() as cur:
        cur.executemany(sql, rows)
    print(f'  · {label or table}: {len(rows)} 行')
    return len(rows)


def seed_cities(conn, home):
    """全国城市字典，数据源为 tools/build_cities.py 生成的 data/cities.json"""
    cities = load_json('cities')
    located = home.get('city', '')

    rows = [(item['name'], item['pinyin'], item['initial'],
             item.get('level', 'city'), item.get('province', ''),
             1 if item['hot'] else 0,
             1 if item['name'] == located else 0,
             i)
            for i, item in enumerate(cities.get('list', []))]

    insert_many(conn, 'sjs_cities',
                ['name', 'pinyin', 'initial', 'level', 'province',
                 'is_hot', 'is_located', 'sort_order'],
                rows, '全国站点字典')


def seed_home(conn, home):
    notice = home.get('notice', {})
    insert_many(conn, 'sjs_notices',
                ['prefix_text', 'highlight', 'suffix_text', 'tag', 'sub_text'],
                [(notice.get('prefix', ''), notice.get('highlight', ''),
                  notice.get('suffix', ''), notice.get('tag', ''),
                  notice.get('sub', ''))],
                '首页公告')

    history = home.get('query', {}).get('history', [])
    insert_many(conn, 'sjs_query_history', ['route', 'sort_order'],
                [(route, i) for i, route in enumerate(history)], '查询历史')

    query = home.get('query', {})
    insert_many(conn, 'sjs_home_query', ['default_from', 'default_to', 'default_date'],
                [(query.get('from', ''), query.get('to', ''), to_date(query.get('date')) if query.get('date') else date.today())],
                '默认查询条件')

    tabs = query.get('tabs', [])
    insert_many(conn, 'sjs_page_tabs', ['id', 'scene', 'name', 'icon', 'sort_order'],
                [(f'home_{i}', 'home', name, None, i) for i, name in enumerate(tabs)],
                '首页查询卡选项卡')

    book = home.get('book', {})
    insert_many(conn, 'sjs_home_book', ['title', 'head', 'description', 'action_text'],
                [(book.get('title', ''), book.get('head', ''),
                  book.get('desc', ''), book.get('action', ''))], '预约购票专区')

    services = home.get('services', [])
    insert_many(conn, 'sjs_home_services',
                ['id', 'name', 'icon', 'tag', 'link', 'sort_order'],
                [(s['id'], s['name'], s['icon'], s.get('tag'),
                  s.get('link'), i)
                 for i, s in enumerate(services)], '首页功能宫格')


def seed_service(conn, service):
    trip = service.get('trip', {})
    insert_many(conn, 'sjs_service_trip',
                ['title', 'description', 'action_text', 'action_link'],
                [(trip.get('title', ''), trip.get('desc', ''),
                  trip.get('action', ''), trip.get('link', '#'))],
                '行程卡')

    featured = service.get('featured', {})
    insert_many(conn, 'sjs_service_featured',
                ['section_title', 'title', 'tag', 'description', 'cover'],
                [(service.get('journeyTitle', ''), featured.get('title', ''),
                  featured.get('tag', ''), featured.get('desc', ''),
                  featured.get('cover', ''))], '精彩旅程主推位')

    entries = service.get('entries', [])
    insert_many(conn, 'sjs_service_entries', ['id', 'name', 'icon', 'tag', 'link', 'sort_order'],
                [(e['id'], e['name'], e['icon'], e.get('tag'), e.get('link', '#'), i)
                 for i, e in enumerate(entries)], '出行服务入口')

    goods = service.get('specials', {}).get('list', [])
    insert_many(conn, 'sjs_service_goods', ['id', 'name', 'cover', 'sort_order'],
                [(g['id'], g['name'], g['cover'], i) for i, g in enumerate(goods)],
                '限时抢购商品')


def seed_trains(conn, trains, train_detail):
    travel_date = to_date(trains.get('date'))

    detail_seats = {s['code']: s for s in train_detail.get('seats', [])}
    detail_no = train_detail.get('no')

    train_rows, seat_rows = [], []
    for item in trains.get('list', []):
        train_rows.append((
            item['no'], item['type'], item['fromStation'], item['toStation'],
            to_time(item['departTime']), to_time(item['arriveTime']),
            item['duration'], duration_to_minutes(item['duration']),
            train_detail.get('mileage', 0) if item['no'] == detail_no else 0,
            travel_date,
            item.get('badge') or None,
            item.get('fromTag') or None,
            item.get('toTag') or None,
        ))

        # 席别：每趟车自带一组席别（硬座/硬卧/软卧/无座 或 二等座/一等座/商务座…）
        for order, seat in enumerate(item.get('seats', [])):
            code = seat['code']
            price = seat['price']
            remain = seat['remain']
            if item['no'] == detail_no and code in detail_seats:
                price = detail_seats[code]['price']
                remain = detail_seats[code]['remain']
            seat_rows.append((item['no'], code, seat['name'], price, remain, order))

    insert_many(conn, 'sjs_trains',
                ['no', 'type', 'from_station', 'to_station', 'depart_time',
                 'arrive_time', 'duration', 'duration_min', 'mileage', 'travel_date',
                 'badge', 'from_tag', 'to_tag'],
                train_rows, '车次')

    insert_many(conn, 'sjs_train_seats',
                ['train_no', 'seat_code', 'seat_name', 'price', 'remain', 'sort_order'],
                seat_rows, '车次席别余票')

    stops = train_detail.get('stops', [])
    insert_many(conn, 'sjs_train_stops',
                ['train_no', 'stop_order', 'station', 'arrive_text', 'depart_text', 'stay'],
                [(detail_no, s['order'], s['station'], s['arrive'], s['depart'], s['stay'])
                 for s in stops], '经停站')


def seed_all_stops(conn, trains):
    """
    为每个车次补齐经停站。

    数据来源是 sjs_trains 里已有的始发/终到与历时，
    中间站的到达与出发时间按站序线性分配，停留时间取 3-12 分钟，
    保证时间轴首尾与车次主记录一致。
    """
    # 各线路的中间停靠站（按郑州 → 上海方向由北往南的实际顺序）
    MIDDLE_STOPS = {
        'G1972': ['商丘', '徐州东', '蚌埠南', '南京南', '常州北', '苏州北'],
        'G1804': ['开封北', '商丘', '徐州东', '南京南', '镇江南', '苏州北'],
        'D292':  ['开封北', '商丘', '徐州', '蚌埠', '南京', '无锡', '苏州'],
        'D128':  ['商丘', '徐州', '淮安', '盐城', '南通', '太仓'],
        'Z378':  ['商丘', '徐州', '蚌埠', '南京', '镇江', '常州', '无锡', '苏州'],
        'Z166':  ['商丘', '徐州', '南京', '常州', '无锡', '苏州'],
        'K1102': ['开封', '商丘', '徐州', '宿州', '蚌埠', '滁州', '南京',
                  '镇江', '常州', '无锡', '苏州'],
        'K558':  ['商丘', '徐州', '蚌埠', '南京', '常州', '无锡', '苏州'],
    }

    # 先查出已有经停站的车次，只补缺失的，避免与 seed_trains 重复插入
    with conn.cursor() as cur:
        cur.execute('SELECT DISTINCT train_no FROM sjs_train_stops')
        already = {row['train_no'] if isinstance(row, dict) else row[0]
                   for row in cur.fetchall()}

    rows = []
    for train in trains.get('list', []):
        no = train['no']

        # seed_trains 已经用 train-detail.json 灌过 K558 的经停站，这里跳过
        if no in already:
            continue

        middles = MIDDLE_STOPS.get(no)
        if not middles:
            continue

        # 始发与终到时间：从车次记录里解析出分钟数
        def to_minutes(hhmm):
            if not hhmm or ':' not in hhmm:
                return None
            parts = hhmm.split(':')
            return int(parts[0]) * 60 + int(parts[1])

        depart = to_minutes(train.get('departTime'))
        arrive = to_minutes(train.get('arriveTime'))
        if depart is None or arrive is None:
            continue
        # 跨零点的情况（如 00:18 → 14:12 不跨；03:40 → 19:52 不跨）
        if arrive < depart:
            arrive += 24 * 60

        total = arrive - depart
        count = len(middles) + 2          # 含首尾
        step = total / (count - 1)        # 相邻站平均间隔

        def fmt(minutes):
            minutes = int(minutes) % (24 * 60)
            return '%02d:%02d' % (minutes // 60, minutes % 60)

        # 首站
        rows.append((no, 1, train['fromStation'], '—',
                     fmt(depart), '始发'))

        # 中间站
        for index, station in enumerate(middles, start=1):
            arrive_at = depart + step * index
            stay = 3 if 'K' in no else 4
            if no.startswith('G'):
                stay = 3
            elif no.startswith('D'):
                stay = 4
            elif no.startswith('Z'):
                stay = 5
            else:
                stay = 8

            rows.append((no, index + 1, station,
                         fmt(arrive_at - stay * 0.6),
                         fmt(arrive_at + stay * 0.4),
                         '%d分' % stay))

        # 末站
        rows.append((no, count, train['toStation'], fmt(arrive), '—', '终到'))

    insert_many(conn, 'sjs_train_stops',
                ['train_no', 'stop_order', 'station',
                 'arrive_text', 'depart_text', 'stay'],
                rows, '经停站')


def seed_orders(conn, orders, order_detail):
    tabs = orders.get('tabs', [])
    insert_many(conn, 'sjs_page_tabs', ['id', 'scene', 'name', 'icon', 'sort_order'],
                [(t['id'], 'order', t['name'], t['icon'], i) for i, t in enumerate(tabs)],
                '订单状态选项卡')

    businesses = orders.get('businesses', [])
    insert_many(conn, 'sjs_order_businesses', ['id', 'name', 'icon', 'color', 'sort_order'],
                [(b['id'], b['name'], b['icon'], b['color'], i)
                 for i, b in enumerate(businesses)], '业务订单入口')

    rows = []
    for item in orders.get('orders', orders.get('list', [])):
        rows.append((
            item['id'], item['status'], item['statusText'], item['no'], item['type'],
            to_date(item['date']), item['weekday'], item['fromStation'], item['toStation'],
            to_time(item['departTime']), to_time(item['arriveTime']),
            order_detail.get('duration', '') if item['id'] == order_detail.get('id') else '',
            item['passenger'], item['seatName'], item['seatNo'], item['price'],
            order_detail.get('statusTip') if item['id'] == order_detail.get('id') else None,
            order_detail.get('orderInfo', {}).get('createdAt')
            if item['id'] == order_detail.get('id') else '2026-10-08 14:22:31',
            order_detail.get('orderInfo', {}).get('payMethod')
            if item['id'] == order_detail.get('id') else '微信支付',
            order_detail.get('orderInfo', {}).get('payTime')
            if item['id'] == order_detail.get('id') else '2026-10-08 14:23:02',
        ))

    insert_many(conn, 'sjs_orders',
                ['id', 'status', 'status_text', 'train_no', 'train_type', 'travel_date',
                 'weekday', 'from_station', 'to_station', 'depart_time', 'arrive_time',
                 'duration', 'passenger', 'seat_name', 'seat_no', 'amount', 'status_tip',
                 'created_at', 'pay_method', 'pay_time'],
                rows, '订单')

    passengers = order_detail.get('passengers', [])
    insert_many(conn, 'sjs_order_passengers',
                ['order_id', 'name', 'id_type', 'id_no', 'ticket_type',
                 'seat_name', 'seat_no', 'price'],
                [(order_detail['id'], p['name'], p['idType'], p['idNo'], p['ticketType'],
                  p['seatName'], p['seatNo'], p['price']) for p in passengers],
                '订单乘客')


def seed_user(conn, user):
    with conn.cursor() as cur:
        cur.execute('INSERT INTO sjs_users (nickname, avatar) VALUES (%s, %s)',
                    (user.get('nickname', ''), user.get('avatar', '')))
        user_id = cur.lastrowid

    insert_many(conn, 'sjs_user_badges', ['user_id', 'text', 'sort_order'],
                [(user_id, b['text'], i) for i, b in enumerate(user.get('badges', []))],
                '核验徽章')

    shortcuts = user.get('shortcuts', [])
    insert_many(conn, 'sjs_user_shortcuts', ['id', 'name', 'icon', 'link', 'sort_order'],
                [(s['id'], s['name'], s['icon'], s.get('link', '#'), i)
                 for i, s in enumerate(shortcuts)], '快捷入口')

    banner = user.get('banner', {})
    insert_many(conn, 'sjs_user_banner', ['title', 'description', 'link'],
                [(banner.get('title', ''), banner.get('desc', ''),
                  banner.get('link', '#'))] if banner else [], '我的页横幅')

    tool_rows = []
    for i, item in enumerate(user.get('guides', [])):
        tool_rows.append((item['id'], 'guide', item['name'], item['icon'], i))
    for i, item in enumerate(user.get('functions', [])):
        tool_rows.append((item['id'], 'function', item['name'], item['icon'], i))
    insert_many(conn, 'sjs_user_tools', ['id', 'category', 'name', 'icon', 'sort_order'],
                tool_rows, '出行向导与常用功能')


def seed_member(conn, member):
    insert_many(conn, 'sjs_member_profile',
                ['level_name', 'assignee_text', 'expire_text', 'progress', 'upgrade_text'],
                [(member['levelName'], member['assigneeText'], member['expireText'],
                  member['progress'], member['upgradeText'])], '会员资料')

    points = member.get('points', [])
    insert_many(conn, 'sjs_member_points', ['id', 'value', 'label', 'action_text', 'sort_order'],
                [(p['id'], p['value'], p['label'], p.get('actionText'), i)
                 for i, p in enumerate(points)], '会员积分')

    activity = member.get('activity', {})
    insert_many(conn, 'sjs_member_activity',
                ['section_title', 'title', 'description', 'dots'],
                [(member.get('activityTitle', ''), activity.get('title', ''),
                  activity.get('desc', ''), activity.get('dots', 1))], '精彩会员活动')

    rights = member.get('rights', [])
    insert_many(conn, 'sjs_member_rights',
                ['id', 'title', 'description', 'action_text', 'theme', 'tag', 'sort_order'],
                [(r['id'], r['title'], r['desc'], r['actionText'], r['theme'],
                  r.get('tag'), i) for i, r in enumerate(rights)], '会员权益')


def seed_admin(conn, admin):
    profile = admin.get('admin', {})
    insert_many(conn, 'sjs_admin_profile', ['name', 'role_name', 'last_login'],
                [(profile.get('name', ''), profile.get('role', ''),
                  profile.get('lastLogin', '2026-10-12 17:58'))], '后台管理员')

    stats = admin.get('stats', [])
    insert_many(conn, 'sjs_admin_stats', ['id', 'label', 'value', 'unit', 'trend', 'sort_order'],
                [(s['id'], s['label'], s['value'], s['unit'], s['trend'], i)
                 for i, s in enumerate(stats)], '后台统计指标')

    trains = admin.get('trains', [])
    insert_many(conn, 'sjs_admin_trains', ['no', 'route', 'depart_time', 'status', 'sold', 'capacity'],
                [(t['no'], t['route'], to_time(t['departTime']), t['status'],
                  t['sold'], t['capacity']) for t in trains], '后台车次管理')


def seed_passengers(conn):
    """常用乘车人：确认订单页选择乘车人的数据源"""
    rows = [
        ('申家硕', '中国居民身份证', '2102**********0037', '138****6271', '成人票'),
        ('李晓雨', '中国居民身份证', '2102**********2145', '139****8830', '成人票'),
        ('申国强', '中国居民身份证', '2102**********5516', '137****4412', '成人票'),
        ('王梓涵', '中国居民身份证', '2102**********0082', '150****3325', '儿童票'),
    ]
    insert_many(conn, 'sjs_passengers',
                ['name', 'id_type', 'id_no', 'phone', 'ticket_type'],
                rows, '常用乘车人')


def seed_accounts(conn):
    """
    建立演示账号。
    密码用 PBKDF2 加盐哈希，与 sjs_auth.hash_password 完全一致，
    所以这些账号可以直接在前端登录页登录，数据库里看不到明文。
    """
    import sys
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    import sjs_auth

    demos = [
        ('sjsadmin', 'admin123456', '申家硕', 'admin'),
        ('sjstest', 'test123456', '测试用户', 'user'),
    ]

    rows = []
    for username, password, nickname, role in demos:
        salt = sjs_auth.make_salt()
        rows.append((
            username,
            sjs_auth.hash_password(password, salt),
            salt,
            nickname,
            role,
            datetime.now().replace(microsecond=0),
        ))

    insert_many(conn, 'sjs_accounts',
                ['username', 'password_hash', 'salt', 'nickname', 'role', 'created_at'],
                rows, '演示账号')


def seed_news(conn, news):
    items = news.get('list', [])
    insert_many(conn, 'sjs_news', ['id', 'title', 'summary', 'publish_date', 'source', 'cover', 'sort_order'],
                [(n['id'], n['title'], n['summary'], to_date(n['date']),
                  n.get('source', ''), n['cover'], i) for i, n in enumerate(items)], '资讯')

    rows = []
    for item in items:
        for i, paragraph in enumerate(item.get('content', [])):
            rows.append((item['id'], i + 1, paragraph))
    insert_many(conn, 'sjs_news_paragraphs', ['news_id', 'para_no', 'content'], rows, '资讯正文')


# ---------------------------------------------------------------------------

def main():
    print('=' * 62)
    print(' 铁路12306 项目 —— 数据库初始化')
    print('=' * 62)
    print(f' 目标：{DB_CONFIG["user"]}@{DB_CONFIG["host"]}:{DB_CONFIG["port"]}')

    conn = pymysql.connect(**DB_CONFIG)
    try:
        create_schema(conn)
        print('\n数据库：{}'.format(DB_NAME))

        conn.select_db(DB_NAME)
        with conn.cursor() as cur:
            cur.execute('SET FOREIGN_KEY_CHECKS = 0')
        conn.commit()

        seed_cities(conn, load_json('home'))
        seed_home(conn, load_json('home'))
        seed_service(conn, load_json('service'))
        seed_trains(conn, load_json('trains'), load_json('train-detail'))
        seed_all_stops(conn, load_json('trains'))
        seed_orders(conn, load_json('orders'), load_json('order-detail'))
        seed_user(conn, load_json('user'))
        seed_member(conn, load_json('member'))
        seed_admin(conn, load_json('admin-stats'))
        seed_news(conn, load_json('news'))
        seed_accounts(conn)
        seed_passengers(conn)

        with conn.cursor() as cur:
            cur.execute('SET FOREIGN_KEY_CHECKS = 1')
        conn.commit()

        with conn.cursor() as cur:
            cur.execute("""
                SELECT table_name FROM information_schema.tables
                WHERE table_schema = %s ORDER BY table_name
            """, (DB_NAME,))
            names = [row[0] for row in cur.fetchall()]

            tables = []
            total = 0
            for name in names:
                cur.execute(f'SELECT COUNT(*) FROM `{name}`')
                count = cur.fetchone()[0]
                tables.append((name, count))
                total += count

        print('\n' + '-' * 62)
        print(f' 完成：共 {len(tables)} 张表，{total} 行数据')
        for name, count in tables:
            print(f'   {name:<20} {count} 行')
        print('-' * 62)
        print(' 下一步：python server/app.py  启动接口服务')
    finally:
        conn.close()


if __name__ == '__main__':
    main()
