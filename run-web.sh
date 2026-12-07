#!/bin/bash
# =============================================================================
#  run-web.sh —— 启动页面服务（静态资源，端口 8009）
#  项目：铁路12306 移动端模仿 · 高级网页设计I · 24001011009 申家硕
#
#  用法：在项目根目录执行
#      ./run-web.sh
#  停止：按 Control + C
#
#  说明：这里用的是项目自带的 tools/serve.py，它对所有响应加了 no-store，
#        改完代码刷新就能看到新效果，不会像 python -m http.server 那样被浏览器缓存。
# =============================================================================

cd "$(dirname "$0")" || exit 1

# ---------- 首次运行时自动创建虚拟环境 ----------
if [ ! -x "venv/bin/python" ]; then
  echo "首次运行，正在准备 Python 环境（只需一次，约 30 秒）…"

  PY=""
  for candidate in \
    /opt/homebrew/opt/python@3.13/bin/python3.13 \
    /opt/homebrew/bin/python3.13 \
    /opt/homebrew/bin/python3 \
    /usr/local/bin/python3 \
    /usr/bin/python3 ; do
    if [ -x "$candidate" ]; then PY="$candidate"; break; fi
  done

  if [ -z "$PY" ]; then
    echo "✗ 没有找到 Python 3，请先安装后再运行本脚本。"
    exit 1
  fi
  echo "  使用 $PY ($($PY --version 2>&1))"

  "$PY" -m venv venv || { echo "✗ 创建虚拟环境失败"; exit 1; }
  venv/bin/python -m pip install --quiet --upgrade pip
  venv/bin/python -m pip install --quiet pymysql

  echo "✓ Python 环境已就绪"
  echo ""
fi

# ---------- 检查端口是否已被占用 ----------
if lsof -ti:8009 >/dev/null 2>&1; then
  echo "⚠️  8009 端口已被占用——页面服务可能已经在运行了。"
  echo ""
  echo "   先直接打开看看：http://127.0.0.1:8009/index.html"
  echo "   如果能打开，就不用重复启动（一个终端跑一个就够）。"
  echo "   如果打不开，先停掉旧进程再重试："
  echo ""
  echo "      lsof -ti:8009 | xargs kill"
  echo ""
  exit 1
fi

echo "页面服务启动中 → http://127.0.0.1:8009/index.html"
echo "（按 Control + C 停止）"
echo ""

exec venv/bin/python tools/serve.py
