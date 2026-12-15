// 室內殿宇共用：地面、四壁、柱網、井口天花、藻井、窗光、宮燈、暖光，以及常用陳設。
import * as THREE from 'three';
import { cylGeo } from './builder.js';
import { hangingLantern } from './palace.js';
import { plaqueMesh, picturePlane } from './materials.js';

/**
 * 室內殿堂（門在 +Z 牆正中）。o: { w, d, h, floor, plaque, caisson, cols:[xs], colZ:[zs], dragonCols, carpet }
 * 回傳 { doorBox, inside(z) }
 */
export function hallInterior(b, o) {
  const { w, d, h = 9, floor = 'goldBrick', plaque, caisson = false, cols = [], colZ = [], dragonCols = () => false, carpet = 0 } = o;
  const hw = w / 2, hd = d / 2;
  b.box([0, -0.25, 0], [w + 1, 0.5, d + 1], floor);
  if (carpet) b.box([0, 0.02, 0], [carpet, 0.04, d - 2], 'carpet', { collide: false });
  b.box([0, h / 2, -hd - 0.25], [w + 1, h, 0.5], 'red');
  b.box([hw + 0.25, h / 2, 0], [0.5, h, d], 'red');
  b.box([-hw - 0.25, h / 2, 0], [0.5, h, d], 'red');
  const door = 4.6, side = (w - door) / 2;
  b.box([-(door / 2 + side / 2), h / 2, hd + 0.25], [side, h, 0.5], 'red');
  b.box([door / 2 + side / 2, h / 2, hd + 0.25], [side, h, 0.5], 'red');
  b.box([0, (h + 5.6) / 2, hd + 0.25], [door, h - 5.6, 0.5], 'red');
  // 南牆窗櫺透光、門外光
  b.box([0, 2.8, hd + 0.6], [door, 5.6, 0.1], 'window', { collide: false });
  for (let x = -hw + 3; x < hw - 2; x += 5) if (Math.abs(x) > door / 2 + 1.5) b.box([x, h * 0.45, hd - 0.02], [3.6, h * 0.5, 0.1], 'window', { collide: false });
  // 天花、額枋
  b.box([0, h + 0.3, 0], [w + 1, 0.6, d + 1], 'ceiling');
  b.box([0, h - 0.5, -hd + 0.1], [w, 1, 0.2], 'bandHexi', { collide: false });
  b.box([0, h - 0.5, hd - 0.1], [w, 1, 0.2], 'bandHexi', { collide: false });
  b.box([hw - 0.1, h - 0.5, 0], [0.2, 1, d], 'bandHexi', { collide: false });
  b.box([-hw + 0.1, h - 0.5, 0], [0.2, 1, d], 'bandHexi', { collide: false });
  if (caisson) { const c = picturePlane('tex/caisson.jpg', caisson, caisson, { metal: .4, rough: .4, emissive: .15 }); c.rotation.x = Math.PI / 2; b.place(c, [0, h - 0.02, o.caissonZ ?? 0]); }
  for (const x of cols) for (const z of colZ) {
    const dragon = dragonCols(x, z);
    b.add(cylGeo(0.5, 0.55, h, 14), dragon ? 'columnDragon' : 'column', [x, h / 2, z], undefined, true);
    b.add(cylGeo(0.75, 0.75, 0.25, 14), 'marble', [x, 0.12, z]);
  }
  if (plaque) b.place(plaqueMesh(plaque, false), [0, h - 2, -hd + 0.05]);
  return { doorBox: b.zone([0, 2, hd - 0.8], [door, 4, 2.6]) };
}

/** 寶座＋屏風（tier = 台階層數） */
export function throne(b, x, z, { tiers = 2, width = 7 } = {}) {
  let y = 0;
  for (let i = 0; i < tiers; i++) { b.box([x, y + 0.3, z - i * 0.3], [width - i * 1.6, 0.6, 4.4 - i * 0.6], i === tiers - 1 ? 'gold' : 'wood'); y += 0.6; }
  b.box([x, y + 0.45, z - 0.3], [2.2, 0.9, 1.4], 'gold');
  b.box([x, y + 0.55, z - 0.25], [1.6, 0.12, 1.1], 'silk', { collide: false });
  b.box([x, y + 1.5, z - 1.0], [2.4, 2.1, 0.25], 'gold');
  const s = picturePlane('tex/screen_dragon.png', width - 1, 3.8, { metal: .55, rough: .3, emissive: .08 });
  b.place(s, [x, y + 1.9, z - 1.95]);
  b.box([x, y + 1.9, z - 2.05], [width - 1, 3.8, 0.15], 'wood');
  return y;
}

/** 書案、几、櫃 */
export function desk(b, x, z, rot = 0, w = 2.2) {
  b.push(x, 0, z, rot);
  b.box([0, 0.78, 0], [w, 0.08, 1], 'wood');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box([sx * (w / 2 - 0.1), 0.38, sz * 0.4], [0.1, 0.76, 0.1], 'wood', { collide: false });
  b.collider([0, 0.4, 0], [w, 0.8, 1]);
  b.box([0.5, 0.86, 0.1], [0.5, 0.08, 0.35], 'silk', { collide: false });
  b.pop();
}
export function shelf(b, x, z, rot = 0, w = 3, h = 3) {
  b.push(x, 0, z, rot);
  b.box([0, h / 2, 0], [w, h, 0.6], 'wood');
  for (let i = 1; i < 4; i++) b.box([0, i * h / 4, 0.31], [w - 0.2, 0.06, 0.02], 'gold', { collide: false });
  b.pop();
}
export function bed(b, x, z, rot = 0) {
  b.push(x, 0, z, rot);
  b.box([0, 0.35, 0], [2.6, 0.7, 2], 'wood');
  b.box([0, 0.75, 0], [2.4, 0.12, 1.8], 'silk', { collide: false });
  b.box([0, 1.6, -0.95], [2.6, 2.6, 0.12], 'lattice', { collide: false });
  for (const sx of [-1.25, 1.25]) b.box([sx, 1.6, 0.9], [0.12, 2.6, 0.12], 'wood');
  b.box([0, 2.95, 0], [2.7, 0.12, 2.1], 'wood', { collide: false });
  b.pop();
}
export function lanterns(b, list, y) { for (const [x, z] of list) hangingLantern(b, x, y, z); }
export function warmLight(b, x, y, z, i = 50, dist = 30) { const l = new THREE.PointLight('#ffb36b', i, dist, 1.6); b.place(l, [x, y, z]); return l; }
export function incenseBurner(b, x, z) {
  b.add(cylGeo(0.45, 0.35, 0.7, 12), 'bronze', [x, 0.75, z], undefined, true);
  b.add(cylGeo(0.12, 0.2, 0.4, 8), 'bronze', [x, 0.2, z]);
  b.add(new THREE.SphereGeometry(0.2, 8, 6), 'bronze', [x, 1.2, z]);
}
