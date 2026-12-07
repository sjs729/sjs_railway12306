# -*- coding: utf-8 -*-
"""
sjs_table_prefix.py —— 给 init_db.py 里 insert_many 的表名参数加前缀
项目：铁路12306 移动端网站模仿
 作者：申家硕　学号：24001011009　班级：计算机24010
创建：2026-12-03　修改：2026-12-07

insert_many(conn, 'cities', ...) 这种把表名当函数参数传的写法，
正则按 SQL 关键字匹配不到，需要单独处理。
"""
import io
import os
import re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATH = os.path.join(BASE, 'server', 'init_db.py')

with io.open(PATH, encoding='utf-8') as fh:
    text = fh.read()

pattern = re.compile(r"(insert_many\(conn,\s*')([a-z_]+)(')")

count = 0


def repl(match):
    global count
    name = match.group(2)
    if name.startswith('sjs_'):
        return match.group(0)
    count += 1
    return match.group(1) + 'sjs_' + name + match.group(3)


new = pattern.sub(repl, text)

with io.open(PATH, 'w', encoding='utf-8', newline='') as fh:
    fh.write(new)

print('已为 %d 个 insert_many 表名加前缀' % count)
