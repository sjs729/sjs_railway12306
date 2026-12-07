# -*- coding: utf-8 -*-
"""
sjs_server.py —— 统一本地服务（页面 + 大模型代理，单端口 8009）
项目：铁路12306 移动端网站模仿
作者：申家硕　学号：24001011009　班级：计算机24010
创建：2026-12-07　修改：2026-12-07

为什么合并：
  演示时开三个窗口、记三个端口容易出错。改成只用一个 8009 端口：
    静态页面   /index.html、/css/*、/js/* ...
    大模型接口 /api/assistant、/api/assistant/health

  原来分成两个进程：
    tools/serve.py        静态文件，8009
    server/sjs_llm_proxy.py  大模型代理，8010
  现在由本文件同时承担两件事，前端 assistant.js 里的 PROXY_BASE
  也改成同源，不再有跨域和第二个端口。

运行：
  .venv-win\\Scripts\\python.exe server/sjs_server.py
  然后访问 http://127.0.0.1:8009/index.html

大模型密钥：
  环境变量 SJS_LLM_KEY，或 server/.sjs_llm_key 文件（已在 .gitignore 排除）。
  未配置时 /api/assistant 返回明确标注的演示内容。
"""
import json
import os
import sys
import urllib.error
import urllib.request
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
SERVER_DIR = Path(__file__).resolve().parent

HOST = os.environ.get('HOST', '127.0.0.1')
PORT = int(os.environ.get('PORT', '8009'))

# 大模型配置
KEY_FILE = SERVER_DIR / '.sjs_llm_key'
ENDPOINT = os.environ.get(
    'SJS_LLM_ENDPOINT', 'https://api.deepseek.com/chat/completions')
MODEL = os.environ.get('SJS_LLM_MODEL', 'deepseek-flash')

SYSTEM_PROMPT = (
    '你是铁路12306App里的行程助手，服务对象是中国铁路旅客。'
    '用户会给出出发城市、到达城市和出行日期，请你给出：'
    '1) 推荐的乘车方案（优先高铁，给出大致车次类型与历时）；'
    '2) 2-3 条实用出行提示（如提前到站时间、换乘注意、季节天气）。'
    '要求：中文回答，控制在 200 字以内，分点列出，'
    '不要编造具体车次号和票价。'
)

# 静态资源 MIME
SimpleHTTPRequestHandler.extensions_map.update({
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.html': 'text/html; charset=utf-8',
})


# ---------------------------------------------------------------------------
# 大模型相关
# ---------------------------------------------------------------------------

def read_key():
    """密钥优先读环境变量，其次读本地密钥文件"""
    key = os.environ.get('SJS_LLM_KEY', '').strip()
    if key:
        return key
    if KEY_FILE.exists():
        try:
            return KEY_FILE.read_text(encoding='utf-8').strip()
        except OSError:
            return ''
    return ''


def build_user_prompt(payload):
    origin = (payload.get('from') or '').strip()
    destination = (payload.get('to') or '').strip()
    travel_date = (payload.get('date') or '').strip()
    note = (payload.get('note') or '').strip()

    parts = ['我想从%s坐火车去%s' % (origin, destination)]
    if travel_date:
        parts.append('出行日期是 %s' % travel_date)
    if note:
        parts.append('补充说明：%s' % note)

    return '，'.join(parts) + '。请给出建议。'


def demo_answer(payload):
    origin = (payload.get('from') or '出发地').strip()
    destination = (payload.get('to') or '目的地').strip()
    travel_date = (payload.get('date') or '所选日期').strip()

    return (
        '【演示模式】当前未配置大模型密钥，以下为内置示例，非模型生成。\n'
        '· 方案：%s → %s，%s 出行建议优先选择高铁，'
        '白天车次较多，平均历时约 4-6 小时。\n'
        '· 提示：建议提前 30 分钟到站，进站后先过安检再找检票口。\n'
        '· 提示：节假日票源紧张，可提前 15 天在预售期内购票。\n'
        '如需查看真实模型回答，请在 server/.sjs_llm_key 写入密钥后重启服务。'
        % (origin, destination, travel_date)
    )


def call_model(key, user_prompt):
    body = {
        'model': MODEL,
        'messages': [
            {'role': 'system', 'content': SYSTEM_PROMPT},
            {'role': 'user', 'content': user_prompt},
        ],
        'temperature': 0.7,
        'max_tokens': 600,
    }

    request = urllib.request.Request(
        ENDPOINT,
        data=json.dumps(body).encode('utf-8'),
        method='POST',
        headers={
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + key,
        })

    with urllib.request.urlopen(request, timeout=40) as response:
        result = json.loads(response.read().decode('utf-8'))

    choices = result.get('choices') or []
    if not choices:
        raise ValueError('模型服务返回内容为空')

    message = choices[0].get('message') or {}
    return (message.get('content') or '').strip()


def answer(payload):
    user_prompt = build_user_prompt(payload)
    key = read_key()

    if not key:
        return {
            'mode': 'demo',
            'model': MODEL,
            'prompt': user_prompt,
            'content': demo_answer(payload),
        }

    try:
        content = call_model(key, user_prompt)
        return {
            'mode': 'live',
            'model': MODEL,
            'prompt': user_prompt,
            'content': content,
        }
    except urllib.error.HTTPError as error:
        detail = ''
        try:
            detail = error.read().decode('utf-8')[:200]
        except Exception:                                    # noqa: BLE001
            pass
        raise ValueError('模型服务返回 %s：%s' % (error.code, detail))
    except Exception as error:                               # noqa: BLE001
        raise ValueError('调用模型失败：%s' % error)


# ---------------------------------------------------------------------------
# 请求处理：静态文件 + 大模型接口
# ---------------------------------------------------------------------------

class UnifiedHandler(SimpleHTTPRequestHandler):
    """一个 handler 同时处理静态资源与大模型接口"""

    server_version = 'Railway12306Unified/1.0'

    # ---------------- 公共 ----------------

    def _send_json(self, status, payload):
        body = json.dumps(payload, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self):
        """静态资源也禁用缓存，改完代码刷新即生效"""
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        self.send_header('Access-Control-Allow-Origin', '*')
        SimpleHTTPRequestHandler.end_headers(self)

    def log_message(self, fmt, *args):
        sys.stdout.write('  %s\n' % (fmt % args))
        sys.stdout.flush()

    # ---------------- 大模型接口 ----------------

    def _is_llm_path(self):
        path = self.path.split('?')[0].rstrip('/')
        return path in ('/api/assistant', '/api/assistant/health')

    def do_OPTIONS(self):
        self._send_json(204, {})

    def do_GET(self):
        if self._is_llm_path():
            self._handle_llm_health()
            return
        SimpleHTTPRequestHandler.do_GET(self)

    def do_POST(self):
        if not self._is_llm_path():
            self._send_json(404, {'code': 404, 'message': '接口不存在',
                                  'data': None})
            return
        self._handle_llm_request()

    def _handle_llm_health(self):
        self._send_json(200, {
            'code': 0,
            'message': 'success',
            'data': {
                'status': 'ok',
                'mode': 'live' if read_key() else 'demo',
                'model': MODEL,
            },
        })

    def _handle_llm_request(self):
        try:
            length = int(self.headers.get('Content-Length') or 0)
            raw = self.rfile.read(length) if length > 0 else b'{}'
            payload = json.loads(raw.decode('utf-8'))

            if not isinstance(payload, dict):
                raise ValueError('请求体必须是 JSON 对象')
            if not (payload.get('from') or '').strip():
                raise ValueError('请填写出发城市')
            if not (payload.get('to') or '').strip():
                raise ValueError('请填写到达城市')

            data = answer(payload)
        except ValueError as error:
            self._send_json(400, {'code': 400, 'message': str(error),
                                  'data': None})
            return
        except Exception as error:                           # noqa: BLE001
            self._send_json(500, {'code': 500,
                                  'message': '服务端错误：%s' % error,
                                  'data': None})
            return

        self._send_json(200, {'code': 0, 'message': 'success', 'data': data})


def main():
    print('=' * 62)
    print(' 铁路12306 项目 —— 本地统一服务（页面 + 大模型代理）')
    print('=' * 62)

    if not (BASE_DIR / 'index.html').exists():
        sys.exit(' ✗ 未找到 index.html，请确认脚本位于项目的 server/ 目录下')

    handler = partial(UnifiedHandler, directory=str(BASE_DIR))
    server = ThreadingHTTPServer((HOST, PORT), handler)

    print(' 根目录：%s' % BASE_DIR)
    print(' 页面：http://%s:%d/index.html' % (HOST, PORT))
    print(' 行程助手：http://%s:%d/assistant.html' % (HOST, PORT))
    print(' 大模型接口：http://%s:%d/api/assistant' % (HOST, PORT))
    print(' 模型：%s' % MODEL)
    print(' 模式：%s' % ('真实调用' if read_key() else '演示模式（未配置密钥）'))
    print(' 已禁用浏览器缓存，改完代码刷新即可生效')
    print(' 按 Ctrl+C 停止\n' + '-' * 62)

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\n已停止')
    finally:
        server.server_close()


if __name__ == '__main__':
    main()
