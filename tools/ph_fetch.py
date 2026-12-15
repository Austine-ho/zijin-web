"""下載 Poly Haven（CC0）材質與模型到 web/art/ph/。用法：python3 tools/ph_fetch.py
材質：每組 diffuse / nor_gl / arm（AO+粗糙+金屬）jpg；模型：glTF＋其貼圖。解析度 1k（手機友善）。"""
import json, os, urllib.request, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art', 'ph')
UA = {'User-Agent': 'web3d-asset-fetch/1.0'}
TEXTURES = ['red_plaster_weathered', 'yellow_plaster', 'large_grey_tiles', 'granite_tile', 'grey_roof_tiles', 'marble_01', 'dark_wood',
            'lacquered_cherry_wood', 'leafy_grass', 'withered_grass', 'forest_ground_04', 'gravel_floor', 'pebbles', 'worn_brick_wall',
            'stone_pavers', 'old_wood_floor']
MODELS = ['chinese_armchair', 'chinese_cabinet', 'chinese_chandelier', 'chinese_commode', 'chinese_console_table', 'chinese_screen_panels',
          'chinese_sofa', 'chinese_stool', 'chinese_tea_table', 'antique_ceramic_vase_01', 'ceramic_vase_01', 'ceramic_vase_04', 'tea_set_01',
          'brass_pot_01', 'ceramic_pot', 'potted_plant_01', 'planter_pot_clay', 'wooden_bucket_01', 'wooden_crate_01', 'wicker_basket_01',
          'shrub_01', 'shrub_02', 'shrub_04', 'fern_02', 'grass_medium_01', 'celandine_01', 'periwinkle_plant', 'boulder_01',
          'rock_moss_set_01', 'namaqualand_boulder_02', 'dead_tree_trunk', 'tree_stump_01', 'dry_branches_medium_01']
RES = '1k'

def get(url, path):
    if os.path.exists(path) and os.path.getsize(path) > 0: return
    os.makedirs(os.path.dirname(path), exist_ok=True)
    data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120).read()
    open(path, 'wb').write(data)

def files(aid):
    return json.loads(urllib.request.urlopen(urllib.request.Request(f'https://api.polyhaven.com/files/{aid}', headers=UA), timeout=60).read())

for t in TEXTURES:
    f = files(t)
    for key, name in [('Diffuse', 'diff'), ('nor_gl', 'nor'), ('arm', 'arm')]:
        if key not in f: print('  missing', t, key); continue
        get(f[key][RES]['jpg']['url'], f'{ROOT}/tex/{t}/{name}.jpg')
    print('tex', t)
for m in MODELS:
    g = files(m)['gltf'][RES]['gltf']
    get(g['url'], f'{ROOT}/models/{m}/{m}.gltf')
    for rel, inc in g.get('include', {}).items():
        get(inc['url'], f'{ROOT}/models/{m}/{rel}')
    print('model', m)
