// 草地：數萬片會隨風擺動的草葉，只長在場景的草地上（遮罩由 Builder 記錄的幾何範圍算出），
// 跟著鏡頭的一圈範圍內重複利用，遠處由草地貼圖接手。草色取樣自 grass.jpg 貼圖。
import * as THREE from 'three';
import { tex } from './materials.js';

const CELL = 0.25;                       // 遮罩解析度（公尺）
const SKIP = new Set(['grass', 'withered', 'flowers', 'foliage', 'blossom', 'maple', 'willow', 'lotusLeaf', 'lantern', 'cloth', 'dark']);

/** 由 footprints 算草地遮罩：R = 有草、G = 草地高度（0–2 m） */
function buildMask(footprints) {
  const grass = footprints.filter(([k]) => k === 'grass').map(([, b]) => b);
  if (!grass.length) return null;
  const ext = new THREE.Box3(); grass.forEach(b => ext.union(b));
  const x0 = ext.min.x, z0 = ext.min.z;
  const W = Math.min(1024, Math.ceil((ext.max.x - x0) / CELL) + 1), H = Math.min(1024, Math.ceil((ext.max.z - z0) / CELL) + 1);
  const sx = (ext.max.x - x0) / (W - 1), sz = (ext.max.z - z0) / (H - 1);
  const gh = new Float32Array(W * H).fill(-1), oh = new Float32Array(W * H).fill(-9), water = new Uint8Array(W * H);
  const rect = (b, fn) => {
    const i0 = Math.max(0, Math.floor((b.min.x - x0) / sx)), i1 = Math.min(W - 1, Math.ceil((b.max.x - x0) / sx));
    const j0 = Math.max(0, Math.floor((b.min.z - z0) / sz)), j1 = Math.min(H - 1, Math.ceil((b.max.z - z0) / sz));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) fn(j * W + i);
  };
  for (const b of grass) rect(b, k => { gh[k] = Math.max(gh[k], b.max.y); });
  for (const [key, b] of footprints) {
    if (key === 'water') { rect(b.clone().expandByScalar(0.4), k => { water[k] = 1; }); continue; }
    if (SKIP.has(key)) continue;
    rect(b, k => { if (gh[k] >= 0 && b.min.y < gh[k] + 0.3 && b.max.y > gh[k] + 0.005) oh[k] = 1; });
  }
  const data = new Uint8Array(W * H * 4);
  for (let k = 0; k < W * H; k++) {
    const on = gh[k] >= 0 && oh[k] < 0 && !water[k];
    data[k * 4] = on ? 255 : 0; data[k * 4 + 1] = Math.round(THREE.MathUtils.clamp(gh[k], 0, 2) / 2 * 255);
  }
  const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.needsUpdate = true;
  return { t, x0, z0, w: (W - 1) * sx, d: (H - 1) * sz };
}

/** 單片草葉：4 段、尖端收窄、微彎 */
function bladeGeo() {
  const seg = 3, pos = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, w = 0.028 * (1 - t * t * 0.9);
    pos.push(-w, t, 0, w, t, 0);
  }
  for (let i = 0; i < seg; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(pos.length).fill(0).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  return g;
}

export class Grass {
  constructor(scene, footprints, level, { dry = false } = {}) {
    this.mesh = null;
    if (level === 'low') return;
    const mask = buildMask(footprints);
    if (!mask) return;
    const N = level === 'high' ? 100000 : 30000, R = level === 'high' ? 20 : 13;
    const g = bladeGeo(), off = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) { off[i * 4] = (Math.random() * 2 - 1) * R; off[i * 4 + 1] = (Math.random() * 2 - 1) * R; off[i * 4 + 2] = Math.random(); off[i * 4 + 3] = Math.random() * Math.PI * 2; }
    g.setAttribute('aOff', new THREE.InstancedBufferAttribute(off, 4));
    g.instanceCount = N;
    const mat = new THREE.MeshStandardMaterial({ map: tex('tex/grass.jpg', 3), roughness: 0.85, side: THREE.DoubleSide });
    mat.userData.own = true;
    const U = this.u = {
      uMask: { value: mask.t }, uMaskO: { value: new THREE.Vector4(mask.x0, mask.z0, mask.w, mask.d) },
      uCam: { value: new THREE.Vector2() }, uR: { value: R }, uTime: { value: 0 }, uDry: { value: dry ? 1 : 0 },
    };
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>
          attribute vec4 aOff; uniform float uDry; uniform sampler2D uMask; uniform vec4 uMaskO; uniform vec2 uCam; uniform float uR, uTime;
          varying float vH; varying vec2 vWxz;`)
        .replace('#include <begin_vertex>', `
          vec2 wxz = uCam + mod(aOff.xy - uCam + uR, 2.0 * uR) - uR;
          vec2 muv = (wxz - uMaskO.xy) / uMaskO.zw;
          vec4 mk = texture2D(uMask, muv);
          float inside = step(0.0, muv.x) * step(muv.x, 1.0) * step(0.0, muv.y) * step(muv.y, 1.0);
          float dist = length(wxz - uCam);
          float fade = 1.0 - smoothstep(uR * 0.6, uR, dist);
          float hgt = (0.13 + aOff.z * aOff.z * 0.26) * mk.r * inside * fade;
          float s = sin(aOff.w), c = cos(aOff.w);
          vec3 p = position;
          float bend = p.y * p.y;
          float wind = sin(uTime * 1.7 + wxz.x * 0.35 + wxz.y * 0.22) * 0.5 + sin(uTime * 3.1 + wxz.x * 1.3) * 0.18;
          vec3 transformed = vec3(p.x * c, p.y * hgt, p.x * s);
          transformed.x += (wind * 0.22 + (aOff.z - 0.5) * 0.15) * bend * hgt;
          transformed.z += (wind * 0.12 + 0.08) * bend * hgt;
          transformed += vec3(wxz.x, mk.g * 2.0, wxz.y);
          vH = p.y; vWxz = wxz;`)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(vec3(0.0, 1.0, 0.35));');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uDry; varying float vH; varying vec2 vWxz;')
        .replace('#include <map_fragment>', `
          vec3 gt = texture2D(map, vWxz / 3.0).rgb;
          diffuseColor.rgb *= gt * mix(vec3(0.45, 0.5, 0.36), vec3(1.15, 1.2, 0.9), vH);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.4,.5,.1))) * vec3(1.35, 1.1, 0.62), uDry);`);
    };
    const m = this.mesh = new THREE.Mesh(g, mat);
    m.frustumCulled = false; m.receiveShadow = true; m.castShadow = false; m.name = 'grass_blades';
    scene.add(m);
  }
  update(dt, camPos) {
    if (!this.mesh) return;
    this.u.uTime.value += dt; this.u.uCam.value.set(camPos.x, camPos.z);
  }
  dispose() {
    if (!this.mesh) return;
    this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.u.uMask.value.dispose();
    this.mesh.removeFromParent(); this.mesh = null;
  }
}
