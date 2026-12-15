#!/usr/bin/env python3
"""把 Gemini 交件（解壓後的資料夾）處理進 web/art/：
- tex/*.jpg、robe/*.jpg：重新壓縮（最長邊 1024）
- tex/screen_dragon：去白底 → PNG
- portrait/*.png：去白底、裁邊、高 768 → WebP（含透明）
- ui/icons_items.png（4×3）、ui/icons_hud.png（4×2）：切格子、去白底 → ui/items/<id>.webp、ui/hud/<id>.webp
- ui/frame_dialog.png：去白底 → PNG；其他 ui jpg 重新壓縮
用法：python3 tools/art.py <解壓資料夾> [--out web/art]
"""
import argparse, os, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ITEMS = ['jade_token', 'bronze_key', 'medicine', 'edict', 'food_box', 'sword', 'letter', 'lantern', 'incense', 'ginseng', 'silver', 'painting']
HUD = ['meditate', 'map', 'bag', 'quest', 'jump', 'act', 'attack', 'settings']


def cutout(im, thr=236, feather=1.2):
    """從邊框往內 flood fill 接近白色的區域 → 透明。主體內部的白色不會被挖掉。"""
    im = im.convert('RGBA'); a = np.asarray(im).astype(np.int16)
    white = (a[..., :3].min(-1) >= thr).astype(np.uint8) * 255
    m = Image.fromarray(white, 'L').copy(); h, w = white.shape
    seeds = [(x, 0) for x in range(0, w, 8)] + [(x, h - 1) for x in range(0, w, 8)] + [(0, y) for y in range(0, h, 8)] + [(w - 1, y) for y in range(0, h, 8)]
    for s in seeds:
        if m.getpixel(s) == 255: ImageDraw.floodfill(m, s, 128)
    bg = (np.asarray(m) == 128)
    alpha = np.where(bg, 0, 255).astype(np.uint8)
    al = Image.fromarray(alpha, 'L').filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(feather))
    im.putalpha(al)
    return im


def crop_alpha(im, pad=8):
    bb = im.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()
    if not bb: return im
    x0, y0, x1, y1 = bb
    return im.crop((max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad), min(im.height, y1 + pad)))


def _runs(v, min_gap=6):
    """一維投影 → 連續非空白區段 [(a, b)]"""
    out, on, start, gap = [], False, 0, 0
    for i, x in enumerate(v):
        if x and not on: on, start = True, i
        if not x and on:
            gap += 1
            if gap >= min_gap: out.append((start, i - gap + 1)); on, gap = False, 0
        elif x: gap = 0
    if on: out.append((start, len(v)))
    return out


def find_cells(sheet, rows, cols):
    """在白底格子圖裡找出每個圖示的範圍（先切列，再在每列切欄）；找不齊就退回平均切格。"""
    ink = np.asarray(sheet).min(-1) < 225
    bands = sorted(_runs(ink.any(1), 12), key=lambda r: r[1] - r[0], reverse=True)[:rows]
    bands.sort()
    boxes = []
    for (y0, y1) in bands:
        segs = sorted(_runs(ink[y0:y1].any(0), 12), key=lambda r: r[1] - r[0], reverse=True)[:cols]
        segs.sort()
        boxes += [(a, y0, b, y1) for a, b in segs]
    if len(boxes) != rows * cols:
        cw, ch = sheet.width / cols, sheet.height / rows
        boxes = [(round(c * cw), round(r * ch), round((c + 1) * cw), round((r + 1) * ch)) for r in range(rows) for c in range(cols)]
        print('  格子偵測失敗，改用平均切格', len(boxes))
    return boxes


def fit(im, max_side):
    s = max_side / max(im.size)
    return im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS) if s < 1 else im


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('--out', default=str(Path(__file__).resolve().parent.parent / 'art'))
    a = ap.parse_args(); src, out = Path(a.src), Path(a.out)
    n = 0
    for sub in ['tex', 'robe']:
        (out / sub).mkdir(parents=True, exist_ok=True)
        for f in sorted((src / sub).glob('*.*')):
            im = Image.open(f)
            if f.stem == 'screen_dragon':
                crop_alpha(cutout(im)).save(out / sub / 'screen_dragon.png', optimize=True); n += 1; continue
            fit(im.convert('RGB'), 1024).save(out / sub / (f.stem + '.jpg'), quality=82, optimize=True, progressive=True); n += 1
    (out / 'portrait').mkdir(parents=True, exist_ok=True)
    for f in sorted((src / 'portrait').glob('*.png')):
        im = crop_alpha(cutout(Image.open(f)))
        im = im.resize((round(im.width * 768 / im.height), 768), Image.LANCZOS) if im.height > 768 else im
        im.save(out / 'portrait' / (f.stem + '.webp'), quality=84, method=6); n += 1
    ui = src / 'ui'; (out / 'ui' / 'items').mkdir(parents=True, exist_ok=True); (out / 'ui' / 'hud').mkdir(parents=True, exist_ok=True)
    for f in sorted(ui.glob('*.jpg')):
        fit(Image.open(f).convert('RGB'), 1920).save(out / 'ui' / f.name, quality=80, optimize=True, progressive=True); n += 1
    fr = crop_alpha(cutout(Image.open(ui / 'frame_dialog.png')), 0)
    fit(fr, 1200).save(out / 'ui' / 'frame_dialog.png', optimize=True); n += 1
    for name, cols, rows, ids, size in [('icons_items.png', 4, 3, ITEMS, 256), ('icons_hud.png', 4, 2, HUD, 192)]:
        sheet = Image.open(ui / name).convert('RGB')
        folder = 'items' if 'items' in name else 'hud'
        boxes = find_cells(sheet, rows, cols)
        for i, id_ in enumerate(ids):
            x0, y0, x1, y1 = boxes[i]
            cell = sheet.crop((max(0, x0 - 6), max(0, y0 - 6), min(sheet.width, x1 + 6), min(sheet.height, y1 + 6)))
            im = crop_alpha(cutout(cell), 4)
            side = max(im.size); sq = Image.new('RGBA', (side, side)); sq.paste(im, ((side - im.width) // 2, (side - im.height) // 2))
            sq.resize((size, size), Image.LANCZOS).save(out / 'ui' / folder / f'{id_}.webp', quality=88, method=6); n += 1
    print(f'處理完成 {n} 個檔案 → {out}')


if __name__ == '__main__':
    main()
