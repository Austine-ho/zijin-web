#!/usr/bin/env python3
"""手機版貼圖：art/tex、art/ph、art/robe 的每張 jpg 縮成一半解析度，存到 art/m/<同路徑>（原檔不動）。

遊戲在 ?q=mid / low（手機預設）時，main.js 的 LoadingManager 會把這些路徑改指到 art/m/。
新增或更換貼圖後重跑：python3 tools/mobile_tex.py   （已是最新的檔案會略過）
"""
import os, sys
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art')
SRC = ['tex', 'ph', 'robe']
OUT = os.path.join(ROOT, 'm')
before = after = n = 0
for sub in SRC:
    for dp, _, fs in os.walk(os.path.join(ROOT, sub)):
        for f in fs:
            if not f.lower().endswith('.jpg'): continue
            src = os.path.join(dp, f)
            dst = os.path.join(OUT, os.path.relpath(src, ROOT))
            before += os.path.getsize(src)
            if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src):
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                im = Image.open(src)
                w, h = im.size
                s = 0.5 if max(w, h) > 256 else 1
                im = im.convert('RGB').resize((max(64, int(w * s)), max(64, int(h * s))), Image.LANCZOS)
                im.save(dst, 'JPEG', quality=80, optimize=True, progressive=True)
                n += 1
            after += os.path.getsize(dst)
print(f'產生 {n} 張；原檔 {before / 1048576:.1f} MB → 手機版 {after / 1048576:.1f} MB')
