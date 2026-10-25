# -*- coding: utf-8 -*-
"""
sjs_auth.py —— 账号、密码、令牌与图形验证码
项目：铁路12306 移动端网站模仿
作者：申家硕　学号：24001011009　班级：计算机24010
创建：2026-12-03　修改：2026-12-03

职责：
  1. 密码加盐哈希（PBKDF2-HMAC-SHA256），数据库里绝不出现明文
  2. 登录令牌的签发、校验、注销与过期清理
  3. 图形验证码的生成与一次性核验

设计说明：
  验证码答案只存在服务端 sjs_captchas 表里，下发给前端的只有验证码 id 和
  一张 SVG 图形。SVG 里的数字是用线段拼出来的（不是 <text>），
  所以前端拿到的响应里读不到答案，必须回传让服务端比对。
"""
import hashlib
import hmac
import random
import secrets
from datetime import datetime, timedelta

# PBKDF2 迭代次数：课程演示环境下兼顾安全与响应速度
PBKDF2_ROUNDS = 120000
TOKEN_DAYS = 7
CAPTCHA_MINUTES = 5

# ---------------------------------------------------------------------------
# 七段数码管笔画：把 0-9 用线段画出来，不依赖任何字体文件
# ---------------------------------------------------------------------------

# 每个数字由若干条线段组成，线段用两个端点坐标表示（坐标系 60 x 100）
SEGMENTS = {
    'a': ((14, 8), (46, 8)),      # 上横
    'b': ((50, 12), (50, 46)),    # 右上竖
    'c': ((50, 54), (50, 88)),    # 右下竖
    'd': ((14, 92), (46, 92)),    # 下横
    'e': ((10, 54), (10, 88)),    # 左下竖
    'f': ((10, 12), (10, 46)),    # 左上竖
    'g': ((14, 50), (46, 50)),    # 中横
}

DIGIT_SEGMENTS = {
    '0': 'abcdef',
    '1': 'bc',
    '2': 'abged',
    '3': 'abgcd',
    '4': 'fgbc',
    '5': 'afgcd',
    '6': 'afgecd',
    '7': 'abc',
    '8': 'abcdefg',
    '9': 'abcdfg',
}


# ---------------------------------------------------------------------------
# 密码
# ---------------------------------------------------------------------------

def make_salt():
    """生成 16 字节随机盐（十六进制 32 字符）"""
    return secrets.token_hex(16)


def hash_password(password, salt):
    """PBKDF2-HMAC-SHA256 加盐哈希，返回十六进制字符串"""
    digest = hashlib.pbkdf2_hmac(
        'sha256',
        password.encode('utf-8'),
        salt.encode('utf-8'),
        PBKDF2_ROUNDS)
    return digest.hex()


def verify_password(password, salt, expected_hash):
    """常量时间比较，避免时序攻击"""
    actual = hash_password(password, salt)
    return hmac.compare_digest(actual, expected_hash)


# ---------------------------------------------------------------------------
# 令牌
# ---------------------------------------------------------------------------

def make_token():
    """生成登录令牌：48 字节随机数的十六进制表示"""
    return secrets.token_hex(48)


def token_expiry():
    return datetime.now() + timedelta(days=TOKEN_DAYS)


# ---------------------------------------------------------------------------
# 图形验证码
# ---------------------------------------------------------------------------

def make_captcha_code(length=4):
    """生成 4 位数字验证码（去掉易混淆的 0 和 1）"""
    pool = '23456789'
    return ''.join(random.choice(pool) for _ in range(length))


def render_captcha_svg(code):
    """
    把验证码画成 SVG。
    数字由线段拼成，配合随机倾斜、随机线宽与干扰线，
    响应里不含可被直接读取的明文答案。
    """
    width, height = 120, 44
    parts = []

    parts.append(
        '<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" '
        'viewBox="0 0 %d %d" role="img" aria-label="图形验证码">'
        % (width, height, width, height))

    # 背景
    parts.append('<rect width="%d" height="%d" fill="#f2f7fe" rx="6"/>'
                 % (width, height))

    # 干扰线
    for _ in range(4):
        x1 = random.randint(0, width)
        y1 = random.randint(0, height)
        x2 = random.randint(0, width)
        y2 = random.randint(0, height)
        color = random.choice(['#bcd7f5', '#9dc4ee', '#d3e4f8'])
        parts.append('<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" '
                     'stroke-width="1.2" opacity=".75"/>'
                     % (x1, y1, x2, y2, color))

    # 干扰点
    for _ in range(24):
        cx = random.randint(2, width - 2)
        cy = random.randint(2, height - 2)
        parts.append('<circle cx="%d" cy="%d" r="1" fill="#a9c8ea" opacity=".6"/>'
                     % (cx, cy))

    # 逐位绘制数字
    char_w = 26
    start_x = 8
    for index, char in enumerate(code):
        # 每个数字独立缩放、倾斜、旋转，位置有轻微抖动
        base_x = start_x + index * char_w + random.randint(-2, 2)
        base_y = 6 + random.randint(-2, 2)
        scale = 0.30 + random.uniform(-0.02, 0.02)
        angle = random.randint(-14, 14)
        stroke_w = round(random.uniform(2.4, 3.2), 1)
        color = random.choice(['#2f6fb5', '#3b86d6', '#1f5c9e', '#4a95e0'])

        parts.append(
            '<g transform="translate(%.1f,%.1f) rotate(%d 30 50) scale(%.3f)" '
            'stroke="%s" stroke-width="%.1f" stroke-linecap="round" '
            'fill="none">' % (base_x, base_y, angle, scale, color, stroke_w))

        for seg in DIGIT_SEGMENTS[char]:
            (x1, y1), (x2, y2) = SEGMENTS[seg]
            parts.append('<line x1="%d" y1="%d" x2="%d" y2="%d"/>'
                         % (x1, y1, x2, y2))

        parts.append('</g>')

    parts.append('</svg>')
    return ''.join(parts)
