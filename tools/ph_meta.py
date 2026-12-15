"""由 art/ph/models/*/*.gltf 算出每個模型（整組＋各子物件）的尺寸，寫成 src/ph_meta.js（碰撞體用，免得等模型載完）。"""
import json, os, glob
import numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def mat(n):
    if 'matrix' in n: return np.array(n['matrix']).reshape(4, 4).T
    t = n.get('translation', [0, 0, 0]); r = n.get('rotation', [0, 0, 0, 1]); s = n.get('scale', [1, 1, 1])
    x, y, z, w = r
    R = np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
    M = np.eye(4); M[:3, :3] = R * np.array(s); M[:3, 3] = t; return M
out = {}
for f in sorted(glob.glob(os.path.join(ROOT, 'art/ph/models/*/*.gltf'))):
    g = json.load(open(f)); mid = os.path.basename(os.path.dirname(f))
    parts = {}
    def walk(i, P):
        n = g['nodes'][i]; M = P @ mat(n)
        if 'mesh' in n:
            lo, hi = np.full(3, 1e9), np.full(3, -1e9)
            for p in g['meshes'][n['mesh']]['primitives']:
                a = g['accessors'][p['attributes']['POSITION']]
                for c in np.array(np.meshgrid(*zip(a['min'], a['max']))).T.reshape(-1, 3):
                    w = (M @ np.append(c, 1))[:3]; lo = np.minimum(lo, w); hi = np.maximum(hi, w)
            parts[n.get('name', str(i))] = [round(v, 3) for v in list(lo) + list(hi)]
        for c in n.get('children', []): walk(c, M)
    for r in g['scenes'][g.get('scene', 0)]['nodes']: walk(r, np.eye(4))
    allb = np.array(list(parts.values())); box = list(allb[:, :3].min(0)) + list(allb[:, 3:].max(0))
    out[mid] = {'box': [round(float(v), 3) for v in box], 'parts': parts}
open(os.path.join(ROOT, 'src/ph_meta.js'), 'w').write('// 由 tools/ph_meta.py 產生：Poly Haven 模型的範圍 [minX,minY,minZ,maxX,maxY,maxZ]（公尺）\nexport const PH_META = ' + json.dumps(out, ensure_ascii=False) + ';\n')
for k, v in out.items(): b = v['box']; print(f"{k:26s} size {b[3]-b[0]:.2f} x {b[4]-b[1]:.2f} x {b[5]-b[2]:.2f}  parts {len(v['parts'])}")
