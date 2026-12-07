# -*- coding: utf-8 -*-
"""
sjs_table_rename.py —— 数据库表名统一加 sjs_ 前缀
项目：铁路12306 移动端网站模仿
 作者：申家硕　学号：24001011009　班级：计算机24010
创建：2026-12-03　修改：2026-12-07

课程要求「表名以本人姓或名的拼音开头」，原有 31 张表均无前缀。

关键：只改 SQL 语句里的表名，绝不动局部变量、接口路径、注释里的说明文字。
做法是让表名必须紧跟在 SQL 关键字（FROM / JOIN / INTO / UPDATE / TABLE /
REFERENCES / EXISTS）之后，才认为是表名。
"""
import io
import os
import re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

TABLES = [
    'cities', 'notices', 'query_history', 'home_services', 'home_query',
    'page_tabs', 'home_book', 'service_trip', 'service_entries',
    'service_featured', 'service_goods', 'trains', 'train_seats',
    'train_stops', 'order_businesses', 'orders', 'order_passengers',
    'users', 'user_badges', 'user_shortcuts', 'user_banner', 'user_tools',
    'member_profile', 'member_points', 'member_rights', 'member_activity',
    'admin_profile', 'admin_stats', 'admin_trains', 'news', 'news_paragraphs',
]

ORDERED = sorted(TABLES, key=len, reverse=True)
NAMES = '|'.join(re.escape(t) for t in ORDERED)

PATTERN = re.compile(
    r'(?P<kw>\b(?:FROM|JOIN|INTO|UPDATE|TABLE(?:\s+IF\s+(?:NOT\s+)?EXISTS)?'
    r'|REFERENCES|EXISTS)\s+)'
    r'(?P<name>' + NAMES + r')'
    r'(?![A-Za-z0-9_])',
    re.IGNORECASE)


def rename_sql_tables(text):
    def sub(match):
        return match.group('kw') + 'sjs_' + match.group('name')

    return PATTERN.sub(sub, text)


TARGETS = ['server/schema.sql', 'server/init_db.py', 'server/app.py',
           'server/check_database.sql', 'server/demo-database.sql',
           'docs/database.md']


def main():
    total = 0
    for rel in TARGETS:
        path = os.path.join(BASE, rel.replace('/', os.sep))
        if not os.path.isfile(path):
            print('  跳过（不存在）：' + rel)
            continue

        with io.open(path, 'r', encoding='utf-8') as fh:
            text = fh.read()

        new = rename_sql_tables(text)

        if re.search(r'sjs_sjs_', new):
            print('  !! 出现重复前缀：' + rel)
            return 1

        if new == text:
            print('  无变化：' + rel)
            continue

        diff = new.count('sjs_') - text.count('sjs_')
        with io.open(path, 'w', encoding='utf-8', newline='') as fh:
            fh.write(new)
        total += diff
        print('  %-28s %3d 处' % (rel, diff))

    print('-' * 50)
    print('共替换 %d 处表名引用' % total)
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
