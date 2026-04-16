# -*- coding: utf-8 -*-
"""已弃用：根目录「开发文档.md」现为短入口，不再包含可切分的全文。
   若需重新切片，请将完整 Markdown 存为临时文件并修改下方 src 路径。"""
import pathlib

root = pathlib.Path(__file__).resolve().parents[1]
src = root / "开发文档.md"
text = src.read_text(encoding="utf-8")
lines = text.splitlines()
out = root / "docs"
out.mkdir(exist_ok=True)


def slice_lines(start: int, end: int) -> str:
    # 1-based inclusive
    return "\n".join(lines[start - 1 : end]) + "\n"


slices = [
    ("01-系统架构与技术选型.md", 7, 18),
    ("02-功能模块划分.md", 20, 63),
    ("03-数据库设计-核心表.md", 65, 227),
    ("04-接口设计-用户侧已实现.md", 229, 463),
    ("05-小程序页面设计.md", 465, 534),
    ("06-后端结构与关键业务逻辑.md", 536, 594),
    ("07-管理端设计.md", 597, 851),
    ("08-对标升级-数据模型与迁移.md", 854, 1113),
]

for name, a, b in slices:
    (out / name).write_text(slice_lines(a, b), encoding="utf-8")

print("OK", len(slices), "files")
