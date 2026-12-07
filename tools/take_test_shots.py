#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
跨视口 / 跨浏览器测试截图
项目：铁路12306 移动端网站模仿
作者：申家硕　学号：24001011009　班级：计算机24010
创建：2026-10-15　修改：2026-12-03

产出：
  test-vp-{375,390,430,768,1280}.png        不同视口（Chromium，首页）
  test-br-{chromium,firefox,webkit}-m.png   390px 手机视口（首页）
  test-br-{chromium,firefox,webkit}-d.png   1280px 桌面视口（首页）
  test-br-{chromium,firefox,webkit}-cal.png 390px 车票页 + 日期选择器弹层
"""
import os
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:8009"
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                   "screenshots", "report")
os.makedirs(OUT, exist_ok=True)

VIEWPORTS = [  # (名称, 宽, 高, 设备像素比)
    ("375", 375, 812, 2),
    ("390", 390, 844, 2),
    ("430", 430, 932, 2),
    ("768", 768, 1024, 2),
    ("1280", 1280, 800, 1),
]

BROWSERS = os.environ.get("SHOT_BROWSERS",
                          "chromium,firefox,webkit").split(",")
LABEL = {"chromium": "Chromium", "firefox": "Firefox", "webkit": "WebKit"}


def save(page, name):
    path = os.path.join(OUT, name)
    page.screenshot(path=path)
    print("  ✓", name)


def shoot_viewport_group(p):
    print("[1/2] 不同视口（Chromium）")
    br = p.chromium.launch()
    try:
        for tag, w, h, dpr in VIEWPORTS:
            pg = br.new_page(viewport={"width": w, "height": h},
                             device_scale_factor=dpr)
            try:
                pg.goto(BASE + "/index.html", wait_until="load")
                pg.wait_for_timeout(900)
                save(pg, "test-vp-%s.png" % tag)
            finally:
                pg.close()
    finally:
        br.close()


def shoot_browser_group(p):
    print("[2/2] 不同浏览器（Chromium / Firefox / WebKit）")
    for name in BROWSERS:
        launcher = getattr(p, name)
        br = launcher.launch()
        try:
            # 390px 手机视口 · 首页
            pg = br.new_page(viewport={"width": 390, "height": 844},
                             device_scale_factor=2)
            try:
                pg.goto(BASE + "/index.html", wait_until="load")
                pg.wait_for_timeout(900)
                save(pg, "test-br-%s-m.png" % name)
            finally:
                pg.close()

            # 1280px 桌面视口 · 首页
            pg = br.new_page(viewport={"width": 1280, "height": 800})
            try:
                pg.goto(BASE + "/index.html", wait_until="load")
                pg.wait_for_timeout(900)
                save(pg, "test-br-%s-d.png" % name)
            finally:
                pg.close()

            # 390px 手机视口 · 车票页 + 日期选择器弹层
            pg = br.new_page(viewport={"width": 390, "height": 844},
                             device_scale_factor=2)
            try:
                pg.goto(BASE + "/tickets.html", wait_until="load")
                pg.wait_for_timeout(1200)
                pg.click("#sjsTkCalendar")
                pg.wait_for_timeout(600)
                save(pg, "test-br-%s-cal.png" % name)
            finally:
                pg.close()
            print("  —— %s 完成" % LABEL[name])
        finally:
            br.close()


with sync_playwright() as p:
    shoot_viewport_group(p)
    shoot_browser_group(p)

print("全部完成，输出目录：", OUT)
