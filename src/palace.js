// 模組化宮殿零件：台基（須彌座）、殿身、柱、斗栱彩畫、曲面屋頂（廡殿／攢尖、單簷／重簷）、
// 宮牆、坡道、欄杆、燈、缸、樹、假山、亭子、院落、借景。所有表面都用 art/tex/ 的貼圖。
import * as THREE from 'three';
import { frustumGeo, roofGeo, cylGeo, DEG } from './builder.js';
import { plaqueMesh } from './materials.js';

/**
 * 殿宇。本地座標：正面朝 +Z。回傳門口、屋脊等世界座標供傳送點／出生點使用。
 * o: { x,y,z,rot, w,d, terrace:[{h,pad}], bodyH, roofH, double, roofType:'hip'|'pyramid',
 *      columns, plaque, stairs, stairW, doorW, roofMat, overhang, hexi, wallMat, rails }
 */
export function hall(b, o) {
  const {
    x = 0, y = 0, z = 0, rot = 0, w, d,
    terrace = [{ h: 1.2, pad: 2.5 }], bodyH = 7, roofH = 6, double = false, roofType = 'hip',
    columns = true, plaque = null, stairs = true, doorW = 3.2, roofMat = 'roof', overhang = 2.2,
    lattice = true, darkDoor = false, hexi = false, wallMat = 'red', rails = false, ridgeBeasts = true,
  } = o;
  b.push(x, y, z, rot);
  const bandMat = hexi ? 'bandHexi' : 'band';

  // 台基（須彌座），由下往上；每層頂緣一圈雕花帶
  let ty = 0;
  terrace.forEach((t) => {
    const tw = w + 2 * t.pad, td = d + 2 * t.pad;
    b.box([0, ty + t.h / 2, 0], [tw, t.h, td], 'marble');
    if (t.h > 0.6) for (const [px, pz, sx, sz] of [[0, td / 2 + 0.03, tw, 0.06], [0, -td / 2 - 0.03, tw, 0.06], [tw / 2 + 0.03, 0, 0.06, td], [-tw / 2 - 0.03, 0, 0.06, td]])
      b.box([px, ty + t.h - 0.32, pz], [sx, 0.55, sz], 'carved', { collide: false });
    if (rails && t.h > 0.6) {
      const hw = tw / 2 - 0.2, hd = td / 2 - 0.2, gap = (o.stairW ?? 6) / 2 + 0.3;
      railing(b, -hw, -hd, hw, -hd, ty + t.h); railing(b, -hw, -hd, -hw, hd, ty + t.h); railing(b, hw, -hd, hw, hd, ty + t.h);
      railing(b, -hw, hd, -gap, hd, ty + t.h); railing(b, gap, hd, hw, hd, ty + t.h);
    }
    ty += t.h;
  });
  const topPad = terrace.length ? terrace[terrace.length - 1].pad : 0;
  const zEdge = d / 2 + topPad;
  let stairsBottomZ = zEdge;
  if (stairs && ty > 0.05) {
    const sl = 26 * DEG, run = ty / Math.tan(sl), len = Math.hypot(run, ty) + 0.3;
    const sw = o.stairW ?? Math.min(8, Math.max(3, w * 0.22));
    b.box([0, ty / 2 - 0.17, zEdge + run / 2], [sw, 0.3, len], 'marble', { rot: [sl / DEG, 0, 0] });
    if (ty > 1) b.box([0, ty / 2, zEdge + run / 2], [Math.min(2.6, sw * 0.4), 0.05, len - 0.4], 'dragonRamp', { rot: [sl / DEG, 0, 0], collide: false });
    stairsBottomZ = zEdge + run;
  }

  // 殿身：前有廊（柱列）
  const porch = columns ? 2.2 : 0;
  const bd = d - porch, bz = -porch / 2, fz = bz + bd / 2;
  b.box([0, ty + bodyH / 2, bz], [w, bodyH, bd], wallMat);
  const doorH = Math.min(bodyH * 0.72, 6);
  b.box([0, ty + doorH / 2, fz + 0.07], [doorW, doorH, 0.14], darkDoor ? 'dark' : 'door', { collide: false });
  const bays = Math.max(3, Math.round(w / 5.2) | 1), bayW = w / bays;
  if (lattice) {
    for (let i = 0; i < bays; i++) {
      const bx = -w / 2 + bayW * (i + 0.5);
      if (Math.abs(bx) < doorW / 2 + 0.2) continue;
      b.box([bx, ty + bodyH * 0.48, fz + 0.06], [bayW * 0.78, bodyH * 0.6, 0.12], 'lattice', { collide: false });
    }
  }
  if (columns) {
    for (let i = 0; i <= bays; i++) {
      const cx = -w / 2 + bayW * i;
      b.add(cylGeo(0.4, 0.45, bodyH, 12), 'column', [cx, ty + bodyH / 2, d / 2 - 0.55], undefined, true);
      b.add(cylGeo(0.62, 0.62, 0.3, 12), 'marble', [cx, ty + 0.15, d / 2 - 0.55]);
    }
  }

  // 額枋彩畫＋斗栱層
  let yt = ty + bodyH;
  b.box([0, yt + 0.45, 0], [w + 0.4, 0.9, d + 0.4], bandMat, { collide: false });
  b.box([0, yt + 1.45, 0], [w + 1.2, 1.1, d + 1.2], 'dougong', { collide: false });
  b.box([0, yt + 1.0, 0], [w, 2, d], wallMat);
  yt += 2.0;

  // 屋頂
  let baseW = w + 2 * overhang, baseD = d + 2 * overhang, frontZ = d / 2;
  if (double) {
    const w2 = w * 0.82, d2 = d * 0.7, h1 = Math.max(1.5, roofH * 0.33);
    b.add(roofGeo(baseW, baseD, h1, w2 + 0.3, d2 + 0.3, h1 * 0.55), roofMat, [0, yt + h1 / 2, 0], undefined, true);
    yt += h1;
    b.box([0, yt + 0.9, 0], [w2, 1.8, d2], wallMat);
    b.box([0, yt + 0.5, 0], [w2 + 0.1, 0.8, d2 + 0.1], bandMat, { collide: false });
    b.box([0, yt + 1.6, 0], [w2 + 0.7, 0.9, d2 + 0.7], 'dougong', { collide: false });
    frontZ = d2 / 2;
    if (plaque) b.place(plaqueMesh(plaque, true), [0, yt + 0.2, d2 / 2 + 0.5]);
    yt += 2.1;
    baseW = w2 + 2 * overhang * 0.9; baseD = d2 + 2 * overhang * 0.9;
  } else if (plaque) {
    b.place(plaqueMesh(plaque, true), [0, ty + bodyH - 0.6, d / 2 + 0.3]);
  }
  const pyramid = roofType === 'pyramid';
  const wt = pyramid ? 0.6 : Math.max(0.6, baseW - baseD * 0.92);
  const dt = pyramid ? 0.6 : 0.5;
  b.add(roofGeo(baseW, baseD, roofH, wt, dt), roofMat, [0, yt + roofH / 2, 0], undefined, true);
  const ridgeY = yt + roofH;
  if (pyramid) {
    b.add(new THREE.SphereGeometry(0.6, 12, 10), 'gold', [0, ridgeY + 0.55, 0]);
    b.add(cylGeo(0.12, 0.35, 1.2, 8), 'gold', [0, ridgeY + 1.4, 0]);
  } else {
    b.box([0, ridgeY + 0.35, 0], [wt + 0.6, 0.75, 0.75], 'ridge');
    if (wt > 2) for (const s of [-1, 1]) {
      b.box([s * (wt / 2 + 0.1), ridgeY + 1.0, 0], [0.5, 1.7, 0.85], 'ridge', { collide: false });   // 正吻
      b.box([s * (wt / 2 + 0.1), ridgeY + 1.95, 0.2], [0.35, 0.4, 0.4], 'ridge', { collide: false });
    }
    // 垂脊（沿屋角往下）＋脊獸
    if (ridgeBeasts) for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const x0 = sx * wt / 2, z0 = sz * dt / 2, x1 = sx * (baseW / 2 - 0.4), z1 = sz * (baseD / 2 - 0.4);
      const hd = Math.hypot(x1 - x0, z1 - z0), len = Math.hypot(hd, roofH * 0.9);
      const yaw = Math.atan2(x1 - x0, z1 - z0), pitch = Math.atan2(roofH * 0.9, hd);
      b.push((x0 + x1) / 2, yt + roofH * 0.55, (z0 + z1) / 2, yaw / DEG);
      b.box([0, 0, 0], [0.38, 0.45, len], 'ridge', { rot: [pitch / DEG, 0, 0], collide: false });
      for (let k = 0; k < 4; k++) {
        const along = len * 0.3 + k * 0.55;
        b.box([0, -Math.sin(pitch) * along + 0.35, Math.cos(pitch) * along * 0.98], [0.22, 0.34, 0.26], 'ridge', { collide: false });
      }
      b.pop();
    }
  }

  const res = {
    terraceTop: b.point(0, ty, 0).y,
    door: b.point(0, ty, fz + 3.2),
    doorYaw: b.yaw(0),
    doorTrigger: b.zone([0, ty + 1.5, fz + 1.2], [doorW + 1.6, 3, 2.6]),
    stairsBottom: b.point(0, 0, stairsBottomZ + 1.2),
    roofTop: b.point(0, ridgeY + 0.75, 0),
    roofZone: b.zone([0, ridgeY, 0], [Math.max(wt, 2) + 5, 5, 7]),
    front: frontZ,
  };
  b.pop();
  return res;
}

/** 宮牆（朱紅牆身、灰磚下鹼、琉璃瓦牆帽） */
export function wall(b, x1, z1, x2, z2, { h = 8, t = 2.2, mat = 'red', roofMat = 'roof' } = {}) {
  const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
  b.push((x1 + x2) / 2, 0, (z1 + z2) / 2, Math.atan2(-dz, dx) / DEG);
  b.box([0, h / 2, 0], [len, h, t], mat);
  b.box([0, 0.6, 0], [len + 0.02, 1.2, t + 0.12], 'brick', { collide: false });
  b.box([0, h + 0.12, 0], [len + 0.2, 0.24, t + 0.5], 'dougong', { collide: false });
  b.add(roofGeo(len + 0.8, t + 1.6, 1.0, len + 0.6, 0.3, 0.05), roofMat, [0, h + 0.74, 0], undefined, true);
  b.pop();
}

/** 坡道（從 from 走到 to） */
export function ramp(b, from, to, width, mat = 'marble', th = 0.35) {
  const dx = to[0] - from[0], dy = to[1] - from[1], dz = to[2] - from[2];
  const hd = Math.hypot(dx, dz), len = Math.hypot(hd, dy) + 0.3;
  b.push((from[0] + to[0]) / 2, (from[1] + to[1]) / 2 - th / 2, (from[2] + to[2]) / 2, Math.atan2(dx, dz) / DEG);
  b.box([0, 0, 0], [width, th, len], mat, { rot: [-Math.atan2(dy, hd) / DEG, 0, 0] });
  b.pop();
}

/** 漢白玉欄杆（欄板＋望柱） */
export function railing(b, x1, z1, x2, z2, y = 0, { collide = true, h = 0.9 } = {}) {
  const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
  if (len < 0.2) return;
  b.push((x1 + x2) / 2, y, (z1 + z2) / 2, Math.atan2(-dz, dx) / DEG);
  b.box([0, h * 0.5, 0], [len, h * 0.8, 0.2], 'balustrade', { collide });
  b.box([0, h * 0.95, 0], [len, 0.1, 0.26], 'marble', { collide: false });
  const n = Math.max(1, Math.round(len / 1.8));
  for (let i = 0; i <= n; i++) {
    const px = -len / 2 + len * i / n;
    b.box([px, h * 0.6, 0], [0.26, h * 1.2, 0.26], 'marble', { collide: false });
    b.add(new THREE.SphereGeometry(0.17, 8, 6), 'marble', [px, h * 1.28, 0]);
  }
  b.pop();
}

/** 石燈柱 */
export function lanternPost(b, x, y, z) {
  b.add(cylGeo(0.16, 0.2, 2.4, 8), 'marble', [x, y + 1.2, z], undefined, true);
  b.box([x, y + 2.75, z], [0.62, 0.7, 0.62], 'lantern', { collide: false });
  b.add(frustumGeo(0.95, 0.95, 0.35, 0.15, 0.15), 'roof', [x, y + 3.28, z]);
}

/** 宮燈（懸掛） */
export function hangingLantern(b, x, y, z) {
  b.box([x, y + 1.2, z], [0.04, 2.4, 0.04], 'dark', { collide: false });
  b.add(cylGeo(0.45, 0.45, 0.9, 10, true), 'lantern', [x, y, z]);
  b.add(cylGeo(0.3, 0.48, 0.18, 10), 'gold', [x, y + 0.52, z]);
  b.add(cylGeo(0.48, 0.3, 0.18, 10), 'gold', [x, y - 0.52, z]);
}

/** 吉祥缸（銅缸） */
export function vat(b, x, y, z) {
  b.add(cylGeo(0.95, 0.75, 1.15, 14), 'bronze', [x, y + 0.58, z], undefined, true);
  for (const s of [-1, 1]) b.add(new THREE.TorusGeometry(0.16, 0.05, 6, 10), 'bronze', [x + s * 0.98, y + 0.85, z], [0, 90, 0]);
  b.box([x, y + 0.08, z], [1.9, 0.16, 1.9], 'marble', { collide: false });
}

/** 銅獅（簡化） */
export function lion(b, x, y, z, faceDeg) {
  b.push(x, y, z, faceDeg);
  b.box([0, 0.7, 0], [1.9, 1.4, 2.6], 'carved');
  b.box([0, 1.9, -0.2], [1.1, 1.1, 1.7], 'bronze', { collide: false });
  b.add(new THREE.SphereGeometry(0.62, 12, 10), 'bronze', [0, 2.75, 0.45]);
  b.add(new THREE.SphereGeometry(0.3, 8, 6), 'bronze', [0.45, 1.6, 0.9]);
  b.pop();
}

/** 旗杆 */
export function flag(b, x, y, z, h = 6) {
  b.add(cylGeo(0.07, 0.09, h, 6), 'wood', [x, y + h / 2, z], undefined, true);
  b.add(new THREE.PlaneGeometry(1.6, 1.0), 'cloth', [x + 0.8, y + h - 0.7, z]);
}

/** 古柏／松：樹幹＋多層樹冠 */
export function tree(b, x, y, z, s = 1, collide = true) {
  // 宮中以古柏、油松為主，間有國槐（ez-tree 生成）
  const h = Math.abs(Math.round(x * 7.3 + z * 3.1));
  b.plant(h % 5 === 0 ? 'huai' : h % 3 === 0 ? 'pine' : 'cypress', x, y, z, s, h, collide);
}

/** 太湖石假山 */
export function rockery(b, x, y, z, s = 1, seed = 1) {
  let r = seed; const rn = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 6; i++) {
    const g = new THREE.DodecahedronGeometry((0.9 + rn() * 0.9) * s, 0);
    g.scale(1, 1.3 + rn(), 1);
    b.add(g, 'rock', [x + (rn() - .5) * 3 * s, y + (0.8 + rn() * 1.6) * s, z + (rn() - .5) * 3 * s], [rn() * 60, rn() * 180, rn() * 40], i < 3);
  }
}

/** 亭子（四角攢尖） */
export function pavilion(b, x, y, z, { size = 5, h = 3.6, roofMat = 'roof', rot = 0 } = {}) {
  b.push(x, y, z, rot);
  b.box([0, 0.3, 0], [size + 1.4, 0.6, size + 1.4], 'marble');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(cylGeo(0.2, 0.22, h, 10), 'column', [sx * size / 2, 0.6 + h / 2, sz * size / 2], undefined, true);
  b.box([0, 0.6 + h - 0.3, 0], [size + 0.4, 0.6, size + 0.4], 'band', { collide: false });
  b.add(roofGeo(size + 3, size + 3, 2.6, 0.5, 0.5, 0.9), roofMat, [0, 0.6 + h + 1.3, 0], undefined, true);
  b.add(new THREE.SphereGeometry(0.4, 10, 8), 'gold', [0, 0.6 + h + 2.8, 0]);
  b.pop();
}

/** 花圃 */
export function flowerBed(b, x, z, w, d) {
  b.box([x, 0.25, z], [w + 0.4, 0.5, d + 0.4], 'marble');
  b.box([x, 0.52, z], [w, 0.06, d], 'flowers', { collide: false });
  flowersOn(b, x, z, w, d, 0.55, Math.round(x * 3 + z));
}
/** 在一塊地上種花草（Poly Haven 長春花、白屈菜、蕨） */
export function flowersOn(b, x, z, w, d, y = 0, seed = 1) {
  let r = seed * 9301 + 49297; const rn = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  const n = Math.max(2, Math.round(w * d / 1.6));
  for (let i = 0; i < n; i++) {
    const k = rn(), px = x + (rn() - 0.5) * (w - 0.5), pz = z + (rn() - 0.5) * (d - 0.5);
    if (k < 0.5) b.prop('periwinkle_plant', px, y, pz, rn() * 360, 1.4 + rn() * 0.6, { part: `periwinkle_plant_0${1 + Math.floor(rn() * 6)}_LOD0` });
    else if (k < 0.8) b.prop('celandine_01', px, y, pz, rn() * 360, 1.6 + rn() * 0.8, { part: `celandine_01_${'abcde'[Math.floor(rn() * 5)]}_LOD0` });
    else b.prop('fern_02', px, y, pz, rn() * 360, 1 + rn() * 0.4, { part: `fern_02_${'abcd'[Math.floor(rn() * 4)]}` });
  }
}

/**
 * 院落：四面宮牆、南面宮門、北面正殿、東西配殿。座標皆為院落本地（南 = +Z）。
 * o: { x, z, rot, w, d, main:{...hall}, side:{w,d}|null, gate:{name}|null, roofMat, ground, open:['n',...] }
 */
export function compound(b, o) {
  const { x = 0, z = 0, w, d, roofMat = 'roof', ground = 'pavingBrick', wallH = 6.5, gateGap = 6, open = [] } = o;
  b.push(x, 0, z, o.rot ?? 0);
  b.box([0, 0.02, 0], [w - 2, 0.04, d - 2], ground, { collide: false });
  const hw = w / 2, hd = d / 2, g = gateGap / 2;
  const segs = { n: [[-hw, -hd, hw, -hd]], e: [[hw, -hd, hw, hd]], w: [[-hw, -hd, -hw, hd]], s: [[-hw, hd, -g - 2, hd], [g + 2, hd, hw, hd]] };
  for (const [side, list] of Object.entries(segs)) if (!open.includes(side)) for (const s of list) wall(b, ...s, { h: wallH, t: 1.4, roofMat });
  let gate = null, main = null;
  if (o.gate !== null && !open.includes('s')) gate = gatehouse(b, 0, hd, { gap: gateGap + 4, name: o.gate?.name, roofMat, h: wallH });
  if (o.main) main = hall(b, { z: -hd + (o.main.d ?? 12) / 2 + 4.5, roofMat, ...o.main });
  if (o.side) for (const s of [-1, 1]) hall(b, { x: s * (hw - o.side.d / 2 - 3), z: o.side.z ?? 1, rot: -s * 90, w: o.side.w, d: o.side.d,
    terrace: [{ h: 0.5, pad: 0.8 }], bodyH: 4.2, roofH: 2.8, stairs: false, roofMat, overhang: 1.4, ridgeBeasts: false });
  b.pop();
  return { main, gate };
}

/** 可走過的宮門（門洞敞開，兩扇朱門向內開） */
export function gatehouse(b, x, z, { gap = 8, name = null, roofMat = 'roof', h = 6.5, rot = 0 } = {}) {
  b.push(x, 0, z, rot);
  const g = gap / 2, open = gap - 3.2;
  for (const s of [-1, 1]) {
    b.box([s * (open / 2 + 0.8), h / 2, 0], [1.6, h, 2.6], 'red');
    b.box([s * (open / 2 + 0.8), 0.6, 0], [1.62, 1.2, 2.7], 'brick', { collide: false });
    b.box([s * (open / 2 - 0.1), 2.2, -1.6], [0.14, 4.4, 1.9], 'door', { rot: [0, s * 70, 0], collide: false });
  }
  b.box([0, h - 0.6, 0], [gap, 1.2, 2.6], 'red');
  b.box([0, h + 0.25, 0], [gap + 0.4, 0.5, 2.9], 'band', { collide: false });
  b.box([0, h + 0.75, 0], [gap + 0.9, 0.6, 3.4], 'dougong', { collide: false });
  b.add(roofGeo(gap + 3.4, 5.4, 2.2, gap - 1, 0.4, 0.5), roofMat, [0, h + 2.1, 0], undefined, true);
  b.box([0, h + 3.3, 0], [gap - 0.6, 0.5, 0.5], 'ridge', { collide: false });
  if (name) b.place(plaqueMesh(name, false), [0, h - 0.5, 1.35]);
  const res = { door: b.point(0, 0, 3), inside: b.point(0, 0, -3), yaw: b.yaw(0) };
  b.pop();
  return res;
}

/** 借景：圍牆外的低面數屋脊群，跳上屋頂時看得到連綿的琉璃瓦海 */
export function borrowedScenery(b, { minR, maxR, count, seed = 1, center = [0, 0], exclude = () => false, roofMat = 'roof' }) {
  let s = seed;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  b.ghost(() => {
    for (let i = 0, tries = 0; i < count && tries < count * 8; tries++) {
      const a = r() * Math.PI * 2, rad = minR + (maxR - minR) * r();
      const x = center[0] + Math.cos(a) * rad, z = center[1] + Math.sin(a) * rad;
      if (exclude(x, z)) continue;
      i++;
      const w = 14 + r() * 26, d = 9 + r() * 10, bh = 4 + r() * 5, rh = 3 + r() * 4;
      b.push(x, 0, z, r() < 0.5 ? 0 : 90);
      b.box([0, bh / 2, 0], [w, bh, d], 'red', { collide: false });
      b.box([0, bh + 0.4, 0], [w + 0.4, 0.8, d + 0.4], 'band', { collide: false });
      const bw = w + 3.6, bdd = d + 3.6;
      b.add(roofGeo(bw, bdd, rh, Math.max(0.6, bw - bdd * 0.92), 0.5), r() < 0.15 ? 'roofGreen' : roofMat, [0, bh + 0.8 + rh / 2, 0]);
      b.pop();
    }
  });
}
