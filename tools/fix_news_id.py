# -*- coding: utf-8 -*-
"""
fix_news_id.py —— 修复资讯自动编号的缺陷
项目：铁路12306 移动端网站模仿 · 24001011009 申家硕

问题：
  原实现用 SELECT MAX(CAST(id AS UNSIGNED)) 取最大编号。
  但现有资讯 id 是 n1 ~ n4，CAST('n1' AS UNSIGNED) 结果是 0，
  于是 MAX 恒为 0，新编号永远是 '1'。
  连续新增两条时，第二条会因主键冲突失败（提示「编号 1 已存在」）。

修复：
  统一按 'n' + 递增数字 生成，先取出现有 n 开头编号里的最大数字，再 +1。
"""
import io

PATH = 'server/sjs_admin.py'

with io.open(PATH, encoding='utf-8') as fh:
    text = fh.read()

OLD = """    news_id = (payload.get('id') or '').strip()
    if not news_id:
        with conn.cursor() as cur:
            cur.execute('SELECT MAX(CAST(id AS UNSIGNED)) AS m FROM sjs_news')
            row = cur.fetchone()
        news_id = str((row['m'] or 0) + 1)"""

NEW = """    news_id = (payload.get('id') or '').strip()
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
        news_id = 'n' + str((max(numbers) if numbers else 0) + 1)"""

assert OLD in text, '资讯编号生成逻辑未找到'
text = text.replace(OLD, NEW, 1)

with io.open(PATH, 'w', encoding='utf-8', newline='') as fh:
    fh.write(text)

print('资讯自动编号逻辑已修复')
