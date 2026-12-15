// 佈景與陳設：花木、盆景、竹叢、荷塘、石燈、石桌凳、銅鶴、兵器架、車、木桶（室外）；
// 屏風、圓桌、圈椅、案几花瓶、多寶格、掛軸、落地宮燈、炕、地毯、書架（室內）。全部用貼圖材質。
import * as THREE from 'three';
import { cylGeo } from './builder.js';
import { rockery, flowerBed, tree, vat, hangingLantern, flowersOn } from './palace.js';

export function rng(seed = 1) { let r = seed * 9301 + 49297; return () => ((r = (r * 16807) % 2147483647) / 2147483647); }
const lathe = (pts, seg = 16) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
const VASE = [[0, 0], [0.16, 0], [0.22, 0.08], [0.3, 0.3], [0.28, 0.48], [0.12, 0.62], [0.1, 0.72], [0.16, 0.8]];
const POT = [[0, 0], [0.3, 0], [0.36, 0.06], [0.42, 0.42], [0.46, 0.46], [0.44, 0.5]];

// ═══════════ 室外 ═══════════

/** 花瓶（青花／青瓷），s = 縮放 */
export function vase(b, x, y, z, s = 1, mat = 'porcelain') {
  // Poly Haven 青花瓷罐／白瓷瓶（s=1 約 0.45 m 高）
  const id = mat === 'celadon' ? 'ceramic_vase_01' : (Math.abs(Math.round(x * 13 + z * 7)) % 3 === 0 ? 'ceramic_vase_04' : 'antique_ceramic_vase_01');
  b.prop(id, x, y, z, Math.abs(x * 53 + z * 31) % 360, s * 1.1, { box: s > 1.2 ? [0.26, 0.44, 0.26] : null });
}

/** 盆栽：瓷盆＋松叢／花團／竹 */
export function pottedPlant(b, x, z, { s = 1, kind = 'pine', y = 0, mat = 'porcelain' } = {}) {
  // 青花大缸當花盆（Poly Haven）＋盆中植物：pine = 盆景松（ez-tree）、flower = 長春花、blossom = 小梅樹、bamboo = 竹
  const seed = Math.abs(Math.round(x * 17 + z * 29));
  b.prop('antique_ceramic_vase_01', x, y, z, seed % 360, 1.6 * s, { box: [0.26, 0.44, 0.26] });
  const top = y + 0.62 * s;
  if (kind === 'flower') { for (let i = 0; i < 2; i++) b.prop('periwinkle_plant', x + (i - 0.5) * 0.1 * s, top - 0.05, z, seed * 40 + i * 90, 1.3 * s, { part: `periwinkle_plant_0${1 + (seed + i) % 6}_LOD0` }); }
  else if (kind === 'blossom') b.plant('blossom', x, top - 0.05, z, 0.28 * s, seed, false);
  else if (kind === 'bamboo') {
    for (let i = 0; i < 5; i++) b.add(cylGeo(0.025 * s, 0.03 * s, 2 * s, 5), 'bamboo', [x + Math.cos(i * 1.3) * 0.12 * s, top + 1 * s, z + Math.sin(i * 1.3) * 0.12 * s], [Math.cos(i) * 6, 0, Math.sin(i) * 6]);
    b.plant('bush', x, top + 1.2 * s, z, 0.5 * s, seed, false);
  } else b.plant('bonsai', x, top - 0.05, z, 0.9 * s, seed, false);
}

/** 盆景石座（石墩＋盆栽） */
export function bonsaiStand(b, x, z, kind = 'pine') {
  b.add(cylGeo(0.45, 0.55, 0.7, 10), 'marble', [x, 0.35, z], undefined, true);
  pottedPlant(b, x, z, { y: 0.7, s: 0.9, kind });
}
/** 開花樹（梅、桃、海棠） */
export function blossomTree(b, x, z, s = 1, mat = 'blossom', seed = 1, y = 0) {
  b.plant(mat === 'maple' ? 'maple' : 'blossom', x, y, z, s, seed);
}

/** 垂柳 */
export function willowTree(b, x, z, s = 1) {
  b.plant('willow', x, 0, z, s, Math.abs(Math.round(x * 3 + z * 5)));
}

/** 竹叢 */
export function bambooGrove(b, x, z, { w = 4, d = 2, n = 16, h = 6, seed = 3 } = {}) {
  const r = rng(seed);
  b.box([x, 0.2, z], [w + 0.4, 0.4, d + 0.4], 'brick');
  b.box([x, 0.42, z], [w, 0.04, d], 'dirt', { collide: false });
  for (let i = 0; i < n; i++) {
    const px = x + (r() - 0.5) * w, pz = z + (r() - 0.5) * d, hh = h * (0.7 + r() * 0.4);
    b.add(cylGeo(0.05, 0.06, hh, 6), 'bamboo', [px, 0.4 + hh / 2, pz], [r() * 8 - 4, 0, r() * 8 - 4]);
    const g = new THREE.ConeGeometry(0.7, 1.6, 7, 1, true); b.add(g, 'willow', [px, 0.4 + hh - 0.5, pz], [180, r() * 90, 0]);
  }
  b.collider([x, 1.5, z], [w, 3, d]);
}
/** 樹籬 */
export function hedge(b, x1, z1, x2, z2, h = 0.9) {
  const len = Math.hypot(x2 - x1, z2 - z1), yaw = Math.atan2(x2 - x1, z2 - z1) * 180 / Math.PI;
  b.push((x1 + x2) / 2, 0, (z1 + z2) / 2, yaw);
  b.box([0, 0.15, 0], [0.9, 0.3, len], 'marble');
  b.box([0, 0.3 + h / 2, 0], [0.7, h, len - 0.1], 'hedge');
  b.pop();
}
/** 石燈（漢白玉） */
export function stoneLantern(b, x, z, s = 1) {
  b.push(x, 0, z);
  b.add(cylGeo(0.3 * s, 0.38 * s, 0.3 * s, 8), 'marble', [0, 0.15 * s, 0], undefined, true);
  b.add(cylGeo(0.1 * s, 0.13 * s, 1.1 * s, 8), 'marble', [0, 0.85 * s, 0]);
  b.box([0, 1.55 * s, 0], [0.55 * s, 0.5 * s, 0.55 * s], 'marble', { collide: false });
  b.box([0, 1.55 * s, 0], [0.57 * s, 0.26 * s, 0.3 * s], 'lantern', { collide: false });
  b.add(new THREE.ConeGeometry(0.55 * s, 0.4 * s, 4), 'marble', [0, 2.0 * s, 0], [0, 45, 0]);
  b.add(new THREE.SphereGeometry(0.08 * s, 6, 5), 'marble', [0, 2.25 * s, 0]);
  b.pop();
}
/** 石桌＋四個鼓墩 */
export function stoneTable(b, x, z, mat = 'marble') {
  b.add(cylGeo(0.75, 0.75, 0.1, 16), mat, [x, 0.78, z], undefined, true);
  b.add(cylGeo(0.22, 0.32, 0.74, 10), mat, [x, 0.37, z]);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4;
    b.add(cylGeo(0.22, 0.22, 0.46, 10), i % 2 ? 'porcelain' : mat, [x + Math.cos(a) * 1.15, 0.23, z + Math.sin(a) * 1.15], undefined, true);
  }
}
/** 銅鶴（祥瑞擺設） */
export function bronzeCrane(b, x, z, rot = 0, y = 0) {
  b.push(x, y, z, rot);
  b.add(cylGeo(0.35, 0.45, 0.3, 10), 'marble', [0, 0.15, 0], undefined, true);
  b.add(cylGeo(0.03, 0.03, 0.8, 5), 'bronze', [-0.08, 0.7, 0]); b.add(cylGeo(0.03, 0.03, 0.8, 5), 'bronze', [0.08, 0.7, 0]);
  const body = new THREE.SphereGeometry(0.32, 10, 8); body.scale(0.8, 0.75, 1.4); b.add(body, 'bronze', [0, 1.2, 0]);
  b.add(cylGeo(0.04, 0.06, 0.9, 6), 'bronze', [0, 1.7, 0.32], [-18, 0, 0]);
  const head = new THREE.SphereGeometry(0.09, 8, 6); head.scale(1, 1, 1.8); b.add(head, 'bronze', [0, 2.13, 0.5]);
  b.add(new THREE.ConeGeometry(0.03, 0.25, 5), 'gold', [0, 2.12, 0.68], [90, 0, 0]);
  b.pop();
}
/** 兵器架（長槍） */
export function weaponRack(b, x, z, rot = 0) {
  b.push(x, 0, z, rot);
  for (const sx of [-1.1, 1.1]) b.box([sx, 1, 0], [0.12, 2, 0.12], 'wood');
  b.box([0, 1.7, 0], [2.4, 0.1, 0.12], 'wood', { collide: false }); b.box([0, 0.3, 0], [2.4, 0.1, 0.3], 'wood', { collide: false });
  for (let i = 0; i < 6; i++) {
    b.add(cylGeo(0.025, 0.025, 2.4, 5), 'wood', [-0.9 + i * 0.36, 1.3, 0.02], [0, 0, 4]);
    b.add(new THREE.ConeGeometry(0.05, 0.3, 5), 'bronze', [-0.9 + i * 0.36 - 0.09, 2.62, 0.02]);
    b.add(new THREE.SphereGeometry(0.06, 5, 4), 'lacquer', [-0.9 + i * 0.36 - 0.08, 2.42, 0.02]);
  }
  b.pop();
}
/** 木推車 */
export function cart(b, x, z, rot = 0, load = 'barrel') {
  b.push(x, 0, z, rot);
  b.box([0, 0.75, 0], [1.4, 0.12, 2.2], 'wood'); b.box([0, 0.95, 1.05], [1.4, 0.3, 0.08], 'wood', { collide: false });
  for (const sx of [-0.78, 0.78]) b.add(new THREE.TorusGeometry(0.45, 0.06, 6, 16), 'wood', [sx, 0.45, -0.3], [0, 90, 0]);
  b.box([0, 0.5, 1.6], [0.08, 0.08, 1.4], 'wood', { collide: false, rot: [12, 0, 0] });
  if (load === 'barrel') for (const dx of [-0.35, 0.35]) b.add(cylGeo(0.3, 0.3, 0.7, 10), 'wood', [dx, 1.16, -0.4]);
  else { b.box([0, 1.05, -0.2], [1.1, 0.5, 1.2], 'silk', { collide: false }); b.box([0, 1.35, -0.2], [0.9, 0.2, 1], 'cloth', { collide: false }); }
  b.pop();
}
/** 木桶、木箱堆 */
export function barrels(b, x, z, n = 3, seed = 2) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) b.prop('wooden_bucket_01', x + (i % 3) * 0.78 - 0.78, 0, z + Math.floor(i / 3) * 0.78 + (r() - .5) * 0.1, r() * 360, 1.5, { box: [0.37, 0.55, 0.34] });
}

export function crates(b, x, z, n = 4, seed = 4) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const s = 1.1 + r() * 0.3, lvl = Math.floor(i / 4);
    b.prop('wooden_crate_01', x + (i % 2) * 1.0, lvl * 0.36 * s, z + Math.floor(i / 2) % 2 * 0.6, r() * 20 - 10, s, { box: [0.83, 0.35, 0.41] });
  }
  b.prop('wicker_basket_01', x - 0.9, 0, z + 0.2, r() * 360, 1.6);
}

/** 荷塘睡蓮（放在 kit.pond 之上） */
export function lotus(b, x, z, w, d, n = 14, seed = 5, y = 0.42) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const px = x + (r() - 0.5) * (w - 1), pz = z + (r() - 0.5) * (d - 1);
    b.add(cylGeo(0.4 + r() * 0.3, 0.4 + r() * 0.3, 0.03, 12), 'lotusLeaf', [px, y, pz]);
    if (r() < 0.45) { const g = new THREE.SphereGeometry(0.16, 8, 6); g.scale(1, 0.8, 1); b.add(g, 'blossom', [px + 0.15, y + 0.15, pz]); }
  }
}
/** 長凳 */
export function bench(b, x, z, rot = 0, mat = 'wood') {
  b.push(x, 0, z, rot);
  b.box([0, 0.45, 0], [1.8, 0.08, 0.45], mat);
  for (const sx of [-0.75, 0.75]) b.box([sx, 0.22, 0], [0.1, 0.44, 0.4], mat, { collide: false });
  b.pop();
}
/** 掛在簷下或架上的成串燈籠 */
export function lanternRow(b, x1, z1, x2, z2, y, n) {
  for (let i = 0; i < n; i++) { const t = n === 1 ? 0.5 : i / (n - 1); hangingLantern(b, x1 + (x2 - x1) * t, y, z1 + (z2 - z1) * t); }
}

/**
 * 佈景小花園（院子角落用）：高起花台、開花樹或松、盆景、湖石、花圃。w/d 為佔地。
 * style: 'blossom' | 'pine' | 'maple' | 'bamboo'
 */
export function gardenPatch(b, x, z, w, d, { seed = 1, style = 'blossom', rail = true } = {}) {
  const r = rng(seed);
  b.box([x, 0.22, z], [w, 0.44, d], 'marble');
  b.box([x, 0.45, z], [w - 0.5, 0.04, d - 0.5], 'grass', { collide: false });
  const cx = x + (r() - 0.5) * w * 0.3, cz = z + (r() - 0.5) * d * 0.3;
  if (style === 'bamboo') bambooGrove(b, cx, cz, { w: Math.min(w - 1.2, 4), d: Math.min(d - 1.2, 2.4), seed });
  else if (style === 'pine') b.plant(r() < .5 ? 'pine' : 'cypress', cx, 0.44, cz, 0.85, seed);
  else b.plant(style === 'maple' ? 'maple' : 'blossom', cx, 0.44, cz, Math.min(w, d) / 6, seed);
  if (w > 4.5 && d > 3.5) {
    rockery(b, x + w * 0.3 * (r() < .5 ? -1 : 1), 0.4, z + d * 0.25, 0.45, seed + 3);
    b.prop('rock_moss_set_01', x - w * 0.3, 0.42, z - d * 0.2, r() * 360, 0.6, { part: `rock_moss_set_01_rock0${1 + Math.floor(r() * 6)}` });
  }
  b.prop('shrub_02', x + w * 0.3, 0.44, z - d * 0.25, r() * 360, 0.55, { part: `shrub_02_${'abcd'[Math.floor(r() * 4)]}` });
  flowersOn(b, x - w * 0.15, z + d * 0.2, w * 0.55, d * 0.45, 0.46, seed);
  pottedPlant(b, x + w / 2 + 0.5, z - d / 2 + 0.6, { s: 0.8, kind: r() < .5 ? 'flower' : 'pine' });
  pottedPlant(b, x - w / 2 - 0.5, z + d / 2 - 0.6, { s: 0.8, kind: 'flower' });
  if (rail) b.collider([x, 1, z], [w, 2, d]);
}

/** 沿線擺一排盆花 */
export function potRow(b, x1, z1, x2, z2, n, kind = 'flower', s = 0.8) {
  for (let i = 0; i < n; i++) { const t = n === 1 ? 0.5 : i / (n - 1); pottedPlant(b, x1 + (x2 - x1) * t, z1 + (z2 - z1) * t, { s, kind: Array.isArray(kind) ? kind[i % kind.length] : kind }); }
}

// ═══════════ 室內 ═══════════

/** 屏風（多扇折屏：木框＋紙面／緞面） */
export function foldingScreen(b, x, z, rot = 0, { panels = 4, h = 2.2, pw = 0.7, face = 'paper' } = {}) {
  // Poly Haven 漆繪屏風（每組 1.29 m 寬、1.6 m 高）
  const n = Math.max(1, Math.round(panels / 2)), s = h / 1.6, w = 1.29 * s;
  b.push(x, 0, z, rot);
  for (let i = 0; i < n; i++) b.prop('chinese_screen_panels', (i - (n - 1) / 2) * w * 0.98, 0, 0, 0, s);
  b.collider([0, h / 2, 0], [n * w, h, 0.4]);
  b.pop();
}

/** 圓桌＋繡墩 */
export function roundTable(b, x, z, { stools = 4, mat = 'lacquer' } = {}) {
  // 茶几＋方凳＋茶具（Poly Haven）
  b.prop('chinese_tea_table', x, 0, z, 0, 1.25, { box: [0.84, 0.5, 0.83] });
  b.prop('tea_set_01', x, 0.625, z, 20, 0.7);
  for (let i = 0; i < stools; i++) { const a = i / stools * Math.PI * 2; b.prop('chinese_stool', x + Math.sin(a) * 1.05, 0, z + Math.cos(a) * 1.05, a * 180 / Math.PI, 0.85, { box: [0.6, 0.63, 0.51] }); }
}

/** 圈椅 */
export function armchair(b, x, z, rot = 0, mat = 'wood', collide = true) {
  // 官帽椅（Poly Haven chinese_armchair）
  b.prop('chinese_armchair', x, 0, z, rot + 180, 1, { box: collide ? [0.85, 1.0, 0.79] : null });
}

/** 條案（靠牆長桌）＋花瓶、盆景、香爐 */
export function sideTable(b, x, z, rot = 0, w = 2.4, items = ['vase', 'bonsai', 'vase']) {
  // 翹頭條案（Poly Haven chinese_console_table 1.72 m）＋擺件
  const k = Math.min(1.35, Math.max(1, w / 1.72)), top = 0.66 * k;
  b.push(x, 0, z, rot);
  b.prop('chinese_console_table', 0, 0, 0, 0, k, { box: [1.72, 0.66, 0.34] });
  items.forEach((it, i) => {
    const px = (i - (items.length - 1) / 2) * (w / items.length) * 0.8;
    if (it === 'vase') vase(b, px, top, 0, 0.75, i % 2 ? 'celadon' : 'porcelain');
    else if (it === 'bonsai') b.plant('bonsai', px, top, 0, 0.45, i + 3, false);
    else if (it === 'flower') b.plant('blossom', px, top, 0, 0.12, i + 5, false);
    else if (it === 'censer') b.prop('brass_pot_01', px, top, 0, 0, 0.9);
    else if (it === 'books') b.prop('ceramic_pot', px, top, 0, 30, 0.5);
  });
  b.pop();
}

/** 多寶格（博古架）：格子裡放瓶、盤、書函 */
export function curioShelf(b, x, z, rot = 0, w = 2.4, h = 2.6, seed = 7) {
  // 多寶格櫃（Poly Haven chinese_cabinet，1.26 × 2.87 m），寬的話並排兩座
  const n = w > 2 ? 2 : 1, s = Math.min(1.1, h / 2.87);
  b.push(x, 0, z, rot);
  for (let i = 0; i < n; i++) b.prop('chinese_cabinet', (i - (n - 1) / 2) * 1.28 * s, 0, 0.04, 0, s);
  vase(b, -0.3 * n, 2.87 * s, 0.05, 0.6); vase(b, 0.3 * n, 2.87 * s, 0.05, 0.55, 'celadon');
  b.collider([0, h / 2, 0], [n * 1.28 * s, h, 0.55]);
  b.pop();
}

/** 掛軸（貼在牆上：紙面＋天地桿） */
export function hangingScroll(b, x, y, z, rot = 0, w = 0.9, h = 2.2) {
  b.push(x, y, z, rot);
  b.box([0, 0, 0], [w + 0.12, h + 0.3, 0.02], 'silk', { collide: false });
  b.box([0, 0, 0.012], [w, h, 0.02], 'paper', { collide: false });
  b.add(cylGeo(0.03, 0.03, w + 0.3, 6), 'wood', [0, -h / 2 - 0.15, 0.02], [0, 0, 90]);
  b.add(cylGeo(0.02, 0.02, w + 0.14, 6), 'wood', [0, h / 2 + 0.15, 0.02], [0, 0, 90]);
  b.pop();
}
/** 落地宮燈 */
export function floorLamp(b, x, z) {
  b.add(cylGeo(0.25, 0.3, 0.1, 10), 'wood', [x, 0.05, z], undefined, true);
  b.add(cylGeo(0.04, 0.04, 1.6, 6), 'wood', [x, 0.85, z]);
  b.add(cylGeo(0.26, 0.26, 0.5, 6), 'lantern', [x, 1.85, z]);
  b.add(new THREE.ConeGeometry(0.32, 0.2, 6), 'wood', [x, 2.2, z]);
  b.add(cylGeo(0.28, 0.28, 0.06, 6), 'wood', [x, 1.58, z]);
}
/** 地毯 */
export function rug(b, x, z, w, d, rot = 0) { b.box([x, 0.015, z], [w, 0.03, d], 'carpet', { collide: false, rot: [0, rot, 0] }); }
/** 暖炕（靠窗）＋炕桌、靠枕 */
export function kang(b, x, z, rot = 0, w = 3.4) {
  b.push(x, 0, z, rot);
  b.prop('tea_set_01', -0.5, 0.86, 0.1, 0, 0.55);
  b.box([0, 0.3, 0], [w, 0.6, 1.8], 'wood');
  b.box([0, 0.63, 0], [w - 0.1, 0.06, 1.7], 'silk', { collide: false });
  b.box([0, 0.82, 0.1], [0.9, 0.08, 0.6], 'lacquer', { collide: false });
  for (const sx of [-1, 1]) { b.box([sx * 0.38, 0.74, 0.1], [0.06, 0.18, 0.5], 'lacquer', { collide: false }); b.box([sx * (w / 2 - 0.4), 0.85, -0.6], [0.6, 0.4, 0.35], 'silk', { collide: false }); }
  b.add(cylGeo(0.07, 0.05, 0.08, 8), 'porcelain', [0.2, 0.9, 0.1]);
  b.pop();
}
/** 書架（滿格書函） */
export function bookcase(b, x, z, rot = 0, w = 2.2, h = 2.6) {
  curioShelf(b, x, z, rot, w, h);
}

/** 帷幔（床或寶座兩側垂下的緞） */
export function drapes(b, x, z, rot = 0, w = 3, h = 3, y = 0) {
  b.push(x, y, z, rot);
  b.box([0, h + 0.1, 0], [w + 0.3, 0.2, 0.2], 'wood', { collide: false });
  for (const sx of [-1, 1]) b.box([sx * (w / 2 - 0.25), h / 2, 0], [0.5, h, 0.06], 'silk', { collide: false });
  b.pop();
}
/** 落地罩（雕花隔斷，中間留門） */
export function partition(b, x, z, rot = 0, w = 6, h = 3.4, gap = 2.4) {
  b.push(x, 0, z, rot);
  const side = (w - gap) / 2;
  for (const s of [-1, 1]) b.box([s * (gap / 2 + side / 2), h / 2, 0], [side, h, 0.12], 'lattice');
  b.box([0, h - 0.4, 0], [gap, 0.8, 0.12], 'lattice', { collide: false });
  b.box([0, h + 0.06, 0], [w, 0.14, 0.2], 'wood', { collide: false });
  b.pop();
}
/** 室內水缸花架：花几（高腳小几）上放盆花 */
export function flowerStand(b, x, z, kind = 'blossom') {
  b.prop('chinese_stool', x, 0, z, 0, 0.9, { box: [0.6, 0.63, 0.51] });
  if (kind === 'pine') b.plant('bonsai', x, 0.57, z, 0.5, Math.abs(Math.round(x * 7)), false);
  else { b.prop('ceramic_pot', x, 0.57, z, 45, 0.7); b.prop('periwinkle_plant', x, 0.8, z, 0, 1.2, { part: 'periwinkle_plant_02_LOD0' }); }
}

/** 一几二椅：兩張官帽椅夾一張茶几（rot = 面向） */
export function chairSet(b, x, z, rot = 0) {
  b.push(x, 0, z, rot);
  b.prop('chinese_armchair', -0.95, 0, 0, 180, 1, { box: [0.85, 1.0, 0.79] });
  b.prop('chinese_armchair', 0.95, 0, 0, 180, 1, { box: [0.85, 1.0, 0.79] });
  b.prop('chinese_tea_table', 0, 0, -0.05, 0, 0.95, { box: [0.84, 0.5, 0.83] });
  b.prop('ceramic_vase_04', 0, 0.475, -0.1, 30, 0.8);
  b.pop();
}
