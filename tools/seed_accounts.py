# -*- coding: utf-8 -*-
"""
seed_accounts.py —— 给 init_db.py 增加演示账号初始化
项目：铁路12306 移动端网站模仿 · 24001011009 申家硕

背景：
  登录页提示「演示账号：sjsadmin / admin123456」，但 init_db.py 原本没有建这个账号，
  重建数据库后演示账号就消失了，登录页的提示会变成假话。
  这里补一个 seed_accounts()，让初始化脚本自动建好演示账号。

演示账号：
  sjsadmin / admin123456   角色 admin，可进后台
  sjstest  / test123456    角色 user，普通用户
"""
import io

PATH = 'server/init_db.py'

with io.open(PATH, encoding='utf-8') as fh:
    text = fh.read()

if 'def seed_accounts' in text:
    print('已存在 seed_accounts，跳过')
    raise SystemExit(0)

# ---------------- 1. 插入 seed_accounts 函数 ----------------
NEW_FUNC = '''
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


'''

MARKER = 'def seed_news(conn, news):'
assert MARKER in text, 'seed_news 未找到'
text = text.replace(MARKER, NEW_FUNC.lstrip('\n') + MARKER, 1)

# ---------------- 2. 在 main 里调用 ----------------
CALL_OLD = "        seed_news(conn, load_json('news'))"
CALL_NEW = "        seed_news(conn, load_json('news'))\n        seed_accounts(conn)"

assert CALL_OLD in text, 'seed_news 调用未找到'
text = text.replace(CALL_OLD, CALL_NEW, 1)

with io.open(PATH, 'w', encoding='utf-8', newline='') as fh:
    fh.write(text)

print('init_db.py 已加入演示账号初始化')
