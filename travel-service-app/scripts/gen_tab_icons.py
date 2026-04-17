"""生成底部 Tab 用 PNG（首页 / 我的），与 tab-map 系列尺寸与主题色一致。"""
from __future__ import annotations

import os
from PIL import Image, ImageDraw

BASE = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT_ASSETS = os.path.join(BASE, 'assets', 'images')
OUT_TABBAR = os.path.join(BASE, 'custom-tab-bar', 'icons')
S = 80
SLATE = (148, 163, 184, 255)
GREEN = (16, 185, 129, 255)
WHITE = (255, 255, 255, 230)
SHADOW = (15, 118, 110, 70)


def save(img: Image.Image, name: str) -> None:
    for d in (OUT_ASSETS, OUT_TABBAR):
        os.makedirs(d, exist_ok=True)
        p = os.path.join(d, name)
        img.save(p, 'PNG')
        print(p, img.size, os.path.getsize(p))


def home(active: bool) -> Image.Image:
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    # 简笔小房子：屋顶三角 + 房体
    roof = [(40, 14), (58, 32), (22, 32)]
    body = [22, 32, 58, 58]
    door = [34, 40, 46, 58]
    if active:
        d.polygon(roof, fill=GREEN)
        d.rectangle(body, fill=GREEN)
        d.rectangle(door, fill=WHITE)
        d.polygon(roof, outline=GREEN, width=2)
    else:
        d.polygon(roof, outline=SLATE, width=4)
        d.rectangle(body, outline=SLATE, width=4)
        d.rectangle(door, outline=SLATE, width=4)
    return img


def user(active: bool) -> Image.Image:
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    cx, cy = 40, 28
    if active:
        d.ellipse([cx - 14, cy - 14, cx + 14, cy + 14], fill=GREEN)
        d.ellipse([cx - 7, cy - 8, cx + 7, cy - 2], fill=WHITE)
        d.chord([12, 36, 68, 88], 200, 340, fill=GREEN)
        d.ellipse([cx - 8, cy - 6, cx + 8, cy + 4], fill=WHITE)
    else:
        d.ellipse([cx - 14, cy - 14, cx + 14, cy + 14], outline=SLATE, width=4)
        d.chord([12, 36, 68, 88], 200, 340, outline=SLATE, width=4)
    return img


def main() -> None:
    save(home(False), 'tab-home.png')
    save(home(True), 'tab-home-active.png')
    save(user(False), 'tab-user.png')
    save(user(True), 'tab-user-active.png')
    # 地图 Tab 与 scripts/gen_map_pins 中逻辑一致时，可改由单独脚本生成后拷入；此处从 assets 同步到 tabbar
    import shutil

    for name in ('tab-map.png', 'tab-map-active.png'):
        src = os.path.join(OUT_ASSETS, name)
        if os.path.isfile(src):
            os.makedirs(OUT_TABBAR, exist_ok=True)
            dst = os.path.join(OUT_TABBAR, name)
            shutil.copy2(src, dst)
            print('sync', dst)


if __name__ == '__main__':
    main()
