// 人物：Quaternius Universal Animation Library 的 Mannequin（CC0，53 根骨頭＋22 段動作，art/chars/mannequin.glb）
// 載入時用 SimplifyModifier 減面（近、遠兩級），再依身分套 art/robe 袍服貼圖（圓柱 UV）、加一件跟著雙腿擺動的長袍下襬、
// 帽子／朝珠／髮髻綁在頭與胸的骨頭上。整個人合成一個 SkinnedMesh＝每人 1 個 draw call。
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { SimplifyModifier } from 'three/addons/modifiers/SimplifyModifier.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { ART, quality } from './materials.js';

// robe = art/robe/<檔名>.jpg；hat 樣式；trim = 袖口與領口；tint = 衣料再乘上的顏色；s = 身高比例；walk = 走路動作
export const LOOKS = {
  emperor:    { robe: 'emperor', trim: '#2a5fa8', hat: 'emperor', walk: 'Walk_Formal_Loop', sit: 'Sitting_Talking_Loop' },
  heshen:     { robe: 'minister_red', trim: '#1b1b1b', hat: 'official', bead: '#d6372b', feather: true },
  general:    { robe: 'general', trim: '#c8a03a', hat: 'helmet', s: 1.04 },
  minister:   { robe: 'minister_blue', trim: '#1b1b1b', hat: 'official', bead: '#3a74c0' },
  guard:      { robe: 'guard', trim: '#1b1b1b', hat: 'official', bead: '#e2e2e2', feather: true, s: 1.03 },
  eunuch:     { robe: 'eunuch', trim: '#1b1b1b', hat: 'eunuch', s: 0.97 },
  chief:      { robe: 'eunuch_chief', trim: '#1b1b1b', hat: 'eunuch', s: 0.97 },
  painter:    { robe: 'painter', trim: '#3a3226', hat: 'official', bead: '#bbb' },
  maid:       { robe: 'maid', trim: '#ead9b0', hat: 'maid', s: 0.93, female: true },
  consort:    { robe: 'consort', trim: '#f0e2c0', hat: 'consort', s: 0.94, female: true, walk: 'Walk_Formal_Loop' },
  dowager:    { robe: 'dowager', trim: '#2a2a3a', hat: 'consort', s: 0.93, female: true, walk: 'Walk_Formal_Loop' },
  prince:     { robe: 'prince', trim: '#1b1b1b', hat: 'official', bead: '#d6372b' },
  physician:  { robe: 'physician', trim: '#1b1b1b', hat: 'official', bead: '#7a9ac0' },
  cook:       { robe: 'cook', trim: '#e8e2d2', hat: 'cap' },
  astronomer: { robe: 'astronomer', trim: '#1b1b1b', hat: 'official', bead: '#3a74c0' },
  laborer:    { robe: 'laborer', trim: '#5a5040', hat: 'bun', female: true, s: 0.95 },
  assassin:   { robe: 'laborer', trim: '#111', hat: 'mask', tint: '#3b3d46' },
};
const SKIN = '#e6c09a', SHOE = '#17130f';
// 每人身體三角面（近／遠）；袍襬約 290、帽飾 100–400 另計。?q=mid 時 25 人全在近處也約 6.5 萬面
const BUDGET = { high: [4200, 1200], mid: [2000, 800], low: [1200, 600] };
export const LOD_FAR = 22;   // 公尺：超過就換遠景網格、動作降頻

let ready = null, B = null;   // B：處理好的基底（場景、動作、兩級身體幾何、量測值）
const templates = {}, mats = {};

export function loadChars() {
  // 袍服貼圖也一起等：不然剛進場人物會是黑的
  return ready ??= new GLTFLoader().loadAsync(ART + 'chars/mannequin.glb').then(prepare)
    .then(async b => { await Promise.all(Object.keys(LOOKS).map(k => robeMaterial(k).userData.ready)); return b; });
}
export const charsLoaded = () => !!B;

// ── 量測與減面（每次載入只做一次，所有造型共用） ──
const RE = { hand: /f_|thumb|hand/, head: /head|neck/, foot: /foot|toe/, leg: /thigh|shin/, arm: /upper_arm|forearm/ };
const clsOf = n => RE.hand.test(n) ? 'hand' : RE.head.test(n) ? 'head' : RE.foot.test(n) ? 'foot' : RE.leg.test(n) ? 'leg' : RE.arm.test(n) ? 'arm' : 'torso';

function prepare(gltf) {
  const scene = gltf.scene, meshes = [];
  scene.traverse(o => { if (o.isSkinnedMesh) meshes.push(o); });
  const skel = meshes[0].skeleton, names = skel.bones.map(b => b.name);
  const bi = n => { const i = names.indexOf(n); if (i < 0) throw new Error('缺少骨頭 ' + n); return i; };
  const bp = skel.boneInverses.map(m => new THREE.Vector3().setFromMatrixPosition(m.clone().invert()));
  const dom = (si, sw, i) => { let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, k)) k = j; return si.getComponent(i, k); };

  // 收集要留下的三角形：主體去掉被長袍蓋住的腿；關節網格只留肘、頸等關節球（手指關節不要）
  const P = [], SI = [], SW = [];
  meshes.forEach((m, mi) => {
    const g = m.geometry, pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
    const idx = g.index ? g.index.array : [...Array(pos.count).keys()];
    for (let t = 0; t < idx.length; t += 3) {
      const cs = [0, 1, 2].map(k => clsOf(names[dom(si, sw, idx[t + k])]));
      if (cs.every(c => c === 'leg')) continue;
      if (mi > 0 && cs.some(c => c === 'hand' || c === 'leg')) continue;
      for (let k = 0; k < 3; k++) {
        const v = idx[t + k];
        P.push(pos.getX(v), pos.getY(v), pos.getZ(v));
        SI.push(si.getX(v), si.getY(v), si.getZ(v), si.getW(v));
        SW.push(sw.getX(v), sw.getY(v), sw.getZ(v), sw.getW(v));
      }
    }
  });
  const key = (x, y, z) => `${Math.round(x * 1e4)},${Math.round(y * 1e4)},${Math.round(z * 1e4)}`;
  const lut = new Map();
  for (let i = 0; i < P.length / 3; i++) { const k = key(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); if (!lut.has(k)) lut.set(k, i); }
  const src = new THREE.BufferGeometry(); src.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  const srcTris = P.length / 9, merged = mergeVertices(src.clone()), V = merged.attributes.position.count; merged.dispose();

  const lv = BUDGET[quality.level] ?? BUDGET.mid, mod = new SimplifyModifier();
  const lods = lv.map(target => {
    let g = target >= srcTris ? mergeVertices(src.clone()) : mod.modify(src.clone(), Math.max(0, V - Math.round(V * target / srcTris)));
    if (!g.index) g = mergeVertices(g);
    g.deleteAttribute('normal'); g.computeVertexNormals();
    g = g.toNonIndexed();
    // 減面後的頂點都在原頂點上 → 用座標取回骨架權重
    const pos = g.attributes.position, n = pos.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      let j = lut.get(key(pos.getX(i), pos.getY(i), pos.getZ(i)));
      if (j === undefined) {   // 保險：找最近的原頂點
        let bd = Infinity; for (let q = 0; q < P.length / 3; q++) {
          const d = (P[q * 3] - pos.getX(i)) ** 2 + (P[q * 3 + 1] - pos.getY(i)) ** 2 + (P[q * 3 + 2] - pos.getZ(i)) ** 2;
          if (d < bd) { bd = d; j = q; }
        }
      }
      for (let c = 0; c < 4; c++) { si[i * 4 + c] = SI[j * 4 + c]; sw[i * 4 + c] = SW[j * 4 + c]; }
    }
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    return g;
  });
  src.dispose();

  // 身形量測（綁定姿勢）
  const at = n => bp[bi(n)];
  const hips = at('DEF-hips'), neck = at('DEF-neck'), headB = at('DEF-head');
  const thighL = at('DEF-thighL'), shinL = at('DEF-shinL'), handL = at('DEF-handL'), armL = at('DEF-upper_armL');
  const box = { hx: 0, zf: -1, zb: 1, cf: -1, cb: 1 }, hb = new THREE.Box3();
  for (let i = 0; i < P.length / 3; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], c = clsOf(names[dom({ getComponent: (_, k) => SI[i * 4 + k] }, { getComponent: (_, k) => SW[i * 4 + k] }, i)]);
    if ((c === 'torso' || c === 'leg') && Math.abs(y - hips.y) < 0.08) { box.hx = Math.max(box.hx, Math.abs(x)); box.zf = Math.max(box.zf, z); box.zb = Math.min(box.zb, z); }
    if (c === 'torso' && y > hips.y + 0.2 && y < neck.y) { box.cf = Math.max(box.cf, z); box.cb = Math.min(box.cb, z); }
    if (c === 'head' && y > neck.y + 0.06) hb.expandByPoint(new THREE.Vector3(x, y, z));
  }
  const headC = hb.getCenter(new THREE.Vector3()), headR = (hb.max.y - hb.min.y) / 2;
  const M = {
    bones: { hips: bi('DEF-hips'), head: bi('DEF-head'), chest: bi('DEF-spine003'),
      thighL: bi('DEF-thighL'), thighR: bi('DEF-thighR'), shinL: bi('DEF-shinL'), shinR: bi('DEF-shinR') },
    names, hips, neck, headB, kneeY: shinL.y, leftSign: Math.sign(thighL.x) || 1,
    wristX: Math.abs(handL.x), shoulderX: Math.abs(armL.x), box, headC, headR,
    zc: (box.zf + box.zb) / 2, waistY: hips.y + 0.1, collarY: neck.y + 0.03,
  };
  const clips = {}; for (const c of gltf.animations) clips[c.name] = c;
  meshes.slice(1).forEach(m => m.removeFromParent());
  B = { scene, clips, lods, M };
  return B;
}

// ── 每種造型的幾何（身體上色＋UV、袍襬、帽飾），近遠兩級 ──
const fract = x => x - Math.floor(x);
const clamp01 = x => Math.min(1, Math.max(0, x));
const robeU = (x, z) => fract((Math.atan2(x, z - B.M.zc) - Math.PI) / (Math.PI * 2));

function paintBody(src, L) {
  const M = B.M, g = src.clone(), pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, n = pos.count;
  const uv = new Float32Array(n * 2), col = new Float32Array(n * 3), mask = new Float32Array(n);
  const robe = new THREE.Color(L.tint ?? '#ffffff'), trim = new THREE.Color(L.trim), skin = new THREE.Color(SKIN), shoe = new THREE.Color(SHOE);
  const vtop = (y) => clamp01(0.62 + (y - M.waistY) * (0.38 / (M.collarY - M.waistY)));
  for (let t = 0; t < n; t += 3) {
    // 以三角形多數決定部位，邊界才俐落
    const cnt = {}; let cy = 0, cx = 0;
    for (let k = 0; k < 3; k++) {
      const i = t + k; let b = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, b)) b = j;
      const c = clsOf(M.names[si.getComponent(i, b)]); cnt[c] = (cnt[c] ?? 0) + 1; cy += pos.getY(i) / 3; cx += Math.abs(pos.getX(i)) / 3;
    }
    let c = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
    if (c === 'head' && cy < M.collarY + 0.02) c = 'collar';
    if (c === 'arm' && cx > M.wristX - 0.07) c = 'cuff';
    const us = [];
    for (let k = 0; k < 3; k++) {
      const i = t + k, x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      let u = 0.5, v = 0.8, m = 1, cc = robe;
      if (c === 'hand' || c === 'head') { m = 0; cc = skin; }
      else if (c === 'foot') { m = 0; cc = shoe; }
      else if (c === 'collar' || c === 'cuff') { m = 0; cc = trim; }
      else if (c === 'arm') {   // 袖子：沿手臂由肩到腕取胸口那一段布紋
        const a = fract(Math.atan2(y - M.neck.y + 0.15, z) / (Math.PI * 2));
        u = (x > 0 ? 0.04 : 0.66) + a * 0.3;
        v = 0.95 - clamp01((Math.abs(x) - M.shoulderX) / (M.wristX - M.shoulderX)) * 0.25;
      } else { u = robeU(x, z); v = vtop(y); }
      us.push(u); uv[i * 2 + 1] = v; mask[i] = m; col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b;
    }
    if (c === 'torso' || c === 'leg') unwrapSeam(us);
    for (let k = 0; k < 3; k++) uv[(t + k) * 2] = us[k];
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('texMask', new THREE.BufferAttribute(mask, 1));
  return g;
}
/** 三角形橫跨背後接縫（u 從 0.98 跳到 0.02）時，把小的那邊 +1，配合 RepeatWrapping */
function unwrapSeam(us) {
  if (Math.max(...us) - Math.min(...us) > 0.5) for (let k = 0; k < us.length; k++) if (us[k] < 0.5) us[k] += 1;
}

/** 長袍下襬：腰到腳踝的橢圓筒，左右半邊分別跟著左右腿（大腿／小腿），中線兩腿各半 */
function skirt(L) {
  const M = B.M, bn = M.bones, RAD = 18, ROWS = 8, y0 = M.waistY + 0.02, y1 = 0.06;
  const rx0 = M.box.hx * 1.12, rz0 = (M.box.zf - M.box.zb) / 2 * 1.15, rx1 = L.female ? 0.32 : 0.36, rz1 = L.female ? 0.27 : 0.3;
  const P = [], UV = [], SI = [], SW = [];
  const robe = new THREE.Color(L.tint ?? '#ffffff');
  const vert = (r, s) => {
    const h = r / ROWS, y = y0 + (y1 - y0) * h, e = Math.pow(h, 0.8);
    const rx = rx0 + (rx1 - rx0) * e, rz = rz0 + (rz1 - rz0) * e, th = Math.PI + (s / RAD) * Math.PI * 2;
    const x = Math.sin(th) * rx, z = M.zc + Math.cos(th) * rz;
    P.push(x, y, z); UV.push(s / RAD, 0.62 * (1 - h));
    const side = THREE.MathUtils.clamp(0.5 + (x / rx) * 0.9 * M.leftSign, 0, 1);   // 1 = 全跟左腿
    const lw = THREE.MathUtils.smoothstep(h, 0.04, 0.4), below = y < M.kneeY;
    SI.push(bn.hips, below ? bn.shinL : bn.thighL, below ? bn.shinR : bn.thighR, 0);
    SW.push(1 - lw, lw * side, lw * (1 - side), 0);
  };
  for (let r = 0; r <= ROWS; r++) for (let s = 0; s <= RAD; s++) vert(r, s);
  const idx = [];
  for (let r = 0; r < ROWS; r++) for (let s = 0; s < RAD; s++) {
    const a = r * (RAD + 1) + s, b = a + 1, c = a + RAD + 1, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4));
  g.setIndex(idx); g.computeVertexNormals();
  const out = g.toNonIndexed(), n = out.attributes.position.count;
  out.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => [robe.r, robe.g, robe.b][i % 3]), 3));
  out.setAttribute('texMask', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1));
  return out;
}

/** 帽飾、眼睛、朝珠、辮子：原本是給「頭心 (0,1.6,0)、半徑 0.14」的舊人物設計，這裡換算到 Mannequin 的頭上 */
function accessories(lookKey, L, far) {
  const M = B.M, s = M.headR / 0.14, out = [];
  const onHead = (geo, color, x, y, z, rx = 0, rz = 0) => {
    const p = new THREE.Vector3(x, y - 1.6, z).multiplyScalar(s).add(M.headC);
    out.push(rigid(geo, color, p, rx, rz, s, M.bones.head));
  };
  const onChest = (geo, color, x, y, z, rx = 0, rz = 0) => out.push(rigid(geo, color, new THREE.Vector3(x, y, z), rx, rz, 1, M.bones.chest));
  const seg = far ? 6 : 12;
  if (!far) {
    onHead(new THREE.SphereGeometry(0.022, 6, 4), '#1a1410', -0.05, 1.62, 0.13);
    onHead(new THREE.SphereGeometry(0.022, 6, 4), '#1a1410', 0.05, 1.62, 0.13);
  }
  if (L.bead && !far) for (let i = 0; i < 12; i++) {
    const a = (i / 11) * Math.PI;
    onChest(new THREE.SphereGeometry(0.024, 4, 3), L.bead, Math.cos(a) * 0.15, M.collarY - 0.04 - Math.sin(a) * 0.24, M.box.cf + 0.025);
  }
  if (!L.female && lookKey !== 'assassin')   // 辮子
    onChest(new THREE.BoxGeometry(0.045, 0.42, 0.035), '#121212', 0, M.collarY - 0.17, M.box.cb - 0.02, 0.05);
  const hat = L.hat;
  if (hat === 'official' || hat === 'emperor') {
    onHead(new THREE.CylinderGeometry(0.21, 0.24, 0.06, seg + 2), hat === 'emperor' ? '#c9a03a' : '#1b1b1b', 0, 1.71, 0);
    onHead(new THREE.ConeGeometry(0.17, 0.15, seg + 2), '#b3261e', 0, 1.8, 0);
    onHead(new THREE.SphereGeometry(0.045, 8, 6), hat === 'emperor' ? '#fff3c4' : (L.bead ?? '#d6372b'), 0, 1.9, 0);
    if (hat === 'emperor') onHead(new THREE.ConeGeometry(0.03, 0.16, 6), '#e0b24f', 0, 2.0, 0);
    if (L.feather) onHead(new THREE.BoxGeometry(0.05, 0.32, 0.02), '#2e6a5a', 0, 1.76, -0.18, -0.9);
  } else if (hat === 'helmet') {
    onHead(new THREE.SphereGeometry(0.17, seg, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#c8a03a', 0, 1.64, 0);
    onHead(new THREE.ConeGeometry(0.025, 0.4, 6), '#c8a03a', 0, 1.98, 0);
    onHead(new THREE.ConeGeometry(0.05, 0.12, 8), '#b3261e', 0, 1.85, 0);
  } else if (hat === 'eunuch' || hat === 'cap') {
    onHead(new THREE.CylinderGeometry(0.15, 0.16, 0.12, seg), hat === 'cap' ? '#e8e2d2' : '#161616', 0, 1.71, 0);
  } else if (hat === 'maid' || hat === 'consort') {
    const tall = hat === 'consort';
    onHead(new THREE.BoxGeometry(tall ? 0.5 : 0.44, tall ? 0.3 : 0.16, 0.07), '#161616', 0, tall ? 1.86 : 1.77, -0.02);
    onHead(new THREE.SphereGeometry(0.06, 8, 6), '#d9435a', 0.16, tall ? 1.88 : 1.81, 0.04);
    if (tall) onHead(new THREE.SphereGeometry(0.05, 8, 6), '#f2ead2', -0.14, 1.9, 0.04);
    onHead(new THREE.SphereGeometry(0.1, seg - 2, 8), '#161616', 0, 1.65, -0.08);
  } else if (hat === 'bun') {
    onHead(new THREE.SphereGeometry(0.09, seg - 2, 8), '#3a3a3a', 0, 1.72, -0.06);
  } else if (hat === 'mask') {
    onHead(new THREE.SphereGeometry(0.155, seg, 9, 0, Math.PI * 2, 0, Math.PI * 0.55), '#15151a', 0, 1.6, 0);
    onHead(new THREE.BoxGeometry(0.3, 0.1, 0.05), '#15151a', 0, 1.55, 0.12);
  }
  return out;
}
function rigid(geo, color, p, rx, rz, s, bone) {
  let g = geo.index ? geo.toNonIndexed() : geo;
  g.applyMatrix4(new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz)), new THREE.Vector3(s, s, s)));
  const n = g.attributes.position.count, c = new THREE.Color(color);
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => [c.r, c.g, c.b][i % 3]), 3));
  g.setAttribute('texMask', new THREE.BufferAttribute(new Float32Array(n), 1));
  const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { si[i * 4] = bone; sw[i * 4] = 1; }
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  if (geo !== g) geo.dispose();
  return g;
}

function lookGeometry(lookKey, lod) {
  const L = LOOKS[lookKey] ?? LOOKS.minister;
  const parts = [paintBody(B.lods[lod], L), skirt(L), ...accessories(lookKey, L, lod === 1)];
  const g = mergeGeometries(parts, false);
  parts.forEach(p => p.dispose());
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.4);
  return g;
}

/** 袍服材質：貼圖只套在 texMask=1 的頂點，其餘（臉、手、靴、帽、領袖口）用頂點色 → 一個材質就夠 */
const loader = new THREE.TextureLoader();
function robeMaterial(lookKey) {
  const L = LOOKS[lookKey] ?? LOOKS.minister;
  if (mats[L.robe]) return mats[L.robe];
  let done; const ready = new Promise(r => done = r);
  const t = loader.load(ART + `robe/${L.robe}.jpg`, done, undefined, done);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4;
  const m = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.62, metalness: 0.04, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float texMask;\nvarying float vTexMask;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTexMask = texMask;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vTexMask;')
      .replace('#include <map_fragment>', '#ifdef USE_MAP\n  diffuseColor *= mix(vec4(1.0), texture2D(map, vMapUv), vTexMask);\n#endif');
  };
  m.customProgramCacheKey = () => 'zijin-robe';
  m.userData.ready = ready;
  return (mats[L.robe] = m);
}

function template(lookKey) {
  if (templates[lookKey]) return templates[lookKey];
  const L = LOOKS[lookKey] ?? LOOKS.minister;
  const t = SkeletonUtils.clone(B.scene);
  let mesh = null; t.traverse(o => { if (o.isSkinnedMesh) mesh = o; });
  const geos = [lookGeometry(lookKey, 0), lookGeometry(lookKey, 1)];
  mesh.geometry = geos[0]; mesh.material = robeMaterial(lookKey);
  mesh.castShadow = true; mesh.receiveShadow = false;
  mesh.boundingSphere = geos[0].boundingSphere.clone();
  t.scale.setScalar(L.s ?? 1);
  return (templates[lookKey] = { obj: t, geos });
}

// ── 每個人物一副骨架＋動作混合器 ──
export class Rig {
  constructor(lookKey) {
    const tp = template(lookKey);
    this.look = lookKey; this.L = LOOKS[lookKey] ?? LOOKS.minister; this.geos = tp.geos; this.lod = 0;
    this.obj = SkeletonUtils.clone(tp.obj);
    this.obj.traverse(o => { if (o.isSkinnedMesh) this.mesh = o; });
    this.mixer = new THREE.AnimationMixer(this.obj);
    this.w = new Map(); this.base = null; this.baseName = ''; this.shot = null; this.acc = 0;
  }
  bone(name) { return this.obj.getObjectByName(name); }
  act(name) { return this.mixer.clipAction(B.clips[name]); }
  setLod(far) { const l = far ? 1 : 0; if (l !== this.lod) { this.lod = l; this.mesh.geometry = this.geos[l]; } }
  _want(a, target) {
    if (!this.w.has(a)) { a.enabled = true; a.setEffectiveWeight(0); a.play(); }
    this.w.set(a, target);
  }
  /** 循環動作（待機、走、跑、坐、跪…），切換時交叉淡化 */
  loop(name, ts = 1) {
    const a = this.act(name); a.timeScale = ts;
    if (this.baseName === name) return this;
    if (this.base) this.w.set(this.base, 0);
    const fresh = !this.w.has(a);
    a.setLoop(THREE.LoopRepeat, Infinity); this._want(a, this.shot ? 0 : 1);
    if (fresh) a.time = Math.random() * a.getClip().duration;   // 錯開步伐
    this.base = a; this.baseName = name;
    return this;
  }
  /** 單次動作（揮擊、受擊、倒地）；hold = 停在最後一格 */
  once(name, ts = 1, hold = false) {
    const a = this.act(name);
    if (this.shot && this.shot !== a) this.w.set(this.shot, 0);
    a.reset(); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; a.timeScale = ts;
    this._want(a, 1); a.play();
    this.shot = a; this.hold = hold; this.left = a.getClip().duration / ts;
    if (this.base) this.w.set(this.base, 0);
    return this;
  }
  get busy() { return !!this.shot; }
  update(dt, every = 1) {
    if (this.shot && !this.hold) {
      this.left -= dt;
      if (this.left <= 0.12) { this.w.set(this.shot, 0); this.shot = null; if (this.base) this.w.set(this.base, 1); }
    }
    this.acc += dt;
    if (every > 1 && (this.tick = (this.tick ?? 0) + 1) % every) return;
    const d = this.acc; this.acc = 0;
    const k = 1 - Math.exp(-d * 12);
    for (const [a, t] of this.w) {
      let w = a.getEffectiveWeight(); w += (t - w) * k; if (Math.abs(t - w) < 0.02) w = t;
      if (t === 0 && w === 0) { a.stop(); this.w.delete(a); continue; }
      a.setEffectiveWeight(w);
    }
    this.mixer.update(d);
  }
  dispose() { this.mixer.stopAllAction(); this.mixer.uncacheRoot(this.obj); this.obj.removeFromParent(); }
}

/** 依移動速度挑走／慢跑／疾奔，並讓步伐配合速度（動作是原地的） */
export function locomotion(rig, speed) {
  if (speed < 0.15) return rig.loop('Idle_Loop');
  if (speed < 2.2) return rig.loop(rig.L.walk ?? 'Walk_Loop', THREE.MathUtils.clamp(speed / 1.3, 0.5, 1.7));
  if (speed < 5.2) return rig.loop('Jog_Fwd_Loop', THREE.MathUtils.clamp(speed / 3.6, 0.7, 1.5));
  return rig.loop('Sprint_Loop', THREE.MathUtils.clamp(speed / 6.4, 0.8, 1.4));
}

/** NPC 日程裡的姿勢 → 動作 */
export const POSE_CLIP = {
  stand: 'Idle_Loop', talk: 'Idle_Talking_Loop', sit: 'Sitting_Idle_Loop', kneel: 'Fixing_Kneeling',
  sweep: 'Push_Loop', drill: 'Sword_Attack', read: 'Spell_Simple_Idle_Loop',
};
