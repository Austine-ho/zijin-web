// 場景建構器：把同材質的幾何合併成一個 mesh（手機 draw call 少），碰撞體另外存成隱形 mesh。
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { getMat, HIDDEN, NO_SHADOW } from './materials.js';

export const DEG = Math.PI / 180;

/** 讓 Box 的 UV 以公尺計，貼圖不會因方塊大小被拉伸 */
export function worldUV(g, sx, sy, sz) {
  const uv = g.attributes.uv;
  const dims = [[sz, sy], [sz, sy], [sx, sz], [sx, sz], [sx, sy], [sx, sy]];
  for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) {
    const i = f * 4 + v; uv.setXY(i, uv.getX(i) * dims[f][0], uv.getY(i) * dims[f][1]);
  }
  return g;
}
export const boxGeo = (sx, sy, sz) => worldUV(new THREE.BoxGeometry(sx, sy, sz), sx, sy, sz);

/** 截頭方錐（屋頂）：底 wb×db、頂 wt×dt、高 h，中心在高度一半 */
export function frustumGeo(wb, db, h, wt, dt) {
  const g = new THREE.BoxGeometry(wb, h, db), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * wt / wb); p.setZ(i, p.getZ(i) * dt / db); }
  worldUV(g, wb, h, db);
  g.computeVertexNormals();
  return g;
}

/**
 * 中式曲面屋頂：上陡下緩的「舉折」凹曲線＋四角起翹。
 * 底 wb×db、頂 wt×dt、高 h；lift = 翼角起翹高度。中心在高度一半。
 */
export function roofGeo(wb, db, h, wt, dt, lift = null) {
  const sx = Math.max(4, Math.min(16, Math.round(wb / 3))), sz = Math.max(4, Math.min(12, Math.round(db / 3)));
  const g = new THREE.BoxGeometry(wb, h, db, sx, 6, sz), p = g.attributes.position;
  worldUV(g, wb, h, db);
  const L = lift ?? Math.min(1.6, h * 0.28);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const f = y / h + 0.5;                       // 0 = 簷口、1 = 屋脊
    const k = 1 - (1 - f) * (1 - f);             // 越往下越緩
    const nx = x / (wb / 2), nz = z / (db / 2);
    const hx = (wt + (wb - wt) * (1 - k)) / 2, hz = (dt + (db - dt) * (1 - k)) / 2;
    const ax = Math.abs(nx), az = Math.abs(nz);
    // 起翹：越接近四角、越接近簷口越高；簷口中段微微下垂
    const cornerXZ = Math.pow(ax, 5) * Math.pow(az, 5);
    const up = (1 - f) * L * (0.6 * cornerXZ + 0.12 * (Math.pow(ax, 8) + Math.pow(az, 8)));
    p.setXYZ(i, nx * hx * (1 + 0.04 * cornerXZ * (1 - f)), y + up, nz * hz * (1 + 0.04 * cornerXZ * (1 - f)));
  }
  g.computeVertexNormals();
  return g;
}

/** 圓柱，UV 以公尺計（u = 周長、v = 高） */
export function cylGeo(r1, r2, h, seg = 12, open = false) {
  const g = new THREE.CylinderGeometry(r1, r2, h, seg, 1, open), uv = g.attributes.uv;
  const c = Math.PI * (r1 + r2);
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * c, uv.getY(i) * h);
  return g;
}

export class Builder {
  constructor(parent) {
    this.root = new THREE.Group();
    this.root.name = 'zone';
    parent.add(this.root);
    this.lists = new Map();
    this.colliders = [];
    this.stack = [{ m: new THREE.Matrix4(), yaw: 0 }];
    this.ghostDepth = 0;   // >0 時不產生碰撞（借景用）
    this.footprints = [];  // 每個幾何的世界 AABB＋材質（草地遮罩用）
  }
  get top() { return this.stack[this.stack.length - 1]; }
  push(x = 0, y = 0, z = 0, rotYdeg = 0) {
    const m = new THREE.Matrix4().makeRotationY(rotYdeg * DEG).setPosition(x, y, z);
    this.stack.push({ m: this.top.m.clone().multiply(m), yaw: this.top.yaw + rotYdeg * DEG });
  }
  pop() { this.stack.pop(); }
  ghost(fn) { this.ghostDepth++; try { return fn(); } finally { this.ghostDepth--; } }

  local(pos = [0, 0, 0], rot = [0, 0, 0]) {
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(...pos),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0] * DEG, rot[1] * DEG, rot[2] * DEG)),
      new THREE.Vector3(1, 1, 1));
    return this.top.m.clone().multiply(m);
  }

  /** 加入一個幾何（會被合併）；collide = 同時建立碰撞體 */
  add(geo, mat, pos, rot, collide = false) {
    const m = this.local(pos, rot);
    const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(m);
    g.computeBoundingBox(); this.footprints.push([mat, g.boundingBox.clone()]);
    if (!this.lists.has(mat)) this.lists.set(mat, []);
    this.lists.get(mat).push(g);
    if (collide && !this.ghostDepth) this._collider(geo, m);
    else geo.dispose();
  }
  box(pos, size, mat, { rot, collide = true } = {}) { this.add(boxGeo(...size), mat, pos, rot, collide); }
  /** 只有碰撞、看不見（邊界空氣牆等） */
  collider(pos, size, rot) { if (!this.ghostDepth) this._collider(new THREE.BoxGeometry(...size), this.local(pos, rot)); }
  _collider(geo, m) {
    const mesh = new THREE.Mesh(geo, HIDDEN);
    mesh.matrixAutoUpdate = false; mesh.matrix.copy(m); mesh.visible = false;
    this.root.add(mesh); mesh.updateMatrixWorld(true);
    geo.computeBoundingSphere(); geo.computeBoundingBox();
    this.colliders.push(mesh);
  }

  /** 種樹（ez-tree，main.js 載入時統一以 InstancedMesh 繪製）：species 見 forest.js */
  plant(species, x, y, z, s = 1, seed = 1, collide = true) {
    (this.trees ??= []).push({ species, m: this.local([x, y, z], [0, (seed * 137) % 360, 0]), s, seed, far: this.ghostDepth > 0 });
    if (collide && !this.ghostDepth && species !== 'bush') this._collider(new THREE.BoxGeometry(0.5 * s, 3 * s, 0.5 * s), this.local([x, y + 1.5 * s, z]));
  }
  /** 擺 Poly Haven 模型：id、part（只取模型中的某個子物件，名稱見 ph_meta.js）、box = [w,h,d] 碰撞尺寸（公尺，未縮放）或 null */
  prop(id, x, y, z, rotYdeg = 0, s = 1, { part = null, box = null } = {}) {
    (this.props ??= []).push({ id, part, m: this.local([x, y, z], [0, rotYdeg, 0]), s });
    if (box && !this.ghostDepth) this._collider(new THREE.BoxGeometry(box[0] * s, box[1] * s, box[2] * s), this.local([x, y + box[1] * s / 2, z], [0, rotYdeg, 0]));
  }
  point(x, y, z) { return new THREE.Vector3(x, y, z).applyMatrix4(this.top.m); }
  yaw(deg = 0) { return this.top.yaw + deg * DEG; }
  /** 本地座標的方塊 → 世界 AABB（觸發區用） */
  zone(pos, size) {
    const h = size.map(v => v / 2);
    return new THREE.Box3(new THREE.Vector3(-h[0], -h[1], -h[2]), new THREE.Vector3(h[0], h[1], h[2])).applyMatrix4(this.local(pos));
  }
  /** 放入獨立物件（匾額、水面、燈光） */
  place(obj, pos = [0, 0, 0], rotYdeg = 0) {
    const m = this.local(pos, [0, rotYdeg, 0]).multiply(new THREE.Matrix4().compose(obj.position, obj.quaternion, obj.scale));
    m.decompose(obj.position, obj.quaternion, obj.scale);
    this.root.add(obj);
    if (obj.name === 'water') { obj.updateMatrixWorld(true); this.footprints.push(['water', new THREE.Box3().setFromObject(obj)]); }
    return obj;
  }

  finish() {
    for (const [key, list] of this.lists) {
      const merged = mergeGeometries(list, false);
      list.forEach(g => g.dispose());
      if (!merged) { console.warn('合併失敗', key); continue; }
      merged.computeBoundingSphere();
      const mesh = new THREE.Mesh(merged, getMat(key));
      mesh.name = 'static_' + key;
      mesh.castShadow = !NO_SHADOW.has(key);
      mesh.receiveShadow = true;
      this.root.add(mesh);
    }
    this.lists.clear();
  }

  dispose() {
    this.root.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (const m of mats) if (m.userData?.own) { m.map?.dispose(); m.dispose(); }
    });
    this.root.removeFromParent();
  }
}
