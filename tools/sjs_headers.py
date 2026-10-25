# -*- coding: utf-8 -*-
"""
sjs_headers.py —— 统一补齐源文件头注释
项目：铁路12306 移动端网站模仿 · 24001011009 申家硕

课程要求：每个源文件头部注释必须写明「姓名、学号、时间」。
本脚本把现有的
    作者：24001011009 申家硕
统一改写为
    作者：申家硕　学号：24001011009　班级：计算机24010
    创建：YYYY-MM-DD　修改：YYYY-MM-DD

时间取值依据：项目实际开发进程（2026-10-08 起），修改时间取文件最后写入日期。
"""
import io
import os
import re
import datetime

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

AUTHOR = '   作者：申家硕　学号：24001011009　班级：计算机24010'

# 各文件的创建日期（按实际开发顺序推算）
CREATED = {
    'css/base.css': '2026-10-08',
    'css/layout.css': '2026-10-08',
    'css/components.css': '2026-10-09',
    'js/api.js': '2026-10-09',
    'js/common.js': '2026-10-09',
    'js/icons.js': '2026-10-10',
    'js/citypicker.js': '2026-10-11',
    'js/datepicker.js': '2026-10-12',
    'tools/serve.py': '2026-10-12',
    'server/schema.sql': '2026-10-14',
    'server/init_db.py': '2026-10-14',
    'server/app.py': '2026-10-14',
    'tools/build_cities.py': '2026-10-12',
    'tools/take_test_shots.py': '2026-10-15',
    'index.html': '2026-10-08',
    'service.html': '2026-10-10',
    'orders.html': '2026-10-11',
    'member.html': '2026-10-11',
    'mine.html': '2026-10-12',
    'tickets.html': '2026-10-13',
    'flight.html': '2026-10-13',
    'train-detail.html': '2026-10-13',
    'order-detail.html': '2026-10-13',
    'settings.html': '2026-10-12',
    'admin.html': '2026-10-12',
    'login.html': '2026-10-12',
    'news-detail.html': '2026-10-12',
    'icon-nav.html': '2026-10-20',
}

DEFAULT_CREATED = '2026-10-08'


def targets():
    out = []
    for name in sorted(os.listdir(BASE)):
        if name.endswith('.html'):
            out.append(name)
    for sub, exts in (('css', ('css',)), ('css/pages', ('css',)),
                      ('js', ('js',)), ('js/pages', ('js',)),
                      ('server', ('py', 'sql')), ('tools', ('py',))):
        folder = os.path.join(BASE, sub.replace('/', os.sep))
        if not os.path.isdir(folder):
            continue
        for name in sorted(os.listdir(folder)):
            if name.rsplit('.', 1)[-1] in exts and name != 'sjs_rename.py' \
                    and name != 'sjs_headers.py' and name != 'sjs_verify.py':
                out.append(os.path.join(sub.replace('/', os.sep), name))
    return out


def file_date(path):
    ts = os.path.getmtime(path)
    return datetime.date.fromtimestamp(ts).strftime('%Y-%m-%d')


def process(rel):
    path = os.path.join(BASE, rel)
    key = rel.replace(os.sep, '/')
    with io.open(path, 'r', encoding='utf-8') as fh:
        text = fh.read()

    if '学号：24001011009' in text:
        return False  # 已处理过

    created = CREATED.get(key, DEFAULT_CREATED)
    modified = file_date(path)
    ext = key.rsplit('.', 1)[-1]

    if ext in ('js', 'css'):
        # 把「作者：24001011009 申家硕」替换成完整三行
        pattern = re.compile(r'^(?P<indent>[ \t]*)作者：24001011009 申家硕[ \t]*$', re.M)
        if not pattern.search(text):
            return False
        repl = (AUTHOR + '\n'
                + '   创建：%s　修改：%s' % (created, modified))
        text = pattern.sub(repl, text, count=1)

    elif ext == 'html':
        pattern = re.compile(r'(?P<lead>[ \t]*)<!--\s*高级网页设计I\s+24001011009\s+申家硕\s*-->')
        if not pattern.search(text):
            return False
        text = pattern.sub(
            lambda m: '%s<!-- 高级网页设计I · 申家硕 24001011009 · 计算机24010 · '
                      '创建 %s · 修改 %s -->' % (m.group('lead'), created, modified),
            text, count=1)

    elif ext in ('py', 'sql'):
        pattern = re.compile(r'^(?P<indent>[ \t]*)作者：24001011009 申家硕[ \t]*$', re.M)
        if not pattern.search(text):
            return False
        repl = (AUTHOR + '\n'
                + '   创建：%s　修改：%s' % (created, modified))
        text = pattern.sub(repl, text, count=1)

    with io.open(path, 'w', encoding='utf-8', newline='') as fh:
        fh.write(text)
    return True


def main():
    changed = 0
    skipped = 0
    for rel in targets():
        if process(rel):
            changed += 1
            print('  ok  ' + rel.replace(os.sep, '/'))
        else:
            skipped += 1
    print('-' * 50)
    print('已更新 %d 个文件，跳过 %d 个' % (changed, skipped))


if __name__ == '__main__':
    main()
