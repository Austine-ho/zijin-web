// 樹：用 ez-tree（MIT，Daniel Greenheck）依樹種生成樹幹與葉片幾何，連同它內建的樹皮／葉片貼圖，
// 改用支援 InstancedMesh 的材質與風吹擺動，一個樹種只要兩次繪製（樹幹＋葉）。
import * as THREE from 'three';
import { Tree } from 'ez-tree';
import { quality } from './materials.js';

// 樹種：preset = ez-tree 預設、h = 目標高度（公尺）、leaf = 葉片種類、tint = 葉色、opts = 額外調整
export const SPECIES = {
  cypress: { preset: 'Pine Medium', h: 9, tint: '#a9c29b', bark: '#c9b8a8' },             // 古柏／油松（宮中最多）
  pine:    { preset: 'Pine Large', h: 13, tint: '#b9cfa6' },
  huai:    { preset: 'Ash Medium', h: 10, tint: '#d6ecb2' },                                 // 國槐
  oak:     { preset: 'Oak Medium', h: 9, tint: '#e2f0c4' },
  blossom: { preset: 'Oak Small', h: 5.5, leaf: 'aspen', tint: '#ffc2d4', bark: '#8a6f68' }, // 梅、海棠
  maple:   { preset: 'Oak Small', h: 6, leaf: 'aspen', tint: '#ff7a4a' },
  willow:  { preset: 'Aspen Medium', h: 8.5, leaf: 'ash', tint: '#eefbb0', barkType: 'willow',
             opts: o => { o.branch.force.direction = { x: 0, y: -1, z: 0 }; o.branch.force.strength = 0.035; o.branch.angle[2] = 110; o.leaves.count = Math.max(o.leaves.count, 14); } },
  bush:    { preset: 'Bush 1', h: 1.5, tint: '#d4e8b8' },
  bonsai:  { preset: 'Pine Small', h: 1.3, tint: '#a9c29b', opts: o => { o.branch.children[0] = 28; o.leaves.count = 14; } },  // 盆景松
  dead:    { preset: 'Ash Medium', h: 8, bark: '#a89c90', opts: o => { o.leaves.count = 0; } },
};
const VARIANTS = 3;
const cache = {};   // species|far → [{ branch, leaves, barkMat, leafMat }]
const shared = { uTime: { value: 0 } };

function windLeaves(mat) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = shared.uTime;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 ip = vec3(0.0);
        #ifdef USE_INSTANCING
          ip = instanceMatrix[3].xyz;
        #endif
        float ph = ip.x * 0.37 + ip.z * 0.21 + position.x * 0.9 + position.z * 0.7;
        float sway = sin(uTime * 1.5 + ph) * 0.6 + sin(uTime * 3.4 + ph * 1.7) * 0.25 + sin(uTime * 7.0 + ph * 2.3) * 0.1;
        float k = uv.y * (0.04 + position.y * 0.012);
        transformed.x += sway * k; transformed.z += sway * k * 0.6; transformed.y += abs(sway) * k * 0.2;`);
  };
}

function generate(name, far = false) {
  const ck = name + (far ? '|far' : '');
  if (cache[ck]) return cache[ck];
  const sp = SPECIES[name], out = [];
  for (let v = 0; v < VARIANTS; v++) {
    const t = new Tree();
    t.loadPreset(sp.preset);
    t.options.seed = 1000 + v * 7919 + name.length * 31;
    if (sp.leaf) t.options.leaves.type = sp.leaf;
    if (sp.barkType) t.options.bark.type = sp.barkType;
    sp.opts?.(t.options);
    if (far) { t.options.leaves.count = Math.max(1, Math.round(t.options.leaves.count * 0.55)); t.options.leaves.size *= 1.3; for (const k in t.options.branch.children) t.options.branch.children[k] = Math.max(1, Math.round(t.options.branch.children[k] * 0.7)); }
    if (far || quality.level !== 'high') {   // 遠景樹與手機：樹枝段數減半
      const br = t.options.branch;
      for (const k in br.sections) br.sections[k] = Math.max(3, Math.round(br.sections[k] * 0.5));
      for (const k in br.segments) br.segments[k] = Math.max(3, Math.round(br.segments[k] * 0.6));
    }
    t.generate();
    const bm = t.branchesMesh, lm = t.leavesMesh;
    bm.geometry.computeBoundingBox();
    const box = bm.geometry.boundingBox, k = sp.h / Math.max(0.1, box.max.y - box.min.y);
    const branch = bm.geometry.clone().scale(k, k, k), leaves = t.options.leaves.count > 0 ? lm.geometry.clone().scale(k, k, k) : null;
    branch.computeBoundingSphere(); leaves?.computeBoundingSphere();
    const srcB = bm.material, srcL = lm.material;
    const barkMat = new THREE.MeshStandardMaterial({ map: srcB.map, normalMap: srcB.normalMap ?? null, aoMap: srcB.aoMap ?? null, color: sp.bark ?? '#ffffff', roughness: 0.92 });
    if (barkMat.map) barkMat.map.colorSpace = THREE.SRGBColorSpace;
    let leafMat = null;
    if (leaves) {
      leafMat = new THREE.MeshStandardMaterial({ map: srcL.map, color: sp.tint ?? '#ffffff', alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.75 });
      if (leafMat.map) leafMat.map.colorSpace = THREE.SRGBColorSpace;
      windLeaves(leafMat);
    }
    out.push({ branch, leaves, barkMat, leafMat });
    t.branchesMesh.geometry.dispose(); t.leavesMesh.geometry.dispose();
  }
  return (cache[ck] = out);
}

export class Forest {
  constructor(scene, records = []) {
    this.group = new THREE.Group(); this.group.name = 'forest';
    const groups = new Map();
    for (const r of records) {
      if (!SPECIES[r.species]) continue;
      const key = r.species + '|' + (Math.abs(r.seed | 0) % VARIANTS) + '|' + (r.far ? 1 : 0);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(r);
    }
    const S = new THREE.Matrix4();
    for (const [key, list] of groups) {
      const [name, v, far] = key.split('|');
      const vr = generate(name, far === '1')[+v];
      const mk = (geo, mat) => {
        const im = new THREE.InstancedMesh(geo, mat, list.length);
        list.forEach((r, i) => im.setMatrixAt(i, r.m.clone().multiply(S.makeScale(r.s, r.s, r.s))));
        im.castShadow = true; im.receiveShadow = true; im.computeBoundingSphere();
        this.group.add(im);
      };
      mk(vr.branch, vr.barkMat);
      if (vr.leaves) mk(vr.leaves, vr.leafMat);
    }
    scene.add(this.group);
  }
  update(dt) { shared.uTime.value += dt; }
  dispose() { this.group.children.forEach(m => m.dispose?.()); this.group.removeFromParent(); }   // 幾何與材質留在快取，換場景重用
}
