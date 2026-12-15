#!/usr/bin/env python3
"""Quaternius Universal Animation Library（CC0）glTF → web/art/chars/mannequin.glb

只保留遊戲用到的動作與網格屬性，讓手機下載小一點：
- 網格：保留 POSITION / NORMAL / JOINTS_0 / WEIGHTS_0（UV 由 npc.js 依身形重算）
- 動作：只留 KEEP 裡的；丟掉縮放軌；位移軌只留 root 與 DEF-hips；root 的水平位移歸零（原地動作）
用法：python3 -I tools/chars.py <AnimationLibrary_Godot_Standard.gltf> art/chars/mannequin.glb
"""
import json, struct, sys, os

KEEP = ['Idle_Loop', 'Idle_Talking_Loop', 'Walk_Loop', 'Walk_Formal_Loop', 'Jog_Fwd_Loop', 'Sprint_Loop',
        'Sword_Attack', 'Sword_Idle', 'Punch_Jab', 'Sitting_Idle_Loop', 'Sitting_Talking_Loop', 'Fixing_Kneeling',
        'Crouch_Idle_Loop', 'Push_Loop', 'Interact', 'Hit_Chest', 'Death01', 'Jump_Start', 'Jump_Loop', 'Jump_Land',
        'Spell_Simple_Idle_Loop', 'PickUp_Table']
TRANS_OK = {'root', 'DEF-hips'}

src, dst = sys.argv[1], sys.argv[2]
d = json.load(open(src))
binp = os.path.join(os.path.dirname(src), d['buffers'][0]['uri'])
B = open(binp, 'rb').read()
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
FMT = {5126: 'f', 5121: 'B', 5123: 'H', 5125: 'I'}


def read(ai):
    a = d['accessors'][ai]; bv = d['bufferViews'][a['bufferView']]
    n = NC[a['type']]; f = FMT[a['componentType']]; sz = struct.calcsize(f)
    st = bv.get('byteStride', sz * n); o = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    return [list(struct.unpack_from('<' + f * n, B, o + i * st)) for i in range(a['count'])]


out = bytearray(); views = []; accs = []


def put(vals, a_src, minmax=False, target=None):
    a = d['accessors'][a_src]
    f = FMT[a['componentType']]; n = NC[a['type']]
    while len(out) % 4: out.append(0)
    off = len(out)
    for v in vals: out.extend(struct.pack('<' + f * n, *v))
    bv = {'buffer': 0, 'byteOffset': off, 'byteLength': len(out) - off}
    if target: bv['target'] = target
    views.append(bv)
    na = {'bufferView': len(views) - 1, 'componentType': a['componentType'], 'count': len(vals), 'type': a['type']}
    if a.get('normalized'): na['normalized'] = True
    if minmax:
        na['min'] = [min(v[k] for v in vals) for k in range(n)]
        na['max'] = [max(v[k] for v in vals) for k in range(n)]
    accs.append(na)
    return len(accs) - 1


# 網格
mesh = d['meshes'][0]; prims = []
for p in mesh['primitives']:
    at = {}
    for k in ('POSITION', 'NORMAL', 'JOINTS_0', 'WEIGHTS_0'):
        at[k] = put(read(p['attributes'][k]), p['attributes'][k], minmax=(k == 'POSITION'), target=34962)
    idx = put(read(p['indices']), p['indices'], target=34963)
    prims.append({'attributes': at, 'indices': idx, 'material': p.get('material', 0)})
mesh = {'name': mesh['name'], 'primitives': prims}

# 骨架
skin = d['skins'][0]
skin = {'joints': skin['joints'], 'inverseBindMatrices': put(read(skin['inverseBindMatrices']), skin['inverseBindMatrices']),
        **({'skeleton': skin['skeleton']} if 'skeleton' in skin else {})}

# 動作
anims = []
for an in d['animations']:
    if an['name'] not in KEEP: continue
    chans, samps, cache = [], [], {}
    for c in an['channels']:
        node = d['nodes'][c['target']['node']]['name']; path = c['target']['path']
        if path == 'scale' or (path == 'translation' and node not in TRANS_OK): continue
        s = an['samplers'][c['sampler']]
        if s['input'] not in cache: cache[s['input']] = put(read(s['input']), s['input'], minmax=True)
        vals = read(s['output'])
        if path == 'translation' and node == 'root': vals = [[0, v[1], 0] for v in vals]
        samps.append({'input': cache[s['input']], 'output': put(vals, s['output']), 'interpolation': s.get('interpolation', 'LINEAR')})
        chans.append({'sampler': len(samps) - 1, 'target': c['target']})
    anims.append({'name': an['name'], 'channels': chans, 'samplers': samps})
missing = set(KEEP) - {a['name'] for a in anims}
if missing: sys.exit(f'缺少動作：{missing}')

g = {'asset': {'version': '2.0', 'generator': 'zijin tools/chars.py', 'copyright': 'Quaternius (CC0 1.0)'},
     'scene': 0, 'scenes': d['scenes'], 'nodes': d['nodes'], 'meshes': [mesh], 'skins': [skin],
     'materials': [{'name': m['name'], 'pbrMetallicRoughness': m['pbrMetallicRoughness']} for m in d['materials']],
     'animations': anims, 'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': len(out)}]}
js = json.dumps(g, separators=(',', ':')).encode()
while len(js) % 4: js += b' '
while len(out) % 4: out.append(0)
total = 12 + 8 + len(js) + 8 + len(out)
with open(dst, 'wb') as f:
    f.write(struct.pack('<III', 0x46546C67, 2, total))
    f.write(struct.pack('<II', len(js), 0x4E4F534A)); f.write(js)
    f.write(struct.pack('<II', len(out), 0x004E4942)); f.write(out)
print(f'{dst}: {total / 1024:.0f} KB, {len(anims)} 段動作')
