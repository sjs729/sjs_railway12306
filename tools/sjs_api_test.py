# -*- coding: utf-8 -*-
"""
sjs_api_test.py —— 接口端到端测试
项目：铁路12306 移动端网站模仿
作者：申家硕　学号：24001011009　班级：计算机24010
创建：2026-12-03　修改：2026-12-03

覆盖：
  1. 公开接口可访问
  2. 未登录访问后台接口返回 401
  3. 验证码 → 注册 → 登录 → 拿 token 全流程
  4. 三个实体的列表（含搜索、分页）、新增、编辑、删除
  5. 仪表盘统计接口
运行：python tools/sjs_api_test.py
"""
import json
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

BASE = 'http://127.0.0.1:8000'
PASS = 0
FAIL = 0


def call(method, path, payload=None, token=None):
    url = BASE + path
    data = json.dumps(payload).encode('utf-8') if payload is not None else None

    req = urllib.request.Request(url, data=data, method=method)
    req.add_header('Content-Type', 'application/json')
    if token:
        req.add_header('Authorization', 'Bearer ' + token)

    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            body = json.loads(resp.read().decode('utf-8'))
            return resp.status, body
    except urllib.error.HTTPError as error:
        raw = error.read().decode('utf-8')
        try:
            return error.code, json.loads(raw)
        except ValueError:
            return error.code, {'message': raw}
    except Exception as error:                              # noqa: BLE001
        return 0, {'message': str(error)}


def check(name, condition, detail=''):
    global PASS, FAIL
    if condition:
        PASS += 1
        print('  [OK]   %s' % name)
    else:
        FAIL += 1
        print('  [FAIL] %s  %s' % (name, detail))


def get_captcha_answer(cap_id):
    """
    测试专用：直接从数据库读出验证码答案。
    生产环境前端拿不到答案，这里只是为了自动化测试能跑通。
    """
    import pymysql
    conn = pymysql.connect(host='127.0.0.1', port=3306, user='root',
                           password='123456', database='railway12306',
                           charset='utf8mb4')
    try:
        with conn.cursor() as cur:
            cur.execute('SELECT code FROM sjs_captchas WHERE id = %s', (cap_id,))
            row = cur.fetchone()
            return row[0] if row else None
    finally:
        conn.close()


def main():
    print('=' * 60)
    print(' 接口端到端测试')
    print('=' * 60)

    # ---------- 1. 公开接口 ----------
    print('\n[1] 公开接口')
    for path in ['/api/health', '/api/home', '/api/cities', '/api/trains',
                 '/api/orders', '/api/member', '/api/user', '/api/news',
                 '/api/admin/stats']:
        status, body = call('GET', path)
        check(path, status == 200 and body.get('code') == 0,
              'status=%s msg=%s' % (status, body.get('message')))

    # ---------- 2. 未登录拦截 ----------
    print('\n[2] 未登录访问后台接口（应全部 401）')
    for method, path in [('GET', '/api/admin/trains'),
                         ('GET', '/api/admin/orders'),
                         ('GET', '/api/admin/news'),
                         ('POST', '/api/admin/trains'),
                         ('PUT', '/api/admin/trains/K558'),
                         ('DELETE', '/api/admin/trains/K558'),
                         ('GET', '/api/admin/dashboard'),
                         ('GET', '/api/profile')]:
        status, body = call(method, path, {} if method != 'GET' else None)
        check('%s %s' % (method, path), status == 401,
              'status=%s' % status)

    # ---------- 3. 注册 / 登录 ----------
    print('\n[3] 注册与登录')

    # 先登录管理员账号（init_db 若未建，则现建）
    status, body = call('GET', '/api/captcha')
    cap_id = body['data']['id']
    answer = get_captcha_answer(cap_id)

    admin_payload = {
        'username': 'sjsadmin',
        'password': 'admin123456',
        'nickname': '申家硕',
        'captchaId': cap_id,
        'captcha': answer,
    }
    status, body = call('POST', '/api/register', admin_payload)
    if status == 200:
        print('  · 已注册管理员账号')
    else:
        print('  · 管理员账号已存在（%s）' % body.get('message'))

    # 把该账号提权为 admin，方便测后台
    import pymysql
    conn = pymysql.connect(host='127.0.0.1', port=3306, user='root',
                           password='123456', database='railway12306',
                           charset='utf8mb4', autocommit=True)
    with conn.cursor() as cur:
        cur.execute("UPDATE sjs_accounts SET role = 'admin' WHERE username = 'sjsadmin'")
    conn.close()

    # 登录
    status, body = call('GET', '/api/captcha')
    cap_id = body['data']['id']
    answer = get_captcha_answer(cap_id)
    status, body = call('POST', '/api/login', {
        'username': 'sjsadmin', 'password': 'admin123456',
        'captchaId': cap_id, 'captcha': answer,
    })
    check('登录成功', status == 200 and body.get('code') == 0,
          body.get('message'))
    token = body['data']['token'] if status == 200 else None
    check('返回 token', bool(token))

    # 错误密码
    status, body = call('GET', '/api/captcha')
    cap_id = body['data']['id']
    answer = get_captcha_answer(cap_id)
    status, body = call('POST', '/api/login', {
        'username': 'sjsadmin', 'password': 'wrongpass',
        'captchaId': cap_id, 'captcha': answer,
    })
    check('错误密码被拒', status == 400, 'status=%s' % status)

    if not token:
        print('\n登录失败，后续用例无法执行')
        return

    # ---------- 4. 车次 CRUD ----------
    print('\n[4] 车次管理')
    status, body = call('GET', '/api/admin/trains', token=token)
    check('列表', status == 200 and body['data']['total'] >= 0,
          body.get('message'))
    check('分页字段', 'page' in body['data'] and 'pages' in body['data'])

    status, body = call('GET', '/api/admin/trains?kw=K558&page=1&size=5', token=token)
    check('搜索 K558', status == 200, body.get('message'))

    status, body = call('POST', '/api/admin/trains', {
        'no': 'SJS001', 'type': '高铁', 'fromStation': '郑州东',
        'toStation': '上海虹桥', 'departTime': '08:00', 'arriveTime': '12:00',
        'duration': '4小时00分', 'travelDate': '2026-12-10',
    }, token=token)
    check('新增 SJS001', status == 200, body.get('message'))

    status, body = call('POST', '/api/admin/trains', {
        'no': 'SJS001', 'type': '高铁',
    }, token=token)
    check('重复车次号被拒', status == 400, 'status=%s' % status)

    status, body = call('PUT', '/api/admin/trains/SJS001', {
        'toStation': '上海南', 'duration': '4小时10分',
    }, token=token)
    check('编辑 SJS001', status == 200, body.get('message'))

    status, body = call('DELETE', '/api/admin/trains/SJS001', token=token)
    check('删除 SJS001', status == 200, body.get('message'))

    # ---------- 5. 订单 CRUD ----------
    print('\n[5] 订单管理')
    status, body = call('GET', '/api/admin/orders?page=1&size=2', token=token)
    check('列表 + 分页', status == 200 and len(body['data']['list']) <= 2)

    status, body = call('POST', '/api/admin/orders', {
        'id': 'SJSORDER01', 'trainNo': 'G1', 'travelDate': '2026-12-10',
        'fromStation': '郑州东', 'toStation': '上海虹桥',
        'passenger': '申家硕', 'seatName': '二等座', 'amount': 428.5,
        'status': 'unpaid', 'statusText': '待支付',
    }, token=token)
    check('新增订单', status == 200, body.get('message'))

    status, body = call('PUT', '/api/admin/orders/SJSORDER01', {
        'status': 'paid', 'statusText': '已支付',
    }, token=token)
    check('编辑订单', status == 200, body.get('message'))

    status, body = call('DELETE', '/api/admin/orders/SJSORDER01', token=token)
    check('删除订单', status == 200, body.get('message'))

    # ---------- 6. 资讯 CRUD ----------
    print('\n[6] 公告资讯管理')
    # 中文关键词必须先做 URL 编码，否则 urllib 会按 ASCII 处理直接报错
    kw = urllib.parse.quote('铁路')
    status, body = call('GET', '/api/admin/news?kw=' + kw, token=token)
    check('列表 + 搜索', status == 200, body.get('message'))

    status, body = call('POST', '/api/admin/news', {
        'title': '测试资讯', 'summary': '这是一条测试摘要',
        'date': '2026-12-10', 'source': '铁路12306',
        'content': ['第一段正文', '第二段正文'],
    }, token=token)
    check('新增资讯', status == 200, body.get('message'))
    news_id = body['data']['id'] if status == 200 else None

    if news_id:
        status, body = call('PUT', '/api/admin/news/' + news_id, {
            'title': '测试资讯（已修改）',
        }, token=token)
        check('编辑资讯', status == 200, body.get('message'))

        status, body = call('DELETE', '/api/admin/news/' + news_id, token=token)
        check('删除资讯', status == 200, body.get('message'))

    # ---------- 7. 仪表盘 ----------
    print('\n[7] 仪表盘统计')
    status, body = call('GET', '/api/admin/dashboard', token=token)
    ok = status == 200 and 'trains' in body['data'] and 'orderStatus' in body['data']
    check('仪表盘数据', ok, body.get('message'))
    if ok:
        check('车次售出率有数据', len(body['data']['trains']) > 0)
        check('订单状态分布有数据', len(body['data']['orderStatus']) > 0)

    # ---------- 8. 注销 ----------
    print('\n[8] 注销')
    status, body = call('POST', '/api/logout', {}, token=token)
    check('注销成功', status == 200)

    status, body = call('GET', '/api/admin/trains', token=token)
    check('注销后 token 失效', status == 401, 'status=%s' % status)

    print('\n' + '=' * 60)
    print(' 通过 %d 项，失败 %d 项' % (PASS, FAIL))
    print('=' * 60)
    return 0 if FAIL == 0 else 1


if __name__ == '__main__':
    sys.exit(main())
