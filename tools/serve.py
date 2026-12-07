#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=============================================================================
 serve.py —— 本地开发用静态服务器
 项目：铁路12306 移动端模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-10-12　修改：2026-10-12

 为什么不直接用 python -m http.server：
   它只发 Last-Modified、不发 Cache-Control，浏览器会按「启发式缓存」把
   js/css 缓存几分钟，改完代码刷新看到的还是旧文件，非常容易误判。
   本脚本对所有响应加上 no-store，改完立刻生效。

 运行：
   python tools/serve.py            # 默认 127.0.0.1:8009
   PORT=8080 python tools/serve.py
=============================================================================
"""

import os
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
HOST = os.environ.get('HOST', '127.0.0.1')
PORT = int(os.environ.get('PORT', '8009'))

# 补充常见静态资源的 MIME 类型，避免 .json/.svg 被当成 octet-stream
SimpleHTTPRequestHandler.extensions_map.update({
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.html': 'text/html; charset=utf-8',
})


class DevHandler(SimpleHTTPRequestHandler):
    """禁用缓存并补上 CORS，便于本地联调"""

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        self.send_header('Access-Control-Allow-Origin', '*')
        super().end_headers()

    def log_message(self, fmt, *args):
        sys.stdout.write('  %s\n' % (fmt % args))
        sys.stdout.flush()


def main():
    print('=' * 62)
    print(' 铁路12306 项目 —— 本地静态服务')
    print('=' * 62)

    if not (BASE_DIR / 'index.html').exists():
        sys.exit(f' ✗ 未找到 index.html，请确认脚本位于项目的 tools/ 目录下')

    handler = partial(DevHandler, directory=str(BASE_DIR))
    server = ThreadingHTTPServer((HOST, PORT), handler)

    print(f' 根目录：{BASE_DIR}')
    print(f' 访问：http://{HOST}:{PORT}/index.html')
    print(f' 已禁用浏览器缓存，改完代码刷新即可生效')
    print(' 按 Ctrl+C 停止\n' + '-' * 62)

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\n已停止')
    finally:
        server.server_close()


if __name__ == '__main__':
    main()
