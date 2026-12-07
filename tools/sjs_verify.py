# -*- coding: utf-8 -*-
"""
sjs_verify.py —— 前端静态一致性校验
姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

校验四件事：
  1. HTML 里用到的 class，CSS 里都有定义
  2. HTML 里定义的 id，JS 里 querySelector 的都能找到
  3. HTML 内部没有重复 id
  4. 所有样式表、脚本、图片引用路径存在
"""
import io
import os
import re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FRONTEND = os.path.join(BASE, 'frontend')


def read(path):
    with io.open(path, 'r', encoding='utf-8') as fh:
        return fh.read()


def main():
    htmls = [f for f in os.listdir(FRONTEND) if f.endswith('.html')]

    # ---------- 1. 收集 CSS 中定义的类名 ----------
    css_classes = set()
    css_files = []

    for sub in ('css', os.path.join('css', 'pages')):
        folder = os.path.join(FRONTEND, sub)
        if not os.path.isdir(folder):
            continue
        for name in os.listdir(folder):
            if name.endswith('.css'):
                css_files.append(os.path.join(folder, name))

    for path in css_files:
        for match in re.finditer(r'\.(sjs_[A-Za-z0-9_]+)', read(path)):
            css_classes.add(match.group(1))

    # 页面内联 <style> 里定义的类也算
    for name in htmls:
        text = read(os.path.join(FRONTEND, name))
        for block in re.findall(r'<style[^>]*>(.*?)</style>', text, re.S):
            for match in re.finditer(r'\.(sjs_[A-Za-z0-9_]+)', block):
                css_classes.add(match.group(1))

    # ---------- 2. 收集 HTML 的 class 与 id ----------
    html_classes = set()
    html_ids = {}

    for name in htmls:
        text = read(os.path.join(FRONTEND, name))

        for match in re.finditer(r'class="([^"]+)"', text):
            for cls in match.group(1).split():
                if cls.startswith('sjs_'):
                    html_classes.add(cls)

        for match in re.finditer(r'\bid="([^"]+)"', text):
            html_ids.setdefault(match.group(1), []).append(name)

    # ---------- 3. 收集 JS 里的 id 选择器 ----------
    js_files = []
    for sub in ('js', os.path.join('js', 'pages')):
        folder = os.path.join(FRONTEND, sub)
        if not os.path.isdir(folder):
            continue
        for name in os.listdir(folder):
            if name.endswith('.js'):
                js_files.append(os.path.join(folder, name))

    js_ids = set()
    dynamic_ids = set()

    for path in js_files:
        text = read(path)
        cleaned = re.sub(r'#[0-9a-fA-F]{3,8}\b', '', text)

        for match in re.finditer(r"""['"]#([A-Za-z][A-Za-z0-9_]*)['"]""", cleaned):
            js_ids.add(match.group(1))

        for match in re.finditer(r"""getElementById\(\s*['"]([^'"]+)['"]""", cleaned):
            js_ids.add(match.group(1))

        for match in re.finditer(r"""id=\\?["']([A-Za-z][A-Za-z0-9_]*)["']""", text):
            dynamic_ids.add(match.group(1))

    # ---------- 校验 ----------
    print('=' * 60)
    print('1) HTML 用了但 CSS 没定义的类')
    missing_cls = sorted(html_classes - css_classes)
    if missing_cls:
        for cls in missing_cls:
            print('   ! ' + cls)
    else:
        print('   全部有定义 OK')

    print('2) JS 用到的 id 在 HTML 中不存在')
    missing_ids = sorted(i for i in js_ids if i not in html_ids and i not in dynamic_ids)
    if missing_ids:
        for i in missing_ids:
            print('   ! ' + i)
    else:
        print('   全部存在 OK')
    if dynamic_ids:
        print('   （另有 %d 个 id 由 JS 运行时动态创建，已放行：%s）'
              % (len(dynamic_ids), ', '.join(sorted(dynamic_ids))))

    print('3) 重复 id')
    dup = {k: v for k, v in html_ids.items() if len(v) > 1}
    if dup:
        for k, v in sorted(dup.items()):
            print('   ! %s  出现在 %s' % (k, ', '.join(v)))
    else:
        print('   无重复 OK')

    print('4) 资源引用路径')
    bad = []
    for name in htmls:
        text = read(os.path.join(FRONTEND, name))
        for match in re.finditer(r'(?:href|src)="(\./[^"]+)"', text):
            rel = match.group(1)[2:]
            target = os.path.join(FRONTEND, rel.replace('/', os.sep))
            if not os.path.exists(target):
                bad.append('%s -> %s' % (name, match.group(1)))
    if bad:
        for b in bad:
            print('   ! ' + b)
    else:
        print('   全部存在 OK')

    print('=' * 60)
    print('统计：CSS 类 %d 个，HTML 类 %d 个，HTML id %d 个，JS 引用 id %d 个'
          % (len(css_classes), len(html_classes), len(html_ids), len(js_ids)))

    ok = not (missing_cls or missing_ids or dup or bad)
    print('结论：' + ('全部通过' if ok else '存在问题，见上'))
    return 0 if ok else 1


if __name__ == '__main__':
    raise SystemExit(main())
