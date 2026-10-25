# -*- coding: utf-8 -*-
"""
sjs_llm_proxy.py —— 大模型行程助手（本地代理，密钥不进前端）
项目：铁路12306 移动端网站模仿
作者：申家硕　学号：24001011009　班级：计算机24010
创建：2026-12-03　修改：2026-12-03

为什么要单独做一个代理：
  大模型的 API Key 绝不能出现在前端代码里，否则任何人打开控制台都能拿到。
  所以前端只调用本机的 /api/assistant，由这个服务带上密钥去请求模型，
  再把结果转成统一格式返回。

用法：
  1. 先启动接口服务：python server/app.py        （8000 端口）
  2. 再启动本代理：  python server/sjs_llm_proxy.py   （8010 端口）
  3. 没配置密钥时，代理会返回「演示模式」的模拟建议，页面依然可用可演示

配置密钥（二选一）：
  · 环境变量：SJS_LLM_KEY=你的密钥
  · 同目录建文件：server/.sjs_llm_key（内容只有一行密钥，已在 .gitignore 里排除）

可选环境变量：
  SJS_LLM_ENDPOINT  模型服务地址，默认 https://api.deepseek.com/chat/completions
  SJS_LLM_MODEL     模型名称，默认 DeepSeek-V4.1-Flash
  SJS_LLM_PORT      本代理端口，默认 8010
"""
import json
import os
import sys
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
KEY_FILE = BASE_DIR / '.sjs_llm_key'

HOST = os.environ.get('SJS_LLM_HOST', '127.0.0.1')
PORT = int(os.environ.get('SJS_LLM_PORT', '8010'))
ENDPOINT = os.environ.get(
    'SJS_LLM_ENDPOINT', 'https://api.deepseek.com/chat/completions')
MODEL = os.environ.get('SJS_LLM_MODEL', 'DeepSeek-V4.1-Flash')

# 系统提示词：约束模型只回答出行相关、只输出简洁建议
SYSTEM_PROMPT = (
    '你是铁路12306App里的行程助手，服务对象是中国铁路旅客。'
    '用户会给出出发城市、到达城市和出行日期，请你给出：'
    '1) 推荐的乘车方案（优先高铁，给出大致车次类型与历时）；'
    '2) 2-3 条实用出行提示（如提前到站时间、换乘注意、季节天气）。'
    '要求：中文回答，控制在 200 字以内，分点列出，'
    '不要编造具体车次号和票价。'
)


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
    """把前端传来的结构化参数拼成一句完整的问题"""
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
    """
    没有配置密钥时的演示回答。
    它不是假的接口调用，而是明确告知「这是演示模式」，
    避免评审时误以为大模型真的返回了这个内容。
    """
    origin = (payload.get('from') or '出发地').strip()
    destination = (payload.get('to') or '目的地').strip()
    travel_date = (payload.get('date') or '所选日期').strip()

    return (
        '【演示模式】当前未配置大模型密钥，以下为内置示例，非模型生成。\n'
        '· 方案：%s → %s，%s 出行建议优先选择高铁，'
        '白天车次较多，平均历时约 4-6 小时。\n'
        '· 提示：建议提前 30 分钟到站，进站后先过安检再找检票口。\n'
        '· 提示：节假日票源紧张，可提前 15 天在预售期内购票。\n'
        '如需查看真实模型回答，请在 server/.sjs_llm_key 写入密钥后重启代理。'
        % (origin, destination, travel_date)
    )


def call_model(key, user_prompt):
    """真正请求模型服务"""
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
    """统一入口：有密钥就真调模型，没有就返回演示内容"""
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


class ProxyHandler(BaseHTTPRequestHandler):
    server_version = 'Railway12306LLMProxy/1.0'

    def _send(self, status, payload):
        body = json.dumps(payload, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self._send(204, {})

    def do_POST(self):
        if self.path.rstrip('/') != '/api/assistant':
            self._send(404, {'code': 404, 'message': '接口不存在', 'data': None})
            return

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
            self._send(400, {'code': 400, 'message': str(error), 'data': None})
            return
        except Exception as error:                           # noqa: BLE001
            self._send(500, {'code': 500,
                             'message': '服务端错误：%s' % error,
                             'data': None})
            return

        self._send(200, {'code': 0, 'message': 'success', 'data': data})

    def do_GET(self):
        """健康检查：顺便告诉前端当前是不是演示模式"""
        if self.path.rstrip('/') not in ('/api/health', '/api/assistant/health'):
            self._send(404, {'code': 404, 'message': '接口不存在', 'data': None})
            return

        self._send(200, {
            'code': 0,
            'message': 'success',
            'data': {
                'status': 'ok',
                'mode': 'live' if read_key() else 'demo',
                'model': MODEL,
            },
        })

    def log_message(self, fmt, *args):
        sys.stdout.write('  %s - %s\n' % (self.address_string(), fmt % args))
        sys.stdout.flush()


def main():
    print('=' * 62)
    print(' 铁路12306 项目 —— 大模型行程助手代理')
    print('=' * 62)
    print(' 模型：%s' % MODEL)
    print(' 地址：http://%s:%d/api/assistant' % (HOST, PORT))
    print(' 模式：%s' % ('真实调用' if read_key() else '演示模式（未配置密钥）'))

    server = ThreadingHTTPServer((HOST, PORT), ProxyHandler)
    print(' 已启动，按 Ctrl+C 停止\n' + '-' * 62)

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\n已停止')
    finally:
        server.server_close()


if __name__ == '__main__':
    main()
