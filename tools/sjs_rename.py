# -*- coding: utf-8 -*-
"""
sjs_rename.py —— 全局命名重构：shen 统一改为 sjs
项目：铁路12306 移动端网站模仿
 作者：申家硕　学号：24001011009　班级：计算机24010
创建：2026-10-23　修改：2026-12-07

把早期遗留的 shen 前缀统一改为 sjs 前缀，覆盖四种形态：
  shen_xxx     类名 / id          -> sjs_xxx
  --shen-xxx   CSS 自定义属性      -> --sjs-xxx
  shenXxx      驼峰 id / JS 变量   -> sjsXxx
  ShenXxx      全局命名空间        -> SjsXxx

刻意排除：
  data/*.json      地名拼音含 sjs（神池 sjschi、嵊州 sjsgzhou 等），替换会破坏数据
  sjs_prompt.md    提示词历史记录，需保留 sjs 字样以反映真实演进过程
"""
import io
import os
import re
import sys

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

TARGETS = []


def collect():
    root_html = [f for f in os.listdir(BASE) if f.endswith('.html')]
    for name in root_html:
        TARGETS.append(os.path.join(BASE, name))

    for sub in ('css', 'js', 'server', 'tools', 'docs'):
        folder = os.path.join(BASE, sub)
        if not os.path.isdir(folder):
            continue
        for name in os.listdir(folder):
            full = os.path.join(folder, name)
            if os.path.isfile(full) and name.rsplit('.', 1)[-1] in (
                    'css', 'js', 'py', 'sql', 'md'):
                TARGETS.append(full)
        # css/pages js/pages
        pages = os.path.join(folder, 'pages')
        if os.path.isdir(pages):
            for name in os.listdir(pages):
                full = os.path.join(pages, name)
                if os.path.isfile(full) and name.rsplit('.', 1)[-1] in ('css', 'js'):
                    TARGETS.append(full)

    for name in ('README.md', '.gitignore', 'run-web.sh', 'run-api.sh',
                 'start-web.bat'):
        full = os.path.join(BASE, name)
        if os.path.isfile(full):
            TARGETS.append(full)


def main():
    collect()
    total = 0
    changed = 0
    for path in sorted(set(TARGETS)):
        rel = os.path.relpath(path, BASE)
        with io.open(path, 'r', encoding='utf-8') as fh:
            text = fh.read()

        before = len(re.findall('sjs', text, re.IGNORECASE))
        if before == 0:
            continue

        # 先换大写开头的命名空间，再换小写，避免二次替换
        new = text.replace('Sjs', 'Sjs')
        new = new.replace('sjs', 'sjs')

        after = len(re.findall('sjs', new, re.IGNORECASE))
        if after != 0:
            print('  !! 仍有残留 %d 处：%s' % (after, rel))
            sys.exit(1)

        with io.open(path, 'w', encoding='utf-8', newline='') as fh:
            fh.write(new)

        total += before
        changed += 1
        print('  %-34s %4d 处' % (rel, before))

    print('-' * 50)
    print('共修改 %d 个文件，%d 处 sjs -> sjs' % (changed, total))


if __name__ == '__main__':
    main()
