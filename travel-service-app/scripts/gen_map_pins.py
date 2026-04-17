"""生成地图图钉 PNG：水滴形针体 + 白色品类小图标。锚点：底端中心（用于小程序 marker anchor y=1）。"""
from __future__ import annotations

import os
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'images', 'map-pins')
W, H = 52, 62
CX = W // 2
TIP_Y = H - 4


def hex_rgb(h: str) -> tuple[int, int, int]:
    h = h.lstrip('#')
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))


def draw_pin_base(dr: ImageDraw.ImageDraw, fill: tuple[int, int, int, int]) -> None:
    """圆头 + 三角针尾，白描边。"""
    white = (255, 255, 255, 255)
    shadow = (15, 23, 42, 70)
    # 阴影
    dr.polygon(
        [(CX - 2, TIP_Y + 2), (CX + 14, 40), (CX + 2, 40)],
        fill=shadow,
    )
    # 外轮廓白底
    dr.ellipse([8, 6, W - 8, 44], fill=white)
    dr.polygon([(CX, TIP_Y), (12, 40), (W - 12, 40)], fill=white)
    # 彩色主体
    dr.ellipse([10, 8, W - 10, 42], fill=fill)
    dr.polygon([(CX, TIP_Y - 2), (14, 40), (W - 14, 40)], fill=fill)
    dr.ellipse([10, 8, W - 10, 42], outline=white, width=2)
    dr.line([(14, 40), (CX, TIP_Y - 2), (W - 14, 40)], fill=white, width=2)


def icon_star(dr: ImageDraw.ImageDraw, cx: int, cy: int, r: int = 5) -> None:
    w = (255, 255, 255, 255)
    import math

    pts = []
    for i in range(10):
        ang = math.pi / 2 + i * math.pi / 5
        rad = r if i % 2 == 0 else r * 0.45
        pts.append((cx + rad * math.cos(ang), cy - rad * math.sin(ang)))
    dr.polygon(pts, fill=w)


def icon_mountain(dr: ImageDraw.ImageDraw, cx: int, cy: int) -> None:
    w = (255, 255, 255, 230)
    dr.polygon([(cx - 8, cy + 5), (cx - 3, cy - 4), (cx + 2, cy + 1), (cx + 8, cy + 5)], fill=w)


def icon_bed(dr: ImageDraw.ImageDraw, cx: int, cy: int) -> None:
    w = (255, 255, 255, 235)
    dr.rounded_rectangle([cx - 8, cy - 3, cx + 8, cy + 5], radius=2, fill=w)
    dr.rectangle([cx - 6, cy - 5, cx + 6, cy - 3], fill=w)


def icon_book(dr: ImageDraw.ImageDraw, cx: int, cy: int) -> None:
    w = (255, 255, 255, 235)
    dr.rectangle([cx - 7, cy - 4, cx - 1, cy + 5], fill=w)
    dr.rectangle([cx + 1, cy - 4, cx + 7, cy + 5], fill=w)
    dr.line([(cx, cy - 4), (cx, cy + 5)], fill=(220, 220, 220, 255), width=1)


def icon_utensils(dr: ImageDraw.ImageDraw, cx: int, cy: int) -> None:
    w = (255, 255, 255, 235)
    for ox in (-4, 0, 4):
        dr.line([(cx + ox, cy - 5), (cx + ox, cy + 5)], fill=w, width=2)
    dr.line([(cx - 5, cy + 2), (cx + 5, cy + 2)], fill=w, width=2)


def icon_bag(dr: ImageDraw.ImageDraw, cx: int, cy: int) -> None:
    w = (255, 255, 255, 235)
    dr.rounded_rectangle([cx - 7, cy - 1, cx + 7, cy + 6], radius=3, outline=w, width=2)
    dr.line([(cx - 4, cy - 1), (cx - 4, cy - 4), (cx + 4, cy - 4), (cx + 4, cy - 1)], fill=w, width=2)


def icon_columns(dr: ImageDraw.ImageDraw, cx: int, cy: int) -> None:
    w = (255, 255, 255, 235)
    for ox in (-6, 0, 6):
        dr.rectangle([cx + ox - 2, cy - 5, cx + ox + 2, cy + 5], outline=w, width=2)
    dr.line([(cx - 8, cy - 5), (cx + 8, cy - 5)], fill=w, width=2)


def icon_tree(dr: ImageDraw.ImageDraw, cx: int, cy: int) -> None:
    w = (255, 255, 255, 235)
    dr.ellipse([cx - 8, cy - 8, cx + 8, cy + 2], fill=w)
    dr.rectangle([cx - 2, cy + 0, cx + 2, cy + 7], fill=w)


def icon_note(dr: ImageDraw.ImageDraw, cx: int, cy: int) -> None:
    w = (255, 255, 255, 235)
    dr.ellipse([cx - 2, cy - 6, cx + 6, cy + 2], fill=w)
    dr.line([(cx - 2, cy + 2), (cx - 2, cy + 6)], fill=w, width=2)


SPECS: list[tuple[str, str, str]] = [
    ('pin-hot', '#e11d48', 'star'),
    ('pin-scenic', '#059669', 'mountain'),
    ('pin-hotel', '#4f46e5', 'bed'),
    ('pin-library', '#d97706', 'book'),
    ('pin-food', '#dc2626', 'food'),
    ('pin-shop', '#db2777', 'bag'),
    ('pin-museum', '#7c3aed', 'columns'),
    ('pin-park', '#16a34a', 'tree'),
    ('pin-show', '#0891b2', 'note'),
]


def main() -> None:
    os.makedirs(ROOT, exist_ok=True)
    icx, icy = CX, 24
    for name, col, kind in SPECS:
        img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        dr = ImageDraw.Draw(img)
        fill = hex_rgb(col) + (255,)
        draw_pin_base(dr, fill)
        if kind == 'star':
            icon_star(dr, icx, icy)
        elif kind == 'mountain':
            icon_mountain(dr, icx, icy)
        elif kind == 'bed':
            icon_bed(dr, icx, icy)
        elif kind == 'book':
            icon_book(dr, icx, icy)
        elif kind == 'food':
            icon_utensils(dr, icx, icy)
        elif kind == 'bag':
            icon_bag(dr, icx, icy)
        elif kind == 'columns':
            icon_columns(dr, icx, icy)
        elif kind == 'tree':
            icon_tree(dr, icx, icy)
        elif kind == 'note':
            icon_note(dr, icx, icy)
        path = os.path.join(ROOT, f'{name}.png')
        img.save(path, 'PNG')
        print(path)


if __name__ == '__main__':
    main()
