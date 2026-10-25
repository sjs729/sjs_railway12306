# -*- coding: utf-8 -*-
"""
sjs_api_auth.py —— 账号接口与鉴权装饰逻辑
项目：铁路12306 移动端网站模仿
作者：申家硕　学号：24001011009　班级：计算机24010
创建：2026-12-03　修改：2026-12-03

提供的接口：
  GET  /api/captcha          取图形验证码（返回 id + SVG 图）
  POST /api/register         注册
  POST /api/login            登录，返回 token
  POST /api/logout           注销
  GET  /api/profile          取当前登录用户
"""
from datetime import datetime, timedelta

import sjs_auth


def _now():
    return datetime.now()


# ---------------------------------------------------------------------------
# 验证码
# ---------------------------------------------------------------------------

def api_captcha(conn, _params):
    """生成验证码：答案进库，只把 id 和 SVG 图下发给前端"""
    code = sjs_auth.make_captcha_code()
    cap_id = sjs_auth.secrets.token_hex(12)

    with conn.cursor() as cur:
        # 顺手清掉 10 分钟前的旧记录，避免表无限增长
        cur.execute('DELETE FROM sjs_captchas WHERE created_at < %s',
                    (_now() - timedelta(minutes=10),))
        cur.execute('INSERT INTO sjs_captchas (id, code, created_at, used) '
                    'VALUES (%s, %s, %s, 0)', (cap_id, code, _now()))

    return {
        'id': cap_id,
        'image': sjs_auth.render_captcha_svg(code),
        'expiresIn': sjs_auth.CAPTCHA_MINUTES * 60,
    }


def check_captcha(conn, cap_id, answer):
    """一次性核验：用过即作废，5 分钟内有效"""
    if not cap_id or not answer:
        raise ValueError('请输入图形验证码')

    with conn.cursor() as cur:
        cur.execute('SELECT code, created_at, used FROM sjs_captchas WHERE id = %s',
                    (cap_id,))
        row = cur.fetchone()
        if not row:
            raise ValueError('验证码已失效，请刷新重试')
        if row['used']:
            raise ValueError('验证码已被使用，请刷新重试')

        elapsed = (_now() - row['created_at']).total_seconds()
        if elapsed > sjs_auth.CAPTCHA_MINUTES * 60:
            raise ValueError('验证码已过期，请刷新重试')

        # 无论对错都标记已用，防止暴力枚举
        cur.execute('UPDATE sjs_captchas SET used = 1 WHERE id = %s', (cap_id,))

        if row['code'].lower() != str(answer).strip().lower():
            raise ValueError('图形验证码不正确')


# ---------------------------------------------------------------------------
# 注册 / 登录 / 注销
# ---------------------------------------------------------------------------

def api_register(conn, payload):
    username = (payload.get('username') or '').strip()
    password = payload.get('password') or ''
    nickname = (payload.get('nickname') or username).strip()

    check_captcha(conn, payload.get('captchaId'), payload.get('captcha'))

    if len(username) < 3 or len(username) > 20:
        raise ValueError('用户名长度需为 3-20 个字符')
    if len(password) < 6:
        raise ValueError('密码至少 6 位')

    with conn.cursor() as cur:
        cur.execute('SELECT id FROM sjs_accounts WHERE username = %s', (username,))
        if cur.fetchone():
            raise ValueError('用户名 %s 已被注册' % username)

        salt = sjs_auth.make_salt()
        cur.execute(
            'INSERT INTO sjs_accounts (username, password_hash, salt, nickname, '
            'phone, role, created_at) VALUES (%s, %s, %s, %s, %s, %s, %s)',
            (username, sjs_auth.hash_password(password, salt), salt,
             nickname, payload.get('phone') or None, 'user', _now()))
        account_id = cur.lastrowid

    return {'id': account_id, 'username': username, 'nickname': nickname}


def api_login(conn, payload):
    username = (payload.get('username') or '').strip()
    password = payload.get('password') or ''

    check_captcha(conn, payload.get('captchaId'), payload.get('captcha'))

    with conn.cursor() as cur:
        cur.execute('SELECT * FROM sjs_accounts WHERE username = %s', (username,))
        account = cur.fetchone()

        # 用户名不存在或密码错误，统一给同一个提示，避免暴露账号是否存在
        if not account or not sjs_auth.verify_password(
                password, account['salt'], account['password_hash']):
            raise ValueError('用户名或密码不正确')

        token = sjs_auth.make_token()
        cur.execute('INSERT INTO sjs_tokens (token, account_id, created_at, expires_at) '
                    'VALUES (%s, %s, %s, %s)',
                    (token, account['id'], _now(), sjs_auth.token_expiry()))
        cur.execute('UPDATE sjs_accounts SET last_login = %s WHERE id = %s',
                    (_now(), account['id']))

    return {
        'token': token,
        'expiresIn': sjs_auth.TOKEN_DAYS * 86400,
        'user': {
            'id': account['id'],
            'username': account['username'],
            'nickname': account['nickname'],
            'role': account['role'],
        },
    }


def api_logout(conn, token):
    if not token:
        return {'ok': True}
    with conn.cursor() as cur:
        cur.execute('DELETE FROM sjs_tokens WHERE token = %s', (token,))
    return {'ok': True}


def api_profile(conn, account):
    return {
        'id': account['id'],
        'username': account['username'],
        'nickname': account['nickname'],
        'role': account['role'],
        'lastLogin': account['last_login'],
    }


# ---------------------------------------------------------------------------
# 令牌校验
# ---------------------------------------------------------------------------

def resolve_token(conn, token):
    """把 token 换成账号；无效或过期返回 None"""
    if not token:
        return None

    with conn.cursor() as cur:
        cur.execute(
            'SELECT a.*, t.expires_at FROM sjs_tokens t '
            'JOIN sjs_accounts a ON a.id = t.account_id '
            'WHERE t.token = %s', (token,))
        row = cur.fetchone()

        if not row:
            return None
        if row['expires_at'] < _now():
            cur.execute('DELETE FROM sjs_tokens WHERE token = %s', (token,))
            return None
    return row


def require_admin(conn, token, need_admin=False):
    """校验 token；需要管理员权限时再校验 role"""
    account = resolve_token(conn, token)
    if not account:
        return None, '请先登录'
    if need_admin and account['role'] != 'admin':
        return None, '需要管理员权限'
    return account, None
