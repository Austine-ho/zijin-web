// Poly Haven（CC0）模型：家具、瓷器、灌木、石頭。同一模型的所有擺放合成 InstancedMesh。
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ART, quality } from './materials.js';
import { SimplifyModifier } from 'three/addons/modifiers/SimplifyModifier.js';

// 減面比例（保留的頂點比例）：手機再少一些。Poly Haven 原檔是近拍用的高面數。
const SIMPLIFY = {
  antique_ceramic_vase_01: 0.22, ceramic_vase_01: 0.22, ceramic_vase_04: 0.22, tea_set_01: 0.3, rock_moss_set_01: 0.25,
  periwinkle_plant: 0.35, shrub_02: 0.4, celandine_01: 0.5, grass_medium_01: 0.5, dead_tree_trunk: 0.08, tree_stump_01: 0.12,
  wicker_basket_01: 0.25, chinese_console_table: 0.45, chinese_cabinet: 0.6, dry_branches_medium_01: 0.35, potted_plant_01: 0.06,
  shrub_01: 0.08, boulder_01: 0.1, namaqualand_boulder_02: 0.08, chinese_chandelier: 0.5,
};
const simplifier = new SimplifyModifier();
const simplified = new Map();
function lighter(id, geo) {
  const k = SIMPLIFY[id];
  if (!k || !geo.attributes.position) return geo;
  if (simplified.has(geo)) return simplified.get(geo);
  const keep = quality.level === 'high' ? Math.min(1, k * 1.6) : k;
  let out = geo;
  try {
    const n = geo.attributes.position.count, remove = Math.floor(n * (1 - keep));
    if (remove > 50) { out = simplifier.modify(geo, remove); out.computeVertexNormals?.(); if (geo.attributes.normal && !out.attributes.normal) out.computeVertexNormals(); }
  } catch (e) { console.warn('減面失敗', id, e); out = geo; }
  simplified.set(geo, out);
  return out;
}

const loader = new GLTFLoader();
const files = {};       // id → Promise<THREE.Group>
const pieces = {};      // id|part → [{ geo, mat, local }]
function load(id) {
  return (files[id] ??= loader.loadAsync(`${ART}ph/models/${id}/${id}.gltf`).then(g => g.scene));
}
/** 取出模型（或其中一個子物件）的網格，並把整體挪到「底面中心在原點」 */
async function getPieces(id, part) {
  const key = id + '|' + (part ?? '');
  if (pieces[key]) return pieces[key];
  const root = await load(id);
  root.updateMatrixWorld(true);
  const list = [], box = new THREE.Box3();
  root.traverse(o => {
    if (!o.isMesh) return;
    if (part && !(o.name === part || o.parent?.name === part)) return;
    list.push(o); box.expandByObject(o);
  });
  const c = box.getCenter(new THREE.Vector3());
  const shift = new THREE.Matrix4().makeTranslation(-c.x, -box.min.y, -c.z);
  return (pieces[key] = list.map(o => {
    for (const m of [o.material].flat()) { if (m.map) m.map.anisotropy = 4; m.envMapIntensity = 1; }
    return { geo: lighter(id, o.geometry), mat: o.material, local: shift.clone().multiply(o.matrixWorld) };
  }));
}

export class Props {
  constructor(scene) { this.group = new THREE.Group(); this.group.name = 'props'; scene.add(this.group); }
  async build(records = []) {
    const groups = new Map();
    for (const r of records) { const k = r.id + '|' + (r.part ?? ''); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r); }
    const S = new THREE.Matrix4();
    await Promise.all([...groups].map(async ([k, list]) => {
      const [id, part] = k.split('|');
      let ps; try { ps = await getPieces(id, part || null); } catch (e) { console.warn('模型載入失敗', id, e); return; }
      for (const p of ps) {
        const im = new THREE.InstancedMesh(p.geo, p.mat, list.length);
        list.forEach((r, i) => im.setMatrixAt(i, r.m.clone().multiply(S.makeScale(r.s, r.s, r.s)).multiply(p.local)));
        im.castShadow = true; im.receiveShadow = true; im.computeBoundingSphere();
        if (!this.group.parent) return;   // 場景已切走
        this.group.add(im);
      }
    }));
  }
  dispose() { this.group.children.forEach(m => m.dispose?.()); this.group.removeFromParent(); }
}
