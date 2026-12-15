#!/usr/bin/env python3
"""Radiance .hdr → 色調映射後的 JPG 等距長方形天空（three.js 天空背景用）。
用法：python3 hdr2jpg.py in.hdr out.jpg --width 2048 --exposure 1.0"""
import argparse, numpy as np
from PIL import Image

def read_hdr(path):
    f = open(path, 'rb'); data = f.read(); f.close()
    i = data.index(b'\n\n') + 2
    j = data.index(b'\n', i); res = data[i:j].split(); h, w = int(res[1]), int(res[3]); p = j + 1
    out = np.zeros((h, w, 4), np.uint8); buf = memoryview(data)
    for y in range(h):
        if buf[p] == 2 and buf[p + 1] == 2:
            p += 4
            for c in range(4):
                x = 0
                while x < w:
                    n = buf[p]; p += 1
                    if n > 128:
                        n -= 128; out[y, x:x + n, c] = buf[p]; p += 1
                    else:
                        out[y, x:x + n, c] = np.frombuffer(buf[p:p + n], np.uint8); p += n
                    x += n
        else:
            out[y] = np.frombuffer(buf[p:p + w * 4], np.uint8).reshape(w, 4); p += w * 4
    e = out[..., 3].astype(np.float32)
    scale = np.where(e > 0, np.ldexp(1.0, (e - 136).astype(np.int32)), 0)
    return out[..., :3].astype(np.float32) * scale[..., None]

ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('dst')
ap.add_argument('--width', type=int, default=2048); ap.add_argument('--exposure', type=float, default=1.0); ap.add_argument('--key', type=float, default=0)
a = ap.parse_args()
img = read_hdr(a.src)
if a.key:
    up = img[: img.shape[0] // 2].mean(-1); a.exposure *= a.key / max(np.median(up), 1e-6)
img = img * a.exposure
# ACES 近似
x = img; img = np.clip((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0, 1) ** (1 / 2.2)
im = Image.fromarray((img * 255).astype(np.uint8)).resize((a.width, a.width // 2), Image.LANCZOS)
im.save(a.dst, quality=86); print(a.dst, im.size)
