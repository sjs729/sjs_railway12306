#!/bin/bash
# =============================================================================
#  run-api.sh —— 启动接口服务（读 MySQL，端口 8000）
#  项目：铁路12306 移动端模仿 · 高级网页设计I · 24001011009 申家硕
#
#  用法：在项目根目录执行
#      ./run-api.sh
#  停止：按 Control + C
# =============================================================================

cd "$(dirname "$0")" || exit 1

# ---------- 首次运行时自动创建虚拟环境并装依赖 ----------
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
  venv/bin/python -m pip install --quiet pymysql || { echo "✗ 安装 PyMySQL 失败，检查网络"; exit 1; }

  echo "✓ Python 环境已就绪"
  echo ""
fi

# ---------- 检查 MySQL 是否在运行 ----------
if ! /opt/homebrew/bin/mysql -u root -e "SELECT 1" >/dev/null 2>&1; then
  echo "⚠️  连不上 MySQL（127.0.0.1:3306）。"
  echo "   先执行：brew services start mysql"
  echo "   页面仍可正常浏览——前端会自动降级读本地 JSON。"
  echo ""
fi

# ---------- 检查端口是否已被占用 ----------
if lsof -ti:8000 >/dev/null 2>&1; then
  echo "⚠️  8000 端口已被占用——接口服务可能已经在运行了。"
  echo ""
  echo "   先直接测一下：curl http://127.0.0.1:8000/api/health"
  echo "   如果能返回 {\"status\":\"ok\"...}，就不用重复启动。"
  echo "   如果不行，先停掉旧进程再重试："
  echo ""
  echo "      lsof -ti:8000 | xargs kill"
  echo ""
  exit 1
fi

echo "接口服务启动中 → http://127.0.0.1:8000/api/health"
echo "（按 Control + C 停止）"
echo ""

exec venv/bin/python server/app.py
