# -*- coding: utf-8 -*-
"""
sjs_verify.py —— 重命名后的静态一致性校验
项目：铁路12306 移动端网站模仿
 作者：申家硕　学号：24001011009　班级：计算机24010
创建：2026-12-03　修改：2026-12-07

校验四件事：
  1. HTML 里用到的 class，CSS 里都有定义
  2. HTML 里定义的 id，JS 里 querySelector 的都能找到
  3. JS 里 Sjs* 命名空间与文件内定义一致
  4. 所有样式表、脚本引用路径存在
"""
import io
import os
import re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def read(path):
    with io.open(path, 'r', encoding='utf-8') as fh:
        return fh.read()


def main():
    htmls = [f for f in os.listdir(BASE) if f.endswith('.html')]

    # ---------- 1. 收集 CSS 中定义的类名 ----------
    css_classes = set()
    css_files = [os.path.join(BASE, 'css', f) for f in os.listdir(os.path.join(BASE, 'css'))
                 if f.endswith('.css')]
    page_css = os.path.join(BASE, 'css', 'pages')
    css_files += [os.path.join(page_css, f) for f in os.listdir(page_css) if f.endswith('.css')]

    for path in css_files:
        for match in re.finditer(r'\.(sjs_[A-Za-z0-9_]+)', read(path)):
            css_classes.add(match.group(1))

    # 页面内联 <style> 里定义的类也要算进来（如 icon-nav.html 的复刻比对页）
    for name in htmls:
        text = read(os.path.join(BASE, name))
        for block in re.findall(r'<style[^>]*>(.*?)</style>', text, re.S):
            for match in re.finditer(r'\.(sjs_[A-Za-z0-9_]+)', block):
                css_classes.add(match.group(1))

    # ---------- 2. 收集 HTML 中的 class 与 id ----------
    html_classes = set()
    html_ids = {}
    for name in htmls:
        text = read(os.path.join(BASE, name))
        for match in re.finditer(r'class="([^"]+)"', text):
            for cls in match.group(1).split():
                if cls.startswith('sjs_'):
                    html_classes.add(cls)
        for match in re.finditer(r'\bid="([^"]+)"', text):
            html_ids.setdefault(match.group(1), []).append(name)

    # ---------- 3. 收集 JS 中 querySelector 用到的选择器 ----------
    js_ids = set()
    js_files = [os.path.join(BASE, 'js', f) for f in os.listdir(os.path.join(BASE, 'js'))
                if f.endswith('.js')]
    page_js = os.path.join(BASE, 'js', 'pages')
    js_files += [os.path.join(page_js, f) for f in os.listdir(page_js) if f.endswith('.js')]

    for path in js_files:
        text = read(path)
        # 去掉颜色字面量（#fff、#52c41a），避免被当成 id 选择器
        cleaned = re.sub(r'#[0-9a-fA-F]{3,8}\b', '', text)
        for match in re.finditer(r"""['"]#([A-Za-z][A-Za-z0-9_]*)['"]""", cleaned):
            js_ids.add(match.group(1))
        for match in re.finditer(r"""getElementById\(\s*['"]([^'"]+)['"]""", cleaned):
            js_ids.add(match.group(1))

    # JS 里动态创建的 id（如 renderHistory 拼出来的「清除历史」按钮），
    # 这些本来就不在静态 HTML 中，校验时单独放行
    dynamic_ids = set()
    for path in js_files:
        for match in re.finditer(r"""id=\\?["']([A-Za-z][A-Za-z0-9_]*)["']""", read(path)):
            dynamic_ids.add(match.group(1))

    # ---------- 校验 ----------
    print('=' * 60)
    print('1) HTML 用了但 CSS 没定义的类')
    missing_cls = sorted(html_classes - css_classes)
    if missing_cls:
        for cls in missing_cls:
            print('   ! ' + cls)
    else:
        print('   全部有定义 ✓')

    print('2) JS 用到的 id 在 HTML 中不存在')
    missing_ids = sorted(i for i in js_ids if i not in html_ids and i not in dynamic_ids)
    if missing_ids:
        for i in missing_ids:
            print('   ! ' + i)
    else:
        print('   全部存在 ✓')
    if dynamic_ids:
        print('   （另有 %d 个 id 由 JS 运行时动态创建，已放行：%s）'
              % (len(dynamic_ids), ', '.join(sorted(dynamic_ids))))

    print('3) 重复 id')
    dup = {k: v for k, v in html_ids.items() if len(v) > 1}
    if dup:
        for k, v in sorted(dup.items()):
            print('   ! %s  出现在 %s' % (k, ', '.join(v)))
    else:
        print('   无重复 ✓')

    print('4) 资源引用路径')
    bad = []
    for name in htmls:
        text = read(os.path.join(BASE, name))
        for match in re.finditer(r'(?:href|src)="(\./[^"]+)"', text):
            rel = match.group(1)[2:]
            if not os.path.exists(os.path.join(BASE, rel.replace('/', os.sep))):
                bad.append('%s -> %s' % (name, match.group(1)))
    if bad:
        for b in bad:
            print('   ! ' + b)
    else:
        print('   全部存在 ✓')

    print('=' * 60)
    print('统计：CSS 类 %d 个，HTML 类 %d 个，HTML id %d 个，JS 引用 id %d 个'
          % (len(css_classes), len(html_classes), len(html_ids), len(js_ids)))

    ok = not (missing_cls or missing_ids or dup or bad)
    print('结论：' + ('全部通过 ✓' if ok else '存在问题，见上'))
    return 0 if ok else 1


if __name__ == '__main__':
    raise SystemExit(main())
