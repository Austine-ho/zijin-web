"""由 art/tex/ 的顏色貼圖推導法線貼圖（art/tex/n/<名>.jpg）：亮度當高度，Sobel 求梯度。
這是從既有貼圖算出來的凹凸資訊，畫面顏色仍完全來自原貼圖。用法：python3 tools/derive_maps.py"""
import numpy as np, glob, os
from PIL import Image, ImageFilter
ROOT = os.path.join(os.path.dirname(__file__), '..', 'art', 'tex')
# 每張圖的凹凸強度與模糊（小模糊保留細紋、大模糊抓大塊起伏）
STRENGTH = {'roof_yellow': 6, 'roof_green': 6, 'roof_grey': 6, 'ridge_tile': 5, 'brick_grey': 5, 'paving': 4, 'paving_brick': 5,
            'taihu_rock': 7, 'bark': 7, 'marble_carved': 6, 'dragon_ramp': 6, 'balustrade': 5, 'column_dragon': 5, 'dougong': 4,
            'pebble_mosaic': 6, 'dirt_path': 5, 'grass': 4, 'foliage_pine': 5, 'water': 3, 'wood_dark': 2.5, 'wall_red': 2, 'wall_yellow': 2,
            'marble': 1.2, 'gold_brick': 2, 'carpet': 2, 'lattice': 4, 'door_red': 3, 'bronze': 3, 'gold_leaf': 1.5, 'ceiling': 2.5, 'caisson': 3}
for f in sorted(glob.glob(os.path.join(ROOT, '*.jpg'))):
    name = os.path.splitext(os.path.basename(f))[0]
    if name not in STRENGTH: continue
    im = Image.open(f).convert('L').filter(ImageFilter.GaussianBlur(1.2))
    h = np.asarray(im, dtype=np.float32) / 255.0
    # 環繞取鄰點，讓法線圖也能無縫重複
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * 2 + (np.roll(np.roll(h, -1, 1), 1, 0) - np.roll(np.roll(h, 1, 1), 1, 0)) + (np.roll(np.roll(h, -1, 1), -1, 0) - np.roll(np.roll(h, 1, 1), -1, 0))
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * 2 + (np.roll(np.roll(h, -1, 0), 1, 1) - np.roll(np.roll(h, 1, 0), 1, 1)) + (np.roll(np.roll(h, -1, 0), -1, 1) - np.roll(np.roll(h, 1, 0), -1, 1))
    s = STRENGTH[name]
    n = np.dstack([-dx * s, dy * s, np.ones_like(h)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    Image.fromarray(((n * 0.5 + 0.5) * 255).astype(np.uint8)).save(os.path.join(ROOT, 'n', name + '.jpg'), quality=90)
    print('normal', name)
