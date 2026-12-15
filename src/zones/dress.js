// 佈景：每個場景蓋好後再擺上花木、盆景、陳設。座標都是世界座標，已避開路網、傳送點與機關。
import * as THREE from 'three';
import { wall, tree, rockery, vat, pavilion, flowerBed, lanternPost, hangingLantern } from '../palace.js';
import { cylGeo } from '../builder.js';
import { incenseBurner } from '../rooms.js';
import { waterMesh } from '../materials.js';
import {
  pottedPlant, bonsaiStand, blossomTree, willowTree, bambooGrove, hedge, stoneLantern, stoneTable, bronzeCrane, weaponRack, cart,
  barrels, crates, lotus, bench, gardenPatch, potRow, foldingScreen, roundTable, armchair, sideTable, curioShelf, hangingScroll,
  floorLamp, rug, kang, bookcase, drapes, partition, flowerStand, vase, lanternRow, chairSet,
} from '../deco.js';

const pair = (fn) => { fn(-1); fn(1); };
function pond(b, data, x, z, w, d) {
  for (const [px, pz, sx, sz] of [[0, -d / 2 - 0.3, w + 1.2, 0.6], [0, d / 2 + 0.3, w + 1.2, 0.6], [-w / 2 - 0.3, 0, 0.6, d], [w / 2 + 0.3, 0, 0.6, d]])
    b.box([x + px, 0.3, z + pz], [sx, 0.6, sz], 'marble');
  b.place(waterMesh(w, d), [x, 0.4, z]);
  data.hazards.push({ box: b.zone([x, 0.2, z], [w, 0.6, d]), kind: 'water' });
  lotus(b, x, z, w, d, Math.round(w * d / 8), x * 7 + z);
}
/** 枯樹（冷宮用）：ez-tree 光禿樹＋Poly Haven 倒木、樹樁 */
function deadTree(b, x, z, s = 1, seed = 1) {
  b.plant('dead', x, 0, z, s, seed);
  if (seed % 2) b.prop('dead_tree_trunk', x + 2.2, 0, z + 1, seed * 47, 1.2 * s);
  else b.prop('tree_stump_01', x + 1.8, 0, z - 1.2, seed * 31, 0.8 * s, { box: [1.2, 0.5, 1.2] });
}
/** 雜草叢（Poly Haven 野草＋枯枝） */
function weeds(b, x, z, n = 6, seed = 1) {
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + seed, r = 0.6 + (i % 3) * 0.7;
    const parts = ['small_a', 'large_b', 'mid_b', 'tall_b', 'tall_a', 'tall_c'];
    b.prop('grass_medium_01', x + Math.cos(a) * r, 0, z + Math.sin(a) * r, a * 57, 1.4, { part: `grass_medium_01_${parts[(seed + i) % parts.length]}_LOD0` });
  }
  b.prop('dry_branches_medium_01', x + 0.5, 0, z - 0.4, seed * 61, 1.2, { part: `dry_branches_medium_01_${'abc'[seed % 3]}` });
}

export const DRESS = {
  '01_Zone_Wumen'(b) {
    // 午門外：御道兩側盆松、銅鶴
    potRow(b, -20, 58, -20, 92, 7, ['pine', 'flower']); potRow(b, 20, 58, 20, 92, 7, ['pine', 'flower']);
    pair(s => { bronzeCrane(b, s * 24, 56, s > 0 ? -90 : 90); stoneLantern(b, s * 14, 92); });
    // 金水河兩岸石燈
    for (const x of [-60, -40, 40, 60]) { stoneLantern(b, x, 9); stoneLantern(b, x, -9); }
    // 演武台兵器架、旗下鼓、車
    weaponRack(b, -45, 14, 90); weaponRack(b, -45, 20, 90); barrels(b, -21, 12, 3, 4);
    cart(b, 58, 22, 30); barrels(b, 64, 20, 5, 2); crates(b, 52, 25, 4, 7);
    // 太和門前：銅鶴、盆景
    pair(s => { bronzeCrane(b, s * 24, -63, 0); bonsaiStand(b, s * 30, -66); bonsaiStand(b, s * 36, -66, 'blossom'); });
    // 朝房前盆花、兩側小花園
    pair(s => {
      potRow(b, s * 42, -52, s * 42, -18, 8, ['flower', 'pine', 'blossom']);
      gardenPatch(b, s * 70, -72, 9, 12, { seed: 11 + s, style: 'pine' });
      gardenPatch(b, s * 70, -18, 9, 10, { seed: 21 + s, style: s < 0 ? 'blossom' : 'maple' });
      stoneLantern(b, s * 30, -14); stoneLantern(b, s * 30, -34); stoneLantern(b, s * 30, -54);
    });
    gardenPatch(b, -66, 19, 12, 9, { seed: 5, style: 'bamboo' });
  },

  '02_Zone_ThreeHalls'(b) {
    // 三台兩側古柏林、竹叢
    pair(s => {
      gardenPatch(b, s * 58, -30, 14, 16, { seed: 31 + s, style: 'pine' });
      gardenPatch(b, s * 58, -66, 14, 16, { seed: 41 + s, style: 'pine' });
      for (const z of [-48, -84]) { tree(b, s * 52, 0, z, 1.1); tree(b, s * 64, 0, z, 0.95); }
      bronzeCrane(b, s * 16, -6, 0); stoneLantern(b, s * 24, -6);
      potRow(b, s * 34, 18, s * 34, 88, 9, ['pine', 'flower']);
      for (const z of [25, 45, 65, 85]) stoneLantern(b, s * 48, z);
      gardenPatch(b, s * 60, 88, 12, 8, { seed: 51 + s, style: s < 0 ? 'blossom' : 'maple' });
      gardenPatch(b, s * 60, 8, 12, 8, { seed: 61 + s, style: 'pine' });
    });
    gardenPatch(b, -58, -100, 12, 12, { seed: 71, style: 'bamboo' });
  },

  '03_Zone_WenhuaWuying'(b, data) {
    // 文淵閣前方池（仿實景）＋垂柳
    pond(b, data, 48, -18, 14, 5);
    pair(s => {
      willowTree(b, s * 25, -11.5, 0.9); willowTree(b, s * 68, -11.5, 0.9); willowTree(b, s * 25, 3, 0.85); willowTree(b, s * 70, 3, 0.85);
      gardenPatch(b, s * 26, -46, 8, 5, { seed: 81 + s, style: s < 0 ? 'bamboo' : 'blossom' });
      stoneLantern(b, s * 6, -28); stoneLantern(b, s * 6, -14);
    });
    // 兩院內：盆景、石桌、花台
    for (const cx of [-48, 48]) {
      pair(s => { bonsaiStand(b, cx + s * 6, 18, s < 0 ? 'pine' : 'blossom'); gardenPatch(b, cx + s * 13, 13, 6, 5, { seed: cx + s, style: 'blossom' }); });
      potRow(b, cx - 8, 9.5, cx - 3, 9.5, 3, 'flower', 0.7); potRow(b, cx + 3, 9.5, cx + 8, 9.5, 3, 'flower', 0.7);
    }
    // 如意館前：畫童晾畫架、石桌
    stoneTable(b, -38, -22); bambooGrove(b, -62, -24, { w: 6, d: 2.5, seed: 9 });
    potRow(b, 36, -26, 36, -12, 3, 'pine'); potRow(b, 60, -26, 60, -12, 3, 'pine');
  },

  '04_Zone_Qianqingmen'(b) {
    pair(s => {
      gardenPatch(b, s * 60, 52, 10, 9, { seed: 91 + s, style: 'pine' });
      gardenPatch(b, s * 60, 15, 10, 7, { seed: 101 + s, style: s < 0 ? 'bamboo' : 'blossom' });
      potRow(b, s * 14, 30, s * 14, 52, 5, ['pine', 'flower']);
      // 乾清宮院：銅鶴、石燈、盆景、花台
      bronzeCrane(b, s * 10, -24, 0); stoneLantern(b, s * 16, -12); bonsaiStand(b, s * 22, -8); bonsaiStand(b, s * 22, -18, 'blossom');
      gardenPatch(b, s * 32, -35, 7, 10, { seed: 111 + s, style: 'blossom' });
      potRow(b, s * 36, -8, s * 36, -26, 4, 'flower');
    });
    // 軍機處前的長凳（章京們候傳）
    bench(b, -50, 12, 90); bench(b, -38, 12, 90); bench(b, 50, 12, 90);
  },

  '05_Zone_Yangxin'(b) {
    // 外圍宮牆（補齊）
    wall(b, -60, -55, 60, -55, { h: 7 }); wall(b, -60, -55, -60, 54, { h: 7 }); wall(b, 60, -55, 60, 34, { h: 7 });
    // 院外東西花園
    gardenPatch(b, -50, -30, 12, 16, { seed: 121, style: 'bamboo' }); gardenPatch(b, -50, 0, 12, 12, { seed: 122, style: 'pine' });
    gardenPatch(b, 50, -30, 12, 16, { seed: 123, style: 'blossom' }); gardenPatch(b, 50, 4, 12, 10, { seed: 124, style: 'maple' });
    pair(s => { stoneLantern(b, s * 50, -12); stoneLantern(b, s * 50, 18); });
    // 院內：花台、盆景、盆花
    gardenPatch(b, 20, 14, 8, 6, { seed: 125, style: 'blossom' });
    gardenPatch(b, -27, 22, 7, 5, { seed: 126, style: 'pine' }); gardenPatch(b, 27, 26, 7, 4, { seed: 127, style: 'maple' });
    pair(s => { vat(b, s * 9, 0, 20); stoneLantern(b, s * 4.5, 12); stoneLantern(b, s * 4.5, 22); bonsaiStand(b, s * 30, 6, 'blossom'); bonsaiStand(b, s * 30, -6); });
    pair(s => { bonsaiStand(b, s * 6, -3); potRow(b, s * 6, 26, s * 22, 26, 5, ['flower', 'pine']); bronzeCrane(b, s * 14, -4, 0); });
    // 長街：盆景、太監的推車
    potRow(b, -50, 37, -10, 37, 7, ['pine', 'flower']); cart(b, 30, 38, 90, 'goods'); barrels(b, 22, 38, 2);
  },

  '06_Zone_SixPalaces'(b) {
    // 長街盆花
    for (const z of [-40, -28, -8, 8, 28, 40]) pair(s => pottedPlant(b, s * 4.8, z, { s: 0.8, kind: z % 2 ? "flower" : "pine" }));
    // 四宮之間的花帶
    gardenPatch(b, -32, 0, 18, 5.5, { seed: 131, style: 'blossom' }); gardenPatch(b, 32, 0, 18, 5.5, { seed: 132, style: 'bamboo' });
    // 各宮院內（院落座標：南 = 宮門）
    for (const [x, z, rot] of [[-32, 32, 90], [-32, -32, 90], [32, 32, -90], [32, -32, -90]]) {
      b.push(x, 0, z, rot);
      pair(s => { bonsaiStand(b, s * 4, -3, s < 0 ? 'pine' : 'blossom'); potRow(b, s * 5, 17, s * 12, 17, 3, 'flower', 0.7); stoneLantern(b, s * 8, 13); });
      stoneTable(b, -10, 0); blossomTree(b, 10, 1, 0.8, x * z > 0 ? 'blossom' : 'maple', x + z);
      b.pop();
    }
  },

  '07_Zone_Cining'(b) {
    lotus(b, 0, 42, 21, 11, 24, 7);
    pair(s => {
      willowTree(b, s * 14, 35, 0.9); willowTree(b, s * 14, 50, 0.85);
      blossomTree(b, s * 26, 30, 1, s < 0 ? 'blossom' : 'maple', 7 + s);
      stoneLantern(b, s * 7, 18); stoneLantern(b, s * 7, 31);
      bonsaiStand(b, s * 8, -30); gardenPatch(b, s * 22, -34, 8, 6, { seed: 141 + s, style: 'blossom' });
      potRow(b, s * 12, -18, s * 30, -18, 5, ['flower', 'pine']);
    });
    bambooGrove(b, -38, 64, { w: 8, d: 3, seed: 11 }); bambooGrove(b, 38, 64, { w: 8, d: 3, seed: 12 });
    stoneTable(b, 26, 56); stoneTable(b, -28, 50);
    pavilion(b, -36, 0, 22, { size: 4, h: 3, roofMat: 'roofGreen' });
  },

  '08_Zone_ImperialGarden'(b) {
    lotus(b, 32, 30, 15, 9, 18, 3);
    blossomTree(b, -25, 8, 1.1, 'blossom', 1); blossomTree(b, 24, 8, 1.1, 'blossom', 2);
    blossomTree(b, -12, -16, 1, 'maple', 3); blossomTree(b, 14, -14, 1, 'maple', 4);
    willowTree(b, 22, 40, 0.9); willowTree(b, 44, 24, 0.85);
    stoneTable(b, -48, 6); stoneTable(b, 50, 4);
    bambooGrove(b, -60, -30, { w: 6, d: 3, seed: 21 }); bambooGrove(b, 63, -20, { w: 3, d: 6, seed: 22 });
    pair(s => {
      stoneLantern(b, s * 8, 24); bonsaiStand(b, s * 10, 16, s < 0 ? 'pine' : 'blossom'); bonsaiStand(b, s * 14, 16);
      for (const z of [-20, -12]) stoneLantern(b, s * 40, z);
      potRow(b, s * 6, -28, s * 30, -28, 6, ['flower', 'blossom', 'pine']);
      bench(b, s * 45, 34.5, 0);
    });
    hedge(b, -64, 46, -30, 46); hedge(b, 30, 46, 64, 46);
  },

  '09_Zone_Neiwufu'(b) {
    // 內務府院：庫房貨箱、推車
    crates(b, -50, 10, 6, 3); crates(b, -28, -14, 4, 5); cart(b, -20, 12, 0, 'goods'); barrels(b, -16, 4, 3, 7);
    // 御膳房院：水缸、木桶、菜擔
    barrels(b, 24, -12, 5, 9); barrels(b, 40, -12, 4, 10); vat(b, 42, 0, -4); vat(b, 46, 0, -4); crates(b, 26, 17, 3, 8);
    potRow(b, 18.5, -2, 18.5, 2, 2, 'flower', 0.7);
    // 南面街：推車、盆景、小花台
    cart(b, 20, 34, 90); cart(b, -22, 36, -80, 'goods');
    pair(s => { gardenPatch(b, s * 44, 40, 10, 6, { seed: 151 + s, style: 'pine' }); potRow(b, s * 6, 22, s * 26, 22, 5, ['pine', 'flower']); });
  },

  '10_Zone_Taiyiyuan'(b) {
    wall(b, -45, -45, 45, -45, { h: 7 }); wall(b, -45, -45, -45, 45, { h: 7 }); wall(b, 45, -45, 45, 45, { h: 7 });
    // 藥圃旁曬藥架（木架＋竹匾）
    pair(s => {
      for (const z of [-14, -20]) { b.box([s * 22, 0.9, z], [3, 0.08, 1.2], 'wood'); b.add(cylGeo(0.55, 0.55, 0.06, 12), 'bamboo', [s * 21.2, 0.98, z]); b.add(cylGeo(0.55, 0.55, 0.06, 12), 'bamboo', [s * 22.8, 0.98, z]); b.box([s * 22, 0.45, z], [2.8, 0.9, 0.1], 'wood', { collide: false }); }
      potRow(b, s * 6, 22, s * 16, 22, 4, ['flower', 'pine'], 0.7);
      gardenPatch(b, s * 20, 39, 9, 5, { seed: 161 + s, style: s < 0 ? 'bamboo' : 'pine' });
    });
    barrels(b, -30, 18, 3, 3); vat(b, 30, 0, 20); stoneTable(b, 22, -4);
  },

  '11_Zone_Shenwumen'(b) {
    wall(b, -75, -50, -75, 46, { h: 7 }); wall(b, 75, -50, 75, 46, { h: 7 });
    pair(s => {
      weaponRack(b, s * 18, -19, 0); barrels(b, s * 26, -19, 3, 5);
      for (const z of [4, 18, 32]) stoneLantern(b, s * 10, z);
      gardenPatch(b, s * 62, -2, 12, 9, { seed: 171 + s, style: 'pine' });
      for (const x of [32, 46]) tree(b, s * x, 0, 40, 0.9);
    });
    cart(b, -26, -8, 70, 'goods'); cart(b, 24, 0, -100); crates(b, -60, 22, 4, 9);
    gardenPatch(b, -42, 32, 12, 5, { seed: 181, style: 'blossom' });
  },

  '12_Zone_ColdPalace'(b) {
    b.box([-18, 0.046, -14], [47.6, 0.012, 41.6], 'withered', { collide: false });   // 荒院枯草地
    wall(b, -50, -45, 50, -45, { h: 7, roofMat: 'roofGrey' }); wall(b, -50, -45, -50, 45, { h: 7, roofMat: 'roofGrey' }); wall(b, 50, -45, 50, 45, { h: 7, roofMat: 'roofGrey' });
    // 冷宮荒院：枯樹、雜草、破石桌、塌了的花台
    deadTree(b, -28, -18, 1, 3); deadTree(b, -2, -8, 0.9, 5); deadTree(b, 20, 30, 1.1, 7); deadTree(b, -40, 30, 1, 9);
    for (const [x, z, k] of [[-30, -6, 1], [-8, -20, 2], [-36, -24, 3], [-20, 2, 4], [10, 26, 5], [-30, 36, 6], [36, 26, 7], [40, -30, 8]]) weeds(b, x, z, 7, k);
    stoneTable(b, -26, -6); rockery(b, -36, 0, -10, 0.7, 4);
    b.box([2, 0.2, -14], [5, 0.4, 3], 'marble', { rot: [0, 12, 0] }); weeds(b, 2, -14, 5, 9);
    // 辛者庫：水缸、木桶、柴堆、推車
    vat(b, 20, 0, -2); vat(b, 40, 0, -2); barrels(b, 44, 6, 4, 6); crates(b, 14, 16, 4, 2); cart(b, 30, 24, 15, 'goods');
    for (let i = 0; i < 6; i++) b.add(cylGeo(0.15, 0.15, 2.2, 6), 'bark', [44 + (i % 3) * 0.35, 0.18 + Math.floor(i / 3) * 0.3, 14], [0, 0, 90]);
  },

  // ═══════════ 室內 ═══════════
  Room_TaiheHall(b) {
    for (const sd of [-1, 1]) for (const z of [-8, -2, 10]) chairSet(b, sd * 21, z, sd * -90);
    for (const s of [-1, 1]) for (const z of [-6, 4]) b.prop('chinese_chandelier', s * 14, 9, z, 0, 2);
    rug(b, 0, 5, 6, 15);
    pair(s => {
      for (const z of [0, 7]) floorLamp(b, s * 10.5, z);
      floorLamp(b, s * 5.5, -11.5);
      bronzeCrane(b, s * 5.6, -5.2, 0); vase(b, s * 9.6, 0, -13, 2.2, 'porcelain');
      sideTable(b, s * 25.4, -6, s * -90, 3.2, ['vase', 'censer', 'vase']); sideTable(b, s * 25.4, 4, s * -90, 3.2, ['bonsai', 'vase', 'bonsai']);
      drapes(b, s * 6.2, -12.4, 0, 2.4, 5.6);
      for (const z of [-3, 3, 9]) floorLamp(b, s * 3.8, z);
      incenseBurner(b, s * 8, -7); incenseBurner(b, s * 8, 1);
      curioShelf(b, s * 25.6, -14, s * -90, 3, 3.2, 13 + s); curioShelf(b, s * 25.6, 12, s * -90, 3, 3.2, 17 + s);
      for (const z of [-10, 0, 10]) hangingScroll(b, s * 25.9, 5, z + 5, s * -90, 1.2, 3);
      vase(b, s * 14, 0, -12, 2, 'celadon'); vase(b, s * 14, 0, 12, 2, 'porcelain');
    });
  },

  Room_Yangxin(b) {
    for (const x of [-9, 9]) b.prop('chinese_chandelier', x, 5.2, 0, 0, 1.2);
    // 西暖閣（三希堂）／東暖閣（寢）以落地罩隔開
    partition(b, -5.3, -2.5, 90, 9, 3.6, 2.6); partition(b, 5.3, -2.5, 90, 9, 3.6, 2.6);
    sideTable(b, -9, -8.5, 0, 2.6, ['books', 'censer', 'bonsai']); armchair(b, -9, -4.4, 180, 'wood', false);
    kang(b, -9, 6.9, 180, 4); hangingScroll(b, -12.95, 3.6, -7, 90); hangingScroll(b, 12.95, 3.6, 4, -90);
    curioShelf(b, 12.6, -1, -90, 2.6, 2.8, 3); drapes(b, 10, -4.8, 0, 3, 3);
    roundTable(b, 10.2, 5.6); flowerStand(b, 11.8, -8.2); flowerStand(b, -6.2, 7.8, 'pine');
    pair(s => { floorLamp(b, s * 3.6, 1.5); rug(b, s * 9, 0, 5, 4); });
  },

  Room_Qianqing(b) {
    for (const sd of [-1, 1]) for (const z of [-6.5]) chairSet(b, sd * 13.5, z, sd * -90);
    for (const sd of [-1, 1]) b.prop('chinese_screen_panels', sd * 15, 0, -10.3, 0, 1.5);
    for (const x of [-12, 12]) for (const z of [-4, 4]) b.prop('chinese_chandelier', x, 7, z, 0, 1.5);
    for (const s of [-1, 1]) b.prop('chinese_sofa', s * 16.8, 0, -1.6, s * -90, 1, { box: [2.29, 0.86, 0.97] });
    drapes(b, 0, -9.9, 0, 9.6, 5.5);
    pair(s => {
      bronzeCrane(b, s * 7.5, -3.6, 0); floorLamp(b, s * 9, -8.5); floorLamp(b, s * 9, 6);
      sideTable(b, s * 17.4, 5, s * -90, 3.2, ['vase', 'bonsai', 'vase']);
      hangingScroll(b, s * 10, 5, -10.95, 0, 1.2, 3); hangingScroll(b, s * 17.95, 5, -8, s * -90, 1, 2.6);
      curioShelf(b, s * 14, -10.6, 0, 2.6, 3, 5 + s);
      vase(b, s * 3.6, 0, 8.5, 1.6, 'celadon');
      for (const z of [0.6, 3]) armchair(b, s * 10, z, s * -90);
    });
    rug(b, 0, 4, 6, 10);
  },

  Room_Chuxiu(b) {
    chairSet(b, -6.5, 1.4, 90);
    b.prop('chinese_chandelier', -3, 4.6, 1, 0, 1.1); b.prop('chinese_chandelier', 6, 4.6, 2, 0, 1);
    drapes(b, 6.5, -3.5, 0, 3, 2.8);
    partition(b, 3.2, -2.2, 90, 7, 3.2, 2.4);
    roundTable(b, 5.6, 3); armchair(b, -5.5, -3.4, 180, 'wood', false);
    sideTable(b, -6.6, -6.4, 0, 2, ['flower', 'vase']); curioShelf(b, 9.6, 2, -90, 2.2, 2.6, 9);
    hangingScroll(b, -9.95, 3, 4.2, 90, 0.8, 2); flowerStand(b, -8.6, 5.6); flowerStand(b, 8.8, 5.8, 'flower');
    pair(s => floorLamp(b, s * 2.8, -5.6));
    rug(b, -1, 1, 6, 4); foldingScreen(b, -4.5, 5.2, 180, { panels: 3, face: 'paper' });
  },

  Room_Secret(b) {
    b.prop('chinese_cabinet', -6.4, 0, -6, 90, 0.9); b.prop('wooden_crate_01', 5.6, 0, -7, 30, 1.3, { box: [0.83, 0.35, 0.41] });
    bookcase(b, -6.9, 3, 90); bookcase(b, 6.9, 3, -90);
    crates(b, 4.6, 6.4, 4, 3); barrels(b, -5.2, 7, 2, 2); rug(b, 0, -5.5, 4, 3);
    armchair(b, 0, -5.8, 180); floorLamp(b, -2.6, -8.4); floorLamp(b, 2.6, -8.4);
    pair(s => hangingScroll(b, s * 4.2, 2.3, -9.95, 0, 0.8, 1.8));
    sideTable(b, -4, 9.2, 180, 2, ['censer', 'books']);
  },
};
